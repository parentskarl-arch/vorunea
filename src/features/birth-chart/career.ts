import type { ComputedChart, Element } from "./calculator";
import { ZODIAC_ELEMENTS } from "./calculator";
import { SIGN_PROFILES } from "./interpretation";
import type { Locale, ZodiacSignId } from "../../types";

/**
 * Career-view layer derived strictly from a computed birth chart.
 * No LLM, no invented positions: when the birth time is unknown, the Midheaven
 * and houses are absent and the view says so explicitly.
 * Chinese and English copy are written natively, not translated from each other.
 */

export interface CareerPillar {
  label: string;
  value: string;
  note: string;
}

export interface CareerView {
  eyebrow: string;
  title: string;
  talent: string;
  traits: string[];
  pillars: CareerPillar[];
  unknownNote: string | null;
  disclaimer: string;
  shareCaption: string;
  ui: {
    generateCard: string;
    askAstrologer: string;
    traitsTitle: string;
    pillarsTitle: string;
    cardModalTitle: string;
  };
}

const TALENT_BY_ELEMENT: Record<Element, { zh: string; en: string }> = {
  fire: { zh: "开局推动者", en: "The one who starts things" },
  earth: { zh: "长期建设者", en: "The long-game builder" },
  air: { zh: "连接与翻译者", en: "The bridge between people and ideas" },
  water: { zh: "读懂氛围的人", en: "The one who reads the room" },
};

const DIRECTION_LINES: Record<Element, { zh: string; en: string }> = {
  fire: {
    zh: "把复杂问题拆成清晰目标，再带头迈出第一步",
    en: "turn a messy problem into a clear target, then make the first move",
  },
  earth: {
    zh: "在长期项目里一点点建立自己的优势，不急着交卷",
    en: "build an edge patiently over a long project instead of rushing the result",
  },
  air: {
    zh: "把不同人、不同说法放在一张桌上，找到能落地的共识",
    en: "put different people and ideas in one room and find the workable common ground",
  },
  water: {
    zh: "先看清没说出口的那一层，再决定该把力气花在哪",
    en: "notice what hasn't been said out loud before deciding where to spend your energy",
  },
};

const WORK_LINES: Record<Element, { zh: string; en: string }> = {
  fire: {
    zh: "节奏快、有明确反馈的环境更容易让你进入状态",
    en: "you come alive where the pace is quick and the feedback is direct",
  },
  earth: {
    zh: "边界清楚、能按自己的节奏把事情做扎实的环境更合适",
    en: "you do your best work with clear boundaries and room to do things thoroughly",
  },
  air: {
    zh: "能交流、能换角度看问题的团队会给你更多空间",
    en: "you get more room in teams where ideas travel and perspectives get exchanged",
  },
  water: {
    zh: "在意氛围和彼此信任的团队，比纯拼数字的场合更留得住你",
    en: "you stay longer where trust and atmosphere matter, not just the numbers",
  },
};

const GROWTH_LINES: Record<Element, { zh: string; en: string }> = {
  fire: {
    zh: "压力大的时候，先重新排优先级，比硬扛更有用",
    en: "under pressure, re-ordering priorities beats pushing through at full force",
  },
  earth: {
    zh: "责任会慢慢变成底气，长期积累比一次亮眼更值钱",
    en: "responsibility turns into steadiness; steady compound beats one bright moment",
  },
  air: {
    zh: "把经验讲清楚、写成方法，反而会打开新的机会",
    en: "putting your experience into words and methods tends to open the next door",
  },
  water: {
    zh: "学会把感受和判断分开，是长期成长里最实用的一课",
    en: "separating what you feel from what you decide is the most useful long lesson",
  },
};

function signName(sign: ZodiacSignId | null, locale: Locale): string {
  return sign ? SIGN_PROFILES[sign].name[locale] : "";
}

function withSign(template: string, name: string, locale: Locale): string {
  if (!name) return template;
  return locale === "zh" ? `${name}：${template}` : `${template} — ${name} influence`;
}

