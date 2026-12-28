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
      zh: "白羊是黄道新一轮的起点。别人还在讨论时，你往往已经迈出第一步；这份「先动起来」的直觉，正是你最鲜明的底色。若能让耐心跟上速度，多数门槛都拦不住你。",
    },
    strengths: {
      en: "Fast decisions, direct communication, and a willingness to take the first risk in a room.",
      zh: "决断快、表达不绕弯，也愿意在无人先举手时承担第一份风险。",
    },
    challenges: {
      en: "Impulse can outrun follow-through, and blunt honesty may land harder than intended.",
      zh: "冲劲容易跑在收尾前面；坦率的话有时比预想中更锋利。",
    },
    love: {
      en: "You are drawn to energy and honesty. Chemistry arrives quickly; lasting closeness grows when you let the other person set the tempo sometimes.",
      zh: "你被鲜活与坦诚吸引，心动来得很快；把节奏偶尔交给对方，关系才更容易走得深。",
    },
    career: {
      en: "Pioneer roles, urgent projects, and anything that rewards decisive action suit you. Delegating the fine print frees you for the big moves.",
      zh: "开创性岗位、救火型项目和需要当场拍板的事最适合你；把细枝末节交出去，你才能专注冲刺。",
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
      zh: "金牛擅长把日子过成经得起时间的东西。你习惯用「一年后还好吗」衡量选择，对质感、手艺与分寸的敏感，让寻常生活也有了分量。",
    },
    strengths: {
      en: "Reliability, grounded judgement, and the patience to see a slow plan through to the end.",
      zh: "靠谱、判断务实，愿意给慢计划足够的时间，直到它真正落地。",
    },
    challenges: {
      en: "Change can feel like a loss of footing, and sticking with the familiar may delay a needed pivot.",
      zh: "变化容易让人觉得脚下失稳；过于留恋熟悉，也可能推迟一次本该发生的转向。",
    },
    love: {
      en: "Affection shows up as consistency rather than fireworks. You prefer a partner who builds trust slowly and means what they say.",
      zh: "你的爱意更像日复一日的兑现，而不是烟花；最合拍的是说话算数、愿意慢慢建立信任的人。",
    },
    career: {
      en: "Work that rewards accumulation — finance, design, operations, craftsmanship — lets your steady hand compound over time.",
      zh: "讲究积累的领域最能放大你的优势：财务、设计、运营、工艺，时间越久越见复利。",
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
      zh: "双子活在念头与念头的缝隙里。一场对话就可能改写整个下午；把看似不相关的事连成线的能力，让你天生擅长在不同世界之间做翻译。",
    },
    strengths: {
      en: "Quick learning, verbal agility, and genuine interest in perspectives you do not share.",
      zh: "学得快、表达灵，而且对和自己不同的观点真的抱有好奇。",
    },
    challenges: {
      en: "Too many open tabs can scatter momentum; depth asks for choosing one thread and staying with it.",
      zh: "同时开太多「窗口」会分散后劲；想要深度，得挑一条线真正停留。",
    },
    love: {
      en: "Mental play is your love language. You need room to be curious and a partner who treats conversation as an adventure, not an obligation.",
      zh: "脑力互动就是你的亲密语言。你需要被允许保持好奇，也需要一个把聊天当成探险而非任务的人。",
    },
    career: {
      en: "Writing, media, product, sales and cross-functional work thrive on your ability to shift gears and explain complex things simply.",
      zh: "内容、传播、产品、商务与跨团队协作，都吃得上你切换视角、把复杂讲简单的本事。",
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
      zh: "还没人开口，巨蟹已经读出了一屋子的情绪温度。记忆是你的罗盘，护住在意的人更像本能，而不是权衡后的决定。",
    },
    strengths: {
      en: "Empathy, loyalty, and an instinct for what a team or family actually needs to feel safe.",
      zh: "共情力强、念旧重情，也总能察觉一个团队或家庭真正需要的安全感在哪里。",
    },
    challenges: {
      en: "Old hurts can resurface in new settings, and indirect hints may replace a clear request.",
      zh: "旧伤容易在新场景里被唤醒；有时也会用暗示代替一句直白的请求。",
    },
    love: {
      en: "You offer shelter and want it returned in kind. Small, remembered details matter more to you than grand gestures.",
      zh: "你愿意给人遮风挡雨，也希望被同样接住。比起盛大场面，被记住的小细节更能打动你。",
    },
    career: {
      en: "Care-oriented, people-facing and home-connected work — hospitality, education, health, community — rewards your attentive ear.",
      zh: "照护型、与人相关或与「家」有关的工作，如服务、教育、健康、社群，都看重你细致倾听的能力。",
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
      zh: "狮子总能给场面带来温度。你靠全心投入地表达来创造，也有一种本领：让身边的人感到「被看见」，而不只是「被围观」。",
    },
    strengths: {
      en: "Courage to be visible, loyalty to your people, and a generous instinct to credit others.",
      zh: "敢于站到光下、对身边的人护短，也乐于把功劳分出去。",
    },
    challenges: {
      en: "Approval can become a dependency, and pride may make it hard to ask for help early.",
      zh: "容易把外界认可当成燃料；自尊心也可能让「开口求助」变得太晚。",
    },
    love: {
      en: "You love with open hands and expect sincerity in return. Admiration fuels you, but mutual respect is what keeps you there.",
      zh: "你爱得坦荡，也期待同等真诚。欣赏能点亮你，真正让你留下来的，是彼此的尊重。",
    },
    career: {
      en: "Stage-facing, creative and leadership roles suit you: brand, performance, direction, and any work that needs a clear signature.",
      zh: "需要上台、需要创造、需要担纲的岗位都合拍：品牌、演艺、主创，以及任何需要鲜明个人印记的工作。",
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
      zh: "处女座总能看见别人擦肩而过的细节。你的体贴藏在打磨里：把粗糙的念头做成能跑的流程，把一团乱麻拆成可以一步步执行的清单。",
    },
    strengths: {
      en: "Analytical clarity, dependable execution, and an eye for quality that raises the whole room.",
      zh: "分析清楚、执行可靠，对品质的较真常常顺手把整件事的水准抬高一截。",
    },
    challenges: {
      en: "Self-criticism can be louder than necessary, and perfectionism may delay shipping something good enough.",
      zh: "对自己的苛责有时过响；追求完美也可能让「已经够好」的东西迟迟交不出去。",
    },
    love: {
      en: "You express devotion through practical acts. A partner who notices your effort and does not demand constant reassurance earns your trust.",
      zh: "你把心意落在具体行动里。若对方看得见你的付出、也不必反复确认，你就很容易交出信任。",
    },
    career: {
      en: "Analysis, editing, healthcare, operations and product quality are natural homes for your methodical mind.",
      zh: "分析、编辑、医疗、运营与品控，都特别适合你讲方法、重标准的头脑。",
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
      zh: "天秤本能地会替两边都称一称。你最出彩的时刻，不是把和气当妥协，而是把平衡做成一种设计：让立场不同的人依然能并肩站住。",
    },
    strengths: {
      en: "Fairness, social grace, and a sharp eye for proportion in ideas, spaces and relationships.",
      zh: "讲公平、有分寸，对观点、空间与关系里的「比例感」尤其敏锐。",
    },
    challenges: {
      en: "Keeping the peace can postpone a necessary decision; indecision sometimes disguises itself as flexibility.",
      zh: "为了维持气氛可能推迟该做的决定；犹豫有时还会披着「弹性」的外衣出现。",
    },
    love: {
      en: "You look for partnership in the full sense: equal effort, shared taste, and a conversation where both people leave better understood.",
      zh: "你要的是名副其实的「搭档」：投入对等、趣味相投，聊完双方都比之前更懂彼此。",
    },
    career: {
      en: "Negotiation, design, law, curation and advisory work reward your ability to hold competing interests without losing clarity.",
      zh: "谈判、设计、法务、策展与顾问类工作，最需要你同时兜住多方诉求又不失判断力。",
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
      zh: "天蝎不习惯浮在表面。比起收集十几个客套印象，你更愿意把一个真相看透；那份沉得住气的韧性，往往比声势更有力量。",
    },
    strengths: {
      en: "Emotional intensity, investigative focus, and the ability to rebuild after a hard ending.",
      zh: "情感浓度高、钻研得进去，也擅长在艰难收场之后重新把自己搭起来。",
    },
    challenges: {
      en: "Trust is earned slowly and can be slow to return; unresolved suspicion may turn into silence.",
      zh: "信任建立得慢，修复得更慢；没说破的疑虑有时会变成沉默。",
    },
    love: {
      en: "You seek loyalty and real intimacy, not half-hearted proximity. Once committed, you protect the bond with quiet, unshowy devotion.",
      zh: "你要的是忠诚与真正的靠近，而不是若即若离。一旦认定，便会用安静而不张扬的方式守住这段关系。",
    },
    career: {
      en: "Research, strategy, investigation, finance and crisis work suit your tolerance for complexity and high stakes.",
      zh: "研究、策略、调查、金融与危机处理，都吃得消你对复杂局面和高压的耐受力。",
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
      zh: "射手总在追问更大的问题。你靠「动起来」学习：跨越地域、学科和成见；而被现实检验过的乐观，才最有说服力。",
    },
    strengths: {
      en: "Big-picture thinking, candid enthusiasm, and the courage to start over when a path stops fitting.",
      zh: "看得开格局、热忱不藏，也敢在一条路不再适合时干脆重来。",
    },
    challenges: {
      en: "Commitment to the next horizon can leave details — and sometimes people — behind.",
      zh: "奔向下一片地平线时，细节甚至身边的人，有时会被落在后面。",
    },
    love: {
      en: "You need a partner who is also a fellow traveller. Room to explore and a shared sense of humour keep the bond light and alive.",
      zh: "你需要一个能同行的人。留出探索空间、又笑得到一起，关系才不会闷住。",
    },
    career: {
      en: "Travel, publishing, education, cross-border business and strategy benefit from your range and appetite for new terrain.",
      zh: "跨境业务、出版、教育、旅行与策略，都能用上你的广度和对新领域的胃口。",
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
      zh: "摩羯按季节思考，不按冲刺思考。你信奉能复利的努力，愿意为也许要几年才兑现的目标悄悄搭好骨架，然后真把它搭成。",
    },
    strengths: {
      en: "Long-range discipline, accountability, and calm judgement when pressure is high.",
      zh: "长线自律、敢于担责，压力越大反而越沉得住气。",
    },
    challenges: {
      en: "Duty can crowd out rest, and self-worth may get tied too tightly to measurable output.",
      zh: "责任感容易挤掉休息，也容易把自我价值绑死在可量化的产出上。",
    },
    love: {
      en: "You show up and build. Reliability is your strongest declaration, though it helps to say the warm part out loud now and then.",
      zh: "你用「在场」和「建设」表达心意。靠谱是最有力的告白，只是偶尔也该把柔软那句说出口。",
    },
    career: {
      en: "Leadership, governance, infrastructure, finance and any long-horizon enterprise reward your ability to turn ambition into systems.",
      zh: "管理、治理、基建、金融与任何长周期事业，都看重你把野心变成体系的能力。",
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
      zh: "宝瓶总习惯退半步，好看清这间屋子缺了什么。你的想法常常先显得「怪」，过一阵才显得「本来就该如此」；你在意的是能托住更多人的系统。",
    },
    strengths: {
      en: "Original framing, intellectual independence, and loyalty to principles over popularity.",
      zh: "视角原创、思路独立，认原则多过认人气。",
    },
    challenges: {
      en: "Detachment can read as coldness, and resisting convention may make ordinary collaboration unnecessarily hard.",
      zh: "保持距离容易被读成冷淡；一味反常规，也可能让本来简单的协作变复杂。",
    },
    love: {
      en: "You want friendship inside romance and space around both. A partner who respects your oddities and ideals will keep your interest far longer than charm alone.",
      zh: "你希望爱情里住着友情，彼此都留得出空间。尊重你的怪念头和坚持的人，比单纯会撩的人更能留住你。",
    },
    career: {
      en: "Technology, research, design systems, social innovation and product strategy fit a mind built to question defaults.",
      zh: "技术、研究、设计系统、社会创新与产品策略，都适合擅长追问「为什么一定要这样」的头脑。",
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
      zh: "双鱼总在事物定型之前，先触到它们的边缘。想象对你而言不是逃避，而是感知可能性的方式；温柔也不是软弱，是实打实的力气。",
    },
    strengths: {
      en: "Compassion, artistic receptivity, and the ability to adapt without losing your core.",
      zh: "有同理心、对美与情绪很敏锐，适应力强却不容易丢掉内核。",
    },
    challenges: {
      en: "Boundaries can blur under other people's moods, and vague intentions may leave important things unsaid.",
      zh: "容易被别人的情绪浸没而模糊了边界；心意含糊时，重要的话也可能一直没说出口。",
    },
    love: {
      en: "You love generously and intuitively. Clarity is kindness too — naming what you need protects the tenderness you want to give.",
      zh: "你爱得饱满又凭直觉。把需要说清楚也是一种体贴，它能护住你最想给出的那份柔软。",
    },
    career: {
      en: "Creative work, storytelling, counselling, music and healing-oriented fields let your sensitivity become a craft.",
      zh: "创意、叙事、咨询、音乐与疗愈相关的工作，最能把你的敏感磨成一门手艺。",
    },
    lucky: { color: { en: "Seafoam", zh: "海沫蓝" }, number: 12 },
  },
};
