import type { Locale } from "@/types";

/** Native UI labels for planet-in-sign knowledge pages, written per locale. */
export const PLANET_UI: Record<Locale, {
  eyebrow: string;
  lead: string;
  factsTitle: string;
  planetThemeLabel: string;
  signFactsLabel: string;
  questionLabel: string;
  expressionTitle: string;
  shadowTitle: string;
  practiceTitle: string;
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  profileLink: string;
  pairsLink: string;
  moreSignsTitle: string;
  moreSignsBody: string;
  morePlanetsTitle: string;
  morePlanetsBody: string;
  allPlacements: string;
  disclaimer: string;
}> = {
  en: {
    eyebrow: "PLANET IN SIGN",
    lead: "A single placement is one layer of a chart, not a full portrait. Houses, aspects and the other planets all change how it plays out.",
    factsTitle: "The basic frame",
    planetThemeLabel: "What this planet describes",
    signFactsLabel: "Sign details",
    questionLabel: "Question to sit with",
    expressionTitle: "How it tends to show up",
    shadowTitle: "Where it can get distorted",
    practiceTitle: "One thing to try",
    ctaTitle: "See it in your own chart",
    ctaBody: "Enter your birth date, time and place to calculate where the Sun, Moon, Venus and Mars actually landed in your chart, along with houses and aspects.",
    ctaButton: "Calculate my birth chart",
    profileLink: "Sign profile",
    pairsLink: "Sign pairings",
    moreSignsTitle: "This planet in other signs",
    moreSignsBody: "Compare how the same planet expresses itself across the twelve signs.",
    morePlanetsTitle: "Other planets in this sign",
    morePlanetsBody: "Four different layers sharing one zodiac sign.",
    allPlacements: "Browse all 48 planet-in-sign guides",
    disclaimer: "This page is an editorial astrology guide for entertainment and self-exploration only. It is not psychological, medical, financial or legal advice, and it makes no prediction about personality, relationships or outcomes. A single Sun, Moon, Venus or Mars sign never describes a whole person; only a full chart calculated from real birth data can do that.",
  },
  zh: {
    eyebrow: "行星落座",
    lead: "单颗行星落座只是星盘的一层，不是完整画像。宫位、相位与其他行星都会改变它的实际呈现。",
    factsTitle: "先看基本盘",
    planetThemeLabel: "这颗行星在看什么",
    signFactsLabel: "星座信息",
    questionLabel: "值得带着坐一会儿的问题",
    expressionTitle: "通常怎么表现出来",
    shadowTitle: "容易走偏的地方",
    practiceTitle: "可以试的一件小事",
    ctaTitle: "看看它落在你的哪一层",
    ctaBody: "输入出生日期、时间与地点，算出太阳、月亮、金星、火星在你真实星盘里的落座，以及宫位与相位。",
    ctaButton: "计算我的出生星盘",
    profileLink: "星座资料",
    pairsLink: "星座配对",
    moreSignsTitle: "这颗行星的其他落座",
    moreSignsBody: "对照同一颗行星在十二个星座里的不同表达方式。",
    morePlanetsTitle: "落在这个星座的其他行星",
    morePlanetsBody: "同一星座下，四层不同的心理与行动主题。",
    allPlacements: "查看全部 48 篇行星落座指南",
    disclaimer: "本页为编辑性占星指南，仅供娱乐与自我探索，不构成心理、医疗、财务或法律建议，也不预测性格、关系或人生结果。太阳、月亮、金星或火星的单一落座都不足以描述一个完整的人；只有基于真实出生资料计算出的整张星盘，才能把这些层次放在一起看。",
  },
};
