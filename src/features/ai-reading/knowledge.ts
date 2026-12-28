import type { AspectType, Element, Modality } from "../birth-chart/calculator";
import type { Locale } from "../../types";

/**
 * Layer 2: Astrology knowledge base.
 * Editorial rules only — never a source of astronomical positions.
 * English and Chinese copy is written independently, not word-for-word translated.
 */

export type LocalizedText = Record<Locale, string>;

export interface PlanetTheme {
  domain: LocalizedText;
  inSign: LocalizedText;
  note: LocalizedText;
}

export const PLANET_THEMES: Record<string, PlanetTheme> = {
  Sun: {
    domain: { en: "core identity", zh: "核心自我" },
    inSign: {
      en: "your Sun describes how you choose to show up and what gives your life a sense of direction",
      zh: "太阳描述你希望以什么姿态登场，以及什么让你觉得日子有方向",
    },
    note: {
      en: "This is the one placement that stays reliable even without an exact birth time (except on a Sun sign-change day).",
      zh: "除太阳换座日外，即便缺少精确出生时间，太阳星座仍可视为可靠坐标。",
    },
  },
  Moon: {
    domain: { en: "emotional weather", zh: "情绪底层" },
    inSign: {
      en: "your Moon describes what makes you feel safe, and how you react before you have time to think",
      zh: "月亮写着什么让你安心，以及来不及思考时你本能的反应",
    },
    note: {
      en: "The Moon moves roughly one sign every two days, so an exact birth time matters here.",
      zh: "月亮约每两天换一个星座，精确出生时间会直接改变这一定位。",
    },
  },
  Mercury: {
    domain: { en: "thinking and voice", zh: "思维方式与表达" },
    inSign: {
      en: "your Mercury colours how you process information, ask questions and make yourself understood",
      zh: "水星影响你消化信息、提问和让别人听懂你的方式",
    },
    note: {
      en: "A retrograde Mercury in a natal chart is a normal birth signature, not a malfunction.",
      zh: "本命盘中的水星逆行只是常见的出生印记，并非「故障」。",
    },
  },
  Venus: {
    domain: { en: "attraction and values", zh: "吸引力与价值感" },
    inSign: {
      en: "your Venus points to what you find beautiful, how you flirt, and what feels worth keeping",
      zh: "金星指向你觉得美的东西、靠近一个人的方式，以及什么值得长期留住",
    },
    note: {
      en: "Read Venus alongside the Moon: one describes desire, the other describes emotional safety.",
      zh: "金星宜与月亮合看：一个说欲望与欣赏，一个说情绪上的安全。",
    },
  },
  Mars: {
    domain: { en: "drive and boundary", zh: "行动力与边界" },
    inSign: {
      en: "your Mars shows what ignites your energy and how you assert yourself when something matters",
      zh: "火星显示什么能点燃你，以及当事情要紧时你如何立住边界",
    },
    note: {
      en: "Mars describes the style of pursuit; it does not predict conflict or outcomes.",
      zh: "火星描述的是发力风格，不预测冲突或结果。",
    },
  },
  Jupiter: {
    domain: { en: "growth and meaning", zh: "扩张与意义感" },
    inSign: {
      en: "your Jupiter suggests where you feel invited to explore, learn and take a measured risk",
      zh: "木星提示你在哪些方向更愿意探索、学习，并做有分寸的试探",
    },
    note: {
      en: "In this reading Jupiter is a theme of curiosity, not a promise of luck or wealth.",
      zh: "在此解读中，木星代表好奇心与成长主题，不承诺好运或财富。",
    },
  },
  Saturn: {
    domain: { en: "discipline and maturity", zh: "纪律与成熟" },
    inSign: {
      en: "your Saturn highlights where patience, structure and earned competence gradually pay off",
      zh: "土星标出哪些地方需要耐心、结构与真本事，且往往随时间兑现",
    },
    note: {
      en: "Saturn points to practice and responsibility, not to punishment or fixed limits.",
      zh: "土星指向练习与责任，不是惩罚，也不是不可突破的天花板。",
    },
  },
  Uranus: {
    domain: { en: "originality and change", zh: "原创与变动" },
    inSign: {
      en: "your Uranus describes where you prefer your own method and resist ready-made rules",
      zh: "天王星说明你在哪些事上更想用自己的方法，不爱照搬现成规则",
    },
    note: {
      en: "Generational planets describe broad stylistic currents more than personal details.",
      zh: "世代行星更偏向时代气质，不宜当作个人细节来过度解读。",
    },
  },
  Neptune: {
    domain: { en: "imagination and empathy", zh: "想象与共情" },
    inSign: {
      en: "your Neptune reflects the moods, images and ideals that stir your sensitivity",
      zh: "海王星映照那些牵动你感受的氛围、意象与理想",
    },
    note: {
      en: "Treat this as a symbolic lens for creativity and boundaries, not as a prediction.",
      zh: "可把它当作创作与边界的象征视角，而非预言。",
    },
  },
  Pluto: {
    domain: { en: "depth and transformation", zh: "深度与转化" },
    inSign: {
      en: "your Pluto points to themes you tend to examine beneath the surface rather than skim over",
      zh: "冥王星指向你更愿意往深处追问、不愿浅尝辄止的议题",
    },
    note: {
      en: "Generational planets describe broad stylistic currents more than personal details.",
      zh: "世代行星更偏向时代气质，不宜当作个人细节来过度解读。",
    },
  },
};

