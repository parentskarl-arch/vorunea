#!/usr/bin/env node
/**
 * Offline AI copy generator for Journal articles and cosmic calendars.
 * Rewrites prose natively in each language while preserving every structural
 * line (headings, computed sky-date bullets, related-reads links and internal
 * paths) so static SEO, calendar parsing and related-entry resolution stay intact.
 *
 * Usage:
 *   ASTRA_AI_API_KEY=... node --experimental-strip-types --import ./scripts/ts-alias-register.mjs scripts/generate-journal-ai.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JOURNAL_ENTRIES } from "../src/features/journal/entries.generated.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "../src/features/journal/ai-entries.generated.ts");
const API_KEY = process.env.ASTRA_AI_API_KEY || process.env.ASTRA_AI_ASTROLOGER_KEY || process.env.OPENAI_API_KEY;
const BASE = (process.env.ASTRA_AI_BASE_URL || "https://bigmodel.io/v1").replace(/\/+$/, "");
const MODEL = process.env.ASTRA_AI_MODEL || "glm-5.3-flash";
const FORBIDDEN = /保证|一定会|注定|必然|百分百|guaranteed|will definitely|is destined to|must happen/i;

if (!API_KEY) {
  console.error("Missing ASTRA_AI_API_KEY");
  process.exit(1);
}

function headings(body) {
  return body.split("\n").filter((l) => l.startsWith("## "));
}
function skyBullets(body) {
  return body.split("\n").filter((l) => /^-\s+\*\*\d{4}-\d{2}-\d{2}\s*[｜|]/.test(l)).map((l) => l.match(/^-\s+\*\*(\d{4}-\d{2}-\d{2}\s*[｜|]\s*[^*]+)\*\*/)?.[1] ?? "");
}
function relatedLines(body) {
  return body.split("\n").filter((l) => /^-\s+(?:《|")/.test(l));
}
function internalPaths(body) {
  return [...body.matchAll(/\/\[locale\]\/[a-z0-9-]+/g)].map((m) => m[0]).sort();
}

function structurallyValid(original, candidate) {
  if (!candidate || typeof candidate.excerpt !== "string" || typeof candidate.body !== "string") return false;
  if (FORBIDDEN.test(candidate.excerpt) || FORBIDDEN.test(candidate.body)) return false;
  if (JSON.stringify(headings(original.body)) !== JSON.stringify(headings(candidate.body))) return false;
  if (JSON.stringify(skyBullets(original.body)) !== JSON.stringify(skyBullets(candidate.body))) return false;
  if (JSON.stringify(relatedLines(original.body)) !== JSON.stringify(relatedLines(candidate.body))) return false;
  if (JSON.stringify(internalPaths(original.body)) !== JSON.stringify(internalPaths(candidate.body))) return false;
  const ratio = candidate.body.length / Math.max(1, original.body.length);
  return ratio >= 0.7 && ratio <= 1.5;
}

async function callLlm(entry) {
  const zh = entry.locale === "zh";
  const system = `You are Vorunea's editorial astrology writer. Rewrite an existing article's prose to be more vivid, specific and human, with native ${zh ? "Simplified Chinese" : "English"} expression.
Hard rules:
- Keep every "## " heading line character-for-character.
- Keep every "- **YYYY-MM-DD | Event**" bullet's date and event name character-for-character; you may rewrite only the explanatory note after the colon.
- Keep every related-reads bullet line and every /[locale]/... internal path character-for-character.
- Never add, remove or alter astronomical dates, signs, retrogrades or moon phases.
- Never make deterministic predictions or promises about money, love, health, career or life outcomes.
- Do not translate from the other language; write natively in the requested language.
- Return JSON only with keys: excerpt (string), body (string).`;
  const user = [
    `Title: ${entry.title}`,
    `Locale: ${entry.locale}`,
    `Article to rewrite (preserve structure, refresh prose):`,
    `Excerpt: ${entry.excerpt}`,
    `Body:\n${entry.body}`,
    `Return JSON only with keys: excerpt (string, similar length to original), body (string, same heading structure and length roughly within 70%–150% of original).`,
  ].join("\n");

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(`${BASE}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${API_KEY}` },
        body: JSON.stringify({
          model: MODEL,
          temperature: 0.35,
          max_tokens: 4200,
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: system }, { role: "user", content: user }],
        }),
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      const content = payload.choices?.[0]?.message?.content;
      const data = content ? JSON.parse(content) : null;
      if (structurallyValid(entry, data)) return { excerpt: data.excerpt.trim(), body: data.body.trim() };
      console.error(`[journal] ${entry.locale}/${entry.slug} attempt ${attempt + 1}: structure guard rejected`);
    } catch (err) {
      console.error(`[journal] ${entry.locale}/${entry.slug} attempt ${attempt + 1}: ${err.message}`);
    }
  }
  return null;
}

const results = {};
let ok = 0;
const QUEUE = 3;
let cursor = 0;
async function worker() {
  while (cursor < JOURNAL_ENTRIES.length) {
    const entry = JOURNAL_ENTRIES[cursor++];
    const ai = await callLlm(entry);
    if (ai) {
      results[`${entry.locale}|${entry.slug}`] = ai;
      ok += 1;
    }
    console.log(`[journal] ${entry.locale}/${entry.slug} ${ai ? "OK" : "FALLBACK"}`);
  }
}
await Promise.all(Array.from({ length: QUEUE }, worker));

const header = `// Generated by scripts/generate-journal-ai.mjs using the configured LLM — do not edit by hand.\n`;
const body = `${header}export interface JournalAiOverride {\n  excerpt: string;\n  body: string;\n}\n\nexport const JOURNAL_AI_OVERRIDES: Record<string, JournalAiOverride> = ${JSON.stringify(results, null, 2)};\n`;
fs.writeFileSync(OUT, body, "utf8");
console.log(`Wrote ${OUT}: ${ok}/${JOURNAL_ENTRIES.length} entries generated`);
if (ok < JOURNAL_ENTRIES.length) process.exitCode = 1;
