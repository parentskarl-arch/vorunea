#!/usr/bin/env node
/**
 * Renders the 1200x630 Open Graph / Twitter card images.
 *
 * Output:
 *   public/og/og-en.png, public/og/og-zh.png        — home page masters
 *   public/og/<page>-<lang>.jpg                     — one per SEO landing page
 *   public/og/zodiac-<sign>-<lang>.jpg              — one per zodiac sign page
 *   public/og/journal-<slug>-<lang>.jpg             — one per journal entry
 *
 * Run: node --import ./scripts/ts-alias-register.mjs scripts/build-og-images.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { SEO_COPY } from "../src/lib/seo-copy.ts";
import { JOURNAL_ENTRIES } from "../src/features/journal/entries.generated.ts";
import { ZODIAC_PROFILES } from "../src/features/zodiac/data.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/og");
fs.mkdirSync(OUT_DIR, { recursive: true });

const require = createRequire("/Users/likai/WorkBuddy/2026-12-28-10-50-18/yt04/");
const { chromium } = require("playwright-core");

/** Zodiac display names come straight from the site's message catalogues. */
const SIGN_NAMES = Object.fromEntries(
  ["zh", "en"].map((lang) => [
    lang,
    JSON.parse(fs.readFileSync(path.join(ROOT, "messages", `${lang}.json`), "utf8")).Zodiac.names,
  ])
);

const FONT = {
  en: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  zh: "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
};

const HOME = {
  en: {
    eyebrow: "VORUNEA",
    headline: "Your birth chart,\nwritten in the real sky.",
    sub: "Free birth chart  ·  Daily horoscope  ·  Compatibility",
    url: "vorunea.com",
  },
  zh: {
    eyebrow: "VORUNEA",
    headline: "用真实的天空，\n读懂你自己。",
    sub: "免费出生星盘  ·  每日运势  ·  爱情合盘",
    url: "vorunea.com",
  },
};

