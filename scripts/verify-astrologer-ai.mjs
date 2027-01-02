/**
 * Verification of LLM-backed AI Astrologer (reading + Q&A) with async cache.
 * Run against a server with ASTRA_AI_API_KEY configured:
 *   node scripts/verify-astrologer-ai.mjs
 */
import assert from "node:assert/strict";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const DEGREE_TOKEN = /\d{1,3}(?:\.\d+)?°(?:\d{2}′)?/g;
const FORBIDDEN_CERTAINTY = /保证|一定会|注定|必然|guaranteed|will definitely|certain to|must happen/i;
let passed = 0;

async function check(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

async function post(body, ip = "198.51.100.141") {
  const started = Date.now();
  const res = await fetch(`${BASE}/api/ai-astrologer`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data, elapsedMs: Date.now() - started };
}

function assertFactBound(text, facts) {
  const factJoin = facts.join(" ");
  const factDegrees = new Set(factJoin.match(DEGREE_TOKEN) ?? []);
  const usedDegrees = text.match(DEGREE_TOKEN) ?? [];
  assert.ok(
    usedDegrees.every((d) => factDegrees.has(d)),
    `invented degree token in AI prose: ${usedDegrees.filter((d) => !factDegrees.has(d)).join(", ")}`
  );
  assert.ok(!/\d+\.\d+°/.test(text), "decimal degree token must not appear in AI prose");
  assert.ok(!FORBIDDEN_CERTAINTY.test(text), "deterministic promise in AI prose");
  assert.ok(
    !facts.some((f) => f.includes("not calculated")) ||
      !/第\s*\d+\s*宫|上升|中天|Ascendant|Midheaven/i.test(text),
    "unknown birth time must not assert houses or angles"
  );
}

const payload = { birthDate: "1990-04-17", birthTime: "09:25", cityId: "5128581", locale: "zh" };
const first = await post(payload);

await check("POST returns an instant reading plus a valid shared reading key", () => {
  assert.equal(first.status, 200);
  assert.equal(first.data.kind, "reading");
  assert.equal(first.data.reading.sections.length, 5);
  assert.match(first.data.readingKey, /^zh:[0-9a-z]{1,12}$/);
  assert.ok(first.data.asyncStatus === "pending" || first.data.asyncStatus === "ready");
  assert.ok(first.elapsedMs < 10000, `POST too slow: ${first.elapsedMs}ms`);
  assert.ok(first.data.facts.every((f) => !/\d+\.\d+°/.test(f)), "fact sheet exposes decimal degrees");
  if (first.data.asyncStatus === "pending") {
    assert.equal(first.data.reading.mode, "rule");
  } else {
    assert.equal(first.data.mode, "ai");
    assert.equal(first.data.reading.mode, "ai");
  }
});

if (first.data.asyncStatus === "pending") {
  await check("background AI reading completes on the shared birth-chart poll endpoint", async () => {
    let ready = null;
    for (let i = 0; i < 24; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const res = await fetch(
        `${BASE}/api/birth-chart/reading?key=${encodeURIComponent(first.data.readingKey)}`,
        { cache: "no-store" }
      );
      assert.equal(res.status, 200);
      const body = await res.json();
      if (body.status === "ready") {
        ready = body.deep;
        break;
      }
    }
    assert.ok(ready, "AI reading never became ready within 48s");
    assert.equal(ready.mode, "ai");
    assert.equal(ready.sections.length, 5);
    for (const section of ready.sections) assertFactBound(section.body, first.data.facts);
  });
} else {
  await check("cached AI reading sections stay within computed facts", () => {
    for (const section of first.data.reading.sections) assertFactBound(section.body, first.data.facts);
  });
}

await check("cached AI reading is returned synchronously by /api/ai-astrologer", async () => {
  const again = await post(payload, "198.51.100.142");
  assert.equal(again.status, 200);
  assert.equal(again.data.mode, "ai");
  assert.equal(again.data.asyncStatus, "ready");
  assert.equal(again.data.reading.mode, "ai");
  assert.equal(again.data.readingKey, first.data.readingKey);
});

const question = "我为什么一休息下来就会有负罪感？";
const qFirst = await post({ ...payload, question }, "198.51.100.143");

await check("question POST returns an instant answer and a valid answer key", () => {
  assert.equal(qFirst.status, 200);
  assert.equal(qFirst.data.kind, "answer");
  assert.equal(qFirst.data.outOfScope, false);
  assert.match(qFirst.data.answerKey, /^zh:a[0-9a-z]{1,10}$/);
  assert.ok(qFirst.data.asyncStatus === "pending" || qFirst.data.asyncStatus === "ready");
  assert.ok(qFirst.elapsedMs < 10000, `question POST too slow: ${qFirst.elapsedMs}ms`);
  if (qFirst.data.asyncStatus === "pending") assert.equal(qFirst.data.mode, "rule");
  else assert.equal(qFirst.data.mode, "ai");
});

await check("answer status endpoint rejects malformed keys", async () => {
  for (const key of ["", "zh:../../etc/passwd", "fr:1abc", "zh:1a2b3c4d5e6f7g8h9i"]) {
    const res = await fetch(`${BASE}/api/ai-astrologer/answer?key=${encodeURIComponent(key)}`);
    assert.equal(res.status, 400, `expected 400 for ${key}`);
  }
});

if (qFirst.data.asyncStatus === "pending") {
  await check("background AI answer completes and passes fact guards", async () => {
    let answer = null;
    for (let i = 0; i < 24; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const res = await fetch(
        `${BASE}/api/ai-astrologer/answer?key=${encodeURIComponent(qFirst.data.answerKey)}`,
        { cache: "no-store" }
      );
      assert.equal(res.status, 200);
      const body = await res.json();
      if (body.status === "ready") {
        answer = body.answer;
        break;
      }
    }
    assert.ok(answer, "AI answer never became ready within 48s");
    assert.ok(answer.length >= 60 && answer.length <= 1600);
    assertFactBound(answer, qFirst.data.facts);
  });
} else {
  await check("cached AI answer stays within computed facts", () => {
    assert.ok(qFirst.data.answer.length >= 60 && qFirst.data.answer.length <= 1600);
    assertFactBound(qFirst.data.answer, qFirst.data.facts);
  });
}

await check("cached AI answer is returned synchronously on the next identical question", async () => {
  const again = await post({ ...payload, question }, "198.51.100.144");
  assert.equal(again.status, 200);
  assert.equal(again.data.mode, "ai");
  assert.equal(again.data.asyncStatus, "ready");
  assert.equal(again.data.answerKey, qFirst.data.answerKey);
  assert.ok(again.data.answer.length >= 60);
  assertFactBound(again.data.answer, again.data.facts);
});

await check("out-of-scope questions stay in explicit rule mode without async polling", async () => {
  const res = await post({ ...payload, question: "我什么时候结婚，会中彩票吗？" }, "198.51.100.145");
  assert.equal(res.status, 200);
  assert.equal(res.data.outOfScope, true);
  assert.equal(res.data.mode, "rule");
  assert.equal(res.data.asyncStatus, "ready");
});

console.log(`\nAll ${passed} checks passed against ${BASE}`);
