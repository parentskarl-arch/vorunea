import type { BilingualText } from "./copy";

/**
 * Original bilingual editorial layer for weekly and monthly horoscopes.
 *
 * Every paragraph is mapped to a whole-sign house lens (1–12) and a pacing
 * tempo (flow / steady / reset) derived from real transits computed by
 * astronomy-engine. All prose is written from scratch for entertainment and
 * self-reflection; it contains no fortune-telling claims or outcome guarantees.
 *
 * Scale discipline (each layer shoots its own shot, never recycled):
 * - WEEKLY: the rhythm of seven days — scheduling, week nodes, momentum.
 * - MONTHLY: the arc of a month — reviews, structures, direction.
 * - MONTHLY_SEGMENT_NOTES: five-day transitions — short, transient, bridging.
 */

export const WEEKLY_HOUSE_EVENTS: Record<number, Record<"flow" | "steady" | "reset", BilingualText>> = {
  1: {
    flow: { zh: "这一周你的存在感在涨，适合把「想成为的那个自己」先演起来。按那个版本生活，别人会先跟上那个版本。", en: "Your presence grows this week. Live like the version of yourself you want to be — others will meet that version first." },
    steady: { zh: "这一周问自己一个问题：如果有一天完全属于你，你想拿它干嘛？想清楚，然后真的把它排进日历。", en: "Ask yourself one question this week: if one day belonged only to you, what would you do with it? Then actually schedule it." },
    reset: { zh: "这一周对自己的要求先降半档。不是你不配高标准，是长期满负荷的东西，这周到了保养期。", en: "Lower the bar on yourself half a notch this week. Not because you don't deserve high standards — because anything at full load eventually needs maintenance." },
  },
  2: {
    flow: { zh: "这一周适合谈钱：报价、结算、分成。数字摊开说，比各自揣着舒服，也更容易谈成。", en: "This week suits money talks: quotes, invoices, splits. Numbers on the table feel better than numbers in pockets, and they close faster." },
    steady: { zh: "这一周把「钱都去哪了」查个水落石出。不是要抠，是要心里有数——有数的人才睡得着。", en: "Follow the money this week and find out where it actually goes. Not to be stingy — knowing your numbers is how you sleep at night." },
    reset: { zh: "这一周任何「最后一天优惠」都跟你无关。想买的列进清单，下周还想要再买。", en: "Every 'last day of the sale' this week is not your business. List what you want to buy; if it still calls to you next week, then buy." },
  },
  3: {
    flow: { zh: "这一周有个该见的人，别只在群里聊。约一次短的见面，当面十分钟能顶三十条消息。", en: "Someone worth meeting this week — stop chat-looping them. A short in-person ten minutes beats thirty messages." },
    steady: { zh: "这一周话多事少，适合做减法：消息分优先级，三件要紧的一次说完，其余放着塌不了。", en: "A week of much talk, little done. Trim it: rank the messages, say the three that matter in one pass, let the rest wait." },
    reset: { zh: "这一周如果话赶话呛起来了，先停一晚再回。字是冷的，你人不是——别让打字替你得罪人。", en: "If words escalate into a fight this week, sleep on the reply. Text is cold; you are not. Don't let the keyboard offend for you." },
  },
  4: {
    flow: { zh: "这一周家里有件悬着的事能定下来。定了你会发现，它原来一直占着你后台的内存。", en: "A pending home matter can settle this week. Once it does, you'll see how much background memory it was eating all along." },
    steady: { zh: "这一周给家里定一个小小的仪式：固定一顿饭、一部片、一次散步。仪式是关系的充电桩。", en: "Give home one small ritual this week: a fixed meal, a movie, a walk. Rituals are where relationships charge." },
    reset: { zh: "这一周旧事重提别烦。它被再次提起，说明当年其实没真正谈完——这次把它谈完。", en: "When the old topic returns this week, don't sigh. It came back because it was never truly finished — finish it this time." },
  },
  5: {
    flow: { zh: "这一周适合开启一个「只为好玩」的项目。没有 KPI 的地方，往往是创造力恢复最快的地方。", en: "Start something purely for fun this week. The projects with no KPI are where creativity recovers fastest." },
    steady: { zh: "这一周给关系加点具体的东西：一起做一件事，比聊一百句更能记住彼此。", en: "Add something concrete to a bond this week: do one thing together. Shared acts stick where a hundred chats don't." },
    reset: { zh: "这一周把「有趣」从待办里放出来。你不需要每件事都有意义，有几件有就够撑住你。", en: "Let 'fun' off the leash this week. Not everything needs a meaning — a few things that do are enough to hold you up." },
  },
  6: {
    flow: { zh: "这一周效率在线，适合改造一个天天折磨你的小流程。改它一次，受益一整季。", en: "Efficiency is on your side this week. Fix the little process that annoys you daily — one fix pays out for a quarter." },
    steady: { zh: "这一周守住基本盘就是赢。按部就班不丢人，连续性本身就是个高难度动作。", en: "Holding your base is a win this week. Routine isn't boring — continuity is genuinely hard, and you're doing it." },
    reset: { zh: "这一周身体在提意见了：睡眠、肩颈、脾气。挑最先抗议的那个部位，认真回应它。", en: "Your body is filing complaints this week: sleep, neck, temper. Take the loudest one seriously first." },
  },
  7: {
    flow: { zh: "这一周适合推进一段重要的关系：把「改天」约成具体的日子，把「差不多」说成明确的期待。", en: "Move an important relationship forward this week: turn 'sometime' into a date, and 'roughly' into a clear expectation." },
    steady: { zh: "这一周合作里别靠默契，靠文档。分工、时间点、验收标准，写下来的才算数。", en: "Don't run on vibes this week; run on documents. Roles, deadlines, definition of done — what's written is what counts." },
    reset: { zh: "这一周有一段关系值得一次诚实的对话。谈判不等于撕破脸，是为了以后不用再假装。", en: "One relationship deserves an honest talk this week. Negotiating isn't blowing it up — it's ending the pretending." },
  },
  8: {
    flow: { zh: "这一周共同的事（钱、项目、承诺）有实质节点。趁热把条款定清楚，热的时候都好谈。", en: "Shared matters — money, projects, promises — hit a milestone this week. Settle the terms while things are warm; warm is when deals close." },
    steady: { zh: "这一周涉及共同的账，先核对再签字。信任归信任，数字归数字，分开管最健康。", en: "For anything shared this week, verify before you sign. Trust is trust; numbers are numbers; keeping them separate is healthy." },
    reset: { zh: "这一周先别签任何长期的东西。不是有诈，是时机未到——让子弹再飞一周。", en: "Sign nothing long-term this week. Not because there's a trap — because the timing isn't ripe. Let it ride one more week." },
  },
  9: {
    flow: { zh: "这一周视野该抬头了：一门课、一场展览、一次远点的奔赴，会把你从日常的缝隙里捞出来。", en: "Lift your eyes this week: a course, an exhibit, a trip further out. One of them will pull you out of the day-to-day rut." },
    steady: { zh: "这一周的学习任务只有一个：把一个主题搞懂到能讲给外行听。", en: "One learning goal this week: understand one topic well enough to explain it to a total outsider." },
    reset: { zh: "这一周别再收藏了。收藏夹的本质是「以后的我会做」，而以后的你会先骂现在的你。", en: "Stop saving things this week. A bookmark means 'future me will do it', and future me is mostly mad at present me." },
  },
  10: {
    flow: { zh: "这一周你的成果容易被关键的人看见。别等人翻到，主动挑一件讲清楚它难在哪。", en: "Your work gets noticed by the right people this week. Don't wait to be found — pick one piece and explain what made it hard." },
    steady: { zh: "这一周别追新头衔，守旧承诺。职场上最稀缺的不是聪明，是说到做到。", en: "Skip the shiny title this week; keep the old promise. The rarest thing at work isn't cleverness — it's follow-through." },
    reset: { zh: "这一周对评价免疫一点。别人的预期是他们的工作，把你的工作做好就行。", en: "Develop a slight immunity to opinions this week. Other people's expectations are their job; doing your work is yours." },
  },
  11: {
    flow: { zh: "这一周人脉开始还利息了：一条消息、一个引荐。接住它，别谦虚过头。", en: "Your network pays interest this week: a message, an intro. Catch it — modesty can wait." },
    steady: { zh: "这一周挑两段关系认真浇一下水。朋友不是越多越好，是「能打电话的那种」越多越好。", en: "Water two friendships properly this week. It's not about having many friends — it's about having more of the kind you can call." },
    reset: { zh: "这一周该拒的邀约就拒。你婉拒的每一场热闹，都是在给自己的正事让路。", en: "Decline what deserves declining this week. Every event you skip politely is room made for what actually matters." },
  },
  12: {
    flow: { zh: "这一周直觉很灵，尤其是走神和放空的时刻。相信那个「说不上来但就是不对（或就是对）」的感觉。", en: "Intuition runs sharp this week, especially when your mind wanders. Trust the feeling you can't quite explain — the yes and the no." },
    steady: { zh: "这一周适合在幕后把牌理好：复盘、归档、列清单。台前的爆发，都是幕后排练出来的。", en: "Work backstage this week: review, file, list. The visible breakthroughs are all rehearsed somewhere invisible." },
    reset: { zh: "这一周允许自己消失一小会儿。减少露面不是退步，是充电——回满电的人说话都不一样。", en: "Give yourself permission to go a bit dark this week. Less presence isn't regress — it's charging, and charged people talk differently." },
  },
};

