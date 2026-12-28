import * as Astronomy from "astronomy-engine";
import tzLookup from "tz-lookup";
import type { ZodiacSignId } from "../../types";

/**
 * Deterministic astronomical layer.
 * All positions come from `astronomy-engine` (MIT) — never from an LLM.
 * Zodiac is tropical: Aries starts at ecliptic longitude 0°, each sign 30°.
 */

export const ZODIAC_ORDER: ZodiacSignId[] = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
];

export const SIGN_GLYPHS: Record<ZodiacSignId, string> = {
  aries: "♈",
  taurus: "♉",
  gemini: "♊",
  cancer: "♋",
  leo: "♌",
  virgo: "♍",
  libra: "♎",
  scorpio: "♏",
  sagittarius: "♐",
  capricorn: "♑",
  aquarius: "♒",
  pisces: "♓",
};

const PLANET_GLYPHS: Record<string, string> = {
  Sun: "☉",
  Moon: "☽",
  Mercury: "☿",
  Venus: "♀",
  Mars: "♂",
  Jupiter: "♃",
  Saturn: "♄",
  Uranus: "♅",
  Neptune: "♆",
  Pluto: "♇",
};

const PLANET_BODIES: Astronomy.Body[] = [
  Astronomy.Body.Mercury,
  Astronomy.Body.Venus,
  Astronomy.Body.Mars,
  Astronomy.Body.Jupiter,
  Astronomy.Body.Saturn,
  Astronomy.Body.Uranus,
  Astronomy.Body.Neptune,
  Astronomy.Body.Pluto,
];

export type Element = "fire" | "earth" | "air" | "water";
export type Modality = "cardinal" | "fixed" | "mutable";
export type AspectType = "conjunction" | "sextile" | "square" | "trine" | "opposition";

export const ZODIAC_ELEMENTS: Record<ZodiacSignId, Element> = {
  aries: "fire", taurus: "earth", gemini: "air", cancer: "water",
  leo: "fire", virgo: "earth", libra: "air", scorpio: "water",
  sagittarius: "fire", capricorn: "earth", aquarius: "air", pisces: "water",
};

export const ZODIAC_MODALITIES: Record<ZodiacSignId, Modality> = {
  aries: "cardinal", taurus: "fixed", gemini: "mutable", cancer: "cardinal",
  leo: "fixed", virgo: "mutable", libra: "cardinal", scorpio: "fixed",
  sagittarius: "mutable", capricorn: "cardinal", aquarius: "fixed", pisces: "mutable",
};

export const ASPECT_GLYPHS: Record<AspectType, string> = {
  conjunction: "☌",
  sextile: "⚹",
  square: "□",
  trine: "△",
  opposition: "☍",
};

const ASPECT_DEFINITIONS: Array<{ type: AspectType; angle: number; orb: number }> = [
  { type: "conjunction", angle: 0, orb: 8 },
  { type: "sextile", angle: 60, orb: 6 },
  { type: "square", angle: 90, orb: 7 },
  { type: "trine", angle: 120, orb: 7 },
  { type: "opposition", angle: 180, orb: 8 },
];

export interface Aspect {
  a: string;
  b: string;
  type: AspectType;
  angle: number;
  orb: number;
}

export interface HouseCusp {
  house: number;
  longitude: number;
  sign: ZodiacSignId;
  degree: number;
  minute: number;
}

export interface ChartInput {
  birthDate: string; // YYYY-MM-DD (local calendar date)
  birthTime: string | null; // HH:mm (local wall time), null when unknown
  lat: number;
  lon: number;
  placeLabel: string;
}

export interface PlanetPlacement {
  id: string;
  glyph: string;
  longitude: number; // 0..360
  sign: ZodiacSignId;
  degree: number; // 0..29 within sign
  minute: number; // 0..59
}

export interface ComputedChart {
  timezone: string;
  utcIso: string;
  timeUnknown: boolean;
  birthDate: string;
  birthTime: string | null;
  placeLabel: string;
  lat: number;
  lon: number;
  sunSign: ZodiacSignId;
  moonSign: ZodiacSignId;
  risingSign: ZodiacSignId | null;
  midheavenSign: ZodiacSignId | null;
  ascendantLongitude: number | null;
  midheavenLongitude: number | null;
  houseSystem: "equal";
  houses: HouseCusp[];
  aspects: Aspect[];
  planets: PlanetPlacement[];
}

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function signFromLongitude(longitude: number): ZodiacSignId {
  const index = Math.floor(normalizeDeg(longitude) / 30) % 12;
  return ZODIAC_ORDER[index];
}

/** Equal House system: each of the 12 houses spans exactly 30° from the Ascendant. */
export function getHouseNumber(longitude: number, ascendantLongitude: number): number {
  return Math.floor(normalizeDeg(longitude - ascendantLongitude) / 30) + 1;
}

/** Major Ptolemaic aspects with fixed orbs, computed purely from ecliptic longitudes. */
export function computeAspects(planets: PlanetPlacement[]): Aspect[] {
  const aspects: Aspect[] = [];
  for (let i = 0; i < planets.length; i += 1) {
    for (let j = i + 1; j < planets.length; j += 1) {
      const a = planets[i];
      const b = planets[j];
      const diff = Math.abs(a.longitude - b.longitude);
      const separation = Math.min(diff, 360 - diff);
      for (const def of ASPECT_DEFINITIONS) {
        const orb = Math.abs(separation - def.angle);
        if (orb <= def.orb) {
          aspects.push({ a: a.id, b: b.id, type: def.type, angle: def.angle, orb: Number(orb.toFixed(2)) });
          break;
        }
      }
    }
  }
  return aspects.sort((x, y) => x.orb - y.orb);
}

