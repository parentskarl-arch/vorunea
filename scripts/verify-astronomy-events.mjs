/**
 * Independent regression tests for exact Sun ingress and Moon phase boundaries.
 * Uses a 6-hour scan plus bisection over astronomy-engine as an oracle, rather
 * than calling SearchSunLongitude / SearchMoonPhase used by the implementation.
 *
 * Run: node scripts/verify-astronomy-events.mjs
 */
import { register } from "node:module";
register(new URL("./ts-alias-loader.mjs", import.meta.url).href, import.meta.url);
import assert from "node:assert/strict";
import * as Astronomy from "astronomy-engine";
// Dynamic import: the alias hooks above must be registered before the module
// graph of period-reading.ts (which uses "@/..." imports) is resolved.
const { moonPhaseDate, sunIngressOfMonth, ZODIAC_ORDER } = await import(
  "../src/features/horoscope/period-reading.ts"
);

const DAY = 86400000;
const STEP = 6 * 3600 * 1000;
let passed = 0;

function check(name, fn) {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

function wrap180(d) {
  let x = d;
  while (x <= -180) x += 360;
  while (x > 180) x -= 360;
  return x;
}

/** Independent upward-crossing search over a monotonically increasing angle. */
function findCrossing(angleAtMs, target, startMs, endMs) {
  const offset = (ms) => wrap180(angleAtMs(ms) - target);
  let prevT = startMs;
  let prev = offset(prevT);
  for (let t = startMs + STEP; t <= endMs; t += STEP) {
    const cur = offset(t);
    if (prev <= 0 && cur > 0) {
      let lo = prevT;
      let hi = t;
      for (let i = 0; i < 42; i += 1) {
        const mid = (lo + hi) / 2;
        if (offset(mid) <= 0) lo = mid;
        else hi = mid;
      }
      return new Date(Math.round((lo + hi) / 2));
    }
    prevT = t;
    prev = cur;
  }
  return null;
}

function oracleSunIngress(year, month) {
  const start = Date.UTC(year, month - 1, 1, 0, 0, 0);
  const end = Date.UTC(year, month, 1, 0, 0, 0);
  const lon = (ms) => Astronomy.SunPosition(new Date(ms)).elon;
  const first = lon(start);
  const nextBoundary = (Math.floor(first / 30) + 1) * 30;
  const hit = findCrossing(lon, nextBoundary % 360, start, end);
  if (!hit) return null;
  return {
    date: hit.toISOString().slice(0, 10),
    sign: ZODIAC_ORDER[(nextBoundary / 30) % 12],
    time: hit,
  };
}

function oracleMoonPhase(targetLon, year, month) {
  const start = Date.UTC(year, month - 1, 1, 0, 0, 0);
  const end = Date.UTC(year, month, 1, 0, 0, 0);
  const angle = (ms) => Astronomy.MoonPhase(new Date(ms));
  const hit = findCrossing(angle, targetLon, start - 2 * DAY, end);
  if (!hit || hit.getTime() < start || hit.getTime() >= end) return null;
  return { date: hit.toISOString().slice(0, 10), time: hit };
}

let months = 0;
let ingressMismatch = 0;
let newMoonMismatch = 0;
let fullMoonMismatch = 0;
let middaySamplingWrong = 0;
let boundaryNewMoon = 0;
let boundaryFullMoon = 0;
let nullNewMoonMonths = 0;
let nullFullMoonMonths = 0;
const examples = [];

for (let year = 2000; year <= 2035; year += 1) {
  for (let month = 1; month <= 12; month += 1) {
    months += 1;
    const start = Date.UTC(year, month - 1, 1, 0, 0, 0);
    const end = Date.UTC(year, month, 1, 0, 0, 0);
    const ym = `${year}-${String(month).padStart(2, "0")}`;

    try {
    const expectedIngress = oracleSunIngress(year, month);
    const actualIngress = sunIngressOfMonth(year, month);
    if (
      (expectedIngress?.date ?? null) !== (actualIngress?.date ?? null) ||
      (expectedIngress?.sign ?? null) !== (actualIngress?.sign ?? null)
    ) {
      ingressMismatch += 1;
      examples.push(`sunIngress ${ym}: expected ${expectedIngress?.date}/${expectedIngress?.sign}, got ${actualIngress?.date}/${actualIngress?.sign}`);
    }
    // Legacy 12:00 UTC sampling would have reported the first day whose noon sign differs.
    const noonSign = (ms) => ZODIAC_ORDER[Math.floor(Astronomy.SunPosition(new Date(ms)).elon / 30) % 12];
    const firstSign = noonSign(start + 12 * 3600 * 1000);
    let legacyDate = null;
    for (let ms = start + 12 * 3600 * 1000; ms < end; ms += DAY) {
      if (noonSign(ms) !== firstSign) {
        legacyDate = new Date(ms).toISOString().slice(0, 10);
        break;
      }
    }
    if (expectedIngress && legacyDate !== expectedIngress.date) {
      middaySamplingWrong += 1;
      if (examples.length < 6) {
        examples.push(`midday-vs-exact ${ym}: sampling=${legacyDate}, exact=${expectedIngress.date} (${expectedIngress.time.toISOString()})`);
      }
    }

    const expectedNew = oracleMoonPhase(0, year, month);
    const actualNew = moonPhaseDate(0, year, month);
    if ((expectedNew?.date ?? null) !== actualNew) {
      newMoonMismatch += 1;
      examples.push(`newMoon ${ym}: expected ${expectedNew?.date}, got ${actualNew}`);
    }
    if (expectedNew) {
      const deltaHours = Math.abs(expectedNew.time.getTime() - start) / 3600000;
      if (deltaHours <= 12) boundaryNewMoon += 1;
    } else {
      nullNewMoonMonths += 1;
    }

    const expectedFull = oracleMoonPhase(180, year, month);
    const actualFull = moonPhaseDate(180, year, month);
    if ((expectedFull?.date ?? null) !== actualFull) {
      fullMoonMismatch += 1;
      examples.push(`fullMoon ${ym}: expected ${expectedFull?.date}, got ${actualFull}`);
    }
    if (expectedFull) {
      const deltaHours = Math.abs(expectedFull.time.getTime() - start) / 3600000;
      if (deltaHours <= 12) boundaryFullMoon += 1;
    } else {
      nullFullMoonMonths += 1;
    }
    } catch (err) {
      console.error(`FAILED at ${ym}:`, err);
      throw err;
    }
  }
}

check(`Sun ingress exact search matches independent oracle across ${months} months`, () => {
  assert.equal(ingressMismatch, 0, examples.join("\n"));
  assert.ok(middaySamplingWrong > 0, "expected at least one month where 12:00 UTC sampling is wrong");
});

check(`New Moon boundary search matches independent oracle across ${months} months`, () => {
  assert.equal(newMoonMismatch, 0, examples.join("\n"));
  assert.ok(boundaryNewMoon > 0, "expected at least one month-start New Moon boundary case");
});

check(`Full Moon boundary search matches independent oracle across ${months} months`, () => {
  assert.equal(fullMoonMismatch, 0, examples.join("\n"));
  assert.ok(boundaryFullMoon > 0, "expected at least one month-start Full Moon boundary case");
});

check("Absent monthly phases return null instead of a fabricated first-of-month date", () => {
  assert.ok(nullNewMoonMonths > 0 || nullFullMoonMonths > 0, "expected at least one month without a phase");
  // Every null case must be confirmed by the oracle above (mismatch counters are zero).
  assert.equal(newMoonMismatch + fullMoonMismatch, 0);
});

console.log(
  `Stats: months=${months}, middaySamplingWrong=${middaySamplingWrong}, boundaryNew=${boundaryNewMoon}, boundaryFull=${boundaryFullMoon}, nullNew=${nullNewMoonMonths}, nullFull=${nullFullMoonMonths}`
);
if (examples.length) console.log("Examples:\n" + examples.join("\n"));
console.log(`Astronomy event regression: ${passed}/${passed} checks passed`);
