import {
  ASPECT_GLYPHS,
  getHouseNumber,
  type Aspect,
  type ComputedChart,
  type PlanetPlacement,
} from "../birth-chart/calculator";
import { ZODIAC_PROFILES } from "../zodiac/data";
import type { Locale, ZodiacSignId } from "../../types";
import {
  ASPECT_ACTIONS,
  ASPECT_TONE,
  ELEMENT_STYLE,
  HOUSE_ACTIONS,
  HOUSE_THEMES,
  MODALITY_STYLE,
  PLANET_ACTIONS,
  PLANET_LEADS,
  PLANET_THEMES,
} from "./knowledge";
import { PLANET_NAMES, SIGN_NAMES } from "./labels";
import { renderAspect } from "./aspect-prose";
import { synthesizeChart } from "./synthesis";

/**
 * Layer 2 -> structured reading.
 * Every statement is derived from `ComputedChart` plus the editorial knowledge base.
 * This output is deterministic, verifiable and is also the canonical fact sheet
 * handed to the optional LLM wording layer.
 *
 * Each section is built from complete sentences only: coordinate -> structure ->
 * sign theme -> concrete next step. Fragments are never stitched mid-clause.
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
  actions: string[];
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

function planet(chart: ComputedChart, id: string): PlanetPlacement {
  return chart.planets.find((p) => p.id === id)!;
}

function estimateNote(locale: Locale, chart: ComputedChart): string {
  if (!chart.timeUnknown) return "";
  return locale === "zh"
    ? "（出生时间未知，月亮、水星、金星、火星及相位按当地中午 12:00 估算；上升与宫位未计算。）"
    : " (Birth time unknown: the Moon, personal planets and aspects are estimates for local noon 12:00; the Ascendant and houses are not calculated.)";
}

/** Joins only complete sentences, with no double punctuation or run-on clauses. */
function joinSentences(parts: Array<string | null | undefined>): string {
  return parts
    .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
    .map((p) => p.trim())
    .join(" ");
}

function aspectSentenceAt(chart: ComputedChart, locale: Locale, aspects: Aspect[], index: number): string {
  return aspects[index] ? renderAspect(chart, locale, aspects[index]) : "";
}

