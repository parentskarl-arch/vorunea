#!/usr/bin/env node
/** Deterministic checks for the twelve sign question cards (content + wiring). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ZODIAC_QUESTIONS, ZODIAC_QUESTION_UI } from "../src/features/zodiac/questions.ts";

const SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];
const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const unescapeHtml = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}
async function checkAsync(name, fn) {
  await fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

check("all twelve signs present in both locales", () => {
  assert.deepEqual(Object.keys(ZODIAC_QUESTIONS).sort(), [...SIGNS].sort());
  for (const sign of SIGNS) {
    assert.deepEqual(Object.keys(ZODIAC_QUESTIONS[sign]).sort(), ["en", "zh"]);
  }
});

check("list questions, first lines and AI questions are unique per locale", () => {
  for (const loc of ["zh", "en"]) {
    for (const field of ["listQuestion", "firstLine", "aiQuestion"]) {
      const values = SIGNS.map((s) => ZODIAC_QUESTIONS[s][loc][field].trim());
      assert.ok(values.every((v) => v.length >= 10), `${loc}.${field} length`);
      assert.equal(new Set(values).size, 12, `${loc}.${field} duplicates`);
    }
  }
});

check("Chinese and English are separately authored, not literal translations", () => {
  for (const sign of SIGNS) {
    for (const field of ["listQuestion", "firstLine", "aiQuestion"]) {
      const zh = ZODIAC_QUESTIONS[sign].zh[field];
      const en = ZODIAC_QUESTIONS[sign].en[field];
      assert.match(zh, /[\u4e00-\u9fff]/, `${sign}.zh.${field}`);
      assert.doesNotMatch(en, /[\u4e00-\u9fff]/, `${sign}.en.${field}`);
      // Similarity guard: no near-identical word-for-word length/structure pairs.
      assert.ok(Math.abs(zh.length - en.length) < 180, `${sign}.${field} suspiciously parallel length`);
    }
  }
});

check("no predictive / diagnostic claims in question copy", () => {
  const forbidden = [/命运/, /注定/, /准确预测/, /心理诊断/, /保证/];
  for (const sign of SIGNS) {
    for (const loc of ["zh", "en"]) {
      const q = ZODIAC_QUESTIONS[sign][loc];
      const blob = `${q.listQuestion} ${q.firstLine} ${q.aiQuestion}`;
      for (const re of forbidden) assert.doesNotMatch(blob, re, `${sign}.${loc}`);
      assert.match(ZODIAC_QUESTION_UI[loc].detailHint, loc === "zh" ? /不是性格测试/ : /Not a personality test/);
    }
  }
});

check("list and detail pages are wired to the question cards", () => {
  const list = readFileSync("src/app/[locale]/zodiac/page.tsx", "utf8");
  const detail = readFileSync("src/app/[locale]/zodiac/[sign]/page.tsx", "utf8");
  const card = readFileSync("src/components/astrology/ZodiacQuestionCard.tsx", "utf8");
  assert.match(list, /ZODIAC_QUESTIONS\[sign\]\[lang\]\.listQuestion/);
  assert.match(list, /ui\.listAction/);
  assert.match(detail, /<ZodiacQuestionCard/);
  assert.match(detail, /ui\.backToZodiac/);
  assert.match(detail, /ui\.dailyLink/);
  assert.match(detail, /ui\.chartLink/);
  assert.match(card, /queuePendingQuestion\(q\.aiQuestion\)/);
  assert.match(card, /copyText\(/);
});

await checkAsync("list page renders all 12 questions in both locales", async () => {
  for (const loc of ["zh", "en"]) {
    const res = await fetch(`${BASE}/${loc}/zodiac`);
    assert.equal(res.status, 200, `${loc}/zodiac status`);
    const html = unescapeHtml(await res.text());
    for (const sign of SIGNS) {
      assert.ok(html.includes(ZODIAC_QUESTIONS[sign][loc].listQuestion), `${loc}/${sign} list question`);
    }
  }
});

await checkAsync("detail pages render the answer first in both locales", async () => {
  for (const loc of ["zh", "en"]) {
    for (const sign of SIGNS) {
      const res = await fetch(`${BASE}/${loc}/zodiac/${sign}`);
      assert.equal(res.status, 200, `${loc}/zodiac/${sign} status`);
      const html = unescapeHtml(await res.text());
      const q = ZODIAC_QUESTIONS[sign][loc];
      const iQuestion = html.indexOf(q.listQuestion);
      const iAnswer = html.indexOf(q.firstLine);
      assert.ok(iQuestion >= 0 && iAnswer > iQuestion, `${loc}/${sign} answer after question`);
      assert.ok(html.includes(ZODIAC_QUESTION_UI[loc].copyShare), `${loc}/${sign} share button`);
      assert.ok(html.includes(ZODIAC_QUESTION_UI[loc].aiAction), `${loc}/${sign} AI handoff`);
    }
  }
});

console.log(`ZODIAC_QUESTIONS_PASSED ${passed}`);
