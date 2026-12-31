import type { Locale, ZodiacSignId } from "@/types";

/**
 * One question on each sign card, answered in the first line of its detail page.
 * Chinese and English are written separately from everyday scenes — never translated
 * from one another. Entertainment and self-reflection, never a psychological diagnosis.
 */

export interface ZodiacQuestion {
  listQuestion: string;
  firstLine: string;
  aiQuestion: string;
}

export const ZODIAC_QUESTIONS: Record<ZodiacSignId, Record<Locale, ZodiacQuestion>> = {
  aries: {
    zh: {
      listQuestion: "举手说「我来」以后，最怕听到哪句话？",
      firstLine: "「好，那我们先约个会，讨论一下怎么开始。」",
      aiQuestion: "我是白羊座。每次主动揽下事情，最怕被拉进一场「先讨论怎么开始」的会——从我的星盘看，我为什么这么受不了起步前的铺垫？",
    },
    en: {
      listQuestion: "You volunteered in the first five seconds. What's the sentence that kills the mood?",
      firstLine: "\"Perfect. Let's set up a quick sync to align on next steps.\"",
      aiQuestion: "I'm an Aries. I jump in first and lose patience the moment someone wants a meeting before we begin — what in my chart explains that?",
    },
  },
  taurus: {
    zh: {
      listQuestion: "愿意把最后一口分给你，算什么交情？",
      firstLine: "有些喜欢很安静。嘴上问你要不要，筷子已经把最好那块夹过去了。",
      aiQuestion: "我是金牛座。我不太会说亲热话，但会把最好的那块留给别人——我的星盘里，这种安静的在意是从哪儿来的？",
    },
    en: {
      listQuestion: "How do you know someone's really close to you when they never say much?",
      firstLine: "They ask if you want the last bite, and the fork is already halfway to your plate.",
      aiQuestion: "I'm a Taurus. I show care by doing things quietly rather than saying them out loud — what does my chart say about that?",
    },
  },
  gemini: {
    zh: {
      listQuestion: "群里能接十个梗，怎么私聊只发了个表情？",
      firstLine: "越在意你怎么接，越容易把那句「想见你」改成一只探头的猫。",
      aiQuestion: "我是双子座。群里我什么都能聊，一到私聊反而只敢发个表情——从我的星盘看，为什么越在意越词穷？",
    },
    en: {
      listQuestion: "Why is group chat you hilarious, but DMs you a single thumbs-up?",
      firstLine: "The more you care about how it lands, the more 'I miss you' turns into a random cat meme.",
      aiQuestion: "I'm a Gemini. I'm quick and funny in a group, but freeze up in one-on-one messages — what in my chart makes me hide behind jokes?",
    },
  },
  cancer: {
    zh: {
      listQuestion: "你说「我到家了」，谁才真的松了口气？",
      firstLine: "可能是那个十分钟前说「我先睡了」，却一直没关声音的人。",
      aiQuestion: "我是巨蟹座。报平安这件事，我其实只等着某一个人的回应——我的星盘里，这种对「被惦记」的敏感是怎么来的？",
    },
    en: {
      listQuestion: "When you text 'home safe,' whose phone are you secretly waiting to buzz?",
      firstLine: "Probably the one who said 'going to bed' ten minutes ago and left their notifications on.",
      aiQuestion: "I'm a Cancer. I don't really need a big reply, just one person to quietly make sure I got home — what does my chart say about that need?",
    },
  },
  leo: {
    zh: {
      listQuestion: "哪一句夸奖，比全场鼓掌还管用？",
      firstLine: "「我看见你上台前，偷偷把那段又练了三遍。」",
      aiQuestion: "我是狮子座。比起被夸「厉害」，我更在意有没有人看见我私下下的功夫——从我的星盘看，这是怎么回事？",
    },
    en: {
      listQuestion: "What kind of compliment actually stays with you, long after the applause?",
      firstLine: "\"I saw you run that part three more times before you went on.\"",
      aiQuestion: "I'm a Leo. Applause is nice, but what really gets me is someone noticing the work I did when nobody was watching — what in my chart speaks to that?",
    },
  },
  virgo: {
    zh: {
      listQuestion: "发来一份旅行攻略，哪行字最像情书？",
      firstLine: "「第二天不用早起，你上次说过想睡到自然醒。」",
      aiQuestion: "我是处女座。我表达在乎的方式常常是替人把细节安排好——我的星盘里，这种「用周到说喜欢」的倾向从哪儿来？",
    },
    en: {
      listQuestion: "Someone sends you a 14-tab itinerary. Which line makes it feel like a love letter?",
      firstLine: "\"No early start on day two — you mentioned you wanted to sleep in.\"",
      aiQuestion: "I'm a Virgo. I tend to care for people by getting the details right instead of making a speech — what in my chart explains that?",
    },
  },
  libra: {
    zh: {
      listQuestion: "选餐厅犹豫十分钟，到底在想什么？",
      firstLine: "一个怕辣，一个怕远。等照顾完大家，才想起自己想吃面。",
      aiQuestion: "我是天秤座。点个外卖都能把每个人的口味过一遍，最后才想起自己想吃什么——从我的星盘看，我为什么总把「大家都舒服」排在前面？",
    },
    en: {
      listQuestion: "Ten minutes on the restaurant picker. What are you actually weighing?",
      firstLine: "One person can't handle spice, one can't handle the drive. By the time everyone's happy, you're the one who quietly wanted noodles.",
      aiQuestion: "I'm a Libra. I can weigh everyone's preferences in seconds and still end up unsure what I want — what does my chart say about that?",
    },
  },
  scorpio: {
    zh: {
      listQuestion: "什么小事能让你多信任一个人？",
      firstLine: "上次只说给对方听的那件事，后来真的只有两个人知道。",
      aiQuestion: "我是天蝎座。我信任一个人的门槛不在他说了什么，而在他没替我往外说什么——我的星盘里，这种分寸感是怎么形成的？",
    },
    en: {
      listQuestion: "What's the small moment that makes you let someone a little further in?",
      firstLine: "You told them one thing in confidence, and it stayed between the two of you. That's the whole test.",
      aiQuestion: "I'm a Scorpio. I don't trust easily, and loyalty matters more to me than charm — what in my chart speaks to how I let people in?",
    },
  },
  sagittarius: {
    zh: {
      listQuestion: "临时起意的旅行，最想带上谁？",
      firstLine: "那个听完「要不要去看海」，先问「几点出发」的人。",
      aiQuestion: "我是射手座。一有临时起意的计划，我最想带上那种不问太多、先问几点出发的人——从我的星盘看，我为什么这么怕被拖住？",
    },
    en: {
      listQuestion: "A last-minute road trip pops up. Who's the first person you want in the passenger seat?",
      firstLine: "The one who hears 'want to drive to the coast?' and asks 'what time do we leave?'",
      aiQuestion: "I'm a Sagittarius. I come alive when plans are spontaneous and hate being pinned down — what in my chart explains that restlessness?",
    },
  },
  capricorn: {
    zh: {
      listQuestion: "哪种「有空」其实提前准备了好几天？",
      firstLine: "你问周六忙不忙，对方说「刚好有空」。周五的活，周三就赶完了。",
      aiQuestion: "我是摩羯座。我很少临时说「好啊」，答应之前往往早把事情排好了——从我的星盘看，这种提前兜底的习惯从哪儿来？",
    },
    en: {
      listQuestion: "What's the biggest tell that someone cleared their schedule just for you?",
      firstLine: "You ask if Saturday works. They say 'free then.' Their Wednesday was quietly rearranged to make it true.",
      aiQuestion: "I'm a Capricorn. I'm careful with promises and usually make room well before I say yes — what does my chart say about how I show up for people?",
    },
  },
  aquarius: {
    zh: {
      listQuestion: "半夜发来一段章鱼视频，是什么意思？",
      firstLine: "也许是「这件事全世界大概只有你会觉得好笑」。",
      aiQuestion: "我是水瓶座。我表达亲近的方式常常很绕，比如半夜发个谁也看不懂的视频——我的星盘里，这种独特的联络方式是怎么回事？",
    },
    en: {
      listQuestion: "Someone sends you a bizarre video at 1 a.m. with no context. What does it mean?",
      firstLine: "Probably 'I thought of you, and you're the only person on earth who'd find this as funny as I do.'",
      aiQuestion: "I'm an Aquarius. I show affection in odd, indirect ways that don't look like everyone else's — what in my chart makes me connect like that?",
    },
  },
  pisces: {
    zh: {
      listQuestion: "一首歌听了十几遍，舍不得跳过哪一秒？",
      firstLine: "可能是前奏刚响，你就想起某个人坐在身边的那一秒。",
      aiQuestion: "我是双鱼座。一首歌、一句歌词，常把我拽回某个很具体的瞬间——从我的星盘看，我为什么对这种细小的情绪记得这么牢？",
    },
    en: {
      listQuestion: "You've replayed one song twelve times. Which second can you not skip?",
      firstLine: "The tiny beat before the first lyric, when you suddenly remember who was sitting next to you.",
      aiQuestion: "I'm a Pisces. A song or a smell can pull me right back into a moment I thought I'd forgotten — what in my chart makes memory feel so vivid?",
    },
  },
};

