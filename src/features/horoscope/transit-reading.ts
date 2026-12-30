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
    flow: { zh: "今天别人更容易记住你说的话。那个想法你不是没想过，是没说过——趁今天说出口。", en: "People remember what you say today. It's not that you never thought of it — you just never said it. Say it today, while it's your turn." },
    steady: { zh: "今天不用抢话筒。把日程里属于别人的部分挑出来还回去，剩下的才是你的一天。", en: "No need to grab the mic today. Return the parts of your schedule that belong to other people — what's left is your day." },
    reset: { zh: "今天的节奏被别人带着走很正常，先别自责。找一个不被打扰的十分钟，把方向盘拿回来一点。", en: "Getting carried by other people's rhythm today happens — no self-blame. Take ten undisturbed minutes and pull the steering wheel back a little." },
  },
  2: {
    flow: { zh: "今天谈钱不伤感情，伤感情的是一直不谈。那笔该要回来的钱，今天开口正合适。", en: "Talking money today won't ruin the mood — never talking about it will. Ask for what you're owed; today it lands well." },
    steady: { zh: "今天适合把「每月固定流出去的钱」列一遍。看清它们，比省下一杯咖啡有用。", en: "List what leaves your account every month. Seeing it clearly helps more than skipping one coffee." },
    reset: { zh: "今天购物车里那件东西，是你要的，还是算法要你想要的？放一天再看，还想要才算数。", en: "Is that thing in your cart what you want, or what the algorithm wants you to want? Leave it a day; if it survives, it's real." },
  },
  3: {
    flow: { zh: "今天说出来的话容易被接住。那句你排练过的，挑个人少的时候讲，效果比想象中好。", en: "Words land well today. Say the one you've been rehearsing — pick a quiet moment and it'll go better than you fear." },
    steady: { zh: "今天群里的消息别逐条回。攒到下午，一次说清三件事，省下的是你自己的注意力。", en: "Don't reply to the group chat message by message. Batch three things into one clear pass this afternoon and keep your attention." },
    reset: { zh: "今天被消息轰炸到走神很正常。把两个最吵的群静音两小时，天塌不了，脑子先回来。", en: "Being pinged into pieces today is normal, not a failure. Mute the two loudest chats for two hours — the world won't end, and your head comes back." },
  },
  4: {
    flow: { zh: "今天适合处理家里那件「早就该弄」的小事。修好的那一刻，整个人都会松一口气。", en: "Handle that small home thing you've been meaning to fix. The moment it's done, something in you exhales." },
    steady: { zh: "今天家里人的某句话，可能在说别的意思。多问一句「你还好吗」，比急着给答案有用。", en: "Something a family member said today might mean something else. Ask 'are you okay?' before offering a fix." },
    reset: { zh: "今天想回家躺着不丢人。把灯调暗一点，跟这个世界请个两小时的假。", en: "Wanting to go home and lie down isn't shameful today. Dim the lights and take a two-hour leave from the world." },
  },
  5: {
    flow: { zh: "今天有个「没用」的念头会很迷人。别问它能不能变现，先让它在你手里活两个小时。", en: "A gloriously useless idea will charm you today. Don't ask if it monetizes — keep it alive for two hours first." },
    steady: { zh: "今天约人比聊事有用。一顿不用谈正事的饭，比三次「改天约」更能把关系养回来。", en: "Inviting someone beats talking about things today. One meal with no agenda repairs more than three 'let's hang out soon's." },
    reset: { zh: "今天把「休息」两个字写进待办，划掉的时候才算真歇过。不许偷偷加产出。", en: "Write 'rest' into today's to-do list. It only counts if you cross it off. No sneaking in outputs." },
  },
  6: {
    flow: { zh: "今天做事顺手，适合啃那件一直嫌麻烦的流程问题。今天理顺一步，后面天天省力。", en: "Things click today — spend it on the fiddly process problem. One step untangled now saves effort every day after." },
    steady: { zh: "今天身体比脑子先喊累就停。任务不会因为你多撑一小时变得更好，疲劳只会加码。", en: "When your body calls it before your brain, stop. The task won't improve with one more hour of you — only the fatigue will grow." },
    reset: { zh: "今天的疲惫不是意志力问题，是电量问题。从清单里删一件事，今晚早睡半小时。", en: "Today's tiredness isn't a willpower issue — it's a battery issue. Delete one item and sleep half an hour earlier." },
  },
  7: {
    flow: { zh: "今天那位你想找的人，可能也在等你先开口。一条消息就够，别配长篇。", en: "The person you've been thinking of may be waiting for you to go first. One message is enough — no essay attached." },
    steady: { zh: "今天合作里那笔「谁做更多」的账，算不清的。把分工写成白纸黑字，关系反而轻松。", en: "The 'who does more' ledger never balances. Write the split down, plainly, and the relationship gets lighter." },
    reset: { zh: "今天那段让你心里发紧的约定，值得重新谈。你不是难搞，你只是不想再假装没事。", en: "The arrangement that tightens your chest deserves a renegotiation today. You're not difficult — you're done pretending it's fine." },
  },
  8: {
    flow: { zh: "今天适合把「一半一半」的那些事摊开：共同的钱、共同的约定，说清楚比猜着舒服。", en: "Spread out the fifty-fifty things today: shared money, shared promises. Clear words beat quiet guessing." },
    steady: { zh: "今天有件事你想问又不敢问。先写下你最坏能接受什么答案，再决定问不问。", en: "There's something you want to ask but won't. Write down the worst answer you could accept, then decide." },
    reset: { zh: "今天别急着对别人的半截话下判断。有些话只说一半，是还没到说完整的时候。", en: "Don't judge anyone's half-told story today. Some words are incomplete because the moment isn't right yet." },
  },
  9: {
    flow: { zh: "今天刷到的东西里，可能有一条真的值得点进去。点进去，读完，别只收藏。", en: "One thing on your feed today is actually worth opening. Open it, read it, don't just save it." },
    steady: { zh: "今天把「想学的东西」从十个砍到一个。砍掉九个的那一刻，你才真的开始学。", en: "Cut 'things I want to learn' from ten to one today. The moment you cut nine, you actually start." },
    reset: { zh: "今天对未来焦虑的话，把「以后」换算成「这周」。远的事想不清，是因为手里没有近的事。", en: "If the future feels heavy today, trade 'someday' for 'this week'. Far things stay blurry while nothing near is in hand." },
  },
  10: {
    flow: { zh: "今天做的那件事，值得让该看见的人看见。不是炫耀，是汇报——两者差别很大。", en: "The thing you finish today deserves to be seen by the right person. That's not bragging; that's reporting. Big difference." },
    steady: { zh: "今天职场上先守住一句已经答应的话。口碑是这么攒的，一次一件。", en: "At work today, keep one promise you already made. Reputation is built like this — one kept word at a time." },
    reset: { zh: "今天如果被批评了，先别急着反驳或内耗。把批评里的「事实」和「口味」分开，只带走事实。", en: "If criticism lands today, don't argue or spiral. Separate the facts from the taste — take only the facts with you." },
  },
  11: {
    flow: { zh: "今天群里那条你没回的消息，回一句吧。话题是断在你手里的，别让它凉在那。", en: "That message you left on read in the group chat? Reply today — the thread stopped on your side; don't let it freeze there." },
    steady: { zh: "今天不缺社交，缺的是一段真的对话。挑一个人，聊点不发给第三个人看的内容。", en: "You don't lack socializing today — you lack one real conversation. Pick a person and talk about something that won't be screenshotted." },
    reset: { zh: "今天想退的那个群，退了也没人注意。你比自己以为的更自由。", en: "That group chat you want to leave? Nobody will notice when you do. You're freer than you think." },
  },
  12: {
    flow: { zh: "今天独处时冒出来的那个念头，值得记在备忘录里。它可能是最近最重要的信号。", en: "The thought that surfaces when you're alone today belongs in your notes. It may be the most honest signal you've had all week." },
    steady: { zh: "今天不用对谁都在线。躲开一两个场合不算不合群，算保养。", en: "You don't have to be available to everyone today. Skipping an event or two isn't antisocial — it's maintenance." },
    reset: { zh: "今晚大脑后台跑了太多程序。睡前把没做完的事写在纸上，让纸替你记，你负责睡。", en: "Too many tabs open in your head tonight. Write the unfinished things on paper — let paper remember, you sleep." },
  },
};

