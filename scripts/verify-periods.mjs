/**
 * Weekly / monthly horoscope, campaign source and sitemap acceptance checks.
 * Run against a live server: node scripts/verify-periods.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const ROOT = process.cwd();
const HEADERS = { "x-forwarded-for": "198.51.100.77" };
let passed = 0;

function check(name, fn) {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

async function getJson(path) {
  const res = await fetch(`${BASE}${path}`, { headers: HEADERS });
  return { status: res.status, data: await res.json() };
}

async function getText(path) {
  const res = await fetch(`${BASE}${path}`, { headers: HEADERS });
  return { status: res.status, text: await res.text() };
}

function assertBilingual(obj, label) {
  assert.ok(typeof obj?.zh === "string" && obj.zh.trim().length > 0, `${label}.zh empty`);
  assert.ok(typeof obj?.en === "string" && obj.en.trim().length > 0, `${label}.en empty`);
}

const today = new Date().toISOString().slice(0, 10);
const [ty, tm, td] = today.split("-").map(Number);
const weekday = new Date(Date.UTC(ty, tm - 1, td)).getUTCDay();
const monday = new Date(Date.UTC(ty, tm - 1, td - ((weekday + 6) % 7))).toISOString().slice(0, 10);
const sunday = new Date(Date.UTC(ty, tm - 1, td - ((weekday + 6) % 7) + 6)).toISOString().slice(0, 10);
const currentMonth = today.slice(0, 7);

// 1. Weekly API
const weekly = await getJson("/api/horoscope/weekly");
check("weekly API returns 200 with Monday–Sunday sky and 12 forecasts", () => {
  assert.equal(weekly.status, 200);
  const { sky, forecasts } = weekly.data;
  assert.equal(sky.weekStart, monday);
  assert.equal(sky.weekEnd, sunday);
  assert.ok(sky.moonSigns.length >= 2);
  assert.equal(forecasts.length, 12);
  for (const f of forecasts) {
    assert.ok(f.focus >= 1 && f.focus <= 5);
    assert.ok(["flow", "steady", "reset"].includes(f.theme));
    assert.ok(f.primaryHouse >= 1 && f.primaryHouse <= 12);
    assertBilingual(f.anchor, `${f.sign}.anchor`);
    assertBilingual(f.event, `${f.sign}.event`);
    assertBilingual(f.action, `${f.sign}.action`);
  }
});

const weeklyAgain = await getJson("/api/horoscope/weekly");
check("weekly API is deterministic across requests", () => {
  assert.deepEqual(weeklyAgain.data, weekly.data);
});

const weeklyBad = await getJson("/api/horoscope/weekly?week=2020-01-01");
check("weekly API rejects out-of-range dates with 400", () => {
  assert.equal(weeklyBad.status, 400);
  assert.equal(weeklyBad.data.error, "WEEK_OUT_OF_RANGE");
});

// Lookback window parity with the page selector: current week + 11 past = 12 weeks.
const weekOrdinal = (d) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 86400000);
const boundaryWeek = new Date((weekOrdinal(monday) - 11 * 7) * 86400000).toISOString().slice(0, 10);
const beyondWeek = new Date((weekOrdinal(monday) - 12 * 7) * 86400000).toISOString().slice(0, 10);
const weeklyEdge = await getJson(`/api/horoscope/weekly?week=${boundaryWeek}`);
const weeklyBeyond = await getJson(`/api/horoscope/weekly?week=${beyondWeek}`);
check("weekly lookback window matches page selector (12 weeks inclusive)", () => {
  assert.equal(weeklyEdge.status, 200, `week ${boundaryWeek} should be allowed`);
  assert.equal(weeklyEdge.data.sky.weekStart, boundaryWeek);
  assert.equal(weeklyBeyond.status, 400, `week ${beyondWeek} should be rejected`);
  assert.equal(weeklyBeyond.data.error, "WEEK_OUT_OF_RANGE");
});

const weeklySameWeek = await getJson(`/api/horoscope/weekly?week=${today}`);
check("weekly API normalizes any day in the week to the same Monday", () => {
  assert.equal(weeklySameWeek.data.sky.weekStart, weekly.data.sky.weekStart);
  assert.deepEqual(weeklySameWeek.data.forecasts, weekly.data.forecasts);
});

// 2. Monthly API
const monthly = await getJson(`/api/horoscope/monthly?month=${currentMonth}`);
check("monthly API returns 200 with exact new/full Moon, Sun ingress and 12 forecasts", () => {
  assert.equal(monthly.status, 200);
  const { sky, forecasts } = monthly.data;
  assert.equal(sky.month, currentMonth);
  if (currentMonth === "2026-12") {
    assert.equal(sky.newMoonDate, "2026-12-09");
    assert.equal(sky.fullMoonDate, "2026-12-24");
    assert.equal(sky.sunIngressDate, "2026-12-21");
    assert.equal(sky.sunIngressSign, "capricorn");
  }
  assert.ok(sky.newMoonDate.startsWith(currentMonth));
  assert.ok(sky.fullMoonDate.startsWith(currentMonth));
  assert.equal(sky.segments.length, 5);
  assert.equal(sky.segments[0].label, "1–5");
  assert.equal(sky.segments[4].endDate, `${currentMonth}-${String(sky.days).padStart(2, "0")}`);
  assert.equal(forecasts.length, 12);
  for (const f of forecasts) {
    assert.ok(f.focus >= 1 && f.focus <= 5);
    assert.ok(f.primaryHouse >= 1 && f.primaryHouse <= 12);
    assertBilingual(f.anchor, `${f.sign}.anchor`);
    assertBilingual(f.event, `${f.sign}.event`);
    assertBilingual(f.action, `${f.sign}.action`);
    assert.equal(f.segments.length, 5);
    for (const seg of f.segments) {
      assertBilingual(seg.anchor, `${f.sign}.segment.anchor`);
      assertBilingual(seg.note, `${f.sign}.segment.note`);
    }
  }
});

const monthlyAgain = await getJson(`/api/horoscope/monthly?month=${currentMonth}`);
check("monthly API is deterministic across requests", () => {
  assert.deepEqual(monthlyAgain.data, monthly.data);
});

const monthlyBad = await getJson("/api/horoscope/monthly?month=2026-13");
check("monthly API rejects invalid month with 400", () => {
  assert.equal(monthlyBad.status, 400);
  assert.equal(monthlyBad.data.error, "INVALID_MONTH");
});

// Lookback window parity with the page selector: current month + 11 past = 12 months.
const monthOrdinalOf = (m) => {
  const [y, mm] = m.split("-").map(Number);
  return y * 12 + (mm - 1);
};
const monthStrOf = (o) => `${Math.floor(o / 12)}-${String((o % 12) + 1).padStart(2, "0")}`;
const currentMonthOrdinal = monthOrdinalOf(currentMonth);
const monthlyEdge = await getJson(`/api/horoscope/monthly?month=${monthStrOf(currentMonthOrdinal - 11)}`);
const monthlyBeyond = await getJson(`/api/horoscope/monthly?month=${monthStrOf(currentMonthOrdinal - 12)}`);
check("monthly lookback window matches page selector (12 months inclusive)", () => {
  assert.equal(monthlyEdge.status, 200, `${monthStrOf(currentMonthOrdinal - 11)} should be allowed`);
  assert.equal(monthlyEdge.data.sky.month, monthStrOf(currentMonthOrdinal - 11));
  assert.equal(monthlyBeyond.status, 400, `${monthStrOf(currentMonthOrdinal - 12)} should be rejected`);
  assert.equal(monthlyBeyond.data.error, "MONTH_OUT_OF_RANGE");
});

// 3. Privacy: no birth data, names, coordinates or IP in responses
check("period APIs expose only computed sky and reading fields", () => {
  const raw = JSON.stringify({ weekly: weekly.data, monthly: monthly.data });
  for (const forbidden of ["birthDate", "birthTime", "birthPlace", "latitude", "email", "userAgent", "198.51.100.77"]) {
    assert.ok(!raw.includes(forbidden), `unexpected field ${forbidden}`);
  }
});

// 4. Pages and SEO
for (const path of ["/en/horoscope/weekly", "/zh/horoscope/weekly", "/en/horoscope/monthly", "/zh/horoscope/monthly"]) {
  const page = await getText(path);
  check(`${path} renders 12 signs, tabs, method note and canonical`, () => {
    assert.equal(page.status, 200);
    assert.ok(!page.text.includes("Coming Soon") && !page.text.includes("即将上线"));
    assert.ok(!page.text.includes("项目预览版") && !page.text.includes("Project preview"));
    for (const sign of ["aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"]) {
      assert.ok(page.text.includes(`id="${sign}"`), `missing ${sign}`);
    }
    assert.ok(page.text.includes("/horoscope/weekly") && page.text.includes("/horoscope/monthly"));
    assert.ok(page.text.includes(`rel="canonical" href="${BASE}${path}"`), "canonical mismatch");
  });
}

const sitemap = await getText("/sitemap.xml");
check("sitemap includes weekly and monthly for both locales with hreflang", () => {
  assert.equal(sitemap.status, 200);
  for (const loc of ["/en/horoscope/weekly", "/zh/horoscope/weekly", "/en/horoscope/monthly", "/zh/horoscope/monthly"]) {
    assert.ok(sitemap.text.includes(`<loc>${BASE}${loc}</loc>`), `missing ${loc}`);
  }
  assert.ok(sitemap.text.includes("xhtml:link"));
});

// 5. Campaign source normalization and new anonymous events
const loader = join(tmpdir(), "vorunea-periods-loader.mjs");
writeFileSync(
  loader,
  `import { pathToFileURL } from "node:url";
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    return nextResolve(pathToFileURL(${JSON.stringify(ROOT + "/src/")} + specifier.slice(2) + ".ts").href, context);
  }
  if (specifier.startsWith(".") && !specifier.endsWith(".ts") && !specifier.endsWith(".js")) {
    return nextResolve(specifier + ".ts", context);
  }
  return nextResolve(specifier, context);
}`
);
const script = `
  const m = await import(${JSON.stringify("file://" + ROOT + "/src/lib/analytics.ts")});
  const cases = [
    ["youtube", "youtube"], ["yt_shorts", "yt_shorts"], ["ytshort", "yt_shorts"], ["instagram", "instagram"],
    ["tiktok", "tiktok"], ["facebook", "facebook"], ["pinterest", "pinterest"],
    ["fb", "facebook"], ["meta", "facebook"], ["google", "google"], ["referral", "referral_other"], ["", "direct"],
  ];
  for (const [input, expected] of cases) {
    if (m.normalizeSource(input) !== expected) throw new Error(input + " -> " + m.normalizeSource(input));
  }
  for (const e of ["horoscope_daily_visit", "horoscope_weekly_visit", "horoscope_monthly_visit"]) {
    if (!m.EVENT_NAMES.includes(e)) throw new Error("missing event " + e);
  }
  console.log("period-analytics-ok");
`;
const out = execFileSync(process.execPath, ["--experimental-strip-types", "--loader", loader, "--input-type=module", "-e", script], {
  cwd: ROOT,
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
});
check("analytics recognizes Facebook UTM and period visit events", () => {
  assert.ok(out.includes("period-analytics-ok"));
});

// 9. Focus score regression: exact fixture week + ruler-aspect consistency + star rendering.
const focusScript = `
  const pr = await import(${JSON.stringify("file://" + ROOT + "/src/features/horoscope/period-reading.ts")});
  const zd = await import(${JSON.stringify("file://" + ROOT + "/src/features/zodiac/data.ts")});
  const ORDER = ["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"];
  const HARMONIOUS = new Set(["conjunction", "sextile", "trine"]);
  const lines = [];

  // Fixture week (manually audited 2026-12-28): exact focus per sign must stay stable.
  const fixtureSky = pr.computeWeeklySky("2026-12-28");
  const fixtureFocus = ORDER.map((s) => pr.computeWeeklySignForecast(fixtureSky, s).focus);
  lines.push("FIXTURE " + JSON.stringify(fixtureFocus));

  // Ruler-aspect consistency: focus must equal clamp(1..5, 3 + harmonious - tense)
  // recomputed from the published notableAspects — for the fixture week and the current week.
  for (const [label, sky] of [["fixture", fixtureSky], ["current", pr.computeWeeklySky()]]) {
    for (const s of ORDER) {
      const ruler = zd.ZODIAC_PROFILES[s].ruler;
      const rulerAspects = sky.notableAspects.filter((a) => a.a === ruler || a.b === ruler);
      const harmonious = rulerAspects.filter((a) => HARMONIOUS.has(a.type)).length;
      const tense = rulerAspects.length - harmonious;
      const expected = Math.max(1, Math.min(5, 3 + harmonious - tense));
      const got = pr.computeWeeklySignForecast(sky, s).focus;
      if (expected !== got) lines.push("MISMATCH " + label + " " + s + " expected " + expected + " got " + got);
    }
  }

  // Bilingual distinctness on the fixture week.
  const dup = ORDER.filter((s) => {
    const f = pr.computeWeeklySignForecast(fixtureSky, s);
    return !f.anchor.zh || !f.anchor.en || f.anchor.zh === f.anchor.en;
  });
  if (dup.length) lines.push("BILINGUAL " + dup.join(","));
  console.log(lines.join("\\n"));
`;
const focusOut = execFileSync(process.execPath, ["--experimental-strip-types", "--loader", loader, "--input-type=module", "-e", focusScript], {
  cwd: ROOT,
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
});
check("weekly focus fixture week matches audited exact scores", () => {
  const line = focusOut.split("\n").find((l) => l.startsWith("FIXTURE "));
  assert.ok(line, "fixture line missing");
  assert.deepEqual(JSON.parse(line.slice("FIXTURE ".length)), [4, 2, 4, 3, 4, 4, 2, 3, 2, 2, 3, 3]);
});
check("weekly focus equals clamp of ruler harmonious/tense aspects in notableAspects", () => {
  assert.ok(!focusOut.includes("MISMATCH"), focusOut);
});
check("weekly anchor prose differs between zh and en", () => {
  assert.ok(!focusOut.includes("BILINGUAL"), focusOut);
});
check("weekly page renders aria-label focus with filled and hollow stars", () => {
  const src = readFileSync(join(ROOT, "src/app/[locale]/horoscope/weekly/page.tsx"), "utf8");
  assert.ok(src.includes('aria-label={`${forecast.focus}/5`}'), "aria-label focus missing");
  assert.ok(src.includes('{step <= forecast.focus ? "✦" : "✧"}'), "filled/hollow star glyph missing");
  assert.ok(!src.includes("opacity-25"), "dimmed-star opacity should be gone");
  assert.ok(src.includes("FOCUS_STEPS = [1, 2, 3, 4, 5]"), "focus steps missing");
});

console.log(`\nWeekly/monthly verification: ${passed} checks passed.`);
