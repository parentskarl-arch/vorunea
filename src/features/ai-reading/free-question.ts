import type { ComputedChart, PlanetPlacement } from "../birth-chart/calculator";
import { ZODIAC_PROFILES } from "../zodiac/data";
import type { Locale } from "../../types";
import { PLANET_THEMES } from "./knowledge";
import { PLANET_NAMES, SIGN_NAMES } from "./labels";
import { aspectSentence } from "./aspect-prose";
import type { TopicId } from "./questions";

/**
 * Free-form questions are often specific emotional situations ("I feel guilty
 * when I rest", "I pull away when someone gets close"). Falling back to one of
 * the five preset topic answers made different people receive identical text.
 * These motifs map the situation to the chart placements that actually speak to
 * it, without inventing any fact that was not calculated.
 */

export interface FreeQuestionResult {
  topic: TopicId;
  answer: string;
  motif: string;
}

interface Context {
  chart: ComputedChart;
  sun: (typeof ZODIAC_PROFILES)[keyof typeof ZODIAC_PROFILES];
  moon: (typeof ZODIAC_PROFILES)[keyof typeof ZODIAC_PROFILES];
  venus: PlanetPlacement;
  mars: PlanetPlacement;
  mercury: PlanetPlacement;
  saturn: PlanetPlacement;
  jupiter: PlanetPlacement;
  venusProfile: (typeof ZODIAC_PROFILES)[keyof typeof ZODIAC_PROFILES];
  marsProfile: (typeof ZODIAC_PROFILES)[keyof typeof ZODIAC_PROFILES];
  mercuryProfile: (typeof ZODIAC_PROFILES)[keyof typeof ZODIAC_PROFILES];
  saturnProfile: (typeof ZODIAC_PROFILES)[keyof typeof ZODIAC_PROFILES];
  jupiterProfile: (typeof ZODIAC_PROFILES)[keyof typeof ZODIAC_PROFILES];
  rising: (typeof ZODIAC_PROFILES)[keyof typeof ZODIAC_PROFILES] | null;
  sn: (id: keyof typeof SIGN_NAMES.zh) => string;
  pn: (id: string) => string;
  asp: (planets: string[]) => string;
  est: string;
  lower: (text: string) => string;
}

interface Motif {
  id: string;
  topic: TopicId;
  re: RegExp;
  zh: (c: Context) => string;
  en: (c: Context) => string;
}