const HOUSE_ACTIONS: Record<number, BilingualText> = {
  1: { zh: "做一个只跟自己有关的小决定，并记下日期。", en: "Make one small decision that's only about you, and note the date." },
  2: { zh: "看一眼这个月的固定支出，只看，不焦虑。", en: "Look at one recurring expense today. Just look, no spiralling." },
  3: { zh: "把最想说的那句话压缩到三行以内，发出去。", en: "Cut the thing you most want to say to three lines and send it." },
  4: { zh: "收拾床头或书桌的一小块，十分钟即可。", en: "Clear one small spot near your bed or desk. Ten minutes is enough." },
  5: { zh: "给那个「没什么用但你喜欢」的念头二十分钟。", en: "Give a useless idea you love twenty minutes." },
  6: { zh: "把今天最难的那件事拆出第一步，只做第一步。", en: "Break your hardest task into step one — and only do step one." },
  7: { zh: "找那个人当面说，或至少语音，别再打字了。", en: "Say it face to face or on a call — stop typing it." },
  8: { zh: "把一项口头约定补成文字，发出去。", en: "Turn one verbal agreement into written words and send it." },
  9: { zh: "读十页你收藏了很久的那本书。", en: "Read ten pages of the book you saved ages ago." },
  10: { zh: "把最近做成的一件事用一句话讲给能拍板的人。", en: "Tell one person who can act on it about something you finished, in a single sentence." },
  11: { zh: "把「想起 ta」的那个瞬间兑现：发一条消息。", en: "Cash in that 'I thought of them' moment: send one message." },
  12: { zh: "今晚十点后，把手机放到够不着的地方。", en: "After 10pm tonight, put your phone out of arm's reach." },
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