/** Short, native card copy per SEO landing page (not the long <title>). */
const PAGE_COPY = {
  "/birth-chart": {
    zh: { headline: "免费出生星盘\n用真实星历计算", sub: "太阳 · 月亮 · 上升 · 十二宫与相位" },
    en: { headline: "Your birth chart,\nfrom real ephemeris", sub: "Sun · Moon · Rising · Houses · Aspects" },
  },
  "/horoscope": {
    zh: { headline: "每日运势\n按真实天象计算", sub: "月亮星座 · 行星落点 · 今日一件小事" },
    en: { headline: "Daily horoscope,\nfrom today's real sky", sub: "Moon sign · Placements · One thing to try today" },
  },
  "/horoscope/weekly": {
    zh: { headline: "每周运势\n一次看七天", sub: "周一到周日 · 精确新月满月与换座" },
    en: { headline: "Weekly horoscope,\nseven days at a glance", sub: "Mon to Sun · Exact New & Full Moons · Ingresses" },
  },
  "/horoscope/monthly": {
    zh: { headline: "每月运势\n按周翻这个月", sub: "月度重点 · 精确月相 · 月底回头再看一眼" },
    en: { headline: "Monthly horoscope,\nweek by week", sub: "Monthly focus · Exact lunar phases · One question" },
  },
  "/compatibility": {
    zh: { headline: "爱情合盘\n两张星盘并排看", sub: "哪里顺、哪里容易拉扯 · 不预测关系结果" },
    en: { headline: "Love compatibility,\ntwo charts side by side", sub: "Where you click, where you snag — no verdict" },
  },
  "/daily-draw": {
    zh: { headline: "每日星签\n抽一张今天的提醒", sub: "每天第一张免费 · 免注册 · 一件今天能做的小事" },
    en: { headline: "Daily card —\none reminder for today", sub: "First card free every day · No sign-up · One small step" },
  },
  "/ai-astrologer": {
    zh: { headline: "AI 占星师\n先读你的星盘再回答", sub: "每一句都能对回盘上的位置" },
    en: { headline: "AI astrologer —\nit reads your chart first", sub: "Every answer traces back to your chart" },
  },
  "/zodiac": {
    zh: { headline: "十二星座\n性格、日期与运势", sub: "元素 · 模式 · 守护星 · 今日运势" },
    en: { headline: "The twelve signs —\ntraits, dates, horoscopes", sub: "Element · Modality · Ruler · Today's sky" },
  },
  "/journal": {
    zh: { headline: "占星札记\n把星盘讲明白", sub: "星盘基础 · 行星 · 宫位 · 年度天象" },
    en: { headline: "The Journal —\nastrology, explained", sub: "Chart basics · Planets · Houses · Sky calendar" },
  },
  "/cosmic-calendar": {
    zh: { headline: "宇宙日历\n2027 真实天象", sub: "满月 · 新月 · 日月食 · 水星逆行" },
    en: { headline: "Cosmic calendar —\n2027's real sky", sub: "Full Moons · New Moons · Eclipses · Retrogrades" },
  },
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function units(s) {
  let n = 0;
  for (const ch of s) n += /[\u2e80-\uffff]/.test(ch) ? 1 : 0.56;
  return n;
}

/** Character wrap for CJK-led lines. */
function wrapZh(text, maxUnits, maxLines = 2) {
  const lines = [];
  let cur = "";
  for (const ch of text) {
    if (units(cur + ch) > maxUnits && cur) {
      lines.push(cur);
      cur = ch;
    } else {
      cur += ch;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].slice(0, -1) + "…";
    return kept;
  }
  return lines;
}

/** Word wrap for Latin lines; honours explicit newlines. */
function wrapEn(text, maxChars, maxLines = 2) {
  const out = [];
  for (const para of text.split("\n")) {
    let cur = "";
    for (const word of para.split(/\s+/)) {
      const next = cur ? `${cur} ${word}` : word;
      if (next.length > maxChars && cur) {
        out.push(cur);
        cur = word;
      } else {
        cur = next;
      }
    }
    if (cur) out.push(cur);
  }
  if (out.length > maxLines) {
    const kept = out.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s+\S*$/, "") + "…";
    return kept;
  }
  return out;
}

function wrap(text, lang, maxUnits, maxLines, capFont) {
  if (text.includes("\n")) {
    return text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, maxLines);
  }
  if (lang === "zh") return wrapZh(text, maxUnits, maxLines);
  return wrapEn(text, maxUnits, maxLines);
}

function stars(seed = 0) {
  return Array.from({ length: 46 }, (_, i) => {
    const x = (i * 173 + 37 + seed * 29) % 1200;
    const y = (i * 97 + 53 + seed * 17) % 630;
    const r = i % 5 === 0 ? 2.2 : i % 3 === 0 ? 1.6 : 1;
    const o = (0.18 + ((i * 7) % 30) / 100).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8e3d3" opacity="${o}"/>`;
  }).join("");
}

/**
 * Generic 1200x630 card.
 * @param {{lang: "zh"|"en", eyebrow?: string, headline: string, sub: string, url?: string, seed?: number}} opts
 */
