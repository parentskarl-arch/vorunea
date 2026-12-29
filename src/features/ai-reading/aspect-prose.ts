import type { Aspect, ComputedChart } from "../birth-chart/calculator";
import type { Locale } from "../../types";
import { SIGN_NAMES, PLANET_NAMES } from "./labels";
import { PLANET_THEMES, ASPECT_ACTIONS } from "./knowledge";

/**
 * Turns a computed aspect into plain, chart-grounded prose in a three-beat
 * structure: name the felt experience -> normalize it ("you're not being
 * dramatic") -> hand over one concrete next step. No positions are inferred
 * here — every planet and sign comes from `ComputedChart`, and the action
 * sentences are fixed editorial copy that never predicts outcomes.
 */

type Harmony = "supportive" | "tension" | "intense";

/**
 * The felt-experience beat: one concrete, everyday sentence per planet pair.
 * Written independently in each language, never word-for-word translated.
 */
const PAIR_PLAIN: Record<string, { zh: string; en: string }> = {
  "Moon+Sun": {
    zh: "你表现出来的样子，和你真正觉得舒服的活法，经常对不上号——在外演一个角色，回家才卸下来。",
    en: "The person others see and the version of you that feels truly comfortable often don't match — you play a role out in the world and unwind only at home.",
  },
  "Mercury+Sun": {
    zh: "你想清楚的事，说出口总会打点折扣——脑子里一套话，嘴里另一套。",
    en: "What you've figured out inside often loses something on the way out — the sentence in your head is rarely the one you say.",
  },
  "Sun+Venus": {
    zh: "你欣赏什么样的人，和你想成为什么样的人，标准不完全一样——有时你会喜欢那些自己不敢活成的样子。",
    en: "What you admire in others and who you try to be aren't the same list — sometimes you're drawn to exactly what you don't let yourself live.",
  },
  "Mars+Sun": {
    zh: "你认定的事，身体比嘴先动——想证明自己的那股劲，往往直接变成行动。",
    en: "When something matters, your body moves before your mouth does — the urge to prove yourself turns straight into action.",
  },
  "Jupiter+Sun": {
    zh: "你天生想往大的想、往远的走，只是不一定每次都告诉自己为什么值得。",
    en: "You naturally think big and reach far, though you don't always tell yourself why it's worth it.",
  },
  "Saturn+Sun": {
    zh: "你对自己的标准定得高，习惯先看到自己哪里不够，再看到自己做到了什么。",
    en: "Your own bar sits high: you notice where you fall short before you notice what you've done.",
  },
  "Sun+Uranus": {
    zh: "你身上总有一点「不太合群」的部分——不是刻意反着来，是照标准流程走让你憋得慌。",
    en: "There's always a part of you that doesn't quite fit the script — not contrariness, just a low tolerance for canned routines.",
  },
  "Sun+Neptune": {
    zh: "「我到底是谁」这个问题，你的答案经常是流动的——今天想当 X，明天又觉得未必。",
    en: "Your answer to 'who am I' tends to stay fluid — certain of it one day, unsure the next.",
  },
  "Sun+Pluto": {
    zh: "你不太做半吊子的事——一旦认定方向，会把自己整个人押上去。",
    en: "You rarely do things halfway — once you commit to a direction, you stake the whole self on it.",
  },
  "Mercury+Moon": {
    zh: "脑子说「讲点逻辑」，心里说「我就是不舒服」——这两句话经常同时出现。",
    en: "Your head says 'be logical' while your gut says 'I just feel off' — and both speak at once.",
  },
  "Moon+Venus": {
    zh: "让你心动的人，和让你安心的人，常常不是同一种——你可能在两者之间来回摇摆过。",
    en: "The people who excite you and the people who calm you are often not the same type — you've probably swung between the two.",
  },
  "Mars+Moon": {
    zh: "情绪一上来，火气比理由先到——事后你可能还会为那句话后悔。",
    en: "When emotion spikes, the temper arrives before the reasons do — and you may regret the words afterwards.",
  },
  "Jupiter+Moon": {
    zh: "心情不好的时候，你容易想「换个环境就好了」——旅行、新计划、大改变。",
    en: "When you feel low, the first fix that comes to mind is 'somewhere else' — a trip, a new plan, a big change.",
  },
  "Moon+Saturn": {
    zh: "你难过的时候不太会直接说，容易自己憋着，还会反过来怪自己太敏感。",
    en: "When you're hurting you don't say it directly — you hold it in, then blame yourself for being 'too sensitive'.",
  },
  "Moon+Uranus": {
    zh: "你需要熟悉的安稳，又需要不被打扰的空间——而且你会在同一个人身上同时要这两样。",
    en: "You need the comfort of the familiar and space nobody enters uninvited — and you ask both of the same person.",
  },
  "Moon+Neptune": {
    zh: "你比别人更会读言外之意——一句模糊的回复，能让你想一整晚。",
    en: "You read between the lines better than most — one vague reply can keep you up all night.",
  },
  "Moon+Pluto": {
    zh: "你想被接住，又怕交出软肋——对方真靠近了，你反而先想撤。",
    en: "You want to be held but fear handing over the soft spot — the closer someone gets, the more you want to pull back.",
  },
  "Mercury+Venus": {
    zh: "你想对一个人好，但好话到嘴边会先掂量——怕说错，索性说得客气而保留。",
    en: "You want to be kind, but the words get weighed first — so you come out polite and slightly edited.",
  },
  "Mars+Mercury": {
    zh: "嘴比脑子快半拍——反应快是真的，说完才意识到语气重了也是真的。",
    en: "Your mouth is half a beat quicker than your filter — sharp in the moment, then you realize the tone landed hard.",
  },
  "Jupiter+Mercury": {
    zh: "你想问题容易想很大、想很远，收回来落细节反而要费点劲。",
    en: "Your mind runs big and far; pulling it back down to details takes deliberate effort.",
  },
  "Mercury+Saturn": {
    zh: "开口之前，你会在心里把话先过两三遍——想好了才说，说了就较真。",
    en: "Before you say something you rehearse it two or three times — and once you do speak, you mean it.",
  },
  "Mercury+Uranus": {
    zh: "你的想法经常跳步——别人还在第二句，你已经到结论了，中间省掉的论证得回头补给别人听。",
    en: "Your mind skips steps — you've landed on the conclusion while others are still on sentence two, and you have to backfill the logic.",
  },
  "Mercury+Neptune": {
    zh: "你的直觉经常比事实先到——想法很美，但要提醒自己核对一下再当真。",
    en: "Your intuition often arrives before the facts do — beautiful ideas, worth fact-checking before you trust them.",
  },
  "Mercury+Pluto": {
    zh: "你对话题总想挖到底——几句闲聊就能问到别人不想答的那一层。",
    en: "You dig conversations to the bottom — small talk somehow reaches the layer people would rather not answer.",
  },
  "Mars+Venus": {
    zh: "喜欢一个人时你行动力拉满——劲头和分寸之间的平衡，你经常要到事后才找得到。",
    en: "When you like someone your drive goes full throttle — you find the balance between eagerness and restraint only in hindsight.",
  },
  "Jupiter+Venus": {
    zh: "你对喜欢的东西下手大方——开心和「是不是花多了」经常同时到账。",
    en: "You're generous with what you love — the joy and the 'maybe that was a lot' tend to arrive together.",
  },
  "Saturn+Venus": {
    zh: "你不太信一见钟情，信任要一点点攒——喜欢是慢热的，但攒下来的很稳。",
    en: "You don't really do love at first sight; trust is saved up slowly, but what you build is solid.",
  },
  "Venus+Uranus": {
    zh: "你需要亲密，也需要空间——靠太近会想逃，离太远又开始想。",
    en: "You need closeness and room at once — too close and you itch to flee, too far and you start to miss.",
  },
  "Venus+Neptune": {
    zh: "你容易把喜欢的人想得太好——落差出现时，你先怪自己看走眼。",
    en: "You tend to idealize the people you like — when the gap appears, you blame your own eyes first.",
  },
  "Venus+Pluto": {
    zh: "你要么不太上心，要么爱得很深，中间档很少——感情里你容易全有或全无。",
    en: "You rarely like halfway: in love it's often all or nothing.",
  },
  "Mars+Jupiter": {
    zh: "你是「先冲再说」型选手——值不值得的账，经常冲完才开始算。",
    en: "You move first and calculate later — the 'was it worth it' math starts after the leap.",
  },
  "Mars+Saturn": {
    zh: "你想立刻动手，又怕做错，最后变成反复准备、迟迟不开工——不是懒，是两头在较劲。",
    en: "You want to start now and you're afraid of getting it wrong, so you over-prepare and delay — that's not laziness, it's two forces fighting.",
  },
  "Mars+Uranus": {
    zh: "你讨厌按部就班——中途改道对你不是意外，是常态。",
    en: "You hate following the script; changing course mid-way isn't an accident for you, it's the default.",
  },
  "Mars+Neptune": {
    zh: "你的干劲来得快、散得也快——计划容易停在「想得很美」那一步。",
    en: "Your drive spikes fast and fades fast — plans often stall at the 'sounds beautiful' stage.",
  },
  "Mars+Pluto": {
    zh: "你决定做的事，很难被劝退——不声不响，但就是不放手。",
    en: "Once you commit, it's very hard to talk you out of it — quietly, but you simply won't let go.",
  },
  "Jupiter+Saturn": {
    zh: "你一半想出去闯，一半想把根扎稳——两个声音轮流当主角。",
    en: "Half of you wants to push outward, half wants solid ground — the two voices take turns leading.",
  },
  "Jupiter+Uranus": {
    zh: "你的机会常常从「计划外」来——突如其来的提议反而适合你。",
    en: "Your openings tend to come from off-plan — the sudden, unexpected offers are the ones made for you.",
  },
  "Jupiter+Neptune": {
    zh: "你容易相信「大的、好的」可能性——希望是你的燃料，偶尔也是你的盲区。",
    en: "You believe in big, good possibilities — hope is your fuel, and now and then your blind spot.",
  },
  "Jupiter+Pluto": {
    zh: "你想做成的事，规模都不小——而且你有一种把资源拢到一起的本事。",
    en: "The things you set out to build are rarely small — and you have a knack for pulling resources together.",
  },
  "Saturn+Uranus": {
    zh: "一边想把现有的稳住，一边有个声音说「换个活法吧」——这个拉扯时不时回来一次。",
    en: "One side wants to keep things stable, another says 'live differently' — the tug-of-war comes back now and then.",
  },
  "Saturn+Neptune": {
    zh: "你想把边界立得清清楚楚，又舍不得对说不清的感受太狠——两件事经常打架。",
    en: "You want clear boundaries but can't be hard on feelings that resist labels — and the two often clash.",
  },
  "Saturn+Pluto": {
    zh: "压力最大的时候，你反而最有韧劲——你会把根上的问题翻出来，一次解决。",
    en: "Under the most pressure you're at your most stubborn — you dig out the root problem and deal with it once.",
  },
  "Uranus+Neptune": {
    zh: "你对「看不见的东西」格外敏感——氛围、动机、没说出口的部分。",
    en: "You're unusually sensitive to the invisible — atmosphere, motives, everything left unsaid.",
  },
};

