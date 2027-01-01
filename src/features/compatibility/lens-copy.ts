import type { Locale } from "@/types";

/**
 * Native bilingual copy for compatibility-lens links across the site.
 * Kept out of messages/{zh,en}.json so the 517 leaf-key contract stays intact.
 */

export const COMPATIBILITY_LENS_CAMPAIGN = "compatibility_lens";

/** Destination: the two-person compatibility tool. */
export function compatibilityLensHref(campaign: string = COMPATIBILITY_LENS_CAMPAIGN): string {
  return `/compatibility?utm_campaign=${encodeURIComponent(campaign)}`;
}

export interface CompatibilityLensCopy {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
}

export const COMPATIBILITY_LENS_COPY: Record<Locale, CompatibilityLensCopy> = {
  zh: {
    eyebrow: "VORUNEA · 双人合盘",
    title: "和 TA 的星盘，放在一起看一眼",
    body: "先填自己的出生资料就好。结果页会生成一条邀请链接，对方点开就能看到你们两个人的合盘——不用让对方也填一遍。",
    cta: "测测我们的合盘 →",
  },
  en: {
    eyebrow: "VORUNEA · TWO-PERSON CHART",
    title: "Put your chart next to theirs",
    body: "Enter your own birth details first. Your result page builds an invite link — one tap and the other person sees the two of you together. No forms on their side.",
    cta: "See our compatibility →",
  },
};
