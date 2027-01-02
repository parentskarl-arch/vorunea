import type { Locale } from "@/types";
import { generateModuleContent, safeContentProse } from "@/features/ai-reading/content-llm";
import { SIGN_NAMES } from "@/features/ai-reading/labels";
import { computeDailySky, type DailySky } from "@/features/horoscope/calculator";
import { buildDailyDraw, type DailyDrawCard } from "./fortune";

/** AI wording layer for the Daily Draw: same card & sky facts, fresh reflection prose. */

export interface DailyDrawAiContent {
  line: string;
  action: string;
  question: string;
}

export function dailyDrawFacts(card: DailyDrawCard, sky: DailySky, locale: Locale): string[] {
  const zh = locale === "zh";
  return [
    zh ? `日期 ${card.date}` : `Date ${card.date}`,
    zh ? `牌面 ${card.title}，主题 ${card.tierLabel}` : `Card ${card.title}, tone ${card.tierLabel}`,
    zh ? `天象锚点 ${card.skyFact}` : `Sky anchor ${card.skyFact}`,
    zh ? `太阳在${SIGN_NAMES[locale][sky.sunSign]}，月亮在${SIGN_NAMES[locale][sky.moonSign]}` : `Sun in ${SIGN_NAMES[locale][sky.sunSign]}, Moon in ${SIGN_NAMES[locale][sky.moonSign]}`,
    zh ? `月相 ${sky.moonPhase}，月面照亮 ${sky.illumination}%` : `Moon phase ${sky.moonPhase}, ${sky.illumination}% illuminated`,
    ...sky.aspects.slice(0, 4).map((a) =>
      zh ? `${a.a}与${a.b}${a.type}，容许度 ${a.orb.toFixed(1)}°` : `${a.a} and ${a.b} ${a.type}, orb ${a.orb.toFixed(1)}°`
    ),
  ];
}

export async function generateDailyDrawAi(
  dateStr: string,
  drawIndex: number,
  locale: Locale,
  sky: DailySky = computeDailySky(dateStr)
): Promise<DailyDrawAiContent | null> {
  const card = buildDailyDraw(dateStr, drawIndex, locale, sky);
  const facts = dailyDrawFacts(card, sky, locale);
  const zh = locale === "zh";
  return generateModuleContent<DailyDrawAiContent>({
    prefix: "d",
    locale,
    facts,
    extra: `${dateStr}|${drawIndex}|${card.cardId}`,
    system: zh
      ? "为今日星签写一段新的自我反思文案。只使用事实表中的真实星象，不预测结果，不承诺改变命运。"
      : "Write fresh self-reflection prose for a Daily Draw card. Refer only to the computed sky facts, never predict outcomes or promise change.",
    user: [
      `Language: ${zh ? "Simplified Chinese" : "English"}`,
      `Canonical computed facts (the ONLY sky facts you may refer to):`,
      ...facts,
      `Rule card baseline (theme and direction only, do not copy its sentences):`,
      JSON.stringify({ title: card.title, line: card.line, action: card.action, question: card.question }),
      zh
        ? "用简体中文原生写作，不翻译英文。line 为 2 段、共约 70–130 字，语气像一位冷静而温和的朋友；action 为一件今天可做的小事（约 20–45 字）；question 为一个能写进日记的开放问题（约 15–35 字）。不要使用「注定」「保证」等确定性措辞。"
        : "Write natively in English, never translate Chinese. line is 2 short paragraphs (about 45–85 words) in the voice of a calm, warm friend; action is one small thing to do today (about 12–30 words); question is one open journaling prompt (about 10–25 words). No deterministic promises.",
      `Return JSON only with keys: line (string, use \\n\\n between paragraphs), action (string), question (string).`,
    ].join("\n"),
    validate: (value) =>
      Boolean(
        value &&
        typeof value.line === "string" &&
        typeof value.action === "string" &&
        typeof value.question === "string" &&
        safeContentProse(value.line, facts, locale, { minLength: 40, maxLength: 900, requireAnchor: false }) &&
        safeContentProse(value.action, facts, locale, { minLength: 12, maxLength: 260, requireAnchor: false }) &&
        safeContentProse(value.question, facts, locale, { minLength: 10, maxLength: 200, requireAnchor: false })
      ),
  });
}
