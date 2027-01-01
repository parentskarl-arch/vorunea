import type { Locale } from "@/types";

/**
 * Copy for the per-sign horoscope long-tail pages
 * (/horoscope/<sign>, /horoscope/weekly/<sign>, /horoscope/monthly/<sign>).
 *
 * Kept as a typed catalogue (like DAILY_UI / JOURNEY_UI) instead of adding
 * keys to messages/*.json, so the bilingual i18n catalogue stays at its
 * locked 517-leaf contract. Both locales are written natively, not translated.
 */
export interface SignHoroscopeCopy {
  dailyEyebrow: string;
  weeklyEyebrow: string;
  monthlyEyebrow: string;
  dailyHeading: string;
  weeklyHeading: string;
  monthlyHeading: string;
  dailyMetaTitle: string;
  weeklyMetaTitle: string;
  monthlyMetaTitle: string;
  dailyDateLine: string;
  weeklyRangeLine: string;
  monthlyLine: string;
  profileLink: string;
  otherSignsDaily: string;
  otherSignsWeekly: string;
  otherSignsMonthly: string;
  switchToDaily: string;
  switchToWeekly: string;
  switchToMonthly: string;
  backDaily: string;
  backWeekly: string;
  backMonthly: string;
  ctaDraw: string;
  ctaChart: string;
}

export const SIGN_HOROSCOPE_COPY: Record<Locale, SignHoroscopeCopy> = {
  zh: {
    dailyEyebrow: "VORUNEA · 每日运势",
    weeklyEyebrow: "VORUNEA · 每周运势",
    monthlyEyebrow: "VORUNEA · 每月运势",
    dailyHeading: "{sign}今日运势",
    weeklyHeading: "{sign}本周运势",
    monthlyHeading: "{sign}本月运势",
    dailyMetaTitle: "{sign}今日运势 · {date} 真实天象 | Vorunea",
    weeklyMetaTitle: "{sign}本周运势 · {start} 至 {end} | Vorunea",
    monthlyMetaTitle: "{sign}本月运势 · {month} | Vorunea",
    dailyDateLine: "{date} · 按当日 12:00 UTC 真实天象计算",
    weeklyRangeLine: "{start} – {end} · 每天 12:00 UTC 真实天象",
    monthlyLine: "{month} · 按当月真实星历计算",
    profileLink: "{sign}的性格与日期",
    otherSignsDaily: "其他星座今日运势",
    otherSignsWeekly: "其他星座本周运势",
    otherSignsMonthly: "其他星座本月运势",
    switchToDaily: "看{sign}的今日运势",
    switchToWeekly: "看{sign}的本周运势",
    switchToMonthly: "看{sign}的本月运势",
    backDaily: "← 十二星座每日运势",
    backWeekly: "← 十二星座每周运势",
    backMonthly: "← 十二星座每月运势",
    ctaDraw: "抽一张今日星签",
    ctaChart: "生成你的出生星盘",
  },
  en: {
    dailyEyebrow: "VORUNEA · DAILY HOROSCOPE",
    weeklyEyebrow: "VORUNEA · WEEKLY HOROSCOPE",
    monthlyEyebrow: "VORUNEA · MONTHLY HOROSCOPE",
    dailyHeading: "{sign} Daily Horoscope",
    weeklyHeading: "{sign} Weekly Horoscope",
    monthlyHeading: "{sign} Monthly Horoscope",
    dailyMetaTitle: "{sign} Daily Horoscope — Today\u2019s Real Sky ({date}) | Vorunea",
    weeklyMetaTitle: "{sign} Weekly Horoscope — Week of {start} | Vorunea",
    monthlyMetaTitle: "{sign} Monthly Horoscope — {month} | Vorunea",
    dailyDateLine: "{date} · calculated from the real sky at 12:00 UTC",
    weeklyRangeLine: "{start} – {end} · real sky at 12:00 UTC daily",
    monthlyLine: "{month} · calculated from the real ephemeris",
    profileLink: "{sign} traits and dates",
    otherSignsDaily: "Other signs today",
    otherSignsWeekly: "Other signs this week",
    otherSignsMonthly: "Other signs this month",
    switchToDaily: "{sign} daily horoscope",
    switchToWeekly: "{sign} weekly horoscope",
    switchToMonthly: "{sign} monthly horoscope",
    backDaily: "← All twelve signs, daily",
    backWeekly: "← All twelve signs, weekly",
    backMonthly: "← All twelve signs, monthly",
    ctaDraw: "Draw today\u2019s card",
    ctaChart: "Generate your birth chart",
  },
};

/** Replaces `{name}` placeholders in a catalogue string. */
export function fillSignCopy(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? "");
}
