import type { Locale } from "@/types";

/**
 * Three small, non-predictive challenges plus an evening check-in.
 * Chinese and English are written independently from everyday scenes.
 */

export interface ChallengeCopy {
  topic: string;
  title: string;
  action: string;
}

export interface EveningOption {
  label: string;
  reply: string;
}

export const ACTION_PROMPTS: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    challenges: [ChallengeCopy, ChallengeCopy, ChallengeCopy];
    colorPlay: string;
    eveningQuestion: string;
    eveningOptions: [EveningOption, EveningOption, EveningOption];
    noRecordHint: string;
  }
> = {
  zh: {
    eyebrow: "今日小动作",
    title: "今天只试一件小事，你的星座会分到哪一道题？",
    challenges: [
      {
        topic: "合作分工",
        title: "谁又默默把活接走了？",
        action: "下次说「我来吧」之前，先问一句「咱俩怎么分？」",
      },
      {
        topic: "表达好感",
        title: "把「下次约」变成哪一天？",
        action: "给想见的人两个选项。「周五喝杯东西，还是周日散步？」",
      },
      {
        topic: "结束拖延",
        title: "最难的那五分钟在哪儿？",
        action: "把一直没写的开头故意写差一点。写完再决定要不要改。",
      },
    ],
    colorPlay: "今天来玩找颜色。看看你的幸运色，会先出现在谁身上？",
    eveningQuestion: "今天那件小事，后来怎么样了？",
    eveningOptions: [
      { label: "做了，挺意外", reply: "哪一步比你想的容易？下次还想再试一次吗？" },
      { label: "试了一半", reply: "停在哪一步了？把下一步缩到两分钟能做到，会是什么？" },
      { label: "今天用不上", reply: "翻到朋友的星座，猜猜哪句话会让对方笑出来。" },
    ],
    noRecordHint: "还没做也没关系，晚上回来对照一下就行。",
  },
  en: {
    eyebrow: "One small thing",
    title: "Pick one tiny move for today — which challenge fits your sign?",
    challenges: [
      {
        topic: "Splitting the load",
        title: "Who quietly took over again?",
        action: "Before you say 'I'll handle it,' ask 'How do we split this?'",
      },
      {
        topic: "Making a move",
        title: "Turn 'let's hang out sometime' into a real day",
        action: "Give them two options: 'Coffee Friday, or a walk Sunday?'",
      },
      {
        topic: "Breaking the stall",
        title: "Where's the hardest five minutes?",
        action: "Write the opening badly on purpose. Decide whether to fix it after it exists.",
      },
    ],
    colorPlay: "Color hunt: keep an eye out for your lucky color today — who's the first person wearing it?",
    eveningQuestion: "So how did that small thing go?",
    eveningOptions: [
      { label: "Did it, surprise", reply: "Which part was easier than you expected? Would you try it again?" },
      { label: "Got halfway", reply: "Where did you stop? What would the next two-minute version look like?" },
      { label: "Not today", reply: "Scroll to a friend's sign and guess which line would make them laugh." },
    ],
    noRecordHint: "No pressure — come back tonight and check in whenever you're ready.",
  },
};
