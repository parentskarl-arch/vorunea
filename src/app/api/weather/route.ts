import { NextResponse } from "next/server";
import {
  buildWeatherContext,
  WEATHER_SENSITIVITIES,
  type WeatherSensitivity,
  type WeatherSnapshot,
} from "@/features/weather/context";
import { checkRateLimit } from "@/lib/rate-limit";
import type { Locale } from "@/types";

const UPSTREAM = "https://api.open-meteo.com/v1/forecast";

function finiteNumber(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Server-side proxy for Open-Meteo daily weather context.
 * Only numeric coordinates are forwarded; no birth details, city strings or
 * browser location permissions are ever sent upstream. Failures degrade to
 * `{ available: false }` so the horoscope page stays usable offline.
 */
export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/weather");
  if (limit.blocked) return limit.blocked;

  const { searchParams } = new URL(request.url);
  const lat = finiteNumber(searchParams.get("lat"));
  const lon = finiteNumber(searchParams.get("lon"));
  if (lat === null || lon === null || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return NextResponse.json(
      { error: "INVALID_COORDINATES", message: "Expected valid latitude and longitude." },
      { status: 400, headers: limit.headers }
    );
  }

  const locale: Locale = searchParams.get("locale") === "zh" ? "zh" : "en";
  const rawSensitivity = searchParams.get("sensitivity") ?? "default";
  const sensitivity: WeatherSensitivity = (WEATHER_SENSITIVITIES as readonly string[]).includes(
    rawSensitivity
  )
    ? (rawSensitivity as WeatherSensitivity)
    : "default";
  const city = (searchParams.get("city") ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 60);

  const upstreamUrl = new URL(UPSTREAM);
  upstreamUrl.searchParams.set("latitude", String(lat));
  upstreamUrl.searchParams.set("longitude", String(lon));
  upstreamUrl.searchParams.set(
    "daily",
    "temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean,cloud_cover_mean,weather_code"
  );
  upstreamUrl.searchParams.set("timezone", "auto");
  upstreamUrl.searchParams.set("forecast_days", "1");

  try {
    const response = await fetch(upstreamUrl.toString(), {
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`upstream ${response.status}`);
    const data = (await response.json()) as {
      timezone?: string;
      daily?: {
        time?: string[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        precipitation_sum?: number[];
        relative_humidity_2m_mean?: number[];
        cloud_cover_mean?: number[];
        weather_code?: number[];
      };
    };
    const d = data.daily;
    const first = (arr: number[] | undefined): number | null =>
      Array.isArray(arr) && typeof arr[0] === "number" && Number.isFinite(arr[0]) ? arr[0] : null;
    const tempMax = first(d?.temperature_2m_max);
    const tempMin = first(d?.temperature_2m_min);
    const precipitation = first(d?.precipitation_sum);
    const humidity = first(d?.relative_humidity_2m_mean);
    const cloudCover = first(d?.cloud_cover_mean);
    const weatherCode = first(d?.weather_code);
    const date = d?.time?.[0];

    if (
      !date ||
      tempMax === null ||
      tempMin === null ||
      precipitation === null ||
      humidity === null ||
      cloudCover === null ||
      weatherCode === null
    ) {
      throw new Error("incomplete upstream daily data");
    }

    const snapshot: WeatherSnapshot = {
      city,
      date,
      tempMax,
      tempMin,
      precipitation,
      humidity,
      cloudCover,
      weatherCode,
      timezone: typeof data.timezone === "string" ? data.timezone : "UTC",
    };
    const context = buildWeatherContext(snapshot, locale, sensitivity);
    return NextResponse.json(
      { available: true, context, snapshot },
      { headers: { ...limit.headers, "Cache-Control": "public, max-age=300" } }
    );
  } catch {
    return NextResponse.json(
      { available: false, source: "Open-Meteo" },
      { headers: limit.headers }
    );
  }
}
