import * as Astronomy from "astronomy-engine";
import {
  ZODIAC_ORDER,
  computeAspects,
  normalizeDeg,
  signFromLongitude,
  type Aspect,
  type PlanetPlacement,
} from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import { computeTransitReading, type TransitReading } from "./transit-reading";
import type { ZodiacSignId } from "@/types";

/**
 * Deterministic daily sky calculation.
 * All positions and phases come from `astronomy-engine` (MIT) at 12:00 UTC of the
 * requested date. The horoscope reading is a fixed, transparent rule set over
 * those positions — no LLM, no random numbers, no claim of scientific prediction.
 */

export type MoonPhaseId =
  | "new"
  | "waxingCrescent"
  | "firstQuarter"
  | "waxingGibbous"
  | "full"
  | "waningGibbous"
  | "lastQuarter"
  | "waningCrescent";

export type ForecastTheme = "flow" | "steady" | "reset";

export interface DailySky {
  date: string; // YYYY-MM-DD
  referenceUtcIso: string;
  sunSign: ZodiacSignId;
  moonSign: ZodiacSignId;
  moonPhase: MoonPhaseId;
  illumination: number; // 0..100, rounded percentage
  planets: PlanetPlacement[];
  aspects: Aspect[];
}

export interface SignForecast {
  sign: ZodiacSignId;
  focus: 1 | 2 | 3 | 4 | 5;
  theme: ForecastTheme;
  moonRelation: "conjunction" | "sextile" | "square" | "trine" | "opposition" | "none";
  luckyNumber: number;
  /** Event-oriented reading anchored to real transits; generated deterministically. */
  reading: TransitReading;
}

const DAILY_BODIES: Astronomy.Body[] = [
  Astronomy.Body.Mercury,
  Astronomy.Body.Venus,
  Astronomy.Body.Mars,
  Astronomy.Body.Jupiter,
  Astronomy.Body.Saturn,
];

function geoLongitude(body: Astronomy.Body, time: Astronomy.AstroTime): number {
  return Astronomy.Ecliptic(Astronomy.GeoVector(body, time, true)).elon;
}

/**
 * Geocentric apparent daily motion over one day; negative means retrograde.
 * The Sun and Moon never go retrograde geocentrically.
 */
function isRetrograde(body: Astronomy.Body, time: Astronomy.AstroTime, utcDate: Date): boolean {
  const lon0 = geoLongitude(body, time);
  const nextTime = Astronomy.MakeTime(new Date(utcDate.getTime() + 86400000));
  const lon1 = geoLongitude(body, nextTime);
  const dailyMotion = ((lon1 - lon0 + 540) % 360) - 180;
  return dailyMotion < 0;
}

const PLANET_GLYPHS: Record<string, string> = {
  Sun: "☉",
  Moon: "☽",
  Mercury: "☿",
  Venus: "♀",
  Mars: "♂",
  Jupiter: "♃",
  Saturn: "♄",
};

function placement(id: string, longitude: number, retrograde = false): PlanetPlacement {
  const lon = normalizeDeg(longitude);
  const sign = signFromLongitude(lon);
  const degreeInSign = lon % 30;
  return {
    id,
    glyph: PLANET_GLYPHS[id] ?? "•",
    longitude: Number(lon.toFixed(4)),
    sign,
    degree: Math.floor(degreeInSign),
    minute: Math.floor((degreeInSign % 1) * 60),
    retrograde,
  };
}

function moonPhaseFromElongation(elongation: number): MoonPhaseId {
  const e = normalizeDeg(elongation);
  if (e < 22.5 || e >= 337.5) return "new";
  if (e < 67.5) return "waxingCrescent";
  if (e < 112.5) return "firstQuarter";
  if (e < 157.5) return "waxingGibbous";
  if (e < 202.5) return "full";
  if (e < 247.5) return "waningGibbous";
  if (e < 292.5) return "lastQuarter";
  return "waningCrescent";
}

