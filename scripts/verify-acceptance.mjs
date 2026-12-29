/**
 * Five-goal acceptance checks for DST choice, DST gap, API wiring,
 * share-card estimate preservation and birthplace timezone/local-date consistency.
 * Run against a live server: node scripts/verify-acceptance.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildShareCardSvg, SIGN_NAMES } from "../src/features/birth-chart/share-card.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const ROOT = new URL("..", import.meta.url);

async function request(body) {
  const res = await fetch(`${BASE}/api/birth-chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.23" },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

async function post(body) {
  const res = await request(body);
  assert.equal(res.status, 200, `API failed: ${JSON.stringify(res.data)}`);
  return res.data;
}

function localParts(iso, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const values = {};
  for (const part of parts) if (part.type !== "literal") values[part.type] = part.value;
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
    offsetMinutes: Math.round(
      (Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute) -
        Math.floor(Date.parse(iso) / 60000) * 60000) / 60000
    ),
  };
}

function localDateNow(timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const v = {};
  for (const part of parts) if (part.type !== "literal") v[part.type] = part.value;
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

// --- Goal 1: ambiguous DST wall time can be resolved to first or second ---
const nyAmbiguous = await request({
  birthDate: "2026-11-01", birthTime: "01:30", cityId: "new-york", locale: "zh",
});
const nyFirst = await post({
  birthDate: "2026-11-01", birthTime: "01:30", cityId: "new-york", locale: "zh", dstChoice: "first",
});
const nySecond = await post({
  birthDate: "2026-11-01", birthTime: "01:30", cityId: "new-york", locale: "zh", dstChoice: "second",
});
const londonAmbiguous = await request({
  birthDate: "2026-10-25", birthTime: "01:30", cityId: "london", locale: "zh",
});
const londonFirst = await post({
  birthDate: "2026-10-25", birthTime: "01:30", cityId: "london", locale: "zh", dstChoice: "first",
});
const londonSecond = await post({
  birthDate: "2026-10-25", birthTime: "01:30", cityId: "london", locale: "zh", dstChoice: "second",
});
const formSource = readFileSync(new URL("src/components/astrology/BirthChartForm.tsx", ROOT), "utf8");
const zhMessages = JSON.parse(readFileSync(new URL("messages/zh.json", ROOT), "utf8")).BirthChart;
const enMessages = JSON.parse(readFileSync(new URL("messages/en.json", ROOT), "utf8")).BirthChart;

check("1. Ambiguous wall time offers first/second in UI and API (New York + London)", () => {
  assert.equal(nyAmbiguous.status, 400);
  assert.equal(nyAmbiguous.data.code, "AMBIGUOUS_LOCAL_TIME");
  assert.deepEqual(nyAmbiguous.data.options.map((o) => o.choice), ["first", "second"]);
  assert.equal(nyAmbiguous.data.options[0].utc, "2026-11-01T05:30:00.000Z");
  assert.equal(nyAmbiguous.data.options[1].utc, "2026-11-01T06:30:00.000Z");
  assert.equal(londonAmbiguous.data.code, "AMBIGUOUS_LOCAL_TIME");
  assert.equal(londonAmbiguous.data.options.length, 2);
  assert.ok(formSource.includes('t("errorAmbiguousTime")'));
  assert.ok(formSource.includes('t(opt.choice === "first" ? "dstFirst" : "dstSecond"'));
  assert.ok(formSource.includes("submit(pendingPayload, opt.choice)"));
  assert.ok(zhMessages.dstFirst.includes("第一次") && zhMessages.dstSecond.includes("第二次"));
  assert.ok(enMessages.dstFirst.includes("First occurrence") && enMessages.dstSecond.includes("Second occurrence"));
});

check("1. First vs second occurrence produce distinct UTC, offsets and houses", () => {
  assert.equal(nyFirst.chart.utcIso, "2026-11-01T05:30:00.000Z");
  assert.equal(nySecond.chart.utcIso, "2026-11-01T06:30:00.000Z");
  assert.equal(localParts(nyFirst.chart.utcIso, nyFirst.chart.timezone).time, "01:30");
  assert.equal(localParts(nySecond.chart.utcIso, nySecond.chart.timezone).time, "01:30");
  assert.equal(nyFirst.chart.localTimeStatus, "ambiguous");
  assert.equal(nySecond.chart.localTimeStatus, "ambiguous");
  assert.equal(nyFirst.chart.dstChoice, "first");
  assert.equal(nySecond.chart.dstChoice, "second");
  assert.notEqual(nyFirst.chart.ascendantLongitude, nySecond.chart.ascendantLongitude);
  assert.equal(londonFirst.chart.utcIso, "2026-10-25T00:30:00.000Z");
  assert.equal(londonSecond.chart.utcIso, "2026-10-25T01:30:00.000Z");
  assert.equal(localParts(londonFirst.chart.utcIso, londonFirst.chart.timezone).time, "01:30");
  assert.equal(localParts(londonSecond.chart.utcIso, londonSecond.chart.timezone).time, "01:30");
});

// --- Goal 2: nonexistent DST wall time gets an explicit prompt ---
const nyGapZh = await request({
  birthDate: "2026-03-08", birthTime: "02:30", cityId: "new-york", locale: "zh",
});
const nyGapEn = await request({
  birthDate: "2026-03-08", birthTime: "02:30", cityId: "new-york", locale: "en",
});
const nyGapWithChoice = await request({
  birthDate: "2026-03-08", birthTime: "02:30", cityId: "new-york", locale: "zh", dstChoice: "first",
});
const sydneyGap = await request({
  birthDate: "2026-10-04", birthTime: "02:30", cityId: "sydney", locale: "zh",
});

check("2. Nonexistent local time is rejected explicitly in both locales, never auto-shifted", () => {
  for (const res of [nyGapZh, nyGapEn, nyGapWithChoice, sydneyGap]) {
    assert.equal(res.status, 400);
    assert.equal(res.data.code, "NONEXISTENT_LOCAL_TIME");
    assert.ok(res.data.timezone);
  }
  assert.ok(zhMessages.errorNonexistentTime.includes("不存在这个当地时间"));
  assert.ok(enMessages.errorNonexistentTime.includes("does not exist"));
  assert.ok(formSource.includes('code === "NONEXISTENT_LOCAL_TIME"'));
  assert.ok(formSource.includes('t("errorNonexistentTime")'));
});

// --- Goal 3: API forwards dstChoice to the calculation layer ---
const nyUnambiguousWithChoice = await post({
  birthDate: "1975-04-04", birthTime: "13:15", cityId: "guiyang", locale: "zh", dstChoice: "second",
});
const routeSource = readFileSync(new URL("src/app/api/birth-chart/route.ts", ROOT), "utf8");
const validationSource = readFileSync(new URL("src/features/birth-chart/validation.ts", ROOT), "utf8");

check("3. API forwards dstChoice to computeBirthChart and never guesses silently", () => {
  assert.ok(routeSource.includes("computeBirthChart(validated.input)"));
  assert.ok(validationSource.includes("dstChoice: data.dstChoice"));
  assert.ok(formSource.includes("JSON.stringify(dstChoice ? { ...payload, dstChoice } : payload)"));
  assert.equal(nyFirst.chart.dstChoice, "first");
  assert.equal(nySecond.chart.dstChoice, "second");
  assert.equal(nyUnambiguousWithChoice.chart.dstChoice, null);
  assert.equal(nyUnambiguousWithChoice.chart.localTimeStatus, "normal");
});

// --- Goal 4: share card preserves estimated status ---
const cuspUnknown = await post({
  birthDate: "1990-03-21", birthTime: null, cityId: "guiyang", locale: "zh",
});
const normalUnknown = await post({
  birthDate: "1995-08-12", birthTime: null, cityId: "new-york", locale: "zh",
});
const known = await post({
  birthDate: "1975-04-04", birthTime: "13:15", cityId: "guiyang", locale: "zh",
});
const cuspSvg = buildShareCardSvg({
  chart: cuspUnknown.chart, reading: cuspUnknown.reading, locale: "zh", siteOrigin: "http://127.0.0.1:3000",
});
const unknownSvg = buildShareCardSvg({
  chart: normalUnknown.chart, reading: normalUnknown.reading, locale: "zh", siteOrigin: "http://127.0.0.1:3000",
});
const knownSvg = buildShareCardSvg({
  chart: known.chart, reading: known.reading, locale: "zh", siteOrigin: "http://127.0.0.1:3000",
});
const shareButtonsSource = readFileSync(new URL("src/components/astrology/ShareChartButtons.tsx", ROOT), "utf8");

check("4. Share card and share text keep Sun/Moon/aspect estimates, exact card stays certain", () => {
  assert.equal(cuspUnknown.chart.sunSignEstimated, true);
  assert.equal(cuspUnknown.chart.timeUnknown, true);
  assert.ok(cuspSvg.includes(`${SIGN_NAMES.zh[cuspUnknown.chart.sunSign]} ≈`));
  assert.ok(cuspSvg.includes(`${SIGN_NAMES.zh[cuspUnknown.chart.moonSign]} ≈`));
  assert.ok(cuspSvg.includes("≈ 按当地中午 12:00 估算 · 虚线相位为估算"));
  assert.ok(cuspSvg.includes('stroke-dasharray="4 3"'));
  assert.ok(cuspSvg.includes("当天可能换座"));
  assert.ok(!cuspSvg.includes(">ASC<") && !cuspSvg.includes(">MC<"));
  assert.ok(unknownSvg.includes("≈ 按当地中午 12:00 估算 · 虚线相位为估算"));
  assert.ok(!knownSvg.includes("≈ 按当地中午 12:00 估算"));
  assert.ok(!knownSvg.includes('stroke-dasharray="4 3"'));
  assert.ok(shareButtonsSource.includes('chart.sunSignEstimated ? " ≈" : ""'));
  assert.ok(shareButtonsSource.includes('chart.timeUnknown ? " ≈" : ""'));
});

// --- Goal 5: timezone and local date consistency across birthplaces ---
const places = [
  { label: "贵阳", cityId: "guiyang", date: "1975-04-04", time: "13:15", zone: "Asia/Shanghai" },
  { label: "London", cityId: "london", date: "1995-07-15", time: "08:20", zone: "Europe/London" },
  { label: "New York", cityId: "new-york", date: "1988-01-20", time: "23:40", zone: "America/New_York" },
  { label: "Sydney", cityId: "sydney", date: "2000-02-29", time: "00:10", zone: "Australia/Sydney" },
  { label: "Tokyo", cityId: "tokyo", date: "1990-06-01", time: "12:00", zone: "Asia/Tokyo" },
  { label: "Kathmandu", cityId: "1283240", date: "1982-09-10", time: "06:45", zone: "Asia/Kathmandu" },
  { label: "Kolkata", cityId: "1275004", date: "1978-12-31", time: "23:55", zone: "Asia/Kolkata" },
  { label: "Pago Pago", cityId: "5881576", date: "1995-05-05", time: "09:05", zone: "Pacific/Pago_Pago" },
  { label: "Kiritimati (manual)", lat: 1.8716, lon: -157.4246, date: "1999-12-31", time: "23:30", zone: "Pacific/Kiritimati" },
];
const results = [];
for (const p of places) {
  const body = { birthDate: p.date, birthTime: p.time, locale: "zh" };
  if (p.cityId) body.cityId = p.cityId;
  else { body.lat = p.lat; body.lon = p.lon; }
  const data = await post(body);
  results.push({ p, chart: data.chart, local: localParts(data.chart.utcIso, data.chart.timezone) });
}

check("5. Every birthplace timezone matches IANA zone and UTC round-trips to local date & time", () => {
  for (const { p, chart, local } of results) {
    assert.equal(chart.timezone, p.zone, `${p.label}: timezone mismatch`);
    assert.equal(local.date, p.date, `${p.label}: local date mismatch (${local.date} vs ${p.date})`);
    assert.equal(local.time, p.time, `${p.label}: local time mismatch (${local.time} vs ${p.time})`);
    assert.equal(chart.birthDate, p.date);
    assert.equal(chart.birthTime, p.time);
  }
});

const futureChecks = [];
for (const p of places.filter((x) => ["贵阳", "Kathmandu", "Pago Pago", "Kiritimati (manual)"].includes(x.label))) {
  const today = localDateNow(p.zone);
  const tomorrow = addDays(today, 1);
  const body = { birthDate: tomorrow, birthTime: "12:00", locale: "zh" };
  if (p.cityId) body.cityId = p.cityId;
  else { body.lat = p.lat; body.lon = p.lon; }
  futureChecks.push({ label: p.label, today, res: await request(body) });
}

check("5. Future-date rejection uses birthplace local today across UTC+14 and UTC-11", () => {
  for (const { label, today, res } of futureChecks) {
    assert.equal(res.status, 400, `${label}: future date not rejected`);
    assert.equal(res.data.code, "FUTURE_BIRTH_DATE");
    assert.equal(res.data.maxDate, today, `${label}: maxDate differs from birthplace local today`);
  }
});

console.log(`\nAcceptance: ${passed}/${passed} checks passed.`);