function svgCard({ lang, eyebrow = "VORUNEA", headline, sub, url = "vorunea.com", seed = 0 }) {
  const font = FONT[lang];
  const isZh = lang === "zh";
  let lines;
  let headFont;
  if (isZh) {
    lines = wrap(headline, "zh", headline.includes("\n") ? 99 : 12, 3, 84);
    const maxUnits = Math.max(...lines.map(units));
    headFont = Math.min(lines.length >= 3 ? 64 : 84, Math.floor(1024 / Math.max(maxUnits, 1)));
    headFont = Math.max(headFont, lines.length >= 3 ? 52 : 64);
  } else {
    lines = headline.includes("\n") ? headline.split("\n") : wrapEn(headline, 30, 3);
    const maxChars = Math.max(...lines.map((l) => l.length));
    const cap = lines.length >= 3 ? 54 : 68;
    headFont = Math.min(cap, Math.floor(1024 / (Math.max(maxChars, 1) * 0.56)));
    headFont = Math.max(headFont, lines.length >= 3 ? 44 : 52);
  }
  const headLH = Math.round(headFont * 1.18);
  const subFont = isZh ? 30 : 28;
  const subText = units(sub) > (isZh ? 30 : 56) ? (isZh ? sub.slice(0, 28) + "…" : sub.slice(0, 54).replace(/\s+\S*$/, "") + "…") : sub;

  const startY = lines.length >= 3 ? 236 : 268;
  const subY = startY + (lines.length - 1) * headLH + 58;
  const ruleY = subY + 30;
  const urlY = ruleY + 52;
  const headLetter = isZh ? 2 : -1;

  const headlineSvg = lines
    .map(
      (line, i) =>
        `<text x="88" y="${startY + i * headLH}" font-family="${font}" font-size="${headFont}" font-weight="700" fill="#f3efe2" letter-spacing="${headLetter}">${esc(line)}</text>`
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
  ${stars(seed)}
  <circle cx="985" cy="188" r="116" fill="none" stroke="#d9b86c" stroke-opacity="0.42" stroke-width="1.5"/>
  <circle cx="985" cy="188" r="164" fill="none" stroke="#d9b86c" stroke-opacity="0.20" stroke-width="1"/>
  <circle cx="985" cy="188" r="46" fill="#d9b86c" fill-opacity="0.14" stroke="#d9b86c" stroke-opacity="0.55" stroke-width="1.2"/>
  <circle cx="1039" cy="142" r="7" fill="#d9b86c"/>
  <text x="88" y="142" font-family="${font}" font-size="26" font-weight="600" fill="#d9b86c" letter-spacing="9">${esc(eyebrow)}</text>
  ${headlineSvg}
  <text x="88" y="${subY}" font-family="${font}" font-size="${subFont}" fill="#b9b6c9" letter-spacing="${isZh ? 1 : 0.4}">${esc(subText)}</text>
  <line x1="88" y1="${ruleY}" x2="470" y2="${ruleY}" stroke="#f3efe2" stroke-opacity="0.16" stroke-width="1"/>
  <text x="88" y="${urlY}" font-family="${font}" font-size="26" font-weight="600" fill="#f3efe2" letter-spacing="1.5">${esc(url)}</text>
</svg>`;
}

/** @type {Array<{file: string, format: "png"|"jpeg", svg: string, label: string}>} */
const jobs = [];

// Home masters (PNG, unchanged look).
for (const locale of ["en", "zh"]) {
  const c = HOME[locale];
  jobs.push({
    file: `og-${locale}.png`,
    format: "png",
    label: `${locale} home`,
    svg: svgCard({ lang: locale, eyebrow: c.eyebrow, headline: c.headline, sub: c.sub, url: c.url }),
  });
}

// SEO landing pages.
for (const [route, copy] of Object.entries(PAGE_COPY)) {
  const slug = route.replace(/^\//, "").replace(/\//g, "-");
  for (const lang of ["zh", "en"]) {
    const c = copy[lang];
    jobs.push({
      file: `${slug}-${lang}.jpg`,
      format: "jpeg",
      label: `${route} ${lang}`,
      svg: svgCard({ lang, eyebrow: "VORUNEA", headline: c.headline, sub: c.sub, seed: slug.length }),
    });
  }
}

// Zodiac sign pages.
for (const [sign, profile] of Object.entries(ZODIAC_PROFILES)) {
  for (const lang of ["zh", "en"]) {
    const label = SIGN_NAMES[lang][sign];
    const sub = `${profile.dateRange[lang]}  ·  ${profile.keywords[lang].slice(0, 3).join(" · ")}`;
    jobs.push({
      file: `zodiac-${sign}-${lang}.jpg`,
      format: "jpeg",
      label: `zodiac/${sign} ${lang}`,
      svg: svgCard({
        lang,
        eyebrow: lang === "zh" ? "VORUNEA · 十二星座" : "VORUNEA · ZODIAC",
        headline: label,
        sub,
        seed: sign.length,
      }),
    });
  }
}

// Per-sign daily / weekly / monthly horoscope pages.
const PERIOD_COPY = {
  daily: {
    zh: { headline: (n) => `${n}今日运势`, sub: "按今日 12:00 UTC 真实天象计算 · 一件今天能做的小事", eyebrow: "VORUNEA · 每日运势" },
    en: { headline: (n) => `${n} Daily Horoscope`, sub: "Today's real sky at 12:00 UTC · One small thing to try", eyebrow: "VORUNEA · DAILY HOROSCOPE" },
    slug: (sign) => `horoscope-${sign}`,
  },
  weekly: {
    zh: { headline: (n) => `${n}本周运势`, sub: "周一到周日 · 重点宫位 · 本周一次行动", eyebrow: "VORUNEA · 每周运势" },
    en: { headline: (n) => `${n} Weekly Horoscope`, sub: "Monday to Sunday · Focus house · One action this week", eyebrow: "VORUNEA · WEEKLY HOROSCOPE" },
    slug: (sign) => `horoscope-weekly-${sign}`,
  },
  monthly: {
    zh: { headline: (n) => `${n}本月运势`, sub: "月度重点 · 按周分段线索 · 本月一次行动", eyebrow: "VORUNEA · 每月运势" },
    en: { headline: (n) => `${n} Monthly Horoscope`, sub: "Monthly focus · Week-by-week notes · One action", eyebrow: "VORUNEA · MONTHLY HOROSCOPE" },
    slug: (sign) => `horoscope-monthly-${sign}`,
  },
};
for (const [period, spec] of Object.entries(PERIOD_COPY)) {
  for (const sign of Object.keys(ZODIAC_PROFILES)) {
    for (const lang of ["zh", "en"]) {
      const copy = spec[lang];
      jobs.push({
        file: `${spec.slug(sign)}-${lang}.jpg`,
        format: "jpeg",
        label: `horoscope/${period}/${sign} ${lang}`,
        svg: svgCard({
          lang,
          eyebrow: copy.eyebrow,
          headline: copy.headline(SIGN_NAMES[lang][sign]),
          sub: copy.sub,
          seed: sign.length + period.length,
        }),
      });
    }
  }
}

// Journal entries (articles + cosmic calendar notes).
for (const entry of JOURNAL_ENTRIES) {
  const lang = entry.locale === "zh" ? "zh" : "en";
  jobs.push({
    file: `journal-${entry.slug}-${lang}.jpg`,
    format: "jpeg",
    label: `journal/${entry.slug} ${lang}`,
    svg: svgCard({
      lang,
      eyebrow: lang === "zh" ? "VORUNEA · 占星札记" : "VORUNEA · JOURNAL",
      headline: entry.title,
      sub: lang === "zh" ? "把星盘讲明白" : "Astrology, explained",
      seed: entry.slug.length,
    }),
  });
}

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-first-run", "--disable-extensions"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
let totalKb = 0;
for (const job of jobs) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#070b1c}svg{display:block}</style></head><body>${job.svg}</body></html>`;
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(80);
  const out = path.join(OUT_DIR, job.file);
  if (job.format === "jpeg") {
    await page.screenshot({ path: out, type: "jpeg", quality: 90 });
  } else {
    await page.screenshot({ path: out, type: "png" });
  }
  const kb = fs.statSync(out).size / 1024;
  totalKb += kb;
  console.log(`wrote ${path.relative(ROOT, out)} (${kb.toFixed(1)} KB)`);
}
await browser.close();
console.log(`\n${jobs.length} images, ${(totalKb / 1024).toFixed(2)} MB total.`);