export const ZODIAC_QUESTION_UI: Record<
  Locale,
  {
    listEyebrow: string;
    listAction: string;
    detailEyebrow: string;
    detailHint: string;
    aiAction: string;
    copyShare: string;
    shareCopied: string;
    shareLine: string;
    backToZodiac: string;
    dailyLink: string;
    chartLink: string;
  }
> = {
  zh: {
    listEyebrow: "先留个问题",
    listAction: "点开看答案 →",
    detailEyebrow: "你刚点开的那个问题",
    detailHint: "不是性格测试，只是从一个具体瞬间看进去。",
    aiAction: "带着这个疑问去问 AI 占星师 →",
    copyShare: "复制这句发给朋友",
    shareCopied: "已复制，发出去让对方猜猜",
    shareLine: "我读完已经有答案了。你猜，这十二句里哪句最像你？",
    backToZodiac: "再看一个我熟悉的人",
    dailyLink: "看看今天轮到我做什么",
    chartLink: "看看我的月亮星座",
  },
  en: {
    listEyebrow: "One question first",
    listAction: "See the answer →",
    detailEyebrow: "The question you just tapped",
    detailHint: "Not a personality test — just one small moment to look through.",
    aiAction: "Take this question to the AI astrologer →",
    copyShare: "Copy this to send a friend",
    shareCopied: "Copied — send it and let them guess",
    shareLine: "I already have my answer. Which of these twelve sounds most like you?",
    backToZodiac: "Check someone else you know",
    dailyLink: "See what today has in store",
    chartLink: "Find my Moon sign",
  },
};
