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

/**
 * Complete editorial sentences (with terminal punctuation) for use inside
 * multi-sentence prose. Unlike `inSign` fragments, these never need to be
 * stitched into a surrounding clause.
 */
export const PLANET_LEADS: Record<string, LocalizedText> = {
  Sun: {
    en: "The Sun describes the role you step into when you are being most yourself, and the kind of direction that makes effort feel worthwhile.",
    zh: "太阳描述的是你最像自己时愿意站上的位置，以及什么样的方向会让付出觉得值得。",
  },
  Moon: {
    en: "The Moon describes what makes you feel safe, and how you react before you have time to think.",
    zh: "月亮写着什么让你安心，以及来不及思考时你本能的反应。",
  },
  Mercury: {
    en: "Mercury colours how you process information, ask questions and make yourself understood.",
    zh: "水星影响你消化信息、提问和让别人听懂你的方式。",
  },
  Venus: {
    en: "Venus points to what you find beautiful, how you approach someone, and what feels worth keeping.",
    zh: "金星指向你觉得美的东西、靠近一个人的方式，以及什么值得长期留住。",
  },
  Mars: {
    en: "Mars shows what ignites your energy and how you assert yourself when something matters.",
    zh: "火星显示什么能点燃你，以及当事情要紧时你如何立住边界。",
  },
  Jupiter: {
    en: "Jupiter suggests where you feel invited to explore, learn and take a measured risk.",
    zh: "木星提示你在哪些方向更愿意探索、学习，并做有分寸的试探。",
  },
  Saturn: {
    en: "Saturn highlights where patience, structure and earned competence gradually pay off.",
    zh: "土星标出哪些地方需要耐心、结构与真本事，且往往随时间兑现。",
  },
  Uranus: {
    en: "Uranus describes where you prefer your own method over ready-made rules.",
    zh: "天王星说明你在哪些事上更想用自己的方法，不爱照搬现成规则。",
  },
  Neptune: {
    en: "Neptune reflects the moods, images and ideals that stir your sensitivity.",
    zh: "海王星映照那些牵动你感受的氛围、意象与理想。",
  },
  Pluto: {
    en: "Pluto points to themes you tend to examine beneath the surface rather than skim over.",
    zh: "冥王星指向你更愿意往深处追问、不愿浅尝辄止的议题。",
  },
};

/** Non-predictive, concrete next steps tied to each planet's editorial role. */
export const PLANET_ACTIONS: Record<string, LocalizedText> = {
  Sun: {
    en: "Decide which one commitment deserves your visible energy this week, and say no to one that only looks impressive.",
    zh: "这周选定一件值得你公开投入的事，同时婉拒一件只是「看起来体面」的邀约。",
  },
  Moon: {
    en: "Notice what actually restores you after a full day, and protect that one small ritual on a busy weekday.",
    zh: "留意一天结束之后真正让你回血的是哪件小事，并在忙碌的工作日替它留出一个位置。",
  },
  Mercury: {
    en: "Write the one decision you have been circling in three plain sentences before discussing it with anyone.",
    zh: "把反复盘旋的那件事先用三句大白话写下来，再拿去和别人讨论。",
  },
  Venus: {
    en: "State one preference plainly in a relationship or collaboration instead of hoping the other person will notice.",
    zh: "在一段关系或合作里把一条偏好直白说出来，而不是等对方自己察觉。",
  },
  Mars: {
    en: "Take one small, concrete step on the thing you have been postponing, and stop there instead of forcing a sprint.",
    zh: "对一直拖着的事迈出一个小而具体的动作，到这一步就停，不必逼自己一口气冲刺。",
  },
  Jupiter: {
    en: "Set aside one hour to learn or try something outside your usual routine, without asking it to pay off immediately.",
    zh: "留出一小时去学一样或试一件日常之外的事，不要求它立刻兑现回报。",
  },
  Saturn: {
    en: "Choose one skill worth building slowly and give it a modest weekly slot you can actually keep.",
    zh: "挑一项值得慢慢攒真本事的能力，给它安排一个每周真能守住的小时段。",
  },
  Uranus: {
    en: "Change one default step in a familiar process and observe what improves before rewriting the whole thing.",
    zh: "在熟悉流程里只改一个默认动作，先观察哪里变好，再决定要不要整个推翻。",
  },
  Neptune: {
    en: "Give a creative idea a rough first draft today, and separate what you feel from what you can actually deliver.",
    zh: "今天给一个创作念头落一版粗糙初稿，并把「我感受到的」与「我能交付的」分开写。",
  },
  Pluto: {
    en: "Ask one question you have been avoiding, and give yourself time before deciding what to do with the answer.",
    zh: "把一直绕开的一个问题正面问出来，并在决定怎么处理答案之前先给自己留点时间。",
  },
};

