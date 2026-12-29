import { NextResponse } from "next/server";
import {
  nearestCity,
  searchCities,
  suggestCityForTimezone,
} from "@/features/birth-chart/cities";
import { checkRateLimit } from "@/lib/rate-limit";

function finiteNumber(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export async function GET(request: Request) {
  const rate = checkRateLimit(request, "/api/cities");
  if (rate.blocked) return rate.blocked;
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "zh" ? "zh" : "en";
  const requested = Number(url.searchParams.get("limit") ?? 12);
  const limit = Number.isFinite(requested)
    ? Math.min(Math.max(Math.trunc(requested), 1), 25)
    : 12;

  // Timezone-based suggestion: pick the most populous city sharing the
  // browser-reported IANA timezone. Pure string match — no IP involved.
  const tz = url.searchParams.get("tz");
  if (tz) {
    const city = suggestCityForTimezone(tz.slice(0, 64));
    return NextResponse.json(
      { cities: city ? [city] : [] },
      { headers: { ...rate.headers, "Cache-Control": "public, max-age=86400" } }
    );
  }

  // Opt-in precise location: label a browser-geolocation coordinate with the
  // nearest indexed city. Coordinates arrive only when the user explicitly
  // grants permission after tapping the locate button.
  const nearLat = finiteNumber(url.searchParams.get("nearLat"));
  const nearLon = finiteNumber(url.searchParams.get("nearLon"));
  if (nearLat !== null && nearLon !== null) {
    const city = nearestCity(nearLat, nearLon);
    return NextResponse.json(
      { cities: city ? [city] : [] },
      { headers: { ...rate.headers, "Cache-Control": "no-store" } }
    );
  }

  const q = (url.searchParams.get("q") ?? "").slice(0, 80);
  const cities = searchCities(q, locale, limit);
  return NextResponse.json(
    { cities },
    { headers: { ...rate.headers, "Cache-Control": "public, max-age=3600" } }
  );
}
