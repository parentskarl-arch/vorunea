import type { Locale } from "@/types";

/** Editorial copy for sign pairs; English and Chinese are written independently. */
export interface PairCopy {
  title: string;
  description: string;
  click: string;
  friction: string;
  practice: string;
}

/**
 * Part 1: Aries × 11, Taurus × 10, Gemini–Cancer.
 * Sun-sign pairings are a cultural lens, never a forecast or a compatibility verdict.
 */
export const PAIR_COPY_1: Record<string, Record<Locale, PairCopy>> = {
  "aries-taurus": {
    en: {
      title: "Aries & Taurus Compatibility: Spark Meets Steadiness | Vorunea",
      description: "Aries starts before the debate ends; Taurus checks how it will feel a year later. Explore where their pace complements each other, where it grates, and one experiment worth trying.",
      click: "Aries supplies the push that gets a plan off the page, and Taurus turns that first burst into something with texture and staying power. Together they can both begin and finish, which neither tends to do alone.",
      friction: "Speed is the flashpoint. Aries reads Taurus's pause as resistance; Taurus hears Aries's urgency as pressure to commit before the facts are in. A decision made quickly and a decision made solidly are different things, and neither should be asked to become the other.",
      practice: "Agree on a two-step rhythm: Aries gets one fast, reversible first move, then Taurus gets a fixed window to stress-test it before anything becomes permanent.",
    },
    zh: {
      title: "白羊座与金牛座配对：冲劲遇上定力 | Vorunea",
      description: "白羊还没讨论完就先动手，金牛先问「一年后还舒服吗」。看两种节奏怎样互相补位、在哪儿磨擦，以及一件可以一起试的小事。",
      click: "白羊负责把计划从纸上推到现实，金牛则把那股起步的劲头打磨成经得起时间的东西。一个能开局、一个能收尾，凑在一起刚好补上各自最常缺的那一半。",
      friction: "快慢是主要摩擦点：白羊容易把金牛的停顿读成「不愿意」，金牛则可能把白羊的催促听成「还没核实就逼我拍板」。快速决定和稳妥决定本来就不是一回事，硬要对方改成自己的节奏，通常只会两边都累。",
      practice: "约一个「两步走」的节奏：先给白羊一次可以撤销的快速试错，再留给金牛一段固定时间做校验，确认之后才把事情定下来。",
    },
  },
  "aries-gemini": {
    en: {
      title: "Aries & Gemini Compatibility: Two Fast Minds in Motion | Vorunea",
      description: "Both signs move quickly, but Aries acts on instinct while Gemini follows curiosity. See what makes this pairing lively, where attention drifts, and how to keep a thread finished.",
      click: "Conversation rarely stalls. Aries brings the decision and the nerve; Gemini brings angles, language and a dozen ways around an obstacle. Ideas turn into plans and plans into action faster than either would manage solo.",
      friction: "Momentum is easy, follow-through is not. Aries wants to commit and move; Gemini wants to keep options open one more round. When the novelty fades, both may look for the next exciting thing before the current one is finished.",
      practice: "Pick one shared project with a deliberately small finish line, and write down what 'done' looks like before the fun part begins.",
    },
    zh: {
      title: "白羊座与双子座配对：两个快脑子一起跑 | Vorunea",
      description: "两个人都快，但白羊靠直觉起跑，双子跟着好奇心拐弯。看这份搭档为什么热闹、注意力容易散在哪儿，以及怎样把一条线真正收完。",
      click: "聊天几乎不会冷场。白羊给决断和胆量，双子给视角、措辞和绕开障碍的备选路径；念头很快变成方案，方案又很快动起来，这种合力单独一方都不太容易做出来。",
      friction: "起劲容易，收尾难。白羊想定下来就往前推，双子总想再多看一个可能性；等新鲜感退下去，两人都可能已经盯上下一件更兴奋的事，把眼前这件搁在半路。",
      practice: "共同挑一件结尾故意设得很小的项目，在最有趣的阶段开始之前，先一起写清楚「做到什么算完成」。",
    },
  },
  "aries-cancer": {
    en: {
      title: "Aries & Cancer Compatibility: Directness Beside Sensitivity | Vorunea",
      description: "Aries says it plainly; Cancer feels the room first. Read how candor and care can protect each other, where tone lands harder than intended, and what makes repair simpler.",
      click: "Aries gives Cancer a clear signal in a world of hints, which can be a relief. Cancer gives Aries a kind of emotional attunement that makes bluntness feel less lonely — someone notices what the quick response skipped over.",
      friction: "The same sentence can land in two entirely different places. Aries means to be efficient and honest; Cancer may hear a door closing. When Cancer retreats into a hint, Aries may not even know there is something to repair.",
      practice: "Let Aries lead with the facts and add one sentence about how they feel; let Cancer make one request out loud instead of waiting to be noticed.",
    },
    zh: {
      title: "白羊座与巨蟹座配对：直话与细腻并肩 | Vorunea",
      description: "白羊有话直说，巨蟹先读气氛。看坦率与体贴如何彼此兜住、哪句话容易被听重，以及怎样让和好变得简单一点。",
      click: "在充满暗示的关系里，白羊给的明确信号对巨蟹反而是种松弛；而巨蟹对情绪的敏锐，也让白羊的直来直去不至于那么孤单——总有人看见那句快话背后没来得及说的部分。",
      friction: "同一句话常常落在两个完全不同的地方：白羊本意是把事说清、提高效率，巨蟹却可能听成「门关上了」。反过来，巨蟹用暗示表达不舒服时，白羊可能根本没意识到需要修复。",
      practice: "白羊讲完事实后补一句自己的感受；巨蟹把至少一次「希望你怎么对我」直接说出口，不靠对方自己猜。",
    },
  },
  "aries-leo": {
    en: {
      title: "Aries & Leo Compatibility: Fire That Lights the Room | Vorunea",
      description: "Two fire signs with very different egos: Aries charges ahead, Leo holds the centre. Explore their shared warmth, the contest for the spotlight, and how to cheer each other on without competing.",
      click: "Energy is never the problem. Both are generous, visible and quick to defend the other in public. Aries gets things moving; Leo makes the moment worth remembering, so shared projects have both momentum and a signature.",
      friction: "Both want to set the direction, and neither loves being managed. Aries may treat Leo's need for appreciation as vanity; Leo may read Aries's bluntness as a slight against their pride. Two strong presences can turn a small choice into a contest.",
      practice: "Split the roles out loud: one person owns the first move, the other owns the final presentation, and each gets an unshared moment to be applauded.",
    },
    zh: {
      title: "白羊座与狮子座配对：点亮全场的两种火 | Vorunea",
      description: "同为火象，白羊往前冲，狮子稳在中央。看这份热闹背后的默契、争主场时的小较劲，以及怎样互相捧场而不互相较量。",
      click: "两个人都不缺能量，也都不吝啬给对方撑场面：对外护短、对内大方。白羊把事推起来，狮子把过程变得有分量、值得记住，一起做点什么时既有速度也有辨识度。",
      friction: "谁都想定方向，谁都不爱被安排。白羊容易把狮子对认可的需要看成「要面子」，狮子则可能把白羊的不留情面读成轻慢；两个气场都强的人，连选吃什么都能变成一场较劲。",
      practice: "事先把角色分清楚：一人负责起头和推进，一人负责收口和亮相，并且各自留一段不被打断、专门被肯定的时间。",
    },
  },
  "aries-virgo": {
    en: {
      title: "Aries & Virgo Compatibility: Initiative Meets Method | Vorunea",
      description: "Aries opens doors; Virgo checks the hinges. See how bold starts and careful craft can work together, why details become a battleground, and where a simple agreement helps.",
      click: "Aries supplies the courage to begin before every variable is known, while Virgo turns the rough launch into something that actually works. One brings the spark, the other makes the spark survive contact with reality.",
      friction: "Aries hears critique as a brake; Virgo hears speed as carelessness. The friction is rarely about the goal — it is about when to decide and how much checking is enough before moving on.",
      practice: "Set a fixed review point instead of open-ended discussion: Aries moves freely until that mark, Virgo offers only the top three fixes, then both ship.",
    },
    zh: {
      title: "白羊座与处女座配对：敢开局遇上讲章法 | Vorunea",
      description: "白羊先推开门，处女座先检查门轴。看大胆起步与细致打磨怎么配合、细节为何容易成战场，以及一条简单约定能省下多少拉扯。",
      click: "白羊敢在信息还没齐时先启动，处女座则把这个粗糙的开端修成真能跑起来的东西。一个给火种，一个让火种落到现实里还不灭，两者的分工其实很天然。",
      friction: "白羊容易把建议听成「踩刹车」，处女座容易把提速看成「太毛躁」。争的往往不是目标，而是什么时候该拍板、核对到什么程度才算够。",
      practice: "别做开放式讨论，改设一个固定复盘点：在那之前白羊自由推进，到点处女座只提最要紧的三条修改，然后一起交付。",
    },
  },
  "aries-libra": {
    en: {
      title: "Aries & Libra Compatibility: Impulse and Balance | Vorunea",
      description: "Opposite signs on the same axis: Aries acts first, Libra weighs both sides. Read how their difference can sharpen a decision, where waiting feels like friction, and how to split the timing.",
      click: "Aries keeps Libra from weighing a choice forever; Libra shows Aries the effects a fast decision has on other people. When they trust the division of labour, one supplies the courage and the other the proportion.",
      friction: "Aries experiences deliberation as delay; Libra experiences unilateral action as being steamrolled. Both are trying to respect the relationship, just at different moments in the sequence.",
      practice: "Give Libra a short, explicit consultation window, then let Aries decide without reopening the debate — and name out loud that the deadline is a kindness, not a threat.",
    },
    zh: {
      title: "白羊座与天秤座配对：先动手与先权衡 | Vorunea",
      description: "同轴相对的两个星座：白羊先做，天秤先称两边。看这份差异怎样把决定磨得更准、等待为何容易磨擦，以及时间该怎么分。",
      click: "白羊让天秤不至于把选择一直称下去，天秤也让白羊看见一个快决定会落在别人身上的分量。彼此信任分工时，一个出勇气，一个出分寸，配合得相当漂亮。",
      friction: "白羊把商量听成拖延，天秤把先斩后奏体验成「没被商量」。两个人其实都在顾及关系，只是顾及的时点不一样：一个在决定前，一个在决定后。",
      practice: "给天秤一段明确且有限的征询时间，到点之后由白羊拍板、不再重开辩论；同时把话说透：设截止不是施压，而是替两个人省下反复拉扯。",
    },
  },
  "aries-scorpio": {
    en: {
      title: "Aries & Scorpio Compatibility: Candor Meets Depth | Vorunea",
      description: "Aries brings everything into the open; Scorpio checks what is underneath. Explore how directness and intensity can build trust, where honesty feels too sudden, and what patience looks like for both.",
      click: "Aries's openness can refresh a connection that Scorpio tends to guard carefully, while Scorpio's depth gives Aries a reason to slow down and mean it. Both dislike small talk and half-measures, so the conversation gets real quickly.",
      friction: "Aries wants the answer now and in the open; Scorpio needs time before trusting it. Fast disclosure can feel exposed to one and impatient to the other, and a delayed reply can be read as secrecy.",
      practice: "Separate honesty from timing: say the true thing plainly, then agree on how much time each person needs before discussing what it means.",
    },
    zh: {
      title: "白羊座与天蝎座配对：摊开说与往深看 | Vorunea",
      description: "白羊把话摆到台面，天蝎先看台面底下。看坦率与浓度怎样攒出信任、哪种直白会显得太急，以及两个人的耐心各长什么样。",
      click: "白羊的敞开能给习惯设防的天蝎带来久违的松弛，天蝎的深也给了白羊一个慢下来、把话说实的理由。两人都不耐烦客套和半吊子，话题往往很快就能谈到真处。",
      friction: "白羊想立刻把答案摊在明处，天蝎却需要时间确认值不值得信。太快交底，一方觉得被推到暴露的位置，另一方觉得被催；回得太慢，又容易被读成藏着什么。",
      practice: "把「说真话」和「什么时候谈」分开：先用一句明白话把事实讲清，再各自约好需要多少时间消化，不把沉默自动翻译成态度。",
    },
  },
  "aries-sagittarius": {
    en: {
      title: "Aries & Sagittarius Compatibility: Two Signs Chasing the Horizon | Vorunea",
      description: "Fire sign meets fire sign with a shared appetite for movement. See where their optimism compounds, why promises can outrun plans, and how to land one commitment properly.",
      click: "Plans turn into trips, courses and bold pivots almost before anyone finishes suggesting them. Both are candid, generous with enthusiasm, and willing to start over when a path stops fitting — very little feels heavy between them.",
      friction: "Neither is naturally attached to the follow-through. Aries wants to win the next step; Sagittarius has already spotted the next horizon, so old commitments quietly lose their claim.",
      practice: "Before saying yes to a new plan, close one existing promise, and put a single dates-and-details check on the calendar together.",
    },
    zh: {
      title: "白羊座与射手座配对：一起追地平线 | Vorunea",
      description: "火象遇火象，都爱往远处走。看这份乐观怎样相互放大、承诺为何容易跑在计划前面，以及怎样把一件约定真正落地。",
      click: "一个念头还没说完，行程、课程或转向就已经冒出来了。两个人都坦荡，给彼此的热忱不吝啬，路不对时也敢干脆重来；相处里很少有什么沉甸甸放不下的。",
      friction: "两个人都不天然亲近「收尾」：白羊盯着下一步能不能拿下，射手已经看见更远的地平线，先前答应过的事便悄悄失了约束力。",
      practice: "答应新计划之前，先兑现一件旧承诺；再一起在日历上落一个只写日期与细节的核对点，不用长篇讨论。",
    },
  },
  "aries-capricorn": {
    en: {
      title: "Aries & Capricorn Compatibility: The Sprint and the Long Climb | Vorunea",
      description: "One starts now, one builds for years. Read how urgency and endurance complement each other, where pace becomes a standoff, and what a shared timeline can settle.",
      click: "Aries cuts through the slow parts of a long plan; Capricorn gives Aries's bursts a structure worth investing in. Together they can both take the first risk and stay long enough for it to compound.",
      friction: "Time feels different to each. Aries reads caution as hesitation; Capricorn reads urgency as ignoring the cost of a mistake. Without an agreed pace, one feels held back and the other feels constantly pushed.",
      practice: "Write one timeline with two columns: what can be tried this week, and what only needs to be ready by the end of the season.",
    },
    zh: {
      title: "白羊座与摩羯座配对：先起跑与长线爬坡 | Vorunea",
      description: "一个现在就动，一个为几年后搭骨架。看急与稳怎样互补、节奏为何容易僵住，以及一条共同时间线能定下什么。",
      click: "白羊替漫长计划砍掉拖沓的开场，摩羯则给白羊的冲劲搭出值得长期投入的结构。两人凑齐了「敢冒第一个险」和「能守到复利出现」这两件本事。",
      friction: "两者对时间的手感不同：白羊把审慎读成犹豫，摩羯把提速读成不计代价。若不约好节奏，一个总觉得被拖住，另一个总觉得被催着走。",
      practice: "一起写一张两栏时间表：左栏是这周就能试的事，右栏是到季末才需要成型的事，各按各的时钟推进。",
    },
  },
  "aries-aquarius": {
    en: {
      title: "Aries & Aquarius Compatibility: Bold Starts, Unconventional Plans | Vorunea",
      description: "Both like breaking the default, though Aries leads with action and Aquarius with ideas. Explore their intellectual spark, where detachment stings, and how to stay genuinely close.",
      click: "Neither needs permission to do things differently. Aquarius supplies the odd, interesting frame; Aries supplies the nerve to try it in public. Conversations leap ahead and the pair often ends up doing something neither would have proposed alone.",
      friction: "Aries wants warmth and a clear commitment; Aquarius may stay one step abstract, analysing the arrangement instead of inhabiting it. What feels like independence to one can feel like distance to the other.",
      practice: "Alongside the big idea, name one plain, concrete way each person will show up this week — no theory, just a time and an action.",
    },
    zh: {
      title: "白羊座与水瓶座配对：敢起头与不走寻常路 | Vorunea",
      description: "两个都不爱照默认设置来，只是白羊先行动，水瓶先出想法。看这份脑力火花、疏离感何时会扎人，以及怎样维持真正的靠近。",
      click: "谁都不用等谁批准才会不一样。水瓶给出古怪又有意思的框架，白羊有胆量把它拿到现实里试；聊着聊着就跑得很远，最后往往做出一件单独谁都不会提的事。",
      friction: "白羊要的是温度与明确的在场，水瓶却可能退半步去分析这段关系怎么运作，而不是整个人待在里面。一方觉得是独立，另一方容易读成距离。",
      practice: "谈完大想法之后，各自补一句这周具体怎么在场：不谈概念，只说一个时间和一个动作。",
    },
  },
  "aries-pisces": {
    en: {
      title: "Aries & Pisces Compatibility: Action Beside Empathy | Vorunea",
      description: "Aries moves decisively; Pisces senses what is unspoken. See how drive and tenderness can shelter each other, where bluntness hurts, and how to keep the emotional ledger clear.",
      click: "Aries can turn Pisces's intuitions into an actual step, which keeps imagination from dissolving into mood. Pisces softens Aries's edges and notices the feelings a fast decision leaves behind.",
      friction: "Aries expects a clear answer; Pisces may soften it, postpone it, or absorb everyone else's feelings first. Blunt honesty can land as a wound, while vagueness can leave Aries guessing where they stand.",
      practice: "Let Pisces name the feeling first and Aries name the next concrete step — and agree that 'I need a day to think' is a valid answer, not a rejection.",
    },
    zh: {
      title: "白羊座与双鱼座配对：果断与共情相邻 | Vorunea",
      description: "白羊说做就做，双鱼先接住没说出口的情绪。看冲劲与柔软怎样互相护住、直话何时会伤人，以及怎样把心里那本账说清。",
      click: "白羊能把双鱼的直觉落成具体一步，不让想象只停在情绪里；双鱼则磨软白羊的棱角，看见一个快决定在别人心里留下的余波。一个给行动力，一个给温度。",
      friction: "白羊想要一个明白答复，双鱼却可能先照顾所有人的感受，把话放软或往后放。直白容易成了伤，含糊又让白羊摸不清自己到底站在哪儿。",
      practice: "双鱼先说真实感受，白羊再给一个具体动作；并事先约好「我需要一天想一想」是正当回答，不是拒绝。",
    },
  },
  "taurus-gemini": {
    en: {
      title: "Taurus & Gemini Compatibility: Steady Rhythm, Restless Mind | Vorunea",
      description: "One keeps the routine, the other keeps changing it. Read how groundedness and curiosity can share a life, why sameness and novelty both get contested, and what compromise actually looks like.",
      click: "Taurus gives Gemini's many interests a home base to return to; Gemini brings air and surprise into a routine Taurus might otherwise tighten around. One anchors, one opens the windows.",
      friction: "Taurus reads constant change as instability; Gemini reads a fixed routine as a cage. The argument is usually about how much of the week should be predictable, not about whether they care.",
      practice: "Keep the essentials steady — meals, sleep, a weekly ritual — and ring-fence one genuinely open block for Gemini's spontaneous plans.",
    },
    zh: {
      title: "金牛座与双子座配对：稳定节拍与不安分的心 | Vorunea",
      description: "一个守着日常，一个总想换点花样。看踏实与好奇怎样共处、确定与新鲜为何两头拉扯，以及让步到底长什么样。",
      click: "金牛给双子五花八门的兴趣留了一个能回来的落脚点，双子则给可能越收越紧的日常开窗透气。一个定锚，一个通风，彼此都少了一点单调或漂浮。",
      friction: "金牛把频繁变动读成「不稳」，双子把一成不变读成「被关住」。争论表面是行程和习惯，底下其实是：一周里到底该有多少比例是可以预见的。",
      practice: "把吃饭、作息、每周固定仪式这些底子稳住，再单独圈出一段真正留白的时间，交给双子临时起意。",
    },
  },
  "taurus-cancer": {
    en: {
      title: "Taurus & Cancer Compatibility: A Home Built Slowly | Vorunea",
      description: "Two signs that value loyalty, comfort and remembered details. Explore the quiet strength of this pairing, where old patterns linger, and how to keep tenderness from turning into silent accommodation.",
      click: "Both show affection by showing up and making a place feel safe. There is little need for drama to prove commitment: a remembered habit, a reliable hand, a shared table say more than declarations.",
      friction: "Neither loves direct confrontation, so small resentments can settle into the furniture. Taurus digs in when pressured; Cancer retreats into memory and hinting, and both may wait for the other to break the silence first.",
      practice: "Schedule a short, calm check-in once a week where one unspoken annoyance is allowed into the room, with no requirement to solve it immediately.",
    },
    zh: {
      title: "金牛座与巨蟹座配对：慢慢搭起来的家 | Vorunea",
      description: "两个都看重忠诚、舒服和被记住的细节。看这份安静的牢靠、旧习惯怎样滞留，以及怎样不让体贴变成默默迁就。",
      click: "两个人都靠「在场」和把地方照顾妥帖来表达心意，不太需要靠起伏来证明关系。记得对方的口味、把约好的事放在心上、一起吃顿安稳饭，比任何宣言都更有分量。",
      friction: "谁都不太爱正面冲突，于是小不满容易慢慢沉进日常里：金牛被催时更不肯挪，巨蟹则退回记忆和暗示；两个人可能都在等对方先开口。",
      practice: "每周留一小段平静的核对时间，只把一件一直没说出口的不舒服摆到桌上，不要求当场就解决。",
    },
  },
  "taurus-leo": {
    en: {
      title: "Taurus & Leo Compatibility: Warmth With Weight | Vorunea",
      description: "Fixed earth meets fixed fire: both loyal, both certain of their own pace. See what they build together, where pride and stubbornness meet, and how to leave room for both voices.",
      click: "Leo brings generosity and a sense of occasion; Taurus turns it into something durable rather than a one-night glow. Each is reliably on the other's side, and together they make a home or a project that feels genuinely theirs.",
      friction: "Two fixed signs do not yield quickly. Leo wants the moment to shine and to be appreciated; Taurus wants comfort and continuity, and may resist spending energy on display. Pride can keep both from making the first olive branch.",
      practice: "Decide in advance which domain belongs to whom — Leo owns the celebration, Taurus owns the budget and the follow-through — so neither has to win the whole room.",
    },
    zh: {
      title: "金牛座与狮子座配对：有分量的热乎气 | Vorunea",
      description: "固定土象遇固定火象：都长情，都认自己的节奏。看两人能一起搭出什么、面子与执拗在哪儿顶上，以及怎样给彼此留位置。",
      click: "狮子带来大方和仪式感，金牛把它沉淀成经得起用的日子，而不是一晚上的热闹。两个人都在对方那边站得很稳，一起经营的家或项目常有「这是我们的」这种扎实感。",
      friction: "两个固定星座都不容易先让步：狮子希望当场被看见、被欣赏，金牛更在意舒服与延续，未必愿意为场面耗神。自尊一上来，谁都不肯先递台阶。",
      practice: "提前把地盘分好：仪式与亮相交给狮子，预算与长期维护交给金牛，这样谁都不必赢下整间屋子。",
    },
  },
  "taurus-virgo": {
    en: {
      title: "Taurus & Virgo Compatibility: Craft, Routine and Quiet Trust | Vorunea",
      description: "Two earth signs who judge by what actually works. Explore their practical harmony, the risk of turning care into worry, and how to leave a little room for imperfection.",
      click: "This is the pairing that finishes things. Taurus supplies patience and a feel for quality; Virgo supplies method and a sharp eye for the step that would fail later. Trust is earned quietly, through kept promises and work well done.",
      friction: "Both can mistake control for care. Taurus resists a change that disrupts the rhythm; Virgo finds one more flaw to fix before anything is 'ready', and the shared standard can become a low hum of criticism.",
      practice: "Define 'good enough' together before starting, and once a week deliberately do something unoptimised just for pleasure.",
    },
    zh: {
      title: "金牛座与处女座配对：手艺、日常与安静的信任 | Vorunea",
      description: "两个土象，都拿「到底能不能用」来称量事情。看这份务实怎样合拍、体贴何时滑成操心，以及怎样给不完美留一点位置。",
      click: "这是很能把事做完的一对：金牛有耐心和手感，处女座有方法与提前发现隐患的眼力。信任不靠宣言，靠一次次守约和交出去的东西确实经用，慢慢攒起来。",
      friction: "两个人都容易把「掌控」当成「照顾」：金牛抗拒打乱节奏的变化，处女座总能再找出一处可以改的毛病；合起来的高标准，有时会变成屋子里持续不断的挑刺声。",
      practice: "开工前先一起定义「做到什么程度就够了」，再每周故意做一件不优化、纯粹为了高兴的事。",
    },
  },
  "taurus-libra": {
    en: {
      title: "Taurus & Libra Compatibility: Taste, Ease and Fairness | Vorunea",
      description: "Both ruled by Venus, both drawn to beauty and fair treatment. Read where their shared aesthetic flourishes, where indecision and stubbornness collide, and how to make choices lighter.",
      click: "A shared Venusian language makes everyday life pleasant: good food, considered spaces, an instinct to smooth edges. Libra widens Taurus's social world; Taurus gives Libra's ideals a durable, tangible form.",
      friction: "Libra keeps weighing options; Taurus settles in and refuses to be moved. A choice can sit between 'let's keep discussing' and 'I already decided' until both feel unheard.",
      practice: "Set a small decision deadline and a rule that the unchosen option is closed afterwards — then enjoy what you picked instead of re-litigating it.",
    },
    zh: {
      title: "金牛座与天秤座配对：审美、舒服与分寸 | Vorunea",
      description: "同由金星守护，都爱美、也讲公平。看共同的品味怎样落到日子里、犹豫与固执怎么撞上，以及怎样让选择变轻一点。",
      click: "共享的金星语汇让日常很舒服：一顿讲究的饭、一处用心布置的角落、遇到尴尬时自然替人圆场。天秤把金牛的社交圈打开，金牛则把天秤的审美与理想落成摸得着、留得住的样子。",
      friction: "天秤还在反复称量，金牛已经安定下来、不打算再挪。选择卡在「再聊聊」和「我已经定了」之间，久了两边都觉得自己的意见没被接住。",
      practice: "给小决定设一个明确截止点，并约定截止后不再翻案；把心力转去享受选中的那个，而不是反复回审落选的。",
    },
  },
  "taurus-scorpio": {
    en: {
      title: "Taurus & Scorpio Compatibility: Loyalty in Two Intensities | Vorunea",
      description: "Opposite signs sharing depth and staying power. See how steady devotion and emotional intensity meet, where control can hide behind care, and what honesty does for trust.",
      click: "Both take commitment seriously and do not skim the surface. Taurus offers a calm, physical steadiness that can hold Scorpio's intensity; Scorpio offers a depth that keeps Taurus from settling into mere routine.",
      friction: "Taurus wants things to stay pleasant and predictable; Scorpio wants the unspoken truth brought into the light. Taurus may call the questioning 'too much', while Scorpio may read Taurus's silence as something being withheld.",
      practice: "When a difficult topic arrives, give it a fixed time and a calm tone — no ambushing, no stonewalling, and no demand to resolve it in one sitting.",
    },
    zh: {
      title: "金牛座与天蝎座配对：两种浓度的忠诚 | Vorunea",
      description: "同轴相对，都深、都不轻易撤。看安稳的守候与浓烈的投入如何相接、关心何时会借着控制出现，以及坦诚能给信任带来什么。",
      click: "两个人都把承诺当回事，也不满足于浮在表面。金牛给得起一份平和、可依靠的踏实，托得住天蝎的浓度；天蝎则把关系往深处带，不让日子只停在按部就班。",
      friction: "金牛希望一切平稳可预期，天蝎却想把没说破的真相摊到光下。金牛可能嫌追问「太重」，天蝎又可能把金牛的沉默读成「有话没讲」。",
      practice: "碰到难谈的话题，先约一个固定时间和平和语气：不突袭、不冷处理，也不要求一次坐姿就把所有事谈完。",
    },
  },
  "taurus-sagittarius": {
    en: {
      title: "Taurus & Sagittarius Compatibility: Roots and Horizons | Vorunea",
      description: "One builds a base, one wants to see what is beyond it. Explore how security and freedom can share a map, where plans get stretched, and what a fair compromise feels like.",
      click: "Sagittarius brings stories, range and a willingness to try the unfamiliar; Taurus makes sure there is somewhere solid to come home to. At their best, one gives the other both a reason to leave and a reason to return.",
      friction: "Sagittarius experiences Taurus's caution as being anchored in place; Taurus experiences Sagittarius's spontaneity as a habit of leaving before things are settled. Commitment gets discussed as if it were a limit on one of them.",
      practice: "Plan together with two kinds of time: a stable home base that is not up for debate, and a clearly budgeted stretch of months set aside for travel or new ventures.",
    },
    zh: {
      title: "金牛座与射手座配对：扎根与远行 | Vorunea",
      description: "一个把根据地盖稳，一个总想知道墙外有什么。看安稳与自由怎样共用一张地图、计划容易在哪儿被拉扯，以及体面的折中长什么样。",
      click: "射手带来见闻、广度和不怕陌生的劲头，金牛则守着一处踏实的落脚地。配合得好时，彼此既给了对方出门的理由，也给了回来的理由。",
      friction: "射手把金牛的审慎体验成「被钉住」，金牛把射手的即兴体验成「事情还没落地人就走了」。谈承诺时，容易变成好像必须在两个人的自由与安全之间二选一。",
      practice: "一起规划两种时间：一块不动摇的稳定根据地，另划出一段预算与期限都清楚的远行或新尝试，谁都不必临时争取。",
    },
  },
  "taurus-capricorn": {
    en: {
      title: "Taurus & Capricorn Compatibility: Two Builders With Different Clocks | Vorunea",
      description: "Earth signs who both think in years, not days. Read the dependable rhythm here, where duty and comfort can crowd out play, and how to keep ambition from becoming a permanent to-do list.",
      click: "Very little needs to be translated. Both respect kept words, accumulated skill and a plan that grows stronger each season. Together they can make long-term decisions without either feeling rushed or abandoned.",
      friction: "Capricorn keeps raising the standard; Taurus keeps protecting the pace. One may call the other complacent, the other may call the first relentless, and leisure gets postponed until nobody quite remembers how to enjoy it.",
      practice: "Put one non-productive shared ritual on the calendar and treat it with the same seriousness as a work deadline.",
    },
    zh: {
      title: "金牛座与摩羯座配对：两位建造者，两只时钟 | Vorunea",
      description: "两个土象，都按年而不是按天算账。看这份省心、责任与安稳怎样挤掉玩心，以及怎样不让目标变成一份永远勾不完的清单。",
      click: "彼此几乎不用翻译：都认说话算数、认积累、认一个会随着季节越搭越结实的计划。一起做长线决定时，既不会谁被催着跑，也不会谁被撂在半路。",
      friction: "摩羯不断把标准往上提，金牛不断护住自己的步子。一个容易觉得另一个「不够上进」，另一个容易觉得对方「太不肯停」，休息一让再让，久了连怎么放松都有点生疏。",
      practice: "把一件完全不带产出的共同消遣写进日历，并用对待工作截止日的认真程度守住它。",
    },
  },
  "taurus-aquarius": {
    en: {
      title: "Taurus & Aquarius Compatibility: Habit Versus Experiment | Vorunea",
      description: "Fixed earth and fixed air: one protects the familiar, one tests the new. See how their contrasting lenses can be useful, where change feels like a threat, and how to negotiate without digging in.",
      click: "Aquarius stops Taurus from mistaking 'familiar' for 'right', and Taurus gives Aquarius's experiments a place to land and be maintained. When they divide the terrain, the pairing is surprisingly practical.",
      friction: "Both are fixed, so neither concedes easily. Taurus hears unconventional ideas as disruption; Aquarius hears Taurus's need for continuity as resistance to progress. Discussions can turn into two positions rather than one conversation.",
      practice: "Try changes as reversible pilots with an agreed review date — Taurus gets a safety net, Aquarius gets room to test the odd idea.",
    },
    zh: {
      title: "金牛座与水瓶座配对：守成与试验 | Vorunea",
      description: "固定土象对固定风象：一个护住熟悉，一个试着翻新。看两种视角怎样互补、变化为何像威胁，以及不僵住该怎么谈。",
      click: "水瓶让金牛不至于把「一直这样」误当成「本来就该这样」，金牛则给水瓶的试验提供落地和长期维护的地方。把地盘分清楚后，这对组合其实相当能办事。",
      friction: "两个都是固定星座，谁都不肯先松口：金牛把新想法听成打扰，水瓶把金牛对延续性的需要听成不肯前进。聊着聊着容易变成两方各执一词，而不是一场对话。",
      practice: "把所有改动先做成有明确复盘日的可逆试点——金牛拿到安全网，水瓶拿到试验空间。",
    },
  },
  "taurus-pisces": {
    en: {
      title: "Taurus & Pisces Compatibility: Gentle Ground for a Sensitive Heart | Vorunea",
      description: "Earth meeting water: steady presence beside an imaginative, feeling-led partner. Explore the tenderness here, where boundaries blur, and how practical care can hold emotion without suppressing it.",
      click: "Taurus offers Pisces a calm, dependable shore; Pisces gives Taurus a softer vocabulary for what matters beyond utility. Neither has to perform intensity for the connection to feel real.",
      friction: "Taurus wants a clear plan and a settled answer; Pisces moves with mood and may let a boundary slide to keep the peace. Taurus can become the quiet manager of feelings, and Pisces can feel gently constrained.",
      practice: "Make room for both languages: one practical check-in about what is actually happening, and one unstructured hour where nothing needs to be solved.",
    },
    zh: {
      title: "金牛座与双鱼座配对：给敏感的心一块温和的地面 | Vorunea",
      description: "土象遇水象：踏实的在场挨着凭感受流动的伴侣。看这份柔软、边界怎样变模糊，以及务实怎样托住情绪而不压住它。",
      click: "金牛给双鱼一处安稳可依的岸，双鱼则给金牛一套比「有没有用」更柔软的语言，去说那些真正要紧的事。关系不必靠激烈来证明自己是真的。",
      friction: "金牛想要清楚的方案和定下来的答案，双鱼跟着情绪走，为了不破坏气氛有时会把边界往后让。久了金牛容易变成默默管理情绪的人，双鱼则感到被轻轻框住。",
      practice: "给两种语汇都留位置：一次只谈事实与安排的简短核对，再加一段不安排任何目标、什么都不用解决的松弛时间。",
    },
  },
  "gemini-cancer": {
    en: {
      title: "Gemini & Cancer Compatibility: Wit Beside Feeling | Vorunea",
      description: "Air and water next door: lively conversation meets a need for emotional safety. Read how play and care can coexist, where a joke lands wrong, and what listening looks like for both.",
      click: "Gemini brings lightness, stories and a way to talk about hard things without making them heavier; Cancer brings the warmth that turns information into intimacy. Together, a chat can become a real shelter.",
      friction: "Gemini treats a serious moment as something to reframe or laugh through; Cancer may hear that as not being taken seriously. Meanwhile Cancer's unspoken expectations can feel like a test Gemini did not know about.",
      practice: "Before switching to humour or advice, ask one plain question: 'Do you want a lighter take, or do you just want me to stay with this?'",
    },
    zh: {
      title: "双子座与巨蟹座配对：机敏挨着深情 | Vorunea",
      description: "相邻的风象与水象：热闹的对话遇上对安全感的需要。看轻松与体贴怎样共存、哪句玩笑会落偏，以及两个人的「好好听」各是什么样。",
      click: "双子带来轻快、见闻和把难事聊得不那么沉的本事，巨蟹带来把信息变成亲密的温度。一搭起来，原本寻常的闲聊很容易就变成能靠一靠的地方。",
      friction: "双子遇到沉重时刻习惯换个角度或逗一句，巨蟹却可能听成「没被当真」；而巨蟹没说出口的期待，又像一场双子根本不知道规则的测验。",
      practice: "在开玩笑或给建议之前，先问一句明白话：「你是想让我轻松带过，还是只想有人陪你把这件事待一会儿？」",
    },
  },
};