const MOTIFS: Motif[] = [
  {
    id: "routine_boredom",
    topic: "love",
    re: /例行|一成不变|变平淡|没新鲜感|腻了|失去兴趣|稳定下来就|太安稳|新鲜劲|routine|bored|lose interest|same old|monotonous|settles? into/i,
    zh: (c) =>
      `你问的是「一开始有劲、稳定下来就淡了」。${c.sn(c.venus.sign)}金星决定了什么会让你动心：${c.venusProfile.love.zh} 但让热度持续的是${c.sn(c.mars.sign)}火星：${c.marsProfile.love.zh} 前者管「被点燃」，后者管「愿意持续投入」，本来就不是同一件事。${c.asp(["Venus", "Mars"]) || c.asp(["Venus", "Moon"])} 再往下看，${c.sn(c.chart.moonSign)}月亮要的安心感是${c.moon.love.zh} 所以值得分辨的是：你在厌倦重复，还是在厌倦某一种相处节奏——这两者的解法并不一样。${c.est}`,
    en: (c) =>
      `What you describe is the drop once the initial spark turns into a routine. ${c.sn(c.venus.sign)} Venus says what pulls you in: ${c.venusProfile.love.en} What sustains momentum is a different placement, ${c.sn(c.mars.sign)} Mars: ${c.marsProfile.love.en} One lights the fuse, the other decides whether you keep showing up. ${c.asp(["Venus", "Mars"]) || c.asp(["Venus", "Moon"])} Your ${c.sn(c.chart.moonSign)} Moon adds the deeper need — ${c.lower(c.moon.love.en)} It helps to separate boredom with repetition from boredom with a particular rhythm; they call for different moves.${c.est}`,
  },
  {
    id: "pretend_indifference",
    topic: "identity",
    re: /装得无所谓|装作不在意|明明很在意|不敢表现出|压着情绪|假装不在乎|藏起在意|pretend|act indifferent|act like i don'?t care|hide.*feel|seem.*unbothered/i,
    zh: (c) =>
      `「明明很在意，却装得无所谓」，常常是${c.sn(c.chart.sunSign)}太阳想呈现的样子和${c.sn(c.chart.moonSign)}月亮真实感受之间隔了一层：太阳这边是${c.sun.overview.zh}，月亮这边却是${c.moon.love.zh} ${c.asp(["Sun", "Moon"])} ${c.sn(c.mercury.sign)}水星又决定了这话怎么被说出口——${c.mercuryProfile.overview.zh}，所以你更可能先把它压回去，而不是当场摊开。${c.est}`,
    en: (c) =>
      `Caring deeply while acting unbothered usually means your ${c.sn(c.chart.sunSign)} Sun and your ${c.sn(c.chart.moonSign)} Moon are not saying the same thing out loud. The Sun: ${c.sun.overview.en} The Moon, privately: ${c.lower(c.moon.love.en)} ${c.asp(["Sun", "Moon"])} ${c.sn(c.mercury.sign)} Mercury shapes what actually gets said — ${c.mercuryProfile.overview.en} — which is why the feeling tends to go back inside before it reaches the surface.${c.est}`,
  },
  {
    id: "rest_guilt",
    topic: "growth",
    re: /负罪感|一停下来|休息就|放空就|不敢休息|觉得该一直|guilty.*(break|rest|slow|idle)|rest.*guilt|take a break|can'?t relax|feel guilty when/i,
    zh: (c) =>
      `一歇下来就觉得不该，通常不是懒，而是${c.sn(c.saturn.sign)}土星把标准定得太实在：${c.saturnProfile.challenges.zh} ${c.sn(c.chart.moonSign)}月亮则决定「停下来」能不能真的让人放松：${c.moon.love.zh} ${c.asp(["Moon", "Saturn"]) || c.asp(["Mars", "Saturn"])} ${c.sn(c.mars.sign)}火星给的是发力节奏：${c.marsProfile.challenges.zh} 分清「补回体力」和「放弃要求」，往往比硬撑着不休息更接近土星真正想要的长期稳定。${c.est}`,
    en: (c) =>
      `Feeling guilty the moment you slow down is rarely about laziness. ${c.sn(c.saturn.sign)} Saturn sets the standard: ${c.saturnProfile.challenges.en} Your ${c.sn(c.chart.moonSign)} Moon decides whether rest actually feels allowed — ${c.lower(c.moon.love.en)} ${c.asp(["Moon", "Saturn"]) || c.asp(["Mars", "Saturn"])} ${c.sn(c.mars.sign)} Mars sets the pace you push at: ${c.marsProfile.challenges.en} Rest that restores you is not the same as dropping the standard Saturn cares about.${c.est}`,
  },
  {
    id: "emotional_boundary",
    topic: "relationships",
    re: /被别人的情绪|情绪牵着走|吸收别人的|别人的心情|没有自己的边界|情绪边界|容易被带跑|carried away by|absorb.*emotion|other people'?s (mood|emotion)|emotional boundary|too sensitive to others/i,
    zh: (c) =>
      `容易被别人的情绪带跑，先看${c.sn(c.chart.moonSign)}月亮怎么接收信号：${c.moon.love.zh} ${c.sn(c.saturn.sign)}土星标出边界该长在哪儿：${c.saturnProfile.challenges.zh} ${c.asp(["Moon", "Saturn"]) || c.asp(["Sun", "Moon"])}${c.rising ? ` 上升${c.sn(c.chart.risingSign!)}也影响你第一反应是挡住还是迎上去：${c.rising.overview.zh}` : ""} 具体到当下，先分清「这是谁的情绪」再决定要不要接手；${c.sn(c.mercury.sign)}水星的表达方式${c.mercuryProfile.overview.zh}，正好可以用来把这句区分说出口。${c.est}`,
    en: (c) =>
      `Being pulled along by other people's moods starts with how your ${c.sn(c.chart.moonSign)} Moon receives them: ${c.lower(c.moon.love.en)} ${c.sn(c.saturn.sign)} Saturn marks where a boundary belongs: ${c.saturnProfile.challenges.en} ${c.asp(["Moon", "Saturn"]) || c.asp(["Sun", "Moon"])}${c.rising ? ` Your ${c.sn(c.chart.risingSign!)} Ascendant also colours that first reaction: ${c.rising.overview.en}` : ""} In the moment, naming whose emotion it is before deciding whether to take it on helps — and ${c.sn(c.mercury.sign)} Mercury (${c.lower(c.mercuryProfile.overview.en)}) gives you the words for it.${c.est}`,
  },
  {
    id: "judgement_anxiety",
    topic: "career",
    re: /评价|评判|别人怎么看|怕被看轻|在意眼光|judge.*(work|me|my)|judgement|judgment|critici[sz]m|what others think|care.*opinion/i,
    zh: (c) =>
      `很在意别人怎么评价自己的工作，通常是${c.sn(c.saturn.sign)}土星的外部标准和${c.sn(c.chart.sunSign)}太阳的自我认同坐在了同一张桌上：土星这边${c.saturnProfile.challenges.zh}，太阳这边${c.sun.overview.zh} ${c.asp(["Sun", "Saturn"]) || c.asp(["Mercury", "Saturn"])}${c.chart.midheavenSign ? ` 中天${c.sn(c.chart.midheavenSign)}又给公共角色添了一层在意。` : ""} 把「能让作品变好的反馈」和「让人不安的认可」分开，比一味不在乎更现实；${c.sn(c.mercury.sign)}水星决定了你怎么消化这些话。${c.est}`,
    en: (c) =>
      `Caring a lot about how others judge your work often puts ${c.sn(c.saturn.sign)} Saturn's external standards in the same room as your ${c.sn(c.chart.sunSign)} Sun: Saturn — ${c.saturnProfile.challenges.en} Sun — ${c.sun.overview.en} ${c.asp(["Sun", "Saturn"]) || c.asp(["Mercury", "Saturn"])}${c.chart.midheavenSign ? ` A ${c.sn(c.chart.midheavenSign)} Midheaven adds a public-role layer.` : ""} Separating feedback that improves the work from approval that keeps you anxious is more workable than trying not to care; ${c.sn(c.mercury.sign)} Mercury shapes how you take it in.${c.est}`,
  },
  {
    id: "commitment_flight",
    topic: "love",
    re: /想逃|一靠近就退|关系稳定就|亲密就退|怕被绑住|越认真越|run whenever|pull away|get too close|starts to feel settled|commitment|withdraw|close.*scares/i,
    zh: (c) =>
      `关系一安定或一靠近就想退，很少是因为没感觉。${c.sn(c.chart.moonSign)}月亮决定「多近才算安全」：${c.moon.love.zh} ${c.sn(c.mars.sign)}火星决定靠近时的步幅：${c.marsProfile.love.zh} ${c.asp(["Moon", "Saturn"]) || c.asp(["Venus", "Saturn"]) || c.asp(["Mars", "Saturn"])} 而${c.sn(c.venus.sign)}金星仍在告诉你什么会把你拉回去：${c.venusProfile.love.zh} 比起一夜之间消失或逼自己留下，把「我需要一点空间」说清楚、步子放小，通常更好落地。${c.est}`,
    en: (c) =>
      `Wanting to step back just as a relationship settles or gets close is rarely a lack of feeling. ${c.sn(c.chart.moonSign)} Moon sets how much closeness feels safe: ${c.lower(c.moon.love.en)} ${c.sn(c.mars.sign)} Mars sets the pace at which you move in: ${c.marsProfile.love.en} ${c.asp(["Moon", "Saturn"]) || c.asp(["Venus", "Saturn"]) || c.asp(["Mars", "Saturn"])} ${c.sn(c.venus.sign)} Venus still says what draws you back — ${c.venusProfile.love.en} A smaller, named step tends to work better than either disappearing or forcing yourself to stay.${c.est}`,
  },
  {
    id: "perfectionism",
    topic: "growth",
    re: /不完美|完美主义|容错|容不下犯错|接受不了瑕疵|一点瑕疵|isn'?t perfect|imperfect|perfection|not good enough|mistake/i,
    zh: (c) =>
      `难以接受「不够好」，通常先要问${c.sn(c.saturn.sign)}土星：${c.saturnProfile.challenges.zh} ${c.sn(c.jupiter.sign)}木星则指向可以放心放宽、多试几次的地方：${c.jupiterProfile.strengths.zh} ${c.asp(["Jupiter", "Saturn"]) || c.asp(["Sun", "Saturn"])} ${c.sn(c.chart.moonSign)}月亮也决定了犯错时心里有多难受：${c.moon.challenges.zh} 与其把标准整个降下来，不如事先分清哪几处值得土星的严谨、哪几处「先这样就行」。${c.est}`,
    en: (c) =>
      `Finding it hard to accept anything short of perfect usually starts with ${c.sn(c.saturn.sign)} Saturn: ${c.saturnProfile.challenges.en} ${c.sn(c.jupiter.sign)} Jupiter points to where a little more room to experiment is available: ${c.jupiterProfile.strengths.en} ${c.asp(["Jupiter", "Saturn"]) || c.asp(["Sun", "Saturn"])} Your ${c.sn(c.chart.moonSign)} Moon also colours how a mistake feels inside — ${c.lower(c.moon.challenges.en)} Rather than lowering the bar across the board, decide in advance which parts deserve Saturn's care and which can be "good enough for now".${c.est}`,
  },
  {
    id: "pleasing_indecision",
    topic: "relationships",
    re: /迟迟做不了决定|怕让谁不高兴|怕得罪|不敢选|难做决定|总顺着别人|怕扫兴|indecis|can'?t decide|afraid.*(disappoint|upset)|please everyone/i,
    zh: (c) =>
      `迟迟拍不了板、总怕让谁不高兴，往往是${c.sn(c.chart.moonSign)}月亮把「别把气氛弄僵」看得很重：${c.moon.love.zh} ${c.sn(c.mercury.sign)}水星负责权衡利弊——${c.mercuryProfile.overview.zh}；${c.sn(c.mars.sign)}火星决定你敢不敢把选择推到台面上：${c.marsProfile.challenges.zh} ${c.asp(["Moon", "Venus"]) || c.asp(["Mercury", "Saturn"])} 可以试一个很小的动作：先写下「如果没人会不高兴，我会选哪个」，再看真正需要顾及的是哪一个人。${c.est}`,
    en: (c) =>
      `Stalling on a decision because you don't want to disappoint anyone often means your ${c.sn(c.chart.moonSign)} Moon weights keeping the peace heavily: ${c.lower(c.moon.love.en)} ${c.sn(c.mercury.sign)} Mercury weighs the options — ${c.lower(c.mercuryProfile.overview.en)} — and ${c.sn(c.mars.sign)} Mars sets whether you push a choice into the open: ${c.marsProfile.challenges.en} ${c.asp(["Moon", "Venus"]) || c.asp(["Mercury", "Saturn"])} One small move: write down what you would choose if nobody could be upset, then check which person actually needs considering.${c.est}`,
  },
  {
    id: "habit_change",
    topic: "growth",
    re: /改变习惯|改不掉|习惯太难|明知该变|总是改不了|戒不掉|habit|change.*hard|stuck in a rut|keep doing the same/i,
    zh: (c) =>
      `知道该变却老改不回来，多半不是意志力不够：${c.sn(c.saturn.sign)}土星管的是已经成形的旧结构，${PLANET_THEMES.Saturn.inSign.zh}。${c.sn(c.mars.sign)}火星管启动那一下，${c.marsProfile.career.zh} ${c.asp(["Mars", "Saturn"]) || c.asp(["Sun", "Saturn"])} ${c.sn(c.chart.moonSign)}月亮这边还连着熟悉感带来的安心：${c.moon.love.zh} 比起一次换掉整套习惯，把新动作缩到小得几乎不会失败，更符合土星起效的节奏。${c.est}`,
    en: (c) =>
      `Knowing you should change and still doing the same thing is rarely a willpower failure. ${c.sn(c.saturn.sign)} Saturn governs the structure already in place: ${PLANET_THEMES.Saturn.inSign.en}. ${c.sn(c.mars.sign)} Mars governs the moment of starting: ${c.marsProfile.career.en} ${c.asp(["Mars", "Saturn"]) || c.asp(["Sun", "Saturn"])} Your ${c.sn(c.chart.moonSign)} Moon also ties familiarity to feeling at ease — ${c.lower(c.moon.love.en)} A new step small enough that it can hardly fail suits Saturn's pace better than overhauling everything at once.${c.est}`,
  },
  {
    id: "procrastination",
    topic: "career",
    re: /拖延|一直没开始|启动不了|拖到最后|procrastin|keep putting off|can'?t get started|delay.*start/i,
    zh: (c) =>
      `一直拖着开不了头，先看${c.sn(c.mars.sign)}火星怎么启动：${c.marsProfile.challenges.zh} 再看${c.sn(c.saturn.sign)}土星是不是把「得先做对」放在了「先做」前面：${c.saturnProfile.challenges.zh} ${c.asp(["Mars", "Saturn"]) || c.asp(["Mercury", "Saturn"])} ${c.sn(c.mercury.sign)}水星${c.mercuryProfile.overview.zh}，所以把任务写成一句具体到能立刻动手的话，往往比列一整张计划更有用。${c.est}`,
    en: (c) =>
      `When you can't get started, look first at how ${c.sn(c.mars.sign)} Mars initiates: ${c.marsProfile.challenges.en} Then check whether ${c.sn(c.saturn.sign)} Saturn has put "do it right" ahead of "do it": ${c.saturnProfile.challenges.en} ${c.asp(["Mars", "Saturn"]) || c.asp(["Mercury", "Saturn"])} ${c.sn(c.mercury.sign)} Mercury (${c.lower(c.mercuryProfile.overview.en)}) means one sentence concrete enough to act on usually beats a full plan.${c.est}`,
  },
  {
    id: "validation_seeking",
    topic: "identity",
    re: /需要被认可|怕不被认可|总想证明|渴望肯定|被看见才|validation|need approval|prove myself|seeking praise/i,
    zh: (c) =>
      `总需要通过别人的肯定才敢确认自己，核心常是${c.sn(c.chart.sunSign)}太阳要被看见的方式${c.sun.overview.zh} 和${c.sn(c.chart.moonSign)}月亮需要的安全感${c.moon.love.zh} 叠在了一起。${c.asp(["Sun", "Venus"]) || c.asp(["Sun", "Moon"])} ${c.sn(c.venus.sign)}金星更在意被喜欢的感觉：${c.venusProfile.love.zh}${c.chart.midheavenSign ? ` 中天${c.sn(c.chart.midheavenSign)}又让「做得好不好」更容易被放大。` : ""} 把「我认可自己哪一步」和「别人点了几次头」分开记，会慢慢松动这个依赖。${c.est}`,
    en: (c) =>
      `Needing outside approval to feel sure of yourself usually brings together how your ${c.sn(c.chart.sunSign)} Sun wants to be seen (${c.sun.overview.en}) and what your ${c.sn(c.chart.moonSign)} Moon needs to feel safe (${c.lower(c.moon.love.en)}). ${c.asp(["Sun", "Venus"]) || c.asp(["Sun", "Moon"])} ${c.sn(c.venus.sign)} Venus adds the wish to be liked: ${c.venusProfile.love.en}${c.chart.midheavenSign ? ` A ${c.sn(c.chart.midheavenSign)} Midheaven can make public judgement feel louder.` : ""} Keeping separate note of what you endorse in yourself versus how often others nod helps loosen the dependence.${c.est}`,
  },
];

