import * as Astronomy from "astronomy-engine";
import type { Locale } from "@/types";

/**
 * Year-level sky lookup computed from the ephemeris, never hand-typed.
 *
 * The monthly Cosmic Calendar explains a handful of dates each month. Search
 * visitors also arrive asking for a whole-year view ("full moon calendar 2027",
 * "mercury retrograde 2027"), so this module derives exactly those tables from
 * astronomy-engine: every Full Moon, every Mercury retrograde window and every
 * eclipse whose peak falls inside the year, all shown in Beijing time (UTC+8).
 */

export type YearSkyKind = "fullMoon" | "mercuryRetro" | "lunarEclipse" | "solarEclipse";

export interface YearSkyItem {
  kind: YearSkyKind;
  /** YYYY-MM-DD in UTC+8. */
  date: string;
  /** YYYY-MM-DD in UTC+8 for ranges (Mercury retrograde); omitted otherwise. */
  endDate?: string;
  /** Local time HH:mm in UTC+8 for instants; omitted for day-level ranges. */
  time?: string;
  /** Sign the Full Moon or eclipse falls in, when computed. */
  sign?: { zh: string; en: string };
}

const SIGNS: Array<{ zh: string; en: string }> = [
  { zh: "白羊座", en: "Aries" },
  { zh: "金牛座", en: "Taurus" },
  { zh: "双子座", en: "Gemini" },
  { zh: "巨蟹座", en: "Cancer" },
  { zh: "狮子座", en: "Leo" },
  { zh: "处女座", en: "Virgo" },
  { zh: "天秤座", en: "Libra" },
  { zh: "天蝎座", en: "Scorpio" },
  { zh: "射手座", en: "Sagittarius" },
  { zh: "摩羯座", en: "Capricorn" },
  { zh: "水瓶座", en: "Aquarius" },
  { zh: "双鱼座", en: "Pisces" },
];

const BEIJING_OFFSET_MS = 8 * 3600 * 1000;

function beijingParts(utc: Date): { date: string; time: string } {
  const d = new Date(utc.getTime() + BEIJING_OFFSET_MS);
  const date = d.toISOString().slice(0, 10);
  const time = d.toISOString().slice(11, 16);
  return { date, time };
}

function signAt(utc: Date, body: Astronomy.Body): { zh: string; en: string } {
  const time = Astronomy.MakeTime(utc);
  const lon = Astronomy.Ecliptic(Astronomy.GeoVector(body, time, true)).elon;
  const idx = Math.floor((((lon % 360) + 360) % 360) / 30) % 12;
  return SIGNS[idx];
}

function moonPhaseSign(utc: Date): { zh: string; en: string } {
  return signAt(utc, Astronomy.Body.Moon);
}

function geoLongitude(body: Astronomy.Body, utc: Date): number {
  const time = Astronomy.MakeTime(utc);
  return Astronomy.Ecliptic(Astronomy.GeoVector(body, time, true)).elon;
}

function mercuryDailyMotion(utc: Date): number {
  const lon0 = geoLongitude(Astronomy.Body.Mercury, utc);
  const lon1 = geoLongitude(Astronomy.Body.Mercury, new Date(utc.getTime() + 86400000));
  return ((lon1 - lon0 + 540) % 360) - 180;
}

/** All Full Moons of the calendar year, UTC+8 dates. */
export function fullMoonsOfYear(year: number): YearSkyItem[] {
  const out: YearSkyItem[] = [];
  const end = new Date(Date.UTC(year + 1, 0, 1));
  let cursor = new Date(Date.UTC(year, 0, 1));
  for (let i = 0; i < 20; i++) {
    const hit = Astronomy.SearchMoonPhase(180, cursor, 40);
    if (!hit || hit.date >= end) break;
    const { date, time } = beijingParts(hit.date);
    if (date.slice(0, 4) === String(year)) {
      out.push({ kind: "fullMoon", date, time, sign: moonPhaseSign(hit.date) });
    }
    cursor = new Date(hit.date.getTime() + 86400000);
  }
  return out;
}

