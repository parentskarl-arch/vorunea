/**
 * Ten social-media astrology creators full-flow simulation with a documented,
 * deterministic "would share?" decision model driven by real API responses and
 * real share-card SVG renders.
 * Run: node scripts/simulate-social-creators.mjs
 */
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { buildShareCardSvg } from "../src/features/birth-chart/share-card.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const REPORT_DIR = "reports";
const TODAY = new Date().toISOString().slice(0, 10);
const PROD_ORIGIN = "https://astra.example.com";

const CREATORS = [
  {
    id: "C01", name: "小星配置簿", country: "中国", city: "贵阳", cityQuery: "贵阳",
    countryCode: "CN", expectedCity: "Guiyang", expectedTimeZone: "Asia/Shanghai",
    expectedSign: "gemini", birthDate: "1994-06-08", birthTime: "14:20", locale: "zh",
    platform: "小红书", followers: "12.8 万",
    persona: "星盘配置晒图号，只发太阳/月亮/上升齐全的高颜值卡，拒绝任何估算标记",
    motive: "晒完整三件套配置",
    redLine: "estimated",
    weights: { visual: 30, privacy: 20, depth: 15, relevance: 30, brand: 5 },
    minScore: 70,
  },
  {
    id: "C02", name: "Maya SunMoonRising", country: "美国", city: "New York City",
    countryCode: "US", expectedCity: "New York City", expectedTimeZone: "America/New_York",
    expectedSign: "leo", birthDate: "1985-08-02", birthTime: "16:30", locale: "en",
    platform: "TikTok", followers: "310K",
    persona: "Sun/Moon/Rising 三件套梗图号，靠卡片右下角域名把粉丝导回主页",
    motive: "三件套 + 域名引流",
    redLine: "estimated",
    weights: { visual: 25, privacy: 15, depth: 10, relevance: 25, brand: 25 },
    minScore: 70,
  },
  {
    id: "C03", name: "合盘研究所", country: "法国", city: "Paris",
    countryCode: "FR", expectedCity: "Paris", expectedTimeZone: "Europe/Paris",
    expectedSign: "libra", birthDate: "1996-10-04", birthTime: "18:20", locale: "zh",
    platform: "抖音", followers: "48 万",
    persona: "CP 合盘博主，只晒共振分数够高的配对，低分怕掉粉",
    motive: "晒合盘共振分数",
    redLine: "synastryLow",
    weights: { visual: 15, privacy: 20, depth: 15, relevance: 45, brand: 5 },
    minScore: 72,
  },
  {
    id: "C04", name: "Retrograde Watch", country: "英国", city: "London",
    countryCode: "GB", expectedCity: "London", expectedTimeZone: "Europe/London",
    expectedSign: "aquarius", birthDate: "1990-02-04", birthTime: "23:15", locale: "en",
    platform: "Instagram", followers: "86K",
    persona: "逆行与相位考据号，盘里没有逆行行星就不发",
    motive: "逆行 + 相位细节",
    redLine: "noRetrograde",
    weights: { visual: 15, privacy: 20, depth: 40, relevance: 20, brand: 5 },
    minScore: 70,
  },
  {
    id: "C05", name: "今日月亮打卡", country: "日本", city: "Tokyo",
    countryCode: "JP", expectedCity: "Tokyo", expectedTimeZone: "Asia/Tokyo",
    expectedSign: "virgo", birthDate: "1992-09-10", birthTime: "06:50", locale: "zh",
    platform: "X / 小红书", followers: "6.3 万",
    persona: "每日运势日更号，只看当天星象聚焦强度，够强才发截图",
    motive: "每日运势聚焦",
    redLine: "weakDaily",
    weights: { visual: 20, privacy: 20, depth: 15, relevance: 40, brand: 5 },
    minScore: 70,
  },
  {
    id: "C06", name: "Privacy First Astro", country: "德国", city: "Berlin",
    countryCode: "DE", expectedCity: "Berlin", expectedTimeZone: "Europe/Berlin",
    expectedSign: "scorpio", birthDate: "1991-11-12", birthTime: "03:40", locale: "en",
    platform: "YouTube", followers: "54K",
    persona: "隐私与原教旨精确时间派，任何估算标签都不发，宁愿停更",
    motive: "绝对隐私 + 精确时间",
    redLine: "estimated",
    weights: { visual: 20, privacy: 40, depth: 20, relevance: 15, brand: 5 },
    minScore: 75,
  },
  {
    id: "C07", name: "不知时也能算", country: "加拿大", city: "Vancouver",
    countryCode: "CA", expectedCity: "Vancouver", expectedTimeZone: "America/Vancouver",
    expectedSign: "pisces", birthDate: "1997-03-14", birthTime: null, locale: "zh",
    platform: "TikTok", followers: "9.1 万",
    persona: "专门替不知道出生时间的人发声，只发带 12:00 估算标注的卡",
    motive: "未知时间估算平权",
    redLine: "notEstimated",
    weights: { visual: 15, privacy: 25, depth: 15, relevance: 40, brand: 5 },
    minScore: 70,
  },
  {
    id: "C08", name: "Astro Shorts BR", country: "巴西", city: "Sao Paulo",
    countryCode: "BR", expectedCity: "Sao Paulo", expectedTimeZone: "America/Sao_Paulo",
    expectedSign: "sagittarius", birthDate: "1999-12-05", birthTime: "11:05", locale: "en",
    platform: "YouTube Shorts", followers: "220K",
    persona: "纯引流号，分享卡没有自己域名就不发，发了也带不来粉丝",
    motive: "域名水印引流",
    redLine: "none",
    weights: { visual: 15, privacy: 15, depth: 10, relevance: 25, brand: 35 },
    minScore: 70,
  },
  {
    id: "C09", name: "星盘图解课", country: "澳大利亚", city: "Sydney",
    countryCode: "AU", expectedCity: "Sydney", expectedTimeZone: "Australia/Sydney",
    expectedSign: "capricorn", birthDate: "1988-01-06", birthTime: "09:10", locale: "zh",
    platform: "视频号 / B 站", followers: "19 万",
    persona: "专业教学号，要求 12 宫齐全、相位够多、解读够厚才拿来当样例",
    motive: "完整宫位与专业厚度",
    redLine: "estimated",
    weights: { visual: 20, privacy: 20, depth: 35, relevance: 20, brand: 5 },
    minScore: 75,
  },
  {
    id: "C10", name: "Atelier Ciel", country: "印度", city: "Mumbai",
    countryCode: "IN", expectedCity: "Mumbai", expectedTimeZone: "Asia/Kolkata",
    expectedSign: "taurus", birthDate: "1987-05-02", birthTime: "01:30", locale: "en",
    platform: "Pinterest", followers: "41K",
    persona: "审美向占星卡片收藏号，排版干净、无估算字样、无占位补丁才上墙",
    motive: "卡片审美与干净排版",
    redLine: "estimated",
    weights: { visual: 35, privacy: 20, depth: 10, relevance: 25, brand: 10 },
    minScore: 72,
  },
];