export function interpretFreeQuestion(
  question: string,
  chart: ComputedChart,
  locale: Locale
): FreeQuestionResult | null {
  const planet = (id: string) => chart.planets.find((p) => p.id === id)!;
  const sn = (id: keyof typeof SIGN_NAMES.zh) => `${ZODIAC_PROFILES[id].glyph} ${SIGN_NAMES[locale][id]}`;
  const ctx: Context = {
    chart,
    sun: ZODIAC_PROFILES[chart.sunSign],
    moon: ZODIAC_PROFILES[chart.moonSign],
    venus: planet("Venus"),
    mars: planet("Mars"),
    mercury: planet("Mercury"),
    saturn: planet("Saturn"),
    jupiter: planet("Jupiter"),
    venusProfile: ZODIAC_PROFILES[planet("Venus").sign],
    marsProfile: ZODIAC_PROFILES[planet("Mars").sign],
    mercuryProfile: ZODIAC_PROFILES[planet("Mercury").sign],
    saturnProfile: ZODIAC_PROFILES[planet("Saturn").sign],
    jupiterProfile: ZODIAC_PROFILES[planet("Jupiter").sign],
    rising: chart.risingSign ? ZODIAC_PROFILES[chart.risingSign] : null,
    sn,
    pn: (id: string) => PLANET_NAMES[locale][id] ?? id,
    asp: (planets: string[]) => aspectSentence(chart, locale, planets),
    est: chart.timeUnknown
      ? locale === "zh"
        ? "（出生时间未知，月亮及个人行星与相位按当地中午 12:00 估算；上升与宫位未计算。）"
        : " (Birth time unknown: Moon, personal planets and aspects are estimates for local noon 12:00; Ascendant and houses are not calculated.)"
      : "",
    lower: (text: string) => text.replace(/^./, (ch) => ch.toLowerCase()),
  };

  for (const motif of MOTIFS) {
    if (motif.re.test(question)) {
      const answer = motif[locale](ctx)
        .replace(/。，(?=\S)/g, "，")
        .replace(/，，/g, "，")
        .replace(/。。/g, "。");
      return { topic: motif.topic, answer, motif: motif.id };
    }
  }
  return null;
}
