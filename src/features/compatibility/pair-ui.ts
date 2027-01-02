import type { Locale } from "@/types";

/** Native UI labels for the Sun-sign pairing pages, written per locale. */
export const PAIR_UI: Record<Locale, {
  eyebrow: string;
  lead: string;
  factsTitle: string;
  elementLabel: string;
  modalityLabel: string;
  rulerLabel: string;
  clickTitle: string;
  frictionTitle: string;
  practiceTitle: string;
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  profileLink: string;
  dailyLink: string;
  moreTitle: string;
  moreBody: string;
  allPairs: string;
  disclaimer: string;
}> = {
  en: {
    eyebrow: "SUN-SIGN PAIRING",
    lead: "A cultural lens built from the two signs' published profiles — not a verdict on your relationship or a forecast.",
    factsTitle: "The basic frame",
    elementLabel: "Elements",
    modalityLabel: "Modalities",
    rulerLabel: "Traditional rulers",
    clickTitle: "What tends to click",
    frictionTitle: "Where pacing can rub",
    practiceTitle: "One thing to try together",
    ctaTitle: "Want the real thing?",
    ctaBody: "Sun signs are only the opening line. Enter both birth charts to see calculated cross-aspects between every planet, Moon and Ascendant.",
    ctaButton: "Compute a real synastry chart",
    profileLink: "Profile",
    dailyLink: "Today's horoscope",
    moreTitle: "More pairings to explore",
    moreBody: "Other Sun-sign combinations involving these two signs.",
    allPairs: "Browse all 66 sign pairings",
    disclaimer: "This page is an editorial Sun-sign pairing for entertainment and self-exploration only. It is not relationship, psychological, medical, financial or legal advice, and it predicts no outcome, marriage or breakup. A real synastry reading needs both people's birth data.",
  },
  zh: {
    eyebrow: "太阳星座配对",
    lead: "基于两个星座已公开的原型特质写成的文化解读，不是关系判定，也不预测结局。",
    factsTitle: "先看基本盘",
    elementLabel: "元素",
    modalityLabel: "模态",
    rulerLabel: "传统守护星",
    clickTitle: "容易合拍的地方",
    frictionTitle: "节奏容易磨擦的地方",
    practiceTitle: "可以一起试的一件小事",
    ctaTitle: "想看真正的合盘？",
    ctaBody: "太阳星座只是开场白。输入两人的出生资料，才能算出太阳、月亮、上升与各行星之间的真实交叉相位。",
    ctaButton: "计算真实星盘配对",
    profileLink: "星座资料",
    dailyLink: "今日运势",
    moreTitle: "继续看其他配对",
    moreBody: "与这两个星座相关的其余太阳星座组合。",
    allPairs: "查看全部 66 组星座配对",
    disclaimer: "本页为太阳星座层面的编辑性配对解读，仅供娱乐与自我探索，不构成情感、心理、医疗、财务或法律建议，也不预测关系结果、婚姻或分手。真正的合盘需要双方的出生资料与天文计算。",
  },
};
