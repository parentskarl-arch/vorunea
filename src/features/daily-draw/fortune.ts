import type { Locale } from "@/types";
import { ASPECT_GLYPHS, ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { SIGN_NAMES } from "@/features/birth-chart/share-card";
import {
  computeDailySky,
  dateOrdinal,
  isValidDateStr,
  type DailySky,
  type MoonPhaseId,
} from "@/features/horoscope/calculator";
import {
  ANCHOR_LABELS,
  DRAW_CARDS,
  PHASE_NAMES,
  TIER_NAMES,
  type DrawAnchor,
  type DrawTier,
} from "./copy";

/**
 * Deterministic Daily Draw.
 *
 * The card sequence is seeded from the real sky of the requested date (day
 * ordinal, Moon sign and lunar phase). There is no randomness and no prediction:
 * the card is a reflection prompt whose anchor prints an observable sky fact.
 * Language never changes which card is drawn.
 */

const MOON_PHASE_ORDER: MoonPhaseId[] = [
  "new",
  "waxingCrescent",
  "firstQuarter",
  "waxingGibbous",
  "full",
  "waningGibbous",
  "lastQuarter",
  "waningCrescent",
];

const PLANET_NAMES: Record<string, { en: string; zh: string }> = {
  Sun: { en: "Sun", zh: "太阳" },
  Moon: { en: "Moon", zh: "月亮" },
  Mercury: { en: "Mercury", zh: "水星" },
  Venus: { en: "Venus", zh: "金星" },
  Mars: { en: "Mars", zh: "火星" },
  Jupiter: { en: "Jupiter", zh: "木星" },
  Saturn: { en: "Saturn", zh: "土星" },
};

const STEP = 5; // Coprime with 28: the first 28 draws never repeat a card.

export interface DailyDrawCard {
  date: string;
  drawIndex: number;
  cardId: string;
  glyph: string;
  tier: DrawTier;
  tierLabel: string;
  title: string;
  line: string;
  action: string;
  anchor: DrawAnchor;
  anchorLabel: string;
  skyFact: string;
  isFree: boolean;
}

export interface DailySkySummary {
  date: string;
  sunSignLabel: string;
  moonSignLabel: string;
  moonPhaseLabel: string;
  illumination: number;
}

export function drawCardIdFor(
  dateStr: string,
  drawIndex: number,
  sky: DailySky = computeDailySky(dateStr)
): string {
  if (!isValidDateStr(dateStr)) throw new Error(`Invalid date: ${dateStr}`);
  if (!Number.isInteger(drawIndex) || drawIndex < 1) throw new Error("drawIndex must be >= 1");
  const moonIndex = ZODIAC_ORDER.indexOf(sky.moonSign) + 1;
  const phaseIndex = MOON_PHASE_ORDER.indexOf(sky.moonPhase) + 1;
  const seed = (
    Math.imul(dateOrdinal(dateStr), 2654435761) ^
    Math.imul(moonIndex, 40503) ^
    Math.imul(phaseIndex, 2246822519)
  ) >>> 0;
  const start = seed % DRAW_CARDS.length;
  return DRAW_CARDS[(start + ((drawIndex - 1) * STEP) % DRAW_CARDS.length) % DRAW_CARDS.length].id;
}

function bodyLabel(bodyId: string, locale: Locale): string {
  return PLANET_NAMES[bodyId]?.[locale] ?? bodyId;
}

export function anchorSkyFact(
  sky: DailySky,
  anchor: DrawAnchor,
  locale: Locale
): string {
  if (anchor === "phase") {
    const name = PHASE_NAMES[sky.moonPhase][locale];
    return locale === "zh"
      ? `${name} · 月面照亮 ${sky.illumination}%`
      : `${name} · ${sky.illumination}% illuminated`;
  }
  if (anchor === "aspect") {
    const aspect = sky.aspects[0];
    if (!aspect) {
      return locale === "zh"
        ? "今日主要相位容许度内暂无紧密相位"
        : "No major aspect within orb today";
    }
    const glyph = ASPECT_GLYPHS[aspect.type];
    return `${bodyLabel(aspect.a, locale)} ${glyph} ${bodyLabel(aspect.b, locale)} · ${aspect.orb.toFixed(1)}°`;
  }
  // Card anchors are lowercase ("sun"), while sky bodies use capitalized ids ("Sun").
  const planet = sky.planets.find((p) => p.id.toLowerCase() === anchor);
  if (!planet) return ANCHOR_LABELS[anchor][locale];
  const sign = SIGN_NAMES[locale][planet.sign];
  const rx = planet.retrograde ? (locale === "zh" ? " 逆行" : " Retrograde") : "";
  return `${bodyLabel(planet.id, locale)} ${planet.glyph} ${sign} ${planet.degree}°${rx}`;
}

export function buildDailyDraw(
  dateStr: string,
  drawIndex: number,
  locale: Locale,
  sky: DailySky = computeDailySky(dateStr)
): DailyDrawCard {
  const cardId = drawCardIdFor(dateStr, drawIndex, sky);
  const card = DRAW_CARDS.find((c) => c.id === cardId)!;
  return {
    date: dateStr,
    drawIndex,
    cardId: card.id,
    glyph: card.glyph,
    tier: card.tier,
    tierLabel: TIER_NAMES[card.tier][locale],
    title: card.title[locale],
    line: card.line[locale],
    action: card.action[locale],
    anchor: card.anchor,
    anchorLabel: ANCHOR_LABELS[card.anchor][locale],
    skyFact: anchorSkyFact(sky, card.anchor, locale),
    isFree: drawIndex === 1,
  };
}

export function buildSkySummary(sky: DailySky, locale: Locale): DailySkySummary {
  return {
    date: sky.date,
    sunSignLabel: SIGN_NAMES[locale][sky.sunSign],
    moonSignLabel: SIGN_NAMES[locale][sky.moonSign],
    moonPhaseLabel: PHASE_NAMES[sky.moonPhase][locale],
    illumination: sky.illumination,
  };
}