/** Mercury retrograde windows inside the year, found by sampling daily motion. */
export function mercuryRetrogradeWindows(year: number): YearSkyItem[] {
  const out: YearSkyItem[] = [];
  let start: Date | null = null;
  let lastNegative: Date | null = null;
  const end = new Date(Date.UTC(year + 1, 0, 1));
  for (let d = new Date(Date.UTC(year, 0, 1)); d < end; d = new Date(d.getTime() + 86400000)) {
    const negative = mercuryDailyMotion(d) < 0;
    if (negative && !start) start = d;
    if (negative) lastNegative = d;
    if (!negative && start && lastNegative) {
      out.push({
        kind: "mercuryRetro",
        date: beijingParts(start).date,
        endDate: beijingParts(lastNegative).date,
      });
      start = null;
      lastNegative = null;
    }
  }
  if (start && lastNegative) {
    out.push({
      kind: "mercuryRetro",
      date: beijingParts(start).date,
      endDate: beijingParts(lastNegative).date,
    });
  }
  return out;
}

/** Lunar and solar eclipses peaking inside the year (global event search). */
export function eclipsesOfYear(year: number): YearSkyItem[] {
  const out: YearSkyItem[] = [];
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year + 1, 0, 1));

  let lunarCursor = start;
  for (let i = 0; i < 12; i++) {
    const hit = Astronomy.SearchLunarEclipse(lunarCursor);
    if (!hit || hit.peak.date >= end) break;
    if (hit.peak.date >= start) {
      const { date, time } = beijingParts(hit.peak.date);
      if (date.slice(0, 4) === String(year)) {
        out.push({ kind: "lunarEclipse", date, time, sign: moonPhaseSign(hit.peak.date) });
      }
    }
    lunarCursor = new Date(hit.peak.date.getTime() + 86400000);
  }

  let solarCursor = start;
  for (let i = 0; i < 12; i++) {
    const hit = Astronomy.SearchGlobalSolarEclipse(solarCursor);
    if (!hit || hit.peak.date >= end) break;
    if (hit.peak.date >= start) {
      const { date, time } = beijingParts(hit.peak.date);
      if (date.slice(0, 4) === String(year)) {
        out.push({ kind: "solarEclipse", date, time, sign: signAt(hit.peak.date, Astronomy.Body.Sun) });
      }
    }
    solarCursor = new Date(hit.peak.date.getTime() + 86400000);
  }

  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export function yearSky(year: number): YearSkyItem[] {
  return [...fullMoonsOfYear(year), ...mercuryRetrogradeWindows(year), ...eclipsesOfYear(year)].sort(
    (a, b) => a.date.localeCompare(b.date)
  );
}

export const YEAR_SKY_COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    fullMoon: string;
    mercuryRetro: string;
    lunarEclipse: string;
    solarEclipse: string;
    note: string;
    retroRange: (from: string, to: string) => string;
    inSign: (sign: string) => string;
  }
> = {
  zh: {
    title: "2027 年满月与逆行速查",
    subtitle: "按天文引擎实算，全部以北京时间（UTC+8）标注，方便一次查完整年。",
    fullMoon: "满月",
    mercuryRetro: "水星逆行",
    lunarEclipse: "月食",
    solarEclipse: "日食",
    note: "满月与食相为精确时点；水星逆行按每日黄经差判定起止日，边界可能有一日误差，月初月末请再核对当月宇宙日历。日期只是观察星空的刻度，不预示具体事件。",
    retroRange: (from, to) => `${from} 至 ${to}`,
    inSign: (sign) => `${sign}`,
  },
  en: {
    title: "2027 at a Glance: Full Moons & Retrogrades",
    subtitle: "Computed from the ephemeris and shown in Beijing time (UTC+8), so the whole year can be checked in one place.",
    fullMoon: "Full Moon",
    mercuryRetro: "Mercury retrograde",
    lunarEclipse: "Lunar eclipse",
    solarEclipse: "Solar eclipse",
    note: "Full Moons and eclipses are exact instants; Mercury retrograde windows are found from daily ecliptic motion, so a boundary date can be off by a day — check the monthly Cosmic Calendar around the edges. Dates here are markers for sky-watching, not predictions.",
    retroRange: (from, to) => `${from} – ${to}`,
    inSign: (sign) => `${sign}`,
  },
};