const PRESET_QUESTIONS = {
  zh: ["我到底是个什么样的人？", "我为什么总被同一种人吸引？", "最近工作卡住了怎么办？",
    "跟人相处时，我容易卡在哪儿？", "接下来我最该补的一课是什么？"],
  en: ["What am I actually like?", "Why do I keep falling for the same kind of person?",
    "Work feels stuck lately — what helps?", "Where do I tend to get stuck with people?",
    "What's the one thing I should work on next?"],
};
const CJK = /[\u4e00-\u9fff]/;
const LONG_EN_RUN = /[A-Za-z]+(?: [A-Za-z]+){7,}/;
const PLACEHOLDER = /Needs|TODO|FIXME|占位/;

async function req(path, { ip, method = "GET", body } = {}) {
  const headers = { "x-forwarded-for": ip };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const started = Date.now();
  const res = await fetch(`${BASE}${path}`, {
    method, headers, body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const latencyMs = Date.now() - started;
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  return { status: res.status, data, latencyMs };
}

function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function score(dim, weights) {
  return Object.entries(dim).reduce((sum, [k, v]) => sum + v * (weights[k] ?? 0) / 100, 0);
}

async function runCreator(creator, index) {
  const ip = `198.51.100.${60 + index}`;
  const out = { ...creator, ip, checks: [], issues: [] };
  const check = (name, fn) => {
    try {
      const detail = fn() ?? "";
      out.checks.push({ name, status: "PASS", detail });
    } catch (error) {
      out.checks.push({ name, status: "FAIL", detail: error.message });
      out.issues.push(`${name}: ${error.message}`);
    }
  };
  const payload = {
    birthDate: creator.birthDate, birthTime: creator.birthTime,
    cityId: creator.cityId, locale: creator.locale,
  };

  // 1. city + chart
  const cityRes = await req(`/api/cities?q=${encodeURIComponent(creator.cityQuery ?? creator.city)}&locale=${creator.locale}`, { ip });
  const city = cityRes.data?.cities?.find((c) => c.country === creator.countryCode && c.en === creator.expectedCity);
  check("城市命中与时区", () => {
    assert.equal(cityRes.status, 200);
    assert.ok(city, `city ${creator.expectedCity} missing`);
    assert.equal(city.timezone, creator.expectedTimeZone);
    return `${city.en} · ${city.timezone}`;
  });
  if (!city) return out;

  const chartRes = await req("/api/birth-chart", { ip, method: "POST", body: payload });
  check("出生星盘计算", () => {
    assert.equal(chartRes.status, 200);
    assert.equal(chartRes.data.chart.sunSign, creator.expectedSign);
    assert.equal(chartRes.data.chart.planets.length, 10);
    return `${creator.expectedSign} / 月 ${chartRes.data.chart.moonSign} / 升 ${chartRes.data.chart.risingSign ?? "未知"}`;
  });
  if (chartRes.status !== 200) return out;
  const chart = chartRes.data.chart;
  const reading = chartRes.data.reading;

  // 2. share cards: local origin (actual preview) + production origin (after deploy)
  const localSvg = buildShareCardSvg({ chart, reading, locale: creator.locale, siteOrigin: BASE });
  const prodSvg = buildShareCardSvg({ chart, reading, locale: creator.locale, siteOrigin: PROD_ORIGIN });
  let privacyClean = true;
  const forbidden = [creator.birthDate, creator.birthTime, city.en, city.zh,
    String(chart.lat), String(chart.lon), chart.timezone, creator.name];
  for (const svg of [localSvg, prodSvg]) {
    assert.match(svg, /width="1080" height="1920"/);
    for (const token of forbidden) {
      if (token && svg.includes(token)) privacyClean = false;
    }
  }
  check("分享卡 1080×1920 且隐私零泄露", () => {
    assert.ok(privacyClean, "birth detail leaked");
    return `${localSvg.length} 字节 · 零泄露`;
  });
  const domainWatermark = prodSvg.includes("astra.example.com");
  const localDomainWatermark = localSvg.includes("127.0.0.1") || localSvg.includes("localhost");
  check("域名水印区分本地与正式部署", () => {
    assert.equal(domainWatermark, true);
    assert.equal(localDomainWatermark, false);
    return "本地预览无域名水印 / 正式域名显示 astra.example.com";
  });

  // 3. daily horoscope & zodiac
  const horoscope = await req("/api/horoscope", { ip });
  const dailyFocus = horoscope.data?.forecasts?.find((f) => f.sign === creator.expectedSign)?.focus ?? 0;
  check("每日运势聚焦", () => {
    assert.equal(horoscope.status, 200);
    assert.equal(horoscope.data.forecasts.length, 12);
    return `${dailyFocus} 星 · ${horoscope.data.sky.moonPhase}`;
  });
  const zodiac = await req(`/${creator.locale}/zodiac/${creator.expectedSign}`, { ip });
  check("本命星座详情页", () => {
    assert.equal(zodiac.status, 200);
    return `/${creator.locale}/zodiac/${creator.expectedSign}`;
  });

  // 4. deep reading
  const deep = await req("/api/ai-astrologer", { ip, method: "POST", body: payload });
  check("五段深度解读", () => {
    assert.equal(deep.status, 200);
    assert.equal(deep.data.reading.sections.length, 5);
    return `${deep.data.reading.mode} · ${deep.data.reading.sections.length} 段`;
  });
  const bodyText = deep.data?.reading?.sections?.map((s) => s.body).join(" ") ?? "";
  const langClean = creator.locale === "zh"
    ? (CJK.test(bodyText) && !LONG_EN_RUN.test(bodyText))
    : !CJK.test(bodyText);
  check("解读语言一致", () => {
    assert.ok(langClean, "language mismatch");
    return `${bodyText.length} 字符`;
  });

  // 5. preset questions (uniqueness)
  const answers = [];
  for (const q of PRESET_QUESTIONS[creator.locale]) {
    const r = await req("/api/ai-astrologer", { ip, method: "POST", body: { ...payload, question: q } });
    check(`预设问题「${q.slice(0, 16)}」`, () => {
      assert.equal(r.status, 200);
      assert.ok(r.data.answer.length > 40);
      return `${r.data.answer.length} 字符`;
    });
    answers.push(r.data.answer);
  }
  const answersUnique = new Set(answers).size;
  check("预设问答 5/5 差异", () => {
    assert.equal(answersUnique, 5);
    return `${answersUnique}/5`;
  });

  // 6. compatibility with next creator
  const partner = CREATORS[(index + 1) % CREATORS.length];
  const compat = await req("/api/compatibility", { ip, method: "POST", body: {
    personA: payload,
    personB: { birthDate: partner.birthDate, birthTime: partner.birthTime,
      cityId: partner.cityId, locale: creator.locale },
  } });
  check("轮换合盘", () => {
    assert.equal(compat.status, 200);
    assert.ok(compat.data.metrics.score >= 30 && compat.data.metrics.score <= 95);
    return `与 ${partner.name} · ${compat.data.metrics.score} 分`;
  });
  const synastryScore = compat.data?.metrics?.score ?? 0;
  const placeholderFree = !PLACEHOLDER.test(`${compat.data?.reading?.advice ?? ""} ${bodyText}`);

  // 7. pages & event
  const pages = ["/birth-chart", "/ai-astrologer", "/compatibility", "/horoscope", "/privacy", "/start"];
  for (const path of pages) {
    const r = await req(`/${creator.locale}${path}`, { ip });
    check(`页面 /${creator.locale}${path}`, () => {
      assert.equal(r.status, 200);
      return `${r.latencyMs}ms`;
    });
  }
  const ev = await req("/api/events", { ip, method: "POST", body: { event: "share_created", source: "youtube" } });
  check("分享事件写入", () => {
    assert.equal(ev.status, 200);
    return "share_created / youtube";
  });

  // ---- measured signals ----
  const estimated = chart.timeUnknown;
  const hasAsc = chart.risingSign !== null;
  const retrogradeCount = chart.planets.filter((p) => p.retrograde).length;
  const aspectCount = chart.aspects.length;
  const readingChars = bodyText.length;
  const estimateMarked = localSvg.includes("12:00") || localSvg.includes("estimated");

  const motiveOk = (withDomain) => ({
    C01: hasAsc && !estimated,
    C02: hasAsc && !estimated && withDomain,
    C03: synastryScore >= 60,
    C04: retrogradeCount >= 1 && aspectCount >= 14,
    C05: dailyFocus >= 3,
    C06: privacyClean && !estimated,
    C07: estimated && estimateMarked,
    C08: withDomain,
    C09: chart.houses.length === 12 && aspectCount >= 14 && readingChars >= 700,
    C10: !estimated && placeholderFree && langClean,
  })[creator.id];

  const redLineViolated = {
    estimated: estimated,
    notEstimated: !estimated,
    synastryLow: synastryScore < 55,
    noRetrograde: retrogradeCount === 0,
    weakDaily: dailyFocus < 2,
    none: false,
  }[creator.redLine];

  // Chinese and English prose have different character densities; normalize against
  // each locale's baseline so the depth score measures richness, not script length.
  const readingBaseline = creator.locale === "zh" ? 1000 : 3000;
  const dimensionsFor = (withDomain) => ({
    visual: clamp(100 - (estimated ? 30 : 0) - (hasAsc ? 0 : 20), 0, 100),
    privacy: privacyClean ? 100 : 0,
    depth: clamp((readingChars / readingBaseline) * 40 + (aspectCount / 20) * 30 + (retrogradeCount / 4) * 30, 0, 100),
    relevance: motiveOk(withDomain) ? 100 : 40,
    brand: withDomain ? 100 : 30,
  });
  const localScore = Math.round(score(dimensionsFor(false), creator.weights));
  const deployedScore = Math.round(score(dimensionsFor(true), creator.weights));
  let decision;
  if (redLineViolated) decision = "不愿意分享";
  else if (localScore >= creator.minScore) decision = "愿意分享";
  else if (deployedScore >= creator.minScore) decision = "条件分享（部署正式域名后）";
  else decision = "不愿意分享";

  out.signals = {
    estimated, hasAsc, retrogradeCount, aspectCount, houses: chart.houses.length,
    readingChars, dailyFocus, synastryScore, partner: partner.name,
    privacyClean, domainWatermark, localDomainWatermark, estimateMarked,
    placeholderFree, langClean, answersUnique,
    motiveLocal: motiveOk(false), motiveDeployed: motiveOk(true), redLineViolated,
  };
  out.dimensions = { local: dimensionsFor(false), deployed: dimensionsFor(true) };
  out.scores = { local: localScore, deployed: deployedScore, threshold: creator.minScore };
  out.decision = decision;
  return out;
}

async function main() {
  mkdirSync(REPORT_DIR, { recursive: true });
  console.log(`Vorunea ten-creator share simulation @ ${BASE} (${TODAY})`);
  for (const c of CREATORS) {
    const r = await req(`/api/cities?q=${encodeURIComponent(c.cityQuery ?? c.city)}&locale=${c.locale}`, {
      ip: "198.51.100.59",
    });
    const city = r.data?.cities?.find((x) => x.country === c.countryCode && x.en === c.expectedCity);
    if (!city) throw new Error(`Pre-resolve failed for ${c.id}`);
    c.cityId = city.id;
  }
  const results = [];
  for (let i = 0; i < CREATORS.length; i += 1) {
    const r = await runCreator(CREATORS[i], i);
    results.push(r);
    const failed = r.checks.filter((c) => c.status === "FAIL").length;
    console.log(`  ${r.id} ${r.name} — ${r.decision} | 本地分 ${r.scores?.local ?? "-"} / 部署分 ${r.scores?.deployed ?? "-"} | ${r.checks.length - failed}/${r.checks.length}`);
  }
  const counts = results.reduce((acc, r) => {
    acc[r.decision] = (acc[r.decision] ?? 0) + 1;
    return acc;
  }, {});
  const totalChecks = results.reduce((n, r) => n + r.checks.length, 0);
  const failedChecks = results.reduce((n, r) => n + r.checks.filter((c) => c.status === "FAIL").length, 0);
  const report = {
    date: TODAY, baseUrl: BASE, prodOrigin: PROD_ORIGIN,
    totalChecks, failedChecks, passedChecks: totalChecks - failedChecks,
    counts, results,
  };
  writeFileSync(`${REPORT_DIR}/social-creators-results.json`, JSON.stringify(report, null, 2), "utf8");
  console.log(`\nTOTAL CHECKS: ${totalChecks - failedChecks}/${totalChecks}`);
  console.log("DECISIONS:", JSON.stringify(counts, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
