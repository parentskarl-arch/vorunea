import type { ZodiacSignId } from "@/types";
import type { Element, Modality } from "@/features/birth-chart/calculator";

/**
 * Editorial content for the twelve tropical signs.
 * English and Chinese are written independently — not literal translations.
 * This is cultural/entertainment content, never a source of astronomical data.
 */

export interface SignCopy {
  en: string;
  zh: string;
}

export interface ZodiacSignProfile {
  id: ZodiacSignId;
  glyph: string;
  element: Element;
  modality: Modality;
  ruler: "Mars" | "Venus" | "Mercury" | "Moon" | "Sun" | "Pluto" | "Jupiter" | "Saturn" | "Uranus" | "Neptune";
  dateRange: SignCopy;
  symbol: SignCopy;
  keywords: { en: string[]; zh: string[] };
  overview: SignCopy;
  strengths: SignCopy;
  challenges: SignCopy;
  love: SignCopy;
  career: SignCopy;
  /** One concrete, non-predictive next step grounded in this sign's editorial theme. */
  action: SignCopy;
  lucky: { color: SignCopy; number: number };
}

export const ZODIAC_PROFILES: Record<ZodiacSignId, ZodiacSignProfile> = {
  aries: {
    id: "aries",
    glyph: "♈",
    element: "fire",
    modality: "cardinal",
    ruler: "Mars",
    dateRange: { en: "Mar 21 – Apr 19", zh: "3月21日 – 4月19日" },
    symbol: { en: "The Ram", zh: "公羊" },
    keywords: { en: ["Initiative", "Candor", "Courage"], zh: ["破局", "直率", "胆识"] },
    overview: {
      en: "Aries opens the zodiac year with a spark. You tend to act before the room finishes debating, and that instinct to begin is your signature strength. When patience catches up with your pace, very little stays out of reach.",
      zh: "白羊是黄道新一轮的起点，自带一股「先点起火」的劲头。别人还在把利弊摊开讨论时，你往往已经迈出了第一步；这份不等全场达成共识就敢启动的直觉，正是你最鲜明的底色。它让你在空白地带占得先机，也意味着真正的功课不在起步，而在起步之后：让耐心、复盘和收尾跟上速度，许多看似拦路的东西就会逐个让开。",
    },
    strengths: {
      en: "Fast decisions, direct communication, and a willingness to take the first risk in a room.",
      zh: "决断快，不把简单问题拖成会议；表达不绕弯，别人容易明白你到底要什么。更难得的是，在无人先举手的时候，你愿意承担第一份风险，把僵住的局面推动起来。",
    },
    challenges: {
      en: "Impulse can outrun follow-through, and blunt honesty may land harder than intended.",
      zh: "冲劲常常跑在收尾前面，开局漂亮却容易在需要反复打磨的中段失去耐心。坦率也是双刃剑：你以为只是把话说清楚，对方听到的却可能是锋利的一击，尤其在关系还不稳的时候。",
    },
    love: {
      en: "You are drawn to energy and honesty. Chemistry arrives quickly; lasting closeness grows when you let the other person set the tempo sometimes.",
      zh: "你被鲜活、直接、不玩猜测的人吸引，心动往往来得又快又明确。但一开始的炽烈不等于长久的贴近：偶尔把节奏交给对方，允许关系按另一种速度展开，反而更容易让信任从火花长成稳定的温度。",
    },
    career: {
      en: "Pioneer roles, urgent projects, and anything that rewards decisive action suit you. Delegating the fine print frees you for the big moves.",
      zh: "开创性岗位、救火型项目、需要当场拍板的局面最能让你发挥。把流程细览、重复核对一类的工作交出去，你才有余力留在真正需要破局的位置；适合的节奏是「快速立项、明确授权、定期验收」。",
    },
    action: {
      en: "Pick one half-finished start and give it a single closing step this week, rather than opening a new one.",
      zh: "这周挑一件已经开了头却搁着的事，只补一个收尾动作，而不是再开一条新线。",
    },
    lucky: { color: { en: "Crimson", zh: "绯红" }, number: 9 },
  },
  taurus: {
    id: "taurus",
    glyph: "♉",
    element: "earth",
    modality: "fixed",
    ruler: "Venus",
    dateRange: { en: "Apr 20 – May 20", zh: "4月20日 – 5月20日" },
    symbol: { en: "The Bull", zh: "公牛" },
    keywords: { en: ["Steadiness", "Sensibility", "Loyalty"], zh: ["稳住", "质感", "长情"] },
    overview: {
      en: "Taurus builds things that last. You measure a choice by how it feels a year from now, and your eye for comfort, craft and value turns ordinary routines into something worth keeping.",
      zh: "金牛擅长把日子过成经得起时间检验的东西，不太被一时的热闹牵着走。你习惯用「一年以后还好吗」来称量一个选择，对质感、手艺与分寸的敏感，让寻常的吃饭、起居与工作节奏都有了可以依赖的秩序。这份慢并非迟疑，而是你为自己建立的验证方式：亲自摸过、用过、确认过，才愿意把它放进长期生活。",
    },
    strengths: {
      en: "Reliability, grounded judgement, and the patience to see a slow plan through to the end.",
      zh: "靠谱是最稳的名片，答应的事会一点点兑现；判断务实，不被概念与热度轻易带偏。面对需要数月才见结果的计划，你也有别人少有的耐心，愿意守到它真正落地。",
    },
    challenges: {
      en: "Change can feel like a loss of footing, and sticking with the familiar may delay a needed pivot.",
      zh: "变化来临时，身体比脑子先感到「脚下失稳」，于是本能地想守住原样。留恋熟悉会带来安全感，却也可能让一次本该发生的转向推迟太久，直到成本比改变本身更高。",
    },
    love: {
      en: "Affection shows up as consistency rather than fireworks. You prefer a partner who builds trust slowly and means what they say.",
      zh: "你的爱意更像日复一日的兑现，而不是烟花：记得对方的口味、把约好的事放在心上，比任何一句漂亮话都更接近你的表达方式。最合拍的是说话算数、愿意慢慢建立信任的人；太快升温反而会让你保持戒备。",
    },
    career: {
      en: "Work that rewards accumulation — finance, design, operations, craftsmanship — lets your steady hand compound over time.",
      zh: "讲究积累的领域最能放大你的优势：财务、设计、运营、工艺与资产管理，时间越久越见复利。比起频繁换赛道，你更适合在一条线上持续加深专业度，把手感磨成别人难以复制的标准。",
    },
    action: {
      en: "Change one small routine deliberately this week, and keep the rest of your rhythm intact.",
      zh: "这周只主动调整一个很小的日常习惯了，其余节奏照旧，用来确认改变并不等于失去稳定。",
    },
    lucky: { color: { en: "Olive", zh: "橄榄绿" }, number: 6 },
  },
  gemini: {
    id: "gemini",
    glyph: "♊",
    element: "air",
    modality: "mutable",
    ruler: "Mercury",
    dateRange: { en: "May 21 – Jun 21", zh: "5月21日 – 6月21日" },
    symbol: { en: "The Twins", zh: "双子" },
    keywords: { en: ["Curiosity", "Wit", "Range"], zh: ["好奇", "机敏", "多面"] },
    overview: {
      en: "Gemini lives in the space between ideas. A conversation can reroute your whole afternoon, and your talent for connecting unexpected dots makes you a natural translator between worlds.",
      zh: "双子活在念头与念头的缝隙里，信息流动本身就让你精神起来。一场对话就可能改写整个下午的方向；把看似不相关的事连成线的能力，让你天生擅长在不同圈层、不同话语体系之间做翻译。你的多面不是摇摆，而是同时看见多个角度的真实；真正的挑战是让这些角度最终汇成一件拿得出手的东西。",
    },
    strengths: {
      en: "Quick learning, verbal agility, and genuine interest in perspectives you do not share.",
      zh: "学得快，能把新概念迅速翻译成自己能用的语言；表达灵动，同一个意思可以换三种说法讲到对方听懂。更可贵的是，你对和自己不同的观点真的抱有好奇，而不是急着纠正。",
    },
    challenges: {
      en: "Too many open tabs can scatter momentum; depth asks for choosing one thread and staying with it.",
      zh: "同时开着太多「窗口」，每条都有意思，结果后劲被摊薄。想要深度，往往不是再补一个信息源，而是主动关掉几个，挑一条线真正停留到它长出结构。",
    },
    love: {
      en: "Mental play is your love language. You need room to be curious and a partner who treats conversation as an adventure, not an obligation.",
      zh: "脑力互动就是你的亲密语言：一起聊到深夜、互相抛出一个没想过的角度，比固定的仪式更能让你靠近一个人。你需要被允许保持好奇，也需要一个把聊天当成探险而非任务的人；被管得太紧时，热情会很快退潮。",
    },
    career: {
      en: "Writing, media, product, sales and cross-functional work thrive on your ability to shift gears and explain complex things simply.",
      zh: "内容、传播、产品、商务与跨团队协作，都吃得上你切换视角、把复杂讲简单的本事。你适合做连接者：把一边的语言翻给另一边听，让原本对不上的两拨人开始合作；配一位擅长收口与排期的搭档会更稳。",
    },
    action: {
      en: "Close two open threads today and write one page on the thread you actually want to keep.",
      zh: "今天主动收掉两条并行的小事，把省下的力气写成一页关于「真正想继续那条线」的想法。",
    },
    lucky: { color: { en: "Sky blue", zh: "天青" }, number: 5 },
  },
  cancer: {
    id: "cancer",
    glyph: "♋",
    element: "water",
    modality: "cardinal",
    ruler: "Moon",
    dateRange: { en: "Jun 22 – Jul 22", zh: "6月22日 – 7月22日" },
    symbol: { en: "The Crab", zh: "巨蟹" },
    keywords: { en: ["Care", "Memory", "Instinct"], zh: ["照护", "记忆", "直觉"] },
    overview: {
      en: "Cancer reads the emotional weather of a room before anyone speaks. Memory is a compass for you, and protecting the people you love is less a choice than a reflex.",
      zh: "还没人开口，巨蟹已经读出了一屋子的情绪温度：谁欲言又止、谁在硬撑，你往往比当事人更早察觉。记忆是你的罗盘，过去的经验不只是一段回放，而是判断「这次安不安全」的依据。护住在意的人更像本能而非权衡后的决定；也正因如此，学会分辨「照顾别人」和「替别人扛下情绪」，是你一辈子的功课。",
    },
    strengths: {
      en: "Empathy, loyalty, and an instinct for what a team or family actually needs to feel safe.",
      zh: "共情力强、念旧重情，对关系里的细微变化格外敏锐。一个团队或家庭真正缺的是一句安慰还是一段独处，你常能先知觉察，并默默把那个缺口补上，让身边的人松一口气。",
    },
    challenges: {
      en: "Old hurts can resurface in new settings, and indirect hints may replace a clear request.",
      zh: "旧伤容易在新场景里被相似语气唤醒，让当下的事背了过去的重量。出于怕麻烦别人，有时也会用暗示代替一句直白的请求；对方没接住时，委屈又不容易说出口。",
    },
    love: {
      en: "You offer shelter and want it returned in kind. Small, remembered details matter more to you than grand gestures.",
      zh: "你愿意给人遮风挡雨，也希望被同样稳稳接住。比起盛大场面，被记住的小细节——一句随口提过的话、一个知道你累了的眼神——更能让你确认自己是被放在心上的。关系里最需要练的，是把「我希望你怎样」说得明白，而不是等对方猜。",
    },
    career: {
      en: "Care-oriented, people-facing and home-connected work — hospitality, education, health, community — rewards your attentive ear.",
      zh: "照护型、与人相关或与「家」有关的工作，如服务、教育、健康、社群与内部支持，都看重你细致倾听和稳定托底的能力。你在需要长期信任的岗位上有天然优势，但需要主动把付出边界说清楚，避免默默超载。",
    },
    action: {
      en: "Replace one hint with one plain request today, and name what you need without apologising for it.",
      zh: "今天把一句暗示换成一次直白请求，说清自己需要什么，不为「提要求」先道歉。",
    },
    lucky: { color: { en: "Pearl", zh: "珍珠白" }, number: 2 },
  },
  leo: {
    id: "leo",
    glyph: "♌",
    element: "fire",
    modality: "fixed",
    ruler: "Sun",
    dateRange: { en: "Jul 23 – Aug 22", zh: "7月23日 – 8月22日" },
    symbol: { en: "The Lion", zh: "狮子" },
    keywords: { en: ["Presence", "Generosity", "Pride"], zh: ["气场", "大方", "自尊"] },
    overview: {
      en: "Leo brings warmth into the centre of the room. You create by expressing yourself wholeheartedly, and you have a gift for making other people feel seen rather than merely watched.",
      zh: "狮子总能给场面带来温度，不靠喧哗，而靠一种毫不吝啬的投入感。你靠全心表达来创造，也拥有一种不太常见的本领：让身边的人感到「被看见」，而不只是「被围观」——记得别人的名字、给足台下的人掌声。被认真对待时，你会把这份光放大给整间屋子；被轻慢时，自尊会让你安静地退回去。",
    },
    strengths: {
      en: "Courage to be visible, loyalty to your people, and a generous instinct to credit others.",
      zh: "敢于站到光下，不必等谁批准才表现；对认下的人护短、肯担责，也乐于把功劳分出去。你带动气氛的能力，常常让一件原本平淡的事有了被记住的理由。",
    },
    challenges: {
      en: "Approval can become a dependency, and pride may make it hard to ask for help early.",
      zh: "容易把外界认可当成燃料，掌声一稀就怀疑自己是不是做错了。自尊心还会让「开口求助」变得太晚：明明已经吃力，却宁愿再撑一会儿，也不愿让人看见不体面的那一面。",
    },
    love: {
      en: "You love with open hands and expect sincerity in return. Admiration fuels you, but mutual respect is what keeps you there.",
      zh: "你爱得坦荡，愿意给、也愿意亮出自己，同时期待同等真诚而不是敷衍。欣赏能点亮你，但真正让你留下来的，是彼此把对方当回事的尊重；被忽略久了，热情会收回得比想象中干净。",
    },
    career: {
      en: "Stage-facing, creative and leadership roles suit you: brand, performance, direction, and any work that needs a clear signature.",
      zh: "需要上台、需要创造、需要担纲的岗位都合拍：品牌、演艺、主创、团队负责人，以及任何需要鲜明个人印记的工作。给你一个能署名的舞台，比单纯加薪更能激发投入；选搭档时，肯补位而不抢光的人最合适。",
    },
    action: {
      en: "Ask one trusted person for help before you are exhausted, and credit someone by name this week.",
      zh: "在还没撑不住之前，先向一位信得过的人开口求助；这周也点名肯定一位帮过你的人。",
    },
    lucky: { color: { en: "Amber gold", zh: "琥珀金" }, number: 1 },
  },
  virgo: {
    id: "virgo",
    glyph: "♍",
    element: "earth",
    modality: "mutable",
    ruler: "Mercury",
    dateRange: { en: "Aug 23 – Sep 22", zh: "8月23日 – 9月22日" },
    symbol: { en: "The Maiden", zh: "室女" },
    keywords: { en: ["Craft", "Order", "Service"], zh: ["打磨", "条理", "务实"] },
    overview: {
      en: "Virgo notices what everyone else walks past. Your care shows up as refinement — turning rough ideas into working systems, and messy problems into steps that can actually be done.",
      zh: "处女座总能看见别人擦肩而过的细节：一处前后不一致的说法、一个迟早会卡住的环节。你的体贴藏在打磨里，把粗糙的念头做成能跑的流程，把一团乱麻拆成可以一步步执行的清单。对标准的较真有时显得苛刻，但正是这份不肯糊弄，让交到你手上的东西比预期更可靠。",
    },
    strengths: {
      en: "Analytical clarity, dependable execution, and an eye for quality that raises the whole room.",
      zh: "分析清楚，能把模糊的抱怨翻译成可验证的问题；执行可靠，答应的交付很少打折。对品质的较真常常顺手把整件事的水准抬高一截，也让团队里其他人不好意思再敷衍。",
    },
    challenges: {
      en: "Self-criticism can be louder than necessary, and perfectionism may delay shipping something good enough.",
      zh: "对自己的苛责有时过响，一件做成八分的事，你先看见的是缺的两分。追求完美还可能让「已经够好」的东西迟迟交不出去，或把本该休息的时间用在反复检查上。",
    },
    love: {
      en: "You express devotion through practical acts. A partner who notices your effort and does not demand constant reassurance earns your trust.",
      zh: "你把心意落在具体行动里：记住对方要什么、提前把麻烦挡掉，比反复说「在乎」更接近你的语言。若对方看得见这些付出、也不必你每小时证明一次，你就很容易交出信任；关系里需要留意的是，别把照顾变成单方面替对方安排一切。",
    },
    career: {
      en: "Analysis, editing, healthcare, operations and product quality are natural homes for your methodical mind.",
      zh: "分析、编辑、医疗、运营与品控，都特别适合你讲方法、重标准的头脑。越是需要把复杂流程理顺、把风险提前堵住的岗位，越能体现你的价值；给自己设一个「到此为止」的验收线，会比无限打磨更有产出。",
    },
    action: {
      en: "Ship one 'good enough' deliverable today with a fixed cutoff, and spend the saved hour resting.",
      zh: "今天给一件「已经够好」的事设一个硬性截点并交出去，把省下的那一小时真正留给自己休息。",
    },
    lucky: { color: { en: "Sage", zh: "鼠尾草绿" }, number: 4 },
  },
  libra: {
    id: "libra",
    glyph: "♎",
    element: "air",
    modality: "cardinal",
    ruler: "Venus",
    dateRange: { en: "Sep 23 – Oct 23", zh: "9月23日 – 10月23日" },
    symbol: { en: "The Scales", zh: "天秤" },
    keywords: { en: ["Balance", "Diplomacy", "Taste"], zh: ["平衡", "分寸", "审美"] },
    overview: {
      en: "Libra instinctively weighs both sides. You are at your best when harmony is not a compromise but a design — finding the arrangement where different people can still stand together.",
      zh: "天秤本能地会替两边都称一称，还没表态，已经把各方立场在心里排过一遍。你最出彩的时刻，不是把和气当妥协，而是把平衡做成一种设计：让立场不同的人依然能并肩站住。审美与分寸感是你看世界的方式，也提醒你，关系里的「公平」不等于永远不让人不舒服。",
    },
    strengths: {
      en: "Fairness, social grace, and a sharp eye for proportion in ideas, spaces and relationships.",
      zh: "讲公平，愿意认真听完另一方再下判断；待人得体，知道什么场合该说什么话。对观点、空间与关系里的「比例感」尤其敏锐，常常一眼看出哪里过重、哪里还欠一点。",
    },
    challenges: {
      en: "Keeping the peace can postpone a necessary decision; indecision sometimes disguises itself as flexibility.",
      zh: "为了维持气氛，可能把该做的决定往后推；犹豫有时还会披着「弹性」的外衣出现，连自己都误以为是在倾听。两边都想照顾的时候，最容易把自己那份需要漏称一遍。",
    },
    love: {
      en: "You look for partnership in the full sense: equal effort, shared taste, and a conversation where both people leave better understood.",
      zh: "你要的是名副其实的「搭档」：投入对等、趣味相投，聊完双方都比之前更懂彼此。你重视关系里的体面与默契，但在意太久「会不会显得计较」，反而容易让小不满攒成大距离；趁早把偏好说清，比事后冷处理更省力。",
    },
    career: {
      en: "Negotiation, design, law, curation and advisory work reward your ability to hold competing interests without losing clarity.",
      zh: "谈判、设计、法务、策展与顾问类工作，最需要你同时兜住多方诉求又不失判断力。你的价值不只是「让大家都满意」，而是把冲突翻译成可讨论的条件；设一个明确的决策截止点，能避免方案被无限打磨。",
    },
    action: {
      en: "Write down your own preference first, then state one boundary plainly in a conversation today.",
      zh: "今天先在纸上写下自己真正想要什么，再在一段对话里把其中一条边界平平静静讲出来。",
    },
    lucky: { color: { en: "Rose quartz", zh: "粉晶" }, number: 7 },
  },
  scorpio: {
    id: "scorpio",
    glyph: "♏",
    element: "water",
    modality: "fixed",
    ruler: "Pluto",
    dateRange: { en: "Oct 24 – Nov 22", zh: "10月24日 – 11月22日" },
    symbol: { en: "The Scorpion", zh: "天蝎" },
    keywords: { en: ["Depth", "Focus", "Resilience"], zh: ["深潜", "专注", "复原"] },
    overview: {
      en: "Scorpio does not skim the surface. You would rather know one truth completely than collect a dozen polite impressions, and your staying power is quietly formidable.",
      zh: "天蝎不习惯浮在表面。比起收集十几个客套印象，你更愿意把一个真相看透；那份沉得住气的韧性，往往比声势更有力量。你对环境里的潜台词极敏感，也习惯先观察再交付信任；一旦真正投入，就很难被半途的困难劝退。学会在适当的时候把怀疑摊开说，比独自盘问自己更省心力。",
    },
    strengths: {
      en: "Emotional intensity, investigative focus, and the ability to rebuild after a hard ending.",
      zh: "情感浓度高，愿意为好问题投入整段时间；钻研得进去，不满足于「大概是这样」。更难能可贵的是复原力：经历一次艰难收场之后，你不是回到原点，而是带着更清楚的判断重新搭起自己。",
    },
    challenges: {
      en: "Trust is earned slowly and can be slow to return; unresolved suspicion may turn into silence.",
      zh: "信任建立得慢，修复得更慢；没说破的疑虑有时会变成沉默，让对方连解释的机会都没有。强烈的要求也容易在关系里变成试探，明明想要确认，却先退后半步看对方会不会追上来。",
    },
    love: {
      en: "You seek loyalty and real intimacy, not half-hearted proximity. Once committed, you protect the bond with quiet, unshowy devotion.",
      zh: "你要的是忠诚与真正的靠近，而不是若即若离的暧昧。一旦认定，便会用安静而不张扬的方式守住这段关系，把对方的事当成自己的事。亲密里最值得练的，是别把「怕失去」包装成控制，也别让试探替代表白。",
    },
    career: {
      en: "Research, strategy, investigation, finance and crisis work suit your tolerance for complexity and high stakes.",
      zh: "研究、策略、调查、金融与危机处理，都吃得消你对复杂局面和高压的耐受力。别人急着找结论时，你愿意再多挖一层证据；适合担任需要守底线、扛关键决策的角色，但要记得把压力分批卸下，不要全靠自己闷着消化。",
    },
    action: {
      en: "Name one suspicion out loud instead of testing it, and decide what evidence would actually settle it.",
      zh: "把一条盘旋已久的疑虑直接说出口，替代试探，并先想清楚「什么证据才算真的说清了」。",
    },
    lucky: { color: { en: "Deep burgundy", zh: "深酒红" }, number: 8 },
  },
  sagittarius: {
    id: "sagittarius",
    glyph: "♐",
    element: "fire",
    modality: "mutable",
    ruler: "Jupiter",
    dateRange: { en: "Nov 23 – Dec 21", zh: "11月23日 – 12月21日" },
    symbol: { en: "The Archer", zh: "射手" },
    keywords: { en: ["Horizon", "Freedom", "Perspective"], zh: ["远方", "自在", "眼界"] },
    overview: {
      en: "Sagittarius aims at the larger question. You learn by moving — across borders, disciplines and assumptions — and your optimism is most persuasive when it has been tested by reality.",
      zh: "射手总在追问更大的问题：这件事放在更长的时间、更宽的地图里意味着什么。你靠「动起来」学习，跨越地域、学科和成见，亲身走过一遍比读完十篇分析更让你信服；而被现实检验过的乐观，才最有说服力。自由对你不是逃避承诺，而是不希望在还没看清世界之前就被固定在一个答案里。",
    },
    strengths: {
      en: "Big-picture thinking, candid enthusiasm, and the courage to start over when a path stops fitting.",
      zh: "看得开格局，不容易被局部得失困住；热忱不藏，愿意把好消息和好想法大方分享。更难得的是，当一条路确实不再适合时，你有干脆重来的勇气，而不是为了「已经投入」硬撑下去。",
    },
    challenges: {
      en: "Commitment to the next horizon can leave details — and sometimes people — behind.",
      zh: "奔向下一片地平线时，细节甚至身边的人，有时会被落在后面；答应过的事可能因为新机会出现而淡掉。坦率也可能在不经意间变成不够留情，一句「我觉得这样」在别人听来像结论而非讨论。",
    },
    love: {
      en: "You need a partner who is also a fellow traveller. Room to explore and a shared sense of humour keep the bond light and alive.",
      zh: "你需要一个能同行的人：各自有空间，也愿意一起往没去过的地方走。留出探索余地、又笑得到一起，关系才不会闷住；比起被反复确认，你更在意对方是否信任你出去走一圈还会回来。",
    },
    career: {
      en: "Travel, publishing, education, cross-border business and strategy benefit from your range and appetite for new terrain.",
      zh: "跨境业务、出版、教育、旅行与策略，都能用上你的广度和对新领域的胃口。你适合做从 0 到 1 的拓荒与对外连接；配一位擅长把承诺落成排期与细节的伙伴，能让好点子不只停在出发那一刻。",
    },
    action: {
      en: "Finish one promise you made before chasing the next opportunity, and check in with someone you left behind.",
      zh: "在追下一个新机会之前，先把先前答应过的一件事兑现，并主动联系一位被你落下的人。",
    },
    lucky: { color: { en: "Royal purple", zh: "皇家紫" }, number: 3 },
  },
  capricorn: {
    id: "capricorn",
    glyph: "♑",
    element: "earth",
    modality: "cardinal",
    ruler: "Saturn",
    dateRange: { en: "Dec 22 – Jan 19", zh: "12月22日 – 1月19日" },
    symbol: { en: "The Sea-Goat", zh: "摩羯" },
    keywords: { en: ["Structure", "Ambition", "Endurance"], zh: ["结构", "目标", "耐力"] },
    overview: {
      en: "Capricorn thinks in seasons, not sprints. You respect effort that compounds and quietly build scaffolding for goals that may take years to reach — then reach them.",
      zh: "摩羯按季节思考，不按冲刺思考。你信奉能复利的努力，愿意为也许要几年才兑现的目标悄悄搭好骨架，然后真把它搭成。责任对你不是负担，而是一种把事做实的秩序感；你不太需要被催促，更需要有人提醒你：通往山顶的路也该有停靠与补给。",
    },
    strengths: {
      en: "Long-range discipline, accountability, and calm judgement when pressure is high.",
      zh: "长线自律，不靠一时鸡血；敢于担责，出了问题先想怎么补而不是先找谁背。压力越大反而越沉得住气，能在众人慌乱时把目标拆回可执行的步骤。",
    },
    challenges: {
      en: "Duty can crowd out rest, and self-worth may get tied too tightly to measurable output.",
      zh: "责任感容易挤掉休息，休息时反而生出「还不够努力」的愧疚。也容易把自我价值绑死在可量化的产出上，一旦阶段性结果不理想，就整个否定自己，而忘了进度本来就有季节。",
    },
    love: {
      en: "You show up and build. Reliability is your strongest declaration, though it helps to say the warm part out loud now and then.",
      zh: "你用「在场」和「建设」表达心意：把对方纳入长期规划、把该扛的事稳稳扛住。靠谱是最有力的告白，只是偶尔也该把柔软那句说出口，别让关系长期只像一份配合默契的共同项目。",
    },
    career: {
      en: "Leadership, governance, infrastructure, finance and any long-horizon enterprise reward your ability to turn ambition into systems.",
      zh: "管理、治理、基建、金融与任何长周期事业，都看重你把野心变成体系的能力。你擅长定标准、搭梯队、控节奏，适合为结果负责的位置；记得把「可持续」也写进计划，别用透支换一次达标。",
    },
    action: {
      en: "Block one genuinely restful hour this week and keep it as firmly as a work deadline.",
      zh: "这周在日历上锁下一小时真正的休息，并像对待工作截止日一样不轻易让给它。",
    },
    lucky: { color: { en: "Charcoal", zh: "炭灰" }, number: 10 },
  },
  aquarius: {
    id: "aquarius",
    glyph: "♒",
    element: "air",
    modality: "fixed",
    ruler: "Uranus",
    dateRange: { en: "Jan 20 – Feb 18", zh: "1月20日 – 2月18日" },
    symbol: { en: "The Water Bearer", zh: "宝瓶" },
    keywords: { en: ["Invention", "Independence", "Community"], zh: ["创见", "独立", "共同体"] },
    overview: {
      en: "Aquarius stands slightly outside the room to see what the room is missing. Your ideas often sound strange before they sound obvious, and you care about systems that lift more than one person.",
      zh: "宝瓶总习惯退半步，好看清这间屋子缺了什么。你的想法常常先显得「怪」，过一阵才显得「本来就该如此」；你在意的是能托住更多人的系统，而不只是自己的一隅安稳。独立对你不是疏离，而是不愿在没验证过之前就接受现成答案；把创见落到一次具体协作里，它的力量才会被真正看见。",
    },
    strengths: {
      en: "Original framing, intellectual independence, and loyalty to principles over popularity.",
      zh: "视角原创，擅长给老问题换一个提问方式；思路独立，不靠多数人的赞同来确认自己是对的。认原则多过认人气，在需要有人先说出「也许这套本来就设计错了」的时刻，你往往最靠得住。",
    },
    challenges: {
      en: "Detachment can read as coldness, and resisting convention may make ordinary collaboration unnecessarily hard.",
      zh: "保持距离容易被读成冷淡，明明心里在意，表达出来却像纯理性分析。一味反常规，也可能让本来简单的协作平添摩擦；并非每个流程都值得推翻，有时先跑通再说反而更快。",
    },
    love: {
      en: "You want friendship inside romance and space around both. A partner who respects your oddities and ideals will keep your interest far longer than charm alone.",
      zh: "你希望爱情里住着友情，彼此都留得出空间，不需要靠时时刻刻黏在一起来证明关系。尊重你的怪念头和坚持的人，比单纯会撩的人更能留住你；偶尔把「我在意你」说得直白一点，对方才不必一直猜。",
    },
    career: {
      en: "Technology, research, design systems, social innovation and product strategy fit a mind built to question defaults.",
      zh: "技术、研究、设计系统、社会创新与产品策略，都适合擅长追问「为什么一定要这样」的头脑。你适合提出新范式、拆掉过时假设；若能把方案翻译成他人可执行的一步，影响力会从圈内扩到更大的范围。",
    },
    action: {
      en: "Share one unconventional idea with a practical first step, and ask someone how it lands with them.",
      zh: "把一个不循常规的想法连同可执行的第一步讲给一个人听，再认真问问对方的真实感受。",
    },
    lucky: { color: { en: "Electric teal", zh: "电光青" }, number: 11 },
  },
  pisces: {
    id: "pisces",
    glyph: "♓",
    element: "water",
    modality: "mutable",
    ruler: "Neptune",
    dateRange: { en: "Feb 19 – Mar 20", zh: "2月19日 – 3月20日" },
    symbol: { en: "The Fish", zh: "双鱼" },
    keywords: { en: ["Empathy", "Imagination", "Fluidity"], zh: ["共情", "想象", "流动"] },
    overview: {
      en: "Pisces feels the edges of things before they harden. Imagination is not an escape for you so much as a way of sensing possibility — and your gentleness is a form of real strength.",
      zh: "双鱼总在事物定型之前，先触到它们的边缘：一句话还没说完，你已感到它背后的情绪走向。想象对你而言不是逃避，而是感知可能性的方式；温柔也不是软弱，是实打实的力气。你容易把别人的处境纳入自己，因此「哪一部分是我的感受、哪一部分是替别人扛的」，是比天赋更需要练习的功课。",
    },
    strengths: {
      en: "Compassion, artistic receptivity, and the ability to adapt without losing your core.",
      zh: "有同理心，能接住别人还没整理好的情绪；对美、氛围与未说出口的意味很敏锐，常把这份感受变成创作。适应力强，换环境时柔软地调整自己，却不一定丢掉内核。",
    },
    challenges: {
      en: "Boundaries can blur under other people's moods, and vague intentions may leave important things unsaid.",
      zh: "容易被别人的情绪浸没而模糊了边界，一天下来分不清哪些累是自己的。心意含糊时，重要的话也可能一直没说出口，或者用「算了」把真实需要盖过去，久了会变成说不清的委屈。",
    },
    love: {
      en: "You love generously and intuitively. Clarity is kindness too — naming what you need protects the tenderness you want to give.",
      zh: "你爱得饱满又凭直觉，愿意先给出理解与包容。但把需要说清楚也是一种体贴：它护住你最想给出的那份柔软，不让关系靠猜来运转。遇到回避或沉默时，给自己一个可以退回来喘气的边界，比一味体谅更长久。",
    },
    career: {
      en: "Creative work, storytelling, counselling, music and healing-oriented fields let your sensitivity become a craft.",
      zh: "创意、叙事、咨询、音乐与疗愈相关的工作，最能把你的敏感磨成一门手艺。你把「感受」当作材料而非干扰；配上明确的交付节点与固定作息，能让灵感稳定落地，而不被情绪起伏牵着走。",
    },
    action: {
      en: "Write down what you actually feel before answering someone else's request, and keep one boundary today.",
      zh: "在回应别人的请求前，先写下自己真实的感受；今天守住一条不替别人兜底的边界。",
    },
    lucky: { color: { en: "Seafoam", zh: "海沫蓝" }, number: 12 },
  },
};
