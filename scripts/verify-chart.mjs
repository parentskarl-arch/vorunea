/**
 * Deterministic verification of the birth-chart API.
 * Run against a live server: node scripts/verify-chart.mjs
 */
import assert from "node:assert/strict";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];

async function post(body) {
  const res = await fetch(`${BASE}/api/birth-chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

function signOf(lon) {
  return SIGNS[Math.floor(lon / 30) % 12];
}

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

// 1. Equinox boundary: 2026 vernal equinox is ~2026-03-20 14:46 UTC.
const beforeEquinox = await post({
  birthDate: "2026-03-20", birthTime: "14:00", cityId: "london", locale: "en",
});
const afterEquinox = await post({
  birthDate: "2026-03-21", birthTime: "00:30", cityId: "london", locale: "en",
});
assert.equal(beforeEquinox.status, 200);
assert.equal(afterEquinox.status, 200);
check("2026-03-20 14:00 UTC Sun is late Pisces (~359.97°)", () => {
  const sun = beforeEquinox.data.chart.planets[0];
  assert.equal(sun.sign, "pisces");
  assert.ok(sun.longitude > 359 && sun.longitude < 360.2, `got ${sun.longitude}`);
});
check("2026-03-21 00:30 UTC Sun has entered Aries", () => {
  const sun = afterEquinox.data.chart.planets[0];
  assert.equal(sun.sign, "aries");
  assert.ok(sun.longitude > 0 && sun.longitude < 1, `got ${sun.longitude}`);
});

// 2. Internal consistency of all placements.
const ny = await post({
  birthDate: "1995-06-15", birthTime: "08:20", cityId: "new-york", locale: "en",
});
assert.equal(ny.status, 200);
check("10 planets present and every sign matches its longitude", () => {
  assert.equal(ny.data.chart.planets.length, 10);
  for (const planet of ny.data.chart.planets) {
    assert.equal(planet.sign, signOf(planet.longitude));
    assert.ok(planet.degree >= 0 && planet.degree <= 29);
    assert.ok(planet.minute >= 0 && planet.minute <= 59);
  }
  assert.equal(ny.data.chart.sunSign, ny.data.chart.planets[0].sign);
  assert.equal(ny.data.chart.moonSign, ny.data.chart.planets[1].sign);
  assert.equal(ny.data.chart.risingSign, signOf(ny.data.chart.ascendantLongitude));
  assert.equal(ny.data.chart.midheavenSign, signOf(ny.data.chart.midheavenLongitude));
});

// 3. DST offset resolution via tz-lookup + Intl.
const summer = await post({
  birthDate: "2026-07-01", birthTime: "12:00", cityId: "new-york", locale: "en",
});
const winter = await post({
  birthDate: "2026-01-15", birthTime: "12:00", cityId: "new-york", locale: "en",
});
check("New York DST: 12:00 local = 16:00Z in July, 17:00Z in January", () => {
  assert.equal(summer.data.chart.timezone, "America/New_York");
  assert.equal(summer.data.chart.utcIso.slice(11, 16), "16:00");
  assert.equal(winter.data.chart.utcIso.slice(11, 16), "17:00");
});

// 4. Ascendant responds to birth time (6h apart at the same location).
const early = await post({
  birthDate: "1995-06-15", birthTime: "08:20", cityId: "new-york", locale: "en",
});
const late = await post({
  birthDate: "1995-06-15", birthTime: "14:20", cityId: "new-york", locale: "en",
});
check("Ascendant advances with birth time", () => {
  assert.notEqual(early.data.chart.ascendantLongitude, late.data.chart.ascendantLongitude);
  assert.ok(late.data.chart.ascendantLongitude > early.data.chart.ascendantLongitude);
});

// 5. Unknown birth time: no Ascendant/MC, positions still computed.
const unknown = await post({
  birthDate: "1998-11-03", birthTime: null, cityId: "beijing", locale: "zh",
});
check("Unknown birth time omits Ascendant/MC but keeps 10 planets and Chinese reading", () => {
  assert.equal(unknown.data.chart.timeUnknown, true);
  assert.equal(unknown.data.chart.risingSign, null);
  assert.equal(unknown.data.chart.midheavenSign, null);
  assert.equal(unknown.data.chart.planets.length, 10);
  assert.equal(unknown.data.chart.timezone, "Asia/Shanghai");
  assert.ok(unknown.data.reading.summary.includes("太阳"));
  assert.ok(unknown.data.reading.disclaimer.includes("娱乐"));
});

// 6. Southern hemisphere + custom coordinates.
const sydney = await post({
  birthDate: "2000-02-29", birthTime: "23:45", cityId: "sydney", locale: "en",
});
check("Southern hemisphere leap-day birth computes cleanly", () => {
  assert.equal(sydney.status, 200);
  assert.equal(sydney.data.chart.timezone, "Australia/Sydney");
  assert.ok(sydney.data.chart.ascendantLongitude >= 0 && sydney.data.chart.ascendantLongitude < 360);
});

// 7. Validation rejects malformed input.
const bad = await post({ birthDate: "2026-02-30", birthTime: "12:00", cityId: "london" });
const badCity = await post({ birthDate: "2026-02-01", birthTime: "12:00", cityId: "atlantis" });
check("Invalid date and unknown city return 400", () => {
  assert.equal(bad.status, 400);
  assert.equal(badCity.status, 400);
});

console.log(`\nAll ${passed} checks passed against ${BASE}/api/birth-chart`);
