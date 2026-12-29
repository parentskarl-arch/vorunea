import * as Astronomy from "astronomy-engine";
import { ZODIAC_ORDER, type Aspect } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import type { ZodiacSignId } from "@/types";
import {
  computeDailySky,
  dateOrdinal,
  isValidDateStr,
  utcToday,
  type DailySky,
  type ForecastTheme,
} from "./calculator";
import type { BilingualText } from "./copy";
import { houseOf } from "./transit-reading";
import {
  MONTHLY_ACTIONS,
  MONTHLY_OVERVIEWS,
  MONTHLY_SEGMENT_NOTES,
  WEEKLY_ACTIONS,
  WEEKLY_HOUSE_EVENTS,
} from "./period-data";

/**
 * Weekly and monthly reading layer.
 *
 * Daily Moon transits and major aspects are computed from `astronomy-engine`
 * at 12:00 UTC samples; new/full Moon and Sun ingress use exact event searches.
 * The same
 * whole-sign house lens as the daily horoscope is used strictly as a reading
 * device, never as a substitute for a calculated birth chart. No LLM and no
 * outcome prediction.
 */

export interface PeriodAspect {
  date: string;
  a: Aspect["a"];
  b: Aspect["b"];
  type: Aspect["type"];
  orb: number;
}

export interface WeeklySky {
  weekStart: string; // Monday, YYYY-MM-DD
  weekEnd: string; // Sunday, YYYY-MM-DD
  referenceUtcIso: string;
  sunSign: ZodiacSignId;
  moonSigns: ZodiacSignId[];
  notableAspects: PeriodAspect[];
  /** 7 daily skies, Monday through Sunday at 12:00 UTC. */
  daily: DailySky[];
}

export interface WeeklySignForecast {
  sign: ZodiacSignId;
  focus: 1 | 2 | 3 | 4 | 5;
  theme: ForecastTheme;
  primaryHouse: number;
  houses: number[];
  anchor: BilingualText;
  event: BilingualText;
  action: BilingualText;
}

export interface MonthlySegment {
  label: string; // e.g. "1–5"
  startDate: string;
  endDate: string;
  sky: DailySky;
  notableAspect: PeriodAspect | null;
}

export interface MonthlySky {
  month: string; // YYYY-MM
  referenceUtcIso: string;
  newMoonDate: string | null;
  fullMoonDate: string | null;
  sunIngressDate: string | null;
  sunIngressSign: ZodiacSignId | null;
  moonSigns: ZodiacSignId[];
  notableAspects: PeriodAspect[];
  days: number;
  segments: MonthlySegment[];
}

export interface MonthlySegmentForecast {
  label: string;
  startDate: string;
  endDate: string;
  moonHouse: number;
  theme: ForecastTheme;
  anchor: BilingualText;
  note: BilingualText;
}

export interface MonthlySignForecast {
  sign: ZodiacSignId;
  focus: 1 | 2 | 3 | 4 | 5;
  theme: ForecastTheme;
  primaryHouse: number;
  anchor: BilingualText;
  event: BilingualText;
  action: BilingualText;
  segments: MonthlySegmentForecast[];
}

const SIGN_NAMES: Record<ZodiacSignId, BilingualText> = {
  aries: { zh: "白羊座", en: "Aries" },
  taurus: { zh: "金牛座", en: "Taurus" },
  gemini: { zh: "双子座", en: "Gemini" },
  cancer: { zh: "巨蟹座", en: "Cancer" },
  leo: { zh: "狮子座", en: "Leo" },
  virgo: { zh: "处女座", en: "Virgo" },
  libra: { zh: "天秤座", en: "Libra" },
  scorpio: { zh: "天蝎座", en: "Scorpio" },
  sagittarius: { zh: "射手座", en: "Sagittarius" },
  capricorn: { zh: "摩羯座", en: "Capricorn" },
  aquarius: { zh: "水瓶座", en: "Aquarius" },
  pisces: { zh: "双鱼座", en: "Pisces" },
};

const PLANET_NAMES: Record<string, BilingualText> = {
  Sun: { zh: "太阳", en: "Sun" },
  Moon: { zh: "月亮", en: "Moon" },
  Mercury: { zh: "水星", en: "Mercury" },
  Venus: { zh: "金星", en: "Venus" },
  Mars: { zh: "火星", en: "Mars" },
  Jupiter: { zh: "木星", en: "Jupiter" },
  Saturn: { zh: "土星", en: "Saturn" },
};

