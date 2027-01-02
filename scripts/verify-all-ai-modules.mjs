/**
 * Verification of all AI-enhanced content modules:
 * daily/weekly/monthly horoscopes, Daily Draw, synastry, career, zodiac pages
 * and Journal. Run against a server with ASTRA_AI_API_KEY configured:
 *   ASTRA_BASE_URL=https://vorunea.com node scripts/verify-all-ai-modules.mjs
 */
import assert from "node:assert/strict";
import { ZODIAC_AI_COPY } from "../src/features/zodiac/ai-copy.generated.ts";
import { JOURNAL_AI_OVERRIDES } from "../src/features/journal/ai-entries.generated.ts";
import { hasForbiddenCertainty } from "../src/features/ai-reading/guard.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const FORBIDDEN = {
  test: (text) => hasForbiddenCertainty(text) || /is destined to/i.test(text),
};
let passed = 0;

async function check(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

async function getJson(url) {
  const res = await fetch(`${BASE}${url}`, { cache: "no-store", headers: { "x-forwarded-for": "198.51.100.171" } });
  const data = await res.json();
  return { status: res.status, data };
}

async function postJson(url, body) {
  const res = await fetch(`${BASE}${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.172" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function withRetry(fn, label, attempts = 2) {
  let last;
  for (let i = 0; i < attempts; i += 1) {
    last = await fn();
    if (last) return last;
  }
  assert.fail(`${label}: AI generation returned null after ${attempts} attempts`);
}

const today = new Date().toISOString().slice(0, 10);
const month = today.slice(0, 7);

// 1. Daily / weekly / monthly horoscopes
for (const [period, path, key, value] of [
  ["daily", "/api/horoscope", "date", today],
  ["weekly", "/api/horoscope/weekly", "week", today],
  ["monthly", "/api/horoscope/monthly", "month", month],
]) {
  await check(`${period} horoscope AI prose (zh + en)`, async () => {
    const baseline = await getJson(`${path}?${key}=${value}`);
    assert.equal(baseline.status, 200);
    const first = baseline.data.forecasts.find((f) => f.sign === "aries");
    for (const locale of ["zh", "en"]) {
      const ai = await withRetry(
        async () => {
          const r = await getJson(`${path}?${key}=${value}&sign=aries&locale=${locale}&ai=1`);
          assert.equal(r.status, 200);
          return r.data.ai;
        },
        `${period}/${locale}`
      );
      assert.ok(ai && typeof ai.event === "string" && typeof ai.action === "string");
      assert.ok(ai.event.length >= 40, `${period}/${locale} event too short`);
      assert.ok(!FORBIDDEN.test(ai.event + ai.action), `${period}/${locale} deterministic promise`);
      const ruleText = period === "daily" ? first.reading.event[locale] : first.event[locale];
      assert.notEqual(ai.event, ruleText, `${period}/${locale} copied rule baseline`);
      if (period === "monthly") {
        assert.equal(ai.segments?.length, 5);
        assert.ok(ai.segments.every((s) => typeof s === "string" && s.length >= 24));
      }
    }
  });
}

// 2. Daily Draw
await check("Daily Draw AI prose", async () => {
  const ai = await withRetry(
    async () => (await postJson("/api/daily-draw/ai", { date: today, drawIndex: 1, locale: "zh" })).data.ai,
    "daily-draw"
  );
  assert.ok(ai && ai.line.length >= 40 && ai.action.length >= 12 && ai.question.length >= 10);
  assert.ok(!FORBIDDEN.test(ai.line + ai.action + ai.question));
  const bad = await postJson("/api/daily-draw/ai", { date: "2099-01-01", drawIndex: 1, locale: "zh" });
  assert.equal(bad.status, 400);
});

// 3. Compatibility async generation + cache
const personA = { birthDate: "1990-04-17", birthTime: "09:25", cityId: "5128581", locale: "zh" };
const personB = { birthDate: "1992-06-18", birthTime: "14:20", cityId: "5128581", locale: "zh" };
await check("Compatibility async AI reading and cache", async () => {
  const first = await postJson("/api/compatibility", { personA, personB });
  assert.equal(first.status, 200);
  assert.match(first.data.readingKey, /^zh:c[0-9a-z]{1,12}$/);
  assert.ok(first.data.asyncStatus === "pending" || first.data.asyncStatus === "ready");
  let ai = null;
  if (first.data.asyncStatus === "pending") {
    for (let i = 0; i < 24; i += 1) {
      await new Promise((s) => setTimeout(s, 2000));
      const poll = await getJson(`/api/compatibility/reading?key=${encodeURIComponent(first.data.readingKey)}`);
      if (poll.data.status === "ready") {
        ai = poll.data.ai;
        break;
      }
    }
  } else {
    const poll = await getJson(`/api/compatibility/reading?key=${encodeURIComponent(first.data.readingKey)}`);
    ai = poll.data.ai;
  }
  assert.ok(ai && ai.strengths?.length === 3 && ai.watchOuts?.length === 3, "synastry AI not ready within 48s");
  assert.ok(!FORBIDDEN.test(ai.summary + ai.advice));
  const again = await postJson("/api/compatibility", { personA, personB });
  assert.equal(again.data.asyncStatus, "ready");
  assert.equal(again.data.reading.summary, ai.summary);
  const bad = await getJson("/api/compatibility/reading?key=zh%3Ainvalid");
  assert.equal(bad.status, 400);
});

// 4. Career AI
await check("Career AI prose", async () => {
  const ai = await withRetry(
    async () => (await postJson("/api/career/ai", { profile: personA })).data.ai,
    "career"
  );
  assert.ok(ai && ai.traits?.length === 3 && ai.pillarNotes?.length === 3 && ai.talent.length >= 3);
  assert.ok(!FORBIDDEN.test(ai.traits.join(" ") + ai.pillarNotes.join(" ")));
});

// 5. Static zodiac pages
await check("Zodiac pages serve LLM-written static copy", async () => {
  for (const sign of ["aries", "leo"]) {
    const ai = ZODIAC_AI_COPY[sign];
    assert.ok(ai?.zh?.overview && ai?.en?.overview, `missing generated copy for ${sign}`);
    for (const locale of ["zh", "en"]) {
      const res = await fetch(`${BASE}/${locale}/zodiac/${sign}`, { cache: "no-store" });
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes(ai[locale].overview.slice(0, 24)), `${locale}/zodiac/${sign} not serving AI copy`);
    }
  }
});

// 6. Journal static pages + future-date guard
await check("Journal serves AI copy and keeps future-date guard", async () => {
  const slug = "2027-01-01-what-kind-of-person-do-you-want-to-be-in-2027";
  for (const locale of ["zh", "en"]) {
    const ai = JOURNAL_AI_OVERRIDES[`${locale}|${slug}`];
    assert.ok(ai?.body && ai?.excerpt);
    const res = await fetch(`${BASE}/${locale}/journal/${slug}`, { cache: "no-store" });
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes(ai.excerpt.slice(0, 24)), `${locale}/journal/${slug} not serving AI copy`);
    assert.ok(!FORBIDDEN.test(ai.body));
  }
  const future = await fetch(`${BASE}/zh/journal/2027-02-22-twelve-houses-explained`, { cache: "no-store" });
  assert.equal(future.status, 404);
  const sitemap = await (await fetch(`${BASE}/sitemap.xml`, { cache: "no-store" })).text();
  assert.ok(!sitemap.includes("2027-02-22-twelve-houses-explained"));
});

console.log(`ALL ${passed} CHECKS PASSED`);
