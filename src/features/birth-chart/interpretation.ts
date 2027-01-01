import type { Locale, ZodiacSignId } from "../../types";
import type { ComputedChart } from "./calculator";

/**
 * Rule-based bilingual interpretation layer.
 * Every input is a computed astronomical placement; no positions are inferred by AI.
 * This is the deterministic baseline before the AI Astrologer (Phase 2) is connected.
 */

type Element = "fire" | "earth" | "air" | "water";

interface SignProfile {
  element: Element;
  name: { en: string; zh: string };
  personality: { en: string; zh: string };
  love: { en: string; zh: string };
  career: { en: string; zh: string };
}

export const SIGN_PROFILES: Record<ZodiacSignId, SignProfile> = {
  aries: {
    element: "fire",
    name: { en: "Aries", zh: "白羊座" },
    personality: { en: "direct, energetic and quick to act", zh: "直接、有冲劲、行动快" },
    love: { en: "you are drawn to honesty and momentum, and prefer clear signals over guessing games", zh: "你偏爱坦诚与推进感，胜过反复试探" },
    career: { en: "you thrive where initiative matters: founding, pitching, leading a first move", zh: "适合需要主动开局的岗位：开拓、提案、带头发力" },
  },
  taurus: {
    element: "earth",
    name: { en: "Taurus", zh: "金牛座" },
    personality: { en: "steady, sensory and value-driven", zh: "稳定、重感受、看重实际价值" },
    love: { en: "loyalty and consistency matter more to you than dramatic gestures", zh: "比起戏剧化表达，你更在意稳定与兑现" },
    career: { en: "you build durable results through patience, craft and resource management", zh: "靠耐心、手艺与资源经营积累长期成果" },
  },
  gemini: {
    element: "air",
    name: { en: "Gemini", zh: "双子座" },
    personality: { en: "curious, quick-minded and adaptable", zh: "好奇、思维快、适应力强" },
    love: { en: "conversation is your love language; mental chemistry keeps a bond alive", zh: "对话是你的亲密语言，心智契合最让你心动" },
    career: { en: "you excel at connecting ideas, people and formats across contexts", zh: "擅长在概念、人与媒介之间搭桥" },
  },
  cancer: {
    element: "water",
    name: { en: "Cancer", zh: "巨蟹座" },
    personality: { en: "attentive, protective and emotionally attuned", zh: "细腻、有守护感、情绪敏锐" },
    love: { en: "you seek emotional safety and remember the small details others overlook", zh: "你寻找情绪上的安全感，记得别人忽略的细节" },
    career: { en: "you do your best work when you can care for a team, a craft or a community", zh: "在能照顾团队、作品或社群的环境里发挥最好" },
  },
  leo: {
    element: "fire",
    name: { en: "Leo", zh: "狮子座" },
    personality: { en: "expressive, generous and naturally visible", zh: "表达力强、大方、自带存在感" },
    love: { en: "you want to be genuinely seen and appreciated, and you give warmth generously in return", zh: "你希望被真诚看见与欣赏，也会大方回以温度" },
    career: { en: "you shine in roles that ask for stage presence, creative direction and recognition", zh: "适合需要表现力、创意主导与公众辨识度的角色" },
  },
  virgo: {
    element: "earth",
    name: { en: "Virgo", zh: "处女座" },
    personality: { en: "observant, precise and quietly perfectionist", zh: "善于观察、精确、内心有标准" },
    love: { en: "you show care through usefulness and thoughtful follow-through", zh: "你用靠谱的落实与细致关照表达爱" },
    career: { en: "systems, editing, analysis and quality control play to your strengths", zh: "体系搭建、编辑、分析与品控是你的强项" },
  },
  libra: {
    element: "air",
    name: { en: "Libra", zh: "天秤座" },
    personality: { en: "diplomatic, aesthetic and relationship-minded", zh: "讲究分寸、有审美、重视关系" },
    love: { en: "you look for partnership, fairness and a shared sense of beauty", zh: "你追求势均力敌、彼此体面与共同审美" },
    career: { en: "negotiation, curation, brand and client-facing work suit your balance", zh: "谈判、策展、品牌与对外沟通最能发挥平衡感" },
  },
  scorpio: {
    element: "water",
    name: { en: "Scorpio", zh: "天蝎座" },
    personality: { en: "intense, perceptive and privately determined", zh: "深刻、洞察力强、内在意志坚定" },
    love: { en: "you value depth and loyalty, and take trust seriously", zh: "你重视深度与忠诚，对信任看得很重" },
    career: { en: "research, strategy, investigation and high-stakes decisions draw you in", zh: "研究、策略、尽调与关键决策更能调动你" },
  },
  sagittarius: {
    element: "fire",
    name: { en: "Sagittarius", zh: "射手座" },
    personality: { en: "optimistic, exploratory and freedom-loving", zh: "乐观、爱探索、重视自由" },
    love: { en: "you need room to grow together and a partner who shares your horizon", zh: "你需要共同成长的空间与同频的远方" },
    career: { en: "you are at your best expanding into new markets, ideas or geographies", zh: "开拓新市场、新观念与新地域时状态最好" },
  },
  capricorn: {
    element: "earth",
    name: { en: "Capricorn", zh: "摩羯座" },
    personality: { en: "disciplined, patient and structurally ambitious", zh: "自律、有耐性、目标感强" },
    love: { en: "you express commitment through long-term reliability rather than constant display", zh: "你用长期可靠兑现承诺，而非高频表态" },
    career: { en: "long-horizon planning, governance and building institutions are natural territory", zh: "长期规划、治理与体系建设是你的主场" },
  },
  aquarius: {
    element: "air",
    name: { en: "Aquarius", zh: "水瓶座" },
    personality: { en: "independent, original and future-oriented", zh: "独立、有原创性、目光向前" },
    love: { en: "you need intellectual freedom and a relationship that respects individuality", zh: "你需要思想自由，也尊重彼此的独立性" },
    career: { en: "innovation, product design, technology and unconventional models fit you", zh: "创新、产品设计、技术与非传统模式适合你" },
  },
  pisces: {
    element: "water",
    name: { en: "Pisces", zh: "双鱼座" },
    personality: { en: "imaginative, empathetic and fluid", zh: "想象力丰富、共情力强、有弹性" },
    love: { en: "you are drawn to emotional and artistic resonance, sometimes blurting boundaries", zh: "你被情绪与艺术共鸣吸引，有时会模糊边界" },
    career: { en: "storytelling, visual creation, healing and adaptive work bring out your best", zh: "叙事、视觉创作、疗愈与弹性岗位最能激发你" },
  },
};