export const HOUSE_THEMES: LocalizedText[] = [
  { en: "self and first impressions", zh: "自我与初次印象" },
  { en: "resources and values", zh: "资源与价值感" },
  { en: "communication and learning", zh: "沟通与学习" },
  { en: "home and roots", zh: "家庭与来处" },
  { en: "creative expression and play", zh: "表达、创作与玩心" },
  { en: "work and daily rhythm", zh: "工作与日常节奏" },
  { en: "partnership and negotiation", zh: "伴侣与协商" },
  { en: "shared resources and intimacy", zh: "共享资源与亲密" },
  { en: "travel, study and worldview", zh: "远行、求学与世界观" },
  { en: "public role and ambition", zh: "公共角色与志业" },
  { en: "community and future ideals", zh: "社群与未来理想" },
  { en: "rest, solitude and inner life", zh: "休整、独处与内在" },
];

export const ASPECT_TONE: Record<AspectType, {
  label: LocalizedText;
  harmony: "supportive" | "tension" | "intense";
  en: string;
  zh: string;
}> = {
  conjunction: {
    label: { en: "Conjunction", zh: "合相" },
    harmony: "intense",
    en: "blends two themes into one focused channel",
    zh: "把两个主题拧成一股集中的张力",
  },
  sextile: {
    label: { en: "Sextile", zh: "六合" },
    harmony: "supportive",
    en: "offers an easy bridge you can deliberately use",
    zh: "提供一条可以主动借力的顺路",
  },
  square: {
    label: { en: "Square", zh: "刑相" },
    harmony: "tension",
    en: "creates friction that tends to push you to make a choice",
    zh: "制造摩擦，往往逼你作出取舍",
  },
  trine: {
    label: { en: "Trine", zh: "三合" },
    harmony: "supportive",
    en: "suggests a natural flow you can take for granted and still refine",
    zh: "带来自然的顺畅，值得善加打磨而非视为理所当然",
  },
  opposition: {
    label: { en: "Opposition", zh: "对分" },
    harmony: "tension",
    en: "sets two needs across from each other, inviting balance rather than victory",
    zh: "让两种需求彼此相望，提示的是平衡而非输赢",
  },
};

export const ELEMENT_STYLE: Record<Element, LocalizedText> = {
  fire: {
    en: "You tend to respond with heat, initiative and a bias toward movement.",
    zh: "你习惯以热度、主动和「先动起来」回应世界。",
  },
  earth: {
    en: "You tend to respond with steadiness, practical tests and a respect for what lasts.",
    zh: "你倾向用稳定、可验证和「经得起时间」来回应世界。",
  },
  air: {
    en: "You tend to respond with curiosity, conversation and a need to see the whole map.",
    zh: "你惯于以好奇、对话和看清全局来回应世界。",
  },
  water: {
    en: "You tend to respond with feeling, intuition and a sensitivity to what is unspoken.",
    zh: "你常凭感受、直觉和对言外之意的敏锐回应世界。",
  },
};

export const MODALITY_STYLE: Record<Modality, LocalizedText> = {
  cardinal: { en: "You are more comfortable starting than maintaining.", zh: "比起守成，你更擅长开局。" },
  fixed: { en: "You are more comfortable deepening than pivoting.", zh: "比起转向，你更擅长深挖与坚持。" },
  mutable: { en: "You are more comfortable adapting than holding a single line.", zh: "比起一条道走到黑，你更擅长顺势调整。" },
};
