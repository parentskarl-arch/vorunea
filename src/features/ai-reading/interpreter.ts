import {
  ASPECT_GLYPHS,
  getHouseNumber,
  type ComputedChart,
  type PlanetPlacement,
} from "../birth-chart/calculator";
import { ZODIAC_PROFILES } from "../zodiac/data";
import type { Locale, ZodiacSignId } from "../../types";
import {
  ASPECT_TONE,
  ELEMENT_STYLE,
  HOUSE_THEMES,
  MODALITY_STYLE,
  PLANET_THEMES,
} from "./knowledge";
import { PLANET_NAMES, SIGN_NAMES } from "./labels";

/**
 * Layer 2 -> structured reading.
 * Every statement is derived from `ComputedChart` plus the editorial knowledge base.
 * This output is deterministic, verifiable and is also the canonical fact sheet
 * handed to the optional LLM wording layer.
 */

export interface ReadingSection {
  id: "identity" | "emotions" | "connection" | "drive" | "direction";
  title: string;
  body: string;
}

export interface KeyPlacement {
  id: string;
  glyph: string;
  planet: string;
  sign: string;
  position: string;
  house: number | null;
  theme: string;
  estimated: boolean;
}

export interface KeyAspect {
  label: string;
  glyph: string;
  orb: string;
  interpretation: string;
  estimated: boolean;
}

export interface DeepReading {
  locale: Locale;
  mode: "rule" | "ai";
  headline: string;
  sections: ReadingSection[];
  strengths: string[];
  blindSpots: string[];
  growth: string;
  keyPlacements: KeyPlacement[];
  keyAspects: KeyAspect[];
  disclaimer: string;
}

/** Canonical computed fact sheet; used to ground and verify any LLM wording. */
export function chartFacts(chart: ComputedChart, locale: Locale): string[] {
  const asc = chart.ascendantLongitude;
  const lines = chart.planets.map((p) => {
    const house = asc === null ? "" : ` H${getHouseNumber(p.longitude, asc)}`;
    return `${planetLabel(p.id, locale)} ${signLabel(p.sign, locale)} ${dm(p)}${house}${p.retrograde ? " Rx" : ""}${chart.timeUnknown ? " (est.)" : ""}`;
  });
  lines.push(`Ascendant: ${asc === null ? "not calculated" : `${signLabel(chart.risingSign!, locale)} ${asc.toFixed(4)}°`}`);
  lines.push(`Midheaven: ${chart.midheavenLongitude === null ? "not calculated" : `${signLabel(chart.midheavenSign!, locale)} ${chart.midheavenLongitude.toFixed(4)}°`}`);
  return lines;
}

function signLabel(id: ZodiacSignId, locale: Locale): string {
  return `${ZODIAC_PROFILES[id].glyph} ${SIGN_NAMES[locale][id]}`;
}

function planetLabel(id: string, locale: Locale): string {
  return PLANET_NAMES[locale][id] ?? id;
}

function dm(p: PlanetPlacement): string {
  return `${String(p.degree).padStart(2, "0")}°${String(p.minute).padStart(2, "0")}′`;
}

function planet(chart: ComputedChart, id: string): PlanetPlacement | undefined {
  return chart.planets.find((p) => p.id === id);
}

function estimateNote(locale: Locale, chart: ComputedChart): string {
  if (!chart.timeUnknown) return "";
  return locale === "zh"
    ? "（出生时间未知，月亮、水星、金星、火星及相位按当地中午 12:00 估算；上升与宫位未计算）"
    : " (birth time unknown: Moon, Mercury, Venus, Mars and aspects are estimates for local noon 12:00; Ascendant and houses are not calculated)";
}

