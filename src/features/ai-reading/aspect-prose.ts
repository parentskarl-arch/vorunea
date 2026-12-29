import type { Aspect, ComputedChart } from "../birth-chart/calculator";
import type { Locale } from "../../types";
import { ZODIAC_PROFILES } from "../zodiac/data";
import { PLANET_NAMES, SIGN_NAMES } from "./labels";
import { PLANET_THEMES } from "./knowledge";

/**
 * Turns a computed aspect into a chart-specific sentence about the two
 * human themes involved. No positions are inferred here — every planet and
 * sign comes from `ComputedChart`.
 */

type Harmony = "supportive" | "tension" | "intense";

const PAIR_THEMES: Record<string, { zh: [string, string]; en: [string, string] }> = {
  "Moon+Sun": {
    zh: ["想成为的样子", "真正放松的方式"],
    en: ["the person you are becoming", "what actually lets you relax"],
  },
  "Mercury+Sun": {
    zh: ["想活成的方向", "怎么把话说清楚"],
    en: ["your sense of direction", "the way you put it into words"],
  },
  "Sun+Venus": {
    zh: ["自我表达", "被什么吸引"],
    en: ["showing up as yourself", "what draws you in"],
  },
  "Mars+Sun": {
    zh: ["想证明的自己", "发力的方式"],
    en: ["the self you want to assert", "how you push forward"],
  },
  "Jupiter+Sun": {
    zh: ["自我方向", "愿意冒的险"],
    en: ["your direction", "the risks you're willing to take"],
  },
  "Saturn+Sun": {
    zh: ["想站上前台", "对履历与分寸的要求"],
    en: ["stepping forward", "the standards you hold yourself to"],
  },
  "Mercury+Moon": {
    zh: ["脑子里的分析", "心里的感受"],
    en: ["your analysis", "what you actually feel"],
  },
  "Moon+Venus": {
    zh: ["被什么吸引", "什么让你安心"],
    en: ["what attracts you", "what makes you feel safe"],
  },
  "Mars+Moon": {
    zh: ["情绪反应", "把火气变成行动"],
    en: ["your emotional reaction", "turning heat into action"],
  },
  "Jupiter+Moon": {
    zh: ["内在感受", "往外探索的胃口"],
    en: ["inner comfort", "the pull to explore more"],
  },
  "Moon+Saturn": {
    zh: ["想被接住", "习惯先自己扛"],
    en: ["wanting to be held", "the habit of handling it yourself"],
  },
  "Mercury+Venus": {
    zh: ["怎么表达", "怎么让人愿意靠近"],
    en: ["how you say it", "how you make someone feel welcome"],
  },
  "Mars+Mercury": {
    zh: ["脱口而出的判断", "话语背后的劲头"],
    en: ["your quick judgement", "the drive behind your words"],
  },
  "Jupiter+Mercury": {
    zh: ["日常思路", "愿意想多远"],
    en: ["your everyday thinking", "how far you let a question run"],
  },
  "Mercury+Saturn": {
    zh: ["想说的话", "说出口前的斟酌"],
    en: ["what you want to say", "the care you take before saying it"],
  },
  "Mars+Venus": {
    zh: ["欣赏的标准", "靠近时的冲动"],
    en: ["what you find appealing", "how you move toward it"],
  },
  "Jupiter+Venus": {
    zh: ["喜欢的分寸", "愿意给出的余地"],
    en: ["what you enjoy", "how much room you're willing to give"],
  },
  "Saturn+Venus": {
    zh: ["即刻的喜欢", "长期兑现的耐心"],
    en: ["immediate attraction", "the patience to build something lasting"],
  },
  "Jupiter+Mars": {
    zh: ["冲劲", "判断值不值得的尺度"],
    en: ["your drive", "your sense of what's worth pursuing"],
  },
  "Mars+Saturn": {
    zh: ["想立刻动手", "怕出错所以先慢下来"],
    en: ["the urge to move now", "the caution that wants it done right"],
  },
  "Jupiter+Saturn": {
    zh: ["想再往外试一步", "想把基础打牢"],
    en: ["the wish to expand", "the need to build solid ground"],
  },
  "Mars+Pluto": {
    zh: ["想立刻动手", "不肯轻易放手的深度"],
    en: ["the urge to act", "the depth that won't let go lightly"],
  },
  "Mars+Neptune": {
    zh: ["直接发力", "不想把话说死"],
    en: ["direct effort", "the reluctance to pin everything down"],
  },
  "Mars+Uranus": {
    zh: ["按既定节奏推进", "临时改道"],
    en: ["pushing along a set plan", "the urge to change course on the spot"],
  },
  "Saturn+Neptune": {
    zh: ["把边界立清楚", "体谅说不清的感受"],
    en: ["drawing clear lines", "making room for feelings that resist labels"],
  },
  "Saturn+Uranus": {
    zh: ["守住现有结构", "想换个活法"],
    en: ["keeping the structure intact", "wanting a different way to live"],
  },
  "Saturn+Pluto": {
    zh: ["稳住局面", "把根上的问题翻出来"],
    en: ["holding things steady", "bringing root questions to the surface"],
  },
  "Venus+Pluto": {
    zh: ["喜欢得轻快", "爱得彻底"],
    en: ["liking lightly", "loving all the way down"],
  },
  "Venus+Neptune": {
    zh: ["看得见的温柔", "说不清的憧憬"],
    en: ["tenderness you can see", "longing you can't quite name"],
  },
  "Venus+Uranus": {
    zh: ["稳定的亲近", "留足自由"],
    en: ["steady closeness", "the need for room to breathe"],
  },
  "Moon+Neptune": {
    zh: ["要一个明确回应", "捕捉言外之意"],
    en: ["wanting a clear answer", "reading between the lines"],
  },
  "Moon+Uranus": {
    zh: ["要熟悉的安稳", "需要不被打扰的空间"],
    en: ["the comfort of the familiar", "space that nobody enters uninvited"],
  },
  "Moon+Pluto": {
    zh: ["想被接住", "怕交出软肋"],
    en: ["wanting to be held", "fear of showing the soft spot"],
  },
};

