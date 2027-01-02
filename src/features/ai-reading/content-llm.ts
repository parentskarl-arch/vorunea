import type { Locale } from "../../types";
import { getCachedContent, setCachedContent } from "@/lib/reading-cache";
import { SIGN_NAMES } from "./labels";
import { isLlmConfigured, requestJson } from "./llm";
import { hasForbiddenCertainty } from "./guard";

/**
 * Shared LLM wording layer for every non-birth-chart module.
 *
 * The LLM never computes astronomy or invents facts: each caller supplies a
 * canonical fact sheet derived from the deterministic calculators, and every
 * generated field is checked by `safeContentProse()` before it can replace the
 * rule-based baseline. Results are cached by a hash of the fact sheet, never
 * raw birth details, in the same two-tier cache as the whole-chart reading.
 */

export { FORBIDDEN_CERTAINTY, hasForbiddenCertainty } from "./guard";
const DEGREE_TOKEN = /\d{1,3}(?:\.\d+)?°(?:\d{2}′)?/g;
const HOUSE_TOKEN = /第\s*(\d{1,2})\s*宫|house\s*(\d{1,2})/gi;

export interface ContentGuardOptions {
  minLength?: number;
  maxLength?: number;
  requireAnchor?: boolean;
  checkDegrees?: boolean;
  checkHouses?: boolean;
}

/**
 * Validate a generated prose field against its canonical fact sheet.
 * - No deterministic promises.
 * - Every degree token must appear verbatim in the fact sheet.
 * - Every sign name and house number must appear in the fact sheet.
 * - Optionally require at least one concrete anchor from the fact sheet.
 */
export function safeContentProse(
  text: string,
  facts: string[],
  locale: Locale,
  opts: ContentGuardOptions = {}
): boolean {
  const min = opts.minLength ?? 20;
  const max = opts.maxLength ?? 2400;
  if (!text || text.trim().length < min || text.trim().length > max) return false;
  if (hasForbiddenCertainty(text)) return false;
  const factJoin = facts.join(" ");

  if (opts.checkDegrees !== false) {
    const factDegrees = new Set(factJoin.match(DEGREE_TOKEN) ?? []);
    for (const degree of text.match(DEGREE_TOKEN) ?? []) {
      if (!factDegrees.has(degree)) return false;
    }
  }

  if (opts.checkHouses !== false) {
    const factHouses = new Set(
      [...factJoin.matchAll(HOUSE_TOKEN)].map((m) => Number(m[1] ?? m[2]))
    );
    for (const match of text.matchAll(HOUSE_TOKEN)) {
      const num = Number(match[1] ?? match[2]);
      if (num < 1 || num > 12 || !factHouses.has(num)) return false;
    }
  }

  const allowedSigns = Object.values(SIGN_NAMES[locale]).filter((name) =>
    locale === "zh" ? factJoin.includes(name) : new RegExp(`\\b${name}\\b`, "i").test(factJoin)
  );
  for (const [id, enName] of Object.entries(SIGN_NAMES.en)) {
    const zhName = SIGN_NAMES.zh[id as keyof typeof SIGN_NAMES.zh];
    if (locale === "zh") {
      if (!allowedSigns.includes(zhName) && text.includes(zhName)) return false;
    } else if (!allowedSigns.some((s) => s.toLowerCase() === enName.toLowerCase()) && new RegExp(`\\b${enName}\\b`, "i").test(text)) {
      return false;
    }
  }

  if (opts.requireAnchor !== false) {
    const anchorTerms = [
      ...allowedSigns,
      ...(locale === "zh"
        ? ["太阳", "月亮", "水星", "金星", "火星", "木星", "土星", "新月", "满月", "逆行", "上升", "中天"]
        : ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "New Moon", "Full Moon", "retrograde", "Ascendant", "Midheaven"]),
    ];
    const anchored = anchorTerms.some((term) =>
      locale === "zh" ? text.includes(term) : new RegExp(`\\b${term}\\b`, "i").test(text)
    );
    if (!anchored) return false;
  }
  return true;
}

export function moduleContentKey(
  prefix: string,
  locale: Locale,
  facts: string[],
  extra = ""
): string {
  const seed = `${locale}|${prefix}|${extra}|${facts.join("|")}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${locale}:${prefix}${(hash >>> 0).toString(36)}`;
}

export const CONTENT_SYSTEM_PROMPT = `You are Vorunea's editorial astrology writer. You receive canonical computed astronomical facts and a rule-based baseline.
Rules you must never break:
- Never invent, change or add any sign, degree, house, aspect, retrograde flag, planet or date. Refer only to facts in the supplied fact sheet.
- Write natively in the requested language; never translate or echo phrasing from the other language or the rule baseline.
- Write as self-exploration and entertainment, warm, specific and memorable, never predictive or deterministic. Never promise money, love, health, career, legal or life outcomes.
- Preserve the exact JSON keys requested. Do not add new keys.`;

export interface GenerateModuleContentOptions<T> {
  prefix: string;
  locale: Locale;
  facts: string[];
  extra?: string;
  system: string;
  user: string;
  validate: (value: T) => boolean;
}

export async function generateModuleContent<T>(
  opts: GenerateModuleContentOptions<T>
): Promise<T | null> {
  if (!isLlmConfigured()) return null;
  const key = moduleContentKey(opts.prefix, opts.locale, opts.facts, opts.extra);
  const cached = await getCachedContent<T>(key);
  if (cached && opts.validate(cached)) return cached;
  const raw = await requestJson(`${CONTENT_SYSTEM_PROMPT}\n${opts.system}`, opts.user);
  if (!raw || typeof raw !== "object") return null;
  const result = raw as T;
  if (!opts.validate(result)) return null;
  await setCachedContent(key, result);
  return result;
}
