import type { Locale, ZodiacSignId } from "@/types";
import { generateModuleContent, safeContentProse, type ContentGuardOptions } from "@/features/ai-reading/content-llm";
import { SIGN_NAMES } from "@/features/ai-reading/labels";
import type { SignForecast } from "./calculator";
import type { DailySky } from "./calculator";
import { houseOf } from "./transit-reading";
import type { WeeklySignForecast, MonthlySignForecast, WeeklySky, MonthlySky } from "./period-reading";

/** Shared AI wording layer for daily, weekly and monthly Sun-sign horoscopes. */

export interface HoroscopeAiContent {
  event: string;
  action: string;
  segments?: string[];
}

const PROSE_GUARD: ContentGuardOptions = { minLength: 40, maxLength: 700 };
const ACTION_GUARD: ContentGuardOptions = { minLength: 12, maxLength: 260, requireAnchor: false };

function skyFacts(sky: DailySky, locale: Locale): string[] {
  const sign = SIGN_NAMES[locale][sky.sunSign];
  const moon = SIGN_NAMES[locale][sky.moonSign];
  const zh = locale === "zh";
  return [
    zh ? `日期 ${sky.date}` : `Date ${sky.date}`,
    zh ? `太阳在${sign}` : `Sun in ${sign}`,
    zh ? `月亮在${moon}` : `Moon in ${moon}`,
    zh ? `月相 ${sky.moonPhase}，月面照亮 ${sky.illumination}%` : `Moon phase ${sky.moonPhase}, ${sky.illumination}% illuminated`,
    ...sky.aspects.slice(0, 6).map((a) =>
      zh
        ? `${a.a}与${a.b}${a.type}，容许度 ${a.orb.toFixed(1)}°`
        : `${a.a} and ${a.b} ${a.type}, orb ${a.orb.toFixed(1)}°`
    ),
  ];
}

function validateHoroscope(value: HoroscopeAiContent, facts: string[], locale: Locale, expectedSegments = 0): boolean {
  if (!value || typeof value.event !== "string" || typeof value.action !== "string") return false;
  if (!safeContentProse(value.event, facts, locale, PROSE_GUARD)) return false;
  if (!safeContentProse(value.action, facts, locale, ACTION_GUARD)) return false;
  if (expectedSegments > 0) {
    if (!Array.isArray(value.segments) || value.segments.length !== expectedSegments) return false;
    if (!value.segments.every((s) => typeof s === "string" && safeContentProse(s, facts, locale, { ...PROSE_GUARD, minLength: 24 }))) {
      return false;
    }
  }
  return true;
}

function promptTail(locale: Locale): string {
  return locale === "zh"
    ? "用简体中文原生写作，不要翻译英文；event 为 2–3 句具体、有画面感但不预测结果的解读（约 70–130 字），action 为一件今天/本周/本月可做的小事（约 20–45 字）。不要照抄规则基线句式，也不要使用「注定」「保证」等确定性措辞。"
    : "Write natively in English, never translate Chinese; event is 2–3 specific, vivid but non-predictive sentences (about 45–90 words), action is one small concrete step (about 12–30 words). Do not copy the rule baseline phrasing or make deterministic promises.";
}

export async function generateDailyHoroscopeAi(
  sign: ZodiacSignId,
  locale: Locale,
  date: string,
  forecast: SignForecast,
  sky: DailySky
): Promise<HoroscopeAiContent | null> {
  const signName = SIGN_NAMES[locale][sign];
  const facts = [
    ...skyFacts(sky, locale),
    locale === "zh" ? `星座 ${signName}，月亮第 ${houseOf(sky, sign, "Moon")} 宫，主题 ${forecast.theme}，月亮关系 ${forecast.moonRelation}` : `Sign ${signName}, Moon in house ${houseOf(sky, sign, "Moon")}, theme ${forecast.theme}, Moon relation ${forecast.moonRelation}`,
  ];
  return generateModuleContent<HoroscopeAiContent>({
    prefix: "h",
    locale,
    facts,
    extra: `daily|${date}|${sign}`,
    system: `Write a fresh daily horoscope for ${signName}. Ground every astronomical reference in the fact sheet.`,
    user: [
      `Language: ${locale === "zh" ? "Simplified Chinese" : "English"}`,
      `Canonical computed facts:`,
      ...facts,
      `Rule baseline (structure only, do not copy its sentences):`,
      JSON.stringify({ event: forecast.reading.event[locale], action: forecast.reading.action[locale] }),
      promptTail(locale),
      `Return JSON only with keys: event (string), action (string).`,
    ].join("\n"),
    validate: (value) => validateHoroscope(value, facts, locale),
  });
}