/** House-scoped next steps, indexed 0..11 for houses 1..12. */
export const HOUSE_ACTIONS: LocalizedText[] = [
  { en: "Update one small thing about how you present yourself that actually matches who you are now.", zh: "调整一处对外呈现的小细节，让它更贴近此刻真实的自己。" },
  { en: "Review one recurring expense or resource commitment and decide whether it still earns its place.", zh: "复核一笔反复发生的支出或资源投入，判断它是否还值得保留。" },
  { en: "Send one message you have been meaning to send, and listen before answering.", zh: "发出一条一直想发却没发的消息，并在回应前先认真听完。" },
  { en: "Make one corner of your living space support the rest you actually need.", zh: "整理住处的一个角落，让它真正支持你需要的休息。" },
  { en: "Spend twenty minutes making something with no goal beyond enjoying the making.", zh: "花二十分钟做点不为成果、只为过程本身高兴的事。" },
  { en: "Write tomorrow's top three tasks tonight, and leave one slot unbooked.", zh: "今晚写下明天最重要的三件事，并特意留出一个不排满的空档。" },
  { en: "Name one expectation in a close partnership out loud instead of assuming it is obvious.", zh: "把一段亲密关系里的一条期待说出口，别默认对方应该知道。" },
  { en: "Clarify one shared responsibility or boundary with someone you trust.", zh: "和一位信得过的人厘清一项共同责任或边界。" },
  { en: "Plan one learning step or short trip that widens your frame, however modest.", zh: "替自己安排一个扩大视野的学习动作或短途出行，规模小也没关系。" },
  { en: "Ask for explicit feedback on one piece of work you care about.", zh: "就一件你在意的工作，主动要一次明确具体的反馈。" },
  { en: "Reach out to one person in a community you would like to be part of.", zh: "向一个你愿意融入的社群里的某个人主动打个招呼。" },
  { en: "Protect one quiet, unscheduled block this week and treat it as a real appointment.", zh: "这周守住一段不安排的安静时间，并把它当成正式日程对待。" },
];

/** Aspect-specific next steps; never framed as prediction. */
export const ASPECT_ACTIONS: Record<AspectType, LocalizedText> = {
  conjunction: {
    en: "Give the two themes a single shared outlet this week rather than letting them compete for your attention.",
    zh: "这周给这两个主题找一个共同的出口，别让它们各拉各的注意力。",
  },
  sextile: {
    en: "Act on the easy bridge deliberately once this week; a small use beats waiting for the perfect moment.",
    zh: "这周主动用一次那条顺路，哪怕只是很小的借力，也比等完美时机强。",
  },
  square: {
    en: "Write down the two competing needs before choosing, so the decision is conscious rather than reactive.",
    zh: "在取舍之前先把彼此拉扯的两种需要写下来，让决定是清醒的而不是被逼出来的。",
  },
  trine: {
    en: "Refine one natural strength you usually take for granted instead of only relying on it.",
    zh: "挑一项你一向视为理所当然的顺畅本事，这周专门打磨它一次。",
  },
  opposition: {
    en: "Schedule time for both sides of the tension this week instead of trying to make one disappear.",
    zh: "这周给拉扯的两端各留出时间，而不是指望其中一边自己消失。",
  },
};
