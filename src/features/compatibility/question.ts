import type { CompatibilityMetrics, DimensionId } from "./calculator";
import type { Locale } from "../../types";

/**
 * Native zh/en relationship prompts and a light "guess each other" moment.
 * All copy is written independently in each language, never translated.
 * The prompt card carries no score, sign, birth date, time or place.
 */

export interface QuestionCardCopy {
  eyebrow: string;
  scene: string;
  line: string;
  invite: string;
  save: string;
  saving: string;
  copy: string;
  copied: string;
  copyFailed: string;
  previewHint: string;
  disclaimer: string;
}

export interface LateGameCopy {
  eyebrow: string;
  scene: string;
  options: Array<{ label: string; reply: string }>;
  next: string;
  guessPrompt: string;
  share: string;
  shareButton: string;
  copied: string;
  copyFailed: string;
}

const QUESTIONS: Record<Locale, Record<DimensionId, QuestionCardCopy>> = {
  zh: {
    emotional: {
      eyebrow: "一句能发给对方的话 · 情绪默契",
      scene: "一个说「没事」，另一个真的以为没事。热闹的时候最好过，安静下来才容易各想各的。",
      line: "我说「没事」的时候，你希望我再多问一句，还是先给我一点空间？",
      invite: "咱俩好像就是这样，你选哪个？",
      save: "保存问题卡",
      saving: "正在做卡…",
      copy: "复制发给对方",
      copied: "已复制，可以直接发给对方",
      copyFailed: "复制没成功，长按下面这句话就能复制",
      previewHint: "这张卡没有分数，也没有出生资料，发给对方时不会暴露星盘。",
      disclaimer: "占星文化娱乐与自我探索，不预测关系结果",
    },
    attraction: {
      eyebrow: "一句能发给对方的话 · 吸引与火花",
      scene: "最先让你心动的那个小动作，可能过了一年还在悄悄起作用。也可能早就换了，只是没人提。",
      line: "最开始让我心动的那个小动作，现在还管用吗？",
      invite: "我想听你说说，你那一下是什么时候开始的。",
      save: "保存问题卡",
      saving: "正在做卡…",
      copy: "复制发给对方",
      copied: "已复制，可以直接发给对方",
      copyFailed: "复制没成功，长按下面这句话就能复制",
      previewHint: "这张卡没有分数，也没有出生资料，发给对方时不会暴露星盘。",
      disclaimer: "占星文化娱乐与自我探索，不预测关系结果",
    },
    communication: {
      eyebrow: "一句能发给对方的话 · 沟通节奏",
      scene: "同一句「随便」，一个人听见的是「你定就好」，另一个人听见的是「你怎么都不在意」。都不是故意的。",
      line: "我回「随便」的时候，你更希望我直接给个答案，还是说一句我其实想吃什么？",
      invite: "咱俩好像经常卡在这一句上，你听的是哪一种？",
      save: "保存问题卡",
      saving: "正在做卡…",
      copy: "复制发给对方",
      copied: "已复制，可以直接发给对方",
      copyFailed: "复制没成功，长按下面这句话就能复制",
      previewHint: "这张卡没有分数，也没有出生资料，发给对方时不会暴露星盘。",
      disclaimer: "占星文化娱乐与自我探索，不预测关系结果",
    },
    rhythm: {
      eyebrow: "一句能发给对方的话 · 生活节拍",
      scene: "突然多出一个周末，一个人已经开始查车票，另一个人只想把闹钟关掉。谁都没做错，只是充电方式不一样。",
      line: "要是明天突然多出一天假，你第一件想做的事是出门，还是把门关上？",
      invite: "我猜咱俩答案不一样，你先说？",
      save: "保存问题卡",
      saving: "正在做卡…",
      copy: "复制发给对方",
      copied: "已复制，可以直接发给对方",
      copyFailed: "复制没成功，长按下面这句话就能复制",
      previewHint: "这张卡没有分数，也没有出生资料，发给对方时不会暴露星盘。",
      disclaimer: "占星文化娱乐与自我探索，不预测关系结果",
    },
  },
  en: {
    emotional: {
      eyebrow: "Something to send them · Emotional ease",
      scene: "One person says 'I'm fine' and the other takes it at face value. Easy enough when you're out having fun; quieter nights are where the wires cross.",
      line: "When I say 'I'm fine', what would actually help — one more question, or a little space?",
      invite: "Feel like this could be us. Which one would you want?",
      save: "Save question card",
      saving: "Making card…",
      copy: "Copy to send",
      copied: "Copied — ready to send them",
      copyFailed: "Copy didn't work; long-press the line below to copy",
      previewHint: "No score and no birth details on this card — your charts stay private.",
      disclaimer: "Astrology for fun and self-exploration, not a relationship forecast",
    },
    attraction: {
      eyebrow: "Something to send them · Spark & attraction",
      scene: "The tiny thing that first caught your eye can keep working long after you stop noticing it. Or it might have changed without anyone saying so.",
      line: "That little thing that got me at the start — does it still do anything for you?",
      invite: "Tell me which moment it was for you.",
      save: "Save question card",
      saving: "Making card…",
      copy: "Copy to send",
      copied: "Copied — ready to send them",
      copyFailed: "Copy didn't work; long-press the line below to copy",
      previewHint: "No score and no birth details on this card — your charts stay private.",
      disclaimer: "Astrology for fun and self-exploration, not a relationship forecast",
    },
    communication: {
      eyebrow: "Something to send them · Conversation flow",
      scene: "The same 'whatever' can land as 'I trust your call' for one person and 'you don't care' for the other. Neither is meant that way.",
      line: "When I say 'whatever', would it help more if I picked something, or told you what I actually feel like?",
      invite: "We might be reading that word differently — which one do you hear?",
      save: "Save question card",
      saving: "Making card…",
      copy: "Copy to send",
      copied: "Copied — ready to send them",
      copyFailed: "Copy didn't work; long-press the line below to copy",
      previewHint: "No score and no birth details on this card — your charts stay private.",
      disclaimer: "Astrology for fun and self-exploration, not a relationship forecast",
    },
    rhythm: {
      eyebrow: "Something to send them · Shared rhythm",
      scene: "Hand someone an unexpected free weekend: one starts looking at train tickets, the other turns off the alarm. Neither is wrong — they just recharge differently.",
      line: "If you woke up tomorrow with an extra day off, would you head out first or close the curtains first?",
      invite: "I'm guessing we'd pick different ones. You go first.",
      save: "Save question card",
      saving: "Making card…",
      copy: "Copy to send",
      copied: "Copied — ready to send them",
      copyFailed: "Copy didn't work; long-press the line below to copy",
      previewHint: "No score and no birth details on this card — your charts stay private.",
      disclaimer: "Astrology for fun and self-exploration, not a relationship forecast",
    },
  },
};

