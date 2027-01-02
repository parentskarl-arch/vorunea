import { ZODIAC_ELEMENTS, ZODIAC_MODALITIES, ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import { PAIR_COPY, type PairCopy } from "./pair-copy";
import type { Locale, ZodiacSignId } from "@/types";

/** Canonical pair id format: `${first}-${second}` in ZODIAC_ORDER order. */
export const PAIR_IDS: string[] = Object.keys(PAIR_COPY).sort((a, b) => {
  const [a1, a2] = a.split("-");
  const [b1, b2] = b.split("-");
  return ZODIAC_ORDER.indexOf(a1 as ZodiacSignId) - ZODIAC_ORDER.indexOf(b1 as ZodiacSignId) ||
    ZODIAC_ORDER.indexOf(a2 as ZodiacSignId) - ZODIAC_ORDER.indexOf(b2 as ZodiacSignId);
});

const SIGN_SET = new Set<string>(ZODIAC_ORDER);

export function isPairId(value: string): boolean {
  const [a, b] = value.split("-");
  return SIGN_SET.has(a) && SIGN_SET.has(b) && a !== b && value in PAIR_COPY;
}

/** Collapses reversed slugs like `taurus-aries` onto their single canonical URL. */
export function canonicalPairId(a: string, b: string): string | null {
  if (!SIGN_SET.has(a) || !SIGN_SET.has(b) || a === b) return null;
  const first = ZODIAC_ORDER.indexOf(a as ZodiacSignId) < ZODIAC_ORDER.indexOf(b as ZodiacSignId) ? a : b;
  const second = first === a ? b : a;
  const id = `${first}-${second}`;
  return id in PAIR_COPY ? id : null;
}

export function pairSigns(id: string): [ZodiacSignId, ZodiacSignId] | null {
  const [a, b] = id.split("-");
  if (!SIGN_SET.has(a) || !SIGN_SET.has(b)) return null;
  return [a as ZodiacSignId, b as ZodiacSignId];
}

export function getPairCopy(id: string, lang: Locale): PairCopy | null {
  return PAIR_COPY[id]?.[lang] ?? null;
}

/** All canonical pairings that include `sign`, in zodiac order. */
export function getPairsForSign(sign: ZodiacSignId): string[] {
  return PAIR_IDS.filter((id) => id.startsWith(`${sign}-`) || id.endsWith(`-${sign}`));
}

export type ElementRelation = "same" | "complementary" | "contrast";

export function elementRelation(a: ZodiacSignId, b: ZodiacSignId): ElementRelation {
  const ea = ZODIAC_ELEMENTS[a];
  const eb = ZODIAC_ELEMENTS[b];
  if (ea === eb) return "same";
  if ((ea === "fire" && eb === "air") || (ea === "air" && eb === "fire") ||
      (ea === "earth" && eb === "water") || (ea === "water" && eb === "earth")) {
    return "complementary";
  }
  return "contrast";
}

export interface PairFacts {
  relation: ElementRelation;
  relationLabel: string;
  modalityLabel: string;
  rulerLine: string;
}

/** Factual, non-predictive framing derived from the sign profiles (not a forecast). */
export function pairFacts(a: ZodiacSignId, b: ZodiacSignId, lang: Locale): PairFacts {
  const pa = ZODIAC_PROFILES[a];
  const pb = ZODIAC_PROFILES[b];
  const relation = elementRelation(a, b);
  const sameModality = ZODIAC_MODALITIES[a] === ZODIAC_MODALITIES[b];
  const sameRuler = pa.ruler === pb.ruler;

  const relationLabels: Record<Locale, Record<ElementRelation, string>> = {
    en: {
      same: "Same element",
      complementary: "Complementary elements",
      contrast: "Contrasting elements",
    },
    zh: {
      same: "同元素",
      complementary: "互补元素",
      contrast: "对照元素",
    },
  };
  const modalityLabels: Record<Locale, { same: string; mixed: string }> = {
    en: {
      same: "Same modality — similar pace and style of acting",
      mixed: "Mixed modalities — different ways of starting and responding",
    },
    zh: {
      same: "同模态 — 起步与行事的节奏相近",
      mixed: "混合模态 — 发起与回应的方式不同",
    },
  };
  const rulerLines: Record<Locale, { same: string; different: string }> = {
    en: {
      same: `Both are traditionally linked with ${pa.ruler}, so themes of ${pa.ruler.toLowerCase()} show up in both stories.`,
      different: `Traditional rulers are ${pa.ruler} and ${pb.ruler} — two different lenses on motive and style.`,
    },
    zh: {
      same: `两者传统守护星同为${pa.ruler}，${pa.ruler}相关的主题会在两人的叙述里反复出现。`,
      different: `传统守护星分别为${pa.ruler}与${pb.ruler}，看动机与行事方式的镜头并不相同。`,
    },
  };

  return {
    relation,
    relationLabel: relationLabels[lang][relation],
    modalityLabel: modalityLabels[lang][sameModality ? "same" : "mixed"],
    rulerLine: rulerLines[lang][sameRuler ? "same" : "different"],
  };
}
