import type { ComputedChart } from "../birth-chart/calculator";
import { ZODIAC_PROFILES } from "../zodiac/data";
import type { Locale } from "../../types";
import { ELEMENT_STYLE, HOUSE_THEMES, PLANET_ACTIONS, PLANET_LEADS } from "./knowledge";
import { PLANET_NAMES, SIGN_NAMES } from "./labels";
import { aspectSentence } from "./aspect-prose";
import { interpretFreeQuestion } from "./free-question";

/** Question topics, focus angles and scope guard for the AI Astrologer. */

export type TopicId = "identity" | "love" | "career" | "relationships" | "growth";

export const TOPIC_IDS: TopicId[] = ["identity", "love", "career", "relationships", "growth"];

/** Questions written the way a person would actually ask them. */
export const TOPIC_LABELS: Record<Locale, Record<TopicId, string>> = {
  zh: {
    identity: "我到底是个什么样的人？",
    love: "我为什么总被同一种人吸引？",
    career: "我适合做什么，现在该往哪使劲？",
    relationships: "跟人相处时，我容易卡在哪儿？",
    growth: "接下来我最该补的一课是什么？",
  },
  en: {
    identity: "What am I actually like?",
    love: "Why do I keep falling for the same type?",
    career: "What work suits me, and where should I put my energy?",
    relationships: "Where do I get stuck with people?",
    growth: "What's the one thing I should work on next?",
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
  if (/love|relationship|partner|crush|dating|marriage|soulmate|romance|heart|attracted|falling for|same type|intimate|feel safe|爱情|恋爱|感情|婚姻|伴侣|心动|脱单|喜欢|吸引|亲密|安心|安全感|依恋/.test(q)) return "love";
  if (/grow|improve|weakness|shadow|blind spot|work on next|next step|成长|建议|缺点|盲点|课题|提升|补的一课|下一步/.test(q)) return "growth";
  if (/career|work|job|money|salary|business|promotion|study|exam|express|speak|汇报|事业|工作|职业|升职|创业|学业|考试|钱|表达|瓶颈|加班/.test(q)) return "career";
  if (/friend|family|social|boundary|people|say no|group|相处|人际|朋友|家人|沟通|边界|拒绝|讨好|合群|聚会/.test(q)) return "relationships";
  return "identity";
}

type Angle = "default" | "secondary" | "third";

const ANGLE_PATTERNS: Record<TopicId, Array<{ angle: Exclude<Angle, "default">; re: RegExp }>> = {
  identity: [
    { angle: "secondary", re: /第一眼|别人怎么|印象|气场|外在|看起来|形象|impression|first sight|others see|how i come across/i },
    { angle: "third", re: /内心|情绪|真实自我|独处|敏感|委屈|inner|emotion|feelings|alone|underneath/i },
  ],
  love: [
    { angle: "secondary", re: /同一种|吸引|心动|喜欢什么|什么样的人|falling for|same type|attracted|drawn to/i },
    { angle: "third", re: /安心|安全感|依恋|被忽略|怕失去|亲密|safe|security|attachment|neglected|close/i },
  ],
  career: [
    { angle: "secondary", re: /适合|方向|转行|创业|干什么|做什么|suit|direction|career path|switch|start a business/i },
    { angle: "third", re: /卡住|瓶颈|压力|加班|不顺|累|受挫|stuck|blocked|burnout|stress|frustrat/i },
  ],
  relationships: [
    { angle: "secondary", re: /边界|冲突|吵架|拒绝|忍|讨好|boundary|conflict|argue|say no|please/i },
    { angle: "third", re: /朋友|社交|合群|聊天|圈子|friend|social|group|conversation|fit in/i },
  ],
  growth: [
    { angle: "secondary", re: /缺点|盲点|短板|容易犯|问题|weakness|blind spot|flaw|mistake/i },
    { angle: "third", re: /下一步|具体|怎么做|该做什么|行动|next step|concrete|what to do|action/i },
  ],
};

function inferAngle(question: string, topic: TopicId): Angle {
  for (const { angle, re } of ANGLE_PATTERNS[topic]) {
    if (re.test(question)) return angle;
  }
  return "default";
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
  const rawQuestion = question ?? "";
  const outOfScope = isOutOfScope(rawQuestion);
  const trimmed = rawQuestion.trim();
  const isPreset = forcedTopic !== undefined || Object.values(TOPIC_LABELS[locale]).includes(trimmed);
  const free = !outOfScope && !isPreset ? interpretFreeQuestion(trimmed, chart, locale) : null;
  const topic = free?.topic ?? forcedTopic ?? inferTopic(rawQuestion);
  const angle = free ? "default" : inferAngle(rawQuestion, topic);
  const sun = ZODIAC_PROFILES[chart.sunSign];
  const moon = ZODIAC_PROFILES[chart.moonSign];
  const sunProfile = sun;
  const moonProfile = moon;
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

  const sn = (id: keyof typeof SIGN_NAMES.zh) => `${ZODIAC_PROFILES[id].glyph} ${SIGN_NAMES[locale][id]}`;
  const pn = (id: string) => PLANET_NAMES[locale][id] ?? id;
  const asp = (planets: string[]) => aspectSentence(chart, locale, planets);
  const est = chart.timeUnknown
    ? locale === "zh"
      ? "（出生时间未知，月亮及个人行星与相位按当地中午 12:00 估算；上升与宫位未计算。）"
      : " (Birth time unknown: Moon, personal planets and aspects are estimates for local noon 12:00; Ascendant and houses are not calculated.)"
    : "";

  if (outOfScope) {
    return {
      topic,
      outOfScope: true,
      answer: locale === "zh"
        ? `这个问题涉及具体结果、财务或医疗法律判断，Vorunea 不做这类预测，也不提供相关建议。能做的是回到你已算出的星盘事实：${pn("Sun")}${sn(chart.sunSign)}、${pn("Moon")}${sn(chart.moonSign)}，更值得此刻追问的是「我真正想要什么、我能做哪一步」。如果你想聊性格、亲密关系、工作方向或成长课题，换个问法我再继续。`
        : `That asks for a definite outcome, financial, medical or legal judgement. Vorunea does not predict those and cannot advise on them. What I can do is stay with the calculated chart: ${pn("Sun")} in ${sn(chart.sunSign)}, ${pn("Moon")} in ${sn(chart.moonSign)} — a more useful question here is what you want and what one step is actually yours to take. Ask about identity, love, work, relationships or growth and I will go deeper.`,
    };
  }

  if (free) {
    return { topic: free.topic, outOfScope: false, answer: free.answer };
  }

  // A free-form question that matches none of the focused angles must never
  // return the exact same text as one of the five preset topic chips.
  const fallbackAngle: Angle = !isPreset && angle === "default" ? "secondary" : angle;
  const snippet = trimmed.length > 40 ? `${trimmed.slice(0, 40)}…` : trimmed;
  const prefix = !isPreset && angle === "default"
    ? locale === "zh"
      ? `关于你问的「${snippet}」，从星盘看：`
      : `On "${snippet}", the chart points to: `
    : "";

  const topicActions: Record<TopicId, "Sun" | "Venus" | "Mercury" | "Moon" | "Saturn"> = {
    identity: "Sun",
    love: "Venus",
    career: "Mercury",
    relationships: "Moon",
    growth: "Saturn",
  };
  const actionSentence = PLANET_ACTIONS[topicActions[topic]][locale];

  if (locale === "zh") {
    const answers: Record<TopicId, Record<Angle, string>> = {
      identity: {
        default: `太阳在${sn(chart.sunSign)}，月亮在${sn(chart.moonSign)}${rising ? `，上升${sn(chart.risingSign!)}` : ""}。${sun.overview.zh} ${sun.strengths.zh}${asp(["Sun", "Moon"]) ? ` ${asp(["Sun", "Moon"])}` : ""}${est}`,
        secondary: rising
          ? `上升${sn(chart.risingSign!)}是别人第一眼读到的气场：${rising.overview.zh} 真正熟起来之后，太阳${sn(chart.sunSign)}那一面才慢慢露出来：${sun.overview.zh}${asp(["Sun", "Mercury"]) ? ` ${asp(["Sun", "Mercury"])}` : ""}${est}`
          : `没填出生时间，上升和宫位不算，只能从太阳${sn(chart.sunSign)}看相对稳的那部分：${sun.overview.zh} ${sun.strengths.zh}${asp(["Sun", "Mercury"]) ? ` ${asp(["Sun", "Mercury"])}` : ""}${est}`,
        third: `月亮在${sn(chart.moonSign)}，写的是没人在看时你最本真的反应：${moon.love.zh} ${ELEMENT_STYLE[ZODIAC_PROFILES[chart.moonSign].element].zh}${asp(["Moon", "Mercury"]) ? ` ${asp(["Moon", "Mercury"])}` : ""}${est}`,
      },
      love: {
        default: `会让你动心的是${sn(venus.sign)}那一类：${venusProfile.love.zh} 但真正让你安心的，是${sn(chart.moonSign)}月亮要的那种感觉：${moon.love.zh} 至于靠近时的劲头，看${sn(mars.sign)}火星：${marsProfile.love.zh}${asp(["Venus", "Moon"]) ? ` ${asp(["Venus", "Moon"])}` : ""}${est}`,
        secondary: `总被同一种人吸引，往往不是眼光太窄，而是${sn(venus.sign)}金星一直在替你认同一种「对味」：${venusProfile.love.zh} ${ELEMENT_STYLE[ZODIAC_PROFILES[venus.sign].element].zh}${asp(["Venus", "Mars"]) ? ` ${asp(["Venus", "Mars"])}` : ""}${est}`,
        third: `能不能安心，主要看${sn(chart.moonSign)}月亮：${moon.love.zh} ${sn(saturn.sign)}土星这边又添了一层，${saturnProfile.love.zh}${asp(["Moon", "Saturn"]) ? ` ${asp(["Moon", "Saturn"])}` : ""}${est}`,
      },
      career: {
        default: `${sn(chart.sunSign)}太阳让你更愿意往这个方向使劲：${sun.career.zh} 具体怎么想、怎么说，看${sn(mercury.sign)}水星：${mercuryProfile.career.zh} ${sn(saturn.sign)}土星那块得慢慢磨：${saturnProfile.challenges.zh}${asp(["Mercury", "Saturn"]) ? ` ${asp(["Mercury", "Saturn"])}` : ""}${est}`,
        secondary: `适合往哪儿走，先听${sn(chart.sunSign)}太阳的方向感：${sun.career.zh} ${sn(jupiter.sign)}木星指向越做越有劲的领域：${jupiterProfile.career.zh}${chart.midheavenSign ? ` 中天${sn(chart.midheavenSign)}可作为公共角色方向的参考。` : ""}${asp(["Sun", "Jupiter"]) ? ` ${asp(["Sun", "Jupiter"])}` : ""}${est}`,
        third: `卡住的时候多半不是能力不够，而是${sn(saturn.sign)}土星在要求慢工。${PLANET_LEADS.Saturn.zh}${saturnProfile.challenges.zh}${asp(["Mars", "Saturn"]) ? ` ${asp(["Mars", "Saturn"])}` : ""}${est}`,
      },
      relationships: {
        default: `${rising ? `上升${sn(chart.risingSign!)}是别人第一眼读到的你：${rising.overview.zh}` : "没填出生时间，所以上升和宫位不算。"} 熟了之后，${sn(chart.moonSign)}月亮更在意的是：${moon.love.zh} ${rising ? `第七宫讲的是${HOUSE_THEMES[6].zh}，` : ""}把期待讲明白通常比让人猜更省心${asp(["Moon", "Venus"]) ? `；${asp(["Moon", "Venus"])}` : ""}。${est}`,
        secondary: `边界感看${sn(mars.sign)}火星和${sn(saturn.sign)}土星：${marsProfile.challenges.zh} ${saturnProfile.challenges.zh}${asp(["Mars", "Saturn"]) ? ` ${asp(["Mars", "Saturn"])}` : ""}${est}`,
        third: `跟朋友聊天时，${sn(mercury.sign)}水星决定你怎么打开话题：${mercuryProfile.overview.zh} ${rising ? `上升${sn(chart.risingSign!)}让初见带点${rising.keywords.zh.join("、")}的味道。` : "没填出生时间，上升不算。"}${asp(["Mercury", "Venus"]) ? ` ${asp(["Mercury", "Venus"])}` : ""}${est}`,
      },
      growth: {
        default: `${sn(saturn.sign)}土星提醒你别急着硬推的部分：${saturnProfile.challenges.zh} ${sn(jupiter.sign)}木星那边则可以放心去试：${jupiterProfile.strengths.zh}${asp(["Jupiter", "Saturn"]) ? ` ${asp(["Jupiter", "Saturn"])}` : ""}${est}`,
        secondary: `容易忽略的地方有两处：${sn(chart.moonSign)}月亮这边，${moonProfile.challenges.zh} ${sn(chart.sunSign)}太阳那边，${sunProfile.challenges.zh}${asp(["Sun", "Moon"]) ? ` ${asp(["Sun", "Moon"])}` : ""}${est}`,
        third: `下一步不妨从小处动手：${sn(jupiter.sign)}木星给的方向是${jupiterProfile.strengths.zh} ${sn(saturn.sign)}土星提醒的节奏是${PLANET_LEADS.Saturn.zh}${asp(["Jupiter", "Saturn"]) ? ` ${asp(["Jupiter", "Saturn"])}` : ""}${est}`,
      },
    };
    return { topic, outOfScope: false, answer: prefix + answers[topic][fallbackAngle] + ` ${actionSentence}` };
  }

  const answers: Record<TopicId, Record<Angle, string>> = {
    identity: {
      default: `Sun in ${sn(chart.sunSign)}, Moon in ${sn(chart.moonSign)}${rising ? `, Ascendant in ${sn(chart.risingSign!)}` : ""}. ${sun.overview.en} ${sun.strengths.en}${asp(["Sun", "Moon"]) ? ` ${asp(["Sun", "Moon"])}` : ""}${est}`,
      secondary: rising
        ? `Your ${sn(chart.risingSign!)} Ascendant is the first thing people read: ${rising.overview.en} Once they know you better, the ${sn(chart.sunSign)} Sun leads: ${sun.overview.en}${asp(["Sun", "Mercury"]) ? ` ${asp(["Sun", "Mercury"])}` : ""}${est}`
        : `Without an exact birth time, the Ascendant and houses are not calculated. From the Sun in ${sn(chart.sunSign)} alone: ${sun.overview.en} ${sun.strengths.en}${asp(["Sun", "Mercury"]) ? ` ${asp(["Sun", "Mercury"])}` : ""}${est}`,
      third: `Your Moon in ${sn(chart.moonSign)} shows how you react when nobody is watching: ${moon.love.en} ${ELEMENT_STYLE[ZODIAC_PROFILES[chart.moonSign].element].en}${asp(["Moon", "Mercury"]) ? ` ${asp(["Moon", "Mercury"])}` : ""}${est}`,
    },
    love: {
      default: `You're drawn to the ${sn(venus.sign)} kind of thing: ${venusProfile.love.en} What actually lets you relax is something else — your ${sn(chart.moonSign)} Moon: ${moon.love.en} And the way you move toward someone shows up in ${sn(mars.sign)} Mars: ${marsProfile.love.en}${asp(["Venus", "Moon"]) ? ` ${asp(["Venus", "Moon"])}` : ""}${est}`,
      secondary: `Falling for the same type usually isn't a narrow taste — it's your ${sn(venus.sign)} Venus recognising the same flavour of "right": ${venusProfile.love.en} ${ELEMENT_STYLE[ZODIAC_PROFILES[venus.sign].element].en}${asp(["Venus", "Mars"]) ? ` ${asp(["Venus", "Mars"])}` : ""}${est}`,
      third: `Feeling safe is mostly a ${sn(chart.moonSign)} Moon matter: ${moon.love.en} ${sn(saturn.sign)} Saturn adds another layer — ${saturnProfile.love.en}${asp(["Moon", "Saturn"]) ? ` ${asp(["Moon", "Saturn"])}` : ""}${est}`,
    },
    career: {
      default: `Your ${sn(chart.sunSign)} Sun points to ${sun.career.en} Mercury in ${sn(mercury.sign)} shapes how you think and put it into words: ${mercuryProfile.career.en} Saturn in ${sn(saturn.sign)} is where the slow, unglamorous practice pays off: ${saturnProfile.challenges.en}${asp(["Mercury", "Saturn"]) ? ` ${asp(["Mercury", "Saturn"])}` : ""}${est}`,
      secondary: `For direction, start with your ${sn(chart.sunSign)} Sun: ${sun.career.en} Jupiter in ${sn(jupiter.sign)} points to work that gains momentum as you go: ${jupiterProfile.career.en}${chart.midheavenSign ? ` A ${sn(chart.midheavenSign)} Midheaven adds a clue about your public role.` : ""}${asp(["Sun", "Jupiter"]) ? ` ${asp(["Sun", "Jupiter"])}` : ""}${est}`,
      third: `When work stalls, it's often not ability but ${sn(saturn.sign)} Saturn asking for craft over speed. ${PLANET_LEADS.Saturn.en} ${saturnProfile.challenges.en}${asp(["Mars", "Saturn"]) ? ` ${asp(["Mars", "Saturn"])}` : ""}${est}`,
    },
    relationships: {
      default: `${rising ? `Your ${sn(chart.risingSign!)} Ascendant is the first thing people read: ${rising.overview.en}` : "Without an exact birth time, the Ascendant and houses are not calculated."} Once people get closer, your ${sn(chart.moonSign)} Moon matters: ${moon.love.en} ${rising ? `${HOUSE_THEMES[6].en} is the seventh-house theme; ` : ""}saying what you expect beats making people guess${asp(["Moon", "Venus"]) ? `; ${asp(["Moon", "Venus"])}` : ""}.${est}`,
      secondary: `Boundaries show up through ${sn(mars.sign)} Mars and ${sn(saturn.sign)} Saturn: ${marsProfile.challenges.en} ${saturnProfile.challenges.en}${asp(["Mars", "Saturn"]) ? ` ${asp(["Mars", "Saturn"])}` : ""}${est}`,
      third: `In conversation, ${sn(mercury.sign)} Mercury sets how you open up: ${mercuryProfile.overview.en} ${rising ? `Your ${sn(chart.risingSign!)} Ascendant brings a ${rising.keywords.en.join(", ")} note to first meetings.` : "Without an exact birth time, the Ascendant is not calculated."}${asp(["Mercury", "Venus"]) ? ` ${asp(["Mercury", "Venus"])}` : ""}${est}`,
    },
    growth: {
      default: `Saturn in ${sn(saturn.sign)} marks the part that asks for patience rather than force: ${saturnProfile.challenges.en} Jupiter in ${sn(jupiter.sign)} is where you can afford to try more freely: ${jupiterProfile.strengths.en}${asp(["Jupiter", "Saturn"]) ? ` ${asp(["Jupiter", "Saturn"])}` : ""}${est}`,
      secondary: `Two easy-to-miss spots: your ${sn(chart.moonSign)} Moon — ${moonProfile.challenges.en} Your ${sn(chart.sunSign)} Sun — ${sunProfile.challenges.en}${asp(["Sun", "Moon"]) ? ` ${asp(["Sun", "Moon"])}` : ""}${est}`,
      third: `Start small: Jupiter in ${sn(jupiter.sign)} points to ${jupiterProfile.strengths.en} Saturn in ${sn(saturn.sign)} sets the pace. ${PLANET_LEADS.Saturn.en}${asp(["Jupiter", "Saturn"]) ? ` ${asp(["Jupiter", "Saturn"])}` : ""}${est}`,
    },
  };
  return { topic, outOfScope: false, answer: `${answers[topic][angle]} ${actionSentence}` };
}