/** The normalize beat: the same reassurance, tuned by how the two lines interact. */
const HARMONY_PLAIN: Record<Harmony, { zh: string; en: string }> = {
  supportive: {
    zh: "这两条线在你身上是顺的，属于自带的顺风局——不用练，用就行。",
    en: "These two lines run with each other, not against — it's a built-in tailwind; you don't need to train it, just use it.",
  },
  tension: {
    zh: "这不是你矫情，也不是性格缺陷——很多同款星盘的人都这样。别急着改掉一头，先承认两头都真实。",
    en: "You're not being dramatic and nothing is broken — plenty of people carry the same pattern. Don't rush to delete one side; admit both are real first.",
  },
  intense: {
    zh: "这不是你失控，是两股劲儿本来就拧在一起——劲儿大的时候，先认下来，再谈怎么用。",
    en: "That's not you losing control — two drives share one channel. When it surges, accept it first, then decide how to use it.",
  },
};

const HARMONY_OF: Record<string, Harmony> = {
  conjunction: "intense",
  sextile: "supportive",
  trine: "supportive",
  square: "tension",
  opposition: "tension",
};

function pairKey(a: string, b: string): string {
  return [a, b].sort().join("+");
}

function signOf(chart: ComputedChart, planetId: string) {
  return chart.planets.find((p) => p.id === planetId)?.sign ?? null;
}

