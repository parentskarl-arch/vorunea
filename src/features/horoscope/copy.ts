import type { ZodiacSignId } from "@/types";
import type { ForecastTheme } from "./calculator";

/**
 * Editorial reading fragments paired with the deterministic sky calculation.
 * English and Chinese are written independently; no LLM is involved at runtime.
 */

export interface BilingualText {
  en: string;
  zh: string;
}

export const THEME_NOTES: Record<ZodiacSignId, Record<ForecastTheme, BilingualText>> = {
  aries: {
    flow: { en: "Momentum is on your side. Start the thing you have been circling, even if the first step is small.", zh: "势头站在你这边。绕了很久的那件事，今天可以先迈出最小的一步。" },
    steady: { en: "Your pace is right, but check whether everyone else has caught up before you change direction.", zh: "节奏没有错，改道之前不妨确认一下同行的人有没有跟上。" },
    reset: { en: "A pause is not a defeat. Recharge before you sprint, and save the sharp words for tomorrow.", zh: "停一下不是认输。冲刺前先把电充满，锋利的话留到明天再说。" },
  },
  taurus: {
    flow: { en: "Small, concrete progress feels especially good today. Protect a block of unhurried time for what matters.", zh: "今天最舒服的是看得见的细小进展。给重要的事留一段不被打断的从容时间。" },
    steady: { en: "Stay with the plan you already trust; today rewards consistency more than novelty.", zh: "沿着已经验证过的节奏走，今天「稳定」比「新鲜」更划算。" },
    reset: { en: "If something has felt stuck, loosen your grip on one detail rather than forcing the whole thing.", zh: "若觉得卡住了，先松开一个细节，不必硬推整件事。" },
  },
  gemini: {
    flow: { en: "A casual exchange may open a door you did not expect. Follow the thread, then write down the useful part.", zh: "一次随口聊天可能推开一扇没预料的门。顺着聊，但记得把有用的线索记下来。" },
    steady: { en: "Two good ideas are competing for your attention. Pick one to finish before opening another tab.", zh: "两个好点子正在抢注意力。先收尾一个，再开下一个窗口。" },
    reset: { en: "Too much noise can dull your sharpest thought. One quiet hour will do more than five busy ones.", zh: "信息太杂会磨钝最灵的念头。安静的一小时，胜过忙碌的五小时。" },
  },
  cancer: {
    flow: { en: "Your instinct reads the room accurately today. Trust it, and let someone close know what you need.", zh: "今天你对气氛的直觉很准。相信它，也把需要告诉亲近的人。" },
    steady: { en: "Care for others without forgetting your own reserve. A clear boundary keeps affection intact.", zh: "照顾别人时别忘给自己留余量。说清边界，心意反而更长久。" },
    reset: { en: "An old feeling may knock on the door. Notice it without letting it decide your whole day.", zh: "旧情绪可能来敲门。看见它就好，别让它替你决定一整天。" },
  },
  leo: {
    flow: { en: "Your presence warms the room. Share the work you are proud of — someone is ready to notice it.", zh: "你的气场今天很能照亮场面。大方展示让你骄傲的作品，正有人准备看见它。" },
    steady: { en: "Lead with generosity rather than applause. The respect you build quietly lasts longer.", zh: "今天更适合用大方而不是掌声来带队。悄悄攒下的尊重，留存更久。" },
    reset: { en: "You do not have to perform today. Step back from the spotlight and let yourself be cared for.", zh: "今天不必一直在台上。从聚光灯里退半步，也允许自己被照顾。" },
  },
  virgo: {
    flow: { en: "Details line up beautifully. Turn the rough draft into something you can actually ship.", zh: "细节今天格外顺手。把粗糙的草稿打磨成真正能交付的版本吧。" },
    steady: { en: "Let the checklist loosen its grip today. A good-enough version shipped on time beats a perfect one that's late.", zh: "清单可以先放一放。今天「够好就交」的版本，比「完美但迟到」的版本体面。" },
    reset: { en: "Perfectionism is louder than the facts today. Rest first, then judge the work with fresh eyes.", zh: "今天苛责的声音比事实更响。先休息，再用新的眼光回头看。" },
  },
  libra: {
    flow: { en: "A conversation finds its balance easily. Say the fair thing you have been holding back.", zh: "对话今天容易找到平衡。把那句一直没说出口的公道话讲出来。" },
    steady: { en: "Harmony is not the same as silence. A small, honest preference keeps the scales level.", zh: "和气不等于沉默。坦白说出一个小小的偏好，天平反而更稳。" },
    reset: { en: "You do not need to settle every side today. Give a decision a little time to ripen.", zh: "今天不必替所有立场做裁定。让决定多酝酿一会儿也没关系。" },
  },
  scorpio: {
    flow: { en: "Focus comes easily. Give your full attention to one thing that truly deserves depth.", zh: "专注力今天很容易聚拢。把全部心思交给一件真正值得深挖的事。" },
    steady: { en: "You see what others skim past. Share one insight, but leave the rest until trust is earned.", zh: "别人略过的东西你看得清。可以说出一点洞见，其余的等信任到位再谈。" },
    reset: { en: "Not every silence needs a hidden meaning. Let a small suspicion go and reclaim your energy.", zh: "不是每次沉默都藏着深意。放下一个小小的疑虑，把力气收回来。" },
  },
  sagittarius: {
    flow: { en: "Curiosity pays off. A book, a map or a stranger's story may reframe a plan you thought was fixed.", zh: "好奇心今天有回报。一本书、一张地图或一段陌生人的故事，可能改写你以为定死的计划。" },
    steady: { en: "Aim wide, then land one detail. Turning a big idea into a concrete step is today's quiet win.", zh: "眼界放开，落点收窄。把大想法变成一个具体动作，就是今天踏实的胜利。" },
    reset: { en: "Restlessness is a signal, not an order. Stay long enough to finish one thread before chasing the next.", zh: "坐不住是信号，不是命令。把手里这条线收完，再去追下一条。" },
  },
  capricorn: {
    flow: { en: "Long-term effort shows visible returns. Take on the structural task you have been postponing.", zh: "长线努力今天看得到回响。把一直往后放的那件基础性工作接起来。" },
    steady: { en: "Consistency beats intensity. Keep your promises and let the compound effect do its work.", zh: "稳定胜过猛冲。守住承诺，让复利自己发挥作用。" },
    reset: { en: "The summit can wait. Protect one genuine break and notice that the world does not collapse.", zh: "山顶可以等。认真歇一次，你会发现天并不会塌。" },
  },
  aquarius: {
    flow: { en: "An unconventional angle clicks into place. Say the idea out loud — this is a good day to be heard.", zh: "一个不按常规的思路今天忽然对上了。把想法说出口，这是容易被听进去的一天。" },
    steady: { en: "Translate your vision into plain language so more people can help build it with you.", zh: "把你的设想翻译成大白话，让更多人能一起参与搭起来。" },
    reset: { en: "Stepping back from the group does not make you distant. A little solitude restores your signal.", zh: "从人群里退一步不等于疏远。独处一会儿，信号会重新清晰。" },
  },
  pisces: {
    flow: { en: "Imagination and feeling point in the same direction. Put what you sense into a concrete form.", zh: "想象与感受今天指向同一处。把感知到的东西落成具体模样吧。" },
    steady: { en: "Compassion is a strength when it has edges. Name what you can give and what you cannot.", zh: "有边界的善意才是力气。说清你能给什么、不能给什么。" },
    reset: { en: "Other people's moods are not your weather. Take off what is not yours and return to your own centre.", zh: "别人的情绪不是你的天气。卸下不属于你的部分，回到自己的中心。" },
  },
};

export const DAILY_TIPS: BilingualText[] = [
  { en: "Make one decision before noon.", zh: "在中午之前做掉一个决定。" },
  { en: "Send the message you have been drafting.", zh: "把写了很久没发的消息发出去。" },
  { en: "Take a walk without your phone.", zh: "不带手机散步十分钟。" },
  { en: "Write down one thing you are grateful for.", zh: "写下一件让你感激的小事。" },
  { en: "Clear one item off your list, not five.", zh: "只划掉清单上的一件事，不必五件。" },
  { en: "Ask a question instead of guessing.", zh: "用提问代替猜测。" },
  { en: "Give someone a specific compliment.", zh: "给一个人一句具体的赞美。" },
  { en: "Protect an hour of quiet.", zh: "留出一小时不被打扰的安静。" },
  { en: "Revisit a half-finished idea.", zh: "回头看一眼那个做了一半的念头。" },
  { en: "Say no to one low-value request.", zh: "对一件低价值的事说一次「不」。" },
  { en: "Do one small thing with your hands.", zh: "亲手做一件很小的事。" },
  { en: "Go to bed ten minutes earlier.", zh: "比平时早十分钟睡觉。" },
];
