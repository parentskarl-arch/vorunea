import type { ZodiacSignId } from "@/types";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import type { DailySky, ForecastTheme, SignForecast } from "./calculator";
import type { BilingualText } from "./copy";

/**
 * Event-oriented daily reading layer.
 *
 * All astronomical anchors come from `computeDailySky` (astronomy-engine at 12:00 UTC).
 * Editorial prose is written from scratch in both languages and mapped to a
 * whole-sign house lens (the Sun sign is treated as house 1 for reading only;
 * it is not a substitute for a calculated birth chart). No prediction of
 * outcomes, no LLM, no copied sources.
 */

export interface TransitReading {
  anchor: BilingualText;
  event: BilingualText;
  action: BilingualText;
}

const PLANET_NAMES: Record<string, BilingualText> = {
  Sun: { zh: "太阳", en: "Sun" },
  Moon: { zh: "月亮", en: "Moon" },
  Mercury: { zh: "水星", en: "Mercury" },
  Venus: { zh: "金星", en: "Venus" },
  Mars: { zh: "火星", en: "Mars" },
  Jupiter: { zh: "木星", en: "Jupiter" },
  Saturn: { zh: "土星", en: "Saturn" },
};

const ASPECT_NAMES: Record<string, BilingualText> = {
  conjunction: { zh: "合相", en: "conjunction" },
  sextile: { zh: "六合", en: "sextile" },
  square: { zh: "刑相", en: "square" },
  trine: { zh: "三合", en: "trine" },
  opposition: { zh: "对分", en: "opposition" },
};

/** Whole-sign house occupied by a body, counted from the chosen Sun sign as house 1. */
export function houseOf(sky: DailySky, sign: ZodiacSignId, bodyId: string): number {
  const body = sky.planets.find((p) => p.id === bodyId);
  if (!body) return 1;
  const offset = ZODIAC_ORDER.indexOf(body.sign) - ZODIAC_ORDER.indexOf(sign);
  return (((offset % 12) + 12) % 12) + 1;
}