export function interpretDeepChart(chart: ComputedChart, locale: Locale): DeepReading {
  const sun = planet(chart, "Sun");
  const moon = planet(chart, "Moon");
  const mercury = planet(chart, "Mercury");
  const venus = planet(chart, "Venus");
  const mars = planet(chart, "Mars");
  const jupiter = planet(chart, "Jupiter");
  const saturn = planet(chart, "Saturn");
  const sunProfile = ZODIAC_PROFILES[sun.sign];
  const moonProfile = ZODIAC_PROFILES[moon.sign];
  const mercuryProfile = ZODIAC_PROFILES[mercury.sign];
  const venusProfile = ZODIAC_PROFILES[venus.sign];
  const marsProfile = ZODIAC_PROFILES[mars.sign];
  const saturnProfile = ZODIAC_PROFILES[saturn.sign];
  const jupiterProfile = ZODIAC_PROFILES[jupiter.sign];
  const rising = chart.risingSign ? ZODIAC_PROFILES[chart.risingSign] : null;
  const mc = chart.midheavenSign ? ZODIAC_PROFILES[chart.midheavenSign] : null;
  const est = estimateNote(locale, chart);
  const asc = chart.ascendantLongitude;
  const syn = synthesizeChart(chart, locale);

  const keyIds = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"];
  const keyPlacements: KeyPlacement[] = keyIds.map((id) => {
    const p = planet(chart, id);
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
    return {
      label: `${planetLabel(a.a, locale)} ${ASPECT_GLYPHS[a.type]} ${planetLabel(a.b, locale)}`,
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
  const primaryHouseAction = syn.houseClusters[0] ? HOUSE_ACTIONS[syn.houseClusters[0] - 1][locale] : null;
  const primaryAspectAction = matchedAspects[0] ? ASPECT_ACTIONS[matchedAspects[0].type][locale] : null;

  const sunHouseSentence = sunHouse === null
    ? locale === "zh"
      ? "由于没有精确出生时间，宫位暂不计算，这里只谈不依赖宫位的太阳主题。"
      : "Without an exact birth time the houses are not calculated, so this stays with the Sun themes that do not depend on them."
    : locale === "zh"
      ? `太阳落在第 ${sunHouse} 宫（${HOUSE_THEMES[sunHouse - 1].zh}），这条主线最常在该生活场景里被看见。`
      : `The Sun sits in house ${sunHouse} (${HOUSE_THEMES[sunHouse - 1].en}), the setting where this theme is most often visible.`;

  const moonHouseSentence = moonHouse === null
    ? ""
    : locale === "zh"
      ? `月亮在第 ${moonHouse} 宫（${HOUSE_THEMES[moonHouse - 1].zh}），安心感多半也落在这儿。`
      : `With the Moon in house ${moonHouse} (${HOUSE_THEMES[moonHouse - 1].en}), feeling safe is tied to that part of life.`;

  const venusHouseSentence = venusHouse === null
    ? ""
    : locale === "zh"
      ? `金星在第 ${venusHouse} 宫（${HOUSE_THEMES[venusHouse - 1].zh}），喜欢与失望往往从这一带的生活细节里显现。`
      : `Venus in house ${venusHouse} (${HOUSE_THEMES[venusHouse - 1].en}) means attraction and disappointment often show up through details of that area.`;

  const sections: ReadingSection[] = locale === "zh"
    ? [
        {
          id: "identity",
          title: "你骨子里是什么样的人",
          body: joinSentences([
            `太阳在${signLabel(sun.sign, "zh")} ${dm(sun)}。${sunProfile.overview.zh}`,
            sunHouseSentence,
            rising ? `别人第一眼读到的是上升${signLabel(rising.id, "zh")}：${rising.overview.zh}` : "",
            syn.sunMoonSentence,
            syn.elementSentence,
            syn.modalitySentence,
            aspectSentenceAt(chart, "zh", matchedAspects, 0),
            PLANET_ACTIONS.Sun.zh,
            est,
          ]),
        },
        {
          id: "emotions",
          title: "什么让你真正放松",
          body: joinSentences([
            `月亮在${signLabel(moon.sign, "zh")} ${dm(moon)}。${PLANET_LEADS.Moon.zh}${moonProfile.love.zh}`,
            moonHouseSentence,
            `水星在${signLabel(mercury.sign, "zh")} ${dm(mercury)}。${PLANET_LEADS.Mercury.zh}${mercuryProfile.overview.zh}`,
            `从月亮的节奏看，${ELEMENT_STYLE[ZODIAC_PROFILES[moon.sign].element].zh}${MODALITY_STYLE[ZODIAC_PROFILES[moon.sign].modality].zh}`,
            aspectSentenceAt(chart, "zh", matchedAspects, 1),
            PLANET_ACTIONS.Moon.zh,
          ]),
        },
        {
          id: "connection",
          title: "靠近一个人时，你其实在要什么",
          body: joinSentences([
            `金星在${signLabel(venus.sign, "zh")} ${dm(venus)}。${PLANET_LEADS.Venus.zh}${venusProfile.love.zh}`,
            venusHouseSentence,
            `火星在${signLabel(mars.sign, "zh")} ${dm(mars)}。${PLANET_LEADS.Mars.zh}${marsProfile.love.zh}`,
            "一个管「被谁吸引」，一个管「怎么靠近」，两者未必同向，把这两层分开看，关系里的误会通常会少一半。",
            aspectSentenceAt(chart, "zh", matchedAspects, 2),
            PLANET_ACTIONS.Venus.zh,
            PLANET_ACTIONS.Mars.zh,
          ]),
        },
        {
          id: "drive",
          title: "事情变难时，你怎么发力",
          body: joinSentences([
            `火星在${signLabel(mars.sign, "zh")}，${marsProfile.challenges.zh}`,
            `土星在${signLabel(saturn.sign, "zh")} ${dm(saturn)}。${PLANET_LEADS.Saturn.zh}${saturnProfile.challenges.zh}`,
            syn.retrogradeSentence,
            syn.blindSpotSentence,
            aspectSentenceAt(chart, "zh", matchedAspects, 3),
            PLANET_ACTIONS.Saturn.zh,
          ]),
        },
        {
          id: "direction",
          title: "往哪儿走，你会越走越顺",
          body: joinSentences([
            `木星在${signLabel(jupiter.sign, "zh")} ${dm(jupiter)}。${PLANET_LEADS.Jupiter.zh}${jupiterProfile.career.zh}`,
            mc
              ? `中天${signLabel(mc.id, "zh")}给公共角色添了点${mc.keywords.zh.join("、")}的味道，适合把这份气质放进长期定位里考虑。`
              : "填上精确出生时间后，还能进一步核对中天所指向的公共角色主题。",
            syn.houseSentence,
            primaryHouseAction,
            syn.aspectSentence,
            primaryAspectAction,
            PLANET_ACTIONS.Jupiter.zh,
          ]),
        },
      ]
    : [
        {
          id: "identity",
          title: "What you're made of",
          body: joinSentences([
            `Your Sun is in ${signLabel(sun.sign, "en")} at ${dm(sun)}. ${sunProfile.overview.en}`,
            sunHouseSentence,
            rising ? `People first meet your ${signLabel(rising.id, "en")} Ascendant: ${rising.overview.en}` : "",
            syn.sunMoonSentence,
            syn.elementSentence,
            syn.modalitySentence,
            aspectSentenceAt(chart, "en", matchedAspects, 0),
            PLANET_ACTIONS.Sun.en,
            est,
          ]),
        },
        {
          id: "emotions",
          title: "What actually lets you unwind",
          body: joinSentences([
            `Your Moon is in ${signLabel(moon.sign, "en")} at ${dm(moon)}. ${PLANET_LEADS.Moon.en} ${moonProfile.love.en}`,
            moonHouseSentence,
            `Mercury sits in ${signLabel(mercury.sign, "en")} at ${dm(mercury)}. ${PLANET_LEADS.Mercury.en} ${mercuryProfile.overview.en}`,
            `By the Moon's rhythm, ${ELEMENT_STYLE[ZODIAC_PROFILES[moon.sign].element].en} ${MODALITY_STYLE[ZODIAC_PROFILES[moon.sign].modality].en}`,
            aspectSentenceAt(chart, "en", matchedAspects, 1),
            PLANET_ACTIONS.Moon.en,
          ]),
        },
        {
          id: "connection",
          title: "What you're really looking for up close",
          body: joinSentences([
            `Venus is in ${signLabel(venus.sign, "en")} at ${dm(venus)}. ${PLANET_LEADS.Venus.en} ${venusProfile.love.en}`,
            venusHouseSentence,
            `Mars is in ${signLabel(mars.sign, "en")} at ${dm(mars)}. ${PLANET_LEADS.Mars.en} ${marsProfile.love.en}`,
            "One describes who draws you in, the other how you move toward them; keeping those two layers apart prevents a lot of avoidable misunderstanding.",
            aspectSentenceAt(chart, "en", matchedAspects, 2),
            PLANET_ACTIONS.Venus.en,
            PLANET_ACTIONS.Mars.en,
          ]),
        },
        {
          id: "drive",
          title: "How you push when it gets hard",
          body: joinSentences([
            `Mars in ${signLabel(mars.sign, "en")} sets your style of pursuit: ${marsProfile.challenges.en}`,
            `Saturn in ${signLabel(saturn.sign, "en")} at ${dm(saturn)} marks where skill builds slowly. ${PLANET_LEADS.Saturn.en} ${saturnProfile.challenges.en}`,
            syn.retrogradeSentence,
            syn.blindSpotSentence,
            aspectSentenceAt(chart, "en", matchedAspects, 3),
            PLANET_ACTIONS.Saturn.en,
          ]),
        },
        {
          id: "direction",
          title: "Where you gain momentum",
          body: joinSentences([
            `Jupiter is in ${signLabel(jupiter.sign, "en")} at ${dm(jupiter)}. ${PLANET_LEADS.Jupiter.en} ${jupiterProfile.career.en}`,
            mc
              ? `A ${signLabel(mc.id, "en")} Midheaven brings a ${mc.keywords.en.join(", ")} note to your public role, worth considering in a long-term position.`
              : "Add an exact birth time to confirm the Midheaven and its public-role theme.",
            syn.houseSentence,
            primaryHouseAction,
            syn.aspectSentence,
            primaryAspectAction,
            PLANET_ACTIONS.Jupiter.en,
          ]),
        },
      ];

  const strengths = locale === "zh"
    ? [
        syn.strengthSentence,
        `${sunProfile.strengths.zh}${moonProfile.strengths.zh}`,
        `${ELEMENT_STYLE[ZODIAC_PROFILES[sun.sign].element].zh}${MODALITY_STYLE[ZODIAC_PROFILES[sun.sign].modality].zh}`,
      ]
    : [
        syn.strengthSentence,
        `${sunProfile.strengths.en} ${moonProfile.strengths.en}`,
        `${ELEMENT_STYLE[ZODIAC_PROFILES[sun.sign].element].en} ${MODALITY_STYLE[ZODIAC_PROFILES[sun.sign].modality].en}`,
      ];

  const blindSpots = locale === "zh"
    ? [
        syn.blindSpotSentence,
        `${sunProfile.challenges.zh}${moonProfile.challenges.zh}`,
        PLANET_THEMES.Saturn.note.zh,
      ]
    : [
        syn.blindSpotSentence,
        `${sunProfile.challenges.en} ${moonProfile.challenges.en}`,
        PLANET_THEMES.Saturn.note.en,
      ];

  const growth = locale === "zh"
    ? `${signLabel(sun.sign, "zh")}想要${sunProfile.keywords.zh[0]}，${signLabel(moon.sign, "zh")}要的是${moonProfile.keywords.zh[0]}。${syn.sunMoonSentence}两者打架的时候，先别急着改目标，先看看自己是不是累了、或者没被好好接住。${keyAspects.length > 0 ? `想找具体线索，可以从${keyAspects[0].label}（${keyAspects[0].interpretation}）看起。` : ""}`
    : `${signLabel(sun.sign, "en")} wants ${sunProfile.keywords.en[0]}; ${signLabel(moon.sign, "en")} wants ${moonProfile.keywords.en[0]}. ${syn.sunMoonSentence} When those two pull apart, check whether you're simply worn out or not feeling held before you rewrite the goal.${keyAspects.length > 0 ? ` For a concrete place to start, look at ${keyAspects[0].label} (${keyAspects[0].interpretation}).` : ""}`;

  const actions = [
    PLANET_ACTIONS.Sun[locale],
    PLANET_ACTIONS.Saturn[locale],
    primaryHouseAction ?? primaryAspectAction ?? PLANET_ACTIONS.Jupiter[locale],
  ].filter((v, i, arr) => arr.indexOf(v) === i);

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
    actions,
    keyPlacements,
    keyAspects,
    disclaimer,
  };
}
