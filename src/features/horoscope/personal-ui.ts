import type { Locale } from "@/types";

/**
 * UI copy for the personal daily panel on the horoscope page.
 * Chinese and English are written independently; kept out of messages/*.json
 * so the site-wide 517-leaf translation contract stays untouched.
 */

export interface PersonalUiCopy {
  eyebrow: string;
  title: string;
  houseLabel: string;
  stepLabel: string;
  aspectLabel: string;
  privacyNote: string;
  ctaTitle: string;
  ctaHint: string;
  ctaButton: string;
}

export const PERSONAL_UI: Record<Locale, PersonalUiCopy> = {
  zh: {
    eyebrow: "按你的星盘算",
    title: "今天的月亮，走在你的盘上",
    houseLabel: "今日宫位",
    stepLabel: "今日一小步",
    aspectLabel: "与你的本命",
    privacyNote: "出生资料保存在这台设备上；每日计算与生成星盘时使用同一套计算服务。",
    ctaTitle: "想看自己的，而不是十二分之一的？",
    ctaHint: "生成星盘后，这里每天显示月亮落在你的哪个宫、和你的本命行星成什么角度。资料只存本机。",
    ctaButton: "生成我的星盘",
  },
  en: {
    eyebrow: "Computed for your chart",
    title: "Today's Moon, on your chart",
    houseLabel: "Today's house",
    stepLabel: "One small step",
    aspectLabel: "To your natal",
    privacyNote: "Birth details stay on this device; the daily calculation uses the same service as chart generation.",
    ctaTitle: "Want yours, not one-twelfth of everyone?",
    ctaHint: "Once your chart exists, this card shows which house the Moon walks through for you today, and how it angles your natal planets. Details stay on this device.",
    ctaButton: "Generate my chart",
  },
};
