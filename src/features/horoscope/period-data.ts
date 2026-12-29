import type { BilingualText } from "./copy";

/**
 * Original bilingual editorial layer for weekly and monthly horoscopes.
 *
 * Every paragraph is mapped to a whole-sign house lens (1–12) and a pacing
 * tempo (flow / steady / reset) derived from real transits computed by
 * astronomy-engine. All prose is written from scratch for entertainment and
 * self-reflection; it contains no fortune-telling claims or outcome guarantees.
 */

export const WEEKLY_HOUSE_EVENTS: Record<number, Record<"flow" | "steady" | "reset", BilingualText>> = {
  1: {
    flow: { zh: "本周适合把酝酿已久的个人计划正式摆上台面，开头不必漂亮，先迈出第一步就会带来新的回应。", en: "This week favours putting a long-held personal plan into motion. The start does not need to be polished; the first step itself invites a response." },
    steady: { zh: "这一周的重心是重新确认自己的节奏，把属于你的时间先从别人的安排里拿回来。", en: "The centre of gravity this week is your own pace: reclaim a slice of your calendar before filling it with other people's plans." },
    reset: { zh: "外界的要求可能接连而来，先决定哪一件值得接，其余的可以礼貌地留到下周。", en: "Outside requests may arrive back to back. Decide which one deserves a yes and let the rest wait politely until next week." },
  },
  2: {
    flow: { zh: "一笔款项、一次报价或一份实际资源有机会落定，适合顺势为长期目标划出固定一部分。", en: "A payment, quote or tangible resource may settle this week. Set a fixed portion aside for a longer goal while the momentum is there." },
    steady: { zh: "把重复出现的支出和手头资源重新盘一遍，看清底线比临时加码更有安全感。", en: "Review recurring costs and what you already hold. Knowing your baseline brings more steadiness than adding something new." },
    reset: { zh: "消费冲动这周更容易被情绪带起来，把想买的东西先记下，周日之前不急着下单。", en: "Spending impulses may be mood-driven this week. Write down what catches your eye and wait until Sunday before deciding." },
  },
  3: {
    flow: { zh: "一次看似随意的交谈可能带出关键线索，顺着多问一句，并把约好的细节落到文字。", en: "A casual conversation may carry the week's most useful lead. Ask one more question and put any agreed detail into writing." },
    steady: { zh: "消息与短差事交错，先把要表达的内容整理成几条要点，再集中沟通会更清楚。", en: "Messages and small errands overlap. Group what you need to say into a few points and send them in one clear pass." },
    reset: { zh: "信息量偏大时判断会变钝，这周少开几个窗口，把一话说完整比同时回十条更有用。", en: "With extra noise in the air, judgement dulls quickly. Close a few tabs and finish one thought rather than sending ten half-replies." },
  },
  4: {
    flow: { zh: "住处或家里的一桩小事这周能定下来，熟悉的空间变顺手，其余事也会跟着稳住。", en: "A small domestic matter can find its place this week. When your own space works smoothly, everything else feels easier to hold." },
    steady: { zh: "家庭与工作的边界值得重新说清，提前约好哪几天留给彼此，能减少一周里的反复解释。", en: "The line between home and work deserves a fresh agreement. Naming which hours belong where saves repeated explanations all week." },
    reset: { zh: "旧话题可能被重新提起，先听懂对方真正介意的是什么，再决定要不要当场给结论。", en: "An older topic may return. Listen for what actually matters to the other person before offering a verdict on the spot." },
  },
  5: {
    flow: { zh: "创作和玩乐的兴致这周一起回升，给一个没有实用目的的念头留出完整时段。", en: "Creativity and play both pick up this week. Give one idea with no practical purpose an uninterrupted block of time." },
    steady: { zh: "一次轻松的共同活动可能比严肃谈话更容易让关系回暖，先约见面，再谈别的。", en: "A light shared outing may warm a connection faster than a serious talk. Meet first and let the conversation follow." },
    reset: { zh: "别把休息也排成待办，这周允许自己有一段不产出任何成果的时间。", en: "Do not turn rest into another item on the checklist. Allow a stretch of this week that produces nothing at all." },
  },
  6: {
    flow: { zh: "手头事务这周更容易逐件理顺，先解决流程里最阻塞的那一步，其余会跟着松动。", en: "Day-to-day tasks line up more easily this week. Clear the single step that blocks the workflow and the rest tends to loosen." },
    steady: { zh: "按熟悉的节奏完整跑一轮，比中途换方法更省力，也更容易看出下一步该改哪里。", en: "Running one full round in a familiar cadence takes less effort than changing methods mid-week, and shows what actually needs adjusting." },
    reset: { zh: "身体和日程都在提示放慢，删掉一项非必要的安排，比硬撑着全部做完更稳妥。", en: "Your body and calendar are both asking for a slower week. Dropping one optional commitment is wiser than forcing every item in." },
  },
  7: {
    flow: { zh: "一对一的关系里这周更容易得到坦诚回应，适合主动约一次面谈，把彼此的期待说清。", en: "One-to-one conversations invite frank replies this week. Initiate a real meeting and name what each side hopes for." },
    steady: { zh: "合作与关系都在等一个明确说法，与其猜对方的意思，不如把分工和边界写成文字。", en: "Partnerships are waiting for clarity. Rather than guessing, put roles and boundaries into words both sides can check." },
    reset: { zh: "如果某个约定一直让你勉强，本周更适合重新协商，而不是继续用沉默维持表面一致。", en: "If an arrangement has felt one-sided, this week is better for renegotiating it than keeping the peace through silence." },
  },
  8: {
    flow: { zh: "共同资源、分成或一次信任上的托付可能有实质进展，把数字和约定写到纸面会更安心。", en: "Shared resources, splits or a gesture of trust may move forward. Putting numbers and terms on paper makes it easier to relax." },
    steady: { zh: "涉及共同账户、协议或私密话题时，先把信息核对完整，再谈下一步怎么分。", en: "For shared accounts, agreements or private matters, make sure the information is complete before discussing how to proceed." },
    reset: { zh: "悬而未决的共享事务适合先按下暂停，等事实与信任都更清楚时再推进。", en: "A pending shared matter can wait. Let both facts and trust become clearer before moving ahead." },
  },
  9: {
    flow: { zh: "一本书、一门课或一次远一点的交流，可能把卡了一阵的思路一下子打开。", en: "A book, a course or a conversation further afield may open a thought that has felt stuck for weeks." },
    steady: { zh: "把想学的方向收窄到一个主题，深入读一点，比同时收藏十个计划更有收获。", en: "Narrow your learning to one subject this week. Going deeper beats collecting ten plans at once." },
    reset: { zh: "对未来的想象容易飘得太远，先把念头落回一件这周就能完成的小事。", en: "Plans for the future may drift far ahead. Bring them back to one small step you can finish before Sunday." },
  },
  10: {
    flow: { zh: "工作成果这周更容易被看见，适合把做成的一件事讲清楚，包括它解决了什么问题。", en: "Your work is easier to notice this week. Explain one thing you completed, including the problem it solved." },
    steady: { zh: "职业上的推进更依赖稳定交付，守住一个承诺，比临时争取一个头衔更有分量。", en: "Progress at work rests on steady delivery. Keeping one promise carries more weight than chasing a new title." },
    reset: { zh: "外部评价不必全盘接收，先分清哪些是可核对的事实、哪些只是别人的预期。", en: "You do not need to absorb every outside opinion. Separate what is factual from what is simply someone else's expectation." },
  },
  11: {
    flow: { zh: "朋友或社群里可能传来一个有用的机会，主动回一句具体的问候，比被动等待更容易接上。", en: "A useful opening may come through friends or a community. A specific, warm reply connects you faster than waiting." },
    steady: { zh: "关系不需要天天升温，挑一个真正想维持的联络认真回应一次，这周就够了。", en: "Connections do not need constant attention. One thoughtful reply to someone you value is enough for this week." },
    reset: { zh: "热闹之外给自己留一点距离，并非每一份邀约都值得答应。", en: "Keep a little distance from the bustle this week. Not every invitation deserves a yes." },
  },
  12: {
    flow: { zh: "安静下来时，一个被忽略的念头反而清楚了，先把直觉记进备忘录，不必急着解释。", en: "In quiet, an overlooked idea becomes clear. Note it down before trying to analyse it." },
    steady: { zh: "幕后准备比台前表现更有价值，留一段独处时间整理下周的优先级。", en: "Behind-the-scenes preparation matters more than visibility. Use some solitude to sort next week's priorities." },
    reset: { zh: "疲惫感是真实的信号，把这一周末尾留给休息，能等的事不必今晚解决。", en: "Fatigue is a real signal. Give the end of this week to rest and leave what can wait until tomorrow." },
  },
};

