import {
  getHouseNumber,
  type AspectType,
  type ComputedChart,
  type Element,
  type Modality,
} from "../birth-chart/calculator";
import { ZODIAC_PROFILES } from "../zodiac/data";
import type { Locale } from "../../types";
import { ASPECT_TONE, HOUSE_THEMES } from "./knowledge";
import { PLANET_NAMES, SIGN_NAMES } from "./labels";

/**
 * Structural synthesis of a computed chart.
 * Pure functions only: every sentence is derived from `ComputedChart` plus
 * fixed editorial rules. No house, Ascendant or Midheaven claim is ever
 * emitted when `chart.timeUnknown` is true.
 */

export interface ChartSynthesis {
  elementCounts: Record<Element, number>;
  modalityCounts: Record<Modality, number>;
  dominantElement: Element;
  leastElement: Element | null;
  dominantModality: Modality;
  /** Houses holding two or more planets; empty when birth time is unknown. */
  houseClusters: number[];
  retrogrades: string[];
  aspectCounts: { supportive: number; tension: number; intense: number; total: number };
  elementSentence: string;
  modalitySentence: string;
  houseSentence: string | null;
  retrogradeSentence: string | null;
  aspectSentence: string;
  sunMoonSentence: string;
  strengthSentence: string;
  blindSpotSentence: string;
}

const ELEMENTS: Element[] = ["fire", "earth", "air", "water"];
const MODALITIES: Modality[] = ["cardinal", "fixed", "mutable"];

const ELEMENT_LABEL: Record<Element, { en: string; zh: string }> = {
  fire: { en: "fire", zh: "火" },
  earth: { en: "earth", zh: "土" },
  air: { en: "air", zh: "风" },
  water: { en: "water", zh: "水" },
};

const ELEMENT_TEXTURE: Record<Element, { en: string; zh: string }> = {
  fire: { en: "move through heat, initiative and a bias toward action", zh: "习惯以热度和主动推进，容易先动起来再修正" },
  earth: { en: "move through practical tests, steadiness and what can be verified", zh: "习惯用可验证、稳得住的方式推进，信奉慢工出实活" },
  air: { en: "move through conversation, perspective and seeing the whole map", zh: "习惯靠对话、换视角和看清全局来推进" },
  water: { en: "move through feeling, intuition and attention to what is unspoken", zh: "习惯凭感受、直觉和言外之意来推进" },
};

const MODALITY_LABEL: Record<Modality, { en: string; zh: string }> = {
  cardinal: { en: "cardinal", zh: "开创" },
  fixed: { en: "fixed", zh: "固定" },
  mutable: { en: "mutable", zh: "变动" },
};

const MODALITY_TEXTURE: Record<Modality, { en: string; zh: string }> = {
  cardinal: { en: "starting and setting things in motion come more naturally than maintenance", zh: "开局和推动启动比长期维护更顺手" },
  fixed: { en: "deepening and holding a line come more naturally than pivoting", zh: "深挖与守住一条线比临时转向更顺手" },
  mutable: { en: "adjusting to changing conditions comes more naturally than holding one fixed route", zh: "顺势调整比死守一条路线更顺手" },
};

const SUN_MOON_RELATION: Record<Element, { en: string; zh: string }> = {
  fire: {
    en: "Your Sun and Moon share a fire tempo: you want to feel alive and moving, and stagnation drains you faster than difficulty does.",
    zh: "太阳与月亮同属火象节奏：你需要感到自己在往前走，比起难度，停滞更消耗你。",
  },
  earth: {
    en: "Your Sun and Moon share an earth tempo: tangible progress and a dependable rhythm are what let you relax.",
    zh: "太阳与月亮同属土象节奏：看得见的进展与可依赖的节奏，才能真正让你放松。",
  },
  air: {
    en: "Your Sun and Moon share an air tempo: room to think, talk and keep options open matters more to your wellbeing than certainty.",
    zh: "太阳与月亮同属风象节奏：能思考、能交谈、留有余地，比一个锁死的答案更要紧。",
  },
  water: {
    en: "Your Sun and Moon share a water tempo: emotional honesty and a sense of being held shape how safe you feel.",
    zh: "太阳与月亮同属水象节奏：情绪能否被诚实对待、有没有被接住，直接决定你的安全感。",
  },
};

function countBy<T extends string>(items: T[], keys: T[]): Record<T, number> {
  const out = Object.fromEntries(keys.map((k) => [k, 0])) as Record<T, number>;
  for (const item of items) if (item in out) out[item] += 1;
  return out;
}

function tieSafeMax<T extends string>(counts: Record<T, number>, keys: T[]): T {
  return keys.reduce((best, key) => (counts[key] > counts[best] ? key : best), keys[0]);
}

