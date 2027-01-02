import type { ComputedChart } from "../birth-chart/calculator";
import { generateModuleContent, moduleContentKey, safeContentProse } from "../ai-reading/content-llm";
import { PLANET_NAMES, SIGN_NAMES } from "../ai-reading/labels";
import type { Locale } from "../../types";
import type { CompatibilityMetrics } from "./calculator";
import type { CompatibilityReading } from "./interpretation";

/** AI wording layer for synastry, grounded strictly in computed cross-aspects. */

export interface CompatibilityAiContent {
  headline: string;
  summary: string;
  strengths: string[];
  watchOuts: string[];
  advice: string;
}

function planetPlacement(chart: ComputedChart, id: string, locale: Locale): string {
  const p = chart.planets.find((x) => x.id === id);
  if (!p) return "";
  return locale === "zh"
    ? `${PLANET_NAMES.zh[id] ?? id} ${SIGN_NAMES.zh[p.sign]} ${p.degree}°${p.minute.toString().padStart(2, "0")}′`
    : `${PLANET_NAMES.en[id] ?? id} in ${SIGN_NAMES.en[p.sign]} ${p.degree}°${p.minute.toString().padStart(2, "0")}′`;
}

export function compatibilityFacts(
  a: ComputedChart,
  b: ComputedChart,
  metrics: CompatibilityMetrics,
  locale: Locale
): string[] {
  const zh = locale === "zh";
  const bodies = ["Sun", "Moon", "Venus", "Mars"];
  const lines = [
    zh ? `A 太阳 ${SIGN_NAMES.zh[a.sunSign]}，B 太阳 ${SIGN_NAMES.zh[b.sunSign]}` : `A Sun ${SIGN_NAMES.en[a.sunSign]}, B Sun ${SIGN_NAMES.en[b.sunSign]}`,
    zh ? `A 月亮 ${SIGN_NAMES.zh[a.moonSign]}，B 月亮 ${SIGN_NAMES.zh[b.moonSign]}` : `A Moon ${SIGN_NAMES.en[a.moonSign]}, B Moon ${SIGN_NAMES.en[b.moonSign]}`,
    zh ? `共振指数 ${metrics.score}/100，元素关系 ${metrics.elements.relation}` : `Resonance index ${metrics.score}/100, element relation ${metrics.elements.relation}`,
    ...(metrics.estimated ? [zh ? "出生时间未知，按当地中午 12:00 估算" : "Unknown birth time; local noon 12:00 estimate"] : []),
    ...bodies.flatMap((id) => [
      zh ? `A ${planetPlacement(a, id, "zh")}` : `A ${planetPlacement(a, id, "en")}`,
      zh ? `B ${planetPlacement(b, id, "zh")}` : `B ${planetPlacement(b, id, "en")}`,
    ]),
    ...metrics.aspects.slice(0, 10).map((x) =>
      zh
        ? `交叉相位 ${PLANET_NAMES.zh[x.aPlanet] ?? x.aPlanet} ${x.glyph} ${PLANET_NAMES.zh[x.bPlanet] ?? x.bPlanet} ${x.type}，容许度 ${x.orb.toFixed(1)}°，${x.harmony}`
        : `Cross-aspect ${PLANET_NAMES.en[x.aPlanet] ?? x.aPlanet} ${x.glyph} ${PLANET_NAMES.en[x.bPlanet] ?? x.bPlanet} ${x.type}, orb ${x.orb.toFixed(1)}°, ${x.harmony}`
    ),
  ];
  return lines;
}

export function compatibilityAiKey(
  a: ComputedChart,
  b: ComputedChart,
  metrics: CompatibilityMetrics,
  locale: Locale
): string {
  return moduleContentKey("c", locale, compatibilityFacts(a, b, metrics, locale));
}

export async function generateCompatibilityAi(
  a: ComputedChart,
  b: ComputedChart,
  metrics: CompatibilityMetrics,
  reading: CompatibilityReading,
  locale: Locale
): Promise<CompatibilityAiContent | null> {
  const facts = compatibilityFacts(a, b, metrics, locale);
  const zh = locale === "zh";
  return generateModuleContent<CompatibilityAiContent>({
    prefix: "c",
    locale,
    facts,
    system: zh
      ? "基于双方真实星历位置写一份合盘解读。只使用事实表中的星象，不预测关系结果、婚姻或分手。"
      : "Write a synastry reading grounded only in the computed cross-aspects. Never predict relationship outcomes, marriage or breakup.",
    user: [
      `Language: ${zh ? "Simplified Chinese" : "English"}`,
      `Canonical computed facts (the ONLY astrological facts you may refer to):`,
      ...facts,
      `Rule baseline (structure only, do not copy its sentences):`,
      JSON.stringify({
        headline: reading.headline,
        summary: reading.summary,
        strengths: reading.strengths,
        watchOuts: reading.watchOuts,
        advice: reading.advice,
      }),
      zh
        ? "用简体中文原生写作，不翻译英文。headline 为一句新鲜、具体的 10–20 字关系意象；summary 约 80–140 字；strengths 与 watchOuts 各 3 条，每条 35–70 字；advice 约 80–130 字，给一个具体可执行的相处方式。不要照抄规则基线。"
        : "Write natively in English, never translate Chinese. headline is one fresh, specific 6–12 word relational image; summary is 45–85 words; strengths and watchOuts are 3 items each of 20–45 words; advice is 45–85 words with one concrete way to work together. Do not copy the rule baseline.",
      `Return JSON only with keys: headline (string), summary (string), strengths (array of 3 strings), watchOuts (array of 3 strings), advice (string).`,
    ].join("\n"),
    validate: (value) =>
      Boolean(
        value &&
        typeof value.headline === "string" &&
        value.headline.trim().length >= 4 &&
        typeof value.summary === "string" &&
        safeContentProse(value.summary, facts, locale, { minLength: 40, maxLength: 900 }) &&
        Array.isArray(value.strengths) &&
        value.strengths.length === 3 &&
        value.strengths.every((s) => typeof s === "string" && safeContentProse(s, facts, locale, { minLength: 24, maxLength: 500 })) &&
        Array.isArray(value.watchOuts) &&
        value.watchOuts.length === 3 &&
        value.watchOuts.every((s) => typeof s === "string" && safeContentProse(s, facts, locale, { minLength: 24, maxLength: 500 })) &&
        typeof value.advice === "string" &&
        safeContentProse(value.advice, facts, locale, { minLength: 40, maxLength: 900 })
      ),
  });
}
