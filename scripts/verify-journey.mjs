/**
 * Journey + metrics acceptance checks (pure logic, no server needed).
 *
 * Covers: the next-step spine rules, its bilingual copy, the device-local
 * journey store, the funnel math behind scripts/metrics-report.mjs, and the
 * wiring of every tracker/next-step card across pages.
 *
 * Run: node scripts/verify-journey.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JOURNEY_UI } from "../src/features/journey/copy.ts";
import { nextStepHref, pickNextStep } from "../src/features/journey/next-step.ts";
import { buildFeatureMetrics, formatRate, ZODIAC_SIGNS } from "../src/features/metrics/funnels.ts";

const read = (rel) => readFileSync(rel, "utf8");
let pass = 0;
const failures = [];

async function check(name, fn) {
  try {
    await fn();
    pass += 1;
    console.log(`✓ ${name}`);
  } catch (err) {
    failures.push(`${name}: ${err.message}`);
    console.error(`✗ ${name}: ${err.message}`);
  }
}

const TARGETS = ["horoscope", "daily_draw", "birth_chart", "astrologer", "career", "compatibility", "weekly", "monthly"];

await check("next step follows the spine: draw → chart → astrologer → compatibility → weekly", () => {
  const empty = { last: {}, done: {} };
  assert.deepEqual(pickNextStep("daily_draw", empty), { target: "birth_chart", secondary: "horoscope" });
  assert.deepEqual(pickNextStep("horoscope", empty), { target: "birth_chart", secondary: "daily_draw" });

  const chartOnly = { last: {}, done: { birth_chart: "2027-01-01" } };
  assert.deepEqual(pickNextStep("daily_draw", chartOnly), { target: "astrologer", secondary: "compatibility" });
  assert.deepEqual(pickNextStep("birth_chart", chartOnly), { target: "astrologer", secondary: "compatibility" });

  const chartAndAi = { last: {}, done: { birth_chart: "2027-01-01", astrologer: "2027-01-02" } };
  assert.deepEqual(pickNextStep("daily_draw", chartAndAi), { target: "compatibility", secondary: "astrologer" });
  assert.deepEqual(pickNextStep("astrologer", chartAndAi), { target: "career", secondary: "compatibility" });

  const all = {
    last: {},
    done: { birth_chart: "2027-01-01", astrologer: "2027-01-02", compatibility: "2027-01-03", horoscope: "2027-01-04" },
  };
  assert.deepEqual(pickNextStep("daily_draw", all), { target: "weekly", secondary: null });
  assert.deepEqual(pickNextStep("horoscope", all), { target: "daily_draw", secondary: null });
  assert.deepEqual(pickNextStep("weekly", all), { target: "daily_draw", secondary: "career" });
  assert.deepEqual(pickNextStep("monthly", all), { target: "daily_draw", secondary: "career" });
  assert.deepEqual(pickNextStep("article", empty), { target: "birth_chart", secondary: "daily_draw" });

  // Secondary never repeats the primary target.
  for (const current of ["daily_draw", "horoscope", "birth_chart", "astrologer", "compatibility", "weekly", "monthly", "article"]) {
    for (const journey of [empty, chartOnly, chartAndAi, all]) {
      const step = pickNextStep(current, journey);
      assert.ok(TARGETS.includes(step.target), `${current} → unknown target ${step.target}`);
      if (step.secondary) assert.notEqual(step.secondary, step.target, `${current} secondary repeats target`);
    }
  }
});

await check("next step links carry the cross_next campaign tag", () => {
  for (const target of TARGETS) {
    const href = nextStepHref(target);
    assert.ok(href.startsWith("/"), `${target} href must be site-relative`);
    assert.ok(href.includes(`utm_campaign=cross_next_${target}`), `${target} missing campaign tag`);
  }
  assert.equal(nextStepHref("birth_chart"), "/birth-chart?utm_campaign=cross_next_birth_chart");
  assert.equal(nextStepHref("astrologer"), "/ai-astrologer?utm_campaign=cross_next_astrologer");
  assert.equal(nextStepHref("compatibility"), "/compatibility?utm_campaign=cross_next_compatibility");
  assert.equal(nextStepHref("career"), "/birth-chart?utm_campaign=cross_next_career#career-view");
});

await check("next-step copy is native in both locales and never predicts", () => {
  const banned = [/一定会/g, /注定/, /肯定会/, /definitely/i, /guaranteed/i, /will happen/i];
  for (const loc of ["zh", "en"]) {
    const ui = JOURNEY_UI[loc];
    assert.ok(ui.eyebrow.length > 1);
    assert.ok(ui.resume.title.length > 4 && ui.resume.body.length > 10);
    for (const target of TARGETS) {
      const copy = ui.targets[target];
      assert.ok(copy.title.length > 4, `${loc}.${target} title too short`);
      assert.ok(copy.body.length > 20, `${loc}.${target} body too short`);
      assert.ok(copy.cta.length > 2, `${loc}.${target} cta too short`);
      assert.ok(ui.short[target].length > 2, `${loc}.${target} short label`);
      const joined = `${copy.title} ${copy.body} ${copy.cta}`;
      if (loc === "zh") assert.match(joined, /[\u4e00-\u9fff]/, `${loc}.${target} missing Chinese`);
      else assert.doesNotMatch(joined, /[\u4e00-\u9fff]/, `${loc}.${target} has CJK`);
      for (const re of banned) assert.ok(!re.test(joined), `${loc}.${target} predicts: ${re}`);
    }
  }
});

await check("journey copy stays out of the 517 leaf-key message contract", () => {
  const zh = JSON.parse(read("messages/zh.json"));
  const en = JSON.parse(read("messages/en.json"));
  const leaves = (obj) =>
    Object.entries(obj).flatMap(([k, v]) =>
      v && typeof v === "object" ? leaves(v).map((p) => `${k}.${p}`) : [k]
    );
  assert.equal(leaves(zh).length, 517);
  assert.equal(leaves(en).length, 517);
});

await check("journey store is device-local, date-guarded and never stores birth data", async () => {
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => void store.set(k, String(v)),
      removeItem: (k) => void store.delete(k),
    },
  };
  const mem = await import("../src/lib/journey-store.ts");
  assert.deepEqual(mem.readJourney(), { last: {}, done: {} });
  assert.equal(mem.markJourneyVisit("daily_draw", "2027-01-04").previous, null);
  assert.equal(mem.markJourneyVisit("daily_draw", "2027-01-04").previous, null, "same day is not a return");
  const back = mem.markJourneyVisit("daily_draw", "2027-01-05");
  assert.equal(back.previous, "2027-01-04");
  assert.equal(back.daysAgo, 1);
  const later = mem.markJourneyVisit("daily_draw", "2027-01-09");
  assert.equal(later.daysAgo, 4);
  mem.markJourneyStep("birth_chart", "2027-01-05");
  const state = mem.readJourney();
  assert.equal(state.done.birth_chart, "2027-01-05");
  assert.equal(state.last.daily_draw, "2027-01-09");
  assert.equal(mem.hasJourneyProgress(state), true);
  const raw = store.get(mem.JOURNEY_KEY);
  assert.ok(raw && raw.length < 400, "journey blob should stay tiny");
  // Keys are feature names only; no birth date, coordinates, time or name ever lands here.
  assert.deepEqual(Object.keys(JSON.parse(raw)), ["last", "done"]);
  assert.ok(!/1990|"lat"|"lon"|"name"|"time"|"birthDate"/i.test(raw), "journey store must not hold birth data");
  // Malformed / future-looking values are dropped, never trusted.
  store.set(mem.JOURNEY_KEY, JSON.stringify({ last: { daily_draw: "yesterday", horoscope: "1999-01-01" }, done: [] }));
  assert.deepEqual(mem.readJourney(), { last: {}, done: {} });
  delete globalThis.window;
});

const SNAPSHOT = {
  from: "2027-01-01",
  to: "2027-01-03",
  total: 500,
  byEvent: {
    daily_card_view: 100,
    daily_card_complete: 60,
    daily_card_redraw: 15,
    share_created: 10,
    horoscope_daily_visit: 80,
    horoscope_sign_selected: 50,
    horoscope_interaction_click: 20,
    horoscope_history_view: 8,
    horoscope_weekly_visit: 3,
    horoscope_monthly_visit: 2,
    birth_chart_view: 30,
    birth_chart_start: 12,
    chart_generated: 9,
    chart_to_astrologer: 4,
    compatibility_view: 10,
    compatibility_start: 5,
    compatibility_generated: 4,
    astrologer_view: 20,
    reading_generated: 12,
    astrologer_question: 5,
    next_step_click: 16,
    return_visit: 12,
  },
  byEventDetail: {
    "share_created|daily_card": 9,
    "share_created|compatibility": 1,
    "return_visit|daily_draw_d1": 7,
    "return_visit|daily_draw_dn": 2,
    "return_visit|astrologer": 3,
    "horoscope_sign_selected|aries": 10,
    "horoscope_sign_selected|taurus": 20,
    "horoscope_sign_selected|scorpio": 20,
    "next_step_click|birth_chart": 9,
    "next_step_click|astrologer": 7,
  },
  byDayEvent: {
    "2027-01-01|daily_card_complete": 20,
    "2027-01-02|daily_card_complete": 20,
    "2027-01-03|daily_card_complete": 20,
  },
};

await check("funnels compute the five feature groups with explicit bases", () => {
  const result = buildFeatureMetrics(SNAPSHOT);
  const byId = Object.fromEntries(result.features.map((f) => [f.id, f]));
  const row = (feature, key) => byId[feature].rows.find((r) => r.key === key);

  // 每日星签
  assert.equal(row("daily_draw", "first_rate").rate, 60 / 100);
  assert.equal(row("daily_draw", "redraw_rate").rate, 15 / 60);
  assert.equal(row("daily_draw", "share_rate").rate, 9 / 60);
  // prev-day base: complete(12-31)=0 + complete(01-01)=20 + complete(01-02)=20
  assert.equal(row("daily_draw", "next_day_return_rate").base, 40);
  assert.equal(row("daily_draw", "next_day_return_rate").rate, 7 / 40);
  assert.equal(row("daily_draw", "return_later").value, 2);

  // 每日运势
  assert.equal(row("horoscope", "sign_rate").rate, 50 / 80);
  assert.equal(row("horoscope", "interaction_rate").rate, 20 / 80);
  assert.equal(row("horoscope", "history_rate").rate, 8 / 80);
  assert.equal(row("horoscope", "weekly_monthly").value, 5);

  // 出生星盘
  assert.equal(row("birth_chart", "start_rate").rate, 12 / 30);
  assert.equal(row("birth_chart", "success_rate").rate, 9 / 12);
  assert.equal(row("birth_chart", "to_astrologer_rate").rate, 4 / 9);

  // 爱情合盘
  assert.equal(row("compatibility", "start_rate").rate, 5 / 10);
  assert.equal(row("compatibility", "success_rate").rate, 4 / 5);
  assert.equal(row("compatibility", "share_rate").rate, 1 / 4);

  // AI 占星师
  assert.equal(row("astrologer", "reading_rate").rate, 12 / 20);
  assert.equal(row("astrologer", "question_rate").rate, 5 / 12);
  assert.equal(row("astrologer", "return_rate").rate, 3 / 20);
});

await check("sign distribution covers all twelve signs and sums to the selection total", () => {
  const result = buildFeatureMetrics(SNAPSHOT);
  assert.equal(result.signDistribution.length, 12);
  assert.deepEqual(result.signDistribution.map((s) => s.sign), [...ZODIAC_SIGNS]);
  const total = result.signDistribution.reduce((sum, s) => sum + s.count, 0);
  assert.equal(total, 50);
  const aries = result.signDistribution.find((s) => s.sign === "aries");
  assert.equal(aries.share, 10 / 50);
  const shareSum = result.signDistribution.reduce((sum, s) => sum + (s.share ?? 0), 0);
  assert.ok(Math.abs(shareSum - 1) < 1e-9, "shares must sum to 1");
});

await check("ranking puts the most-completed feature first and reports next-step clicks", () => {
  const result = buildFeatureMetrics(SNAPSHOT);
  assert.equal(result.ranking[0].id, "daily_draw");
  assert.equal(result.ranking[0].completions, 60);
  assert.equal(result.ranking[0].shares, 9);
  assert.equal(result.ranking[0].returns, 9);
  assert.deepEqual(result.nextStepClicks, [
    { target: "birth_chart", count: 9 },
    { target: "astrologer", count: 7 },
  ]);
});

await check("an empty period yields null rates instead of NaN or fake zeros", () => {
  const empty = buildFeatureMetrics({ from: "2027-01-01", to: "2027-01-01", total: 0, byEvent: {}, byEventDetail: {} });
  for (const feature of empty.features) {
    for (const row of feature.rows) {
      assert.equal(row.value, 0);
      if (row.base !== null) assert.equal(row.rate, null, `${feature.id}.${row.key} should be null`);
    }
  }
  assert.equal(formatRate(null), "—");
  assert.equal(formatRate(0.625), "62.5%");
  assert.equal(empty.signDistribution.every((s) => s.share === null), true);
  assert.equal(empty.nextStepClicks.length, 0);
});

await check("every feature page mounts its visit tracker and next-step card", () => {
  const files = {
    drawPage: read("src/app/[locale]/daily-draw/page.tsx"),
    horoscope: read("src/app/[locale]/horoscope/page.tsx"),
    weekly: read("src/app/[locale]/horoscope/weekly/page.tsx"),
    monthly: read("src/app/[locale]/horoscope/monthly/page.tsx"),
    chartPage: read("src/app/[locale]/birth-chart/page.tsx"),
    compatPage: read("src/app/[locale]/compatibility/page.tsx"),
    astroPage: read("src/app/[locale]/ai-astrologer/page.tsx"),
    article: read("src/app/[locale]/journal/[slug]/page.tsx"),
    home: read("src/app/[locale]/page.tsx"),
    panel: read("src/components/astrology/DailyDrawPanel.tsx"),
    chartForm: read("src/components/astrology/BirthChartForm.tsx"),
    compatForm: read("src/components/astrology/CompatibilityForm.tsx"),
    astroPanel: read("src/components/astrology/AstrologerPanel.tsx"),
    picker: read("src/components/astrology/DailySignPicker.tsx"),
    actionPanel: read("src/components/astrology/DailyActionPanel.tsx"),
    platformRow: read("src/components/astrology/SharePlatformRow.tsx"),
  };

  // Visit tracking + return visits
  assert.ok(files.drawPage.includes('<JourneyVisitTracker feature="daily_draw" />'));
  assert.ok(files.horoscope.includes('<JourneyVisitTracker feature="horoscope" />'));
  assert.ok(files.chartPage.includes('<JourneyVisitTracker feature="birth_chart" />'));
  assert.ok(files.compatPage.includes('<JourneyVisitTracker feature="compatibility" />'));
  assert.ok(files.astroPage.includes('<JourneyVisitTracker feature="astrologer" />'));
  assert.ok(files.drawPage.includes('<PageVisitTracker event="daily_card_view" />'));
  assert.ok(read("src/components/astrology/DailyDrawPanel.tsx").includes("markJourneyStep(\"daily_draw\""));

  // View events for the two tools that had no denominator before
  assert.ok(files.chartPage.includes('<PageVisitTracker event="birth_chart_view" />'));
  assert.ok(files.compatPage.includes('<PageVisitTracker event="compatibility_view" />'));
  assert.ok(files.astroPage.includes('<PageVisitTracker event="astrologer_view" />'));

  // Next-step card everywhere on the spine
  assert.ok(files.panel.includes('current="daily_draw"'));
  assert.ok(files.horoscope.includes('current="horoscope"'));
  assert.ok(files.weekly.includes('current="weekly"'));
  assert.ok(files.monthly.includes('current="monthly"'));
  assert.ok(files.chartForm.includes('current="birth_chart"'));
  assert.ok(files.compatForm.includes('current="compatibility"'));
  assert.ok(files.astroPanel.includes('current="astrologer"'));
  assert.ok(files.article.includes('current="article"'));
  assert.ok(files.home.includes("<JourneyResume locale={lang} />"));

  // Interaction + funnel events
  assert.ok(files.panel.includes('trackEvent("daily_card_redraw")'));
  assert.ok(files.panel.includes('trackEvent("daily_card_complete")'));
  assert.ok(files.picker.includes('trackEvent("horoscope_sign_selected", null, null, id)'));
  assert.ok(files.actionPanel.includes('trackEvent("horoscope_interaction_click", null, null, `evening_${index}`)'));
  assert.ok(files.horoscope.includes('event="horoscope_history_view"'));
  assert.ok(files.chartForm.includes('trackEvent("chart_to_astrologer"'));
  assert.ok(files.chartForm.includes("writeStoredSign(chartResult.chart.sunSign)"));
  assert.ok(files.astroPanel.includes('trackEvent("astrologer_question")'));

  // Share surfaces are attributed per feature
  assert.ok(files.platformRow.includes("detail?: string"));
  assert.ok(files.panel.includes('detail="daily_card"'));
  assert.ok(read("src/components/astrology/ShareChartButtons.tsx").includes('detail="chart"'));
  assert.ok(read("src/components/astrology/ShareCompatibilityButtons.tsx").includes('detail="compatibility"'));
  assert.ok(read("src/components/astrology/CompatibilityQuestionCard.tsx").includes('detail="compatibility"'));
});

await check("the metrics report script reads the same funnel module", () => {
  const script = read("scripts/metrics-report.mjs");
  assert.ok(script.includes('from "../src/features/metrics/funnels.ts"'));
  assert.ok(script.includes("buildFeatureMetrics(snapshot)"));
  assert.ok(script.includes("/api/events?days="));
});

console.log(`\nJOURNEY_PASSED ${pass}`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
