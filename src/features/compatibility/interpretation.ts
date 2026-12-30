import type { ComputedChart } from "../birth-chart/calculator";
import { ZODIAC_PROFILES } from "../zodiac/data";
import type { Locale } from "../../types";
import { ASPECT_TONE, ELEMENT_STYLE } from "../ai-reading/knowledge";
import { PLANET_NAMES, SIGN_NAMES } from "../ai-reading/labels";
import type { CompatibilityMetrics, DimensionId, SynastryAspect } from "./calculator";

/** Bilingual synastry interpretation grounded strictly in the computed cross-aspects. */

export interface CompatibilityReading {
  locale: Locale;
  headline: string;
  scoreLabel: string;
  summary: string;
  dimensionLabels: Record<DimensionId, string>;
  strengths: string[];
  watchOuts: string[];
  advice: string;
  method: string;
  disclaimer: string;
  topAspects: Array<{
    label: string;
    glyph: string;
    name: string;
    orb: string;
    interpretation: string;
    harmony: SynastryAspect["harmony"];
    estimated: boolean;
  }>;
}

export function interpretCompatibility(
  a: ComputedChart,
  b: ComputedChart,
  metrics: CompatibilityMetrics,
  locale: Locale
): CompatibilityReading {
  const sn = (id: keyof typeof SIGN_NAMES.zh) => `${ZODIAC_PROFILES[id].glyph} ${SIGN_NAMES[locale][id]}`;
  const pn = (id: string) => PLANET_NAMES[locale][id] ?? id;
  const aSun = ZODIAC_PROFILES[a.sunSign];
  const bSun = ZODIAC_PROFILES[b.sunSign];
  const aMoon = ZODIAC_PROFILES[a.moonSign];
  const bMoon = ZODIAC_PROFILES[b.moonSign];
  const aVenus = ZODIAC_PROFILES[a.planets.find((p) => p.id === "Venus")!.sign];
  const bVenus = ZODIAC_PROFILES[b.planets.find((p) => p.id === "Venus")!.sign];
  const aMars = ZODIAC_PROFILES[a.planets.find((p) => p.id === "Mars")!.sign];
  const bMars = ZODIAC_PROFILES[b.planets.find((p) => p.id === "Mars")!.sign];

  const supports = metrics.aspects.filter((x) => x.harmony === "supportive");
  const tensions = metrics.aspects.filter((x) => x.harmony === "tension");
  const intense = metrics.aspects.filter((x) => x.harmony === "intense");
  const labelAspect = (x: SynastryAspect) =>
    `${pn(x.aPlanet)} ${x.glyph} ${pn(x.bPlanet)}`;

  const topAspects = metrics.aspects.slice(0, 10).map((x) => {
    const tone = ASPECT_TONE[x.type];
    return {
      label: labelAspect(x),
      glyph: x.glyph,
      name: tone.label[locale],
      orb: `${x.orb.toFixed(1)}°`,
      interpretation: tone[locale],
      harmony: x.harmony,
      estimated: x.estimated,
    };
  });

  const primarySupport = supports[0];
  const primaryTension = tensions[0];
  const primaryIntense = intense[0];
  const elementKey = metrics.elements.relation;
  const estimateNote = metrics.estimated
    ? locale === "zh"
      ? "任一方出生时间未知，该方行星与交叉相位按当地中午 12:00 估算，该方上升交叉相位未计入。"
      : "When either birth time is unknown, that person's planets and cross-aspects are estimates for local noon (12:00), and that person's Ascendant cross-aspects are excluded."
    : "";

  const dimensionLabels: Record<Locale, Record<DimensionId, string>> = {
    zh: {
      emotional: "情绪默契",
      attraction: "吸引与火花",
      communication: "沟通节奏",
      rhythm: "生活节拍",
    },
    en: {
      emotional: "Emotional ease",
      attraction: "Spark & attraction",
      communication: "Conversation flow",
      rhythm: "Shared rhythm",
    },
  };

  if (locale === "zh") {
    const elementLine = {
      same: "两人太阳同属一象，看世界的基本语汇相近，容易理解彼此的出发点，也需留意在相同盲点上一起打转。",
      complementary: "两人太阳属于互补元素（火与风、土与水），一个带来动量，一个提供质感，日常协作常常省力。",
      contrast: "两人太阳属于对照元素，节奏与优先序的差异更明显；这种差异不是坏消息，但需求需要被明确说出来。",
    }[elementKey];

    const scoreLabel = metrics.score >= 75
      ? "高共振（规则指标）"
      : metrics.score >= 58
        ? "中高共振（规则指标）"
        : metrics.score >= 45
          ? "平衡中带张力（规则指标）"
          : "张力较强（规则指标）";

    const strengths = [
      `太阳${sn(a.sunSign)}与${sn(b.sunSign)}：${elementLine}`,
      primarySupport
        ? `最顺畅的交叉相位是${labelAspect(primarySupport)}（${ASPECT_TONE[primarySupport.type].zh}），适合当作关系里的稳定支点。`
        : `交叉相位中顺流不多，反而更值得从${aSun.keywords.zh[0]}与${bSun.keywords.zh[0]}的共同点先建立默契。`,
      `两人的月亮分别在${sn(a.moonSign)}与${sn(b.moonSign)}：月亮在${sn(a.moonSign)}的一方，${aMoon.love.zh.replace(/^你/, "")}；月亮在${sn(b.moonSign)}的一方，${bMoon.love.zh.replace(/^你/, "")}。理解这份差异，比要求对方「应该懂」更有效。`,
    ];

    const watchOuts = [
      primaryTension
        ? `主要张力来自${labelAspect(primaryTension)}（${ASPECT_TONE[primaryTension.type].zh}）：容易在${pn(primaryTension.aPlanet)}与${pn(primaryTension.bPlanet)}代表的议题上拉扯。`
        : "当前交叉相位中没有显著的紧张相位，仍需留意过度顺滑而忽略真实需求。",
      primaryIntense
        ? `${labelAspect(primaryIntense)}带来强焦点（${ASPECT_TONE[primaryIntense.type].zh}），强度本身不是问题，缺少边界才会。`
        : `金星${sn(aVenus.id)}与${sn(bVenus.id)}、火星${sn(aMars.id)}与${sn(bMars.id)}对吸引与发力的定义不同，别用一套标准覆盖另一套。`,
      `${ELEMENT_STYLE[metrics.elements.a].zh} ${ELEMENT_STYLE[metrics.elements.b].zh}`,
    ];

    return {
      locale,
      headline: `${sn(a.sunSign)} × ${sn(b.sunSign)}`,
      scoreLabel,
      summary: `共振指数 ${metrics.score}/100 · ${scoreLabel}。${aSun.keywords.zh.join("、")}遇上${bSun.keywords.zh.join("、")}，原型之外更看具体相处：${estimateNote || "以下交叉相位均由两人的真实星历位置计算得出。"}`,
      dimensionLabels: dimensionLabels.zh,
      strengths,
      watchOuts,
      advice: `把「被什么吸引」和「什么让人安心」分开谈：一方金星${sn(aVenus.id)}、月亮${sn(aMoon.id)}，看重${aVenus.keywords.zh[0]}与${aMoon.keywords.zh[0]}；另一方金星${sn(bVenus.id)}、月亮${sn(bMoon.id)}，看重${bVenus.keywords.zh[0]}与${bMoon.keywords.zh[0]}。两边都点明了，再谈怎么配合。${primaryTension ? `遇到${labelAspect(primaryTension)}的张力时，先复述对方要的，再讲自己的方案。` : "定期确认彼此对节奏的期待，比一次性定下所有规则更有用。"}${estimateNote ? ` ${estimateNote}` : ""}`,
      method: "共振指数 = 50 + 和谐交叉相位加权 − 紧张相位加权 + 合相加权 + 太阳元素关系修正，限制在 30–95。权重来自行星主题与容许度，0–100 只是关系观察指标，不是匹配成功率或关系寿命预测。",
      disclaimer: "本合盘为基于双方真实星历位置的规则化占星解读，仅供娱乐与自我探索，不构成情感、心理、医疗、财务或法律建议，也不预测关系结果、婚姻或分手。",
      topAspects,
    };
  }

  const elementLine = {
    same: "Both Suns share an element, so your basic vocabulary for life is similar — easy to understand each other, with the risk of circling the same blind spot together.",
    complementary: "Your Suns are complementary (fire with air, or earth with water): one brings momentum, the other texture, which tends to make everyday collaboration feel natural.",
    contrast: "Your Suns sit in contrasting elements, so pacing and priorities differ more visibly. That difference is not a verdict; it simply means needs are better stated than assumed.",
  }[elementKey];

  const scoreLabel = metrics.score >= 75
    ? "High resonance (rule index)"
    : metrics.score >= 58
      ? "Strong resonance (rule index)"
      : metrics.score >= 45
        ? "Balanced with tension (rule index)"
        : "High-tension pattern (rule index)";

  const strengths = [
    `Sun in ${sn(a.sunSign)} and ${sn(b.sunSign)}: ${elementLine}`,
    primarySupport
      ? `${labelAspect(primarySupport)} is the smoothest cross-aspect (${ASPECT_TONE[primarySupport.type].en}) — a natural anchor for the connection.`
      : `With few flowing cross-aspects, start by building rapport around the shared themes of ${aSun.keywords.en[0]} and ${bSun.keywords.en[0]}.`,
    `Your Moons in ${sn(a.moonSign)} and ${sn(b.moonSign)}: with the Moon in ${sn(a.moonSign)}, ${aMoon.love.en}; with the Moon in ${sn(b.moonSign)}, ${bMoon.love.en}. Naming that difference works better than expecting intuition.`,
  ];

  const watchOuts = [
    primaryTension
      ? `The main friction shows up as ${labelAspect(primaryTension)} (${ASPECT_TONE[primaryTension.type].en}), often around themes of ${pn(primaryTension.aPlanet)} and ${pn(primaryTension.bPlanet)}.`
      : "There are no prominent tense cross-aspects here; watch for smooth habits that quietly leave a real need unspoken.",
    primaryIntense
      ? `${labelAspect(primaryIntense)} concentrates intensity (${ASPECT_TONE[primaryIntense.type].en}). Intensity itself is not the problem; missing boundaries are.`
      : `Venus in ${sn(aVenus.id)} and ${sn(bVenus.id)}, Mars in ${sn(aMars.id)} and ${sn(bMars.id)} express attraction and drive differently — avoid measuring both by one standard.`,
    `${ELEMENT_STYLE[metrics.elements.a].en} ${ELEMENT_STYLE[metrics.elements.b].en}`,
  ];

  return {
    locale,
    headline: `${sn(a.sunSign)} × ${sn(b.sunSign)}`,
    scoreLabel,
    summary: `Resonance index ${metrics.score}/100 · ${scoreLabel}. ${aSun.keywords.en.join(", ")} meets ${bSun.keywords.en.join(", ")} — beyond archetypes, the useful detail is in the cross-aspects below. ${estimateNote || "All cross-aspects are computed from both calculated charts."}`,
    dimensionLabels: dimensionLabels.en,
    strengths,
    watchOuts,
    advice: `Separate attraction from emotional safety: one person's ${sn(aVenus.id)} Venus and ${sn(aMoon.id)} Moon lean toward ${aVenus.keywords.en[0]} and ${aMoon.keywords.en[0]}; the other's ${sn(bVenus.id)} Venus and ${sn(bMoon.id)} Moon lean toward ${bVenus.keywords.en[0]} and ${bMoon.keywords.en[0]}. Naming both sides before negotiating works better than assuming.${primaryTension ? ` When ${labelAspect(primaryTension)} friction appears, reflect what the other person is asking for before presenting your own solution.` : " Checking in about pacing periodically works better than fixing every rule once."}${estimateNote ? ` ${estimateNote}` : ""}`,
    method: "Resonance index = 50 + weighted supportive cross-aspects − weighted tense aspects + conjunction weight + solar-element adjustment, clamped to 30–95. Weights follow planetary themes and orb tightness; the 0–100 score is a rule index, not a success rate or relationship forecast.",
    disclaimer: "This synastry is a rule-based astrological reading derived from both calculated charts. For entertainment and self-exploration only; it is not relationship, psychological, medical, financial or legal advice, and predicts no outcome, marriage or breakup.",
    topAspects,
  };
}