/** Renders one specific computed aspect as plain three-beat prose. */
export function renderAspect(chart: ComputedChart, locale: Locale, aspect: Aspect): string {
  const signA = signOf(chart, aspect.a);
  const signB = signOf(chart, aspect.b);
  if (!signA || !signB) return "";

  const pn = (id: string) => PLANET_NAMES[locale][id] ?? id;
  const sn = (id: NonNullable<typeof signA>) => SIGN_NAMES[locale][id];
  const harmony = HARMONY_OF[aspect.type] ?? "supportive";
  const action = ASPECT_ACTIONS[aspect.type][locale];
  const pair = PAIR_PLAIN[pairKey(aspect.a, aspect.b)];
  const lead = locale === "zh"
    ? `${pn(aspect.a)}在${sn(signA)}、${pn(aspect.b)}在${sn(signB)}——这组相位说的其实就是一件事：`
    : `${pn(aspect.a)} in ${sn(signA)} and ${pn(aspect.b)} in ${sn(signB)} — this pairing really comes down to one thing: `;

  if (locale === "zh") {
    if (pair) {
      return `${lead}${pair.zh}${HARMONY_PLAIN[harmony].zh}${action}`;
    }
    const domainA = PLANET_THEMES[aspect.a]?.domain.zh ?? pn(aspect.a);
    const domainB = PLANET_THEMES[aspect.b]?.domain.zh ?? pn(aspect.b);
    return `${lead}你的${domainA}和${domainB}两条线怎么相处。${HARMONY_PLAIN[harmony].zh}${action}`;
  }

  if (pair) {
    return `${lead}${pair.en} ${HARMONY_PLAIN[harmony].en} ${action}`;
  }
  const domainA = PLANET_THEMES[aspect.a]?.domain.en ?? pn(aspect.a);
  const domainB = PLANET_THEMES[aspect.b]?.domain.en ?? pn(aspect.b);
  return `${lead}how your ${domainA} and your ${domainB} get along. ${HARMONY_PLAIN[harmony].en} ${action}`;
}

/** First sentence of a rendered aspect — used where the full three beats are too long. */
export function firstBeat(text: string, locale: Locale): string {
  const sep = locale === "zh" ? "。" : ". ";
  const idx = text.indexOf(sep);
  return idx === -1 ? text : text.slice(0, idx + sep.length);
}

/**
 * Returns one chart-specific sentence describing the tightest aspect matching
 * the given planet ids. `include` narrows which planets must be involved;
 * when omitted, any personal-planet aspect is eligible.
 */
export function aspectSentence(
  chart: ComputedChart,
  locale: Locale,
  include?: string[]
): string {
  const wanted = include ? new Set(include) : null;
  const candidates = chart.aspects.filter((aspect) => {
    if (wanted && !wanted.has(aspect.a) && !wanted.has(aspect.b)) return false;
    return signOf(chart, aspect.a) !== null && signOf(chart, aspect.b) !== null;
  });
  const matched = candidates.find((aspect) => {
    if (!wanted) return true;
    return wanted.has(aspect.a) && wanted.has(aspect.b);
  }) ?? candidates[0];
  return matched ? renderAspect(chart, locale, matched) : "";
}