export function getCareerView(chart: ComputedChart, locale: Locale): CareerView {
  const zh = locale === "zh";
  const hasTime = !chart.timeUnknown && chart.midheavenSign !== null;
  const mc = hasTime ? chart.midheavenSign : null;
  const house10 = chart.houses.length > 0
    ? (chart.houses.find((h) => h.house === 10)?.sign ?? null)
    : null;
  const house6 = chart.houses.length > 0
    ? (chart.houses.find((h) => h.house === 6)?.sign ?? null)
    : null;
  const saturn = chart.planets.find((p) => p.id === "Saturn")?.sign ?? null;

  const primary = mc ?? house10 ?? chart.sunSign;
  const primaryElement = ZODIAC_ELEMENTS[primary];
  const workSign = house6 ?? chart.moonSign;
  const workElement = ZODIAC_ELEMENTS[workSign];
  const growthElement = saturn ? ZODIAC_ELEMENTS[saturn] : primaryElement;

  const talent = TALENT_BY_ELEMENT[primaryElement][locale];
  const traits = [
    withSign(DIRECTION_LINES[primaryElement][locale], signName(primary, locale), locale),
    zh
      ? `${house6 ? `第六宫落在${signName(house6, "zh")}，` : `月亮在${signName(chart.moonSign, "zh")}，`}${WORK_LINES[workElement].zh}`
      : `${house6 ? "With the 6th house in " + signName(house6, "en") : "With the Moon in " + signName(chart.moonSign, "en")}, ${WORK_LINES[workElement].en}`,
    zh
      ? `土星在${signName(saturn, "zh")}：${GROWTH_LINES[growthElement].zh}`
      : `Saturn in ${signName(saturn, "en")}: ${GROWTH_LINES[growthElement].en}`,
  ];

  const notCalculated = zh ? "未计算" : "Not calculated";
  const pillars: CareerPillar[] = [
    {
      label: zh ? "事业方向" : "Direction",
      value: hasTime
        ? `${signName(mc, locale)}${zh ? " · 中天" : " · Midheaven"}`
        : `${signName(chart.sunSign, locale)}${zh ? " · 按太阳" : " · by Sun"}`,
      note: zh
        ? hasTime
          ? "以精确出生时间计算的中天为锚，描述长期方向与社会角色。"
          : "中天需要精确出生时间；这里只用太阳描述大概倾向，不替你补一个时间。"
        : hasTime
          ? "Anchored to the Midheaven from your exact birth time — long-term direction and public role."
          : "The Midheaven needs an exact birth time; this uses the Sun only and won't fill one in for you.",
    },
    {
      label: zh ? "工作习惯" : "Work rhythm",
      value: house6 ? `${signName(house6, locale)}${zh ? " · 第六宫" : " · 6th house"}` : notCalculated,
      note: house6
        ? WORK_LINES[workElement][locale]
        : zh
          ? "第六宫按上升点起算，出生时间未知时不计算。"
          : "The 6th house starts from the Ascendant and is not calculated without a birth time.",
    },
    {
      label: zh ? "长期成长" : "Long game",
      value: saturn ? `${signName(saturn, locale)}${zh ? " · 土星" : " · Saturn"}` : notCalculated,
      note: GROWTH_LINES[growthElement][locale],
    },
  ];

  return {
    eyebrow: zh ? "VORUNEA · 职场视角" : "VORUNEA · CAREER VIEW",
    title: zh ? "你的职场隐藏天赋" : "Your hidden work strengths",
    talent,
    traits,
    pillars,
    unknownNote: hasTime
      ? null
      : zh
        ? "不知道出生时间，中天与宫位未计算。下面只依据太阳、月亮与土星，不替你补一个假时间。"
        : "Without a birth time, the Midheaven and houses are not calculated. This view only uses the Sun, Moon and Saturn — we won't fill in a made-up time.",
    disclaimer: zh
      ? "真实星历计算 · 仅供娱乐与自我探索，不构成职业建议或结果保证。"
      : "Computed from real ephemeris data · for entertainment and self-exploration, not career advice or a promise of outcomes.",
    shareCaption: zh
      ? `我的 Vorunea 职场隐藏天赋是「${talent}」。看看你的职场配置 →`
      : `My Vorunea career view calls me "${talent}". See what yours says →`,
    ui: {
      generateCard: zh ? "生成职场分享卡" : "Make my career card",
      askAstrologer: zh ? "就这份职场配置继续问 AI 占星师" : "Ask the astrologer about this",
      traitsTitle: zh ? "你可能擅长" : "Where you may shine",
      pillarsTitle: zh ? "你的职场星象档案" : "Your career sky profile",
      cardModalTitle: zh ? "职场分享卡" : "Career share card",
    },
  };
}