export function isValidDateStr(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

/** Whole-day ordinal relative to 1970-01-01, used only for deterministic content rotation. */
export function dateOrdinal(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

export function utcToday(): string {
  return new Date().toISOString().slice(0, 10);
}

export function computeDailySky(dateStr: string): DailySky {
  if (!isValidDateStr(dateStr)) {
    throw new Error(`Invalid date: ${dateStr}`);
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const noonUtc = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const time = Astronomy.MakeTime(noonUtc);

  const sunLon = Astronomy.SunPosition(time).elon;
  const moonLon = Astronomy.EclipticGeoMoon(time).lon;
  const elongation = normalizeDeg(moonLon - sunLon);
  const illumination = Astronomy.Illumination(Astronomy.Body.Moon, time).phase_fraction;

  const planets: PlanetPlacement[] = [
    placement("Sun", sunLon),
    placement("Moon", moonLon),
    ...DAILY_BODIES.map((body) =>
      placement(body, geoLongitude(body, time), isRetrograde(body, time, noonUtc))
    ),
  ];

  return {
    date: dateStr,
    referenceUtcIso: noonUtc.toISOString(),
    sunSign: signFromLongitude(sunLon),
    moonSign: signFromLongitude(moonLon),
    moonPhase: moonPhaseFromElongation(elongation),
    illumination: Math.round(illumination * 100),
    planets,
    aspects: computeAspects(planets),
  };
}

function angularDistance(a: number, b: number): number {
  const diff = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  return Math.min(diff, 360 - diff);
}

/** Major aspect within a sign-width (15°) orb, describing the Moon's relation to a sign. */
function relationToSign(
  moonLon: number,
  sign: ZodiacSignId
): { type: SignForecast["moonRelation"]; weight: number } {
  const signMidpoint = ZODIAC_ORDER.indexOf(sign) * 30 + 15;
  const angle = angularDistance(moonLon, signMidpoint);
  const table: Array<{ type: SignForecast["moonRelation"]; angle: number; weight: number }> = [
    { type: "conjunction", angle: 0, weight: 1 },
    { type: "sextile", angle: 60, weight: 2 },
    { type: "square", angle: 90, weight: -1 },
    { type: "trine", angle: 120, weight: 2 },
    { type: "opposition", angle: 180, weight: -1 },
  ];
  for (const row of table) {
    if (Math.abs(angle - row.angle) <= 15) {
      return { type: row.type, weight: row.weight };
    }
  }
  return { type: "none", weight: 0 };
}

const HARMONIOUS = new Set(["conjunction", "sextile", "trine"]);

/**
 * Fixed, auditable scoring:
 *   focus = clamp(3 + moon-relation weight + ruling-body aspect weight, 1, 5)
 * Moon relation uses ±15° (one sign width); ruling-body aspects use the same
 * Ptolemaic aspects and orbs as the birth chart.
 */
export function computeSignForecast(sky: DailySky, sign: ZodiacSignId): SignForecast {
  const moon = sky.planets.find((p) => p.id === "Moon")!;
  const relation = relationToSign(moon.longitude, sign);
  const ruler = ZODIAC_PROFILES[sign].ruler;
  const rulerAspects = sky.aspects.filter((a) => a.a === ruler || a.b === ruler);
  const rulerWeight = rulerAspects.some((a) => HARMONIOUS.has(a.type))
    ? 1
    : rulerAspects.some((a) => !HARMONIOUS.has(a.type))
      ? -1
      : 0;
  const raw = 3 + relation.weight + rulerWeight;
  const focus = Math.max(1, Math.min(5, raw)) as SignForecast["focus"];
  const theme: ForecastTheme = focus >= 4 ? "flow" : focus <= 2 ? "reset" : "steady";
  const base: SignForecast = {
    sign,
    focus,
    theme,
    moonRelation: relation.type,
    luckyNumber: ZODIAC_PROFILES[sign].lucky.number + (dateOrdinal(sky.date) % 9),
    reading: { anchor: { zh: "", en: "" }, event: { zh: "", en: "" }, action: { zh: "", en: "" } },
  };
  return { ...base, reading: computeTransitReading(sky, base) };
}