const ELEMENT_LABELS: Record<Element, { en: string; zh: string }> = {
  fire: { en: "Fire", zh: "火" },
  earth: { en: "Earth", zh: "土" },
  air: { en: "Air", zh: "风" },
  water: { en: "Water", zh: "水" },
};

const ELEMENT_NOTE: Record<Element, { en: string; zh: string }> = {
  fire: { en: "your chart leans toward action and inspiration", zh: "你的星盘偏重行动与灵感" },
  earth: { en: "your chart leans toward structure and tangible results", zh: "你的星盘偏重结构与实际成果" },
  air: { en: "your chart leans toward ideas, dialogue and connection", zh: "你的星盘偏重思考、沟通与联结" },
  water: { en: "your chart leans toward feeling, intuition and depth", zh: "你的星盘偏重感受、直觉与深度" },
};

export interface ChartInterpretation {
  locale: Locale;
  summary: string;
  personality: string;
  love: string;
  career: string;
  elementBalance: Record<Element, number>;
  dominantElement: Element;
  /** All elements tied for the highest count; length > 1 means a tie. */
  dominantElements: Element[];
  disclaimer: string;
}

export function interpretChart(
  chart: ComputedChart,
  locale: Locale
): ChartInterpretation {
  const sun = SIGN_PROFILES[chart.sunSign];
  const moon = SIGN_PROFILES[chart.moonSign];
  const rising = chart.risingSign ? SIGN_PROFILES[chart.risingSign] : null;
  const p = (key: "name" | "personality" | "love" | "career", profile: SignProfile | null) =>
    profile ? profile[key][locale] : "";

  const elementBalance: Record<Element, number> = {
    fire: 0,
    earth: 0,
    air: 0,
    water: 0,
  };
  for (const planet of chart.planets) {
    elementBalance[SIGN_PROFILES[planet.sign].element] += 1;
  }
  // Count-based balance across the ten planets (no weighting). Ties are reported
  // explicitly rather than resolved by object key order.
  const maxCount = Math.max(...Object.values(elementBalance));
  const dominantElements = (Object.keys(elementBalance) as Element[]).filter(
    (el) => elementBalance[el] === maxCount
  );
  const dominantElement = dominantElements[0];
  const isTie = dominantElements.length > 1;
  const dominantLabel = (loc: Locale) =>
    dominantElements.map((el) => ELEMENT_LABELS[el][loc]).join(loc === "zh" ? "、" : " and ");
  const balancePhrase = (loc: Locale) => {
    if (loc === "zh") {
      return isTie
        ? `${dominantLabel(loc)}元素并列最多（各 ${maxCount}/10 颗行星）`
        : `${dominantLabel(loc)}元素数量最多（${maxCount}/10 颗行星）`;
    }
    return isTie
      ? `${dominantLabel(loc)} tie for the most planets (${maxCount}/10 each)`
      : `${dominantLabel(loc)} has the most planets (${maxCount}/10 planets)`;
  };
  const summaryNote = (loc: Locale) => {
    if (!isTie) return ELEMENT_NOTE[dominantElement][loc];
    if (loc === "zh") {
      return `星盘在${dominantElements.map((el) => ELEMENT_NOTE[el].zh.replace(/^你的星盘偏重/, "")).join("、")}之间保持平衡`;
    }
    return `your chart balances ${dominantElements.map((el) => ELEMENT_NOTE[el].en.replace(/^your chart leans toward /, "")).join(" and ")}`;
  };

  if (locale === "zh") {
    const sunCusp = chart.sunSignEstimated ? "（当天可能换座，需精确出生时间确认）" : "";
    if (chart.timeUnknown) {
      return {
        locale,
        summary: `太阳${p("name", sun)}${sunCusp} · 月亮${p("name", moon)}（按当地中午 12:00 估算）。出生时间未知，没有计算上升与宫位；${summaryNote(locale)}，元素分布同为估算。`,
        personality: `你在外面的样子，是太阳${p("name", sun)}给的：${p("personality", sun)}${sunCusp}。月亮按当地中午 12:00 估算是${p("name", moon)}——私下里你可能更${p("personality", moon)}；实际月亮位置会随出生时刻变化。这两面对不上不是你「分裂」，是每个人本来就有两套系统。`,
        love: `按中午 12:00 估算，你的月亮在${p("name", moon)}：亲密关系里你可能是「${p("love", moon)}」的类型。这是估算值——补充精确出生时间后，才能确认月亮星座和上升点给你的关系风格。`,
        career: `说到做事和钱：太阳${p("name", sun)}的路数是${p("career", sun)}（中天需要精确出生时间才能算）。按中午估算，十颗行星里${balancePhrase(locale)}，${summaryNote(locale)}——想清楚自己的节奏，比追风口有用。`,
        elementBalance,
        dominantElement,
        dominantElements,
        disclaimer:
          "以上为基于星历计算结果的规则化占星解读；出生时间未知时，月亮、相位与元素分布按当地中午 12:00 估算，出生当天若逢太阳换座则太阳星座亦需精确时间确认，仅供娱乐与自我探索，不构成科学、医疗、财务或法律建议，也不保证任何人生结果。",
      };
    }
    const risingLine = rising
      ? `别人刚认识你时，先看到的是上升${p("name", rising)}那一层，`
      : "出生时间未知，本次没有计算上升星座，";
    return {
      locale,
      summary: `太阳${p("name", sun)} · 月亮${p("name", moon)}${
        chart.risingSign ? ` · 上升${p("name", rising)}` : ""
      }。${risingLine}${summaryNote(locale)}。`,
      personality: `你在外面的样子，是太阳${p("name", sun)}给的：${p("personality", sun)}。私下没人看的时候，你更像月亮${p("name", moon)}：${p("personality", moon)}。这两面有时对不上，不是你「分裂」——绝大多数人都是两套系统，能轮流用好，就不算拧巴。`,
      love: `亲密关系里，你真正吃的是哪一套，月亮说得最准：${p("love", moon)}。${rising ? `不过刚认识时，对方先感受到的是上升${p("name", rising)}的气息——所以你常被说「和第一印象不太一样」，那不是装，是顺序问题。` : "补充精确出生时间后，还能看到上升点给你的第一印象。"}记不住那么多的话，记一句就够：先让自己安心，再判断对方合不合适。`,
      career: `说到做事和钱：太阳${p("name", sun)}的路数是${p("career", sun)}。中天${chart.midheavenSign ? `在${p("name", SIGN_PROFILES[chart.midheavenSign])}` : "（需精确出生时间）"}提示你长期方向也偏这一类。十颗行星里${balancePhrase(locale)}，${summaryNote(locale)}——想清楚自己的节奏，比追风口有用。`,
      elementBalance,
      dominantElement,
      dominantElements,
      disclaimer:
        "以上为基于星历计算结果的规则化占星解读，仅供娱乐与自我探索，不构成科学、医疗、财务或法律建议，也不保证任何人生结果。",
    };
  }

  const sunCusp = chart.sunSignEstimated
    ? " (the Sun changes sign on this date, so an exact birth time is needed to confirm it)"
    : "";
  if (chart.timeUnknown) {
    return {
      locale,
      summary: `Sun in ${p("name", sun)}${sunCusp} · Moon in ${p("name", moon)} (estimated for local noon, 12:00). Birth time was not provided, so the Ascendant and houses are not calculated, and ${summaryNote(locale)} — the Moon, aspects and planet-count element balance are estimates.`,
      personality: `Out in the world you run on your ${p("name", sun)} Sun${sunCusp}: ${p("personality", sun)}. Estimated for local noon (12:00), your Moon is in ${p("name", moon)} — privately you may be more ${p("personality", moon)}; the actual Moon sign can change with your birth time. The two not matching isn't being two-faced; everyone runs a two-system setup.`,
      love: `Estimated for local noon (12:00), your Moon sits in ${p("name", moon)}: up close you're likely the type who ${p("love", moon)}. This one is an estimate — an exact birth time would confirm your Moon sign and the Ascendant's take on how you connect.`,
      career: `Work and money: your ${p("name", sun)} Sun runs on ${p("career", sun)} (the Midheaven needs an exact birth time). Estimated for local noon (12:00), ${balancePhrase(locale)}, so ${summaryNote(locale)} — knowing your own rhythm beats chasing whatever's trending.`,
      elementBalance,
      dominantElement,
      dominantElements,
      disclaimer:
        "This is a rule-based astrological reading derived from calculated ephemeris data. When birth time is unknown, the Moon, aspects and element balance are estimated for local noon (12:00), and the Sun sign may be uncertain on a sign-change day. For entertainment and self-exploration only; not scientific, medical, financial or legal advice, and no life outcomes are guaranteed.",
    };
  }

  const risingLine = rising
    ? `People meeting you fresh see the ${p("name", rising)} Ascendant layer first, and `
    : "Birth time was not provided, so the Ascendant is not calculated, and ";
  return {
    locale,
    summary: `Sun in ${p("name", sun)} · Moon in ${p("name", moon)}${
      chart.risingSign ? ` · Ascendant in ${p("name", rising)}` : ""
    }. ${risingLine}${summaryNote(locale)}.`,
    personality: `Out in the world you run on your ${p("name", sun)} Sun: ${p("personality", sun)}. When nobody's watching, you're closer to your ${p("name", moon)} Moon: ${p("personality", moon)}. The two don't always match — that's not being two-faced; nearly everyone runs a two-system setup, and using both in turn beats forcing one.`,
    love: `Your ${p("name", moon)} Moon says what you actually need up close: ${p("love", moon)}. ${
      rising
        ? `At first contact, though, people meet your ${p("name", rising)} Ascendant — so being told "you're not what I expected" isn't an act, it's just the order things show up in.`
        : "Adding an exact birth time would reveal how your Ascendant colors the first impression."
    } If you only keep one line: get yourself feeling safe first, then judge whether the person fits.`,
    career: `Work and money: your ${p("name", sun)} Sun runs on ${p("career", sun)}. The Midheaven${chart.midheavenSign ? ` in ${p("name", SIGN_PROFILES[chart.midheavenSign])}` : " (needs an exact birth time)"} points the same way for the long game. ${balancePhrase(locale)}, so ${summaryNote(locale)} — knowing your own rhythm beats chasing whatever's trending.`,
    elementBalance,
    dominantElement,
    dominantElements,
    disclaimer:
      "This is a rule-based astrological reading derived from calculated ephemeris data. For entertainment and self-exploration only; not scientific, medical, financial or legal advice, and no life outcomes are guaranteed.",
  };
}
