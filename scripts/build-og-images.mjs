#!/usr/bin/env node
/**
 * Renders the 1200x630 Open Graph / Twitter card images for both locales.
 * Output: public/og/og-en.png, public/og/og-zh.png
 * Run: node scripts/build-og-images.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/og");
fs.mkdirSync(OUT_DIR, { recursive: true });

const require = createRequire("/Users/likai/WorkBuddy/2026-12-28-10-50-18/yt04/");
const { chromium } = require("playwright-core");

const COPY = {
  en: {
    eyebrow: "VORUNEA",
    headline: "Your birth chart,\nwritten in the real sky.",
    sub: "Free birth chart  ·  Daily horoscope  ·  Compatibility",
    url: "vorunea.com",
    font: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  },
  zh: {
    eyebrow: "VORUNEA",
    headline: "用真实的天空，\n读懂你自己。",
    sub: "免费出生星盘  ·  每日运势  ·  爱情合盘",
    url: "vorunea.com",
    font: "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
  },
};

function svgFor(locale) {
  const c = COPY[locale];
  const lines = c.headline.split("\n");
  const stars = Array.from({ length: 46 }, (_, i) => {
    const x = (i * 173 + 37) % 1200;
    const y = (i * 97 + 53) % 630;
    const r = i % 5 === 0 ? 2.2 : i % 3 === 0 ? 1.6 : 1;
    const o = (0.18 + ((i * 7) % 30) / 100).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8e3d3" opacity="${o}"/>`;
  }).join("");
  const isZh = locale === "zh";
  const headFont = isZh ? 88 : 74;
  const headLH = isZh ? 106 : 88;
  const startY = isZh ? 268 : 310;
  const subY = startY + lines.length * headLH + 12;
  const ruleY = subY + 30;
  const urlY = ruleY + 52;
  const headline = lines
    .map(
      (line, i) =>
        `<text x="88" y="${startY + i * headLH}" font-family="${c.font}" font-size="${headFont}" font-weight="700" fill="#f3efe2" letter-spacing="${isZh ? 2 : -1}">${line}</text>`
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#070b1c"/>
      <stop offset="0.55" stop-color="#0e1433"/>
      <stop offset="1" stop-color="#1b1840"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.24" r="0.55">
      <stop offset="0" stop-color="#d9b86c" stop-opacity="0.30"/>
      <stop offset="0.45" stop-color="#7a5fd0" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#0e1433" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="0.12" cy="0.95" r="0.5">
      <stop offset="0" stop-color="#5b7bff" stop-opacity="0.20"/>
      <stop offset="1" stop-color="#0e1433" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>
  ${stars}
  <circle cx="985" cy="188" r="116" fill="none" stroke="#d9b86c" stroke-opacity="0.42" stroke-width="1.5"/>
  <circle cx="985" cy="188" r="164" fill="none" stroke="#d9b86c" stroke-opacity="0.20" stroke-width="1"/>
  <circle cx="985" cy="188" r="46" fill="#d9b86c" fill-opacity="0.14" stroke="#d9b86c" stroke-opacity="0.55" stroke-width="1.2"/>
  <circle cx="1039" cy="142" r="7" fill="#d9b86c"/>
  <text x="88" y="142" font-family="${c.font}" font-size="26" font-weight="600" fill="#d9b86c" letter-spacing="9">${c.eyebrow}</text>
  ${headline}
  <text x="88" y="${subY}" font-family="${c.font}" font-size="${isZh ? 30 : 28}" fill="#b9b6c9" letter-spacing="${isZh ? 1 : 0.4}">${c.sub}</text>
  <line x1="88" y1="${ruleY}" x2="470" y2="${ruleY}" stroke="#f3efe2" stroke-opacity="0.16" stroke-width="1"/>
  <text x="88" y="${urlY}" font-family="${c.font}" font-size="26" font-weight="600" fill="#f3efe2" letter-spacing="1.5">${c.url}</text>
</svg>`;
}

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-first-run", "--disable-extensions"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const locale of ["en", "zh"]) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#070b1c}svg{display:block}</style></head><body>${svgFor(locale)}</body></html>`;
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(150);
  const out = path.join(OUT_DIR, `og-${locale}.png`);
  await page.screenshot({ path: out, type: "png" });
  const kb = (fs.statSync(out).size / 1024).toFixed(1);
  console.log(`wrote ${path.relative(ROOT, out)} (${kb} KB)`);
}
await browser.close();