const ASPECT_NAMES: Record<string, BilingualText> = {
  conjunction: { zh: "合相", en: "conjunction" },
  sextile: { zh: "六合", en: "sextile" },
  square: { zh: "刑相", en: "square" },
  trine: { zh: "三合", en: "trine" },
  opposition: { zh: "对分", en: "opposition" },
};

const HARMONIOUS = new Set(["conjunction", "sextile", "trine"]);

function dateFromOrdinal(ordinal: number): string {
  return new Date(ordinal * 86400000).toISOString().slice(0, 10);
}

function addDays(dateStr: string, days: number): string {
  return dateFromOrdinal(dateOrdinal(dateStr) + days);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function isValidMonthStr(monthStr: string): boolean {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthStr)) return false;
  const [y, m] = monthStr.split("-").map(Number);
  return y >= 1970 && y <= 2100 && m >= 1 && m <= 12;
}

export function mondayOf(dateStr: string): string {
  if (!isValidDateStr(dateStr)) throw new Error(`Invalid date: ${dateStr}`);
  const [y, m, d] = dateStr.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return addDays(dateStr, -((weekday + 6) % 7));
}

function uniqueSigns(signs: ZodiacSignId[]): ZodiacSignId[] {
  return [...new Set(signs)];
}

function dedupAspects(sky: DailySky, orbLimit: number, excludeMoon = false): PeriodAspect[] {
  const map = new Map<string, PeriodAspect>();
  for (const a of sky.aspects) {
    if (a.orb > orbLimit || !ASPECT_NAMES[a.type]) continue;
    if (excludeMoon && (a.a === "Moon" || a.b === "Moon")) continue;
    const key = `${a.a}|${a.b}|${a.type}`;
    const prev = map.get(key);
    if (!prev || a.orb < prev.orb) {
      map.set(key, { date: sky.date, a: a.a, b: a.b, type: a.type, orb: a.orb });
    }
  }
  return [...map.values()].sort((x, y) => x.orb - y.orb);
}

function collectAspects(skies: DailySky[], orbLimit: number, excludeMoon = false, limit = 4): PeriodAspect[] {
  const map = new Map<string, PeriodAspect>();
  for (const sky of skies) {
    for (const candidate of dedupAspects(sky, orbLimit, excludeMoon)) {
      const key = `${candidate.a}|${candidate.b}|${candidate.type}`;
      const prev = map.get(key);
      if (!prev || candidate.orb < prev.orb) map.set(key, candidate);
    }
  }
  return [...map.values()].sort((x, y) => x.orb - y.orb).slice(0, limit);
}

function tempoOf(aspect: PeriodAspect | null): ForecastTheme {
  if (!aspect) return "steady";
  if (HARMONIOUS.has(aspect.type)) return "flow";
  return "reset";
}

function describeAspect(aspect: PeriodAspect | null): BilingualText {
  if (!aspect) {
    return {
      zh: "这段时间内没有 4° 内的紧密主要相位。",
      en: "No major aspect falls within 4° during this period.",
    };
  }
  const a = PLANET_NAMES[aspect.a] ?? { zh: aspect.a, en: aspect.a };
  const b = PLANET_NAMES[aspect.b] ?? { zh: aspect.b, en: aspect.b };
  const asp = ASPECT_NAMES[aspect.type];
  return {
    zh: `${a.zh}与${b.zh}${asp.zh}（${aspect.date}，容许度 ${aspect.orb.toFixed(1)}°）`,
    en: `${a.en} and ${b.en} form a ${asp.en} (${aspect.date}, orb ${aspect.orb.toFixed(1)}°)`,
  };
}

function dominantHouse(daily: DailySky[], sign: ZodiacSignId): { primary: number; houses: number[] } {
  const houses: number[] = [];
  const counter = new Map<number, number>();
  for (const day of daily) {
    const h = houseOf(day, sign, "Moon");
    if (!counter.has(h)) houses.push(h);
    counter.set(h, (counter.get(h) ?? 0) + 1);
  }
  let primary = houses[0] ?? 1;
  let best = -1;
  for (const [h, count] of counter) {
    if (count > best) {
      best = count;
      primary = h;
    }
  }
  return { primary, houses };
}

function aspectsInvolvingRuler(aspects: PeriodAspect[], sign: ZodiacSignId): PeriodAspect[] {
  const ruler = ZODIAC_PROFILES[sign].ruler;
  return aspects.filter((a) => a.a === ruler || a.b === ruler);
}