export function interpretDeepChart(chart: ComputedChart, locale: Locale): DeepReading {
  const sun = planet(chart, "Sun")!;
  const moon = planet(chart, "Moon")!;
  const mercury = planet(chart, "Mercury")!;
  const venus = planet(chart, "Venus")!;
  const mars = planet(chart, "Mars")!;
  const jupiter = planet(chart, "Jupiter")!;
  const saturn = planet(chart, "Saturn")!;
  const sunProfile = ZODIAC_PROFILES[sun.sign];
  const moonProfile = ZODIAC_PROFILES[moon.sign];
  const venusProfile = ZODIAC_PROFILES[venus.sign];
  const marsProfile = ZODIAC_PROFILES[mars.sign];
  const saturnProfile = ZODIAC_PROFILES[saturn.sign];
  const rising = chart.risingSign ? ZODIAC_PROFILES[chart.risingSign] : null;
  const mc = chart.midheavenSign ? ZODIAC_PROFILES[chart.midheavenSign] : null;
  const est = estimateNote(locale, chart);
  const asc = chart.ascendantLongitude;

  const keyIds = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"];
  const keyPlacements: KeyPlacement[] = keyIds.map((id) => {
    const p = planet(chart, id)!;
    const theme = PLANET_THEMES[id];
    return {
      id,
      glyph: p.glyph,
      planet: planetLabel(id, locale),
      sign: signLabel(p.sign, locale),
      position: dm(p) + (p.retrograde ? " ℞" : ""),
      house: asc === null ? null : getHouseNumber(p.longitude, asc),
      theme: theme.domain[locale],
      estimated: chart.timeUnknown,
    };
  });

  const personalAspectIds = new Set(["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"]);
  const matchedAspects = chart.aspects
    .filter((a) => personalAspectIds.has(a.a) && personalAspectIds.has(a.b))
    .slice(0, 6);
  const keyAspects: KeyAspect[] = matchedAspects.map((a) => {
    const tone = ASPECT_TONE[a.type];
    const aName = planetLabel(a.a, locale);
    const bName = planetLabel(a.b, locale);
    return {
      label: `${aName} ${ASPECT_GLYPHS[a.type]} ${bName}`,
      glyph: ASPECT_GLYPHS[a.type],
      orb: `${a.orb.toFixed(1)}°`,
      interpretation: tone[locale],
      estimated: a.estimated,
    };
  });

  const houseOf = (p: PlanetPlacement) => (asc === null ? null : getHouseNumber(p.longitude, asc));
  const sunHouse = houseOf(sun);
  const moonHouse = houseOf(moon);
  const venusHouse = houseOf(venus);

  const sunHouseNote = sunHouse === null
    ? ""
    : locale === "zh"
      ? `落在第 ${sunHouse} 宫（${HOUSE_THEMES[sunHouse - 1].zh}），让这份自我表达更常在那片生活场景里被看见。`
      : `in house ${sunHouse} (${HOUSE_THEMES[sunHouse - 1].en}), so this identity tends to be expressed most visibly in that area of life.`;
  const moonHouseNote = moonHouse === null
    ? ""
    : locale === "zh"
      ? `月亮位于第 ${moonHouse} 宫（${HOUSE_THEMES[moonHouse - 1].zh}），安全感往往与这一块日常紧密相连。`
      : `With the Moon in house ${moonHouse} (${HOUSE_THEMES[moonHouse - 1].en}), a sense of safety is closely tied to that area of life.`;

  const sections: ReadingSection[] = locale === "zh"
    ? [
        {
          id: "identity",
          title: "你是谁：核心身份",
          body: `太阳落在${signLabel(sun.sign, "zh")} ${dm(sun)}，${sunProfile.overview.zh} ${PLANET_THEMES.Sun.inSign.zh}。${sunHouseNote}${rising ? `上升${signLabel(rising.id, "zh")}则决定了别人最初读到的气场：${rising.overview.zh}` : ""}${est}`,
        },
        {
          id: "emotions",
          title: "情绪底层：你如何真正安心",
          body: `月亮落在${signLabel(moon.sign, "zh")} ${dm(moon)}，${PLANET_THEMES.Moon.inSign.zh}。${moonProfile.love.zh} ${moonHouseNote} 水星在${signLabel(mercury.sign, "zh")}，${PLANET_THEMES.Mercury.inSign.zh}。${ELEMENT_STYLE[ZODIAC_PROFILES[moon.sign].element].zh}${MODALITY_STYLE[ZODIAC_PROFILES[moon.sign].modality].zh}${est}`,
        },
        {
          id: "connection",
          title: "亲密与吸引：你靠近谁、怎么靠近",
          body: `金星在${signLabel(venus.sign, "zh")}${venusHouse === null ? "" : `（第 ${venusHouse} 宫）`}，${PLANET_THEMES.Venus.inSign.zh}：${venusProfile.love.zh} 火星在${signLabel(mars.sign, "zh")}，${PLANET_THEMES.Mars.inSign.zh}：${marsProfile.career.zh} 把月亮与金星合看，能分辨「被什么吸引」与「在什么里安心」是否同向。${est}`,
        },
        {
          id: "drive",
          title: "行动与边界：你如何把想法落地",
          body: `火星${signLabel(mars.sign, "zh")}给出发力方式，土星${signLabel(saturn.sign, "zh")} ${dm(saturn)}提示成熟的空间：${PLANET_THEMES.Saturn.inSign.zh}——${saturnProfile.challenges.zh} 两者放在一起，适合把「想做的」拆成可验证的小步，而不是一次押上全部。${est}`,
        },
        {
          id: "direction",
          title: "成长方向：把天赋变成长期优势",
          body: `木星在${signLabel(jupiter.sign, "zh")}，${PLANET_THEMES.Jupiter.inSign.zh}：${ZODIAC_PROFILES[jupiter.sign].career.zh} ${mc ? `中天${signLabel(mc.id, "zh")}为公共角色添上一层${mc.keywords.zh.join("、")}的色彩。` : "精确出生时间可进一步确认中天与公共角色方向。"}${keyAspects.length > 0 ? ` 个人行星间最显著的相位包括${keyAspects.slice(0, 2).map((a) => a.label).join("、")}，可作为观察内在拉力的入口。` : ""}${est}`,
        },
      ]
    : [
        {
          id: "identity",
          title: "Who you are: core identity",
          body: `Your Sun sits in ${signLabel(sun.sign, "en")} at ${dm(sun)}. ${sunProfile.overview.en} ${PLANET_THEMES.Sun.inSign.en}. ${sunHouseNote}${rising ? `Your ${signLabel(rising.id, "en")} Ascendant shapes the first impression you make: ${rising.overview.en}` : ""}${est}`,
        },
        {
          id: "emotions",
          title: "Emotional weather: what actually feels safe",
          body: `Your Moon in ${signLabel(moon.sign, "en")} at ${dm(moon)} describes what makes you feel at ease before you have time to think. ${moonProfile.love.en} ${moonHouseNote} Mercury in ${signLabel(mercury.sign, "en")} ${PLANET_THEMES.Mercury.inSign.en}. ${ELEMENT_STYLE[ZODIAC_PROFILES[moon.sign].element].en} ${MODALITY_STYLE[ZODIAC_PROFILES[moon.sign].modality].en}${est}`,
        },
        {
          id: "connection",
          title: "Love and attraction: how you move closer",
          body: `Venus in ${signLabel(venus.sign, "en")}${venusHouse === null ? "" : ` (house ${venusHouse})`}: ${PLANET_THEMES.Venus.inSign.en}. ${venusProfile.love.en} Mars in ${signLabel(mars.sign, "en")}: ${PLANET_THEMES.Mars.inSign.en} ${marsProfile.career.en} Reading Venus alongside the Moon helps separate what draws you in from what lets you relax.${est}`,
        },
        {
          id: "drive",
          title: "Drive and boundaries: making ideas real",
          body: `Mars in ${signLabel(mars.sign, "en")} sets your style of pursuit, while Saturn in ${signLabel(saturn.sign, "en")} at ${dm(saturn)} points to where patience and craft compound: ${PLANET_THEMES.Saturn.inSign.en}. ${saturnProfile.challenges.en} Together they favour turning ambition into testable steps rather than one all-or-nothing bet.${est}`,
        },
        {
          id: "direction",
          title: "Growth direction: turning strengths into practice",
          body: `Jupiter in ${signLabel(jupiter.sign, "en")}: ${PLANET_THEMES.Jupiter.inSign.en}. ${ZODIAC_PROFILES[jupiter.sign].career.en} ${mc ? `A ${signLabel(mc.id, "en")} Midheaven adds a ${mc.keywords.en.join(", ")} flavour to your public role.` : "An exact birth time would confirm the Midheaven and public-role theme."}${keyAspects.length > 0 ? ` The closest personal aspects to explore are ${keyAspects.slice(0, 2).map((a) => a.label).join(" and ")}.` : ""}${est}`,
        },
      ];

  const strengths = locale === "zh"
    ? [
        `${sunProfile.strengths.zh}`,
        `${moonProfile.strengths.zh}`,
        `${ELEMENT_STYLE[ZODIAC_PROFILES[sun.sign].element].zh}`,
      ]
    : [
        sunProfile.strengths.en,
        moonProfile.strengths.en,
        ELEMENT_STYLE[ZODIAC_PROFILES[sun.sign].element].en,
      ];

  const blindSpots = locale === "zh"
    ? [
        sunProfile.challenges.zh,
        moonProfile.challenges.zh,
        `${PLANET_THEMES.Saturn.note.zh}`,
      ]
    : [
        sunProfile.challenges.en,
        moonProfile.challenges.en,
        PLANET_THEMES.Saturn.note.en,
      ];

  const growth = locale === "zh"
    ? `把${signLabel(sun.sign, "zh")}的${sunProfile.keywords.zh[0]}与${signLabel(moon.sign, "zh")}的${moonProfile.keywords.zh[0]}放在同一张桌上：当外在目标与内在感受不一致时，先照顾后者，再决定前者要不要调整。${keyAspects.length > 0 ? ` 从${keyAspects[0].label}（${keyAspects[0].interpretation}）开始观察，会比泛泛谈「性格」更具体。` : ""}`
    : `Bring the ${signLabel(sun.sign, "en")} theme of ${sunProfile.keywords.en[0]} and the ${signLabel(moon.sign, "en")} theme of ${moonProfile.keywords.en[0]} to the same table: when outward goals and inner comfort disagree, listen to the latter before revising the former.${keyAspects.length > 0 ? ` Start with ${keyAspects[0].label} (${keyAspects[0].interpretation}) for a concrete angle rather than a generic label.` : ""}`;

  const headline = locale === "zh"
    ? `太阳${signLabel(sun.sign, "zh")} · 月亮${signLabel(moon.sign, "zh")}${rising ? ` · 上升${signLabel(rising.id, "zh")}` : ""}`
    : `Sun in ${signLabel(sun.sign, "en")} · Moon in ${signLabel(moon.sign, "en")}${rising ? ` · Ascendant in ${signLabel(rising.id, "en")}` : ""}`;

  const disclaimer = locale === "zh"
    ? "本解读由真实星历计算结果与固定占星知识规则生成，非科学预测；仅供娱乐与自我探索，不构成医疗、财务、法律或人生决策建议，也不保证任何结果。若未填写出生时间，月亮及个人行星、相位与元素统计均为当地中午 12:00 估算，上升、中天与宫位不计算。"
    : "This reading is built from calculated ephemeris data and fixed astrological rules, not scientific prediction. For entertainment and self-exploration only; it is not medical, financial, legal or life advice, and guarantees no outcome. When birth time is unknown, the Moon, personal planets, aspects and element balance are estimates for local noon (12:00), and the Ascendant, Midheaven and houses are not calculated.";

  return {
    locale,
    mode: "rule",
    headline,
    sections,
    strengths,
    blindSpots,
    growth,
    keyPlacements,
    keyAspects,
    disclaimer,
  };
}
