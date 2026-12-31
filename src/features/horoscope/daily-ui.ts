import type { Locale } from "@/types";

/**
 * Interface copy introduced by the simplified daily horoscope layout.
 * Chinese and English are authored independently; kept out of messages/*.json
 * so the site-wide 517-leaf translation contract stays untouched.
 */
export interface DailyUiCopy {
  pickerPrompt: string;
  pickerHint: string;
  yourSignBadge: string;
  todayPick: string;
  signPickLabel: (signName: string) => string;
  otherChallenges: string;
  dateToggle: string;
  backToToday: string;
  dateRangeHint: string;
  todayTag: string;
  skyNoteToggle: string;
  weatherShow: string;
  weatherHide: string;
  weatherShowHint: string;
  eveningSaved: string;
}

export const DAILY_UI: Record<Locale, DailyUiCopy> = {
  zh: {
    pickerPrompt: "先选你的星座",
    pickerHint: "选一次就记住，明天自动排在最前面。",
    yourSignBadge: "你的星座",
    todayPick: "今日推荐",
    signPickLabel: (signName) => `${signName}的今日题`,
    otherChallenges: "看另外两道题",
    dateToggle: "回看其他日期",
    backToToday: "回到今天",
    dateRangeHint: "可回看最近 30 天。",
    todayTag: "今天",
    skyNoteToggle: "计算基准说明",
    weatherShow: "展开",
    weatherHide: "收起",
    weatherShowHint: "点开看天气给今天添了点什么",
    eveningSaved: "已记在这台设备上，晚上回来还能看到。",
  },
  en: {
    pickerPrompt: "Pick your sign first",
    pickerHint: "Choose once — we'll remember it and put yours on top tomorrow.",
    yourSignBadge: "Your sign",
    todayPick: "Today's pick",
    signPickLabel: (signName) => `${signName}'s pick today`,
    otherChallenges: "See the other two",
    dateToggle: "Look up another day",
    backToToday: "Back to today",
    dateRangeHint: "You can look back 30 days.",
    todayTag: "Today",
    skyNoteToggle: "How the shared reference time works",
    weatherShow: "Show",
    weatherHide: "Hide",
    weatherShowHint: "Tap to see what the weather adds to today",
    eveningSaved: "Saved on this device — you'll still see it when you come back tonight.",
  },
};
