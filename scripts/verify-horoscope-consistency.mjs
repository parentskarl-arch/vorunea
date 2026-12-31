#!/usr/bin/env node
/**
 * Cross-language consistency and display checks for the horoscope pages:
 *  - Chinese and English daily pages resolve the same 12:00 UTC baseline date
 *    (and it matches the server's current UTC date, catching a stale CDN/ISR copy);
 *  - the twelve focus scores match the public horoscope API in both languages;
 *  - stars are rendered as `focus` filled glyphs plus `5 - focus` hollow glyphs,
 *    never five filled stars with dimmed opacity.
 */
import assert from "node:assert/strict";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const unescapeHtml = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

let pass = 0;
async function checkAsync(name, fn) {
  await fn();
  pass += 1;
  console.log(`✓ ${name}`);
}
async function get(path) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "user-agent": "vorunea-verify-horoscope-consistency" },
    cache: "no-store",
  });
  return { status: res.status, text: unescapeHtml(await res.text()) };
}
async function apiFocus(path) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "user-agent": "vorunea-verify-horoscope-consistency" },
    cache: "no-store",
  });
  assert.equal(res.status, 200, `${path} returned ${res.status}`);
  const data = await res.json();
  return data.forecasts.map((f) => f.focus);
}
function utcToday() {
  return new Date().toISOString().slice(0, 10);
}
function visibleText(html) {
  return html.replace(/<[^>]+>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ");
}
function baselineDates(html) {
  return [...new Set([...visibleText(html).matchAll(/(\d{4}-\d{2}-\d{2})\s*12:00 UTC/g)].map((m) => m[1]))];
}
function focusScores(html) {
  return [...html.matchAll(/aria-label="([1-5])\/5"/g)].map((m) => Number(m[1]));
}
function starMarks(html) {
  const out = [];
  for (const m of html.matchAll(/aria-label="([1-5])\/5"[^>]*>([\s\S]*?)<\/p>/g)) {
    const inner = m[2].replace(/<[^>]+>/g, "").replace(/<!--[\s\S]*?-->/g, "");
    out.push({
      score: Number(m[1]),
      filled: (inner.match(/✦/g) ?? []).length,
      hollow: (inner.match(/✧/g) ?? []).length,
    });
  }
  return out;
}
function assertStarsMatch(html, expected, label) {
  const marks = starMarks(html);
  const scores = focusScores(html);
  assert.equal(scores.length, 12, `${label}: expected 12 focus labels, got ${scores.length}`);
  assert.deepEqual(scores, expected, `${label}: focus scores differ from API`);
  assert.equal(marks.length, 12, `${label}: expected 12 star rows, got ${marks.length}`);
  for (let i = 0; i < marks.length; i += 1) {
    const m = marks[i];
    assert.equal(m.score, expected[i], `${label}[${i}]: label score`);
    assert.equal(m.filled, expected[i], `${label}[${i}]: filled stars`);
    assert.equal(m.hollow, 5 - expected[i], `${label}[${i}]: hollow stars`);
  }
}

const todayBefore = utcToday();
const zhDefault = await get("/zh/horoscope");
const enDefault = await get("/en/horoscope");
const todayAfter = utcToday();

await checkAsync("default ZH and EN daily pages resolve the same current UTC date", () => {
  assert.equal(zhDefault.status, 200);
  assert.equal(enDefault.status, 200);
  const zhDates = baselineDates(zhDefault.text);
  const enDates = baselineDates(enDefault.text);
  assert.deepEqual(zhDates, enDates, `ZH ${zhDates} vs EN ${enDates}`);
  assert.equal(zhDates.length, 1, `expected one baseline date, got ${zhDates}`);
  const allowed = new Set([todayBefore, todayAfter]);
  assert.ok(allowed.has(zhDates[0]), `served date ${zhDates[0]} is stale (server today ${todayBefore})`);
});

await checkAsync("explicit same date yields identical focus scores in both locales and matches the API", async () => {
  const date = "2026-12-31";
  const [zh, en, expected] = await Promise.all([
    get(`/zh/horoscope?date=${date}`),
    get(`/en/horoscope?date=${date}`),
    apiFocus(`/api/horoscope?date=${date}`),
  ]);
  assert.deepEqual(baselineDates(zh.text), [date]);
  assert.deepEqual(baselineDates(en.text), [date]);
  assertStarsMatch(zh.text, expected, `zh ${date}`);
  assertStarsMatch(en.text, expected, `en ${date}`);
  assert.ok(expected.some((v) => v < 5), "test date should contain a non-5 focus score");
});

await checkAsync("daily focus stars are true counts, not five dimmed stars", async () => {
  const html = zhDefault.text;
  assert.ok(!html.includes("opacity-25"), "legacy dimmed-star markup still present");
  const marks = starMarks(html);
  assert.equal(marks.length, 12, "daily page should render 12 star rows");
  for (const m of marks) {
    assert.equal(m.filled + m.hollow, 5, "each row always has five star slots");
  }
  const expected = await apiFocus("/api/horoscope");
  assert.deepEqual(
    marks.map((m) => m.score),
    expected
  );
});

for (const [pagePath, apiPath, label] of [
  ["/horoscope/weekly", "/api/horoscope/weekly", "weekly"],
  ["/horoscope/monthly", "/api/horoscope/monthly", "monthly"],
]) {
  const expected = await apiFocus(apiPath);
  for (const locale of ["zh", "en"]) {
    await checkAsync(`${locale} ${label} focus stars match their numeric scores`, async () => {
      const page = await get(`/${locale}${pagePath}`);
      assert.equal(page.status, 200);
      assertStarsMatch(page.text, expected, `${locale} ${label}`);
      assert.ok(!page.text.includes("opacity-25"), `${locale} ${label}: legacy dimmed-star markup`);
    });
  }
}

console.log(`HOROSCOPE_CONSISTENCY_PASSED ${pass}`);