export async function generateWeeklyHoroscopeAi(
  sign: ZodiacSignId,
  locale: Locale,
  forecast: WeeklySignForecast,
  sky: WeeklySky
): Promise<HoroscopeAiContent | null> {
  const signName = SIGN_NAMES[locale][sign];
  const moonPath = sky.moonSigns.map((s) => SIGN_NAMES[locale][s]).join(" → ");
  const facts = [
    locale === "zh" ? `周区间 ${sky.weekStart} 至 ${sky.weekEnd}` : `Week ${sky.weekStart} to ${sky.weekEnd}`,
    locale === "zh" ? `星座 ${signName}，主宫 第 ${forecast.primaryHouse} 宫，主题 ${forecast.theme}` : `Sign ${signName}, primary house ${forecast.primaryHouse}, theme ${forecast.theme}`,
    locale === "zh" ? `月亮依次经过 ${moonPath}` : `Moon moves through ${moonPath}`,
    ...sky.notableAspects.map((a) =>
      locale === "zh"
        ? `${a.date} ${a.a}与${a.b}${a.type}，容许度 ${a.orb.toFixed(1)}°`
        : `${a.date} ${a.a} and ${a.b} ${a.type}, orb ${a.orb.toFixed(1)}°`
    ),
  ];
  return generateModuleContent<HoroscopeAiContent>({
    prefix: "h",
    locale,
    facts,
    extra: `weekly|${sky.weekStart}|${sign}`,
    system: `Write a fresh weekly horoscope for ${signName}. Ground every astronomical reference in the fact sheet.`,
    user: [
      `Language: ${locale === "zh" ? "Simplified Chinese" : "English"}`,
      `Canonical computed facts:`,
      ...facts,
      `Rule baseline (structure only, do not copy its sentences):`,
      JSON.stringify({ event: forecast.event[locale], action: forecast.action[locale] }),
      promptTail(locale),
      `Return JSON only with keys: event (string), action (string).`,
    ].join("\n"),
    validate: (value) => validateHoroscope(value, facts, locale),
  });
}

export async function generateMonthlyHoroscopeAi(
  sign: ZodiacSignId,
  locale: Locale,
  forecast: MonthlySignForecast,
  sky: MonthlySky
): Promise<HoroscopeAiContent | null> {
  const signName = SIGN_NAMES[locale][sign];
  const moonPath = sky.moonSigns.map((s) => SIGN_NAMES[locale][s]).join(" → ");
  const facts = [
    locale === "zh" ? `月份 ${sky.month}，星座 ${signName}，主宫 第 ${forecast.primaryHouse} 宫，主题 ${forecast.theme}` : `Month ${sky.month}, sign ${signName}, primary house ${forecast.primaryHouse}, theme ${forecast.theme}`,
    ...(sky.newMoonDate ? [locale === "zh" ? `新月 ${sky.newMoonDate}` : `New Moon ${sky.newMoonDate}`] : []),
    ...(sky.fullMoonDate ? [locale === "zh" ? `满月 ${sky.fullMoonDate}` : `Full Moon ${sky.fullMoonDate}`] : []),
    ...(sky.sunIngressDate && sky.sunIngressSign
      ? [locale === "zh" ? `太阳于 ${sky.sunIngressDate} 进入 ${SIGN_NAMES[locale][sky.sunIngressSign]}` : `Sun enters ${SIGN_NAMES[locale][sky.sunIngressSign]} on ${sky.sunIngressDate}`]
      : []),
    locale === "zh" ? `月亮经过 ${moonPath}` : `Moon moves through ${moonPath}`,
    ...sky.notableAspects.map((a) =>
      locale === "zh"
        ? `${a.date} ${a.a}与${a.b}${a.type}，容许度 ${a.orb.toFixed(1)}°`
        : `${a.date} ${a.a} and ${a.b} ${a.type}, orb ${a.orb.toFixed(1)}°`
    ),
    ...forecast.segments.flatMap((seg) => [
      locale === "zh" ? `${seg.label}日 月亮在${SIGN_NAMES[locale][sky.segments.find((s) => s.label === seg.label)!.sky.moonSign]}，第 ${seg.moonHouse} 宫` : `${seg.label} Moon in ${SIGN_NAMES[locale][sky.segments.find((s) => s.label === seg.label)!.sky.moonSign]}, house ${seg.moonHouse}`,
    ]),
  ];
  return generateModuleContent<HoroscopeAiContent>({
    prefix: "h",
    locale,
    facts,
    extra: `monthly|${sky.month}|${sign}`,
    system: `Write a fresh monthly horoscope for ${signName}, including one distinct note for each of the five date segments. Ground every astronomical reference in the fact sheet.`,
    user: [
      `Language: ${locale === "zh" ? "Simplified Chinese" : "English"}`,
      `Canonical computed facts:`,
      ...facts,
      `Rule baseline (structure only, do not copy its sentences):`,
      JSON.stringify({
        event: forecast.event[locale],
        action: forecast.action[locale],
        segments: forecast.segments.map((s) => ({ label: s.label, note: s.note[locale] })),
      }),
      promptTail(locale),
      `Return JSON only with keys: event (string), action (string), segments (array of exactly ${forecast.segments.length} strings in the same order as the baseline segments, ~25–50 Chinese characters or ~12–28 English words each).`,
    ].join("\n"),
    validate: (value) => validateHoroscope(value, facts, locale, forecast.segments.length),
  });
}