export const WEEKLY_ACTIONS: Record<number, BilingualText> = {
  1: { zh: "本周挑一个只为自己做的决定，并写下一开始动的日期。", en: "Pick one decision made purely for yourself and write down the day you will start." },
  2: { zh: "核对一笔固定支出，把固定一笔留给自己未来的计划。", en: "Review one recurring expense and set a fixed amount aside for a longer plan." },
  3: { zh: "把最想说清的一件事写成三条要点，再发出去。", en: "Turn the one thing you want to say into three points before sending it." },
  4: { zh: "整理一个角落，或提前约好一段不被打断的居家时间。", en: "Tidy one corner or book an uninterrupted stretch of time at home." },
  5: { zh: "给纯粹好玩的事留一个整块时段，不设目标、不记录成果。", en: "Reserve one full block for something playful, with no goal and no output required." },
  6: { zh: "只划掉清单上最关键的一项，其余允许顺延。", en: "Cross off only the one item that unlocks the rest; let the others roll over." },
  7: { zh: "主动约一次面谈，提前写下你希望对方明白的一句话。", en: "Propose a real conversation and write down the one thing you hope they understand." },
  8: { zh: "把一项共同约定写成双方都能核对的文字。", en: "Put one shared agreement into words both sides can check." },
  9: { zh: "给想学的主题留出两小时，读完一章就停。", en: "Give your chosen subject two hours and stop after one chapter." },
  10: { zh: "用两句话讲清这周做成的一件事，以及它解决了什么。", en: "Summarise one thing you finished this week in two sentences, including what it solved." },
  11: { zh: "给一位久未联络的朋友发一句具体的问候。", en: "Send one specific note to a friend you have not spoken to in a while." },
  12: { zh: "给本周留一个早睡的夜晚，睡前把手机放远一点。", en: "Give yourself one earlier night this week and keep your phone farther from the bed." },
};

