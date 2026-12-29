/**
 * Twenty-four invitation cards for the Daily Draw.
 *
 * Each card is a reflection prompt anchored to a real astronomical element of
 * the day (see `anchor`). Cards carry no prediction of luck, money or romance:
 * they are editorial writing paired with an observable sky fact. English and
 * Chinese are written independently; both lean colloquial and empathetic —
 * the voice of a peer who has been there, never a fortune-teller.
 */

export type DrawAnchor =
  | "moon"
  | "sun"
  | "mercury"
  | "venus"
  | "mars"
  | "jupiter"
  | "saturn"
  | "phase"
  | "aspect";

export type DrawTier = "still" | "flow" | "spark";

export interface BilingualText {
  en: string;
  zh: string;
}

export interface DrawCardCopy {
  id: string;
  glyph: string;
  tier: DrawTier;
  title: BilingualText;
  line: BilingualText;
  action: BilingualText;
  anchor: DrawAnchor;
}

export const TIER_NAMES: Record<DrawTier, BilingualText> = {
  still: { en: "Grounded", zh: "稳住" },
  flow: { en: "In flow", zh: "顺流" },
  spark: { en: "Main character", zh: "高光" },
};

export const ANCHOR_LABELS: Record<DrawAnchor, BilingualText> = {
  moon: { en: "Moon", zh: "月亮" },
  sun: { en: "Sun", zh: "太阳" },
  mercury: { en: "Mercury", zh: "水星" },
  venus: { en: "Venus", zh: "金星" },
  mars: { en: "Mars", zh: "火星" },
  jupiter: { en: "Jupiter", zh: "木星" },
  saturn: { en: "Saturn", zh: "土星" },
  phase: { en: "Lunar phase", zh: "月相" },
  aspect: { en: "Major aspect", zh: "主要相位" },
};

export const PHASE_NAMES: Record<string, BilingualText> = {
  new: { en: "New Moon", zh: "新月" },
  waxingCrescent: { en: "Waxing Crescent", zh: "娥眉月" },
  firstQuarter: { en: "First Quarter", zh: "上弦月" },
  waxingGibbous: { en: "Waxing Gibbous", zh: "盈凸月" },
  full: { en: "Full Moon", zh: "满月" },
  waningGibbous: { en: "Waning Gibbous", zh: "亏凸月" },
  lastQuarter: { en: "Last Quarter", zh: "下弦月" },
  waningCrescent: { en: "Waning Crescent", zh: "残月" },
};

