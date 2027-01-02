import type { ComputedChart } from "../birth-chart/calculator";
import type { Locale } from "../../types";
import type { DeepReading, ReadingSection } from "./interpreter";
import { SIGN_NAMES } from "./labels";

/**
 * Optional Layer 3: LLM wording layer.
 * The LLM never calculates or invents chart facts. It only rewrites the verified
 * fact sheet + rule-based draft into natural prose, and its output is checked
 * against the computed facts before being used. Without an API key the app
 * stays in explicit "rule" mode — never pretending to be AI-generated.
 */

const SECTION_IDS: ReadingSection["id"][] = [
  "identity", "emotions", "connection", "drive", "direction",
];

// One OpenAI-compatible key serves the whole chart and the astrologer Q&A.
// ASTRA_AI_ASTROLOGER_KEY remains supported for an isolated key if desired,
// but is not required: ASTRA_AI_API_KEY alone lights up both surfaces.
function chartApiKey(): string {
  return (
    process.env.ASTRA_AI_ASTROLOGER_KEY ||
    process.env.ASTRA_AI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    ""
  );
}

export function isLlmConfigured(): boolean {
  return Boolean(chartApiKey());
}

export function isChartLlmConfigured(): boolean {
  return isLlmConfigured();
}

function endpoint(): string {
  const base = (process.env.ASTRA_AI_BASE_URL || "https://bigmodel.io/v1").replace(/\/+$/, "");
  return `${base}/chat/completions`;
}

function model(): string {
  return process.env.ASTRA_AI_MODEL || "glm-5.3-flash";
}

