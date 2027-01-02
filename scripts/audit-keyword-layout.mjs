// 核心关键词布局检查：抓取代表性页面的 title / meta description / h1，输出关键词映射与互食检测
// 用法: ASTRA_BASE_URL=https://vorunea.com node scripts/audit-keyword-layout.mjs
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.ASTRA_BASE_URL || "http://127.0.0.1:3000";
const SIGNS = ["aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"];

const PATHS = [
  "/", "/horoscope", "/horoscope/weekly", "/horoscope/monthly",
  ...SIGNS.map((s) => `/horoscope/${s}`),
  "/horoscope/weekly/libra", "/horoscope/monthly/libra",
  "/daily-draw", "/birth-chart", "/ai-astrologer",
  "/compatibility", "/compatibility/pairs",
  "/compatibility/aries-taurus", "/compatibility/taurus-aries", "/compatibility/libra-leo", "/compatibility/libra-aries",
  "/career", "/journal",
  ...SIGNS.map((s) => `/zodiac/${s}`),
  "/planets", "/planets/sun-leo", "/planets/moon-libra", "/planets/venus-pisces", "/planets/mars-aries",
  "/zodiac/libra",
];

const fetchPage = async (path) => {
  const res = await fetch(`${BASE}/en${path === "/" ? "" : path}`);
  const html = await res.text();
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());
  return { path, status: res.status, title, desc, h1: h1s[0] || "", h1Count: h1s.length };
};

const rows = [];
for (const p of PATHS) {
  const r = await fetchPage(p);
  rows.push(r);
  await new Promise((res) => setTimeout(res, 60));
}

// ---- 1. title 唯一性 ----
const dupTitles = {};
for (const r of rows) {
  (dupTitles[r.title] = dupTitles[r.title] || []).push(r.path);
}
const dups = Object.entries(dupTitles).filter(([, ps]) => ps.length > 1);

// ---- 2. 关键词 → 页面映射（title 命中即计）----
const KEYWORDS = {
  "birth chart": /birth chart/i,
  "natal chart": /natal chart/i,
  "AI astrologer": /ai astrologer/i,
  "ask an astrologer": /ask an astrologer/i,
  "zodiac compatibility": /zodiac compatibility/i,
  "love compatibility": /love compatibility/i,
  "daily horoscope": /daily horoscope/i,
  "weekly horoscope": /weekly horoscope/i,
  "monthly horoscope": /monthly horoscope/i,
  "<sign> personality": /(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces) personality/i,
  "<sign> traits": /(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces) traits/i,
  "<planet> in <sign>": /(sun|moon|venus|mars) in (aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)/i,
  "<A> and <B> compatibility": /(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces) and (aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)/i,
};

const mapping = {};
for (const [kw, re] of Object.entries(KEYWORDS)) {
  mapping[kw] = rows.filter((r) => re.test(r.title)).map((r) => r.path);
}

// ---- 3. 互食检测：同一核心词出现在多个页面的 title 前半段 ----
const cannibal = {};
for (const [kw, re] of Object.entries(KEYWORDS)) {
  const hits = rows.filter((r) => re.test(r.title));
  if (hits.length > 1) cannibal[kw] = hits.map((r) => r.path);
}

const report = {
  fetchedAt: new Date().toISOString(),
  base: BASE,
  count: rows.length,
  non200: rows.filter((r) => r.status !== 200),
  multiH1: rows.filter((r) => r.h1Count !== 1).map((r) => ({ path: r.path, h1Count: r.h1Count })),
  duplicateTitles: dups,
  mapping,
  cannibalization: cannibal,
  pages: rows.map(({ path, status, title, desc, h1 }) => ({ path, status, title, desc, h1 })),
};

fs.mkdirSync(path.join(process.cwd(), "reports"), { recursive: true });
fs.writeFileSync(path.join(process.cwd(), "reports", "keyword-layout-audit.json"), JSON.stringify(report, null, 1));
console.log("fetched:", rows.length, "non200:", report.non200.length, "dupTitles:", dups.length, "multiH1:", report.multiH1.length);
for (const [kw, ps] of Object.entries(mapping)) {
  console.log(kw.padEnd(32), ps.length ? ps.join(", ") : "(无覆盖)");
}
console.log("--- cannibalization ---");
for (const [kw, ps] of Object.entries(cannibal)) console.log(kw.padEnd(32), ps.join(", "));
console.log("--- sample rows ---");
for (const r of rows.filter((x) => ["/", "/birth-chart", "/ai-astrologer", "/compatibility", "/horoscope", "/zodiac/libra", "/planets", "/journal"].includes(x.path))) {
  console.log(`\n[${r.path}] ${r.status}\n  T: ${r.title}\n  D: ${r.desc.slice(0, 120)}\n  H1: ${r.h1}`);
}