export const MONTHLY_OVERVIEWS: Record<number, Record<"flow" | "steady" | "reset", BilingualText>> = {
  1: {
    flow: { zh: "这个月适合把身份与方向上的变化正式说出来，先做一次小的公开尝试，再慢慢扩大范围。", en: "This month favours naming a change in direction out loud. Make one small public move first, then widen it at your own pace." },
    steady: { zh: "与其急着换赛道，不如先把自己的作息与长期目标对齐，月底会更清楚下一步。", en: "Rather than switching tracks in a hurry, align your daily rhythm with a longer goal; the next step will be clearer by month's end." },
    reset: { zh: "外界对「你应该成为谁」的意见可能变多，这个月先收回定义自己的权利，再回应别人。", en: "Outside opinions about who you should be may multiply. Reclaim the right to define yourself before answering anyone else." },
  },
  2: {
    flow: { zh: "收入、资源或议价空间可能出现新的余地，适合趁势搭一个能持续的结构，而不是一次性处理。", en: "New room may open around income, resources or negotiation. Build a structure that lasts rather than settling it all at once." },
    steady: { zh: "把账务和长期储备重新盘一遍，这个月最踏实的进展来自看得清的底线。", en: "Review your accounts and longer-term reserves. The most grounded progress this month comes from knowing your baseline." },
    reset: { zh: "价值判断容易被焦虑带偏，重大花销先放一放，等情绪退潮后再回来看。", en: "Judgements about value can be coloured by anxiety. Postpone any major purchase until the mood settles." },
  },
  3: {
    flow: { zh: "这个月的一句话、一次介绍或一段短途交流，可能连起后面几个月的线索，多留意随手记下。", en: "A single sentence, introduction or short trip this month may connect to leads months ahead. Keep a notebook close." },
    steady: { zh: "把想说的与想做的收窄成一份清单，按周推进，比同时铺开多个方向更稳。", en: "Narrow what you want to say and do into one list and work through it week by week, rather than opening several fronts at once." },
    reset: { zh: "信息过载会拖慢决定，这个月主动减少订阅与窗口，留白反而带来效率。", en: "Too much input slows decisions. Trim a few feeds and tabs this month; the space you create will do the work." },
  },
  4: {
    flow: { zh: "居住环境、家庭安排或一份归属感有机会落定，适合把「家」这件事当成月度主线。", en: "Living arrangements, family plans or a sense of belonging may settle this month. Treat home as the month's through-line." },
    steady: { zh: "把家庭责任与工作承诺摊开重新分配，提前说清比月底临时补救更省心。", en: "Lay out family duties and work commitments together and redistribute them early, before the month demands a last-minute fix." },
    reset: { zh: "旧议题可能在本月反复出现，先弄清彼此在意的核心，再决定要不要改变现状。", en: "An older theme may surface more than once. Understand what each person truly cares about before deciding whether to change the status quo." },
  },
  5: {
    flow: { zh: "创作、恋爱与玩乐的活力在这个月回升，给一个纯粹的念头留出一整段不被打扰的时间。", en: "Creativity, romance and play all gain energy this month. Give one pure idea an uninterrupted stretch of time." },
    steady: { zh: "关系里的温度更多来自共同经历，安排几次轻松的相处，比反复讨论定义更有用。", en: "Warmth in a connection grows from shared experiences. A few light moments together beat repeated debates about labels." },
    reset: { zh: "别让娱乐也变成绩效，这个月允许自己有几段没有产出、也不必解释的空闲。", en: "Do not turn pleasure into a performance. Allow a few stretches this month that produce nothing and need no explanation." },
  },
  6: {
    flow: { zh: "本月适合修整流程与习惯，把反复卡住的那一步理顺，收益会延续到下一个月。", en: "This month suits repairing routines and workflows. Smoothing one recurring bottleneck pays off well into next month." },
    steady: { zh: "稳定交付比临时加码更重要，守住作息与节奏，月底回头看会更清楚哪里真正需要调整。", en: "Steady delivery matters more than bursts of effort. Keep your rhythm and you will see clearly what actually needs adjusting." },
    reset: { zh: "身体和日程都在提醒减负，这个月主动删掉一项长期挂着却并不必要的责任。", en: "Your body and calendar are asking for a lighter load. Drop one long-running obligation that no longer earns its place." },
  },
  7: {
    flow: { zh: "重要关系与合作关系本月更容易谈出实质结果，适合把口头默契落实成明确约定。", en: "Key relationships and partnerships may reach concrete ground this month. Turn verbal understanding into clear agreements." },
    steady: { zh: "把分工、边界与复盘时间写下来，关系会少很多靠猜的消耗。", en: "Put roles, boundaries and a check-in date in writing. That removes much of the guesswork from working together." },
    reset: { zh: "如果一段约定长期让你勉强，本月更适合认真重谈，而不是继续用沉默维持平衡。", en: "If an arrangement has long felt one-sided, this month is the time to renegotiate it honestly rather than keep silent." },
  },
  8: {
    flow: { zh: "共同资金、分成或一份托付可能迎来节点，本月把数字核对清楚比急着推进更稳妥。", en: "Shared funds, splits or a gesture of trust may reach a milestone. Verify the numbers before pushing ahead." },
    steady: { zh: "涉及协议与私密事务时，先补齐信息、再谈条件，能让本月少走回头路。", en: "For agreements and private matters, complete the picture before discussing terms, and you will avoid revisiting the same ground." },
    reset: { zh: "悬而未决的共享事务适合先按暂停，等事实与信任都到位后再做决定。", en: "A pending shared matter can wait. Let facts and trust both catch up before you decide." },
  },
  9: {
    flow: { zh: "这个月适合往远处看一点：一门课、一次旅行或一段跨领域的对话，可能改写下半年的思路。", en: "Look a little further this month: a course, a trip or a cross-field conversation may reshape how you think for the rest of the year." },
    steady: { zh: "把学习计划收窄到一个主题，用一个月读透一点，比收藏一堆方向更有用。", en: "Narrow your studies to one subject and go deep for a month, rather than bookmarking a dozen directions." },
    reset: { zh: "宏大计划容易盖过眼下的条件，先落回一件本月就能完成的小事，再谈远方。", en: "Big plans can outrun present conditions. Start with one thing finishable this month before looking further ahead." },
  },
  10: {
    flow: { zh: "工作成果本月更容易被关键的人看见，适合主动汇报一次，把做成的事讲得具体一点。", en: "Your work is more likely to reach the people who matter this month. Report once proactively and be specific about what you finished." },
    steady: { zh: "职业上的推进靠可预期的交付，守住两三个承诺，比争取一个头衔更能积累信任。", en: "Career progress rests on dependable delivery. Keeping two or three promises builds more trust than chasing a title." },
    reset: { zh: "外部评价本月不必照单全收，先分清事实与预期，再决定哪些意见值得采纳。", en: "You do not need to take every outside verdict at face value. Separate fact from expectation before deciding what to act on." },
  },
  11: {
    flow: { zh: "朋友与社群里可能藏着本月最有价值的引子，主动参与一次，比等机会上门更接近它。", en: "Friends and communities may hold the month's most useful lead. Show up once rather than waiting for an invitation to arrive." },
    steady: { zh: "不必照顾所有关系，挑两三段真正想维持的联络认真回应，质量胜过数量。", en: "You do not need to tend every connection. Give two or three you truly value a thoughtful reply; quality outweighs volume." },
    reset: { zh: "热闹里留一点距离，本月学会婉拒，反而能保住真正重要的精力。", en: "Keep some distance from the bustle. Practising a graceful no this month protects the energy that matters most." },
  },
  12: {
    flow: { zh: "本月适合把幕后准备做扎实，一个安静时的直觉可能是下个阶段真正的起点。", en: "Use this month to strengthen what happens behind the scenes. A quiet intuition may be the real starting point of the next phase." },
    steady: { zh: "把收尾、整理与复盘排进日程，月底的从容来自提前留出的缓冲。", en: "Schedule wrapping up, tidying and review. A calm month-end comes from the buffer you leave in advance." },
    reset: { zh: "疲惫感不是懒散，而是需要休整的信号，本月允许自己把恢复排在产出之前。", en: "Fatigue is not laziness but a signal to recover. Let restoration come before output at least once this month." },
  },
};