export const WEEKLY_ACTIONS: Record<number, BilingualText> = {
  1: { zh: "在日历上圈出完全属于自己的一天，写下那天要做的一件事。", en: "Circle one day this week that belongs to you and write down its one thing." },
  2: { zh: "导出本月账单看一遍前十名支出，把最意外的那项圈出来。", en: "Pull up this month's top ten expenses and circle the one that surprised you." },
  3: { zh: "约那个人见一次面，时间地点直接给两个选项。", en: "Ask that person to meet — offer two concrete time options." },
  4: { zh: "和家人排一个本周都空得出的时段，具体到星期几。", en: "Book one stretch this week that the whole household can make — pick the weekday now." },
  5: { zh: "启动一个不为什么的小项目，第一步今天做。", en: "Start a project for no reason; do its first step today." },
  6: { zh: "挑一个天天烦你的小流程，这周改掉其中一步。", en: "Pick the daily annoyance in your workflow and change one step this week." },
  7: { zh: "把一段关系里的分工和期待写成文字，发出去核对。", en: "Write one relationship's roles and expectations down and send it for confirmation." },
  8: { zh: "核对一项共同账目或条款，缺的信息这周补齐。", en: "Reconcile one shared account or clause; fill in what's missing this week." },
  9: { zh: "选一个主题，本周只深入它，别的都先放着。", en: "Pick one subject and go deep on it only, this week." },
  10: { zh: "把「做了什么、解决了什么」写成三句话，发给能拍板的人。", en: "Write what you did and what it solved in three sentences; send it to the decider." },
  11: { zh: "回一条你拖了很久没回的消息，就在这周。", en: "Reply to the message you've been leaving on read — this week." },
  12: { zh: "安排一段彻底消失的时间，提前告知需要知道的人。", en: "Schedule a stretch of going dark, and tell the people who need to know in advance." },
};

