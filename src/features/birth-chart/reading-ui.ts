import type { Locale } from "../../types";

/**
 * UI copy for the whole-chart deep reading block.
 * Kept out of messages/{zh,en}.json so the 517-leaf contract stays intact.
 * English and Chinese copy is written natively, not translated.
 */

export interface DeepReadingUi {
  title: string;
  subtitle: string;
  ruleBadge: string;
  aiBadge: string;
  ruleNote: string;
  aiNote: string;
  pendingNote: string;
  strengthsTitle: string;
  blindSpotsTitle: string;
  growthTitle: string;
  aspectsTitle: string;
  estimatedNote: string;
}

export const DEEP_READING_UI: Record<Locale, DeepReadingUi> = {
  zh: {
    title: "整盘深度解读",
    subtitle: "把十颗行星的落座落宫、彼此相位与元素分布合在一起看，而不只是三句太阳月亮。",
    ruleBadge: "规则解读",
    aiBadge: "AI 解读",
    ruleNote: "基于天文计算结果与占星知识库逐段生成，事实稳定、每次一致；接入大模型后可在不改动任何星盘事实的前提下让表达更贴合你。",
    aiNote: "由大模型基于已验证的计算事实撰写，每一段都经过事实核验；未通过核验时自动回退规则解读。",
    pendingNote: "AI 解读正在后台生成，稍后自动替换下方内容；现在看到的已是完整整盘解读，可直接阅读。",
    strengthsTitle: "你自带的底牌",
    blindSpotsTitle: "容易忽略的角落",
    growthTitle: "此刻可以走的一小步",
    aspectsTitle: "本次引用的关键相位",
    estimatedNote: "出生时间未知，月亮、个人行星与相位按当地中午 12:00 估算，上升与宫位未计算。",
  },
  en: {
    title: "Your whole chart, read together",
    subtitle: "Ten planets by sign and house, their major aspects, and the elemental balance — read as one picture rather than three one-line labels.",
    ruleBadge: "Rule-based",
    aiBadge: "AI-written",
    ruleNote: "Built section by section from computed astronomy and an editorial knowledge base: stable and reproducible. With a language model enabled, the wording becomes more personal while every chart fact stays untouched.",
    aiNote: "Written by a language model from the verified fact sheet, with every paragraph checked against computed data. Anything that fails the check falls back to the rule-based reading.",
    pendingNote: "The AI-written version is being generated in the background and will replace this section shortly. The full whole-chart reading below is ready to read now.",
    strengthsTitle: "What you already carry",
    blindSpotsTitle: "Easy to overlook",
    growthTitle: "One small move for now",
    aspectsTitle: "Key aspects referenced",
    estimatedNote: "Birth time unknown: the Moon, personal planets and aspects are estimates for local noon 12:00; the Ascendant and houses are not calculated.",
  },
};
