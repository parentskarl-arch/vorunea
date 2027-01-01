/**
 * Thirty-six invitation cards for the Daily Draw.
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
 * - No mind-reading: observations are hedged ("maybe", "也许") rather than
 *   diagnosing the reader ("you're just afraid to..."). No absolute promises.
 * - The sky anchor is an editorial backdrop, never a cause. Bodies don't claim
 *   a planet made something happen today.
 * - Actions stay one line long and doable today. English and Chinese are
 *   written independently, each native to its own internet, but they must
 *   carry the same insight, the same action and the same joke.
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
    title: { en: "Wanting to Be Seen Isn't a Flaw", zh: "想被看见，不丢人" },
    line: {
      en: "You post something, then find yourself opening the app every few minutes to see if anyone responded. That small knot of nerves doesn't mean you're vain — it means you cared about what you put out.\n\nWanting to be seen isn't a flaw. What's a shame is wanting it, pretending you don't need it, and swallowing what you meant to say.",
      zh: "发完一条动态，隔几分钟就想点开看一眼有没有人回应——那点紧张不代表你虚荣，只说明你在乎自己拿出来的东西。\n\n想被看见从来不是丢人的事。真正可惜的是：明明希望有人看见，却假装什么都不需要，最后把想说的话又咽了回去。",
    },
    action: {
      en: "Post it without the \"sorry for the spam\" disclaimer.",
      zh: "发一条动态，删掉开头那句「不好意思刷屏」。",
    },
    anchor: "sun",
  },
  {
    id: "light",
    glyph: "◐",
    tier: "flow",
    title: { en: "A Bad Day Isn't a Verdict", zh: "今天不行，不等于你不行" },
    line: {
      en: "Today you don't want to do anything, everything annoys you, and replying to one message takes half your strength. On days like this it's tempting to conclude that something is wrong with you.\n\nBut a low mood is a state, not a verdict. The moon has phases; your energy does too. Lower the bar to the floor today, and don't let one grey afternoon write a report card on your whole life.",
      zh: "今天什么都不想干，看什么都烦，连回一条消息都要攒半天气力。这种时候，人很容易顺手得出一个结论：「我最近是不是不行了。」\n\n但低潮是一个状态，不是判决书。月亮有圆缺，状态也有涨落。今天先把标准降到最低，别拿一个下午的感觉，去给整个人生定性。",
    },
    action: {
      en: "Promise yourself exactly one small thing today. Everything else goes to tomorrow, untouched.",
      zh: "今天只答应自己完成一件最小的事，剩下的原封不动留到明天。",
    },
    anchor: "phase",
  },
  {
    id: "clear",
    glyph: "☿",
    tier: "flow",
    title: { en: "You already know", zh: "你早知道了" },
    line: {
      en: "By the fifth person you ask, the answer isn't really coming from them anymore. Maybe what you're waiting for is a nod — someone to say \"go on, it's allowed.\"\n\nAdvice is worth hearing, but nobody else will live the days after you choose. A fifth opinion will usually just become a sixth way to hesitate.",
      zh: "同一个问题，问到第五个人，答案其实已经不在他们嘴里了。你也许在等一个点头——有人替你说一句：这条路可以走。\n\n意见可以参考，但没人能替你过选完之后的每一天。第五个建议，大概率只会变成第六种犹豫。",
    },
    action: {
      en: "No sixth opinion today. Write down the answer you already have, and the next step it asks for.",
      zh: "今天别再问第六个人了。把心里那个答案写下来，再写下一步要做的一件事。",
    },
    anchor: "mercury",
  },
  {
    id: "warmth",
    glyph: "♀",
    tier: "flow",
    title: { en: "That compliment went stale", zh: "那句夸你没发" },
    line: {
      en: "Last week you saw something they made and wanted to say something nice. It felt a little sudden, so you saved it.\n\nBut praise isn't wine. It doesn't improve with age — it goes stale. By the time you finally say it, they may not remember what you're talking about. The moment it crosses your mind is the right time.",
      zh: "上周刷到那条动态，你当时想夸一句，又觉得有点突然，就先存着了。\n\n但赞美不是酒，不会越放越醇，它只会过期。等你终于开口，对方可能已经想不起你在说哪件事。想到的时候说，就是最好的时机。",
    },
    action: {
      en: "Say it now, in the words you had then. No polish, no \"haha\" to soften it.",
      zh: "现在就去说。用你当时想到的那句原话，别润色，也别加「哈哈」。",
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
      en: "Something hasn't happened yet, and in your head it's already season eight: exactly what they'll say, how the silence will feel, and the perfect line you'll deliver at the end.\n\nMeanwhile the other person is barely on episode two — or hasn't joined the cast. A mental rehearsal helps you prepare, but it can't stand in for reality. No matter how many episodes you write, the scene still has to be filmed.",
      zh: "一件还没发生的事，你在脑子里已经演到第八百集：对方会怎么回，空气会怎么冷，你如何在最后一句漂亮收场。\n\n可惜对面的人可能才看到第二集，甚至还没进组。脑内预演能帮你准备，但替不了现实。演到第几集都一样，该上场还是得上。",
    },
    action: {
      en: "Write the plot down in three lines, then cross out every guess and keep only the facts.",
      zh: "把脑内那三集写成三行字，然后划掉所有猜测，只留下你确认的事实。",
    },
    anchor: "jupiter",
  },
  {
    id: "boundary",
    glyph: "♄",
    tier: "still",
    title: { en: "You don't have to pick that up", zh: "不用接" },
    line: {
      en: "The task tossed into the group chat, the plan added at the last minute, the job that was never yours to begin with — most of these don't fall on you. They get handed to you because it's assumed you'll take them.\n\nThe sky won't fall if you say no. And whoever ends up \"disappointed\" may simply be used to you swallowing it. A boundary isn't built by an argument; it's built by saying \"not this time,\" one clear no at a time.",
      zh: "群里甩来的活、临时加的局、明摆着该别人做的事——很多事不是落在你头上的，是被默认你会接。\n\n不接，天不会塌。真正会「失望」的人，往往是习惯了你把事吞下去的人。边界不是吵出来的，是一次次说「这次我不接」立起来的。",
    },
    action: {
      en: "Decline one thing you'd normally swallow. \"I can't take this one\" is a complete sentence.",
      zh: "今天拒绝一件你平时会硬吞下的事。说「这次我不接」就够了，不用附三行解释。",
    },
    anchor: "saturn",
  },
  {
    id: "rhythm",
    glyph: "✧",
    tier: "spark",
    title: { en: "No big calls at 1am", zh: "别在凌晨做决定" },
    line: {
      en: "Nothing you think at 1 a.m. comes unfiltered. Either everything is falling apart, or tomorrow you reinvent your whole life. The late-night dread and the late-night ambition are both editing the footage.\n\nKeep the thought if you like. Just don't let either one sign anything on behalf of your daytime self. Sleep on it, then check in the morning whether it still holds.",
      zh: "凌晨一点的想法都自带滤镜：要么世界要完，要么明天就能彻底翻身。半夜的悲观和半夜的雄心，都不太像白天的你。\n\n那些念头可以留着，但别让它们替白天的你签字。睡一觉，明早再看一眼，还要不要作数。",
    },
    action: {
      en: "Write the decision down and read it after breakfast. If it still holds, it's yours.",
      zh: "把此刻的决定写下来，明早再看。还想做，那才算你的决定。",
    },
    anchor: "aspect",
  },
  {
    id: "centre",
    glyph: "◌",
    tier: "still",
    title: { en: "Not your progress bar", zh: "那不是你的进度条" },
    line: {
      en: "You scroll through other people's lives for an hour, put the phone down, and suddenly feel behind.\n\nBut what you saw were highlights, measured on their progress bar — different roads, different starting lines, different costs.\n\nClose the app. Moving one notch past yesterday's you is enough for today.",
      zh: "刷了一小时别人的生活，放下手机，忽然觉得自己落后了。\n\n但你看到的是别人的高光片段，量的是 ta 的进度条——赛道不同，起点不同，代价也不同。\n\n关掉它。你只需要比昨天的自己多走一格，就够今天用了。",
    },
    action: {
      en: "Close the app and do one thing that moves your own bar. Five minutes counts.",
      zh: "关掉那个 app，做一件只推动你自己进度的小事，五分钟也算。",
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
      en: "Refreshing every hour won't change the answer. It doesn't even know you're watching.\n\nThe exhausting part of waiting isn't the time — it's spending all your attention on something you've already handed over. Every check winds you up a little more.\n\nGo do something else. Let it grow on its own.",
      zh: "那个结果不会因为你每小时刷一次就变好。它甚至不知道你在刷。\n\n等待最耗人的地方不是时间，是你把注意力全押在一件已经交出去的事上。手一动，心就跟着悬起来一次。\n\n去干点别的，让它自己长。",
    },
    action: {
      en: "Close the page. One check today, saved for bedtime.",
      zh: "把那个页面关掉，今天最多看一次，留到睡前。",
    },
    anchor: "venus",
  },
  {
    id: "coin",
    glyph: "◈",
    tier: "still",
    title: { en: "Worry doesn't pay bills", zh: "焦虑不算账" },
    line: {
      en: "Lying awake at 2 a.m. doing the math on whether the money will last. An hour later the bill hasn't moved, but your sleep is gone.\n\nVague fear grows in the dark. Numbers — even unflattering ones — tell you what to do next. You can't worry your way out of a money problem; you can only count your way through it.",
      zh: "半夜躺在床上算「钱还够不够」，算了一小时，账单一分没少，觉倒是没了。\n\n模糊的恐惧会越滚越大，具体的数字才会告诉你下一步做什么。钱的问题，怕不出答案，算才算得清。",
    },
    action: {
      en: "Open your banking app or a blank sheet. Look at the real number, write down the one that matters most.",
      zh: "打开账户或表格，把真实的数字看一遍，写下最要紧的那一个。",
    },
    anchor: "saturn",
  },
  {
    id: "quiet",
    glyph: "☾",
    tier: "still",
    title: { en: "1% battery, not open for business", zh: "电量 1%，暂停营业" },
    line: {
      en: "That \"you up?\" can wait until tomorrow. If you've been running on 1% for days, still saying \"I'm fine,\" every sentence comes out with static in it.\n\nYou're allowed to close for the night. You're not a customer service desk — nobody needs you online around the clock. Charge yourself first, then go take care of everyone else.",
      zh: "今晚的「在吗」不回，天不会塌。如果已经连续很多天把电量用到 1% 还在硬撑，嘴上说「没事」，其实每句话都带着杂音。\n\n允许自己暂停营业几个小时。你不是客服，不需要全天在线；先把自己充满，才有力气照顾别人。",
    },
    action: {
      en: "Take two hours off tonight and leave non-urgent messages unread. Not rude — maintenance.",
      zh: "今晚留两小时「暂停营业」，非紧急消息不回。这不算失礼，算保修。",
    },
    anchor: "moon",
  },
  {
    id: "reach",
    glyph: "✉",
    tier: "flow",
    title: { en: "You paused on their story", zh: "你在 ta 那儿停了 3 秒" },
    line: {
      en: "You paused three seconds on their story, kept scrolling, then drifted back and still didn't tap the like.\n\nThose three seconds were probably not an accident. Missing someone isn't embarrassing, and going first costs you nothing — one message is enough to say \"I still think of you.\" Don't wait for a natural opening. It rarely shows up on its own.",
      zh: "刷到 ta 的动态，你停了 3 秒，又划走了；过一会儿刷回来，还是没点那个赞。\n\n那 3 秒大概不是手滑。想念不丢人，先开口也不掉价——发一条过去，只是让对方知道「我还记得你」。别等一个自然的时机，它通常不来。",
    },
    action: {
      en: "Send one message that doesn't require an answer. One line is plenty.",
      zh: "给 ta 发一条不用回的消息，一句就好。",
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
    title: { en: "Three days, five minutes", zh: "三天换五分钟" },
    line: {
      en: "You've rehearsed that question for three days: how to open, how to phrase it, whether it'll sound stupid.\n\nActually answering it probably takes them five minutes. Three days for five minutes is a terrible exchange rate. Stop accepting it.\n\nMost questions people are afraid to ask get far more ordinary answers than they rehearsed for.",
      zh: "那个问题你在心里排练了三天：怎么开口，怎么措辞，会不会显得很蠢。\n\n而对方真正回答它，可能只需要五分钟。三天换五分钟，这汇率不划算，以后别再认了。\n\n很多「不敢问」的问题，答案都比你想的普通。",
    },
    action: {
      en: "Ask it today. Lock your screen straight after — no staring at the typing dots.",
      zh: "今天把它问出去。发完立刻锁屏，别盯着等回复。",
    },
    anchor: "jupiter",
  },
  {
    id: "orbit",
    glyph: "☿",
    tier: "flow",
    title: { en: "Saving isn't learning", zh: "收藏不等于学会" },
    line: {
      en: "Your saved folder holds dozens of \"I'll watch this later, for real\" tutorials. Saving one more won't teach you a thing.\n\nSaving is a wish; doing is how you learn. What holds you back was never a shortage of good material — it's that none of it ever gets finished.",
      zh: "收藏夹里躺着几十条「以后一定要看」的教程。你再收藏一条，也不会因此多会一点。\n\n收藏是许愿，动手才是学。卡住你的从来不是找不到好内容，而是没有一条被真的做完。",
    },
    action: {
      en: "Open the folder. Pick one. Do it along with the video today.",
      zh: "打开收藏夹，挑一条，今天跟着做完一遍。",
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
      en: "Five projects open at once, all parked at 20%. Every day is busy, and not one thing actually moves far.\n\nThat's not hustle — that's casting five nets and pulling up water. Attention isn't a tap; the more you open it, the thinner each stream gets.\n\nSave one. Let the rest go.",
      zh: "同时开着五个项目，每个都停在 20%。每天都很忙，但没有一件真的往前挪了一大步。\n\n这不叫努力，叫撒了五张网，每条只捞上来一点水。注意力不是水龙头，开得越多，每一条越细。\n\n先救一个，其他放生。",
    },
    action: {
      en: "Write down the one thing you'll actually finish this month and put it where you'll see it.",
      zh: "写下这个月只打算做成的那一件事，贴在屏幕边上。",
    },
    anchor: "phase",
  },
  {
    id: "kite",
    glyph: "♂",
    tier: "flow",
    title: { en: "Let your legs think", zh: "让腿替脑子干活" },
    line: {
      en: "Same problem, chewed over all afternoon at your desk. Another two hours won't soften it.\n\nWhen you're stuck, the mind mostly loops in place. Move your body and the track changes. Take a 20-minute walk and let your legs do the thinking.",
      zh: "同一个问题，你在工位上嚼了一下午。再嚼两小时，它也不会变软。\n\n卡住的时候，脑子往往只在原地打转。身体一动，思路才换轨道——走 20 分钟，让腿替脑子干活。",
    },
    action: {
      en: "Get out and walk. Phone optional. You are not.",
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
      en: "The friend you haven't texted in three months isn't a broken friendship — it's one waiting for someone to go first.\n\nThe most common misunderstanding between adults is treating \"we've both been busy\" as an ending. Most people aren't avoiding you; they're just trying not to intrude. Thinking of someone out of nowhere is never an imposition.",
      zh: "那个三个月没聊的朋友，关系没坏，只是在等有人先开口。\n\n成年人之间最常见的误会，是把「最近都好忙」当成关系结束。多数人并非不想联系，只是担心打扰。突然想起一个人，从来不算冒犯。",
    },
    action: {
      en: "Forward them one thing that made you think of them. No preamble needed.",
      zh: "转给 ta 一条你会想起 ta 的内容，不用加开场白。",
    },
    anchor: "venus",
  },
  {
    id: "teach",
    glyph: "☿",
    tier: "flow",
    title: { en: "Explain it or learn it", zh: "讲不出来就是没懂" },
    line: {
      en: "You understand it — right up until you have to say it out loud. The sentence where you stall is exactly the place you don't get yet.\n\nThat's not embarrassing; it's the cheapest quality check in the universe. No exam, no fee — three sentences will show you what you actually know.",
      zh: "你以为你懂了，直到要讲给别人听——卡壳的那一句，就是没懂的地方。\n\n这跟丢人没关系，它是全宇宙最便宜的质检。不用考试，不用花钱，三句话就能查出来你到底懂多少。",
    },
    action: {
      en: "Explain one thing you learned recently to a real person, in three sentences or fewer.",
      zh: "今天把最近学的东西讲给一个人听，三句以内。",
    },
    anchor: "mercury",
  },
  {
    id: "sails",
    glyph: "♃",
    tier: "spark",
    title: { en: "Ready Was Never a Feeling", zh: "没有「准备好了」这种感觉" },
    line: {
      en: "You keep waiting to wake up feeling ready. That feeling doesn't exist. Nobody gets it — not the people you admire, not the ones already doing it.\n\nWhat actually happens is smaller and worse: they started while feeling unqualified, and the feeling of being ready showed up later, if at all.\n\nThe waiting isn't protecting you from failure. It's just where the thing quietly dies.",
      zh: "你一直在等一种「准备好了」的感觉，好像它来临时会通知你。不会的。你佩服的那些人没有，已经在做的那些人也没有。\n\n真实发生的事更小也更糟：他们一边觉得自己不够格，一边把事情做了。所谓准备好的感觉，是事后才补发的，有的人甚至没等到。\n\n等待保护不了你。它只是那件事安安静静死掉的地方。",
    },
    action: {
      en: "Open that thing you're waiting to feel ready for. Do the first 10 minutes badly. Right now counts.",
      zh: "把那件「等状态好了再做」的事打开，先糟糟地做十分钟。现在这几分钟也算数。",
    },
    anchor: "jupiter",
  },
  {
    id: "seen",
    glyph: "☿",
    tier: "still",
    title: { en: "Seen counts as a reply", zh: "「收到」也算回信" },
    line: {
      en: "That message has been sitting there for hours while you draft a third version of the perfect reply, each one still not good enough, so you send none.\n\nMeanwhile the other person is watching a typing indicator that never arrives — waiting for an answer that doesn't have to be perfect.",
      zh: "那条消息你晾了半天，脑子里已经写好了三版回复，每一版都觉得不够周到，于是干脆先没回。\n\n可屏幕上那个「正在输入」消失了半天，对方可能一直在等一个哪怕不完美的答案。",
    },
    action: {
      en: "Send \"Got it — I'll give you a proper answer once I'm free.\"",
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
      en: "Your weekend looks great on paper: brunch, the exhibition, friends, and a second plan at night.\n\nThe one person missing from the schedule is the version of you who wants to stay in bed with no agenda at all. Rest isn't the leftover time after everything is filled — it needs a seat at the table first.",
      zh: "你的周末排得很好看：早午餐、展览、朋友局，晚上还约了第二场。\n\n只是有一件事没排进去——那个只想赖床、什么都不想安排的你。休息不是把时间填满后的边角料，它得先占个座位。",
    },
    action: {
      en: "Block one hour and tell anyone who asks that you're taken.",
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
      en: "That thing you keep saying you'll try \"next time\" has a smaller version available today — no time off, no big spend, no preparation required.\n\nThe shop you want to visit, the hobby you want to start, the street you always pass: take the smallest entrance. Big plans can wait. A small attempt fits today.",
      zh: "你总说「下次试试」的那件事，其实今天就有个小号版本：不用请假，不用花钱，也不用先准备好。\n\n想试的那家店、那个爱好、那条路，先挑最小的入口进去。大计划留给以后，小尝试今天就够。",
    },
    action: {
      en: "Take a different way home and duck into one shop you've never noticed.",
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
      en: "Someone chose their words carefully to make you feel seen, and \"oh, it's nothing\" handed the compliment straight back to them.\n\nModesty is fine, but it has a side effect: it can push their kindness back out the door. Next time, just receive it. The sky stays up, and you end up a little closer.",
      zh: "有人认真挑了一句好话给你，你一句「哪有啦」就把它原路退了回去。\n\n谦虚是美德，但它有个副作用：把对方的心意轻轻推回门外。下次试着只接住它——天不会塌，关系还会近一点。",
    },
    action: {
      en: "Next time, try \"Thank you — that really made my day.\"",
      zh: "下次试着只说「谢谢，我听了真开心。」",
    },
    anchor: "venus",
  },
  {
    id: "sleep",
    glyph: "♆",
    tier: "still",
    title: { en: "Five More Minutes. It's 2 A.M.", zh: "再刷五分钟就两点了" },
    line: {
      en: "You're tired, and your thumb is still scrolling. The whole day was scheduled around other people, and this last stretch before bed feels like the only part that belongs to you.\n\nStaying up late is a small act of revenge: taking back a little time from sleep. But the person who has to wake up tomorrow is still you.\n\nGoing to bed a little earlier tonight isn't surrendering. It's leaving something for tomorrow, too.",
      zh: "明明已经很困了，手指还在往下划。白天的时间被排得满满的，好像只有睡前这一小段，才归自己管。\n\n熬夜像是一种小小的报复：把被拿走的时间，从睡眠那里讨回来一点。但第二天醒来的那个人，还是你自己。\n\n今晚早一点关机，不是认输，是把明天也留一点给自己。",
    },
    action: {
      en: "Put your phone on the far side of the room 20 minutes earlier than usual tonight. Lights off, hands off.",
      zh: "今晚比平时早 20 分钟，把手机放到够不着的地方。灯一关，就不再拿起来。",
    },
    anchor: "moon",
  },
  {
    id: "stretch",
    glyph: "♁",
    tier: "flow",
    title: { en: "Your Back Is Working Overtime", zh: "腰在替你加班" },
    line: {
      en: "You've been sitting since you got to your desk. Neck tight, lower back aching, eyes starting to dry out — your body has been sending messages this whole time. You just haven't opened them.\n\n\"I'll move when I'm done\" sounds reasonable, but your body isn't something you tend to after the work is finished. It's what's been getting you through the work.\n\nTwo minutes of standing up won't put anything behind schedule.",
      zh: "从坐下到现在，你大概还没站起来过。脖子发紧，腰有点酸，眼睛也开始发干——身体一直在发消息，只是你还没点开看。\n\n「忙完再去运动」听着很合理，但身体不是忙完才需要照顾的东西。它陪着你熬过每一场加班，也值得在中途被想起来一次。\n\n站起来两分钟，不会耽误什么。",
    },
    action: {
      en: "Stand up right now. Stretch, get some water, walk one lap before you sit back down.",
      zh: "现在站起来，伸个懒腰，接杯水，走一圈再回来坐下。",
    },
    anchor: "mars",
  },
  {
    id: "receipt",
    glyph: "▣",
    tier: "flow",
    title: { en: "The Money That Leaves on Its Own", zh: "那笔自己溜走的钱" },
    line: {
      en: "A few small charges leave every month without asking: the membership you opened for one show, the free trial that quietly turned into a subscription. None of them big enough to look into.\n\nThat's exactly why they stay so quiet. You don't have to cut every expense to the bone — you just need to know where the money went.\n\nThree minutes through your statement is enough to find one leak. Closing it is enough for today.",
      zh: "每月都有一两笔小钱自己溜走：为了看一部剧开的会员、试用完忘了关的自动续费。单笔都不大，所以从来懒得查。\n\n正因为没人看，它们才一直扣得那么安静。钱的事不一定都要省到极致，但至少该知道它去了哪。\n\n花三分钟翻一遍账单，找到一处漏水，关掉它，今天就算赢。",
    },
    action: {
      en: "Open your subscription list and cancel one auto-renewal you don't use anymore.",
      zh: "打开订阅列表，取消掉一个你早就不用的自动续费。",
    },
    anchor: "mercury",
  },
  {
    id: "price",
    glyph: "◇",
    tier: "still",
    title: { en: "The Money You're Too Polite to Ask For", zh: "不好意思要的那笔钱" },
    line: {
      en: "Last time you split dinner, they said \"I'll send you my part later.\" Later never came. You did the math, decided it wasn't worth the awkwardness, and let it go.\n\nAsking isn't being petty. Settling what's owed is how a friendship stays even, instead of quietly running on one person's patience. The classy way to ask is to name the number calmly and leave them an easy way to pay.\n\nA simple \"could you send me the dinner money when you get a sec?\" won't end anything worth keeping.",
      zh: "上次一起吃饭，对方说「回头转你」，然后就没有然后了。你算了算，钱不多，开口又显得自己计较，于是就这么算了。\n\n可这从来不是计较。该算清的账算清，关系才不用靠一方默默吃亏来维持。体面的要法，是平静地说出数字，把台阶也一起留好。\n\n一句「上次那顿方便转我一下」，不会赶走任何值得留的人。",
    },
    action: {
      en: "Send one low-key message asking for the last payment that never came.",
      zh: "把最近一笔没结清的钱，发一句不带情绪的话要回来。",
    },
    anchor: "saturn",
  },
  {
    id: "play",
    glyph: "♅",
    tier: "spark",
    title: { en: "Do One Useless Thing Today", zh: "没用的事，也值得排进今天" },
    line: {
      en: "The model kit has been sitting in the cupboard for six months. The game you bought is still at the tutorial. Every time you think about starting, a voice asks what the point is.\n\nBut play doesn't need a point. It's the thing you do when nobody is asking or keeping score. Laughing at it is its own payoff.\n\nThirty minutes of pointless today is allowed.",
      zh: "想拼的模型在柜子里躺了半年，想打的游戏买完只开了个头。每次想去碰，脑子里先冒出来的是「这有什么用」。\n\n但玩不需要有用。它是没人要求、没人打分的时候，你还愿意去做的那件事。能从中笑出来，本身就已经值回票价。\n\n今天允许自己「没用」半个小时。",
    },
    action: {
      en: "Spend thirty minutes on something fun and useless today. No posting, no tracking.",
      zh: "今天就花半小时做一件完全没用、纯好玩的事，不打卡，不发动态。",
    },
    anchor: "jupiter",
  },
  {
    id: "celebrate",
    glyph: "♪",
    tier: "spark",
    title: { en: "You Did It. Don't Flip the Page Yet", zh: "做成了，先别急着翻页" },
    line: {
      en: "It's finally done — sent, submitted, passed. You let out one breath and opened the next to-do like nothing happened.\n\nBut something happened. You did it while tired, you redid the third draft, you kept it in your head even when nobody was checking.\n\nLet yourself be pleased for three minutes. Not to brag — just so the version of you who did the work doesn't get skipped without even a \"nice one.\"",
      zh: "那件事终于弄完了——交掉了、回过去了、通过了。你只松了一口气，顺手点开下一件待办，像刚才什么都没发生。\n\n可它真的发生了。是你顶着困意做完的，是你改到第三版才交出去的，是你在没人催的时候还惦记着的。\n\n允许自己高兴三分钟。不是为了炫耀，只是别让那个努力的自己，连一句「干得好」都等不到。",
    },
    action: {
      en: "Tell one friend about the small thing you finished today — or write \"nice one\" in your notes.",
      zh: "把今天做成的那件小事，跟一个朋友说出来，或者给自己写一句「干得不错」。",
    },
    anchor: "aspect",
  },
  {
    id: "home",
    glyph: "❖",
    tier: "flow",
    title: { en: "No Occasion Needed to Go Home", zh: "回家吃饭不用有理由" },
    line: {
      en: "When you were a kid, going home only needed a school break. Now it needs a slot on the calendar — work, friends, the next thing, all of it louder than \"go home.\"\n\nThe people waiting there won't stay in the same place forever. The dish kept in the fridge for you gets a little smaller each year. And the \"how've you been,\" asked across the table, sounds more careful each time.\n\nTake a day this week. No occasion required, no holiday needed.",
      zh: "小时候回趟家，要等放假；现在回趟家，要看安排：工作、朋友、下一件事，哪个都比「回家」显得更急。\n\n可家里那头不会一直在原地等。冰箱里给你留着的那盘菜，一年比一年少；饭桌上问你的那几句「最近怎么样」，听着越来越小心。\n\n这周抽一天回去，不需要理由，也不需要过节。",
    },
    action: {
      en: "Call home, ask \"mind if I come by this weekend?\", and put it on the calendar.",
      zh: "给家里打个电话，问一句「这周末我回去，好不好」，然后记进日历。",
    },
    anchor: "phase",
  },
  {
    id: "voice",
    glyph: "☏",
    tier: "flow",
    title: { en: "Those Three 60-Second Voice Notes", zh: "那三条 60 秒的语音" },
    line: {
      en: "The voice notes from home have been sitting in your chat for days. It's not that you don't want to hear them. There just hasn't been a quiet moment to listen properly and reply.\n\nFamily says \"I care about you\" in clumsy ways: a forwarded health article, a \"have you eaten\", a long rambling voice note that takes forever to reach the point. Listening and replying for a minute can be the best part of their day.\n\nDon't let \"when I have time\" turn into never.",
      zh: "那几条来自家里的语音，在聊天列表里躺好几天了。不是不想听，只是每次都想找个安静的时候，认真听完再回。\n\n家人表达关心的方式常常很笨拙：转一篇养生文、问一句吃了没、发一段说了半天还没讲到重点的语音。点开听完，用一分钟回一句，对他们来说就是这一天里顶重要的事。\n\n别让「等我有空再听」，变成一直没听。",
    },
    action: {
      en: "Open that top voice note right now, listen to it, and send one back.",
      zh: "现在点开最上面那条语音，听完，回一条语音过去。",
    },
    anchor: "venus",
  },
];
