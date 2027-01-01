import type { ZodiacSignId } from "@/types";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import type { DailySky, SignForecast } from "./calculator";
import type { BilingualText } from "./copy";
import { HOUSE_ACTIONS, HOUSE_EVENTS, SIGN_NAMES } from "./house-copy";

/**
 * Event-oriented daily reading layer.
 *
 * All astronomical anchors come from `computeDailySky` (astronomy-engine at 12:00 UTC).
 * Editorial prose is written from scratch in both languages and mapped to a
 * whole-sign house lens (the Sun sign is treated as house 1 for reading only;
 * it is not a substitute for a calculated birth chart). No prediction of
 * outcomes, no LLM, no copied sources.
 */

export interface TransitReading {
  anchor: BilingualText;
  event: BilingualText;
  action: BilingualText;
}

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

/** Whole-sign house occupied by a body, counted from the chosen Sun sign as house 1. */
export function houseOf(sky: DailySky, sign: ZodiacSignId, bodyId: string): number {
  const body = sky.planets.find((p) => p.id === bodyId);
  if (!body) return 1;
  const offset = ZODIAC_ORDER.indexOf(body.sign) - ZODIAC_ORDER.indexOf(sign);
  return (((offset % 12) + 12) % 12) + 1;
}


function buildAnchor(sky: DailySky, sign: ZodiacSignId): BilingualText {
  const moonHouse = houseOf(sky, sign, "Moon");
  const moonSign = SIGN_NAMES[sky.moonSign];
  const closest = sky.aspects
    .filter((a) => Boolean(ASPECT_NAMES[a.type]))
    .slice()
    .sort((a, b) => a.orb - b.orb)[0];

  if (closest && closest.orb <= 6) {
    const a = PLANET_NAMES[closest.a] ?? { zh: closest.a, en: closest.a };
    const b = PLANET_NAMES[closest.b] ?? { zh: closest.b, en: closest.b };
    const asp = ASPECT_NAMES[closest.type];
    return {
      zh: `月亮在${moonSign.zh}，行经你太阳星座起算的第 ${moonHouse} 宫；${a.zh}与${b.zh}${asp.zh}（容许度 ${closest.orb.toFixed(1)}°）。`,
      en: `The Moon is in ${moonSign.en}, moving through house ${moonHouse} from your Sun sign; ${a.en} and ${b.en} form a ${asp.en} (orb ${closest.orb.toFixed(1)}°).`,
    };
  }

  return {
    zh: `月亮在${moonSign.zh}，行经你太阳星座起算的第 ${moonHouse} 宫；当日无 6° 内的紧密主要相位。`,
    en: `The Moon is in ${moonSign.en}, moving through house ${moonHouse} from your Sun sign; no major aspect falls within 6° today.`,
  };
}

export function computeTransitReading(sky: DailySky, forecast: SignForecast): TransitReading {
  const moonHouse = houseOf(sky, forecast.sign, "Moon");
  return {
    anchor: buildAnchor(sky, forecast.sign),
    event: HOUSE_EVENTS[moonHouse][forecast.theme],
    action: HOUSE_ACTIONS[moonHouse],
  };
}
