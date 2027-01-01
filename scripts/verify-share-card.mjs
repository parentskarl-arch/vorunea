/**
 * Deterministic verification of the 1080x1920 social share card.
 * Run against a live server: node scripts/verify-share-card.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { SIGN_NAMES, buildShareCardQrGeometry, buildShareCardSvg, shareCardQrUrl, wrapShareText } from "../src/features/birth-chart/share-card.ts";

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

check("QR code is embedded and points at the localised birth-chart page with qr attribution", () => {
  assert.ok(zhSvg.includes('data-qr="chart"'), "Chinese card is missing the QR path");
  assert.ok(enSvg.includes('data-qr="chart"'), "English card is missing the QR path");
  assert.ok(unknownSvg.includes('data-qr="chart"'));
  assert.ok(zhSvg.includes("扫码生成你的星盘"));
  assert.ok(enSvg.includes("Scan to make your own chart"));
  assert.equal(shareCardQrUrl("zh", "https://vorunea.com"), "https://vorunea.com/zh/birth-chart?utm_source=qr");
  assert.equal(shareCardQrUrl("en", "https://vorunea.com"), "https://vorunea.com/en/birth-chart?utm_source=qr");
  // Loopback/local origins must never leak into the printed QR.
  assert.equal(shareCardQrUrl("zh", "http://127.0.0.1:3000"), "https://vorunea.com/zh/birth-chart?utm_source=qr");
  assert.equal(shareCardQrUrl("en", "http://localhost:3000"), "https://vorunea.com/en/birth-chart?utm_source=qr");
  // White tile (quiet zone) sits under the modules; dark modules use one crisp path.
  assert.ok(zhSvg.includes('<rect x="749" y="1632" width="259" height="259" rx="18" fill="#FFFFFF"/>'));
  const qrPath = zhSvg.match(/data-qr="chart" d="([^"]+)"/);
  assert.ok(qrPath && qrPath[1].length > 2000, "QR path looks empty");
});

check("QR is also composited straight onto the PNG canvas (survives SVG path drops)", () => {
  const root = new URL("../", import.meta.url);
  const read = (rel) => readFileSync(new URL(rel, root), "utf8");
  const g = buildShareCardQrGeometry("zh", "https://vorunea.com");
  assert.equal(g.tileX, 749);
  assert.equal(g.tileY, 1632);
  assert.equal(g.tileSize, 259);
  assert.equal(g.cell, 7);
  assert.equal(g.count, 29);
  assert.equal(g.originX, 777);
  assert.equal(g.originY, 1660);
  assert.equal(g.modules.length, 29 * 29);
  assert.ok(g.modules.filter(Boolean).length > 200, "QR matrix looks empty");
  const enG = buildShareCardQrGeometry("en", "http://localhost:3000");
  assert.ok(enG.modules.some((m, i) => m !== g.modules[i]), "en QR should encode its own locale URL");
  const image = read("src/features/birth-chart/share-image.ts");
  assert.ok(image.includes("function paintQr"), "missing canvas QR compositor");
  assert.ok(image.includes("if (qr) paintQr(ctx, qr)"), "QR compositor is never invoked");
  assert.ok(image.includes("ctx.fillRect(g.originX + col * g.cell, g.originY + row * g.cell, g.cell, g.cell)"));
  const buttons = read("src/components/astrology/ShareChartButtons.tsx");
  assert.ok(buttons.includes("buildShareCardQrGeometry(locale, siteOrigin)"), "chart share must pass the QR geometry to the rasteriser");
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

check("Mobile save flow uses preview/share sheet instead of an album-less download", () => {
  const root = new URL("../", import.meta.url);
  const read = (rel) => readFileSync(new URL(rel, root), "utf8");
  const shareImage = read("src/features/birth-chart/share-image.ts");
  assert.ok(shareImage.includes("export function isTouchDevice"), "missing touch detection");
  assert.ok(shareImage.includes("export function isIOSDevice"), "missing iOS detection");
  assert.ok(shareImage.includes("export function isInAppBrowser"), "missing in-app browser detection");
  assert.ok(shareImage.includes("export async function svgToPngAsset"), "missing PNG data URL asset");
  // Mobile preview must be a compact JPEG data URL, not the ~1.2M-char PNG:
  // Huawei Browser (HarmonyOS) silently refuses to save base64 images over ~1 MB,
  // and ArkWeb drops blob: URL downloads.
  assert.ok(shareImage.includes('canvas.toDataURL("image/jpeg", PREVIEW_JPEG_QUALITY)'), "preview must be JPEG data URL");
  assert.ok(shareImage.includes("previewDataUrl"), "asset missing compact preview field");
  assert.ok(shareImage.includes("export function triggerDataUrlDownload"), "missing data: URL download helper");
  assert.ok(shareImage.includes("export function jpegFileName"), "missing jpeg filename helper");
  assert.ok(/HarmonyOS|OpenHarmony|ArkWeb/.test(shareImage), "touch detection must recognise HarmonyOS UAs");
  const chartButtons = read("src/components/astrology/ShareChartButtons.tsx");
  for (const needle of ["isTouchDevice", "MOBILE_SAVE_COPY", "data-mobile-save-hint", "handleSaveToAlbum", "isIOSDevice", "isInAppBrowser", "detectShareSupport", "svgToPngAsset", "previewDataUrl", "triggerDataUrlDownload", "jpegFileName"]) {
    assert.ok(chartButtons.includes(needle), `chart share missing ${needle}`);
  }
  assert.ok(chartButtons.includes("if (touch) void handleSaveToAlbum()"));
  assert.ok(chartButtons.includes("setPreviewUrl(next.previewDataUrl)"), "preview modal must use the compact JPEG");
  assert.ok(chartButtons.includes("triggerDataUrlDownload(asset.previewDataUrl, albumFileName)"), "album button must download via data: URL");
  assert.ok(!chartButtons.includes("triggerPngDownload(pngBlob"), "album save must not rely on blob: download on phones");
  // The preview modal must stay inside the *visible* viewport on mobile Safari
  // (100vh includes toolbars): capped image + scrollable overlay so the
  // "Save to album" button is never hidden under the bottom toolbar.
  assert.ok(chartButtons.includes("share-preview-img"), "preview image must use the dvh-aware size cap");
  assert.ok(chartButtons.includes("overflow-y-auto overscroll-contain"), "preview overlay must be scrollable");
  assert.ok(chartButtons.includes("min-h-full items-center justify-center p-4"), "preview needs a min-h-full centering wrapper");
  const css = read("src/app/globals.css");
  assert.ok(css.includes(".share-preview-img") && css.includes("44dvh"), "globals.css missing dvh preview cap");
  assert.ok(/if \(isIOSDevice\(\)\) \{/.test(chartButtons), "iOS save must branch explicitly");
  assert.ok(chartButtons.includes("setNotice(mobileCopy.longPressOnly);\n        return;"), "iOS must fall back to the long-press hint");
  const compatButtons = read("src/components/astrology/ShareCompatibilityButtons.tsx");
  for (const needle of ["isTouchDevice", "data-mobile-save-hint", "handleSaveToAlbum", "isIOSDevice", "isInAppBrowser", "svgToPngAsset", "previewDataUrl", "triggerDataUrlDownload", "jpegFileName", "share-preview-img", "overflow-y-auto overscroll-contain", "min-h-full items-center justify-center p-4", "detectShareSupport"]) {
    assert.ok(compatButtons.includes(needle), `compatibility share missing ${needle}`);
  }
  assert.ok(compatButtons.includes("setPreviewUrl(next.previewDataUrl)"), "compatibility preview must use the compact JPEG");
  assert.ok(compatButtons.includes("triggerDataUrlDownload(asset.previewDataUrl, albumFileName)"), "compatibility album button must download via data: URL");
  assert.ok(!compatButtons.includes("triggerPngDownload(pngBlob"), "compatibility album save must not rely on blob: download on phones");
  const drawPanel = read("src/components/astrology/DailyDrawPanel.tsx");
  for (const needle of ["data-mobile-save-hint", "handleSaveToAlbum", "isIOSDevice", "isInAppBrowser", "svgToPngAsset"]) {
    assert.ok(drawPanel.includes(needle), `daily draw missing ${needle}`);
  }
  const copy = read("src/features/share/mobile-save.ts");
  assert.ok(copy.includes("存储图像") && copy.includes("Save Image"));
  assert.ok(copy.includes("downloadStarted"), "mobile copy missing download notice");
});

check("Saved profile: no repeat prompt and the chart reopens without re-typing", () => {
  const root = new URL("../", import.meta.url);
  const read = (rel) => readFileSync(new URL(rel, root), "utf8");
  const store = read("src/lib/profile-store.ts");
  assert.ok(store.includes("export function profileFingerprint"), "missing profile fingerprint");
  assert.ok(store.includes("export function findSavedProfile"), "missing saved-profile lookup");
  const saveBtn = read("src/components/astrology/SaveProfileButton.tsx");
  assert.ok(saveBtn.includes("findSavedProfile(profile)"), "save banner must detect an existing save");
  const form = read("src/components/astrology/BirthChartForm.tsx");
  assert.ok(form.includes("savedProfileToState(stored, locale)"), "chart must restore the saved profile");
  assert.ok(form.includes("restoreSaved("), "chart must auto-generate the restored profile");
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