export const MONTHLY_OVERVIEWS: Record<number, Record<"flow" | "steady" | "reset", BilingualText>> = {
  1: {
    flow: { zh: "这个月的关键词是「亮相」。先小范围试一次，把反馈收回来，月底你就知道自己该不该放大。", en: "This month is about showing up. Try it small, gather the feedback, and by month's end you'll know whether to scale." },
    steady: { zh: "这个月别折腾大动作，把作息、存钱、学习这三件事的「底」垫厚。底厚了，下个月的变招才有本钱。", en: "No big swings this month. Thicken the base — sleep, savings, learning — because next month's moves are funded by this month's floor." },
    reset: { zh: "这个月外界会塞给你很多「应该」。做一次月度大扫除：别人的标准清出去，自己的标准才放得进来。", en: "The world will hand you many 'shoulds' this month. Do one monthly sweep: clear out borrowed standards so your own can move in." },
  },
  2: {
    flow: { zh: "这个月收入侧有新余地：谈价、续约、新渠道都值得一试。趁势搭结构，别只做一次性买卖。", en: "New room on the income side this month: negotiate, renew, open a channel. Build structures, not one-off deals." },
    steady: { zh: "这个月做一次完整的财务盘点：多少进、多少出、多少闲着。数字清楚了，选择就清楚了。", en: "Run a full money audit this month: what comes in, what goes out, what sits idle. Clear numbers make clear choices." },
    reset: { zh: "这个月别在焦虑的时候做任何花钱的决定。情绪退潮之后还想做的那件事，才值得做。", en: "Make no spending decisions while anxious this month. What survives the mood's retreat is what deserves doing." },
  },
  3: {
    flow: { zh: "这个月的一句闲聊、一次偶遇，可能在几个月后变现。把每个有用的名字记下来，人脉是这样长出来的。", en: "A casual line or chance meeting this month may pay out months later. Write every useful name down — that's how networks actually grow." },
    steady: { zh: "这个月把沟通降本增效：要事清单化、清单模板化。省下来的脑力，拿去做正事。", en: "Cut communication costs this month: turn priorities into lists, lists into templates. Spend the saved brain on real work." },
    reset: { zh: "这个月给自己减输入：退订三个、静音五个。信息做减法，专注才会做加法。", en: "Reduce input this month: unsubscribe from three, mute five. Subtract information and focus adds itself." },
  },
  4: {
    flow: { zh: "这个月「家」的事能往前走一大步：搬家、修整、还是多回几次家，选一个当月度主线。", en: "Home moves a big step this month: a move, a fix, or simply going back more often — pick one and make it the month's backbone." },
    steady: { zh: "这个月把家庭责任重新分配一次。分工不是斤斤计较，是让每个人都能长久地愿意。", en: "Redistribute family duties this month. Splitting them isn't pettiness — it's how everyone stays willing long term." },
    reset: { zh: "这个月家里的旧话题会反复出现。试着把它从「争对错」改成「讲感受」，一次就可能解扣。", en: "An old family theme repeats this month. Try swapping 'who's right' for 'how it feels' — once can undo the knot." },
  },
  5: {
    flow: { zh: "这个月创作欲和魅力值都在线上。把心里那个作品真的做出来，哪怕只做一半。", en: "Creativity and charm run high this month. Actually build the thing in your head, even half of it." },
    steady: { zh: "这个月用「共同经历」养关系：一次短途、一场演出、一顿好饭。回忆比语言更能绑住人。", en: "Grow bonds with shared experience this month: a short trip, a show, a good meal. Memories bind where words can't." },
    reset: { zh: "这个月拒绝把快乐做成 KPI。留几段没有照片、不发朋友圈的时光——那些只属于你。", en: "Don't turn joy into a metric this month. Keep a few hours with no photos and no feed — those belong only to you." },
  },
  6: {
    flow: { zh: "这个月适合优化系统：饮食、流程、习惯。挑一个天天用的，改到顺手为止。", en: "Optimize a system this month: diet, workflow, habits — pick one you use daily and tune it until it fits." },
    steady: { zh: "这个月的主题是「可持续」。别用冲刺的态度过月份，用能跑一年的配速过月份。", en: "The theme this month is sustainability. Run the month at a pace you could hold for a year, not a sprint." },
    reset: { zh: "这个月减负：一项挂了很久的责任，要么认真捡起来做完，要么体面地放下。", en: "Go lighter this month: take one long-dangling duty and either finish it properly or set it down with grace." },
  },
  7: {
    flow: { zh: "这个月重要关系容易谈出结果。把心里的期待说出口——猜出来的答案，从来不是答案。", en: "Key relationships can land somewhere real this month. Say the expectation out loud — answers you guess are never answers." },
    steady: { zh: "这个月给关系装仪表盘：固定的通话时间、每月一次的复盘。有节奏的关系，很少走散。", en: "Give relationships a dashboard this month: a standing call, a monthly check-in. Rhythm keeps people from drifting." },
    reset: { zh: "这个月那次难谈的话值得谈。礼貌的沉默正在变贵，越晚谈利息越高。", en: "The hard conversation is worth having this month. Polite silence is compounding — the longer you wait, the more it costs." },
  },
  8: {
    flow: { zh: "这个月共同资金或托付到了临门一脚。把数字、日期、责任方写全，写全了的合作才走得远。", en: "Shared money or trust is one step from done this month. Fill in the numbers, dates and owners — complete terms travel furthest." },
    steady: { zh: "这个月涉及别人托付的事，进度主动同步。让人放心，本身就是一种稀缺能力。", en: "For what others entrusted to you, sync progress proactively this month. Making people feel safe is a rare skill." },
    reset: { zh: "这个月悬着的事先按住别推。等一等不是拖延，是让信息追上决定。", en: "Hold the pending matter this month. Waiting isn't procrastination — it's letting the facts catch up with the decision." },
  },
  9: {
    flow: { zh: "这个月把世界调大一点：一门课、一次远行、一个跨行业的饭局。输入变宽，思路才变宽。", en: "Widen the world this month: a course, a trip, a dinner in another industry. Wide input, wide thinking." },
    steady: { zh: "这个月只学一个主题，学穿它。一个月穿一个洞，好过十二个浅坑。", en: "Learn one thing this month, all the way through. One deep well beats twelve shallow digs." },
    reset: { zh: "这个月把宏大叙事先关小声。远方是由眼前的路一格一格铺出来的，先铺第一格。", en: "Turn the grand narrative down this month. Far places are paved one tile at a time — lay the first tile." },
  },
  10: {
    flow: { zh: "这个月你的名字容易被记住。别浪费：主动汇报、主动领活、主动出现在关键场合。", en: "Your name sticks with people this month. Don't waste it: report first, volunteer first, be in the room first." },
    steady: { zh: "这个月攒信用，不攒曝光。答应的事按时落地两次，比十次完美自我介绍有用。", en: "Bank credit, not impressions, this month. Two on-time deliveries beat ten perfect self-introductions." },
    reset: { zh: "这个月把评价分层：事实收下，情绪退回，预期标记「待核实」。你会轻松一大半。", en: "Layer the feedback this month: take the facts, return the mood, mark expectations 'pending verification'. It gets lighter fast." },
  },
  11: {
    flow: { zh: "这个月某个圈子会给你一张门票。接住它，然后记得在圈子里做给予的那一方。", en: "A circle hands you a ticket this month. Take it — and be the giver inside that circle, not just the guest." },
    steady: { zh: "这个月维护核心五人组。你的人生大概率是你最常聊天的五个人决定的。", en: "Maintain your core five this month. Your life is largely decided by the five people you talk to most." },
    reset: { zh: "这个月练习拒绝的艺术：拒绝活动不拒绝人，态度友好，立场坚定。", en: "Practise the art of no this month: decline the event, keep the person — friendly tone, firm line." },
  },
  12: {
    flow: { zh: "这个月安静的时刻会给你答案。那个反复浮上来的念头不是走神，是方向。", en: "Quiet moments answer this month. The thought that keeps resurfacing isn't distraction — it's direction." },
    steady: { zh: "这个月做幕后工程：归档、复盘、把散落的东西收拢。收拢完的人，下个月开局就领先。", en: "Do backstage work this month: archive, review, gather what's scattered. Gathered people start next month ahead." },
    reset: { zh: "这个月的疲惫需要被认真对待，不是被表扬。把恢复写进日程——写进日程的事才会发生。", en: "Treat this month's tiredness seriously, not heroically. Schedule recovery — what's scheduled is what happens." },
  },
};

