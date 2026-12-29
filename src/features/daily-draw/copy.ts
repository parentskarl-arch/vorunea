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
];