export async function requestJson(
  system: string,
  user: string,
  apiKey = chartApiKey()
): Promise<unknown | null> {
  if (!apiKey) return null;
  try {
    const response = await fetch(endpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model(),
        temperature: 0.3,
        max_tokens: 1800,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    return content ? JSON.parse(content) : null;
  } catch {
    return null;
  }
}

const FORBIDDEN_CERTAINTY = /保证|一定会|注定|必然|guaranteed|will definitely|certain to|must happen/i;
// Fact sheet uses degree-minute notation for every placement, including ASC/MC.
// Any degree token outside the fact sheet is invented, including decimal degrees.
const DEGREE_TOKEN = /\d{1,3}(?:\.\d+)?°(?:\d{2}′)?/g;

export function safeProse(
  text: string,
  facts: string[],
  chart: ComputedChart,
  locale: Locale,
  requireAnchor = true
): boolean {
  if (!text || text.length < 20 || FORBIDDEN_CERTAINTY.test(text)) return false;
  // No invented degrees: every degree token must already exist verbatim in the fact sheet.
  const factJoin = facts.join(" ");
  const factDegrees = new Set(factJoin.match(DEGREE_TOKEN) ?? []);
  const textDegrees = text.match(DEGREE_TOKEN) ?? [];
  if (textDegrees.some((d) => !factDegrees.has(d))) return false;
  // Never fabricate houses or angles when birth time is unknown.
  if (chart.timeUnknown) {
    if (/第\s*\d+\s*宫|house\s*\d+|上升|中天|Ascendant|Midheaven/i.test(text)) return false;
  }
  // Every sign name referenced in the prose must actually be present in the fact sheet.
  const allowedNames = locale === "zh"
    ? new Set(Object.values(SIGN_NAMES.zh).filter((name) => factJoin.includes(name)))
    : new Set(
        Object.values(SIGN_NAMES.en)
          .filter((name) => new RegExp(`\\b${name}\\b`, "i").test(factJoin))
          .map((name) => name.toLowerCase())
      );
  for (const [id, enName] of Object.entries(SIGN_NAMES.en)) {
    const zhName = SIGN_NAMES.zh[id as keyof typeof SIGN_NAMES.zh];
    if (locale === "zh") {
      if (!allowedNames.has(zhName) && text.includes(zhName)) return false;
    } else if (!allowedNames.has(enName.toLowerCase()) && new RegExp(`\\b${enName}\\b`, "i").test(text)) {
      return false;
    }
  }
  // Stay anchored to a computed placement without forcing every short bullet to
  // repeat the Sun/Moon; a sign already approved from the fact sheet is enough.
  const allowedSigns = Object.values(SIGN_NAMES[locale]).filter((name) =>
    locale === "zh" ? factJoin.includes(name) : new RegExp(`\\b${name}\\b`, "i").test(factJoin)
  );
  if (!requireAnchor) return true;
  const mentionsComputedSign = allowedSigns.some((name) =>
    locale === "zh"
      ? text.includes(name) || text.includes(name.replace(/座$/, ""))
      : new RegExp(`\\b${name}\\b`, "i").test(text)
  );
  if (locale === "zh") {
    return (
      mentionsComputedSign ||
      text.includes("太阳") ||
      text.includes("月亮") ||
      text.includes("上升") ||
      text.includes("中天")
    );
  }
  return mentionsComputedSign || /\b(sun|moon|ascendant|midheaven)\b/i.test(text);
}

const SYSTEM_PROMPT = `You are Vorunea's editorial astrology writer. You receive (1) canonical computed astronomical facts and (2) a rule-based bilingual draft.
Rules you must never break:
- Never invent, change or add any sign, degree, house, aspect, retrograde flag, Ascendant or Midheaven.
- If the birth time is unknown, never mention an Ascendant, Midheaven or house number; the Moon and personal planets are estimates for local noon 12:00 only.
- Write as self-exploration and entertainment, warm and precise, never predictive or deterministic. Never promise money, love, health, legal or life outcomes.
- Preserve the exact JSON keys requested. Do not add new keys.`;

export async function generateAiReading(
  chart: ComputedChart,
  ruleReading: DeepReading,
  facts: string[]
): Promise<DeepReading> {
  if (!isLlmConfigured()) return ruleReading;
  const locale = ruleReading.locale;
  const language = locale === "zh" ? "Simplified Chinese" : "English";
  const user = [
    `Language: ${language}`,
    `Birth time known: ${!chart.timeUnknown}`,
    `Canonical computed facts (do not alter):`,
    ...facts,
    `Rule-based draft to rewrite:`,
    JSON.stringify({
      headline: ruleReading.headline,
      sections: ruleReading.sections,
      strengths: ruleReading.strengths,
      blindSpots: ruleReading.blindSpots,
      growth: ruleReading.growth,
    }),
    `Return JSON only with keys: headline (string), sections (array of 5 objects with exactly these ids in order: identity, emotions, connection, drive, direction, each with title and body strings), strengths (array of 3 strings), blindSpots (array of 3 strings), growth (string).`,
  ].join("\n");

  const raw = await requestJson(SYSTEM_PROMPT, user);
  if (!raw || typeof raw !== "object") return ruleReading;
  const obj = raw as Record<string, unknown>;
  const sectionsRaw = obj.sections;
  if (!Array.isArray(sectionsRaw) || sectionsRaw.length !== SECTION_IDS.length) return ruleReading;
  const sections: ReadingSection[] = [];
  for (let i = 0; i < SECTION_IDS.length; i += 1) {
    const item = sectionsRaw[i] as Record<string, unknown>;
    if (!item || item.id !== SECTION_IDS[i]) return ruleReading;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const body = typeof item.body === "string" ? item.body.trim() : "";
    if (!title || !safeProse(body, facts, chart, locale)) return ruleReading;
    sections.push({ id: SECTION_IDS[i], title, body });
  }
  const stringArray = (value: unknown, expected: number) => {
    if (!Array.isArray(value) || value.length !== expected) return null;
    const out = value.map((x) => (typeof x === "string" ? x.trim() : ""));
    return out.every((x) => safeProse(x, facts, chart, locale)) ? out : null;
  };
  const strengths = stringArray(obj.strengths, 3);
  const blindSpots = stringArray(obj.blindSpots, 3);
  const growth = typeof obj.growth === "string" && safeProse(obj.growth, facts, chart, locale)
    ? obj.growth.trim()
    : "";
  const headline = typeof obj.headline === "string" && obj.headline.trim().length > 0
    ? obj.headline.trim()
    : "";
  if (!strengths || !blindSpots || !growth || !headline) return ruleReading;

  return {
    ...ruleReading,
    mode: "ai",
    headline,
    sections,
    strengths,
    blindSpots,
    growth,
  };
}

export async function polishAnswerWithLlm(
  chart: ComputedChart,
  ruleAnswer: string,
  facts: string[],
  locale: Locale
): Promise<string> {
  if (!isLlmConfigured()) return ruleAnswer;
  const language = locale === "zh" ? "Simplified Chinese" : "English";
  const user = [
    `Language: ${language}`,
    `Canonical computed facts (do not alter):`,
    ...facts,
    `Rule-based answer to rewrite in 2-4 concise paragraphs:`,
    ruleAnswer,
    `Return JSON only with keys: answer (string).`,
  ].join("\n");
  const raw = await requestJson(SYSTEM_PROMPT, user);
  const answer = (raw as Record<string, unknown> | null)?.answer;
  return typeof answer === "string" && safeProse(answer, facts, chart, locale)
    ? answer.trim()
    : ruleAnswer;
}

/**
 * Whole-chart wording layer for the birth-chart page. Unlike `generateAiReading`
 * (which rewrites a rule draft), this writes directly from the canonical fact
 * sheet so the five sections can weave planets, houses and aspects together.
 * Every paragraph still passes `safeProse()`; any failure falls back to rules.
 */
const CHART_CACHE_TTL_MS = 30 * 60 * 1000;
const CHART_CACHE_MAX = 200;
const chartReadingCache = new Map<string, { at: number; reading: DeepReading }>();

export function chartReadingKey(facts: string[], locale: Locale, chart: ComputedChart): string {
  const seed = `${locale}|${chart.timeUnknown ? "est" : "known"}|${facts.join("|")}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${locale}:${(hash >>> 0).toString(36)}`;
}

const CHART_SYSTEM_PROMPT = `${SYSTEM_PROMPT}
Write natively in the requested language; never translate the other language's phrasing.
Use warm, specific, second-person editorial prose. Each section is 2-4 complete sentences
that connect at least two placements from the fact sheet. Avoid generic horoscope filler,
clichés and mechanical lists of elements. Never invent a house, aspect, degree or sign.`;

export async function generateChartReadingWithLlm(
  chart: ComputedChart,
  ruleReading: DeepReading,
  facts: string[]
): Promise<DeepReading> {
  const apiKey = chartApiKey();
  if (!apiKey) return ruleReading;
  const locale = ruleReading.locale;
  const key = chartReadingKey(facts, locale, chart);
  const cached = chartReadingCache.get(key);
  if (cached && Date.now() - cached.at < CHART_CACHE_TTL_MS) {
    return { ...cached.reading, mode: "ai" };
  }

  const language = locale === "zh" ? "Simplified Chinese" : "English";
  const user = [
    `Language: ${language}`,
    `Birth time known: ${!chart.timeUnknown}`,
    `Canonical computed facts (the ONLY chart facts you may refer to):`,
    ...facts,
    `Section titles for structure (write fresh prose directly from the fact sheet; never copy the rule-based headline or sentences):`,
    JSON.stringify({
      headline: ruleReading.headline,
      sections: ruleReading.sections.map((s) => ({ id: s.id, title: s.title })),
    }),
    `Return a JSON object only, with these exact keys:
- headline (string, one fresh, memorable 8-16 word editorial line specific to this chart; never copy the rule-based headline verbatim)
- sections (array of exactly 5 objects in this exact id order: identity, emotions, connection, drive, direction; each with title and body strings)
- strengths (array of exactly 3 strings)
- blindSpots (array of exactly 3 strings)
- growth (string, one concrete small step)`,
  ].join("\n");

  const raw = await requestJson(CHART_SYSTEM_PROMPT, user, apiKey);
  if (!raw || typeof raw !== "object") return ruleReading;
  const obj = raw as Record<string, unknown>;
  const sectionsRaw = obj.sections;
  if (!Array.isArray(sectionsRaw) || sectionsRaw.length !== SECTION_IDS.length) return ruleReading;
  const sections: ReadingSection[] = [];
  for (let i = 0; i < SECTION_IDS.length; i += 1) {
    const item = sectionsRaw[i] as Record<string, unknown>;
    if (!item || item.id !== SECTION_IDS[i]) return ruleReading;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const body = typeof item.body === "string" ? item.body.trim() : "";
    if (!title || !safeProse(body, facts, chart, locale)) return ruleReading;
    sections.push({ id: SECTION_IDS[i], title, body });
  }
  const stringArray = (value: unknown, expected: number) => {
    if (!Array.isArray(value) || value.length !== expected) return null;
    const out = value.map((x) => (typeof x === "string" ? x.trim() : ""));
    return out.every((x) => safeProse(x, facts, chart, locale, false)) ? out : null;
  };
  const strengths = stringArray(obj.strengths, 3);
  const blindSpots = stringArray(obj.blindSpots, 3);
  const growth = typeof obj.growth === "string" && safeProse(obj.growth, facts, chart, locale, false)
    ? obj.growth.trim()
    : "";
  const headline = typeof obj.headline === "string" ? obj.headline.trim() : "";
  if (!strengths || !blindSpots || !growth || !headline) return ruleReading;

  const reading: DeepReading = {
    ...ruleReading,
    mode: "ai",
    headline,
    sections,
    strengths,
    blindSpots,
    growth,
  };
  if (chartReadingCache.size >= CHART_CACHE_MAX) {
    const oldest = chartReadingCache.keys().next().value;
    if (oldest) chartReadingCache.delete(oldest);
  }
  chartReadingCache.set(key, { at: Date.now(), reading });
  return reading;
}

/**
 * Astrologer Q&A wording layer. Uses the same single key, fact sheet and
 * `safeProse()` guard as the whole-chart reading. The cache key hashes the
 * canonical facts plus the normalized question — never raw birth data.
 */
const ANSWER_CACHE_TTL_MS = 30 * 60 * 1000;
const ANSWER_CACHE_MAX = 400;
const answerCache = new Map<string, { at: number; answer: string }>();

export function astrologerAnswerKey(facts: string[], locale: Locale, question: string): string {
  const seed = `${locale}|${facts.join("|")}|${question.trim().toLowerCase()}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${locale}:a${(hash >>> 0).toString(36)}`;
}

const ANSWER_SYSTEM_PROMPT = `${CHART_SYSTEM_PROMPT}
Answer the user's specific question in 2-4 concise paragraphs, weaving at least two
placements from the canonical fact sheet. Treat the rule-based answer as a structural
reference only: write fresh prose, never copy or translate its sentences. Speak to the
user directly, stay grounded in self-exploration, and offer one small concrete reflection.`;

export async function generateAstrologerAnswerWithLlm(
  chart: ComputedChart,
  question: string,
  ruleAnswer: string,
  facts: string[],
  locale: Locale
): Promise<string | null> {
  const apiKey = chartApiKey();
  if (!apiKey) return null;
  const key = astrologerAnswerKey(facts, locale, question);
  const cached = answerCache.get(key);
  if (cached && Date.now() - cached.at < ANSWER_CACHE_TTL_MS) return cached.answer;

  const language = locale === "zh" ? "Simplified Chinese" : "English";
  const user = [
    `Language: ${language}`,
    `Birth time known: ${!chart.timeUnknown}`,
    `Canonical computed facts (the ONLY chart facts you may refer to):`,
    ...facts,
    `User question: ${question}`,
    `Rule-based structural reference (do not copy its sentences):`,
    ruleAnswer,
    `Return a JSON object only with key: answer (string).`,
  ].join("\n");

  const raw = await requestJson(ANSWER_SYSTEM_PROMPT, user, apiKey);
  const answer = (raw as Record<string, unknown> | null)?.answer;
  if (
    typeof answer !== "string" ||
    answer.trim().length < 60 ||
    answer.trim().length > 1600 ||
    !safeProse(answer, facts, chart, locale)
  ) {
    return null;
  }
  const trimmed = answer.trim();
  if (answerCache.size >= ANSWER_CACHE_MAX) {
    const oldest = answerCache.keys().next().value;
    if (oldest) answerCache.delete(oldest);
  }
  answerCache.set(key, { at: Date.now(), answer: trimmed });
  return trimmed;
}