export const MONTHLY_ACTIONS: Record<number, BilingualText> = {
  1: { zh: "写一段「年底的我会感谢现在的我什么」，存进备忘录。", en: "Write what year-end-you will thank present-you for, and save it in your notes." },
  2: { zh: "设一个发薪日的固定动作：先转一笔进长期目标。", en: "Set a payday ritual: move one fixed amount toward a long-term goal first." },
  3: { zh: "建一个「有用的名字」笔记，这个月每遇到一位就记一条。", en: "Start a 'useful names' note and add one entry for every person who matters this month." },
  4: { zh: "安排一次回家看看，或给住处做一件具体的改善。", en: "Book a trip home, or make one concrete improvement to your place." },
  5: { zh: "把这个月最想做的那个作品推进到 50%，不求发布。", en: "Take your most-wanted creation to 50% this month, no publishing required." },
  6: { zh: "改造每天第一个小时的流程，改完固定下来。", en: "Redesign the first hour of your day and lock the new version in." },
  7: { zh: "跟最重要的那个人约一次月度对话，固定时间。", en: "Fix a monthly conversation with your most important person, at a standing time." },
  8: { zh: "把一项共同约定补全成文档：数字、日期、责任人三样都要有。", en: "Complete one shared agreement as a document: numbers, dates, owners — all three." },
  9: { zh: "报名一个下个月开始的学习项，本周内完成注册。", en: "Enrol in one thing that starts next month; complete registration this week." },
  10: { zh: "月末主动做一次成果汇报，用数据和事实说话。", en: "Give one proactive results report at month's end, led by facts and numbers." },
  11: { zh: "给核心朋友圈里的两个人各安排一次单独见面。", en: "Arrange one one-on-one each with two people from your core five." },
  12: { zh: "在月底留出一个完整的缓冲日，什么都不排。", en: "Reserve one full buffer day at month's end and schedule nothing in it." },
};

