import type { Locale } from "@/types";
import { ASPECT_GLYPHS } from "@/features/birth-chart/calculator";
import { SIGN_NAMES } from "@/features/birth-chart/share-card";
import {
  computeDailySky,
  dateOrdinal,
  isValidDateStr,
  type DailySky,
} from "@/features/horoscope/calculator";
import {
  ANCHOR_LABELS,
  DRAW_CARDS,
  PHASE_NAMES,
  TIER_NAMES,
  type DrawAnchor,
  type DrawTier,
} from "./copy";
import { DRAW_QUESTIONS } from "./questions";

/**
 * Deterministic Daily Draw.
 *
 * The card sequence is a deterministic rotation over the library: the date
 * ordinal picks that day's starting card, so every card is the first draw
 * exactly once per full cycle (36 days) and no card repeats as the first draw
 * within a cycle. Draws 1-6 on the same day are distinct because the step (5)
 * is coprime with the library size. The same date always returns the same
 * sequence for every reader, and language never changes which card is drawn.
 *
 * The sky object is still accepted so callers can pass a precomputed sky, and
 * the card's anchor prints an observable sky fact. There is no randomness and
 * no prediction: the card is a reflection prompt, not a forecast.
 */

const STEP = 5; // Coprime with 36: within a day all draws differ.

const PLANET_NAMES: Record<string, { en: string; zh: string }> = {
  Sun: { en: "Sun", zh: "太阳" },
  Moon: { en: "Moon", zh: "月亮" },
  Mercury: { en: "Mercury", zh: "水星" },
  Venus: { en: "Venus", zh: "金星" },
  Mars: { en: "Mars", zh: "火星" },
  Jupiter: { en: "Jupiter", zh: "木星" },
  Saturn: { en: "Saturn", zh: "土星" },
};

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
  question: string;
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
  _sky: DailySky = computeDailySky(dateStr)
): string {
  if (!isValidDateStr(dateStr)) throw new Error(`Invalid date: ${dateStr}`);
  if (!Number.isInteger(drawIndex) || drawIndex < 1) throw new Error("drawIndex must be >= 1");
  const size = DRAW_CARDS.length;
  const start = ((dateOrdinal(dateStr) % size) + size) % size;
  return DRAW_CARDS[(start + ((drawIndex - 1) * STEP) % size) % size].id;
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
    question: DRAW_QUESTIONS[card.id]?.[locale] ?? "",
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
