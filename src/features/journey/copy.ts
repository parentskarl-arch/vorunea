import type { Locale } from "@/types";
import type { NextStepTarget } from "./next-step";

/**
 * Copy for the feature spine (next-step card, home resume strip).
 *
 * Kept in this module rather than messages/{zh,en}.json so the i18n leaf-key
 * contract stays untouched. Chinese and English are written natively — same
 * offer, same invitation, not translations of each other.
 */

export interface NextStepTargetCopy {
  title: string;
  body: string;
  cta: string;
}

export interface JourneyCopy {
  eyebrow: string;
  secondaryJoin: string;
  targets: Record<NextStepTarget, NextStepTargetCopy>;
  short: Record<NextStepTarget, string>;
  resume: {
    eyebrow: string;
    title: string;
    body: string;
  };
}

export const JOURNEY_UI: Record<Locale, JourneyCopy> = {
  zh: {
    eyebrow: "下一步",
    secondaryJoin: "或者",
    targets: {
      horoscope: {
        title: "今天的天象，落到你那个星座上",
        body: "同一个天象，十二个星座各有各的过法。选你的星座，看今天的焦点、一个提醒，和一件今天就能做的小事。",
        cta: "看今天的运势 →",
      },
      daily_draw: {
        title: "今天的星签还没抽",
        body: "每天第一张免费。抽一张，看看今天值得留意的那件小事，以及它对应的此刻天象。",
        cta: "抽今天的星签 →",
      },
      birth_chart: {
        title: "想知道为什么是你？",
        body: "今天的星象对所有人都成立。填一次出生日期、时间和城市，就能看到属于你的那张盘：太阳、月亮、上升各在哪。",
        cta: "生成我的出生星盘 →",
      },
      astrologer: {
        title: "你的盘，还差一场对话",
        body: "那些反复冒出来的问题、卡了很久的地方，把星盘交给 AI 占星师，用你自己的话问一句。",
        cta: "问问 AI 占星师 →",
      },
      career: {
        title: "这些特质，放到工作里是什么样？",
        body: "中天、十宫、六宫和土星，看的是你做事的路数、习惯的工作节奏和长期成长。出生星盘结果页里有一份独立的职场视角，还能生成一张职场分享卡。",
        cta: "看看我的职场隐藏天赋 →",
      },
      compatibility: {
        title: "把这张盘放到另一个人旁边",
        body: "合盘看的是两张盘之间的角度：哪里天生合拍，哪里需要提前说清楚。不用注册，对方也不用有账号。",
        cta: "看看我们的合盘 →",
      },
      weekly: {
        title: "把今天放进这一周里看",
        body: "今天顺的事，这一周还会不会再遇到？本周运势按真实天象算到每一天的重点。",
        cta: "看本周运势 →",
      },
      monthly: {
        title: "这一个月，风往哪边吹？",
        body: "本月运势把整月的行运摊开：哪几天适合推进，哪几天适合收尾。",
        cta: "看本月运势 →",
      },
    },
    short: {
      horoscope: "今日运势 →",
      daily_draw: "今日星签 →",
      birth_chart: "出生星盘 →",
      astrologer: "AI 占星师 →",
      career: "职场视角 →",
      compatibility: "爱情合盘 →",
      weekly: "本周运势 →",
      monthly: "本月运势 →",
    },
    resume: {
      eyebrow: "上次你走到这里",
      title: "继续你那场对话",
      body: "这台设备记得你停在了哪一步——星盘、AI 解读、合盘，都还在原地。",
    },
  },
  en: {
    eyebrow: "Next step",
    secondaryJoin: "or",
    targets: {
      horoscope: {
        title: "Today's sky, landing on your sign",
        body: "One sky, twelve different days. Pick your sign for today's focus, one heads-up and one small thing you can actually do.",
        cta: "Read today's horoscope →",
      },
      daily_draw: {
        title: "Today's card is still face down",
        body: "First card each day is free. Draw one to see the small thing worth noticing — and the sky fact it points to.",
        cta: "Draw today's card →",
      },
      birth_chart: {
        title: "Want to know why it's you?",
        body: "Today's sky is true for everyone. Enter your birth date, time and city once to see the chart that is actually yours — Sun, Moon and Rising.",
        cta: "Get my birth chart →",
      },
      astrologer: {
        title: "Your chart could use a conversation",
        body: "That question that keeps coming back, the spot you have been stuck on — hand your chart to the AI astrologer and ask it in your own words.",
        cta: "Ask the AI astrologer →",
      },
      career: {
        title: "What does your chart look like at work?",
        body: "The Midheaven, 10th and 6th houses and Saturn point to how you work, the rhythm you settle into, and how you grow over time. Your birth-chart result includes a separate career view and a shareable career card.",
        cta: "See my hidden work strengths →",
      },
      compatibility: {
        title: "Put this chart next to someone else's",
        body: "Synastry reads the angles between two charts: where you click without effort, and where a heads-up helps. No sign-up, and they do not need an account.",
        cta: "See your compatibility →",
      },
      weekly: {
        title: "Put today inside the week",
        body: "If today went well, does the week keep it going? The weekly reading uses the real sky to map each day's focus.",
        cta: "See this week →",
      },
      monthly: {
        title: "Where is this month's wind blowing?",
        body: "The monthly reading lays out the whole month's transits: which days to push, which days to wrap up.",
        cta: "See this month →",
      },
    },
    short: {
      horoscope: "Today's horoscope →",
      daily_draw: "Today's card →",
      birth_chart: "Birth chart →",
      astrologer: "AI astrologer →",
      career: "Career view →",
      compatibility: "Compatibility →",
      weekly: "This week →",
      monthly: "This month →",
    },
    resume: {
      eyebrow: "Where you left off",
      title: "Pick up that conversation",
      body: "This device remembers which step you reached — the chart, the reading and the synastry are still waiting.",
    },
  },
};