/** Five monthly segments (1–5, 6–10, 11–15, 16–20, 21–end), each anchored to real Moon transits. */
export const MONTHLY_SEGMENT_NOTES: Record<number, Record<"flow" | "steady" | "reset", BilingualText>> = {
  1: {
    flow: { zh: "这几天你的出场自带音效，想把谁拉进你的事，直接开口。", en: "You enter rooms with a soundtrack these days — invite people into your plans directly." },
    steady: { zh: "这几天把自己排在首位不算自私，算校准。", en: "Putting yourself first these days isn't selfish — it's calibration." },
    reset: { zh: "这几天别人的需求排着队来找你，先问自己一句：我有余量吗？", en: "Other people's needs queue up for you these days. Ask yourself first: do I have the capacity?" },
  },
  2: {
    flow: { zh: "这几天资源好谈，报价和结算都容易顺利。", en: "Resources negotiate well these days — quotes and settlements go smoothly." },
    steady: { zh: "这几天查一遍订阅和自动扣款，砍掉一个不再用的。", en: "Review subscriptions and auto-charges these days; cut one you no longer use." },
    reset: { zh: "这几天的「想要」未必是真的想要。先收藏，别付款。", en: "What you 'want' these days may be a mood. Save it, don't pay yet." },
  },
  3: {
    flow: { zh: "这几天开口的分量比平时重，挑值得的说。", en: "Words carry extra weight these days — choose the ones worth saying." },
    steady: { zh: "这几天把零散的消息合并成一条，说完就锁屏。", en: "Merge scattered replies into one message these days, then lock the screen." },
    reset: { zh: "这几天少接梗多接电话。文字容易吵起来，声音不容易。", en: "Fewer quips, more calls these days: text escalates, voices rarely do." },
  },
  4: {
    flow: { zh: "这几天家里的事好办，顺手把那件挂着的定下来。", en: "Home matters go smoothly these days — pin down the thing that's been hanging." },
    steady: { zh: "这几天跟家人吃一顿不谈正事的饭。", en: "Have one meal with family these days where nothing practical gets discussed." },
    reset: { zh: "这几天家里的旧话题冒头，听完再回答，别抢答。", en: "Old family topics resurface these days. Hear them out before answering." },
  },
  5: {
    flow: { zh: "这几天灵感多到不用追，坐着等它就行。", en: "Ideas chase you these days — just sit and catch them." },
    steady: { zh: "这几天给喜欢的人或事花点「没用」的时间。", en: "Spend some 'useless' time on someone or something you love these days." },
    reset: { zh: "这几天别逼自己有趣。无聊也是一种休息。", en: "Don't force fun these days. Being boring is also a form of rest." },
  },
  6: {
    flow: { zh: "这几天做事如丝般顺滑，把最难的那一步放在今天。", en: "Work flows like silk these days — put the hardest step on today." },
    steady: { zh: "这几天按既有节奏走完一圈，别中途换挡。", en: "Complete one full round at your usual pace these days; no mid-course gear changes." },
    reset: { zh: "这几天身体在发提醒，接一下：早睡一次，多喝一次水。", en: "Your body sends reminders these days. Take one: sleep early once, drink water once." },
  },
  7: {
    flow: { zh: "这几天一对一的对话容易出真话，值得约一次深聊。", en: "One-to-one talks produce truth these days — book one deep conversation." },
    steady: { zh: "这几天把「我以为 ta 知道」的那句话，真正说出口。", en: "Say the thing you assumed 'they already know' — actually say it, these days." },
    reset: { zh: "这几天有段关系需要重新对表。对齐的不是感情，是期待。", en: "One relationship needs re-syncing these days — not the feeling, the expectations." },
  },
  8: {
    flow: { zh: "这几天共同的事有进展，趁势把条款说死。", en: "Shared matters advance these days — nail the terms while you're at it." },
    steady: { zh: "这几天涉及钱和秘密的事，多核对一遍再前进。", en: "For money and secrets these days, verify twice before moving." },
    reset: { zh: "这几天别替别人的课题签字。你可以关心，但不用认领。", en: "Don't sign for other people's problems these days. You can care without claiming them." },
  },
  9: {
    flow: { zh: "这几天遇到的内容里有一条真的值得深挖，挖它。", en: "One thing you encounter these days truly deserves a deep dig — dig it." },
    steady: { zh: "这几天把学习收窄到一件事，学出看得见的进展。", en: "Narrow learning to one thing these days and make visible progress." },
    reset: { zh: "这几天远方的焦虑来袭时，回到今天能完成的最小一步。", en: "When far-off anxiety hits these days, return to the smallest step finishable today." },
  },
  10: {
    flow: { zh: "这几天你的产出容易被看见，配上两句话的说明效果翻倍。", en: "Your output gets noticed these days — add a two-line explainer and it doubles." },
    steady: { zh: "这几天守住一个已经答应的交付。", en: "Hold one promised delivery these days." },
    reset: { zh: "这几天批评和夸奖都别急着吞，先看动机。", en: "Take neither praise nor criticism at face value these days — check the motive first." },
  },
  11: {
    flow: { zh: "这几天人缘在线，发出去的球都会有人接。", en: "Your social game is on these days — every ball you serve gets returned." },
    steady: { zh: "这几天认真回应一段你想维护的关系。", en: "Respond properly to one relationship you want to keep these days." },
    reset: { zh: "这几天拒绝一次凑热闹，看看世界是否照常运转。", en: "Skip one gathering these days and watch the world keep spinning." },
  },
  12: {
    flow: { zh: "这几天安静时冒出的念头值得写下来，别让它蒸发。", en: "Thoughts surfacing in quiet moments these days are worth writing down before they evaporate." },
    steady: { zh: "这几天整理比进攻重要，把桌面和后台都清一清。", en: "Tidy beats attack these days: clear your desk and your background tabs." },
    reset: { zh: "这几天允许自己低电量运行，能缓的事都缓一缓。", en: "Run on low power these days — let anything that can wait, wait." },
  },
};