const HOUSE_EVENTS: Record<number, Record<ForecastTheme, BilingualText>> = {
  1: {
    flow: { zh: "你的存在感更容易被注意到，适合把搁置的个人计划正式启动，不必等所有条件齐备。", en: "Your presence is easier to notice today. Start the personal plan you have been holding back, even before every condition is perfect." },
    steady: { zh: "今天的重点是把精力收回到自己身上，确认时间安排由你而不是由别人的节奏决定。", en: "The task is to keep your energy on your own terms and check whether your schedule still belongs to you." },
    reset: { zh: "外界的要求可能比平时更密集，先给自己一段不被打扰的缓冲，再决定要不要接下新角色。", en: "Outside demands may feel louder than usual. Take an uninterrupted buffer before deciding whether to take on anything new." },
  },
  2: {
    flow: { zh: "一笔入账、一次谈价或一份看得见的资源可能带来踏实感，适合为长期目标留出一部分。", en: "A payment, a negotiation or a tangible resource may bring relief. Setting part of it aside for a longer goal feels natural." },
    steady: { zh: "账务与物品的价值今天容易看清，核对一次固定支出，比临时增加新消费更有收获。", en: "The value of money and possessions comes into focus. Reviewing a recurring cost beats adding a new purchase." },
    reset: { zh: "花钱的冲动可能来自情绪而不是需要，先把想买的东西放进清单，隔一天再回来看。", en: "An urge to spend may come from mood rather than need. Put the item on a list and look at it again tomorrow." },
  },
  3: {
    flow: { zh: "一段随手展开的对话可能带出有用的线索，顺着聊下去，并把关键细节写下来。", en: "A casual exchange may surface a useful lead. Follow the thread and write down the detail worth keeping." },
    steady: { zh: "消息与待办交错，适合先把要说的话整理成几条要点，再一次性沟通清楚。", en: "Messages and small tasks overlap. Sort what you want to say into a few points before sending it all at once." },
    reset: { zh: "信息过量容易让判断变钝，今天少开几个窗口，把一句话讲完整比同时回十条更有价值。", en: "Too much input dulls judgement. Closing a few tabs and finishing one thought is worth more than ten half-replies." },
  },
  4: {
    flow: { zh: "家里或住处的一件小事有了着落，归属感往往来自把熟悉的空间整理妥当。", en: "A small domestic matter finds its place. A sense of belonging often comes from setting your own space in order." },
    steady: { zh: "家庭与工作之间的边界今天值得重新确认，提前说清哪段时间属于彼此，能省下不少误会。", en: "The line between home and work deserves a fresh check. Naming which hours belong to whom prevents avoidable friction." },
    reset: { zh: "旧话题可能再次被提起，先听懂对方在意的到底是什么，再决定要不要当场给结论。", en: "An older topic may come back around. Listen for what actually matters to the other person before giving a verdict." },
  },
  5: {
    flow: { zh: "创作和玩乐的兴致都在上升，给一个纯粹的念头留出时间，不必立刻追问它有没有用。", en: "Creativity and play are both in the room. Give a pure idea some time without asking whether it is useful yet." },
    steady: { zh: "轻松的约会或一次共同的娱乐，可能比严肃谈话更容易让关系回温。", en: "A light date or shared fun may warm a connection more effectively than a serious talk." },
    reset: { zh: "别把休息也排成任务，今天允许自己什么都不产出，兴致自己会慢慢回来。", en: "Do not turn rest into another task. Let yourself produce nothing today and the mood will return on its own." },
  },
  6: {
    flow: { zh: "手头的事务容易一件件理顺，把流程里最卡的那一步先处理掉，其余会跟着松动。", en: "Day-to-day tasks line up more easily. Clear the single step that blocks the workflow and the rest tends to loosen." },
    steady: { zh: "规律比加码更有效，照着已经熟悉的节奏做完一轮，比临时更换方法更省心。", en: "Rhythm beats intensity. Completing one round in a familiar cadence is calmer than changing methods mid-way." },
    reset: { zh: "身体和日程都在提醒你放慢一点，删掉一项非必要的安排，比硬撑着全做完更明智。", en: "Your body and calendar are both asking for a slower pace. Dropping one optional item is wiser than forcing everything in." },
  },
  7: {
    flow: { zh: "一对一的关系里容易听到坦诚的回应，适合主动约一次面谈，把彼此的期待说清楚。", en: "One-to-one conversations invite frank replies. Initiate a real meeting and name what each side hopes for." },
    steady: { zh: "合作与关系都在等待一个明确的说法，与其猜对方的意思，不如把分工和边界写下来。", en: "Partnerships are waiting for clarity. Rather than guessing, put roles and boundaries into words." },
    reset: { zh: "如果某个约定一直让你勉强，今天更适合重新协商，而不是继续用沉默维持表面一致。", en: "If an arrangement has felt one-sided, renegotiate it rather than keeping the peace through silence." },
  },
  8: {
    flow: { zh: "共同资源、分成或一份信任上的托付可能迎来实质进展，把数字和约定落到纸面会更安心。", en: "Shared resources, splits or a gesture of trust may move forward. Putting numbers and terms on paper makes it easier to relax." },
    steady: { zh: "涉及共同账户、协议或私密话题时，先确认信息是否完整，再谈下一步。", en: "For shared accounts, agreements or private matters, check that the information is complete before discussing next steps." },
    reset: { zh: "一段悬而未决的共享事务适合先按下暂停，等信任和事实都更清楚时再推进。", en: "A pending shared matter can wait. Let both trust and facts become clearer before moving ahead." },
  },
  9: {
    flow: { zh: "一本书、一门课或一次远一点的交流，可能把原本卡住的思路一下子打开。", en: "A book, a course or a conversation further afield may open a thought that has felt stuck." },
    steady: { zh: "把想学的方向收窄到一个主题，深入一点，比同时收藏十个计划更有收获。", en: "Narrow your learning to one subject. Going deeper beats collecting ten plans at once." },
    reset: { zh: "对未来的想象今天容易飘得太远，先落回一个这周就能完成的小步骤。", en: "Plans for the future may drift far ahead today. Bring them back to one small step you can finish this week." },
  },
  10: {
    flow: { zh: "工作成果更容易被看见，适合把做成的一件事讲清楚，包括它解决了什么问题。", en: "Your work is easier to notice. Explain one thing you completed, including the problem it solved." },
    steady: { zh: "职业上的推进更依赖稳定的交付，守住一个承诺，比临时争取一个头衔更有分量。", en: "Progress at work rests on steady delivery. Keeping one promise carries more weight than chasing a new title." },
    reset: { zh: "外部评价今天不必全盘接收，先分清哪些是事实、哪些只是别人的预期。", en: "You do not need to absorb every outside opinion. Separate what is factual from what is simply someone else's expectation." },
  },
  11: {
    flow: { zh: "朋友或社群里可能传来一个有用的机会，主动回一句问候，往往比被动等待更容易接上。", en: "A useful opening may come through friends or a community. A warm reply often connects you faster than waiting." },
    steady: { zh: "关系不需要天天升温，挑一个真正想维持的联络认真回应，就够了。", en: "Connections do not need constant attention. One thoughtful reply to someone you value is enough." },
    reset: { zh: "热闹之外给自己留一点距离，并非所有邀约都值得赴约。", en: "Keep a little distance from the bustle. Not every invitation deserves a yes." },
  },
  12: {
    flow: { zh: "安静下来时，一个被忽略的念头反而清楚了，适合把直觉先记进备忘录，不必急着解释。", en: "In quiet, an overlooked idea becomes clear. Note it down before trying to analyse it." },
    steady: { zh: "幕后准备今天比台前表现更有价值，留一段独处时间整理下一阶段的优先级。", en: "Behind-the-scenes preparation matters more than visibility. Use some solitude to sort next week's priorities." },
    reset: { zh: "疲惫感是真实的信号，把今晚留给休息，明天再处理那些可以等待的事。", en: "Fatigue is a real signal. Give tonight to rest and leave what can wait until tomorrow." },
  },
};

