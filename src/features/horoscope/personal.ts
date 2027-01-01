import type { AspectType, ComputedChart } from "@/features/birth-chart/calculator";
import type { ZodiacSignId } from "@/types";
import type { DailySky, ForecastTheme } from "./calculator";
import type { BilingualText } from "./copy";
import { HOUSE_ACTIONS, HOUSE_EVENTS, SIGN_NAMES } from "./house-copy";

/**
 * Personal daily layer: reads today's sky against the visitor's own computed
 * chart. Every number here comes from real astronomical positions (the natal
 * chart computed by the birth-chart engine, today's sky from computeDailySky);
 * the prose only interprets, never invents, and never predicts outcomes.
 *
 * The zodiac order is repeated locally on purpose: importing ZODIAC_ORDER from
 * the calculator would drag astronomy-engine into the client bundle, and this
 * module is consumed by a client component. Pure constants only.
 */

const ZODIAC_SIGN_ORDER: ZodiacSignId[] = [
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

const NATAL_ASPECT_PLANETS = ["Sun", "Moon", "Mercury", "Venus", "Mars"] as const;

const PLANET_DISPLAY: Record<string, BilingualText> = {
  Sun: { zh: "太阳", en: "Sun" },
  Moon: { zh: "月亮", en: "Moon" },
  Mercury: { zh: "水星", en: "Mercury" },
  Venus: { zh: "金星", en: "Venus" },
  Mars: { zh: "火星", en: "Mars" },
};

const ASPECT_LABELS: Record<AspectType, BilingualText> = {
  conjunction: { zh: "合相", en: "conjunction" },
  sextile: { zh: "六合", en: "sextile" },
  square: { zh: "刑相", en: "square" },
  trine: { zh: "三合", en: "trine" },
  opposition: { zh: "对分", en: "opposition" },
};

const MOON_ASPECT_LINES: Record<AspectType, BilingualText> = {
  conjunction: {
    zh: "今天的月亮几乎叠在你的本命行星上——它管的那部分你，今天音量最大。别浪费，也别硬压。",
    en: "Today's Moon sits right on your natal planet — the part of you it rules speaks loudest today. Don't waste it, don't flatten it either.",
  },
  sextile: {
    zh: "月亮和你的本命行星成一个轻松的角度。想开口、想约人，今天都比平时容易一点点。",
    en: "The Moon makes an easy angle to your natal planet. Starting the conversation or the invitation is a little lighter today.",
  },
  square: {
    zh: "月亮和你的本命行星较着劲。那件反复在脑子里过的事，不是变严重了，是被照得更清楚了。",
    en: "The Moon pushes against your natal planet. The thing looping in your head isn't worse today — it's just better lit.",
  },
  trine: {
    zh: "月亮和你的本命行星是顺的。今天做成的小事会比平时多给一点正反馈，收下就好。",
    en: "The Moon runs smooth with your natal planet. Small wins today come back with a little extra credit — just take it.",
  },
  opposition: {
    zh: "月亮正对着你的本命行星。别人今天更像镜子：让你烦的那个点，常常也是自己的点。",
    en: "The Moon faces off with your natal planet. People act like mirrors today: the thing that annoys you is often your own thing.",
  },
};

/** 0..360 signed-free angular distance between two ecliptic longitudes. */
function angleBetween(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

/** Same semantics as relationToSign in ./calculator, without its imports. */
function moonRelationToSign(moonLon: number, sign: ZodiacSignId): number {
  const signMidpoint = ZODIAC_SIGN_ORDER.indexOf(sign) * 30 + 15;
  const angle = angleBetween(moonLon, signMidpoint);
  const table: Array<{ angle: number; weight: number }> = [
    { angle: 0, weight: 1 },
    { angle: 60, weight: 2 },
    { angle: 90, weight: -1 },
    { angle: 120, weight: 2 },
    { angle: 180, weight: -1 },
  ];
  for (const row of table) {
    if (Math.abs(angle - row.angle) <= 15) return row.weight;
  }
  return 0;
}

/** Mirrors computeSignForecast's theme derivation so both lenses agree. */
function personalTheme(sky: DailySky, sunSign: ZodiacSignId, rulerId: string): ForecastTheme {
  const moon = sky.planets.find((p) => p.id === "Moon");
  const relationWeight = moon ? moonRelationToSign(moon.longitude, sunSign) : 0;
  const rulerAspects = sky.aspects.filter((a) => a.a === rulerId || a.b === rulerId);
  const rulerWeight = rulerAspects.some((a) => a.type === "conjunction" || a.type === "sextile" || a.type === "trine")
    ? 1
    : rulerAspects.some((a) => a.type === "square" || a.type === "opposition")
      ? -1
      : 0;
  const raw = 3 + relationWeight + rulerWeight;
  const focus = Math.max(1, Math.min(5, raw));
  return focus >= 4 ? "flow" : focus <= 2 ? "reset" : "steady";
}

/**
 * Whole-sign house of today's Moon counted from the natal lens: the ascendant
 * when the birth time is known, the natal Sun otherwise (labelled honestly by
 * the UI as an approximation).
 */
function moonHouseInNatalChart(chart: ComputedChart, sky: DailySky): number {
  const moon = sky.planets.find((p) => p.id === "Moon");
  if (!moon) return 1;
  const lensSign = chart.risingSign ?? chart.sunSign;
  const offset = ZODIAC_SIGN_ORDER.indexOf(moon.sign) - ZODIAC_SIGN_ORDER.indexOf(lensSign);
  return (((offset % 12) + 12) % 12) + 1;
}

export interface PersonalNatalAspect {
  planetId: string;
  type: AspectType;
  orb: number;
  line: BilingualText;
}

export interface PersonalDaily {
  /** Which lens the house count uses — honest about the no-birth-time case. */
  lensNote: BilingualText;
  /** "Moon in your house N" headline, lens included. */
  moonHouseLine: BilingualText;
  houseEvent: BilingualText;
  houseAction: BilingualText;
  natalAspect: PersonalNatalAspect | null;
  badges: { moonSign: string; risingSign: string | null; sunSign: string };
}

export function buildPersonalDaily(chart: ComputedChart, sky: DailySky, locale: "zh" | "en"): PersonalDaily {
  const moonHouse = moonHouseInNatalChart(chart, sky);
  const timeKnown = chart.risingSign !== null;
  const lensNote: BilingualText = timeKnown
    ? {
        zh: "宫位从你本命上升点所在的星座起算（等宫制）。",
        en: "Houses counted from your natal ascendant sign (whole-sign).",
      }
    : {
        zh: "出生时间未知：宫位从你的太阳星座起算，属近似视角，上升不参与。",
        en: "Birth time unknown: houses are counted from your Sun sign as an approximation; the ascendant isn't used.",
      };

  const moonHouseLine: BilingualText = {
    zh: `今天的月亮，正走在你星盘的第 ${moonHouse} 宫。`,
    en: `Today's Moon is moving through house ${moonHouse} of your chart.`,
  };

  // Theme mirrors the sun-sign forecast derivation, applied to this person's Sun.
  const theme = personalTheme(sky, chart.sunSign, SUN_RULERS[chart.sunSign]);

  const natalAspect = findTightestNatalMoonAspect(chart, sky);

  return {
    lensNote,
    moonHouseLine,
    houseEvent: HOUSE_EVENTS[moonHouse][theme],
    houseAction: HOUSE_ACTIONS[moonHouse],
    natalAspect,
    badges: {
      moonSign: SIGN_NAMES[chart.moonSign][locale],
      risingSign: chart.risingSign ? SIGN_NAMES[chart.risingSign][locale] : null,
      sunSign: SIGN_NAMES[chart.sunSign][locale],
    },
  };
}

const SUN_RULERS: Record<ZodiacSignId, string> = {
  aries: "Mars",
  taurus: "Venus",
  gemini: "Mercury",
  cancer: "Moon",
  leo: "Sun",
  virgo: "Mercury",
  libra: "Venus",
  scorpio: "Mars",
  sagittarius: "Jupiter",
  capricorn: "Saturn",
  aquarius: "Saturn",
  pisces: "Jupiter",
};

function findTightestNatalMoonAspect(chart: ComputedChart, sky: DailySky): PersonalNatalAspect | null {
  const moon = sky.planets.find((p) => p.id === "Moon");
  if (!moon) return null;
  const ASPECT_ANGLES: Array<{ type: AspectType; angle: number }> = [
    { type: "conjunction", angle: 0 },
    { type: "sextile", angle: 60 },
    { type: "square", angle: 90 },
    { type: "trine", angle: 120 },
    { type: "opposition", angle: 180 },
  ];
  let best: PersonalNatalAspect | null = null;
  for (const planet of chart.planets) {
    if (!(NATAL_ASPECT_PLANETS as readonly string[]).includes(planet.id)) continue;
    const angle = angleBetween(moon.longitude, planet.longitude);
    for (const row of ASPECT_ANGLES) {
      const orb = Math.abs(angle - row.angle);
      if (orb > 6) continue;
      if (!best || orb < best.orb) {
        best = {
          planetId: planet.id,
          type: row.type,
          orb,
          line: MOON_ASPECT_LINES[row.type],
        };
      }
    }
  }
  return best;
}

export function personalAspectLabel(aspect: PersonalNatalAspect): BilingualText {
  const planet = PLANET_DISPLAY[aspect.planetId] ?? { zh: aspect.planetId, en: aspect.planetId };
  const asp = ASPECT_LABELS[aspect.type];
  return {
    zh: `月亮与你本命${planet.zh}成${asp.zh}（相差 ${aspect.orb.toFixed(1)}°）`,
    en: `Moon aspects your natal ${planet.en} by ${asp.en} (${aspect.orb.toFixed(1)}° orb)`,
  };
}