export const DRAW_CARDS: DrawCardCopy[] = [
  {
    id: "tide",
    glyph: "☽",
    tier: "still",
    title: { en: "Second thought first", zh: "别急着回答" },
    line: {
      en: "The first answer that pops into your head is usually the one someone else installed. The honest one shows up a beat later — give it a chance to speak.",
      zh: "脑子里弹出的第一个答案，多半是别人早就塞给你的。真心话通常慢半拍才到——别抢它的话。",
    },
    action: {
      en: "Before deciding anything, wait ten seconds for your second thought.",
      zh: "做任何决定前，先等 10 秒，听听第二反应。",
    },
    anchor: "moon",
  },
  {
    id: "show",
    glyph: "☉",
    tier: "spark",
    title: { en: "Quiet flex", zh: "低调炫耀一下" },
    line: {
      en: "That thing you quietly finished ages ago has earned its moment. No long caption needed — just put it where people can see.",
      zh: "你默默做完很久的那件事，早就够格发出来了。不用配小作文，摆出来就行。",
    },
    action: {
      en: "Send the part you're proudest of to one person who'll hype you up.",
      zh: "把最得意的那部分，发给一个会说「牛」的人。",
    },
    anchor: "sun",
  },
  {
    id: "light",
    glyph: "◐",
    tier: "flow",
    title: { en: "Budget the light", zh: "别硬撑" },
    line: {
      en: "Make the plan fit the light you actually have today, not the light you wish you had. A list cut down to honest size is a win, not a surrender.",
      zh: "今天的电量就这么多，别拿 100% 的计划表骗自己。清单砍到不心虚为止——那叫清醒，不叫认输。",
    },
    action: {
      en: "Trim today's list to what fits in one unhurried hour.",
      zh: "把今天的 to-do 砍到从容一小时能做完的量。",
    },
    anchor: "phase",
  },
  {
    id: "clear",
    glyph: "☿",
    tier: "flow",
    title: { en: "Say it plain", zh: "说人话" },
    line: {
      en: "Any knot loosens the moment you can say it in plain words. The sentence you keep editing is usually the true one.",
      zh: "纠结的事一旦能用大白话说出口，难度直接砍半。你反复修改的那句，往往才是最真的那句。",
    },
    action: {
      en: "Strip the hedging off that drafted message and hit send.",
      zh: "把草稿箱那条消息删掉修饰词，直接发出去。",
    },
    anchor: "mercury",
  },
  {
    id: "warmth",
    glyph: "♀",
    tier: "flow",
    title: { en: "Kind words pay", zh: "嘴甜不亏" },
    line: {
      en: "A specific compliment is the cheapest key on the ring today. Giving a little emotional value isn't cheesy — it's smart, and it comes back.",
      zh: "具体地夸一句，是今天成本最低的通行证。给人提供情绪价值不丢人，很划算，还会回流。",
    },
    action: {
      en: "Compliment one person, down to the details.",
      zh: "具体地夸一个人，夸到细节为止。",
    },
    anchor: "venus",
  },
  {
    id: "start",
    glyph: "♂",
    tier: "spark",
    title: { en: "Ten-minute deal", zh: "先干 10 分钟" },
    line: {
      en: "What you're avoiding isn't the task — it's the mood around it. Trick yourself into ten minutes; stopping is the hard part after that.",
      zh: "你拖着的那件事，拖的不是时间，是情绪。骗自己「就做 10 分钟」，之后多半停不下来。",
    },
    action: {
      en: "Set a ten-minute timer for the thing you keep dodging. Now.",
      zh: "给躲了很久的那件事设个 10 分钟闹钟——现在。",
    },
    anchor: "mars",
  },
  {
    id: "frame",
    glyph: "♃",
    tier: "flow",
    title: { en: "Zoom out", zh: "开个上帝视角" },
    line: {
      en: "It's not the problem trapping you — it's the 800-episode drama you wrote around it. From a distance it's probably a short film.",
      zh: "困住你的不是那件事本身，是你围着它编了 800 集的连续剧。拉远看，可能就 3 集。",
    },
    action: {
      en: "Give yourself the advice you'd give a friend — out loud.",
      zh: "用劝朋友的口气，把那句话劝给自己。",
    },
    anchor: "jupiter",
  },
  {
    id: "boundary",
    glyph: "♄",
    tier: "still",
    title: { en: "No is a sentence", zh: "理直气壮说不" },
    line: {
      en: "'I can't make it' is a complete sentence — it doesn't need a 200-word apology attached. Saying no early is a favor to both sides.",
      zh: "「不方便」三个字就是完整句子，不需要附赠 200 字解释。早点说不，是替两个人省时间。",
    },
    action: {
      en: "Decline one thing this week without writing an essay.",
      zh: "拒绝一件这周不想接的事，不发小作文。",
    },
    anchor: "saturn",
  },
  {
    id: "rhythm",
    glyph: "✧",
    tier: "spark",
    title: { en: "Both can win", zh: "拧着来也行" },
    line: {
      en: "The two voices in your head don't need a winner today. Give each its own slot and let them take turns — peace beats a verdict.",
      zh: "今天心里两个小人在打架，不用判谁赢。各排一个时段轮流上场，和平比判决有用。",
    },
    action: {
      en: "Book two separate 30-minute slots for the two pulls.",
      zh: "给两个冲突的念头，各留 30 分钟专属时段。",
    },
    anchor: "aspect",
  },
  {
    id: "centre",
    glyph: "◌",
    tier: "still",
    title: { en: "Keep your tempo", zh: "别被带节奏" },
    line: {
      en: "Someone else's 'urgent' is not your 'important'. Days spent matching other people's pace exhaust only one person: you.",
      zh: "别人的「紧急」不等于你的「重要」。被带节奏的一天，累的只有你自己。",
    },
    action: {
      en: "Mute one nonessential chat before opening anything new.",
      zh: "先静音一个不重要的群，再开新的事。",
    },
    anchor: "moon",
  },
  {
    id: "blank",
    glyph: "○",
    tier: "still",
    title: { en: "Licensed to zone out", zh: "合法发呆" },
    line: {
      en: "An hour of doing nothing isn't wasted time — it's buffer for your brain. Some answers only surface when you stop poking them.",
      zh: "什么都不干的一小时不是浪费，是给大脑留的缓冲区。有些答案，只有你不催它的时候才肯浮上来。",
    },
    action: {
      en: "Keep one hour unbooked and unscrolled.",
      zh: "空出一小时：不排日程，也不刷手机。",
    },
    anchor: "sun",
  },
  {
    id: "simmer",
    glyph: "♡",
    tier: "still",
    title: { en: "Stop lifting the lid", zh: "别天天掀盖" },
    line: {
      en: "Checking every hour doesn't speed anything up — it's the dumplings-and-lid problem. The heat does the work; patience collects it.",
      zh: "在意的事越频繁查看越焦虑——跟煮饺子老揭盖一个道理。火候自己会到，你别老掀盖。",
    },
    action: {
      en: "Park the worry in your notes app and don't check it today.",
      zh: "把惦记的事记进备忘录，今天不查。",
    },
    anchor: "venus",
  },
  {
    id: "coin",
    glyph: "◈",
    tier: "still",
    title: { en: "Anxiety fears numbers", zh: "怕穷先记账" },
    line: {
      en: "The fear of not having enough usually costs more energy than the actual gap. Write the real number down and watch the fear shrink — anxiety can't survive specifics.",
      zh: "怕没钱的感受，常常比实际缺口更磨人。把真实数字写下来，怕就会缩小一圈——焦虑最怕具体。",
    },
    action: {
      en: "Two lines in your notes: spent this month, left this month.",
      zh: "备忘录写两行：本月已花、本月还剩。",
    },
    anchor: "saturn",
  },
  {
    id: "quiet",
    glyph: "☾",
    tier: "still",
    title: { en: "Battery at 1%", zh: "社交电量 1%" },
    line: {
      en: "Not wanting to talk isn't coldness — it's a low battery. Recharging in silence beats performing cheerfulness on empty.",
      zh: "不想说话不是冷漠，是电量低。低电量的日子，安静充电就好，别硬营业。",
    },
    action: {
      en: "Skip one optional plan tonight and give the evening back to yourself.",
      zh: "推掉一个可去可不去的局，把今晚还给自己。",
    },
    anchor: "moon",
  },
  {
    id: "reach",
    glyph: "✉",
    tier: "flow",
    title: { en: "That person again", zh: "想到谁就发" },
    line: {
      en: "The person who keeps floating up today isn't random — you kept a seat for them. Connections don't fear long silences, only messages never sent.",
      zh: "今天反复想起的那个人，不是巧合，是你心里还给他留着位置。关系不怕久不聊，怕的是一直不发。",
    },
    action: {
      en: "Send them one message that needs no reply.",
      zh: "给那个人发一条不需要回复的消息。",
    },
    anchor: "venus",
  },
  {
    id: "sweep",
    glyph: "⌂",
    tier: "flow",
    title: { en: "Five-minute reset", zh: "5 分钟清内存" },
    line: {
      en: "A messy desk and 99 unread badges are quietly eating your attention. Clear for five minutes and feel your brain free up RAM.",
      zh: "乱糟糟的桌面和满屏红点，都在偷偷吃你的注意力。收拾 5 分钟，脑子跟着清出内存。",
    },
    action: {
      en: "Delete three useless things from your desk or home screen.",
      zh: "删掉桌面或手机首屏上三样没用的东西。",
    },
    anchor: "mars",
  },
  {
    id: "window",
    glyph: "⊙",
    tier: "spark",
    title: { en: "Just ask", zh: "开口问不丢人" },
    line: {
      en: "Opportunity rarely knocks, but the door is usually unlatched. Asking risks one rejection; not asking rejects you every single day.",
      zh: "机会不会自己敲门，但门其实虚掩着。问了，最坏是被拒绝一次；不问，是每天拒绝自己一次。",
    },
    action: {
      en: "Message one person you admire with one honest question.",
      zh: "给一个你佩服的人，发一条真诚的请教。",
    },
    anchor: "jupiter",
  },
  {
    id: "orbit",
    glyph: "☿",
    tier: "flow",
    title: { en: "Eat the saved-for-later", zh: "吃掉收藏夹" },
    line: {
      en: "'Saved' is not 'learned' — the most modern of illusions. Confidence accrues one episode at a time; clear one today.",
      zh: "收藏 ≠ 学会，这是当代最大的错觉。底气是一集一集攒出来的，今天先吃掉一条。",
    },
    action: {
      en: "Watch 15 minutes of that saved tutorial and follow along once.",
      zh: "打开收藏的教程看 15 分钟，跟着动手做一遍。",
    },
    anchor: "mercury",
  },
  {
    id: "harvest",
    glyph: "☉",
    tier: "spark",
    title: { en: "Close the tab", zh: "给自己结个账" },
    line: {
      en: "Finished-but-never-shared work quietly expires. Shipping isn't a ceremony — it's how you make room for the next start.",
      zh: "做了却一直没交付的事，等于只做给自己看。收尾不是仪式感，是给下一个开始腾地方。",
    },
    action: {
      en: "Publish one thing that's been done but never sent.",
      zh: "把一件做完但一直没发的事，今天就发出去。",
    },
    anchor: "sun",
  },
  {
    id: "anchor",
    glyph: "⚓",
    tier: "still",
    title: { en: "Anchor before sail", zh: "先停再选" },
    line: {
      en: "When too many ideas fight for the wheel, an anchor beats a sail. Name the one thing worth protecting; the rest are side quests.",
      zh: "想法多到打架的时候，锚比帆有用。先确认最想守住的那一件——其他都是支线任务。",
    },
    action: {
      en: "Write down the one thing you're protecting this month, where you can see it.",
      zh: "写下这个月最想守住的一件事，贴在看得见的地方。",
    },
    anchor: "phase",
  },
  {
    id: "kite",
    glyph: "♂",
    tier: "flow",
    title: { en: "Loosen the string", zh: "出去走走" },
    line: {
      en: "Staying taut isn't diligence — it's leakage. Twenty minutes of moving your body usually unties the knot your brain couldn't.",
      zh: "一直紧绷不是勤奋，是漏电。身体动 20 分钟，脑子里的死结常常自己就松了。",
    },
    action: {
      en: "Walk or move for 20 minutes, headphones optional.",
      zh: "出门快走或运动 20 分钟，耳机可戴可不戴。",
    },
    anchor: "mars",
  },
  {
    id: "ember",
    glyph: "♡",
    tier: "still",
    title: { en: "Low-heat loyalty", zh: "小火慢炖的友谊" },
    line: {
      en: "Good bonds don't need fireworks — the like-and-scroll kind can slow-cook into something real. Warm, steady, still there: that's devotion.",
      zh: "好的关系不需要天天轰烈，点赞之交也能慢炖成真朋友。温着、稳着、一直在，就是深情。",
    },
    action: {
      en: "Leave one genuine comment for a friend you haven't talked to in a while.",
      zh: "给很久没聊的朋友，认真留一句评论。",
    },
    anchor: "venus",
  },
  {
    id: "teach",
    glyph: "☿",
    tier: "flow",
    title: { en: "Feynman it", zh: "费曼一下" },
    line: {
      en: "Understanding is proven by explaining it to a layperson. The sentence where you stall marks exactly what to relearn — a free audit.",
      zh: "真懂的标志是能讲给外行听。你卡壳的那一句，就是还没懂的地方——这是免费的自查。",
    },
    action: {
      en: "Explain what you learned recently to someone, in three sentences.",
      zh: "把最近学到的东西，用三句话讲给一个人听。",
    },
    anchor: "mercury",
  },
  {
    id: "sails",
    glyph: "♃",
    tier: "spark",
    title: { en: "Don't waste the wind", zh: "顺风别客气" },
    line: {
      en: "Some days the current already runs your way. Waiting turns a tailwind into a headwind — start the thing at 1% today.",
      zh: "有些日子，水流本来就朝着你。别用「再等等」把顺风等成逆风——想做的事，今天先做 1%。",
    },
    action: {
      en: "Start the plan you keep postponing; move it 1% forward today.",
      zh: "启动那个你一直想等状态的计划，今天先推进 1%。",
    },
    anchor: "jupiter",
  },
];
