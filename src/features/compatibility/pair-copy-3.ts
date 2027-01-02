import type { PairCopy } from "./pair-copy-1";

/**
 * Part 3: Leo–Pisces, Virgo × 6, Libra × 5, Scorpio × 4,
 * Sagittarius × 3, Capricorn × 2, Aquarius–Pisces.
 * Sun-sign pairings are a cultural lens, never a forecast or a compatibility verdict.
 */
export const PAIR_COPY_3: Record<string, Record<"en" | "zh", PairCopy>> = {
  "leo-pisces": {
    en: {
      title: "Leo & Pisces Compatibility: Warm Light and Deep Feeling | Vorunea",
      description: "Fire beside water: generous presence meets a sensitive, imaginative heart. Read how warmth and empathy can hold each other, where pride and mood drift apart, and what steadiness looks like.",
      click: "Leo's open affection gives Pisces a sense of being safely chosen, while Pisces's tenderness reminds Leo that being seen is also about being understood. Creative and quiet moments both come easily.",
      friction: "Leo likes clear appreciation and a visible return on their warmth; Pisces may withdraw into mood or soften the truth to protect the peace. Pride on one side and unspoken hurt on the other can leave both guessing.",
      practice: "Let Leo say plainly what would make them feel loved, and let Pisces name one feeling a day before it turns into silence.",
    },
    zh: {
      title: "狮子座与双鱼座配对：暖光与深情 | Vorunea",
      description: "火象挨着水象：大方的在场遇上敏感丰沛的心。看温度与共情怎样互相托住、自尊与心绪何时错开，以及踏实感长什么样。",
      click: "狮子坦荡的偏爱让双鱼有「被稳稳选中」的安心，双鱼的细腻也让狮子明白：被看见不只是被围观，更是被读懂。一起创作或一起安静待着都很自然。",
      friction: "狮子希望自己的热忱得到清楚、可见的回应，双鱼却可能退进情绪里，或为了不扫兴把真话放软。一边端着自尊，一边把委屈收着，两个人各自猜了很久。",
      practice: "狮子直接说清「怎样做会让我觉得被爱」，双鱼每天说出一个真实感受，不让它先攒成沉默。",
    },
  },
  "virgo-libra": {
    en: {
      title: "Virgo & Libra Compatibility: Precision Beside Proportion | Vorunea",
      description: "Adjacent signs: one fixes the details, one weighs the balance. Explore how craft and diplomacy complement each other, where standards and tact collide, and how to decide without endless revision.",
      click: "Virgo catches what would break; Libra catches who would be affected. Together they can refine a plan until it is both workable and considerate, which is a rare combination.",
      friction: "Virgo's direct corrections can feel sharp to Libra, while Libra's desire to keep everyone comfortable can look like avoiding the real issue. Both may polish a decision long past the point of usefulness.",
      practice: "Separate the draft from the verdict: allow unlimited editing in the draft window, then close it at a fixed time and choose the best available option.",
    },
    zh: {
      title: "处女座与天秤座配对：精度与分寸相邻 | Vorunea",
      description: "相邻的两个星座：一个抠细节，一个称两边。看手艺与得体怎样互补、标准与圆融在哪儿相碰，以及怎样不无限修订地做决定。",
      click: "处女座提前拦住会出问题的地方，天秤看见这件事会落到谁身上。两个人一起打磨，方案既能跑得通，也不至于生硬，这种搭配其实不多见。",
      friction: "处女座直截了当的修改，天秤听着可能有点扎；天秤想让各方都舒服，又容易被处女座看成回避真正的问题。两个人都可能把方案润色到早就超过必要的程度。",
      practice: "把「草稿期」和「定稿」分开：草稿期内随便改，到固定时间就收口，在现有选项里选一个最好的，不再回头重磨。",
    },
  },
  "virgo-scorpio": {
    en: {
      title: "Virgo & Scorpio Compatibility: Two Investigators of Detail | Vorunea",
      description: "Earth and water, both allergic to sloppiness. See how method and depth make a formidable pair, where critique turns into suspicion, and how to keep precision from becoming a permanent audit.",
      click: "Neither accepts 'probably fine' as an answer. Virgo notices the inconsistency in the process; Scorpio notices what is missing underneath. Work, research and honest conversations gain real depth together.",
      friction: "Virgo tends to name the flaw plainly and move on; Scorpio tends to wonder what the flaw implies. A practical remark can be read as a probe, and Scorpio's silence can feel like a withheld verdict.",
      practice: "State the difference between a factual fix and a deeper concern out loud, and agree that not every discrepancy needs a theory behind it.",
    },
    zh: {
      title: "处女座与天蝎座配对：两个较真的人 | Vorunea",
      description: "土象与水象，都不接受「大概没问题」。看章法与深度怎样成事、挑错何时滑成试探，以及怎样不让严谨变成常年审计。",
      click: "一句「应该没事」在两个人这儿都过不了关：处女座看见流程里前后不一致的地方，天蝎留意底下缺了哪一块。一起做事、查证或认真谈话，深度往往比单独时多出一层。",
      friction: "处女座习惯把问题点出来然后翻篇，天蝎却会顺着想「这说明什么」。一句就事论事的提醒可能被读成盘问，天蝎的沉默又像是压着一个没宣布的结论。",
      practice: "开口时先分清「这是要改的事实」还是「这是更深的顾虑」；也约好不是每一处出入背后都非得有一套解释。",
    },
  },
  "virgo-sagittarius": {
    en: {
      title: "Virgo & Sagittarius Compatibility: The Checklist and the Compass | Vorunea",
      description: "Opposite signs: one refines the step, one questions the whole map. Read how skepticism and vision can sharpen each other, where enthusiasm and caution rub, and how to travel without a spreadsheet.",
      click: "Sagittarius widens the frame and asks whether the goal is even worth the climb; Virgo makes sure the bag is packed and the plan can survive contact with the road. One gives meaning, the other gives feasibility.",
      friction: "Virgo hears big-picture talk as ignoring the practical cost; Sagittarius hears detailed planning as shrinking the adventure. Both can be right at once, yet end up talking past each other.",
      practice: "Let Sagittarius choose the destination and Virgo choose the three non-negotiable preparations, then leave the rest of the trip deliberately unscripted.",
    },
    zh: {
      title: "处女座与射手座配对：清单与罗盘 | Vorunea",
      description: "相对的两个星座：一个打磨脚下这一步，一个质疑整张地图。看审慎与视野怎样互相磨亮、热情与顾虑在哪儿擦碰，以及怎样不带着表格去远行。",
      click: "射手把边框拉开，先问「这个目标值不值得爬」；处女座则确认行李齐了、计划在路上真能用。一个给意义，一个给可行性，缺了谁都容易走偏。",
      friction: "处女座听宏大的设想像「没算代价」，射手听细密的筹备像「把冒险缩水了」。两个人可能都对，却总在两条不同频道上各说各话。",
      practice: "目的地交给射手选，三条不可省略的准备交给处女座定，其余行程刻意不写死，给路上留白。",
    },
  },
  "virgo-capricorn": {
    en: {
      title: "Virgo & Capricorn Compatibility: Standards With Staying Power | Vorunea",
      description: "Two earth signs who believe quality is built, not declared. Explore this dependable pairing, where self-criticism and duty can get heavy, and how to let a finished thing be finished.",
      click: "Both are content to do the unglamorous work that makes a result last. Virgo improves the method; Capricorn keeps the timeline and the standard intact over years. Very little here relies on mood.",
      friction: "The shared high bar can turn into a harsh internal audit. Capricorn measures worth by output, Virgo by flawlessness, and rest can feel like an indulgence neither is quite allowed to take.",
      practice: "Set an explicit 'declared done' point for every project, and mark one hour of rest on the calendar as a commitment rather than a leftover.",
    },
    zh: {
      title: "处女座与摩羯座配对：有耐力的标准 | Vorunea",
      description: "两个土象，都信质量是做出来的、不是喊出来的。看这份可靠、自我要求与责任何时变沉，以及怎样让一件做完的事真的算完。",
      click: "两个人都肯做那些不闪光、却让结果经得起时间的事：处女座把方法改顺，摩羯把节奏与标准守上几年。这里的稳定不太依赖情绪好坏。",
      friction: "共同的高标准容易变成一场不停的内部审查：摩羯拿产出来衡量自己，处女座拿有没有瑕疵来衡量，休息反倒像一件谁都不太敢批准的奢侈事。",
      practice: "每个项目开工时就写明「到此宣布完成」的界线，再把一小时休息当作正式约定写进日历，不当成有空才做的事。",
    },
  },
  "virgo-aquarius": {
    en: {
      title: "Virgo & Aquarius Compatibility: The System and the Exception | Vorunea",
      description: "One refines what exists, one asks why it exists at all. Read how practicality and originality can check each other, where 'too rigid' and 'too abstract' get traded, and how to test an odd idea well.",
      click: "Aquarius spots the assumption everyone else stopped questioning; Virgo turns the resulting idea into something testable and maintainable. Between them, innovation has a better chance of actually surviving.",
      friction: "Virgo may hear unconventional proposals as impractical noise; Aquarius may hear methodical checking as resistance to change. Neither is wrong about the risk, but they defend opposite sides of it.",
      practice: "Give every unusual idea a small, low-cost pilot with one measurable outcome, so Aquarius gets experimentation and Virgo gets evidence.",
    },
    zh: {
      title: "处女座与水瓶座配对：体系与例外 | Vorunea",
      description: "一个把现有的打磨顺，一个追问它当初为何存在。看务实与创见怎样互相校准、「太死板」与「太悬空」怎么来回，以及怎样好好试验一个怪点子。",
      click: "水瓶能指出大家早就不再追问的那个默认前提，处女座则把由此冒出的新想法变成可检验、可长期维护的东西。两边一搭，创见真活下来的概率高了不少。",
      friction: "处女座可能把不循常规的方案听成不切实际的噪音，水瓶则可能把层层核对听成抗拒改变。两个人各自守住的风险其实都真实，只是站在相反的两头。",
      practice: "给每个不寻常的想法配一个低成本小试点和一个可量化的观察点：水瓶拿到试验空间，处女座拿到证据。",
    },
  },
  "virgo-pisces": {
    en: {
      title: "Virgo & Pisces Compatibility: Order Beside Imagination | Vorunea",
      description: "Opposite signs on the same axis: one sorts the details, one senses the whole. See how precision and empathy can complete each other, where practical notes land as cold, and how to make room for both.",
      click: "Pisces brings the feeling, the story and the possibility; Virgo gives it shape, timing and a way to actually reach someone. One supplies the soul of an idea, the other its working hands.",
      friction: "Virgo's factual correction can feel chilly to Pisces, who was sharing something tender; Pisces's vagueness can feel slippery to Virgo, who wants a clear plan. Both are trying to protect something valuable.",
      practice: "When receiving Pisces's idea, reflect the feeling before naming the logistics; when offering details, ask first whether the moment is for structure or simply for company.",
    },
    zh: {
      title: "处女座与双鱼座配对：条理挨着想象 | Vorunea",
      description: "同轴相对：一个把细节理顺，一个先感到整体。看严谨与共情怎样互相补全、务实提醒何时显得冷，以及怎样给两边都留位置。",
      click: "双鱼带来感受、故事与可能性，处女座给它形状、节奏和真能送到人面前的路径。一个出念头里的魂，一个出把它做成的手。",
      friction: "双鱼分享的是一份柔软，处女座却先纠正事实，听着就凉了；处女座想要清晰安排，双鱼的表述又显得飘忽。两个人其实都在护着各自珍视的东西。",
      practice: "听到双鱼的念头时，先接住那份感受再谈执行；给细节之前先问一句：这会儿是要一起理清楚，还是只想有人陪着。",
    },
  },
  "libra-scorpio": {
    en: {
      title: "Libra & Scorpio Compatibility: Diplomacy Meets Depth | Vorunea",
      description: "Adjacent signs with very different ideas of honesty. Explore how grace and intensity can coexist, where keeping the peace and telling the truth pull apart, and what a fair repair looks like.",
      click: "Libra helps Scorpio's strong feelings find a form that can be shared without burning the room; Scorpio gives Libra a reason to go past pleasantness into something genuinely intimate.",
      friction: "Libra smooths over a tense moment to restore balance; Scorpio would rather name the uncomfortable thing once and have it done with. Politeness can read as hiding, and intensity can read as too much.",
      practice: "Set a rule that a difficult topic gets a calm, contained time — not aired in public, and not tucked away indefinitely.",
    },
    zh: {
      title: "天秤座与天蝎座配对：分寸遇上深度 | Vorunea",
      description: "相邻两个星座，对「诚实」的定义很不一样。看体面与浓度怎样共处、维持和气与讲真话何时拉扯，以及体面的修复长什么样。",
      click: "天秤帮天蝎把强烈的感受整理成能说出口、又不至于烧掉全场的形式；天蝎则让天秤有理由越过客套，走到真正靠近的地方。",
      friction: "天秤习惯先把气氛抹平，天蝎却宁愿把难堪的话当面说清一次就翻篇。客气容易被读成藏话，浓度又容易被读成过火。",
      practice: "约一条规则：难谈的话题给一段平静、有边界的时间——不当众摊开，也不无限期收进抽屉。",
    },
  },
  "libra-sagittarius": {
    en: {
      title: "Libra & Sagittarius Compatibility: Good Taste and Big Questions | Vorunea",
      description: "Air and fire, both fond of ideas and company. Read the easy optimism here, where fairness and freedom ask different things, and how to choose a path without keeping every door open.",
      click: "Conversations range widely and stay light. Libra refines the social texture; Sagittarius brings the sense that there is a bigger world outside the current arrangement. Together they are curious about people and places alike.",
      friction: "Libra wants mutual consideration before a move; Sagittarius wants room to follow an opportunity without a committee. One experiences the other's flexibility as indecision, the other as a brake.",
      practice: "Agree on which decisions require both people's yes and which can be made independently, then actually enjoy the freedom that boundary creates.",
    },
    zh: {
      title: "天秤座与射手座配对：好品味与大问题 | Vorunea",
      description: "风象与火象，都爱观点与陪伴。看这份轻松的乐观、公平与自由各要什么，以及怎样不必把所有门都留着也能选一条路。",
      click: "话题铺得开，气氛也不沉：天秤把相处的分寸磨得舒服，射手提醒彼此还有更大的世界在门外。两个人对人和对远方都保着一份好奇。",
      friction: "天秤希望行动前先顾及双方感受，射手则想抓住机会就走、不必先开会。一方把对方的弹性读成犹豫，另一方把这份慎重读成刹车。",
      practice: "分清哪些决定必须两个人都点头、哪些可以各自拍板；边界定清之后，再安心享受那份自由。",
    },
  },
  "libra-capricorn": {
    en: {
      title: "Libra & Capricorn Compatibility: Balance With a Backbone | Vorunea",
      description: "Cardinal air and cardinal earth: one weighs the room, one sets the course. See how fairness and structure can steady each other, where diplomacy and decisiveness clash, and how to share the final word.",
      click: "Capricorn gives Libra's considered plans a spine and a deadline; Libra gives Capricorn's ambition a wider view of the people it touches. Together they can negotiate firmly without losing proportion.",
      friction: "Libra keeps consulting; Capricorn has already decided and wants to move. One calls the other cold, the other calls the first evasive, and both are actually trying to act responsibly.",
      practice: "Give Libra a defined consultation window, then let Capricorn call the decision — with a short, agreed checkpoint afterwards to adjust if it lands badly.",
    },
    zh: {
      title: "天秤座与摩羯座配对：有骨头的平衡 | Vorunea",
      description: "开创风象与开创土象：一个称量全场，一个定下方向。看公平与结构怎样互相稳住、周全与果断在哪儿顶上，以及最后那句话归谁说。",
      click: "摩羯给天秤反复权衡过的方案装上脊梁和截止日，天秤则让摩羯的目标看见它会落到哪些人身上。两个人一起谈判，既有力度，也不失分寸。",
      friction: "天秤还在征询，摩羯已经拍板要动；一个容易觉得对方「太硬」，另一个容易觉得「总在绕」。其实两边都在认真负起责任，只是顺序不同。",
      practice: "给天秤一段明确的征询期，到点由摩羯定夺；同时约好之后留一个简短复盘点，若落地效果不好可以调整。",
    },
  },
  "libra-aquarius": {
    en: {
      title: "Libra & Aquarius Compatibility: Fairness and Fresh Thinking | Vorunea",
      description: "Two air signs drawn to ideas, people and a better arrangement. Explore their easy intellectual rhythm, where politeness and principle part ways, and how to turn talk into one real change.",
      click: "Both enjoy exchanging perspectives without taking it personally. Libra makes the room pleasant; Aquarius asks whether the room was designed well in the first place. Together they can imagine and negotiate something new.",
      friction: "Libra cares about smoothness and mutual comfort; Aquarius cares about being right about the principle, even if it ruffles people. A discussion can stall between 'let's not make it awkward' and 'the default is actually wrong'.",
      practice: "Pick one small change that matters to both, try it for two weeks, and review it together — less theory, one lived result.",
    },
    zh: {
      title: "天秤座与水瓶座配对：公平与新想法 | Vorunea",
      description: "两个风象，都爱观点、人群和「能不能换种更好的安排」。看脑力上的合拍、客气与原则何时分道，以及怎样把谈论变成一次真实改动。",
      click: "两个人都乐于交换视角，也不轻易把分歧当人身攻击：天秤让场面舒服，水瓶追问这个场面当初是不是设计得就有问题。一起既想得出新东西，也谈得拢怎么落地。",
      friction: "天秤在意气氛平顺、彼此不尴尬，水瓶在意原则本身对不对，哪怕话说得不太讨喜。讨论容易卡在「别弄得难看」与「默认设置本来就有问题」之间。",
      practice: "共同挑一件不大但对双方都有意义的小改动，试两周再一起回看：少一点推演，多一个真实结果。",
    },
  },
  "libra-pisces": {
    en: {
      title: "Libra & Pisces Compatibility: Grace Beside Compassion | Vorunea",
      description: "Air and water: one seeks harmony, one feels the undercurrent. Read the tenderness here, where conflict gets avoided by both, and how to keep kindness from swallowing a real need.",
      click: "Both are gentle with people and alert to atmosphere. Libra gives Pisces a sense of ease and beauty; Pisces gives Libra a depth that makes politeness feel less like a performance.",
      friction: "Neither is eager to name a hard thing directly. Libra smooths the surface to keep balance; Pisces softens or postpones it to avoid hurting anyone, so the actual issue can float indefinitely without a decision.",
      practice: "Once a week, name one small preference out loud with no apology attached — 'I'd rather...' is a complete sentence, not a disturbance.",
    },
    zh: {
      title: "天秤座与双鱼座配对：体面挨着慈悲 | Vorunea",
      description: "风象与水象：一个求和谐，一个感暗流。看这份温柔、两个人都避开冲突时会怎样，以及怎样不让和气把真实需要吞掉。",
      click: "两个人都待人和气，也对气氛格外敏锐：天秤给双鱼松弛与美感，双鱼给天秤一层深度，让体面不再像一场表演。",
      friction: "谁都不太愿意先把难事点破：天秤抹平表面以维持平衡，双鱼把话放软或往后放以免伤人，结果真正的问题一直悬着，迟迟没有落点。",
      practice: "每周说出一个带明确偏好的小要求，不先道歉——「我更想……」本身就是一句完整的话，不是在打扰谁。",
    },
  },
  "scorpio-sagittarius": {
    en: {
      title: "Scorpio & Sagittarius Compatibility: Intensity and Open Skies | Vorunea",
      description: "Adjacent signs with opposite comfort zones: one goes deep, one goes far. See how loyalty and candour can balance, where a blunt remark cuts deep, and how to give both truth and room.",
      click: "Scorpio gives Sagittarius's wide searches a place that stays; Sagittarius gives Scorpio's intensity a lighter, wider context. Together they can be both honest and curious without either shrinking the other.",
      friction: "Sagittarius speaks plainly and moves on; Scorpio remembers the tone and asks what was really meant. What feels like refreshing candour to one can feel like a careless strike to the other.",
      practice: "Pair big, honest sentences with a brief check-in — 'I'm saying this plainly because I trust you, not because I'm walking away' — so honesty lands as closeness.",
    },
    zh: {
      title: "天蝎座与射手座配对：深潜与开阔 | Vorunea",
      description: "相邻两个星座，舒服区正好相反：一个往深走，一个往远走。看忠诚与坦率怎样互补、一句直话为何会扎得深，以及怎样同时给真话和空间。",
      click: "天蝎给射手广漫游荡一个愿意留下来的地方，射手给天蝎的浓度打开一层更轻、更宽的视野。两个人可以既说得真，又不把对方压小。",
      friction: "射手说完就翻篇，天蝎却会记住语气、追问「到底什么意思」。在一方看来是痛快坦诚，在另一方听来可能是不经意的一记重话。",
      practice: "直说之后补一句校准：「我这么说是因为信任你，不是准备走开」，让坦率落在靠近上，而不是落在伤上。",
    },
  },
  "scorpio-capricorn": {
    en: {
      title: "Scorpio & Capricorn Compatibility: Depth With Discipline | Vorunea",
      description: "Water and earth, both serious about what lasts. Explore the quiet strength here, where control and secrecy can compound, and how to let trust be built rather than tested forever.",
      click: "Neither treats commitments lightly. Capricorn's steady, visible follow-through gives Scorpio something real to trust; Scorpio's depth gives Capricorn's long plans an emotional stake worth protecting.",
      friction: "Both are comfortable holding cards close. Scorpio tests before revealing; Capricorn withholds until the result is certain. A relationship can become very efficient and very guarded at the same time.",
      practice: "Volunteer one small, genuine vulnerability or uncertainty each week — not a grand confession, just enough to keep the channel alive before it turns into a test.",
    },
    zh: {
      title: "天蝎座与摩羯座配对：深度配上自律 | Vorunea",
      description: "水象与土象，都认真对待能长久的东西。看这份安静的力度、掌控与藏话如何叠加，以及怎样让信任被建起来而不是被一直考验。",
      click: "两个人都不会轻许承诺：摩羯看得见的稳定兑现，给了天蝎可以真正放下的依据；天蝎的深度，则让摩羯的长线计划有了值得守护的情感分量。",
      friction: "两个人都习惯把牌捏在手里：天蝎先验证再交心，摩羯等结果确定才开口。关系可能同时变得很稳、也很设防，什么都没出岔子，却也没人先亮出软处。",
      practice: "每周主动交出一点真实的犹豫或小脆弱，不必是盛大坦白，只要够让这条通道一直开着，不走到靠试探才肯说话的地步。",
    },
  },
  "scorpio-aquarius": {
    en: {
      title: "Scorpio & Aquarius Compatibility: Depth and Detachment | Vorunea",
      description: "Fixed water and fixed air: one wants total intimacy, one guards independence. Read the magnetic difference here, where privacy and loyalty clash, and how to define closeness without losing either self.",
      click: "Aquarius is one of the few signs Scorpio cannot read immediately, which can be intriguing; Scorpio's intensity can pull Aquarius out of pure theory into something felt. Both value loyalty, just in very different forms.",
      friction: "Scorpio wants exclusivity and full disclosure; Aquarius wants space, friends and the right to keep certain inner rooms. One calls it secrecy, the other calls it suffocation, and both are defending something real.",
      practice: "Define loyalty behaviourally instead of emotionally — what each person will actually do to protect the bond — and agree on what each keeps private without treating it as a threat.",
    },
    zh: {
      title: "天蝎座与水瓶座配对：深潜与抽离 | Vorunea",
      description: "固定水象与固定风象：一个要彻底靠近，一个护住独立。看这份难以一眼看穿的吸引、私密与忠诚怎么撞上，以及怎样定义亲密而不丢掉自己。",
      click: "水瓶是天蝎少有的、不能一眼读透的人，这份不好归类反而有吸引力；天蝎的浓度也常把水瓶从纯理论里拉进真实感受。两个人都重忠诚，只是形式相去甚远。",
      friction: "天蝎要的是排他与第一手坦白，水瓶要的是空间、朋友和几间不必打开的心里房间。一方称之为藏，另一方称之为闷，双方守的其实都是真实的需要。",
      practice: "别用感觉定义忠诚，改用具体行为：各自愿做什么来护住这段关系；同时明确哪些领域留给个人，不把「不披露」自动当成威胁。",
    },
  },
  "scorpio-pisces": {
    en: {
      title: "Scorpio & Pisces Compatibility: Two Kinds of Deep Water | Vorunea",
      description: "Water signs who know unspoken intensity well. Explore the emotional closeness here, where shared moods can get too heavy, and how to keep devotion from turning into a closed loop.",
      click: "Both are comfortable with silence, subtext and loyalty that does not need announcing. Scorpio gives Pisces a steady depth to lean on; Pisces softens Scorpio's guard without asking them to explain it first.",
      friction: "Scorpio wants to get to the bottom of a feeling; Pisces may prefer to let it move through and dissolve. One can feel like pressure, the other like drifting, and both may carry more than they say.",
      practice: "Let one hard conversation stay open without requiring a final verdict, and bring in one ordinary, light ritual each week so depth is not the only mode.",
    },
    zh: {
      title: "天蝎座与双鱼座配对：两种深水 | Vorunea",
      description: "两个水象，都熟悉不用明说的浓度。看这份贴近、共同情绪何时变得太沉，以及怎样不让深情变成一个封闭循环。",
      click: "两个人都自在地待在沉默、潜台词和不必宣告的忠诚里：天蝎给双鱼一处可依靠的深，双鱼则不用先解释就替天蝎松了那层防备。",
      friction: "天蝎想把一份情绪追到底，双鱼更愿意让它流过去、慢慢化开。一个觉得被紧逼，一个觉得太飘忽；两个人都可能默默多扛了一些，却没讲出来。",
      practice: "允许一次难谈的话题留着不急着下结论，再每周固定安排一件轻快平常的小仪式，让「深」不必成为唯一的相处模式。",
    },
  },
  "sagittarius-capricorn": {
    en: {
      title: "Sagittarius & Capricorn Compatibility: The Horizon and the Mountain | Vorunea",
      description: "Adjacent signs with opposite time horizons. See how adventure and endurance can make a plausible team, where urgency and caution argue, and how to set a goal neither resents.",
      click: "Sagittarius sees the possibility and lifts the ceiling; Capricorn turns it into a sequence of steps that actually gets walked. One keeps the plan from becoming narrow, the other keeps it from staying a fantasy.",
      friction: "Sagittarius feels slowed down by rules and review; Capricorn feels exposed by last-minute changes. Both are managing risk, just in opposite directions — one by staying open, the other by preparing.",
      practice: "Set one fixed deadline and one fixed budget, then leave the route between them entirely open for Sagittarius to improvise.",
    },
    zh: {
      title: "射手座与摩羯座配对：地平线与山巅 | Vorunea",
      description: "相邻两个星座，时间视野正相反。看冒险与耐力怎样组成靠谱搭档、急与稳在哪儿争执，以及怎样定一个谁都不委屈的目标。",
      click: "射手先看见可能性、把天花板抬高，摩羯把它拆成真能一步一步走完的路。一个不让计划变窄，一个不让计划只停在想象里。",
      friction: "射手被流程和复核拖慢，摩羯被临时改动弄得没底。两个人其实都在管理风险，只是方向相反：一个靠保持开放，一个靠提前备好。",
      practice: "只定死一个截止日和一个预算，中间怎么走全部留给射手即兴发挥，摩羯则不必为每一步都预先买好保险。",
    },
  },
  "sagittarius-aquarius": {
    en: {
      title: "Sagittarius & Aquarius Compatibility: Freedom With a Shared Frame | Vorunea",
      description: "Fire and air, both allergic to small horizons. Read how range and originality feed each other, where independence turns into distance, and how to keep a promise in an open arrangement.",
      click: "Neither needs the other's permission to be curious. Sagittarius brings appetite for the world; Aquarius brings a different map of how people and systems could work. Time together is rarely dull or possessive.",
      friction: "Both are fluent in leaving and reluctant to be pinned down. A plan made together can be quietly overtaken by a new trip, idea or community, and 'I'll let you know' may replace a clear commitment.",
      practice: "Keep one recurring, non-negotiable shared slot in the week, and give any change of plan a concrete alternative date rather than an open-ended 'soon'.",
    },
    zh: {
      title: "射手座与水瓶座配对：自由里的共同约定 | Vorunea",
      description: "火象与风象，都不耐烦窄小的地平线。看广度与创见怎样互相喂养、独立何时滑成距离，以及开放式相处里承诺怎么算数。",
      click: "谁都不必等谁批准才去好奇：射手带来对世界的胃口，水瓶带来另一套关于人与系统可以怎么运转的地图。相处不沉闷，也不带占有感。",
      friction: "两个人都擅长抽身，也都不爱被固定住：一起定下的计划，容易被新的远行、念头或社群悄悄顶掉；「回头再说」有时就替掉了明确的约定。",
      practice: "每周锁一个固定、不轻易改动的共处时段；若真要调整，就给一个具体的新日期，而不是留一句没有下文的「改天」。",
    },
  },
  "sagittarius-pisces": {
    en: {
      title: "Sagittarius & Pisces Compatibility: Wide Horizons, Soft Edges | Vorunea",
      description: "Adjacent signs: one goes out to see, one goes inward to feel. Explore how adventure and empathy can enrich each other, where candour lands too hard, and how to make room for both moods.",
      click: "Sagittarius brings Pisces news from the wider world and a little courage to name a wish out loud; Pisces gives Sagittarius a softer place to land when the optimism meets a difficult day.",
      friction: "Sagittarius's blunt honesty can feel rough to a feeling-led partner, while Pisces's shifts of mood and indirect 'no' can leave Sagittarius unsure where they stand. One calls it frankness, the other calls it carelessness.",
      practice: "Ask for the real answer twice: once with 'be completely honest with me', and once with 'tell me gently' — then honour whichever register was requested.",
    },
    zh: {
      title: "射手座与双鱼座配对：宽远与柔软 | Vorunea",
      description: "相邻两个星座：一个往外看世界，一个往里感受。看远行与共情怎样互相丰富、直话何时落得太重，以及怎样给两种心绪都留位置。",
      click: "射手从更大的世界带回见闻，也帮双鱼把心愿更敢说出口；等乐观遇上难熬的一天，双鱼又给射手一处不必硬撑的柔软落点。",
      friction: "射手的坦率对凭感受生活的双鱼可能显得太粗，双鱼随情绪起伏、把「不」说得含糊，又让射手摸不清立场。一个叫它直白，另一个叫它不顾及。",
      practice: "要真实答案时先把语气说清楚：一次讲「请完全直说」，一次讲「请说得温和一点」，然后按对方选的频道来接。",
    },
  },
  "capricorn-aquarius": {
    en: {
      title: "Capricorn & Aquarius Compatibility: Structure and the Next Idea | Vorunea",
      description: "Adjacent signs sharing ambition but not method. See how the ladder and the prototype can serve each other, where tradition and experiment clash, and how to share a long project without a standoff.",
      click: "Capricorn gives Aquarius's unconventional ideas a schedule and a way to be taken seriously; Aquarius keeps Capricorn's long climb from becoming a purely inherited script. Together they can modernise something durable.",
      friction: "Capricorn trusts what has been proven; Aquarius trusts what has not been tried yet. One hears 'reckless', the other hears 'stuck', and both can dig in on principle.",
      practice: "Divide the work by temperament: Aquarius designs the pilot, Capricorn owns the rollout and the criteria for deciding whether to keep it.",
    },
    zh: {
      title: "摩羯座与水瓶座配对：结构与下一个想法 | Vorunea",
      description: "相邻两个星座，都有野心却方法不同。看阶梯与原型怎样互相成全、传统与试验在哪儿顶上，以及怎样共做长线项目而不僵住。",
      click: "摩羯给水瓶不走寻常路的想法排期、让它真能被当回事；水瓶则让摩羯的长线攀登不至于只是照着旧剧本往上爬。两个人搭手，能把一件扎实的东西改成新的样子。",
      friction: "摩羯信已经被验证过的，水瓶信还没人试过的：一个听见「太冒险」，另一个听见「太守旧」，两边都可能凭原则不肯挪。",
      practice: "按各自性情分工：水瓶负责设计试点，摩羯负责落地推进和「留还是不留」的判定标准，谁都不必说服对方改变本性。",
    },
  },
  "capricorn-pisces": {
    en: {
      title: "Capricorn & Pisces Compatibility: The Long Plan and the Soft Current | Vorunea",
      description: "Adjacent signs at opposite ends of structure. Read how realism and imagination can stabilise each other, where duty and mood pull apart, and how to make a dream without bulldozing it.",
      click: "Pisces gives Capricorn a reason to look beyond the next milestone; Capricorn gives Pisces's intuitions a container sturdy enough to survive real life. One supplies meaning, the other a way to carry it.",
      friction: "Capricorn wants a date and a decision; Pisces may need to feel their way in before committing. Structure can feel cold to one, unpredictability can feel careless to the other.",
      practice: "Let Pisces describe the feeling and the vision first, then let Capricorn turn just one part of it into a dated, modest first step.",
    },
    zh: {
      title: "摩羯座与双鱼座配对：长线计划与柔软水流 | Vorunea",
      description: "相邻两个星座，一个在结构这端，一个在那端。看务实与想象怎样互相稳住、责任与心绪何时拉开，以及怎样把愿望落地而不把它碾平。",
      click: "双鱼让摩羯的目光越过下一个里程碑，摩羯则给双鱼的直觉一个足够结实的容器，让它能在真实生活里活下来。一个给意义，一个给承载力。",
      friction: "摩羯要日期和结论，双鱼却可能先得凭感觉慢慢靠近才愿意定下来。结构在一方看来偏冷，弹性在另一方看来不够上心。",
      practice: "先让双鱼把感受和画面讲完，再由摩羯只挑其中一小部分，落成一个有日期、尺度适中的第一步。",
    },
  },
  "aquarius-pisces": {
    en: {
      title: "Aquarius & Pisces Compatibility: Ideas and Intuition | Vorunea",
      description: "The last two signs of the zodiac: one thinks in systems, one in feelings. Explore how originality and empathy can widen each other, where logic and mood miss, and how to meet in the middle.",
      click: "Aquarius brings a view from outside the room; Pisces brings what is happening inside it. Between them, a problem gets both a fresh frame and a human reading, which is a combination neither reaches as easily alone.",
      friction: "Aquarius may answer a feeling with a concept; Pisces may answer a clear plan with a vague maybe. One experiences the other as cold, the other as unreadable, and both have to translate more than expected.",
      practice: "Take turns translating: Aquarius says what a feeling might actually need in plain language, and Pisces says what an idea would look like in an ordinary day.",
    },
    zh: {
      title: "水瓶座与双鱼座配对：理念与直觉 | Vorunea",
      description: "黄道最后两个星座：一个用系统想，一个用感受知道。看创见与共情怎样互相拓宽、逻辑与心绪在哪儿错开，以及怎样在中间碰上。",
      click: "水瓶带来退到屋子外面看的视角，双鱼带来屋子里面正在发生的温度。一个问题经过两个人的手，既换了新框架，也被读出了人的分量，单独谁都不太容易兼得。",
      friction: "水瓶可能用概念回应一份情绪，双鱼可能用一个含糊的「再说吧」回应清晰方案。一方觉得冷，另一方觉得读不懂，彼此要多做一层翻译。",
      practice: "轮流替对方翻译：水瓶把一份情绪真正需要什么用大白话说出来，双鱼把一个想法放进寻常的一天里描述给它听。",
    },
  },
};
