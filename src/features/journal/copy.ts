import type { Locale } from "@/types";

export interface JournalCopy {
  navJournal: string;
  navCalendar: string;
  footerJournal: string;
  footerCalendar: string;
  journal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    articlesTitle: string;
    calendarsTitle: string;
    readMore: string;
    calendarCta: string;
    chartCtaTitle: string;
    chartCtaBody: string;
    chartCtaButton: string;
    disclaimer: string;
    empty: string;
  };
  entry: {
    back: string;
    dateLabel: string;
    seoLabel: string;
    productLabel: string;
    articleBadge: string;
    calendarBadge: string;
    featureTitle: string;
    featureBody: string;
    featureButton: string;
    relatedTitle: string;
    disclaimer: string;
  };
  calendar: {
    eyebrow: string;
    title: string;
    subtitle: string;
    currentTitle: string;
    allIssues: string;
    empty: string;
    viewIssue: string;
    disclaimer: string;
    chartTitle: string;
    chartBody: string;
    chartButton: string;
    monthlyHoroscopeButton: string;
  };
}

export const JOURNAL_COPY: Record<Locale, JournalCopy> = {
  zh: {
    navJournal: "星象专题",
    navCalendar: "本月宇宙日历",
    footerJournal: "星象专题",
    footerCalendar: "本月宇宙日历",
    journal: {
      eyebrow: "Vorunea · COSMIC JOURNAL",
      title: "慢慢了解自己，不用一次算完",
      subtitle: "从太阳、月亮和上升，到关系与每一次新月满月。这里的内容不赶热点，只回答你真的会遇到的那些问题。",
      articlesTitle: "专题文章",
      calendarsTitle: "本月宇宙日历",
      readMore: "读这篇",
      calendarCta: "看本月星象日期",
      chartCtaTitle: "想看这些落在你自己的星盘上？",
      chartCtaBody: "算一次出生星盘，看看太阳、月亮和上升分别在哪一格。计算时仅发送本次所需的必要出生资料，计算完成后立即丢弃；保存的出生档案只留在你的设备上。",
      chartCtaButton: "去算出生星盘",
      disclaimer: "占星内容用于娱乐、文化与自我探索，不构成科学预测或人生保证。",
      empty: "专题内容正在整理中，每日运势与出生星盘已可正常使用。",
    },
    entry: {
      back: "返回星象专题",
      dateLabel: "发布日期",
      seoLabel: "相关主题",
      productLabel: "关联功能",
      articleBadge: "专题文章",
      calendarBadge: "宇宙日历",
      featureTitle: "下一步，可以看看你自己的星盘",
      featureBody: "读完之后，如果想把这些概念放回自己的图里，可以来算一次出生星盘。不用记住术语，慢慢对照就好。",
      featureButton: "打开出生星盘",
      relatedTitle: "顺着读下去",
      disclaimer: "本文用于娱乐、文化与自我探索，不承诺具体结果。",
    },
    calendar: {
      eyebrow: "Vorunea · THIS MONTH IN THE COSMOS",
      title: "本月宇宙日历",
      subtitle: "把一个月里值得留意的星象日期放在一页，提前知道哪几天适合开始、哪几天适合回看。日期均按星历实算。",
      currentTitle: "本月星象",
      allIssues: "往期日历",
      empty: "本月日历还在整理，可以先看每日运势或出生星盘。",
      viewIssue: "查看完整日历",
      disclaimer: "星象日期来自天文计算，解读部分用于娱乐与自我探索，不承诺具体事件。",
      chartTitle: "这些位置落到你身上是什么感觉？",
      chartBody: "出生星盘会把太阳、月亮、上升与宫位放到同一张图里，方便你把日历话题对照回自己。",
      chartButton: "探索出生星盘",
      monthlyHoroscopeButton: "查看每月运势",
    },
  },
  en: {
    navJournal: "Journal",
    navCalendar: "Cosmic Calendar",
    footerJournal: "Journal",
    footerCalendar: "Cosmic Calendar",
    journal: {
      eyebrow: "Vorunea · COSMIC JOURNAL",
      title: "Get to know yourself at your own pace",
      subtitle: "From Sun, Moon and Rising to relationships and every New and Full Moon. These pieces skip the hype and answer the questions you actually run into.",
      articlesTitle: "Feature articles",
      calendarsTitle: "This Month in the Cosmos",
      readMore: "Read article",
      calendarCta: "See this month's sky dates",
      chartCtaTitle: "Curious where this lands in your own chart?",
      chartCtaBody: "Generate a birth chart to see your Sun, Moon and Rising placements. Only the minimum birth details needed for the calculation are sent securely to the server and discarded right after; saved birth profiles stay on your device.",
      chartCtaButton: "Generate my birth chart",
      disclaimer: "Astrology content is for entertainment, culture and self-exploration, not scientific prediction or a promise of outcomes.",
      empty: "New articles are on the way. Daily horoscopes and Birth Chart are already live.",
    },
    entry: {
      back: "Back to Journal",
      dateLabel: "Published",
      seoLabel: "Topics",
      productLabel: "Related feature",
      articleBadge: "Feature article",
      calendarBadge: "Cosmic Calendar",
      featureTitle: "Your next step: look at your own chart",
      featureBody: "Once the ideas make sense, a birth chart lets you place them on your own map. No jargon needed — take your time with it.",
      featureButton: "Open Birth Chart",
      relatedTitle: "Keep reading",
      disclaimer: "This article is for entertainment, culture and self-exploration, not a promise of specific outcomes.",
    },
    calendar: {
      eyebrow: "Vorunea · THIS MONTH IN THE COSMOS",
      title: "This Month in the Cosmos",
      subtitle: "The sky dates worth knowing in one place, so you can see when to begin something small and when to pause and look back. Every date is computed from the ephemeris.",
      currentTitle: "This month's sky",
      allIssues: "Past issues",
      empty: "This month's calendar is still being prepared. Daily horoscopes and Birth Chart are ready in the meantime.",
      viewIssue: "Read the full calendar",
      disclaimer: "Sky dates come from astronomical calculation; the wording is for entertainment and self-exploration, not a prediction of events.",
      chartTitle: "How does this show up for you?",
      chartBody: "A birth chart brings your Sun, Moon, Rising and houses together so you can connect the month's themes back to yourself.",
      chartButton: "Explore Birth Chart",
      monthlyHoroscopeButton: "Read monthly horoscope",
    },
  },
};
