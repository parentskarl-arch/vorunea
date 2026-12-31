/**
 * Twenty-four invitation cards for the Daily Draw.
 *
 * Each card is a reflection prompt anchored to a real astronomical element of
 * the day (see `anchor`). Cards carry no prediction of luck, money or romance:
 * they are editorial writing paired with an observable sky fact.
 *
 * Voice rules (researched, not guessed):
 * - Say it plain and break it open: name what the reader already does but
 *   never says out loud. Being seen beats being comforted.
 * - Anchor every card in one concrete, contemporary scene (the retyped
 *   message, the saved folder, the refresh loop) so readers recognize
 *   themselves instantly.
 * - A friend's sass, never a guru's sermon: direct, a little savage, always
 *   on the reader's side. No lecturing, no pity, no preaching.
 * - Actions stay one line long. English and Chinese are written
 *   independently, each native to its own internet.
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

export const SKY_BASIS_NOTE: BilingualText = {
  zh: "这张卡以当天的星象作为灵感背景，提供一种自我探索的视角，并非对个人事件的确定预测。",
  en: "This card uses today's sky as inspiration for self-reflection — not a fixed prediction about your life.",
};

export const DRAW_CARDS: DrawCardCopy[] = [
  {
    id: "tide",
    glyph: "☽",
    tier: "still",
    title: { en: "Typed. Deleted.", zh: "打了又删" },
    line: {
      en: "That message you've typed and deleted three times might not need better wording. Maybe you're still figuring out which parts are what you really want to say — and which parts are just there to keep someone else happy.\n\nYou don't have to hide how you feel to keep the peace. And you don't have to hit send just to prove you're brave.",
      zh: "那条消息，你打了又删、删了又打。也许不是措辞不够好，而是你还没想好：哪些话是真的想说，哪些话只是为了让对方满意。\n\n你不必为了维持表面的和气，把真正的感受藏起来；也不必为了证明自己勇敢，立刻按下发送。",
    },
    action: {
      en: "Write what you really want to say. Don't send it yet. Read it again tonight, then decide if it deserves to be said.",
      zh: "把真正想说的话先写下来，不急着发送。今晚再读一遍，决定它是否值得被说出口。",
    },
    anchor: "moon",
  },
  {
    id: "show",
    glyph: "☉",
    tier: "spark",
    title: { en: "Just post it", zh: "就发了吧" },
    line: {
      en: "You've opened that draft eight times. That's not proofreading — that's wanting to be seen. Stop pretending it's about timing.",
      zh: "那条动态你已经翻回去看了八遍。这不叫「再检查一下」，这叫想让人看见。",
    },
    action: {
      en: "Post it now. The perfect moment doesn't exist.",
      zh: "直接发。所谓最佳时间，就是现在。",
    },
    anchor: "sun",
  },
  {
    id: "light",
    glyph: "◐",
    tier: "flow",
    title: { en: "Not falling apart", zh: "不是堕落" },
    line: {
      en: "Wanting to do nothing today isn't you 'falling apart' — it's your body filing a formal complaint. Whatever you force out today will be mediocre anyway.",
      zh: "今天什么都不想干，不是你废了，是身体在替你喊停。硬撑出来的效率，也就那样。",
    },
    action: {
      en: "Pick one thing. Let the rest roll to tomorrow, guilt-free.",
      zh: "今天只做一件事，剩下的明天见，不许愧疚。",
    },
    anchor: "phase",
  },
  {
    id: "clear",
    glyph: "☿",
    tier: "flow",
    title: { en: "You already know", zh: "你早知道了" },
    line: {
      en: "You've asked five people the same question. You're not collecting advice — you're collecting permission. Fine: go.",
      zh: "那个问题你已经问了五个人。你要的不是建议，是有人点头说「行，去吧」。行，去吧。",
    },
    action: {
      en: "No fifth opinion. You had your answer at one.",
      zh: "不许再问第六个人了，去干。",
    },
    anchor: "mercury",
  },
  {
    id: "warmth",
    glyph: "♀",
    tier: "flow",
    title: { en: "That compliment went stale", zh: "那句夸你没发" },
    line: {
      en: "That compliment you've been 'saving' since last week — praise doesn't ferment. It just goes stale.",
      zh: "上周想夸 ta 的那句话，你现在还存着呢。赞美不会越放越醇，只会过期。",
    },
    action: {
      en: "Send it now, in your original words.",
      zh: "现在发出去，原话，别润色。",
    },
    anchor: "venus",
  },
  {
    id: "start",
    glyph: "♂",
    tier: "spark",
    title: { en: "It's Not the Work", zh: "你怕的不是难" },
    line: {
      en: "Maybe you're not putting it off because it's hard. Maybe you're worried the result won't live up to the version you've imagined.\n\nBut a first draft isn't supposed to impress anyone. It's supposed to turn an idea into something real.\n\nA rough beginning is worth more than a perfect fantasy that never exists.",
      zh: "你拖着不开始，也许不是因为它太难，而是因为你担心做出来的样子，配不上脑海里的期待。\n\n但第一版本来就不负责惊艳任何人。它只负责让事情从想象变成现实。\n\n一个粗糙的开始，比一个永远完美的空想更有价值。",
    },
    action: {
      en: "Make the ugly first version. Finish it before you start editing.",
      zh: "今天只做一个「丑版」。先完成，不准反复修改。",
    },
    anchor: "mars",
  },
  {
    id: "frame",
    glyph: "♃",
    tier: "flow",
    title: { en: "Wrap the series", zh: "连续剧杀青吧" },
    line: {
      en: "You're 800 episodes deep in the mental series. The other person is barely on episode two. Wrap it — reality is shorter than your script.",
      zh: "那件事你在脑子里已经演到第八百集了，对方可能才看到第二集。杀青吧，现实比你的剧本短。",
    },
    action: {
      en: "Write down what you're actually afraid of. Three lines, max.",
      zh: "写下你到底在怕什么，只许写三行。",
    },
    anchor: "jupiter",
  },
  {
    id: "boundary",
    glyph: "♄",
    tier: "still",
    title: { en: "You don't have to pick that up", zh: "不用接" },
    line: {
      en: "The task dumped in the group chat, the last-minute plan, the work that's clearly someone else's — you can put it down. The sky stays up. And anyone who'll be 'disappointed' has simply gotten used to you swallowing it.",
      zh: "群里甩来的活儿、临时加的局、明摆着该别人干的锅——你不接，天塌不下来。谁会「失望」，说明谁拿捏你拿惯了。",
    },
    action: {
      en: "Decline one thing you'd normally swallow.",
      zh: "今天拒绝一件你平时会硬吞下的事。",
    },
    anchor: "saturn",
  },
  {
    id: "rhythm",
    glyph: "✧",
    tier: "spark",
    title: { en: "No big calls at 1am", zh: "别在凌晨做决定" },
    line: {
      en: "Nothing you decide at 1am is binding. Late-night dread and late-night ambition are both wearing filters — don't let either one sign anything for you.",
      zh: "凌晨一点的你做的任何决定，都代表不了白天的你。半夜的悲观和热血都加了滤镜，别让它们替你签字。",
    },
    action: {
      en: "Sleep on it. It'll look smaller at breakfast, promise.",
      zh: "去睡觉。明早再看，它大概率没你想的那么大。",
    },
    anchor: "aspect",
  },
  {
    id: "centre",
    glyph: "◌",
    tier: "still",
    title: { en: "Not your progress bar", zh: "那不是你的进度条" },
    line: {
      en: "You scrolled an hour of other people's lives and now you feel behind. That's their progress bar. Stop using it to measure yours.",
      zh: "刷了一小时别人的生活，然后觉得自己落后了——拜托，那是别人的进度条，你拿它卡自己干嘛。",
    },
    action: {
      en: "Close the app. Move your bar, not theirs.",
      zh: "关掉那个 app，做一件只对你进度有用的事。",
    },
    anchor: "moon",
  },
  {
    id: "blank",
    glyph: "○",
    tier: "still",
    title: { en: "Licensed to Zone Out", zh: "合法发呆" },
    line: {
      en: "You're not out of time to rest — you're afraid that stopping means falling behind.\n\nPlot twist: everyone you're racing is also exhausted.\n\nNot every minute needs to be productive. You don't have to turn rest into another task to complete.",
      zh: "你不是没有时间休息，而是总觉得一停下来，就会被别人超越。\n\n但反转来了：你拼命追赶的那些人，可能也已经累坏了。\n\n不是每一分钟都要有产出。你不需要把休息也变成一项必须完成的任务。",
    },
    action: {
      en: "Set a 20-minute timer to do absolutely nothing. Put your phone down. No agenda. Guilt is not invited.",
      zh: "定一个 20 分钟的「什么都不干」闹钟。放下手机，别安排任务，愧疚不许入场。",
    },
    anchor: "sun",
  },
  {
    id: "simmer",
    glyph: "♡",
    tier: "still",
    title: { en: "Stop refreshing", zh: "别再刷了" },
    line: {
      en: "The answer won't improve because you refresh hourly. It doesn't even know you're watching. Go live your day; it'll grow on its own.",
      zh: "那个结果不会因为你每小时刷一次就变好。它甚至不知道你在刷。去干点别的，让它自己长。",
    },
    action: {
      en: "Close the page. One check per day, that's the deal.",
      zh: "把那个页面关掉，今天最多看一次。",
    },
    anchor: "venus",
  },
  {
    id: "coin",
    glyph: "◈",
    tier: "still",
    title: { en: "Worry doesn't pay bills", zh: "焦虑不算账" },
    line: {
      en: "You spent an hour at 2am calculating whether the money will last. The bill didn't change; your sleep did. Money fears specifics.",
      zh: "半夜算「钱够不够花」算了一小时，账单一分没少，觉没了。钱的问题要用数字解决，不是用恐惧解决。",
    },
    action: {
      en: "Open your banking app once today. Look at the real number. That's it.",
      zh: "打开银行 app 看一眼真实数字，就一次。看完该干嘛干嘛。",
    },
    anchor: "saturn",
  },
  {
    id: "quiet",
    glyph: "☾",
    tier: "still",
    title: { en: "1% battery, not open for business", zh: "电量 1%，暂停营业" },
    line: {
      en: "Not every 'you up?' deserves a reply tonight. Running on 1% and still performing 'fine' is how people brick themselves.",
      zh: "「在吗」先别回，饭局先别去。电量 1% 还硬营业，说出来的每句话都带着杂音。先把自己充满，再照顾别人。",
    },
    action: {
      en: "Two hours of unread messages tonight. That's maintenance, not rudeness.",
      zh: "今晚已读不回两小时——不算失礼，算保修。",
    },
    anchor: "moon",
  },
  {
    id: "reach",
    glyph: "✉",
    tier: "flow",
    title: { en: "You paused on their story", zh: "你在 ta 那儿停了 3 秒" },
    line: {
      en: "You paused three seconds on their story and didn't tap. You miss them. Texting first isn't losing — it's winning.",
      zh: "刷到 ta 的动态你停了 3 秒，但你没点赞。别演了，你想 ta 了。先开口的人不丢人，先开口的人赢。",
    },
    action: {
      en: "Send one message that doesn't need a reply.",
      zh: "给 ta 发条不用回的消息，一句就好。",
    },
    anchor: "venus",
  },
  {
    id: "sweep",
    glyph: "⌂",
    tier: "flow",
    title: { en: "Evict the Badges", zh: "清清红点" },
    line: {
      en: "Those 99+ red badges aren't your to-do list — they're other people's priorities squatting on your screen.\n\nYou don't have to be available for every message or treat every group chat like a mandatory meeting.\n\nEvict a few. The world won't collapse. Your boss's chat, though? Maybe check twice.",
      zh: "手机上 99+ 的红点，不是你的待办清单，是别人的优先级赖在你的屏幕上。\n\n你不需要对每条消息随叫随到，也不必把每个群聊都当成必须参加的会议。\n\n清掉几个，世界不会塌。老板的消息除外——这条先看清楚再决定。",
    },
    action: {
      en: "Mute or leave one group chat you don't need. Just make sure it's not your boss's.",
      zh: "今天退掉或静音一个不重要的群。手别抖，先确认不是老板那个。",
    },
    anchor: "mars",
  },
  {
    id: "window",
    glyph: "⊙",
    tier: "spark",
    title: { en: "Three days, five minutes", zh: "开口问不丢人" },
    line: {
      en: "You've rehearsed that question for three days. It would've taken them five minutes to answer. That's a 3-to-5 exchange rate you should never accept again.",
      zh: "那个问题你在心里排练了三天，对方五分钟就能答完。三天换五分钟，这汇率别再认了。",
    },
    action: {
      en: "Ask it. Then lock your screen immediately — no staring.",
      zh: "直接问。发出去之后马上锁屏，别盯着。",
    },
    anchor: "jupiter",
  },
  {
    id: "orbit",
    glyph: "☿",
    tier: "flow",
    title: { en: "The saved folder isn't a skill", zh: "收藏夹不吃灰" },
    line: {
      en: "Your saved folder isn't a skill. It's a wishing well — every new save is another coin thrown instead of a lesson done.",
      zh: "收藏夹里躺着的教程，不会因为你又收藏了新的就学会。收藏是许愿，学会是动手。今天拆一条。",
    },
    action: {
      en: "Open the folder. Pick one. Finish it. Hands on, today.",
      zh: "打开收藏夹，挑一条看完它，跟着做一遍。",
    },
    anchor: "mercury",
  },
  {
    id: "harvest",
    glyph: "☉",
    tier: "spark",
    title: { en: "Ship the 90%", zh: "90% 就发" },
    line: {
      en: "You've been getting it ready for what feels like forever — the project, the message, the application, or the idea you've kept to yourself. That final bit of polishing might make it better. Or it might just keep it safely hidden.\n\nYou don't have to be flawless to let people see what you've made.",
      zh: "你已经准备得差不多了：那份作品、那条消息、那个申请，或者那个一直没说出口的想法。最后一点点完善，也许是在帮你变好，也可能只是让你继续躲在准备里。\n\n不用等到毫无瑕疵，才允许别人看见你的努力。",
    },
    action: {
      en: "Send it. Submit it. Share it with someone you trust. Let it exist outside your head.",
      zh: "把那个已经准备好的东西发出去、交出去，或者告诉一个值得信任的人。先让它走出你的脑海。",
    },
    anchor: "sun",
  },
  {
    id: "anchor",
    glyph: "⚓",
    tier: "still",
    title: { en: "Five nets, no fish", zh: "五个坑，没一个满" },
    line: {
      en: "Five projects, each stuck at 20%. That's not hustle — that's casting five nets and landing no fish. Save one, release the rest.",
      zh: "同时开了五个坑，每个都停在 20%。这不叫努力，这叫撒了五张网一条鱼都没捞着。先救一个，其他放生。",
    },
    action: {
      en: "Write down the ONE thing this month. Tape it where you can see it.",
      zh: "写下这个月只做好的一件事，贴在屏幕边上。",
    },
    anchor: "phase",
  },
  {
    id: "kite",
    glyph: "♂",
    tier: "flow",
    title: { en: "Let your legs think", zh: "让腿替脑子干活" },
    line: {
      en: "You've chewed on that problem for four hours at your desk. Chewing longer won't soften it. Walk 20 minutes and let your legs do the thinking.",
      zh: "同一个问题你在工位上嚼了一下午，再嚼两小时它也不会变软。出门走 20 分钟，让腿替脑子干活。",
    },
    action: {
      en: "Get out now. Phone optional, moving mandatory.",
      zh: "现在出门走一圈。手机可带可不带，人必须带。",
    },
    anchor: "mars",
  },
  {
    id: "ember",
    glyph: "♡",
    tier: "still",
    title: { en: "Three months, zero texts", zh: "三个月没聊的那个朋友" },
    line: {
      en: "The friend you haven't texted in three months? The friendship isn't broken, it's just waiting. Nobody's keeping score on who reached out first.",
      zh: "那个三个月没聊的朋友，关系没坏，只是没人先开口。友谊不记「谁先联系」的仇——突然想起一个人，从来不算冒犯。",
    },
    action: {
      en: "Forward one thing that made you think of them.",
      zh: "转给 ta 一条你会想跟 ta 聊的内容。",
    },
    anchor: "venus",
  },
  {
    id: "teach",
    glyph: "☿",
    tier: "flow",
    title: { en: "Explain it or learn it", zh: "讲不出来就是没懂" },
    line: {
      en: "You understand it — until you have to explain it out loud. Wherever you stall is exactly where you don't. Cheapest quality check in the universe.",
      zh: "你以为你懂了，直到要讲给别人听——卡壳的那句就是没懂的地方。别尴尬，这是全宇宙最便宜的质检。",
    },
    action: {
      en: "Explain one new thing to someone in three sentences.",
      zh: "今天把最近学的东西讲给一个人，三句以内。",
    },
    anchor: "mercury",
  },
  {
    id: "sails",
    glyph: "♃",
    tier: "spark",
    title: { en: "Don't Wait Out the Wind", zh: "顺风别等成逆风" },
    line: {
      en: "Some opportunities don't arrive with a big announcement. You may be closer to ready than you think, but still waiting for the perfect moment.\n\nJupiter invites you to zoom out. Look again at the resources you already have, the experience you've built, and the possibilities you may have overlooked.\n\nNot every hesitation is caution. Not every impulse is an opportunity.",
      zh: "有些机会不会敲锣打鼓地出现。你可能已经走到了可以尝试的地方，却还在等一个更完美的时机。\n\n木星提醒你把目光放远一点：重新看看手里的资源、过去积累的经验，以及那些被你忽略的可能性。\n\n别把每一次犹豫都当成谨慎，也别把每一次冲动都当成机会。",
    },
    action: {
      en: "Pick one thing you've been putting off until you feel ready. Move it forward by just 1%.",
      zh: "找出那个你一直说「等状态好了再做」的计划，今天先推进 1%。",
    },
    anchor: "jupiter",
  },
  {
    id: "seen",
    glyph: "☿",
    tier: "still",
    title: { en: "Seen counts as a reply", zh: "「收到」也算回信" },
    line: {
      en: "You left that message on read for hours because you wanted to answer it perfectly. Meanwhile the other person is just staring at a typing bubble that never came.",
      zh: "那条消息晾了半天，可能只是因为你想回得太周到。",
    },
    action: {
      en: "Send 'Got it — I'll give you a real answer once I'm free.'",
      zh: "先回一句「我看到了，等我忙完好好回你。」",
    },
    anchor: "mercury",
  },
  {
    id: "saturday",
    glyph: "♄",
    tier: "still",
    title: { en: "Leave Saturday a blank space", zh: "给周六留个空位" },
    line: {
      en: "Your weekend looks great on paper. There's just one person missing from the plan: the version of you who wants to stay in bed with no agenda.",
      zh: "你已经把周末安排得很精彩了。那个只想赖床的你，坐哪儿？",
    },
    action: {
      en: "Block one hour and don't say yes to anyone during it.",
      zh: "圈出一小时，先别答应任何人。",
    },
    anchor: "saturn",
  },
  {
    id: "small",
    glyph: "☽",
    tier: "flow",
    title: { en: "Order the small version of 'someday'", zh: "这次别点老样子" },
    line: {
      en: "That thing you said you'd try 'next time'? Today has a smaller, lower-stakes version of it hiding in plain sight.",
      zh: "你上次说「下次试试」的那件事，今天刚好有个小号版本。",
    },
    action: {
      en: "Take a different way home and duck into a shop you've never noticed.",
      zh: "换条路回家，找一家以前没留意过的小店。",
    },
    anchor: "moon",
  },
  {
    id: "compliment",
    glyph: "♡",
    tier: "spark",
    title: { en: "Just take the compliment", zh: "夸奖请签收" },
    line: {
      en: "Someone picked their words carefully to make you feel seen, and 'oh, it's nothing' handed it straight back to them.",
      zh: "一句「哪有啦」，把人家认真挑的好话又原路退回去了。",
    },
    action: {
      en: "Next time, try 'Thank you — that really made my day.'",
      zh: "下次试着只说「谢谢，我听了真开心。」",
    },
    anchor: "venus",
  },
];
