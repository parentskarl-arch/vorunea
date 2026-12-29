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
import { renderAspect } from "./aspect-prose";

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

  const aspectNote = (index: number) =>
    matchedAspects[index] ? ` ${renderAspect(chart, locale, matchedAspects[index])}` : "";

  const houseOf = (p: PlanetPlacement) => (asc === null ? null : getHouseNumber(p.longitude, asc));
  const sunHouse = houseOf(sun);
  const moonHouse = houseOf(moon);
  const venusHouse = houseOf(venus);

  const sunHouseNote = sunHouse === null
    ? ""
    : locale === "zh"
      ? `第 ${sunHouse} 宫（${HOUSE_THEMES[sunHouse - 1].zh}）是它最常露面的生活场景。`
      : `House ${sunHouse} (${HOUSE_THEMES[sunHouse - 1].en}) is where that shows up most often.`;
  const moonHouseNote = moonHouse === null
    ? ""
    : locale === "zh"
      ? `月亮在第 ${moonHouse} 宫（${HOUSE_THEMES[moonHouse - 1].zh}），安心感多半也落在这儿。`
      : `With the Moon in house ${moonHouse} (${HOUSE_THEMES[moonHouse - 1].en}), feeling safe is tied to that part of life.`;

  const sections: ReadingSection[] = locale === "zh"
    ? [
        {
          id: "identity",
          title: "你骨子里是什么样的人",
          body: `太阳在${signLabel(sun.sign, "zh")} ${dm(sun)}，${sunProfile.overview.zh} ${sunHouseNote}${rising ? ` 别人第一眼读到的是上升${signLabel(rising.id, "zh")}：${rising.overview.zh}` : ""}${aspectNote(0)}${est}`,
        },
        {
          id: "emotions",
          title: "什么让你真正放松",
          body: `月亮在${signLabel(moon.sign, "zh")} ${dm(moon)}，${PLANET_THEMES.Moon.inSign.zh} ${moonProfile.love.zh} ${moonHouseNote} 水星在${signLabel(mercury.sign, "zh")}，${PLANET_THEMES.Mercury.inSign.zh} ${ELEMENT_STYLE[ZODIAC_PROFILES[moon.sign].element].zh}${MODALITY_STYLE[ZODIAC_PROFILES[moon.sign].modality].zh}${aspectNote(1)}${est}`,
        },
        {
          id: "connection",
          title: "靠近一个人时，你其实在要什么",
          body: `金星在${signLabel(venus.sign, "zh")}${venusHouse === null ? "" : `（第 ${venusHouse} 宫）`}：${venusProfile.love.zh} 火星在${signLabel(mars.sign, "zh")}：${marsProfile.love.zh} 一个管「被谁吸引」，一个管「怎么靠近」，两者未必同向。${aspectNote(2)}${est}`,
        },
        {
          id: "drive",
          title: "事情变难时，你怎么发力",
          body: `火星${signLabel(mars.sign, "zh")}是你的发力方式，土星${signLabel(saturn.sign, "zh")} ${dm(saturn)}标出需要慢慢攒本事的地方：${saturnProfile.challenges.zh} 急不来的部分，先做一小步比一次押上全部稳妥。${aspectNote(3)}${est}`,
        },
        {
          id: "direction",
          title: "往哪儿走，你会越走越顺",
          body: `木星在${signLabel(jupiter.sign, "zh")}：${ZODIAC_PROFILES[jupiter.sign].career.zh} ${mc ? `中天${signLabel(mc.id, "zh")}给公共角色添了点${mc.keywords.zh.join("、")}的味道。` : "填上精确出生时间，还能进一步看中天与公共角色。"}${aspectNote(4)}${est}`,
        },
      ]
    : [
        {
          id: "identity",
          title: "What you're made of",
          body: `Your Sun is in ${signLabel(sun.sign, "en")} at ${dm(sun)}. ${sunProfile.overview.en} ${sunHouseNote}${rising ? ` People first meet your ${signLabel(rising.id, "en")} Ascendant: ${rising.overview.en}` : ""}${aspectNote(0)}${est}`,
        },
        {
          id: "emotions",
          title: "What actually lets you unwind",
          body: `Your Moon in ${signLabel(moon.sign, "en")} at ${dm(moon)}: ${PLANET_THEMES.Moon.inSign.en} ${moonProfile.love.en} ${moonHouseNote} Mercury in ${signLabel(mercury.sign, "en")} ${PLANET_THEMES.Mercury.inSign.en} ${ELEMENT_STYLE[ZODIAC_PROFILES[moon.sign].element].en} ${MODALITY_STYLE[ZODIAC_PROFILES[moon.sign].modality].en}${aspectNote(1)}${est}`,
        },
        {
          id: "connection",
          title: "What you're really looking for up close",
          body: `Venus in ${signLabel(venus.sign, "en")}${venusHouse === null ? "" : ` (house ${venusHouse})`}: ${venusProfile.love.en} Mars in ${signLabel(mars.sign, "en")}: ${marsProfile.love.en} One pulls you toward someone, the other sets how you move in — they don't always point the same way.${aspectNote(2)}${est}`,
        },
        {
          id: "drive",
          title: "How you push when it gets hard",
          body: `Mars in ${signLabel(mars.sign, "en")} sets your style of pursuit. Saturn in ${signLabel(saturn.sign, "en")} at ${dm(saturn)} marks where skill builds slowly: ${saturnProfile.challenges.en} When something won't rush, one solid step beats betting everything at once.${aspectNote(3)}${est}`,
        },
        {
          id: "direction",
          title: "Where you gain momentum",
          body: `Jupiter in ${signLabel(jupiter.sign, "en")}: ${ZODIAC_PROFILES[jupiter.sign].career.en} ${mc ? `A ${signLabel(mc.id, "en")} Midheaven brings a ${mc.keywords.en.join(", ")} note to your public role.` : "Add an exact birth time to confirm the Midheaven and public-role theme."}${aspectNote(4)}${est}`,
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
    ? `${signLabel(sun.sign, "zh")}想要${sunProfile.keywords.zh[0]}，${signLabel(moon.sign, "zh")}要的是${moonProfile.keywords.zh[0]}。这两样打架的时候，先别急着改目标，先看看自己是不是累了、或者没被好好接住。${keyAspects.length > 0 ? ` 想找具体线索，可以从${keyAspects[0].label}（${keyAspects[0].interpretation}）看起。` : ""}`
    : `${signLabel(sun.sign, "en")} wants ${sunProfile.keywords.en[0]}; ${signLabel(moon.sign, "en")} wants ${moonProfile.keywords.en[0]}. When those two pull apart, check whether you're simply worn out or not feeling held before you rewrite the goal.${keyAspects.length > 0 ? ` For a concrete place to start, look at ${keyAspects[0].label} (${keyAspects[0].interpretation}).` : ""}`;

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
