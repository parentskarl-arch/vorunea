import { NextResponse } from "next/server";
import { z } from "zod";
import { findCityById } from "@/features/birth-chart/cities";
import {
  computeBirthChart,
  getLocalDateInTimeZone,
  NonexistentLocalTimeError,
  resolveLocalWallTime,
  resolveTimeZone,
} from "@/features/birth-chart/calculator";
import { interpretChart } from "@/features/birth-chart/interpretation";

const requestSchema = z
  .object({
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
    birthTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid time format")
      .nullable()
      .optional(),
    cityId: z.string().trim().min(1).optional(),
    placeLabel: z.string().trim().max(120).optional(),
    lat: z.number().finite().min(-90).max(90).optional(),
    lon: z.number().finite().min(-180).max(180).optional(),
    locale: z.enum(["en", "zh"]).default("en"),
    dstChoice: z.enum(["first", "second"]).optional(),
  })
  .superRefine((data, ctx) => {
    const [y, m, d] = data.birthDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (
      dt.getUTCFullYear() !== y ||
      dt.getUTCMonth() !== m - 1 ||
      dt.getUTCDate() !== d ||
      y < 1900 ||
      y > 2100
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["birthDate"],
        message: "Date out of supported range (1900-2100)",
      });
    }

    const hasCity = data.cityId !== undefined;
    const hasLat = data.lat !== undefined;
    const hasLon = data.lon !== undefined;

    if (hasCity && (hasLat || hasLon || data.placeLabel !== undefined)) {
      ctx.addIssue({
        code: "custom",
        path: ["cityId"],
        message: "City and manual coordinates are mutually exclusive",
      });
    }
    if (!hasCity && !(hasLat && hasLon)) {
      ctx.addIssue({
        code: "custom",
        path: ["lat"],
        message: "Select a city or provide both latitude and longitude",
      });
    }
    if (data.placeLabel !== undefined && data.placeLabel.trim() === "") {
      ctx.addIssue({
        code: "custom",
        path: ["placeLabel"],
        message: "Place name must not be blank",
      });
    }
  });

function badRequest(error: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error, ...extra }, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid JSON body");
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  let lat: number;
  let lon: number;
  let timezone: string;
  let placeLabel: string;

  if (data.cityId) {
    const city = findCityById(data.cityId);
    if (!city) {
      return badRequest("Unknown city");
    }
    lat = city.lat;
    lon = city.lon;
    timezone = city.timezone || resolveTimeZone(lat, lon);
    placeLabel = data.locale === "zh" ? city.zh : city.en;
  } else {
    lat = data.lat!;
    lon = data.lon!;
    timezone = resolveTimeZone(lat, lon);
    placeLabel = data.placeLabel || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  }

  // Reject dates later than today at the birthplace, not the server's UTC date.
  const localToday = getLocalDateInTimeZone(timezone);
  if (data.birthDate > localToday) {
    return badRequest("Future birth date", { code: "FUTURE_BIRTH_DATE", maxDate: localToday });
  }

  // Classify DST gaps and overlaps explicitly instead of silently shifting the time.
  if (data.birthTime) {
    const resolved = resolveLocalWallTime(data.birthDate, data.birthTime, timezone);
    if (resolved.status === "nonexistent") {
      return badRequest("Nonexistent local time", {
        code: "NONEXISTENT_LOCAL_TIME",
        timezone,
      });
    }
    if (resolved.status === "ambiguous" && !data.dstChoice) {
      return badRequest("Ambiguous local time", {
        code: "AMBIGUOUS_LOCAL_TIME",
        timezone,
        options: [
          {
            choice: "first",
            utc: resolved.utc.toISOString(),
            offsetMinutes: resolved.offsetMinutes,
          },
          {
            choice: "second",
            utc: resolved.alternativeUtc?.toISOString(),
            offsetMinutes: resolved.alternativeOffsetMinutes,
          },
        ],
      });
    }
  }

  try {
    const chart = computeBirthChart({
      birthDate: data.birthDate,
      birthTime: data.birthTime ?? null,
      lat,
      lon,
      placeLabel,
      timezone,
      dstChoice: data.dstChoice,
    });
    const reading = interpretChart(chart, data.locale);
    return NextResponse.json(
      { chart, reading },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof NonexistentLocalTimeError) {
      return badRequest("Nonexistent local time", {
        code: "NONEXISTENT_LOCAL_TIME",
        timezone,
      });
    }
    console.error("[birth-chart] calculation failed", error);
    return badRequest("Unable to calculate chart for this location");
  }
}