/** Compute the Monday–Sunday sky window containing `dateStr`. */
export function computeWeeklySky(dateStr: string = utcToday()): WeeklySky {
  const weekStart = mondayOf(dateStr);
  const daily = Array.from({ length: 7 }, (_, i) => computeDailySky(addDays(weekStart, i)));
  return {
    weekStart,
    weekEnd: addDays(weekStart, 6),
    referenceUtcIso: `${weekStart}T12:00:00.000Z`,
    sunSign: daily[0].sunSign,
    moonSigns: uniqueSigns(daily.map((d) => d.moonSign)),
    notableAspects: collectAspects(daily, 4, false, 4),
    daily,
  };
}

export function computeWeeklySignForecast(sky: WeeklySky, sign: ZodiacSignId): WeeklySignForecast {
  const { primary: primaryHouse, houses } = dominantHouse(sky.daily, sign);
  const rulerAspects = aspectsInvolvingRuler(sky.notableAspects, sign);
  const tightest = rulerAspects[0] ?? sky.notableAspects[0] ?? null;
  const theme = tempoOf(tightest);
  const harmonious = rulerAspects.filter((a) => HARMONIOUS.has(a.type)).length;
  const tense = rulerAspects.filter((a) => !HARMONIOUS.has(a.type)).length;
  const focus = Math.max(1, Math.min(5, 3 + harmonious - tense)) as WeeklySignForecast["focus"];
  const moonPath = sky.moonSigns.map((s) => SIGN_NAMES[s].zh).join(" → ");
  const moonPathEn = sky.moonSigns.map((s) => SIGN_NAMES[s].en).join(" → ");
  const aspectText = describeAspect(tightest);

  return {
    sign,
    focus,
    theme,
    primaryHouse,
    houses,
    anchor: {
      zh: `${sky.weekStart}–${sky.weekEnd}：月亮依次经过${moonPath}，本周主要落在你太阳星座起算的第 ${primaryHouse} 宫；${aspectText.zh}。`,
      en: `${sky.weekStart}–${sky.weekEnd}: the Moon moves through ${moonPathEn}, centring on house ${primaryHouse} from your Sun sign; ${aspectText.en}.`,
    },
    event: WEEKLY_HOUSE_EVENTS[primaryHouse][theme],
    action: WEEKLY_ACTIONS[primaryHouse],
  };
}

/** Exact new/full Moon UTC date inside the month, or null when no such event occurs. */
function moonPhaseDate(targetLon: number, year: number, month: number): string | null {
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0));
  const probeStart = start.getTime() - 2 * 86400000;
  let hit = Astronomy.SearchMoonPhase(targetLon, new Date(probeStart), 35);
  // If the first hit belongs to the previous month, advance to the next cycle.
  if (hit && hit.date < start) {
    hit = Astronomy.SearchMoonPhase(targetLon, hit.date, 33);
  }
  if (!hit) return null;
  const t = hit.date;
  if (t < start || t >= end) return null;
  return t.toISOString().slice(0, 10);
}

/** Exact Sun ingress date and sign inside the month via apparent ecliptic longitude. */
function sunIngressOfMonth(year: number, month: number): { date: string; sign: ZodiacSignId } | null {
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0));
  const elon = Astronomy.SunPosition(start).elon;
  const boundaryIndex = (Math.floor(elon / 30) + 1) % 12;
  const hit = Astronomy.SearchSunLongitude(boundaryIndex * 30, start, 33);
  if (!hit) return null;
  const t = hit.date;
  if (t < start || t >= end) return null;
  return { date: t.toISOString().slice(0, 10), sign: ZODIAC_ORDER[boundaryIndex] };
}

/** Compute the month sky from daily 12:00 UTC samples plus exact new/full Moon search. */
export function computeMonthlySky(monthStr: string): MonthlySky {
  if (!isValidMonthStr(monthStr)) throw new Error(`Invalid month: ${monthStr}`);
  const [y, m] = monthStr.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days = Array.from({ length: daysInMonth }, (_, i) =>
    computeDailySky(`${y}-${pad2(m)}-${pad2(i + 1)}`)
  );
  const sunIngress = sunIngressOfMonth(y, m);

  const ranges: Array<[number, number]> = [
    [1, 5],
    [6, 10],
    [11, 15],
    [16, 20],
    [21, daysInMonth],
  ];
  const segments: MonthlySegment[] = ranges.map(([start, end]) => {
    const mid = Math.floor((start + end) / 2);
    const startDate = `${y}-${pad2(m)}-${pad2(start)}`;
    const endDate = `${y}-${pad2(m)}-${pad2(end)}`;
    const local = days.slice(start - 1, end);
    return {
      label: start === end ? `${start}` : `${start}–${end}`,
      startDate,
      endDate,
      sky: days[mid - 1],
      notableAspect: collectAspects(local, 4, false, 1)[0] ?? null,
    };
  });

  return {
    month: monthStr,
    referenceUtcIso: `${monthStr}-01T12:00:00.000Z`,
    newMoonDate: moonPhaseDate(0, y, m),
    fullMoonDate: moonPhaseDate(180, y, m),
    sunIngressDate: sunIngress?.date ?? null,
    sunIngressSign: sunIngress?.sign ?? null,
    moonSigns: uniqueSigns(days.map((d) => d.moonSign)),
    notableAspects: collectAspects(days, 2.5, true, 4),
    days: daysInMonth,
    segments,
  };
}

