/**
 * Day 3 acceptance checks: twelve-sign content system + astronomy-backed daily horoscope.
 * Run against a live server: node scripts/verify-day3.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as Astronomy from "astronomy-engine";
import { ZODIAC_ORDER, signFromLongitude } from "../src/features/birth-chart/calculator.ts";
import { ZODIAC_PROFILES } from "../src/features/zodiac/data.ts";
import { getZodiacPageProfile } from "../src/features/zodiac/ai-profile.ts";
import { THEME_NOTES, DAILY_TIPS } from "../src/features/horoscope/copy.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
let passed = 0;

function check(name, fn) {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

const TEST_HEADERS = { "x-forwarded-for": "198.51.100.24" };

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers: TEST_HEADERS });
  return { status: res.status, text: await res.text() };
}

async function getJson(path) {
  const res = await fetch(`${BASE}${path}`, { headers: TEST_HEADERS });
  return { status: res.status, data: await res.json() };
}

function utcToday() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateStr, delta) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

// 1. Data completeness: 12 profiles and theme notes in both languages
check("12 profiles and 36 bilingual theme notes complete", () => {
  assert.equal(ZODIAC_ORDER.length, 12);
  for (const sign of ZODIAC_ORDER) {
    const p = ZODIAC_PROFILES[sign];
    assert.equal(p.id, sign);
    for (const field of ["dateRange", "symbol", "overview", "strengths", "challenges", "love", "career"]) {
      assert.ok(p[field].en.trim().length > 0 && p[field].zh.trim().length > 0, `${sign}.${field}`);
    }
    assert.equal(p.keywords.en.length, 3);
    assert.equal(p.keywords.zh.length, 3);
    for (const theme of ["flow", "steady", "reset"]) {
      assert.ok(THEME_NOTES[sign][theme].en.trim().length > 0);
      assert.ok(THEME_NOTES[sign][theme].zh.trim().length > 0);
    }
  }
  assert.equal(DAILY_TIPS.length, 12);
  for (const tip of DAILY_TIPS) assert.ok(tip.en && tip.zh);
});

// 2. Message key parity
function flatKeys(obj, prefix = "") {
  const keys = new Set();
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") {
      for (const child of flatKeys(v, path)) keys.add(child);
    } else keys.add(path);
  }
  return keys;
}
check("en/zh message key sets identical", () => {
  const en = flatKeys(JSON.parse(readFileSync(new URL("../messages/en.json", import.meta.url), "utf8")));
  const zh = flatKeys(JSON.parse(readFileSync(new URL("../messages/zh.json", import.meta.url), "utf8")));
  assert.deepEqual([...en].sort(), [...zh].sort());
});

// 3. API determinism, astronomical consistency and forecast invariants
const today = utcToday();
const first = await getJson("/api/horoscope");
const second = await getJson("/api/horoscope");
check("API returns today with 12 deterministic forecasts", () => {
  assert.equal(first.status, 200);
  assert.equal(first.data.sky.date, today);
  assert.equal(first.data.forecasts.length, 12);
  assert.deepEqual(first.data, second.data);
});

check("Moon sign, phase and illumination match independent astronomy-engine evaluation", () => {
  const time = Astronomy.MakeTime(new Date(`${today}T12:00:00Z`));
  const sunLon = Astronomy.SunPosition(time).elon;
  const moonLon = Astronomy.EclipticGeoMoon(time).lon;
  const illumination = Math.round(Astronomy.Illumination(Astronomy.Body.Moon, time).phase_fraction * 100);
  assert.equal(first.data.sky.sunSign, signFromLongitude(sunLon));
  assert.equal(first.data.sky.moonSign, signFromLongitude(moonLon));
  assert.equal(first.data.sky.illumination, illumination);
  assert.ok(first.data.sky.illumination >= 0 && first.data.sky.illumination <= 100);
  assert.equal(first.data.sky.referenceUtcIso, `${today}T12:00:00.000Z`);
  assert.equal(first.data.sky.planets.length, 7);
});

check("forecast focus, theme and lucky number obey fixed rules", () => {
  for (const f of first.data.forecasts) {
    assert.ok(ZODIAC_ORDER.includes(f.sign));
    assert.ok(f.focus >= 1 && f.focus <= 5);
    assert.equal(f.theme, f.focus >= 4 ? "flow" : f.focus <= 2 ? "reset" : "steady");
    assert.ok(Number.isInteger(f.luckyNumber) && f.luckyNumber > 0);
  }
});

// 4. Known full moon / new moon dates
for (const [date, expectedPhase, minIllum, maxIllum] of [
  ["2026-12-24", "full", 99, 100],
  ["2026-12-09", "new", 0, 1],
]) {
  const res = await getJson(`/api/horoscope?date=${date}`);
  check(`known ${expectedPhase} ${date} classified correctly`, () => {
    assert.equal(res.status, 200);
    assert.equal(res.data.sky.moonPhase, expectedPhase);
    assert.ok(res.data.sky.illumination >= minIllum && res.data.sky.illumination <= maxIllum);
  });
}

// 5. Date validation
const future = await getJson(`/api/horoscope?date=${addDays(today, 1)}`);
const old = await getJson(`/api/horoscope?date=${addDays(today, -31)}`);
const bad = await getJson("/api/horoscope?date=2026-02-30");
const edge = await getJson(`/api/horoscope?date=${addDays(today, -30)}`);
check("API date range boundaries enforced", () => {
  assert.equal(future.status, 400);
  assert.equal(future.data.error, "FUTURE_DATE");
  assert.equal(old.status, 400);
  assert.equal(old.data.error, "DATE_OUT_OF_RANGE");
  assert.equal(bad.status, 400);
  assert.equal(bad.data.error, "INVALID_DATE");
  assert.equal(edge.status, 200);
});
// 6. Zodiac pages in both languages
for (const locale of ["en", "zh"]) {
  const list = await get(`/${locale}/zodiac`);
  check(`/${locale}/zodiac lists all twelve signs with detail links`, () => {
    assert.equal(list.status, 200);
    for (const sign of ZODIAC_ORDER) {
      assert.ok(list.text.includes(`/zodiac/${sign}`), `${locale} missing link ${sign}`);
    }
  });
  for (const sign of ZODIAC_ORDER) {
    const detail = await get(`/${locale}/zodiac/${sign}`);
    assert.equal(detail.status, 200, `${locale}/zodiac/${sign}`);
    assert.ok(detail.text.includes(getZodiacPageProfile(sign).overview[locale].slice(0, 20)), `${locale} ${sign} overview`);
    const siblings = ZODIAC_ORDER.filter(
      (other) => other !== sign && detail.text.includes(`href="/${locale}/zodiac/${other}"`)
    ).length;
    assert.equal(siblings, 11, `${locale} ${sign} links to the other eleven signs`);
  }
  passed += 1;
  console.log(`✓ ${locale}/zodiac/[sign] × 12 detail pages render localized content`);
  const bad = await get(`/${locale}/zodiac/not-a-sign`);
  const badAgain = await get(`/${locale}/zodiac/not-a-sign`);
  // Next.js 16 PPR may stream a 200 shell on the first uncached notFound() hit,
  // then cache the 404; either way the rendered document is Next's 404 page.
  assert.ok(
    bad.status === 404 || bad.text.includes("NEXT_HTTP_ERROR_FALLBACK;404"),
    `${locale} invalid sign did not render 404`
  );
  assert.equal(badAgain.status, 404);
  passed += 1;
  console.log(`✓ ${locale}/zodiac/not-a-sign renders 404 (cached status 404)`);
}

{
  const llms = await get("/llms.txt");
  check("llms.txt is served and points at both locale home pages", () => {
    assert.equal(llms.status, 200);
    assert.ok(llms.text.includes("https://vorunea.com/en"), "llms.txt missing English home");
    assert.ok(llms.text.includes("https://vorunea.com/zh"), "llms.txt missing Chinese home");
  });
}

// 7. Horoscope pages and homepage link wiring
for (const locale of ["en", "zh"]) {
  const page = await get(`/${locale}/horoscope`);
  check(`/${locale}/horoscope renders sky, 12 sign cards and no placeholder`, () => {
    assert.equal(page.status, 200);
    assert.ok(!page.text.includes("Coming Soon") && !page.text.includes("即将上线"));
    for (const sign of ZODIAC_ORDER) assert.ok(page.text.includes(`id="${sign}"`), `${locale} missing ${sign}`);
    assert.ok(page.text.includes("12:00 UTC"));
    assert.ok(page.text.includes(today));
  });
  const dated = await get(`/${locale}/horoscope?date=2026-12-24`);
  assert.equal(dated.status, 200);
  assert.ok(dated.text.includes("2026-12-24"));
  passed += 1;
  console.log(`✓ ${locale}/horoscope?date=2026-12-24 renders selected date`);
}
const home = await get("/en");
assert.ok(home.text.includes("/en/zodiac/aries"));
passed += 1;
console.log("✓ homepage zodiac strip links to sign details");

console.log(`\nDay 3 verification: ${passed} checks passed.`);