export const MONTHLY_ACTIONS: Record<number, BilingualText> = {
  1: { zh: "本月写下一句想以什么姿态开始下个月，放在看得见的地方。", en: "Write one sentence about how you want to enter next month and keep it where you can see it." },
  2: { zh: "核对一次固定支出，并为长期目标设一个每月固定额度。", en: "Review one recurring expense and set a monthly amount for a longer goal." },
  3: { zh: "把本月学到或听到的一个有用细节记进笔记，月底回看一次。", en: "Save one useful detail from a conversation or reading and revisit it at month's end." },
  4: { zh: "整理一处长期没动的空间，或提前约好一段居家休息时间。", en: "Clear one neglected corner or book an unhurried stretch of time at home." },
  5: { zh: "给纯粹的快乐排一次固定约会，不设任何产出要求。", en: "Put one purely playful date on the calendar with no output expected." },
  6: { zh: "选一个反复卡住的流程，只改其中一步并观察一个月。", en: "Pick one recurring bottleneck, change a single step and observe it for a month." },
  7: { zh: "把一段重要关系里的分工或边界写成可以核对的文字。", en: "Put one important agreement about roles or boundaries into words both sides can check." },
  8: { zh: "核对一项共同账目或协议，把数字与日期补充完整。", en: "Reconcile one shared account or agreement and fill in missing numbers and dates." },
  9: { zh: "选定一个主题，本月只读它、只讨论它，不另开新坑。", en: "Choose one subject to read and discuss this month, without opening a second one." },
  10: { zh: "本月主动汇报一次成果，用两句话讲清它解决了什么。", en: "Report one completed piece of work this month in two sentences, naming the problem it solved." },
  11: { zh: "给两位真正想维持的朋友各发一条具体的消息。", en: "Send one specific message to each of two friends you genuinely want to keep close." },
  12: { zh: "在日历上圈出一晚完全留白的时间，不排任何安排。", en: "Circle one completely blank evening on your calendar and leave it unscheduled." },
};