const LATE_GAME: Record<Locale, LateGameCopy> = {
  zh: {
    eyebrow: "我们俩会选同一个答案吗？",
    scene: "约好七点见，对方六点五十说要迟到半小时。你最想先听到哪句？",
    options: [
      {
        label: "「我七点半到。」",
        reply: "有个准信，你就能安排这半小时。你会希望对方出发时再说一声吗？",
      },
      {
        label: "「让你久等了。」",
        reply: "听到这一句，你才知道对方也在意你的时间。要是只发了定位，你会介意吗？",
      },
      {
        label: "「先点你爱吃的。」",
        reply: "有人惦记着你还饿着，气可能就消了一半。换成你，会替对方点什么？",
      },
    ],
    next: "猜猜对方会选哪句",
    guessPrompt: "你选了哪句？再猜猜对方会选哪句，然后把这句发过去，让两个人自己揭晓。",
    share: "我猜你跟我选的不一样。约会迟到半小时，你最想先听到「几点到」「对不起」还是「先吃点东西」？你先选，我再公布我的答案。",
    shareButton: "复制这段发给对方",
    copied: "已复制，发出去让对方先选",
    copyFailed: "复制没成功，长按上面那段话就能复制",
  },
  en: {
    eyebrow: "Would we pick the same one?",
    scene: "You agreed to meet at seven. At 6:50, they say they'll be half an hour late. Which line would you rather see first?",
    options: [
      {
        label: "\"I'll be there at 7:30.\"",
        reply: "A real time lets you do something with those thirty minutes. Would you want a second message once they leave?",
      },
      {
        label: "\"Sorry to keep you waiting.\"",
        reply: "It tells you they know your time matters too. Would a dropped pin alone have bothered you?",
      },
      {
        label: "\"Go ahead and order your favorite.\"",
        reply: "Someone remembering you're hungry takes half the sting out. What would you order for them?",
      },
    ],
    next: "Guess which one they'd pick",
    guessPrompt: "Now guess their answer, then send the prompt over and let the two of you reveal your picks.",
    share: "I bet we'd pick different ones. If you're thirty minutes late, which would you rather hear first: an exact arrival time, an apology, or 'order something you like'? You pick first, then I'll reveal mine.",
    shareButton: "Copy to send them",
    copied: "Copied — send it and let them pick first",
    copyFailed: "Copy didn't work; long-press the message above to copy",
  },
};

/** Pick the dimension with the lowest score, so the prompt meets the real friction first. */
export function pickQuestionDimension(metrics: CompatibilityMetrics): DimensionId {
  const order: DimensionId[] = ["communication", "emotional", "attraction", "rhythm"];
  return order.reduce((best, id) => {
    const cur = metrics.dimensions.find((d) => d.id === id)?.score ?? 100;
    const prev = metrics.dimensions.find((d) => d.id === best)?.score ?? 100;
    return cur < prev ? id : best;
  }, order[0]);
}

export function getQuestionCard(locale: Locale, dimension: DimensionId): QuestionCardCopy {
  return QUESTIONS[locale][dimension];
}

export function getLateGame(locale: Locale): LateGameCopy {
  return LATE_GAME[locale];
}
