/**
 * Deterministic verification of the 1080x1920 social share card.
 * Run against a live server: node scripts/verify-share-card.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { SIGN_NAMES, buildShareCardSvg, wrapShareText } from "../src/features/birth-chart/share-card.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";

async function post(body) {
  const res = await fetch(`${BASE}/api/birth-chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.22" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  assert.equal(res.status, 200, `API failed: ${text}`);
  return JSON.parse(text);
}

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

const zh = await post({
  birthDate: "1975-04-04", birthTime: "13:15", cityId: "guiyang", locale: "zh",
});
const en = await post({
  birthDate: "1975-04-04", birthTime: "13:15", cityId: "guiyang", locale: "en",
});
const unknown = await post({
  birthDate: "1995-08-12", birthTime: null, cityId: "new-york", locale: "zh",
});
const cusp = await post({
  birthDate: "1990-03-21", birthTime: null, cityId: "guiyang", locale: "zh",
});

const zhSvg = buildShareCardSvg({
  chart: zh.chart, reading: zh.reading, locale: "zh", siteOrigin: "http://127.0.0.1:3000",
});
const enSvg = buildShareCardSvg({
  chart: en.chart, reading: en.reading, locale: "en", siteOrigin: "https://astra.example.com",
});
const unknownSvg = buildShareCardSvg({
  chart: unknown.chart, reading: unknown.reading, locale: "zh", siteOrigin: "http://localhost:3000",
});
const cuspSvg = buildShareCardSvg({
  chart: cusp.chart, reading: cusp.reading, locale: "zh", siteOrigin: "http://127.0.0.1:3000",
});

check("SVG canvas is 1080x1920 (9:16 mobile social format)", () => {
  assert.match(zhSvg, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1080" height="1920" viewBox="0 0 1080 1920">/);
  assert.match(enSvg, /width="1080" height="1920"/);
});

check("Chinese card includes big three, reading and brand, no birth details", () => {
  assert.ok(zhSvg.includes("你的星象速览"));
  assert.ok(zhSvg.includes("太阳 · 月亮 · 上升 · 四元素"));
  assert.ok(zhSvg.includes("太阳") && zhSvg.includes("月亮") && zhSvg.includes("上升"));
  assert.ok(zhSvg.includes(zh.reading.summary.slice(0, 8)));
  assert.ok(zhSvg.includes("✦ Vorunea"));
  assert.ok(zhSvg.includes("仅供娱乐与自我探索"));
  assert.ok(!zhSvg.includes("127.0.0.1") && !zhSvg.includes("localhost"));
  for (const secret of ["贵阳", "1975-04-04", "13:15", "05:15", "Asia/Shanghai", "26.5833", "106.7167"]) {
    assert.ok(!zhSvg.includes(secret), `Chinese card leaked private data: ${secret}`);
  }
});

check("English card is fully English and shows public domain watermark", () => {
  assert.ok(enSvg.includes("Your Cosmic Snapshot"));
  assert.ok(enSvg.includes("Sun") && enSvg.includes("Moon") && enSvg.includes("Ascendant"));
  assert.ok(enSvg.includes("astra.example.com"));
  assert.ok(!/[\u4e00-\u9fff]/.test(enSvg), "English card must not contain Chinese characters");
  for (const secret of ["Guiyang", "1975-04-04", "13:15", "05:15", "Asia/Shanghai"]) {
    assert.ok(!enSvg.includes(secret), `English card leaked private data: ${secret}`);
  }
});

check("Wheel matches computed positions (10 planets, correct scale, ASC/MC)", () => {
  assert.ok(zhSvg.includes('scale(1.62)'));
  assert.equal((zhSvg.match(/r="13"|r="11"/g) ?? []).length, 10);
  assert.ok(zhSvg.includes("ASC") && zhSvg.includes("MC"));
  const sun = zh.chart.planets[0];
  assert.ok(zhSvg.includes(`${String(sun.degree).padStart(2, "0")}°${String(sun.minute).padStart(2, "0")}′`));
  // 72 five-degree ticks (60 minor + 12 major), 12 zodiac glyphs, 12 house divisions
  assert.equal((zhSvg.match(/stroke-width="0\.45"/g) ?? []).length, 60);
  assert.equal((zhSvg.match(/font-size="20" opacity="0\.95"/g) ?? []).length, 12);
  assert.equal((zhSvg.match(/stroke-width="0\.65"/g) ?? []).length, 12);
});

check("Unknown birth time card marks estimates and omits ASC/MC/houses", () => {
  assert.ok(unknownSvg.includes("≈ 按当地中午 12:00 估算 · 虚线相位为估算"));
  assert.ok(unknownSvg.includes('stroke-dasharray="4 3"'));
  assert.ok(unknownSvg.includes("未计算"));
  assert.ok(!unknownSvg.includes(">ASC<") && !unknownSvg.includes(">MC<"));
  assert.ok(!unknownSvg.includes("localhost"));
  for (const secret of ["1995-08-12", "New York", "America/New_York"]) {
    assert.ok(!unknownSvg.includes(secret), `Unknown-time card leaked private data: ${secret}`);
  }
});

check("Text wrapping respects line limits and CJK/Latin widths", () => {
  const longZh = wrapShareText("太阳与月亮的组合让你在表达自我与照顾他人之间寻找平衡，这种张力也会体现在亲密关系与事业选择里。", 12, 3);
  assert.ok(longZh.length <= 3);
  assert.ok(longZh[longZh.length - 1].endsWith("…"));
  for (const line of longZh.slice(0, -1)) {
    assert.ok([...line].reduce((s, c) => s + (c.codePointAt(0) >= 0x2e80 ? 1 : 0.55), 0) <= 12);
  }
  const longEn = wrapShareText("Your Sun and Moon combination balances self-expression with care for others, and that same tension shows up in love and work.", 30, 4);
  assert.ok(longEn.length <= 4);
  assert.ok(longEn.every((line) => !line.startsWith(" ") && !line.endsWith(" ")));
});

check("Generated SVGs are well-formed XML", () => {
  for (const [name, svg] of [["zh", zhSvg], ["en", enSvg], ["unknown", unknownSvg]]) {
    const path = `/tmp/astra-share-card-${name}.svg`;
    writeFileSync(path, svg, "utf8");
    execFileSync("python3", ["-c", "import sys,xml.etree.ElementTree as ET; ET.parse(sys.argv[1])", path]);
  }
});

check("Downloaded PNG filename carries no birth date, time or place", () => {
  const src = readFileSync(new URL("../src/features/birth-chart/share-image.ts", import.meta.url), "utf8");
  const fn = src.slice(src.indexOf("export function shareFileName"), src.indexOf("export function triggerPngDownload"));
  assert.ok(!/birthDate|placeLabel|birthTime/.test(fn));
  assert.ok(fn.includes("Vorunea-出生星盘.png") && fn.includes("Vorunea-birth-chart.png"));
});

check("Sun sign-change day and bilingual 12:00 consistency", () => {
  assert.equal(cusp.chart.sunSignEstimated, true);
  // Sun field uses the same value + " ≈" pattern as the Moon field.
  assert.ok(cuspSvg.includes(`${SIGN_NAMES.zh[cusp.chart.sunSign]} ≈`));
  assert.equal(unknownSvg.includes("≈ 按当地中午 12:00 估算 · 虚线相位为估算"), true);
  const en = JSON.parse(readFileSync(new URL("../messages/en.json", import.meta.url), "utf8"));
  const zh = JSON.parse(readFileSync(new URL("../messages/zh.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(en.BirthChart).sort(), Object.keys(zh.BirthChart).sort());
  for (const key of ["noRisingNote", "aspectsEstimatedNote", "sunCuspNote", "elementCountNote", "elementEstimatedNote"]) {
    assert.ok(en.BirthChart[key] && zh.BirthChart[key], `Missing bilingual key: ${key}`);
  }
  for (const key of ["noRisingNote", "aspectsEstimatedNote", "sunCuspNote", "elementEstimatedNote"]) {
    assert.ok(en.BirthChart[key].includes("12:00"), `EN ${key} missing 12:00`);
    assert.ok(zh.BirthChart[key].includes("12:00"), `ZH ${key} missing 12:00`);
  }
});

console.log(`\nShare card: ${passed}/${passed} checks passed.`);
