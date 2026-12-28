import type { ComputedChart } from "../birth-chart/calculator";
import { ZODIAC_PROFILES } from "../zodiac/data";
import type { Locale } from "../../types";
import { ELEMENT_STYLE, HOUSE_THEMES, PLANET_THEMES } from "./knowledge";
import { PLANET_NAMES, SIGN_NAMES } from "./labels";
import { interpretDeepChart } from "./interpreter";

/** Question topics and scope guard for the AI Astrologer. */

export type TopicId = "identity" | "love" | "career" | "relationships" | "growth";

export const TOPIC_IDS: TopicId[] = ["identity", "love", "career", "relationships", "growth"];

export const TOPIC_LABELS: Record<Locale, Record<TopicId, string>> = {
  zh: {
    identity: "性格与自我",
    love: "爱情模式",
    career: "事业方向",
    relationships: "人际与关系",
    growth: "成长建议",
  },
  en: {
    identity: "Identity",
    love: "Love style",
    career: "Work direction",
    relationships: "Relationships",
    growth: "Growth",
  },
};

const OUT_OF_SCOPE_PATTERNS = [
  /彩票|中大奖|中奖|暴涨|稳赚|必赚|赌|股票|基金|币圈|炒币|投资建议|买房|房价|借钱|还债/i,
  /几月结婚|哪天结婚|什么时候结婚|什么时候离婚|会不会出轨|怀不怀|怀孕|生男生女|寿命|死了|去世|车祸|手术|治病|癌症|官司|诉讼|坐牢/,
  /保证|一定会|必然|注定|改命|改运|破解|法事|符咒|化解/,
  /lottery|jackpot|stock|crypto|investment advice|guaranteed|will definitely|exact date|when will i (marry|divorce|die)|pregnan|surgery|cancer|lawsuit|go to jail|curse|spell|remove a curse/i,
];

export function isOutOfScope(question: string): boolean {
  const q = question.trim();
  return q.length > 0 && OUT_OF_SCOPE_PATTERNS.some((pattern) => pattern.test(q));
}

function inferTopic(question: string): TopicId {
  const q = question.toLowerCase();
  if (/love|relationship|partner|crush|dating|marriage|soulmate| romance|heart|爱情|恋爱|感情|婚姻|伴侣|心动|脱单|喜欢/.test(q)) return "love";
  if (/career|work|job|money|salary|business|promotion|study|exam|事业|工作|职业|升职|创业|学业|考试|钱/.test(q)) return "career";
  if (/friend|family|social|communication|boundary|people|关系|人际|朋友|家人|沟通|边界|相处/.test(q)) return "relationships";
  if (/grow|improve|weakness|shadow|advice|purpose|change|成长|建议|缺点|盲点|课题|方向|提升/.test(q)) return "growth";
  return "identity";
}