export function computeMonthlySignForecast(sky: MonthlySky, sign: ZodiacSignId): MonthlySignForecast {
  const [y, m] = sky.month.split("-").map(Number);
  const sunSign = SIGN_NAMES[sky.sunIngressSign ?? sky.segments[0].sky.sunSign];
  const ingress = sky.sunIngressDate
    ? {
        zh: `太阳于 ${sky.sunIngressDate} 进入${sunSign.zh}`,
        en: `the Sun enters ${sunSign.en} on ${sky.sunIngressDate}`,
      }
    : {
        zh: `太阳全月停留在${sunSign.zh}`,
        en: `the Sun stays in ${sunSign.en} all month`,
      };

  // Primary house is the most frequent whole-sign Moon house across the month.
  const counter = new Map<number, number>();
  for (const segment of sky.segments) {
    const span = Number(segment.endDate.slice(8)) - Number(segment.startDate.slice(8)) + 1;
    const house = houseOf(segment.sky, sign, "Moon");
    counter.set(house, (counter.get(house) ?? 0) + span);
  }
  let primaryHouse = 1;
  let best = -1;
  for (const [house, count] of counter) {
    if (count > best) {
      best = count;
      primaryHouse = house;
    }
  }

  const rulerAspects = aspectsInvolvingRuler(sky.notableAspects, sign);
  const tightest = rulerAspects[0] ?? sky.notableAspects[0] ?? null;
  const theme = tempoOf(tightest);
  const harmonious = rulerAspects.filter((a) => HARMONIOUS.has(a.type)).length;
  const tense = rulerAspects.filter((a) => !HARMONIOUS.has(a.type)).length;
  const focus = Math.max(1, Math.min(5, 3 + harmonious - tense)) as MonthlySignForecast["focus"];
  const aspectText = describeAspect(tightest);

  const monthlySegments: MonthlySegmentForecast[] = sky.segments.map((segment) => {
    const segRuler = aspectsInvolvingRuler(segment.notableAspect ? [segment.notableAspect] : [], sign);
    const segTheme = tempoOf(segRuler[0] ?? segment.notableAspect);
    const segHouse = houseOf(segment.sky, sign, "Moon");
    const moonName = SIGN_NAMES[segment.sky.moonSign];
    return {
      label: segment.label,
      startDate: segment.startDate,
      endDate: segment.endDate,
      moonHouse: segHouse,
      theme: segTheme,
      anchor: {
        zh: `${segment.label} 日 · 月亮在${moonName.zh}，行经第 ${segHouse} 宫`,
        en: `${segment.label} · Moon in ${moonName.en}, house ${segHouse}`,
      },
      note: MONTHLY_SEGMENT_NOTES[segHouse][segTheme],
    };
  });

  const newMoonText = sky.newMoonDate
    ? { zh: `新月 ${sky.newMoonDate.slice(5)}`, en: `New Moon ${sky.newMoonDate.slice(5)}` }
    : { zh: "本月无新月", en: "no New Moon this month" };
  const fullMoonText = sky.fullMoonDate
    ? { zh: `满月 ${sky.fullMoonDate.slice(5)}`, en: `Full Moon ${sky.fullMoonDate.slice(5)}` }
    : { zh: "本月无满月", en: "no Full Moon this month" };

  return {
    sign,
    focus,
    theme,
    primaryHouse,
    anchor: {
      zh: `${y} 年 ${m} 月：${newMoonText.zh}、${fullMoonText.zh}；${ingress.zh}；${aspectText.zh}。`,
      en: `${y}-${pad2(m)}: ${newMoonText.en}, ${fullMoonText.en}; ${ingress.en}; ${aspectText.en}.`,
    },
    event: MONTHLY_OVERVIEWS[primaryHouse][theme],
    action: MONTHLY_ACTIONS[primaryHouse],
    segments: monthlySegments,
  };
}

/** Exposed for deterministic verification of date-window and astronomy event helpers. */
export { addDays, ZODIAC_ORDER, moonPhaseDate, sunIngressOfMonth };