function placement(id: string, longitude: number): PlanetPlacement {
  const lon = normalizeDeg(longitude);
  const within = lon % 30;
  const degree = Math.floor(within);
  const minute = Math.floor((within - degree) * 60);
  return {
    id,
    glyph: PLANET_GLYPHS[id] ?? "•",
    longitude: Number(lon.toFixed(4)),
    sign: signFromLongitude(lon),
    degree,
    minute,
  };
}

/** IANA timezone offset in minutes for a given UTC instant. */
export function getUtcOffsetMinutes(instantMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(instantMs));

  const values: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== "literal") values[part.type] = Number(part.value);
  }
  const localAsUtc = Date.UTC(
    values.year,
    values.month - 1,
    values.day,
    values.hour === 24 ? 0 : values.hour,
    values.minute,
    values.second
  );
  return Math.round((localAsUtc - instantMs) / 60000);
}

/** Convert local wall-clock time to a UTC Date, respecting DST. */
export function localWallTimeToUtc(
  dateStr: string,
  timeStr: string,
  timeZone: string
): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  const firstOffset = getUtcOffsetMinutes(wallAsUtc, timeZone);
  let utcMs = wallAsUtc - firstOffset * 60000;
  const refinedOffset = getUtcOffsetMinutes(utcMs, timeZone);
  if (refinedOffset !== firstOffset) {
    utcMs = wallAsUtc - refinedOffset * 60000;
  }
  return new Date(utcMs);
}

/** Ascendant ecliptic longitude from Local Sidereal Time, latitude and obliquity. */
export function computeAscendant(
  ramcDeg: number,
  latitudeDeg: number,
  obliquityDeg: number
): number {
  const rad = Math.PI / 180;
  const theta = ramcDeg * rad;
  const phi = latitudeDeg * rad;
  const eps = obliquityDeg * rad;
  const asc = Math.atan2(
    Math.cos(theta),
    -Math.sin(theta) * Math.cos(eps) - Math.tan(phi) * Math.sin(eps)
  );
  return normalizeDeg(asc / rad);
}

/** Midheaven (MC) ecliptic longitude. */
export function computeMidheaven(
  ramcDeg: number,
  obliquityDeg: number
): number {
  const rad = Math.PI / 180;
  const theta = ramcDeg * rad;
  const eps = obliquityDeg * rad;
  const mc = Math.atan2(Math.sin(theta), Math.cos(theta) * Math.cos(eps));
  return normalizeDeg(mc / rad);
}

export function computeBirthChart(input: ChartInput): ComputedChart {
  const timeUnknown = input.birthTime === null;
  const effectiveTime = input.birthTime ?? "12:00";
  const timezone = tzLookup(input.lat, input.lon);
  const utcDate = localWallTimeToUtc(input.birthDate, effectiveTime, timezone);
  const time = Astronomy.MakeTime(utcDate);

  const sunLon = Astronomy.SunPosition(time).elon;
  const moonLon = Astronomy.EclipticGeoMoon(time).lon;
  const planets: PlanetPlacement[] = [
    placement("Sun", sunLon),
    placement("Moon", moonLon),
    ...PLANET_BODIES.map((body) =>
      placement(body, Astronomy.Ecliptic(Astronomy.GeoVector(body, time, true)).elon)
    ),
  ];

  let ascendantLongitude: number | null = null;
  let midheavenLongitude: number | null = null;
  if (!timeUnknown) {
    // SiderealTime returns Greenwich Mean Sidereal Time in hours.
    const gmstDeg = Astronomy.SiderealTime(utcDate) * 15;
    const ramcDeg = normalizeDeg(gmstDeg + input.lon);
    const obliquityDeg = Astronomy.e_tilt(time).tobl;
    ascendantLongitude = normalizeDeg(Number(computeAscendant(ramcDeg, input.lat, obliquityDeg).toFixed(4)));
    midheavenLongitude = normalizeDeg(Number(computeMidheaven(ramcDeg, obliquityDeg).toFixed(4)));
  }

  const houses: HouseCusp[] = ascendantLongitude === null
    ? []
    : Array.from({ length: 12 }, (_, i) => {
        const p = placement(`House${i + 1}`, ascendantLongitude + i * 30);
        return {
          house: i + 1,
          longitude: p.longitude,
          sign: p.sign,
          degree: p.degree,
          minute: p.minute,
        };
      });

  return {
    timezone,
    utcIso: utcDate.toISOString(),
    timeUnknown,
    birthDate: input.birthDate,
    birthTime: input.birthTime,
    placeLabel: input.placeLabel,
    lat: input.lat,
    lon: input.lon,
    sunSign: signFromLongitude(sunLon),
    moonSign: signFromLongitude(moonLon),
    risingSign: ascendantLongitude === null ? null : signFromLongitude(ascendantLongitude),
    midheavenSign:
      midheavenLongitude === null ? null : signFromLongitude(midheavenLongitude),
    ascendantLongitude,
    midheavenLongitude,
    houseSystem: "equal",
    houses,
    aspects: computeAspects(planets),
    planets,
  };
}
