/**
 * Twelve invitation cards for the Daily Draw.
 *
 * Each card is a reflection prompt anchored to a real astronomical element of
 * the day (see `anchor`). Cards carry no prediction of luck, money or romance:
 * they are editorial writing paired with an observable sky fact. English and
 * Chinese are written independently.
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
  still: { en: "Still water", zh: "静水" },
  flow: { en: "Flowing light", zh: "流光" },
  spark: { en: "Bright spark", zh: "星耀" },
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
    title: { en: "Listen to the tide", zh: "听潮" },
    line: {
      en: "Not every question needs an answer today. Let the quieter impression have a say before you decide.",
      zh: "今天不是每个问题都要立刻有答案。做决定之前，先让那个更轻的直觉说句话。",
    },
    action: { en: "Write down one feeling without editing it.", zh: "原样写下一句感受，不修改它。" },
    anchor: "moon",
  },
  {
    id: "show",
    glyph: "☉",
    tier: "spark",
    title: { en: "Let it be seen", zh: "显影" },
    line: {
      en: "Something you have been quietly finishing deserves an audience. You do not need to oversell it.",
      zh: "有件你默默收尾的事值得被看见。不必用力推销，把它摆出来就好。",
    },
    action: { en: "Show one person the part you are proud of.", zh: "把最让你满意的那一部分给一个人看。" },
    anchor: "sun",
  },
  {
    id: "light",
    glyph: "◐",
    tier: "flow",
    title: { en: "Work with the light", zh: "明暗" },
    line: {
      en: "The moon is somewhere between full and new. Match the size of your plan to the light actually available.",
      zh: "月亮正走在圆与缺之间。把计划的尺度，调到此刻真正有的光里。",
    },
    action: { en: "Trim today's list to what fits in one unhurried hour.", zh: "把今天的清单删到从容的一小时能做完。" },
    anchor: "phase",
  },
  {
    id: "clear",
    glyph: "☿",
    tier: "flow",
    title: { en: "One clear sentence", zh: "笃言" },
    line: {
      en: "A thought gets lighter the moment it is put into plain words. Say less, and mean exactly that.",
      zh: "想法落成大白话的那一刻会变轻。少说一点，只说准的那句。",
    },
    action: { en: "Finish the message you left in drafts.", zh: "把草稿箱里那句话发出去。" },
    anchor: "mercury",
  },
  {
    id: "warmth",
    glyph: "♀",
    tier: "flow",
    title: { en: "Warmth is useful", zh: "温存" },
    line: {
      en: "Kindness is not a detour from the work. A generous tone often opens the door that effort alone cannot.",
      zh: "温和不是绕路。一句体面的话，常常能推开单靠力气推不开的门。",
    },
    action: { en: "Thank someone by name, specifically.", zh: "具体地道一次谢，带上对方的名字。" },
    anchor: "venus",
  },
  {
    id: "start",
    glyph: "♂",
    tier: "spark",
    title: { en: "Move first", zh: "起势" },
    line: {
      en: "You do not need the whole route to take the first step. Momentum tends to arrive after the motion, not before.",
      zh: "不必看完整条路才迈第一步。势头通常是动起来之后才来的，不是之前。",
    },
    action: { en: "Spend ten minutes on the task you are avoiding.", zh: "给一直躲着的那件事十分钟。" },
    anchor: "mars",
  },
  {
    id: "frame",
    glyph: "♃",
    tier: "flow",
    title: { en: "Widen the frame", zh: "拓界" },
    line: {
      en: "The problem may be smaller than the story you have built around it. Step back far enough to see the edges.",
      zh: "问题也许比围着它长出的叙事要小。退远一点，看清边界在哪里。",
    },
    action: { en: "Ask one question you would ask a friend.", zh: "用问朋友的口气，向自己提一个问题。" },
    anchor: "jupiter",
  },
  {
    id: "boundary",
    glyph: "♄",
    tier: "still",
    title: { en: "Build the boundary", zh: "立界" },
    line: {
      en: "A clear limit is a form of care, for both sides. Saying no early saves everyone a longer detour.",
      zh: "说清边界是两边的体谅。早一点说不，大家都少绕一段远路。",
    },
    action: { en: "Name one thing you will not take on this week.", zh: "明确一件这周不接的事。" },
    anchor: "saturn",
  },
  {
    id: "rhythm",
    glyph: "✧",
    tier: "spark",
    title: { en: "Two forces, one rhythm", zh: "合拍" },
    line: {
      en: "Two parts of the day are pulling in different directions. They do not have to cancel each other out.",
      zh: "今天有两股力量在往不同方向拉。它们不必彼此抵消。",
    },
    action: { en: "Give each pull a separate thirty-minute slot.", zh: "给两边各留一个半小时，不混在一起。" },
    anchor: "aspect",
  },
  {
    id: "centre",
    glyph: "◌",
    tier: "still",
    title: { en: "Return to centre", zh: "归巢" },
    line: {
      en: "Other people's urgency is not your schedule. Come back to the pace you can actually sustain.",
      zh: "别人的急迫不是你的日程表。回到自己真正撑得住的节奏里。",
    },
    action: { en: "Close one tab or conversation before opening another.", zh: "先关掉一个窗口或话题，再开下一个。" },
    anchor: "moon",
  },
  {
    id: "blank",
    glyph: "○",
    tier: "still",
    title: { en: "Leave a blank", zh: "留白" },
    line: {
      en: "A day with one empty hour is not an unfinished day. Some things only settle when nothing is demanded of them.",
      zh: "留出一小时空白的一天，不是没过完的一天。有些事，不被催的时候才会自己落定。",
    },
    action: { en: "Keep one hour unbooked and unscrolled.", zh: "留一小时不排日程、也不刷屏。" },
    anchor: "sun",
  },
  {
    id: "simmer",
    glyph: "♡",
    tier: "still",
    title: { en: "Let it simmer", zh: "慢火" },
    line: {
      en: "Not everything worth having ripens on command. Tend the thing quietly and resist checking it every hour.",
      zh: "值得的东西不都听令成熟。安静照看就好，别每小时都去掀盖。",
    },
    action: { en: "Put one unfinished idea somewhere safe, and leave it there.", zh: "把一个未成形的念头收好，今天先不动它。" },
    anchor: "venus",
  },
  {
    id: "coin",
    glyph: "◈",
    tier: "still",
    title: { en: "Count it once", zh: "数一数" },
    line: {
      en: "The fear of not having enough often costs more energy than the number itself. Put the real figure on paper and the fear shrinks to size.",
      zh: "怕钱不够的感觉，常常比数字本身更耗人。把真实数字摆到纸上，怕就小了一圈。",
    },
    action: { en: "Open your notes and write two lines: spent this month, left this month.", zh: "打开备忘录写两行：这个月已花的，和还剩的。" },
    anchor: "saturn",
  },
  {
    id: "quiet",
    glyph: "☾",
    tier: "still",
    title: { en: "Half an hour off", zh: "关机一会儿" },
    line: {
      en: "Company is both fuel and drain. A low social battery is not coldness — it is a charging signal.",
      zh: "热闹是补给，也是消耗。社交电量低不是冷漠，是需要充电的信号。",
    },
    action: { en: "Skip one optional gathering tonight, and give the evening back to yourself.", zh: "推掉一个可去可不去的局，把今晚还给自己。" },
    anchor: "moon",
  },
  {
    id: "reach",
    glyph: "✉",
    tier: "flow",
    title: { en: "Someone came to mind", zh: "想到谁" },
    line: {
      en: "If a person keeps floating up today, it is not random. They are still on your list of people who matter.",
      zh: "有个人最近总浮上来，那不是巧合。是你还把这个人放在心上。",
    },
    action: { en: "Send them one message that does not need a reply.", zh: "给那个人发一条不需要回复的消息。" },
    anchor: "venus",
  },
  {
    id: "sweep",
    glyph: "⌂",
    tier: "flow",
    title: { en: "Clear one surface", zh: "清一处" },
    line: {
      en: "Clarity of mind follows clarity of desk. Ten minutes of tidying quietly returns attention you forgot you had.",
      zh: "环境的乱，会分走你看不见的注意力。收拾十分钟，脑子跟着清爽。",
    },
    action: { en: "Remove three useless things from your desk or home screen.", zh: "清掉桌面或手机首屏上三样没用的东西。" },
    anchor: "mars",
  },
  {
    id: "window",
    glyph: "⊙",
    tier: "spark",
    title: { en: "Knock on one door", zh: "敲一扇门" },
    line: {
      en: "Opportunities rarely knock first, but a window is usually open. Asking costs one sentence; the worst case is that nothing changes.",
      zh: "机会很少自己敲门，但窗通常开着。问一句不丢人，最坏也只是原样。",
    },
    action: { en: "Message one person you admire, with one honest question.", zh: "给一个你佩服的人，发一条真诚的请教。" },
    anchor: "jupiter",
  },
  {
    id: "orbit",
    glyph: "☿",
    tier: "flow",
    title: { en: "Learn one small thing", zh: "学一小步" },
    line: {
      en: "Confidence is built in small denominations. Today's mind takes in concrete things better than big theories.",
      zh: "底气是一小步一小步攒出来的。今天的脑子装得下具体的东西，装不下大道理。",
    },
    action: { en: "Watch 15 minutes of the tutorial you saved, and follow along once.", zh: "看你收藏的那份教程 15 分钟，跟着动手做一遍。" },
    anchor: "mercury",
  },
  {
    id: "harvest",
    glyph: "☉",
    tier: "spark",
    title: { en: "Bring it in", zh: "收一收" },
    line: {
      en: "Something you planted has quietly finished growing. However small the crop, a completed harvest feeds the next one.",
      zh: "你种下的东西有一件已经悄悄长成了。收成不论大小，收完这一次，才养得起下一次。",
    },
    action: { en: "Finish and share one thing that has been done but never announced.", zh: "把一件做完但一直没交付的事，收尾发出去。" },
    anchor: "sun",
  },
  {
    id: "anchor",
    glyph: "⚓",
    tier: "still",
    title: { en: "Drop the anchor", zh: "抛锚" },
    line: {
      en: "When too many ideas surface at once, an anchor helps more than a sail. Hold still before steering.",
      zh: "想法太多的时候，锚比帆有用。先停住，再谈方向。",
    },
    action: { en: "Write down the one thing you most want to protect this month, where you can see it.", zh: "写下这个月最想守住的一件事，放在看得见的地方。" },
    anchor: "phase",
  },
  {
    id: "kite",
    glyph: "♂",
    tier: "flow",
    title: { en: "Fly the kite", zh: "放风筝" },
    line: {
      en: "Energy cannot stay taut all day, nor release all at once. Find the string, and the pull is yours to manage.",
      zh: "劲儿不能一直绷着，也不能一下放完。找到那根线，收放都回到你手里。",
    },
    action: { en: "Walk or move for 20 minutes and let the attention land back in your body.", zh: "走动或运动 20 分钟，把注意力放回身体上。" },
    anchor: "mars",
  },
  {
    id: "ember",
    glyph: "♡",
    tier: "still",
    title: { en: "Keep an ember", zh: "煨一炉火" },
    line: {
      en: "Long connections need low heat, not fireworks. Warm, steady, and still there — that is its own kind of loyalty.",
      zh: "长久的关系需要小火，不需要烟花。温着、稳着、一直在，本身就是一种深情。",
    },
    action: { en: "Leave one genuine comment for a friend you have not spoken to in a while.", zh: "给一位很久没聊的朋友，认真留一句评论。" },
    anchor: "venus",
  },
  {
    id: "teach",
    glyph: "☿",
    tier: "flow",
    title: { en: "Say it plainly", zh: "讲给人听" },
    line: {
      en: "The surest sign of understanding is explaining it to a newcomer. The sentence you cannot finish marks exactly where to study again.",
      zh: "真懂一件事的标志，是能讲给外行听。讲不清的那一句，就是还没懂的地方。",
    },
    action: { en: "Explain what you learned recently to someone, in three sentences.", zh: "把最近学到的东西，用三句话讲给一个人听。" },
    anchor: "mercury",
  },
  {
    id: "sails",
    glyph: "♃",
    tier: "spark",
    title: { en: "Catch the wind", zh: "借东风" },
    line: {
      en: "Some days the current is already yours. When things lean your way, do not be polite about it — set the sail.",
      zh: "有些日子，水流本来就朝着你。事在往你这偏，就别客气，把帆升起来。",
    },
    action: { en: "Start the plan you keep postponing — begin with 1% today.", zh: "启动那个你一直想等状态再做的计划，今天先做 1%。" },
    anchor: "jupiter",
  },
];