/** Five monthly segments (1–5, 6–10, 11–15, 16–20, 21–end), each anchored to real Moon transits. */
export const MONTHLY_SEGMENT_NOTES: Record<number, Record<"flow" | "steady" | "reset", BilingualText>> = {
  1: {
    flow: { zh: "开场几天更适合亮出想法，先迈一小步，后面的回应会帮你看清方向。", en: "The opening days favour showing your hand. One small move now will bring replies that clarify the direction." },
    steady: { zh: "月初先定下自己的节奏，不必立刻回应所有新邀约。", en: "Set your own cadence before answering every new invitation at the start of the month." },
    reset: { zh: "若开局略显拥挤，先留出缓冲，再决定把精力给谁。", en: "If the opening feels crowded, leave a buffer before deciding where your energy goes." },
  },
  2: {
    flow: { zh: "这一段适合把资源、报价或实际条件摊开谈，数字越清楚越容易推进。", en: "This stretch suits talking through resources, quotes and real terms. Clear numbers make progress easier." },
    steady: { zh: "把已有安排核对一遍，稳住基本盘比临时加码更有收获。", en: "Check what is already in place. Holding your baseline beats adding something new in a hurry." },
    reset: { zh: "遇到冲动决定时先缓一缓，这段时间的耐心比速度值钱。", en: "Pause before impulsive decisions; patience is worth more than speed during these days." },
  },
  3: {
    flow: { zh: "一段对话或短途往来可能带出有用线索，记得把关键细节随手记下。", en: "A conversation or short journey may surface a useful lead. Jot down the detail worth keeping." },
    steady: { zh: "把要沟通的事整理成要点，集中说清，比零散回复更省力气。", en: "Sort what you need to communicate into a few points and say it in one clear pass." },
    reset: { zh: "消息变多时少开几个窗口，把一句话讲完整比回十条碎片更有用。", en: "As messages multiply, close a few tabs. Finishing one thought beats ten fragmented replies." },
  },
  4: {
    flow: { zh: "居所与熟悉的安排容易理顺，把身边空间收拾妥帖会带来踏实感。", en: "Home and familiar arrangements fall into place. Setting your immediate space in order brings a grounded feeling." },
    steady: { zh: "这段适合确认家与工作之间的边界，提前说清能省下不少来回。", en: "Use these days to confirm the line between home and work; saying it early saves going back and forth." },
    reset: { zh: "旧话题可能又被提起，先听懂对方在意什么，再决定要不要当场回应。", en: "An older topic may return. Listen for what matters to the other person before responding on the spot." },
  },
  5: {
    flow: { zh: "创作与相聚的兴致在抬头，给一个纯粹好玩的念头留出整块时间。", en: "Creativity and the wish to gather both rise. Give one playful idea an uninterrupted block of time." },
    steady: { zh: "一次轻松的相处可能比严肃谈话更贴近彼此，先约见面就好。", en: "A light gathering may bring you closer than a serious talk. Simply meet first." },
    reset: { zh: "别把休息排成任务，允许自己这几天什么都不必产出。", en: "Do not schedule rest as a task. Let yourself produce nothing for a few days." },
  },
  6: {
    flow: { zh: "手头事务容易逐件理顺，先清掉最卡流程的那一步，其余会跟着松动。", en: "Tasks line up more easily. Clear the one step that blocks the flow and the rest tends to loosen." },
    steady: { zh: "照熟悉的节奏做完一轮，比中途换方法更稳，也更容易看出问题在哪。", en: "Complete one round in a familiar cadence; it is steadier than switching methods and reveals the real friction." },
    reset: { zh: "身体与日程都在提示放慢，删掉一项非必要安排比硬撑更明智。", en: "Body and calendar both ask for a slower pace. Dropping one optional item is wiser than forcing everything in." },
  },
  7: {
    flow: { zh: "一对一的关系里更容易听到坦诚回应，适合把彼此的期待说具体。", en: "One-to-one exchanges invite frank replies. Make expectations concrete rather than implied." },
    steady: { zh: "合作上的分工与边界值得写下来，别让默契停留在猜测里。", en: "Put roles and boundaries in writing so cooperation does not rest on guesswork." },
    reset: { zh: "若某个约定让你勉强，这段更适合重新协商，而不是继续沉默。", en: "If an arrangement feels one-sided, renegotiate it now rather than keeping silent." },
  },
  8: {
    flow: { zh: "共同资源或分成可能迎来节点，把数字和约定落到纸面再往前走。", en: "Shared resources or splits may reach a milestone. Put numbers and terms on paper before moving on." },
    steady: { zh: "涉及共同账目与私密话题，先把信息补齐，再谈下一步。", en: "For shared accounts and private matters, complete the information before discussing next steps." },
    reset: { zh: "悬而未决的共享事务可以再等一等，等事实更清楚时决定更从容。", en: "A pending shared matter can wait a little longer; clearer facts make the decision calmer." },
  },
  9: {
    flow: { zh: "一段阅读、课程或跨领域交流可能把卡住的思路打开，值得顺着多走一步。", en: "A book, course or cross-field exchange may unlock a stuck thought. Follow it one step further." },
    steady: { zh: "把想学的收窄到一个主题，深入一点，比同时铺开几个计划更有用。", en: "Narrow your learning to one subject and go deeper than collecting several plans at once." },
    reset: { zh: "对未来的想象容易飘远，先落回一个这几天就能完成的小动作。", en: "Future plans may drift ahead of the present. Bring them back to one small step finishable in these days." },
  },
  10: {
    flow: { zh: "做成的事更容易被看见，适合用一两句话讲清它解决了什么问题。", en: "Completed work is easier to notice. Explain in a sentence or two what problem it solved." },
    steady: { zh: "守住一个交付承诺，比临时争取新名头更能积累长期的信任。", en: "Keeping one delivery promise builds more lasting trust than chasing a new title." },
    reset: { zh: "外部评价不必全盘接收，先分清事实与别人的预期。", en: "You do not need to absorb every outside opinion. Separate fact from expectation first." },
  },
  11: {
    flow: { zh: "朋友或社群里可能传来一个具体机会，主动回一句比被动等待更接近它。", en: "Friends or a community may pass along a concrete opening. A warm reply gets you closer than waiting." },
    steady: { zh: "挑一个真正想维持的联络认真回应，关系不必天天升温。", en: "Give one connection you truly value a thoughtful reply; relationships do not need daily warmth." },
    reset: { zh: "热闹之外留一点距离，并非每一份邀约都值得答应。", en: "Keep a little distance from the bustle. Not every invitation deserves a yes." },
  },
  12: {
    flow: { zh: "安静时一个被忽略的念头会变清楚，先记下来，不必急着解释。", en: "In quiet, an overlooked idea becomes clear. Write it down before trying to explain it." },
    steady: { zh: "幕后整理与复盘比台前表现更有价值，留一段独处给下一段安排。", en: "Behind-the-scenes review matters more than visibility. Keep some solitude for what comes next." },
    reset: { zh: "疲惫是真实的信号，把这段留给休息，能等的事明天再处理。", en: "Fatigue is a real signal. Give these days to rest and leave what can wait until tomorrow." },
  },
};