function planetName(id: string, locale: Locale): string {
  return PLANET_NAMES[locale][id] ?? id;
}

export function synthesizeChart(chart: ComputedChart, locale: Locale): ChartSynthesis {
  const elements = chart.planets.map((p) => ZODIAC_PROFILES[p.sign].element);
  const modalities = chart.planets.map((p) => ZODIAC_PROFILES[p.sign].modality);
  const elementCounts = countBy(elements, ELEMENTS);
  const modalityCounts = countBy(modalities, MODALITIES);
  const dominantElement = tieSafeMax(elementCounts, ELEMENTS);
  const leastElement = ELEMENTS.reduce<Element | null>(
    (min, key) => (min === null || elementCounts[key] < elementCounts[min] ? key : min),
    null
  );
  const dominantModality = tieSafeMax(modalityCounts, MODALITIES);

  const asc = chart.ascendantLongitude;
  const houseCounts = new Map<number, number>();
  if (asc !== null) {
    for (const p of chart.planets) {
      const h = getHouseNumber(p.longitude, asc);
      houseCounts.set(h, (houseCounts.get(h) ?? 0) + 1);
    }
  }
  const houseClusters = [...houseCounts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .map(([h]) => h);

  const retrogrades = chart.planets.filter((p) => p.retrograde).map((p) => p.id);
  const aspectCounts = { supportive: 0, tension: 0, intense: 0, total: chart.aspects.length };
  for (const a of chart.aspects) {
    const tone = ASPECT_TONE[a.type as AspectType];
    if (tone) aspectCounts[tone.harmony] += 1;
  }

  const topElement = ELEMENT_LABEL[dominantElement][locale];
  const topTexture = ELEMENT_TEXTURE[dominantElement][locale];
  const topModality = MODALITY_LABEL[dominantModality][locale];
  const modalityTexture = MODALITY_TEXTURE[dominantModality][locale];

  const elementSentence = locale === "zh"
    ? `十颗行星里有 ${elementCounts[dominantElement]} 颗落在${topElement}象，是整个盘面最集中的底色：${topTexture}。${leastElement && elementCounts[leastElement] === 0 ? `${ELEMENT_LABEL[leastElement].zh}象暂无行星落点，那一类表达方式更可能需要你有意识地借力或练习。` : `${ELEMENT_LABEL[leastElement!].zh}象相对少（${elementCounts[leastElement!]} 颗），在需要切换节奏时可以当作补充而非强项。`}`
    : `${elementCounts[dominantElement]} of the ten bodies sit in ${topElement} signs, making it the densest current in the chart: you ${topTexture}. ${leastElement && elementCounts[leastElement] === 0 ? `No planet lands in ${ELEMENT_LABEL[leastElement].en}, so that style of responding may need deliberate practice rather than coming naturally.` : `${ELEMENT_LABEL[leastElement!].en} is the lightest presence (${elementCounts[leastElement!]}), a useful reserve to draw on rather than a default.`}`;

  const modalitySentence = locale === "zh"
    ? `模态上以${topModality}为主（${modalityCounts[dominantModality]} 颗），意味着${modalityTexture}。`
    : `The ${topModality} modality leads (${modalityCounts[dominantModality]} bodies), which means ${modalityTexture}.`;

  let houseSentence: string | null = null;
  if (asc !== null && houseClusters.length > 0) {
    const names = houseClusters.map((h) => `第 ${h} 宫（${HOUSE_THEMES[h - 1].zh}）`).join("、");
    houseSentence = `行星在 ${names} 形成聚集，生活重心更容易在这些领域反复展开，也值得优先安排精力。`;
  } else if (asc !== null) {
    houseSentence = "行星分布较分散，没有某一宫明显扎堆，议题更可能从不同生活场景轮流冒出来。";
  } else if (locale === "en") {
    houseSentence = null;
  }

  // English needs its own wording for the house sentences above; rebuild only when asc is known.
  if (asc !== null && locale === "en") {
    if (houseClusters.length > 0) {
      const names = houseClusters.map((h) => `house ${h} (${HOUSE_THEMES[h - 1].en})`).join(", ");
      houseSentence = `Planets cluster in ${names}, so life tends to loop back to those areas and they deserve first claim on your energy.`;
    } else {
      houseSentence = "Planets are spread across the houses without a heavy cluster, so themes are more likely to surface in different settings rather than one dominant arena.";
    }
  }

  let retrogradeSentence: string | null = null;
  if (retrogrades.length > 0) {
    const names = retrogrades.map((id) => planetName(id, locale)).join(locale === "zh" ? "、" : ", ");
    retrogradeSentence = locale === "zh"
      ? `盘中有 ${retrogrades.length} 颗逆行行星（${names}）：在本命盘里逆行是常见的出生印记，更宜读作「该主题倾向向内反复校准」，而非故障或坏运。`
      : `${retrogrades.length} planet${retrogrades.length > 1 ? "s are" : " is"} retrograde (${names}): in a natal chart this is an ordinary birth signature, better read as a theme you revisit and refine inwardly than as a malfunction.`;
  }

  const aspectSentence = locale === "zh"
    ? `全部 ${chart.aspects.length} 个主要相位中，顺势 ${aspectCounts.supportive} 个、张力 ${aspectCounts.tension} 个、合相 ${aspectCounts.intense} 个；${aspectCounts.tension > aspectCounts.supportive ? "张力略多于顺势，说明成长多半发生在需要主动取舍的地方，而不是一路平推。" : "顺势与张力并存，既有可以借力的通道，也有需要你明确立场的接口。"}`
    : `Of ${chart.aspects.length} major aspects, ${aspectCounts.supportive} are supportive, ${aspectCounts.tension} carry tension and ${aspectCounts.intense} are conjunctions; ${aspectCounts.tension > aspectCounts.supportive ? "tension slightly outweighs flow, so growth tends to come through conscious choices rather than smooth momentum." : "flow and friction sit side by side, giving you both easy channels and places where a clear stance is required."}`;

  const sunElement = ZODIAC_PROFILES[chart.sunSign].element;
  const moonElement = ZODIAC_PROFILES[chart.moonSign].element;
  const sameElement = sunElement === moonElement;
  const sunMoonSentence = sameElement
    ? SUN_MOON_RELATION[sunElement][locale]
    : locale === "zh"
      ? `太阳在${SIGN_NAMES.zh[chart.sunSign]}、月亮在${SIGN_NAMES.zh[chart.moonSign]}，一个偏向「我想成为谁」，一个偏向「什么让我安心」，两者不在同一种元素里，因此偶尔出现「理智上想往前、情绪上想先稳住」并不矛盾，值得分别照顾。`
      : `Your Sun in ${SIGN_NAMES.en[chart.sunSign]} and Moon in ${SIGN_NAMES.en[chart.moonSign]} speak different element languages: one is about who you are becoming, the other about what lets you feel safe. Wanting to move forward and wanting to feel steady at the same time is not a contradiction.`;

  const strengthSentence = locale === "zh"
    ? `${ELEMENT_LABEL[dominantElement].zh}象密集（${elementCounts[dominantElement]} 颗）加上${topModality}模态主导，让你在「${ZODIAC_PROFILES[chart.sunSign].keywords.zh[0]}」这件事上有持续发力的底色；${aspectCounts.supportive} 个顺势相位说明这条路不必全靠硬撑。`
    : `A dense ${topElement} emphasis (${elementCounts[dominantElement]}) paired with ${topModality} modality gives staying power to "${ZODIAC_PROFILES[chart.sunSign].keywords.en[0]}", and ${aspectCounts.supportive} supportive aspects mean you do not have to force every step.`;

  const blindSpotSentence = locale === "zh"
    ? `${leastElement && elementCounts[leastElement] === 0 ? `${ELEMENT_LABEL[leastElement].zh}象没有行星落点，遇到需要那种回应方式的场景时容易下意识绕开；` : `${ELEMENT_LABEL[leastElement!].zh}象只有 ${elementCounts[leastElement!]} 颗，疲惫时最先被省掉的往往是这一类动作；`}${aspectCounts.tension >= 3 ? `另有 ${aspectCounts.tension} 个张力相位，压力上来时容易在两边之间急着选边，而不是先把需求说清。` : "压力上来时，先把隐含期待讲明通常比反复权衡更有效。"}`
    : `${leastElement && elementCounts[leastElement] === 0 ? `With nothing in ${ELEMENT_LABEL[leastElement].en}, situations calling for that response can be easy to sidestep; ` : `Only ${elementCounts[leastElement!]} body${elementCounts[leastElement!] === 1 ? "" : "s"} sit in ${ELEMENT_LABEL[leastElement!].en}, so that is often the first habit to drop under strain; `}${aspectCounts.tension >= 3 ? `and ${aspectCounts.tension} tense aspects can pull you toward picking a side quickly instead of naming both needs first.` : "naming an unspoken expectation early usually beats rehearsing the decision silently."}`;

  return {
    elementCounts,
    modalityCounts,
    dominantElement,
    leastElement,
    dominantModality,
    houseClusters,
    retrogrades,
    aspectCounts,
    elementSentence,
    modalitySentence,
    houseSentence,
    retrogradeSentence,
    aspectSentence,
    sunMoonSentence,
    strengthSentence,
    blindSpotSentence,
  };
}
