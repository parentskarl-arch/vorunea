/**
 * Verification of the whole-chart deep reading layer on /api/birth-chart.
 * Run against a live server: node scripts/verify-deep-reading.mjs
 */
import assert from "node:assert/strict";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
let passed = 0;

async function check(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

async function post(body, ip = "198.51.100.71") {
  const res = await fetch(`${BASE}/api/birth-chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

const payload = { birthDate: "1994-06-08", birthTime: "14:20", cityId: "5128581" };
const zh = await post({ ...payload, locale: "zh" }, "198.51.100.71");
const en = await post({ ...payload, locale: "en" }, "198.51.100.72");
const unknown = await post({ birthDate: "1995-08-12", birthTime: null, cityId: "guiyang", locale: "zh" }, "198.51.100.73");

await check("both locales return a whole-chart deep reading with canonical facts", () => {
  for (const res of [zh, en]) {
    assert.equal(res.status, 200);
    assert.ok(res.data.deep, "missing deep reading");
    assert.ok(res.data.mode === "rule" || res.data.mode === "ai");
    assert.equal(res.data.facts.length, 12);
    assert.ok(res.data.facts.some((f) => f.startsWith("Ascendant:")));
    assert.ok(res.data.facts.some((f) => f.startsWith("Midheaven:")));
    const deep = res.data.deep;
    assert.deepEqual(deep.sections.map((s) => s.id), [
      "identity", "emotions", "connection", "drive", "direction",
    ]);
    assert.equal(deep.strengths.length, 3);
    assert.equal(deep.blindSpots.length, 3);
    assert.ok(deep.growth.length > 10);
    assert.ok(deep.headline.length > 0);
    assert.ok(deep.keyPlacements.length >= 7);
    assert.ok(deep.keyAspects.length > 0);
    assert.ok(deep.disclaimer.includes("娱乐") || deep.disclaimer.includes("entertainment"));
  }
});

await check("deep reading is substantially richer than the legacy three-line template", () => {
  const zhBody = zh.data.deep.sections.map((s) => s.body).join("");
  const enBody = en.data.deep.sections.map((s) => s.body).join("");
  const aiMode = zh.data.mode === "ai" && en.data.mode === "ai";
  assert.ok(
    zhBody.length >= (aiMode ? 600 : 2000),
    `zh body too short: ${zhBody.length}`
  );
  assert.ok(
    enBody.length >= (aiMode ? 1800 : 2800),
    `en body too short: ${enBody.length}`
  );
});

await check("Chinese and English are written natively, not translated", () => {
  assert.match(zh.data.deep.headline, /[\u4e00-\u9fff]/);
  assert.match(en.data.deep.headline, /[A-Za-z]/);
  assert.notEqual(zh.data.deep.headline, en.data.deep.headline);
  assert.match(zh.data.deep.sections[0].body, /[\u4e00-\u9fff]/);
  assert.match(en.data.deep.sections[0].body, /[A-Za-z]/);
});

await check("unknown birth time never asserts houses or angles in deep prose", () => {
  assert.equal(unknown.status, 200);
  assert.ok(unknown.data.facts.some((f) => f.includes("Ascendant: not calculated")));
  assert.ok(unknown.data.reading.disclaimer.includes("12:00"));
  const text = unknown.data.deep.sections.map((s) => s.body).join(" ");
  assert.ok(!/第\s*\d+\s*宫/.test(text), "invented a house in zh");
  assert.ok(!/\bhouse\s*\d+\b/i.test(text), "invented a house in en");
  assert.equal(unknown.data.deep.keyPlacements[0].house, null);
});

await check("rule mode is deterministic for identical input", async () => {
  const again = await post({ ...payload, locale: "zh" }, "198.51.100.74");
  assert.equal(again.status, 200);
  if (again.data.mode === "rule") {
    assert.equal(again.data.deep.headline, zh.data.deep.headline);
    assert.deepEqual(again.data.deep.sections, zh.data.deep.sections);
  }
});

await check("birth-chart form ships native whole-chart deep reading UI", async () => {
  const { readFileSync } = await import("node:fs");
  const ui = readFileSync(new URL("../src/features/birth-chart/reading-ui.ts", import.meta.url), "utf8");
  const form = readFileSync(new URL("../src/components/astrology/BirthChartForm.tsx", import.meta.url), "utf8");
  assert.ok(ui.includes("整盘深度解读"));
  assert.ok(ui.includes("Your whole chart, read together"));
  assert.ok(form.includes("DEEP_READING_UI"));
  assert.ok(form.includes("{deep && ("));
  assert.ok(form.includes("deep.sections.map"));
  assert.ok(form.includes("deepUi.aiBadge"));
  for (const path of ["/zh/birth-chart", "/en/birth-chart"]) {
    const res = await fetch(`${BASE}${path}`);
    assert.equal(res.status, 200);
  }
});

console.log(`\nAll ${passed} checks passed against ${BASE}`);
