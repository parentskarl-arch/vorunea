import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import { PLACEMENT_COPY, getPlacementCopy, hasPlacementCopy } from "./planet-copy";
import type { Locale, ZodiacSignId } from "@/types";

export const PLANETS = ["sun", "moon", "venus", "mars"] as const;
export type PlanetId = (typeof PLANETS)[number];

/** Canonical placement id format: `${planet}-${sign}`, 48 combinations. */
export const PLACEMENT_IDS: string[] = PLANETS.flatMap((planet) =>
  ZODIAC_ORDER.map((sign) => `${planet}-${sign}`)
);

const PLANET_SET = new Set<string>(PLANETS);
const SIGN_SET = new Set<string>(ZODIAC_ORDER);

export function isPlacementId(value: string): boolean {
  const [planet, sign] = value.split("-");
  return PLANET_SET.has(planet) && SIGN_SET.has(sign) && hasPlacementCopy(value);
}

export function placementParts(id: string): { planet: PlanetId; sign: ZodiacSignId } | null {
  const [planet, sign] = id.split("-");
  if (!PLANET_SET.has(planet) || !SIGN_SET.has(sign) || !hasPlacementCopy(id)) return null;
  return { planet: planet as PlanetId, sign: sign as ZodiacSignId };
}

export function getPlacement(id: string, lang: Locale) {
  const parts = placementParts(id);
  if (!parts) return null;
  const copy = getPlacementCopy(id, lang);
  if (!copy) return null;
  return { ...parts, copy, profile: ZODIAC_PROFILES[parts.sign] };
}

/** All placements of `planet`, in zodiac order. */
export function getPlacementsForPlanet(planet: PlanetId): string[] {
  return ZODIAC_ORDER.map((sign) => `${planet}-${sign}`);
}

/** All four placements in `sign`, in PLANETS order. */
export function getPlacementsForSign(sign: ZodiacSignId): string[] {
  return PLANETS.map((planet) => `${planet}-${sign}`);
}

export const PLANET_META: Record<PlanetId, {
  glyph: string;
  key: "Sun" | "Moon" | "Venus" | "Mars";
  en: { label: string; theme: string; question: string };
  zh: { label: string; theme: string; question: string };
}> = {
  sun: {
    glyph: "☉",
    key: "Sun",
    en: {
      label: "Sun",
      theme: "Core identity and how you take the initiative",
      question: "What makes you feel most like yourself?",
    },
    zh: {
      label: "太阳",
      theme: "核心自我与主动发力的方式",
      question: "什么时候你最像自己？",
    },
  },
  moon: {
    glyph: "☽",
    key: "Moon",
    en: {
      label: "Moon",
      theme: "Emotional needs, memory and what makes you feel safe",
      question: "What actually settles you when the day goes wrong?",
    },
    zh: {
      label: "月亮",
      theme: "情绪需求、记忆与安全感从何而来",
      question: "日子不顺时，什么才真能让你松下来？",
    },
  },
  venus: {
    glyph: "♀",
    key: "Venus",
    en: {
      label: "Venus",
      theme: "Affection, taste and what you consider worth keeping",
      question: "How do you show that you care, and how do you read it?",
    },
    zh: {
      label: "金星",
      theme: "喜欢的方式、审美与认为值得留住的东西",
      question: "你怎么表达在意，又怎么认出别人的在意？",
    },
  },
  mars: {
    glyph: "♂",
    key: "Mars",
    en: {
      label: "Mars",
      theme: "Drive, assertion and how you handle friction",
      question: "What makes you move, and what happens when you are blocked?",
    },
    zh: {
      label: "火星",
      theme: "行动力、争取方式与遇到阻力时的反应",
      question: "什么能让你动起来，被挡住时又会怎样？",
    },
  },
};

export const TOTAL_PLACEMENTS = Object.keys(PLACEMENT_COPY).length;