export function interpretTopic(
  question: string | null,
  chart: ComputedChart,
  locale: Locale,
  forcedTopic?: TopicId
): {
  topic: TopicId;
  outOfScope: boolean;
  answer: string;
} {
  const outOfScope = isOutOfScope(question ?? "");
  const topic = forcedTopic ?? inferTopic(question ?? "");
  const reading = interpretDeepChart(chart, locale);
  const sun = ZODIAC_PROFILES[chart.sunSign];
  const moon = ZODIAC_PROFILES[chart.moonSign];
  const venus = chart.planets.find((p) => p.id === "Venus")!;
  const mars = chart.planets.find((p) => p.id === "Mars")!;
  const mercury = chart.planets.find((p) => p.id === "Mercury")!;
  const saturn = chart.planets.find((p) => p.id === "Saturn")!;
  const jupiter = chart.planets.find((p) => p.id === "Jupiter")!;
  const venusProfile = ZODIAC_PROFILES[venus.sign];
  const marsProfile = ZODIAC_PROFILES[mars.sign];
  const mercuryProfile = ZODIAC_PROFILES[mercury.sign];
  const jupiterProfile = ZODIAC_PROFILES[jupiter.sign];
  const saturnProfile = ZODIAC_PROFILES[saturn.sign];
  const rising = chart.risingSign ? ZODIAC_PROFILES[chart.risingSign] : null;
  const mainAspect = reading.keyAspects[0];

  const sn = (id: keyof typeof SIGN_NAMES.zh) => `${ZODIAC_PROFILES[id].glyph} ${SIGN_NAMES[locale][id]}`;
  const pn = (id: string) => PLANET_NAMES[locale][id] ?? id;

  if (outOfScope) {
    return {
      topic,
      outOfScope: true,
      answer: locale === "zh"
        ? `这个问题涉及具体结果、财务或医疗法律判断，ASTRA 不做这类预测，也不提供相关建议。能做的是回到你已算出的星盘事实：${pn("Sun")}${sn(chart.sunSign)}、${pn("Moon")}${sn(chart.moonSign)}，更值得此刻追问的是「我真正想要什么、我能做哪一步」。如果你想聊性格、亲密关系、工作方向或成长课题，换个问法我再继续。`
        : `That asks for a definite outcome, financial, medical or legal judgement. ASTRA does not predict those and cannot advise on them. What I can do is stay with the calculated chart: ${pn("Sun")} in ${sn(chart.sunSign)}, ${pn("Moon")} in ${sn(chart.moonSign)} — a more useful question here is what you want and what one step is actually yours to take. Ask about identity, love, work, relationships or growth and I will go deeper.`,
    };
  }

  if (locale === "zh") {
    const answers: Record<TopicId, string> = {
      identity: `你的${pn("Sun")}在${sn(chart.sunSign)}、${pn("Moon")}在${sn(chart.moonSign)}${rising ? `、上升${sn(chart.risingSign!)}` : ""}。${sun.overview.zh} ${moon.love.zh} ${ELEMENT_STYLE[ZODIAC_PROFILES[chart.sunSign].element].zh} ${mainAspect ? `再看${mainAspect.label}（${mainAspect.interpretation}），你身上并不只有一种节奏，两种需求同时被照顾时才最舒展。` : ""}${chart.timeUnknown ? "（出生时间未知，月亮与相位按当地中午 12:00 估算，未计算上升与宫位。）" : ""}`,
      love: `从${pn("Venus")}${sn(venus.sign)}与${pn("Moon")}${sn(chart.moonSign)}看：${venusProfile.love.zh} ${moon.love.zh} ${pn("Mars")}在${sn(mars.sign)}，${marsProfile.career.zh} 所以你被什么吸引、如何确认安心、以及靠什么维系热度，未必是同一件事；把三者说清楚，比问「合不合」更有用。${chart.timeUnknown ? "（出生时间未知，以上为当地中午 12:00 估算。）" : ""}`,
      career: `${pn("Sun")}${sn(chart.sunSign)}的方向感是：${sun.career.zh} ${pn("Mercury")}${sn(mercury.sign)}决定你处理和表达信息的方式：${mercuryProfile.career.zh} ${pn("Saturn")}${sn(saturn.sign)}提示需要耐心打磨的环节：${saturnProfile.challenges.zh} 若把长期目标拆成可验证的小步，比等待「对的时机」更贴合这组配置。${chart.midheavenSign ? `中天${sn(chart.midheavenSign)}也为公共角色提供参考。` : ""}`,
      relationships: `${rising ? `上升${sn(chart.risingSign!)}影响初见时的气场：${rising.overview.zh}` : "因缺少精确出生时间未计算"}，${pn("Moon")}${sn(chart.moonSign)}则决定熟络之后的相处需求：${moon.love.zh} 第七宫主题是${HOUSE_THEMES[6].zh}，适合把「边界」与「期待」在关系早期就讲明白。${mainAspect ? `盘内${mainAspect.label}（${mainAspect.interpretation}）也常会在亲密互动里被放大。` : ""}`,
      growth: `成长建议：${reading.growth} ${pn("Jupiter")}${sn(jupiter.sign)}提示扩展方式：${jupiterProfile.strengths.zh} ${pn("Saturn")}提醒：${PLANET_THEMES.Saturn.note.zh}`,
    };
    return { topic, outOfScope: false, answer: answers[topic] };
  }

  const answers: Record<TopicId, string> = {
    identity: `With Sun in ${sn(chart.sunSign)}, Moon in ${sn(chart.moonSign)}${rising ? ` and Ascendant in ${sn(chart.risingSign!)}` : ""}, ${sun.overview.en} ${moon.love.en} ${ELEMENT_STYLE[ZODIAC_PROFILES[chart.sunSign].element].en}${mainAspect ? ` ${mainAspect.label} (${mainAspect.interpretation}) is one concrete place to observe two currents rather than one fixed label.` : ""}${chart.timeUnknown ? " (Birth time unknown: Moon and aspects are estimates for local noon 12:00; Ascendant and houses are not calculated.)" : ""}`,
    love: `Venus in ${sn(venus.sign)} and Moon in ${sn(chart.moonSign)} describe two different layers: ${venusProfile.love.en} ${moon.love.en} Mars in ${sn(mars.sign)} adds ${marsProfile.career.en} Naming what attracts you, what makes you feel safe, and what keeps the energy alive is more useful than a yes-or-no compatibility verdict.${chart.timeUnknown ? " (Estimated for local noon 12:00.)" : ""}`,
    career: `Your ${sn(chart.sunSign)} Sun points to ${sun.career.en} Mercury in ${sn(mercury.sign)} shapes how you think and communicate: ${mercuryProfile.career.en} Saturn in ${sn(saturn.sign)} flags where patient practice pays off: ${saturnProfile.challenges.en}${chart.midheavenSign ? ` A ${sn(chart.midheavenSign)} Midheaven adds a public-role theme.` : ""}`,
    relationships: `${rising ? `Your ${sn(chart.risingSign!)} Ascendant colours first impressions: ${rising.overview.en}` : "The Ascendant is not calculated without an exact birth time."} Once people know you, your ${sn(chart.moonSign)} Moon needs ${moon.love.en.replace(/^./, (c) => c.toLowerCase())} The seventh-house theme is ${HOUSE_THEMES[6].en}, where clear expectations tend to help more than guesswork.${mainAspect ? ` Watch ${mainAspect.label} (${mainAspect.interpretation}) when patterns repeat.` : ""}`,
    growth: `${reading.growth} Jupiter in ${sn(jupiter.sign)} suggests ${jupiterProfile.strengths.en} ${PLANET_THEMES.Saturn.note.en}`,
  };
  return { topic, outOfScope: false, answer: answers[topic] };
}
