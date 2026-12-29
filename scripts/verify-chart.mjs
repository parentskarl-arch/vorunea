/**
 * Deterministic verification of the birth-chart API and global city search.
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
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.21" },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

async function getCities(q, locale = "en", limit = 12) {
  const params = new URLSearchParams({ q, locale, limit: String(limit) });
  const res = await fetch(`${BASE}/api/cities?${params}`);
  return { status: res.status, data: await res.json() };
}

function signOf(lon) {
  return SIGNS[Math.floor(lon / 30) % 12];
}

function localTodayIn(timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const v = {};
  for (const p of parts) if (p.type !== "literal") v[p.type] = p.value;
  return `${v.year}-${v.month}-${v.day}`;
}

function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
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
    assert.equal(typeof planet.retrograde, "boolean");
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

// 8. Equal House cusps: 12 cusps, 30° apart, house 1 equals the Ascendant.
check("Equal House: 12 cusps spaced 30° and cusp 1 matches the Ascendant", () => {
  const { houses, ascendantLongitude, houseSystem } = ny.data.chart;
  assert.equal(houseSystem, "equal");
  assert.equal(houses.length, 12);
  assert.ok(Math.abs(houses[0].longitude - ascendantLongitude) < 0.0001);
  for (let i = 1; i < houses.length; i += 1) {
    const step = (houses[i].longitude - houses[i - 1].longitude + 360) % 360;
    assert.ok(Math.abs(step - 30) < 0.001, `house ${i + 1} step ${step}`);
  }
  for (const cusp of houses) {
    assert.equal(cusp.sign, signOf(cusp.longitude));
  }
});

// 9. Aspects are symmetric, within orb, and every angle is a major aspect.
const MAJOR_ANGLES = [0, 60, 90, 120, 180];
const MAX_ORB = { 0: 8, 60: 6, 90: 7, 120: 7, 180: 8 };
check("Aspects: all pairs valid, within fixed orbs, sorted by orb", () => {
  const { aspects, planets } = ny.data.chart;
  const byId = Object.fromEntries(planets.map((p) => [p.id, p]));
  assert.ok(aspects.length > 0);
  for (const aspect of aspects) {
    assert.ok(byId[aspect.a] && byId[aspect.b] && aspect.a !== aspect.b);
    assert.ok(MAJOR_ANGLES.includes(aspect.angle));
    const diff = Math.abs(byId[aspect.a].longitude - byId[aspect.b].longitude);
    const sep = Math.min(diff, 360 - diff);
    assert.ok(Math.abs(sep - aspect.angle) <= MAX_ORB[aspect.angle], `orb for ${aspect.a}-${aspect.b}`);
    assert.ok(Math.abs(Math.abs(sep - aspect.angle) - aspect.orb) < 0.02);
  }
  for (let i = 1; i < aspects.length; i += 1) {
    assert.ok(aspects[i].orb >= aspects[i - 1].orb);
  }
});

// 10. Unknown birth time omits houses but keeps planetary aspects.
check("Unknown birth time: no houses, planetary aspects still computed", () => {
  assert.deepEqual(unknown.data.chart.houses, []);
  assert.ok(unknown.data.chart.aspects.length > 0);
});

// 11. Guiyang (user-reported missing city) is now supported end-to-end.
const guiyang = await post({
  birthDate: "1998-08-12", birthTime: "06:30", cityId: "guiyang", locale: "zh",
});
check("Guiyang computes with Asia/Shanghai timezone, coordinates and 12 houses", () => {
  assert.equal(guiyang.status, 200);
  assert.equal(guiyang.data.chart.placeLabel, "贵阳");
  assert.equal(guiyang.data.chart.timezone, "Asia/Shanghai");
  assert.ok(Math.abs(guiyang.data.chart.lat - 26.5833) < 0.01);
  assert.ok(Math.abs(guiyang.data.chart.lon - 106.7167) < 0.01);
  assert.equal(guiyang.data.chart.houses.length, 12);
  assert.ok(guiyang.data.reading.summary.includes("太阳"));
});

// 12. Future birth date is rejected against the birthplace's local today.
const tokyoToday = localTodayIn("Asia/Tokyo");
const futureTokyo = await post({
  birthDate: addDays(tokyoToday, 1), birthTime: "12:00", cityId: "tokyo", locale: "en",
});
const todayTokyo = await post({
  birthDate: tokyoToday, birthTime: "00:05", cityId: "tokyo", locale: "en",
});
check("Future date rejected using birthplace local date; today allowed", () => {
  assert.equal(futureTokyo.status, 400);
  assert.equal(futureTokyo.data.code, "FUTURE_BIRTH_DATE");
  assert.equal(futureTokyo.data.maxDate, tokyoToday);
  assert.equal(todayTokyo.status, 200);
});

// 13. Coordinate input: strict mutual exclusion, finite checks, place label rules.
const coordOnlyLat = await post({
  birthDate: "1990-05-05", birthTime: "10:00", lat: 31.2,
});
const mixedCityAndCoords = await post({
  birthDate: "1990-05-05", birthTime: "10:00", cityId: "london", lat: 51.5, lon: -0.12,
});
const blankPlace = await post({
  birthDate: "1990-05-05", birthTime: "10:00", lat: 51.5, lon: -0.12, placeLabel: "   ",
});
const labelWithoutCoords = await post({
  birthDate: "1990-05-05", birthTime: "10:00", placeLabel: "Somewhere",
});
const invalidCoord = await post({
  birthDate: "1990-05-05", birthTime: "10:00", lat: "51.5", lon: -0.12,
});
const manualNamed = await post({
  birthDate: "1990-05-05", birthTime: "10:00", lat: 26.647, lon: 106.6302,
  placeLabel: "  Guiyang Suburb  ", locale: "zh",
});
const manualUnnamed = await post({
  birthDate: "1990-05-05", birthTime: "10:00", lat: 26.647, lon: 106.6302,
});
check("Manual coordinates: mutual exclusion, blank label, bad types rejected; valid modes work", () => {
  for (const r of [coordOnlyLat, mixedCityAndCoords, blankPlace, labelWithoutCoords, invalidCoord]) {
    assert.equal(r.status, 400);
  }
  assert.equal(manualNamed.status, 200);
  assert.equal(manualNamed.data.chart.placeLabel, "Guiyang Suburb");
  assert.equal(manualNamed.data.chart.timezone, "Asia/Shanghai");
  assert.equal(manualUnnamed.status, 200);
  assert.ok(manualUnnamed.data.chart.placeLabel.includes("26.647"));
});

// 14. Retrograde regression sample supplied by the user (Mercury 2026-11-10/11).
const mercury10 = await post({
  birthDate: "2026-11-10", birthTime: "00:00", cityId: "london", locale: "en",
});
const mercury11 = await post({
  birthDate: "2026-11-11", birthTime: "00:00", cityId: "london", locale: "en",
});
check("Mercury retrograde regression: 216.3231° → 215.7134° (−0.6097°/day)", () => {
  const a = mercury10.data.chart.planets.find((p) => p.id === "Mercury");
  const b = mercury11.data.chart.planets.find((p) => p.id === "Mercury");
  assert.ok(Math.abs(a.longitude - 216.3231) < 0.001, `got ${a.longitude}`);
  assert.ok(Math.abs(b.longitude - 215.7134) < 0.001, `got ${b.longitude}`);
  assert.ok(Math.abs((b.longitude - a.longitude) - (-0.6097)) < 0.001);
  assert.equal(a.retrograde, true);
  assert.equal(b.retrograde, true);
  assert.equal(mercury10.data.chart.planets[0].retrograde, false); // Sun
  assert.equal(mercury10.data.chart.planets[1].retrograde, false); // Moon
});

// 15. DST spring-forward gap: nonexistent local time is rejected explicitly.
const missingHour = await post({
  birthDate: "2026-03-08", birthTime: "02:30", cityId: "new-york", locale: "en",
});
check("DST gap: New York 2026-03-08 02:30 returns NONEXISTENT_LOCAL_TIME", () => {
  assert.equal(missingHour.status, 400);
  assert.equal(missingHour.data.code, "NONEXISTENT_LOCAL_TIME");
});

// 16. DST fall-back overlap: user chooses the first or second occurrence.
const repeated = await post({
  birthDate: "2026-11-01", birthTime: "01:30", cityId: "new-york", locale: "en",
});
const firstOccurrence = await post({
  birthDate: "2026-11-01", birthTime: "01:30", cityId: "new-york", dstChoice: "first",
});
const secondOccurrence = await post({
  birthDate: "2026-11-01", birthTime: "01:30", cityId: "new-york", dstChoice: "second",
});
check("DST overlap: requires explicit choice; first=05:30Z, second=06:30Z", () => {
  assert.equal(repeated.status, 400);
  assert.equal(repeated.data.code, "AMBIGUOUS_LOCAL_TIME");
  assert.equal(repeated.data.options.length, 2);
  assert.equal(firstOccurrence.status, 200);
  assert.equal(secondOccurrence.status, 200);
  assert.equal(firstOccurrence.data.chart.utcIso.slice(11, 16), "05:30");
  assert.equal(secondOccurrence.data.chart.utcIso.slice(11, 16), "06:30");
  assert.equal(firstOccurrence.data.chart.dstChoice, "first");
  assert.equal(secondOccurrence.data.chart.dstChoice, "second");
  assert.notEqual(
    firstOccurrence.data.chart.ascendantLongitude,
    secondOccurrence.data.chart.ascendantLongitude
  );
});

// 17. Unknown time: every aspect and the reading explicitly flag estimation.
check("Unknown birth time marks all aspects and reading as estimated", () => {
  assert.equal(unknown.data.chart.aspectsEstimated, true);
  assert.ok(unknown.data.chart.aspects.length > 0);
  assert.ok(unknown.data.chart.aspects.every((a) => a.estimated === true));
  assert.ok(unknown.data.reading.summary.includes("估算"));
  assert.ok(unknown.data.reading.personality.includes("按出生地当地中午 12:00 估算"));
  assert.ok(unknown.data.reading.disclaimer.includes("估算"));
  assert.equal(ny.data.chart.aspectsEstimated, false);
  assert.ok(ny.data.chart.aspects.every((a) => a.estimated === false));
});

// 18. Global offline city search (GeoNames) and geonameid lookup.
const searchGuiyang = await getCities("贵阳", "zh");
const searchTokyo = await getCities("Tokyo", "zh");
const searchSpringfield = await getCities("Springfield", "en", 10);
const geonameCity = await post({
  birthDate: "1995-06-15", birthTime: "08:20", cityId: "5128581", locale: "en",
});
check("GeoNames global search: Chinese/English names, homonyms, geonameid lookup", () => {
  assert.equal(searchGuiyang.status, 200);
  assert.ok(searchGuiyang.data.cities.some((c) => c.zh === "贵阳" && c.timezone === "Asia/Shanghai"));
  assert.ok(searchTokyo.data.cities.some((c) => c.zh === "东京" && c.country === "JP"));
  assert.ok(searchSpringfield.data.cities.length >= 2);
  const regions = new Set(searchSpringfield.data.cities.map((c) => `${c.country}:${c.admin1}`));
  assert.ok(regions.size >= 2, "homonyms should be distinguishable by country/admin1");
  assert.equal(geonameCity.status, 200);
  assert.equal(geonameCity.data.chart.timezone, "America/New_York");
  assert.equal(geonameCity.data.chart.placeLabel, "New York City");
});

// 20. Sun sign-change day is flagged as estimated only when birth time is unknown.
const sunCuspUnknown = await post({
  birthDate: "1990-03-21", birthTime: null, cityId: "guiyang", locale: "zh",
});
const sunCuspKnown = await post({
  birthDate: "1990-03-21", birthTime: "08:00", cityId: "guiyang", locale: "zh",
});
const nonCuspUnknown = await post({
  birthDate: "1990-03-10", birthTime: null, cityId: "guiyang", locale: "zh",
});
const sunCuspEn = await post({
  birthDate: "1990-03-21", birthTime: null, cityId: "guiyang", locale: "en",
});
check("Sun sign-change day flagged as estimated when birth time is unknown", () => {
  assert.equal(sunCuspUnknown.status, 200);
  assert.equal(sunCuspUnknown.data.chart.sunSignEstimated, true);
  assert.ok(sunCuspUnknown.data.reading.summary.includes("当天可能换座"));
  assert.ok(sunCuspUnknown.data.reading.personality.includes("当天可能换座"));
  assert.ok(sunCuspUnknown.data.reading.disclaimer.includes("太阳星座"));
  assert.ok(sunCuspEn.data.reading.summary.includes("Sun changes sign on this date"));
  assert.equal(sunCuspKnown.data.chart.sunSignEstimated, false);
  assert.ok(!sunCuspKnown.data.reading.summary.includes("当天可能换座"));
  assert.equal(nonCuspUnknown.data.chart.sunSignEstimated, false);
  assert.ok(!nonCuspUnknown.data.reading.summary.includes("当天可能换座"));
});

// 21. Element balance is a count out of 10; ties are reported explicitly.
const elementTie = await post({
  birthDate: "1995-06-01", birthTime: "10:30", cityId: "guiyang", locale: "zh",
});
const elementTieEn = await post({
  birthDate: "1995-06-01", birthTime: "10:30", cityId: "guiyang", locale: "en",
});
check("Element count ties report all dominant elements and explicit count wording", () => {
  assert.equal(elementTie.status, 200);
  assert.deepEqual(elementTie.data.reading.dominantElements, ["earth", "air", "water"]);
  assert.equal(elementTie.data.reading.elementBalance.fire, 1);
  assert.equal(
    Object.values(elementTie.data.reading.elementBalance).reduce((a, b) => a + b, 0),
    10
  );
  assert.ok(elementTie.data.reading.career.includes("并列最多（各 3/10 颗行星）"));
  assert.ok(!elementTie.data.reading.career.includes("占比最高"));
  assert.ok(elementTieEn.data.reading.career.includes("tie for the most planets (3/10 each)"));
  assert.ok(!elementTieEn.data.reading.career.includes("strongest element"));
});

console.log(`\nAll ${passed} checks passed against ${BASE}/api/birth-chart`);