const HOUSE_ACTIONS: Record<number, BilingualText> = {
  1: { zh: "写下这周最想为自己做的一件事。", en: "Write down one thing you want to do for yourself this week." },
  2: { zh: "核对一笔固定支出，给储蓄留一点余量。", en: "Check one recurring expense and leave a little room for savings." },
  3: { zh: "把想说的话整理成三条要点再发送。", en: "Turn what you want to say into three points before sending." },
  4: { zh: "收拾一个角落，或提前约好一段独处时间。", en: "Tidy one corner or book an uninterrupted hour at home." },
  5: { zh: "为纯粹好玩的事留半小时，不设目标。", en: "Reserve half an hour for something playful with no goal attached." },
  6: { zh: "划掉清单上的一件事，不必五件。", en: "Cross one item off the list, not five." },
  7: { zh: "主动约一次面谈，把期待说清楚。", en: "Propose a real conversation and name one clear expectation." },
  8: { zh: "把一项共同约定写成可以核对的文字。", en: "Put one shared agreement into words both sides can check." },
  9: { zh: "读十页一直想读的书，或报一个想学的主题。", en: "Read ten pages of a book you have been meaning to open, or pick one topic to study." },
  10: { zh: "用一句话讲清你最近做成的一件事。", en: "Summarise one thing you finished recently in a single sentence." },
  11: { zh: "给一位久未联络的朋友发一句具体的问候。", en: "Send one specific note to a friend you have not spoken to in a while." },
  12: { zh: "早十分钟休息，睡前把手机放远一点。", en: "Wind down ten minutes earlier and keep your phone farther from the bed." },
};

const SIGN_NAMES: Record<ZodiacSignId, BilingualText> = {
  aries: { zh: "白羊座", en: "Aries" },
  taurus: { zh: "金牛座", en: "Taurus" },
  gemini: { zh: "双子座", en: "Gemini" },
  cancer: { zh: "巨蟹座", en: "Cancer" },
  leo: { zh: "狮子座", en: "Leo" },
  virgo: { zh: "处女座", en: "Virgo" },
  libra: { zh: "天秤座", en: "Libra" },
  scorpio: { zh: "天蝎座", en: "Scorpio" },
  sagittarius: { zh: "射手座", en: "Sagittarius" },
  capricorn: { zh: "摩羯座", en: "Capricorn" },
  aquarius: { zh: "水瓶座", en: "Aquarius" },
  pisces: { zh: "双鱼座", en: "Pisces" },
};

function buildAnchor(sky: DailySky, sign: ZodiacSignId): BilingualText {
  const moonHouse = houseOf(sky, sign, "Moon");
  const moonSign = SIGN_NAMES[sky.moonSign];
  const closest = sky.aspects
    .filter((a) => Boolean(ASPECT_NAMES[a.type]))
    .slice()
    .sort((a, b) => a.orb - b.orb)[0];

  if (closest && closest.orb <= 6) {
    const a = PLANET_NAMES[closest.a] ?? { zh: closest.a, en: closest.a };
    const b = PLANET_NAMES[closest.b] ?? { zh: closest.b, en: closest.b };
    const asp = ASPECT_NAMES[closest.type];
    return {
      zh: `月亮在${moonSign.zh}，行经你太阳星座起算的第 ${moonHouse} 宫；${a.zh}与${b.zh}${asp.zh}（容许度 ${closest.orb.toFixed(1)}°）。`,
      en: `The Moon is in ${moonSign.en}, moving through house ${moonHouse} from your Sun sign; ${a.en} and ${b.en} form a ${asp.en} (orb ${closest.orb.toFixed(1)}°).`,
    };
  }

  return {
    zh: `月亮在${moonSign.zh}，行经你太阳星座起算的第 ${moonHouse} 宫；当日无 6° 内的紧密主要相位。`,
    en: `The Moon is in ${moonSign.en}, moving through house ${moonHouse} from your Sun sign; no major aspect falls within 6° today.`,
  };
}

export function computeTransitReading(sky: DailySky, forecast: SignForecast): TransitReading {
  const moonHouse = houseOf(sky, forecast.sign, "Moon");
  return {
    anchor: buildAnchor(sky, forecast.sign),
    event: HOUSE_EVENTS[moonHouse][forecast.theme],
    action: HOUSE_ACTIONS[moonHouse],
  };
}
