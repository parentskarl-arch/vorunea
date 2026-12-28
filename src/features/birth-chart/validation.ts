import { z } from "zod";
import type { ChartInput } from "./calculator";
import { getLocalDateInTimeZone, resolveLocalWallTime, resolveTimeZone } from "./calculator";
import { findCityById } from "./cities";
import type { Locale } from "@/types";

/** Single source of truth for birth-detail validation across all API routes. */

export const birthInputSchema = z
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

export type BirthInputRequest = z.infer<typeof birthInputSchema>;

export type ValidatedBirthInput =
  | { ok: true; input: ChartInput; locale: Locale }
  | { ok: false; status: number; body: Record<string, unknown> };

export function validateBirthInput(payload: unknown): ValidatedBirthInput {
  const parsed = birthInputSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      body: { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
    };
  }
  const data = parsed.data;
  let lat: number;
  let lon: number;
  let timezone: string;
  let placeLabel: string;

  if (data.cityId) {
    const city = findCityById(data.cityId);
    if (!city) return { ok: false, status: 400, body: { error: "Unknown city" } };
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

  const localToday = getLocalDateInTimeZone(timezone);
  if (data.birthDate > localToday) {
    return {
      ok: false,
      status: 400,
      body: { error: "Future birth date", code: "FUTURE_BIRTH_DATE", maxDate: localToday },
    };
  }

  if (data.birthTime) {
    const resolved = resolveLocalWallTime(data.birthDate, data.birthTime, timezone);
    if (resolved.status === "nonexistent") {
      return {
        ok: false,
        status: 400,
        body: { error: "Nonexistent local time", code: "NONEXISTENT_LOCAL_TIME", timezone },
      };
    }
    if (resolved.status === "ambiguous" && !data.dstChoice) {
      return {
        ok: false,
        status: 400,
        body: {
          error: "Ambiguous local time",
          code: "AMBIGUOUS_LOCAL_TIME",
          timezone,
          options: [
            { choice: "first", utc: resolved.utc.toISOString(), offsetMinutes: resolved.offsetMinutes },
            {
              choice: "second",
              utc: resolved.alternativeUtc?.toISOString(),
              offsetMinutes: resolved.alternativeOffsetMinutes,
            },
          ],
        },
      };
    }
  }

  return {
    ok: true,
    locale: data.locale,
    input: {
      birthDate: data.birthDate,
      birthTime: data.birthTime ?? null,
      lat,
      lon,
      placeLabel,
      timezone,
      dstChoice: data.dstChoice,
    },
  };
}
