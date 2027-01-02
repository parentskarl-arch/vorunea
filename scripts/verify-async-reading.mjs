/**
 * Verification of asynchronous AI whole-chart reading + cache.
 * Run against a live server: node scripts/verify-async-reading.mjs
 */
import assert from "node:assert/strict";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
let passed = 0;

async function check(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

async function post(body, ip = "198.51.100.91") {
  const started = Date.now();
  const res = await fetch(`${BASE}/api/birth-chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data, elapsedMs: Date.now() - started };
}

const payload = { birthDate: "1987-10-24", birthTime: "07:35", cityId: "5128581", locale: "zh" };
const first = await post(payload, "198.51.100.91");

await check("POST returns a complete whole-chart reading immediately with a valid reading key", () => {
  assert.equal(first.status, 200);
  assert.ok(first.data.deep, "missing deep reading");
  assert.equal(first.data.deep.sections.length, 5);
  assert.match(first.data.readingKey, /^zh:[0-9a-z]{1,12}$/);
  assert.ok(first.data.asyncStatus === "pending" || first.data.asyncStatus === "ready");
  assert.ok(first.elapsedMs < 10000, `POST too slow: ${first.elapsedMs}ms`);
});

await check("reading status endpoint rejects malformed keys", async () => {
  for (const key of ["", "zh:../../etc/passwd", "fr:1abc", "zh:1a2b3c4d5e6f7g8h9i"]) {
    const res = await fetch(`${BASE}/api/birth-chart/reading?key=${encodeURIComponent(key)}`, {
      headers: { "x-forwarded-for": "198.51.100.92" },
    });
    assert.equal(res.status, 400, `expected 400 for ${key}`);
  }
});

if (first.data.asyncStatus === "pending") {
  await check("background AI reading completes and becomes pollable", async () => {
    let ready = null;
    for (let i = 0; i < 24; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const res = await fetch(`${BASE}/api/birth-chart/reading?key=${encodeURIComponent(first.data.readingKey)}`, {
        headers: { "x-forwarded-for": "198.51.100.93" },
        cache: "no-store",
      });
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
    assert.equal(ready.strengths.length, 3);
    assert.equal(ready.blindSpots.length, 3);
    assert.ok(ready.growth.length > 10);
  });

  await check("cached AI reading is returned synchronously on the next identical chart", async () => {
    const again = await post(payload, "198.51.100.94");
    assert.equal(again.status, 200);
    assert.equal(again.data.mode, "ai");
    assert.equal(again.data.asyncStatus, "ready");
    assert.equal(again.data.readingKey, first.data.readingKey);
  });
}

console.log(`\nAll ${passed} checks passed against ${BASE}`);