const HARMONY_COPY: Record<Harmony, { zh: string; en: string }> = {
  supportive: {
    zh: "之间角度顺，{themes}大体同向，不用刻意二选一。",
    en: "{themes} work together easily — you rarely have to choose between one and the other.",
  },
  tension: {
    zh: "之间有摩擦：{themes}常被同时拉扯，两边都真实，硬压掉任何一边都会累。",
    en: "{themes} pull against each other; both are real, and forcing either one aside is tiring.",
  },
  intense: {
    zh: "叠在一起，{themes}被拧成一股集中的劲儿，边界不清楚时容易上头。",
    en: "{themes} blend into one concentrated channel — strong when channelled, overwhelming when boundaries blur.",
  },
};

const HARMONY_OF: Record<string, Harmony> = {
  conjunction: "intense",
  sextile: "supportive",
  trine: "supportive",
  square: "tension",
  opposition: "tension",
};

function pairKey(a: string, b: string): string {
  return [a, b].sort().join("+");
}

function signOf(chart: ComputedChart, planetId: string) {
  return chart.planets.find((p) => p.id === planetId)?.sign ?? null;
}

/** Renders one specific computed aspect as a chart-specific sentence. */
export function renderAspect(chart: ComputedChart, locale: Locale, aspect: Aspect): string {
  const signA = signOf(chart, aspect.a);
  const signB = signOf(chart, aspect.b);
  if (!signA || !signB) return "";

  const theme = PAIR_THEMES[pairKey(aspect.a, aspect.b)];
  const pn = (id: string) => PLANET_NAMES[locale][id] ?? id;
  const sn = (id: NonNullable<typeof signA>) =>
    `${ZODIAC_PROFILES[id].glyph} ${SIGN_NAMES[locale][id]}`;
  const harmony = HARMONY_OF[aspect.type] ?? "supportive";
  const copy = HARMONY_COPY[harmony];
  const domainA = PLANET_THEMES[aspect.a]?.domain[locale] ?? pn(aspect.a);
  const domainB = PLANET_THEMES[aspect.b]?.domain[locale] ?? pn(aspect.b);
  const themes = theme
    ? locale === "zh" ? `${theme.zh[0]}与${theme.zh[1]}` : `${theme.en[0]} and ${theme.en[1]}`
    : locale === "zh" ? `${domainA}、${domainB}这两条线` : `the themes of ${domainA} and ${domainB}`;

  if (locale === "zh") {
    return `${pn(aspect.a)}${sn(signA)}与${pn(aspect.b)}${sn(signB)}${copy.zh.replace("{themes}", themes)}`;
  }
  return `${pn(aspect.a)} in ${sn(signA)} and ${pn(aspect.b)} in ${sn(signB)}: ${copy.en.replace("{themes}", themes)}`;
}

/**
 * Returns one chart-specific sentence describing the tightest aspect matching
 * the given planet ids. `include` narrows which planets must be involved;
 * when omitted, any personal-planet aspect is eligible.
 */
export function aspectSentence(
  chart: ComputedChart,
  locale: Locale,
  include?: string[]
): string {
  const wanted = include ? new Set(include) : null;
  const candidates = chart.aspects.filter((aspect) => {
    if (wanted && !wanted.has(aspect.a) && !wanted.has(aspect.b)) return false;
    return signOf(chart, aspect.a) !== null && signOf(chart, aspect.b) !== null;
  });
  const matched = candidates.find((aspect) => {
    if (!wanted) return true;
    return wanted.has(aspect.a) && wanted.has(aspect.b);
  }) ?? candidates[0];
  return matched ? renderAspect(chart, locale, matched) : "";
}
