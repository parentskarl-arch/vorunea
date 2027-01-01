import type { Locale } from "@/types";

/**
 * Native bilingual copy for career-lens links across the site.
 * Kept out of messages/{zh,en}.json so the 517 leaf-key contract stays intact.
 */
export const CAREER_LENS_CAMPAIGN = "career_lens";

/** Destination: the career view on the birth-chart result page. */
export function careerLensHref(
  campaign: string = CAREER_LENS_CAMPAIGN,
  withAnchor = true
): string {
  return `/birth-chart?utm_campaign=${encodeURIComponent(campaign)}${withAnchor ? "#career-view" : ""}`;
}

export interface CareerLensCopy {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
}

export const CAREER_LENS_COPY: Record<Locale, CareerLensCopy> = {
  zh: {
    eyebrow: "VORUNEA · 职场视角",
    title: "把这张盘，放到工作里看一眼",
    body: "中天、第十宫、第六宫和土星，说的是你在工作里怎么发力、在什么环境里更自在。填一次出生资料，结果页会直接给你一份「职场隐藏天赋」和可分享的职场卡。",
    cta: "看看我的职场配置 →",
  },
  en: {
    eyebrow: "VORUNEA · CAREER VIEW",
    title: "Now read this chart at work",
    body: "The Midheaven, 10th and 6th houses and Saturn look at how you take initiative, what environment suits you, and where pressure turns into growth. Enter your birth details to see your hidden work strengths and a card you can share.",
    cta: "See my career profile →",
  },
};
