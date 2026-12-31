/**
 * Traffic attribution acceptance checks (UTM/referrer → source & campaign,
 * page ids, entry/page-view events, traffic metrics, wiring and UTM generator).
 *
 * Run: node --import ./scripts/ts-alias-register.mjs scripts/verify-attribution.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ALLOWED_DETAILS,
  ALLOWED_SOURCES,
  EVENT_NAMES,
  captureUtmFromUrl,
  normalizeSource,
  readUtmSession,
  resolveCampaign,
  sourceFromReferrer,
} from "../src/lib/analytics.ts";
import { PAGE_IDS, pageIdFromPath } from "../src/features/attribution/pages.ts";
import { buildFeatureMetrics } from "../src/features/metrics/funnels.ts";
import { CONVERSION_EVENTS, buildTrafficMetrics } from "../src/features/metrics/traffic.ts";

const read = (rel) => readFileSync(resolve(rel), "utf8");
let pass = 0;
const failures = [];
const check = async (name, fn) => {
  try {
    await fn();
    pass += 1;
    console.log(`✓ ${name}`);
  } catch (err) {
    failures.push(`${name}: ${err.message}`);
    console.error(`✗ ${name}: ${err.message}`);
  }
};

await check("the 10 requested growth actions all map to whitelisted events", () => {
  const requested = {
    horoscope_view: "horoscope_daily_visit",
    zodiac_select: "horoscope_sign_selected",
    daily_draw_start: "daily_card_start",
    daily_draw_complete: "daily_card_complete",
    daily_draw_share: "share_created",
    birth_chart_start: "birth_chart_start",
    birth_chart_complete: "chart_generated",
    compatibility_complete: "compatibility_generated",
    ai_chat_start: "astrologer_start",
    ai_chat_message: "astrologer_question",
  };
  for (const [want, actual] of Object.entries(requested)) {
    assert.ok(EVENT_NAMES.includes(actual), `${want} → ${actual} missing`);
  }
  for (const e of ["session_entry", "site_view"]) {
    assert.ok(EVENT_NAMES.includes(e), `missing ${e}`);
  }
});

await check("sources cover social, search, email, referrals and direct", () => {
  const expected = [
    "youtube",
    "yt_shorts",
    "instagram",
    "tiktok",
    "facebook",
    "pinterest",
    "google",
    "bing",
    "search_other",
    "x",
    "reddit",
    "email",
    "referral_other",
    "qr",
    "qa",
    "direct",
  ];
  for (const s of expected) assert.ok(ALLOWED_SOURCES.includes(s), `missing ${s}`);
  // Page ids used as detail labels must be inside the closed enum too.
  for (const p of PAGE_IDS) assert.ok(ALLOWED_DETAILS.includes(p), `page id ${p} not in ALLOWED_DETAILS`);
});

await check("normalizeSource handles utm_medium=shorts and the new search/referral sources", () => {
  assert.equal(normalizeSource("youtube", "shorts"), "yt_shorts");
  assert.equal(normalizeSource("youtube", "video"), "youtube");
  assert.equal(normalizeSource("yt_shorts"), "yt_shorts");
  assert.equal(normalizeSource("instagram", "reels"), "instagram");
  assert.equal(normalizeSource("tiktok", "video"), "tiktok");
  assert.equal(normalizeSource("facebook", "social"), "facebook");
  assert.equal(normalizeSource("pinterest", "pin"), "pinterest");
  assert.equal(normalizeSource("google"), "google");
  assert.equal(normalizeSource("bing"), "bing");
  assert.equal(normalizeSource("duckduckgo"), "search_other");
  assert.equal(normalizeSource("twitter"), "x");
  assert.equal(normalizeSource("x"), "x");
  assert.equal(normalizeSource("reddit"), "reddit");
  assert.equal(normalizeSource("newsletter"), "email");
  assert.equal(normalizeSource("referral"), "referral_other");
  assert.equal(normalizeSource("partner_site"), "referral_other");
  assert.equal(normalizeSource("qr"), "qr");
  assert.equal(normalizeSource("qrcode"), "qr");
  assert.equal(normalizeSource("qa"), "qa");
  assert.equal(normalizeSource("internal"), "qa");
  assert.equal(normalizeSource(""), "direct");
  assert.equal(normalizeSource("evil<script>"), "direct");
});

await check("sourceFromReferrer maps external hosts and ignores same-site or empty referrers", () => {
  assert.equal(sourceFromReferrer("https://www.google.com/search?q=aries"), "google");
  assert.equal(sourceFromReferrer("https://www.google.co.uk/"), "google");
  assert.equal(sourceFromReferrer("https://www.bing.com/search?q=zodiac"), "bing");
  assert.equal(sourceFromReferrer("https://duckduckgo.com/"), "search_other");
  assert.equal(sourceFromReferrer("https://www.youtube.com/watch?v=abc"), "youtube");
  assert.equal(sourceFromReferrer("https://youtu.be/abc"), "youtube");
  assert.equal(sourceFromReferrer("https://www.instagram.com/"), "instagram");
  assert.equal(sourceFromReferrer("https://www.tiktok.com/@x/video/1"), "tiktok");
  assert.equal(sourceFromReferrer("https://l.facebook.com/l.php?u=x"), "facebook");
  assert.equal(sourceFromReferrer("https://www.pinterest.com/pin/1/"), "pinterest");
  assert.equal(sourceFromReferrer("https://x.com/user/status/1"), "x");
  assert.equal(sourceFromReferrer("https://www.reddit.com/r/astrology/"), "reddit");
  assert.equal(sourceFromReferrer("https://someblog.example/post"), "referral_other");
  assert.equal(sourceFromReferrer("https://vorunea.com/en"), null);
  assert.equal(sourceFromReferrer(""), null);
  assert.equal(sourceFromReferrer("not a url"), null);
});

await check("resolveCampaign merges utm_campaign + utm_content into one readable label", () => {
  assert.equal(resolveCampaign("we_need_to_talk", "video_01"), "we_need_to_talk_video_01");
  assert.equal(resolveCampaign("pin_aries", null), "pin_aries");
  assert.equal(resolveCampaign(null, "video_02"), "video_02");
  assert.equal(resolveCampaign("", ""), "none");
  assert.equal(resolveCampaign("Has Space", "video_01"), "video_01");
  const longCampaign = "a".repeat(34);
  assert.equal(resolveCampaign(longCampaign, "video_01"), longCampaign, "too-long pair falls back to campaign");
});

await check("captureUtmFromUrl: UTM first, referrer second, nothing third; stored per tab", () => {
  const store = new Map();
  const sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  const g = globalThis;
  const prevWindow = g.window;
  const prevDocument = g.document;
  const run = (search, referrer) => {
    g.window = { location: { search }, sessionStorage };
    g.document = { referrer };
    return captureUtmFromUrl();
  };
  try {
    const tagged = run("?utm_source=youtube&utm_medium=shorts&utm_campaign=we_need_to_talk&utm_content=video_01", "");
    assert.deepEqual(tagged, { source: "yt_shorts", campaign: "we_need_to_talk_video_01" });
    assert.deepEqual(readUtmSession(), tagged);

    store.clear();
    const referred = run("", "https://www.google.com/search?q=aries");
    assert.deepEqual(referred, { source: "google", campaign: "none" });
    assert.deepEqual(readUtmSession(), referred);

    store.clear();
    assert.equal(run("", ""), null, "no UTM, no referrer → null (direct)");
    assert.equal(readUtmSession(), null);

    store.clear();
    assert.equal(run("", "https://vorunea.com/en/horoscope"), null, "internal referrer is not a source");
  } finally {
    g.window = prevWindow;
    g.document = prevDocument;
  }
});

await check("pageIdFromPath collapses every route to a closed page id", () => {
  const cases = [
    ["/", "home"],
    ["/en", "home"],
    ["/zh/", "home"],
    ["/en/daily-draw", "daily_draw"],
    ["/zh/daily-draw", "daily_draw"],
    ["/en/horoscope", "horoscope"],
    ["/en/horoscope/weekly", "weekly"],
    ["/zh/horoscope/monthly", "monthly"],
    ["/en/birth-chart", "birth_chart"],
    ["/en/compatibility", "compatibility"],
    ["/en/ai-astrologer", "astrologer"],
    ["/en/zodiac", "zodiac"],
    ["/en/zodiac/aries", "zodiac"],
    ["/en/journal/aries-season", "journal"],
    ["/en/start", "start"],
    ["/en/cosmic-calendar", "cosmic_calendar"],
    ["/en/privacy", "other"],
    ["/en/terms", "other"],
    ["/whatever", "other"],
  ];
  for (const [path, want] of cases) assert.equal(pageIdFromPath(path), want, `${path} → ${pageIdFromPath(path)}`);
});

const SNAPSHOT = {
  from: "2027-01-01",
  to: "2027-01-07",
  total: 500,
  byEvent: {
    session_entry: 100,
    site_view: 180,
    daily_card_complete: 20,
    chart_generated: 6,
    compatibility_generated: 3,
    reading_generated: 4,
    share_created: 8,
    daily_card_view: 50,
    daily_card_start: 35,
    astrologer_view: 20,
    astrologer_start: 10,
  },
  byEventDetail: {},
  bySource: { yt_shorts: 240, google: 110, direct: 100, pinterest: 50 },
  byEventSource: {
    "session_entry|yt_shorts": 40,
    "site_view|yt_shorts": 70,
    "daily_card_complete|yt_shorts": 12,
    "chart_generated|yt_shorts": 3,
    "session_entry|google": 30,
    "site_view|google": 50,
    "daily_card_complete|google": 5,
    "chart_generated|google": 2,
    "reading_generated|google": 1,
    "session_entry|direct": 20,
    "site_view|direct": 40,
    "daily_card_complete|direct": 3,
    "session_entry|pinterest": 10,
    "site_view|pinterest": 20,
    "share_created|pinterest": 4,
  },
  byEventCampaign: {
    "session_entry|none": 20,
    "session_entry|we_need_to_talk_video_01": 15,
    "site_view|we_need_to_talk_video_01": 30,
    "chart_generated|we_need_to_talk_video_01": 2,
    "session_entry|we_need_to_talk_video_02": 8,
    "session_entry|pin_aries": 6,
    "site_view|pin_aries": 10,
  },
};

await check("traffic metrics: entries share, page views and conversions per source", () => {
  const t = buildTrafficMetrics(SNAPSHOT);
  assert.equal(t.hasEntryData, true);
  assert.equal(t.entries, 100);
  assert.equal(t.untaggedEntries, 20);
  assert.equal(t.untaggedShare, 20 / 100);
  assert.deepEqual(
    t.sources.map((s) => s.source),
    ["yt_shorts", "google", "direct", "pinterest"]
  );
  const yt = t.sources[0];
  assert.equal(yt.entries, 40);
  assert.equal(yt.share, 40 / 100);
  assert.equal(yt.pageViews, 70);
  assert.equal(yt.conversions, 12 + 3, "daily_card_complete + chart_generated");
  const pin = t.sources.find((s) => s.source === "pinterest");
  assert.equal(pin.conversions, 4, "share_created counts as a key completion");
  assert.ok(t.sources.every((s) => s.label.zh.length > 0 && s.label.en.length > 0));
  // sum of shares equals 1
  assert.ok(Math.abs(t.sources.reduce((n, s) => n + (s.share ?? 0), 0) - 1) < 1e-9);
});

await check("traffic metrics: per-campaign rows keep every video separate", () => {
  const t = buildTrafficMetrics(SNAPSHOT);
  assert.deepEqual(
    t.campaigns.map((c) => c.campaign),
    ["we_need_to_talk_video_01", "we_need_to_talk_video_02", "pin_aries"]
  );
  const v1 = t.campaigns[0];
  assert.equal(v1.entries, 15);
  assert.equal(v1.pageViews, 30);
  assert.equal(v1.conversions, 2);
  assert.equal(t.campaigns.find((c) => c.campaign === "pin_aries").entries, 6);
  assert.ok(CONVERSION_EVENTS.includes("chart_generated"));
});

await check("traffic metrics: legacy snapshot without session_entry reports no entry data", () => {
  const t = buildTrafficMetrics({
    from: "2026-12-30",
    to: "2026-12-31",
    total: 142,
    byEvent: { daily_card_view: 29, daily_card_complete: 44 },
    byEventDetail: {},
    bySource: { direct: 142 },
  });
  assert.equal(t.hasEntryData, false);
  assert.equal(t.untaggedShare, null);
  assert.equal(t.entries, 0);
  assert.deepEqual(t.legacyBySource, { direct: 142 });
});

await check("funnel gains start rows for daily draw and AI astrologer", () => {
  const result = buildFeatureMetrics(SNAPSHOT);
  const row = (feature, key) => {
    const f = result.features.find((x) => x.id === feature);
    assert.ok(f, `missing feature ${feature}`);
    const r = f.rows.find((x) => x.key === key);
    assert.ok(r, `missing row ${feature}.${key}`);
    return r;
  };
  assert.equal(row("daily_draw", "start_rate").value, 35);
  assert.equal(row("daily_draw", "start_rate").rate, 35 / 50);
  assert.equal(row("astrologer", "start_rate").value, 10);
  assert.equal(row("astrologer", "start_rate").rate, 10 / 20);
});

await check("global attribution tracker is mounted in the locale layout", () => {
  const layout = read("src/app/[locale]/layout.tsx");
  assert.ok(layout.includes("SiteAttribution"));
  assert.ok(layout.includes("<SiteAttribution />"));
  const tracker = read("src/components/analytics/SiteAttribution.tsx");
  assert.ok(tracker.includes("captureUtmFromUrl()"));
  assert.ok(tracker.includes('trackEvent("session_entry"'));
  assert.ok(tracker.includes('trackEvent("site_view"'));
  assert.ok(tracker.includes("pageIdFromPath(pathname)"));
});

await check("daily_card_start and astrologer_start are wired at the intent points", () => {
  const draw = read("src/components/astrology/DailyDrawPanel.tsx");
  assert.ok(draw.includes('trackEvent("daily_card_start")'));
  assert.ok(draw.includes("nextIndex === 1"));
  const astro = read("src/components/astrology/AstrologerPanel.tsx");
  assert.ok(astro.includes('trackEvent("astrologer_start")'));
  assert.ok(astro.includes("extra.question === undefined && extra.topic === undefined"));
});

await check("event snapshot exposes source and campaign dimensions", () => {
  const store = read("src/lib/event-store.ts");
  assert.ok(store.includes("byEventSource"));
  assert.ok(store.includes("byEventCampaign"));
  assert.ok(store.includes("`${event}|${source}`"));
  assert.ok(store.includes("`${event}|${campaign}`"));
});

await check("metrics report leads with the traffic-source section", () => {
  const report = read("scripts/metrics-report.mjs");
  assert.ok(report.includes("buildTrafficMetrics"));
  assert.ok(report.includes("## 一、流量来源"));
  assert.ok(report.includes("## 二、先看排行"));
  assert.ok(report.indexOf("## 一、流量来源") < report.indexOf("## 二、先看排行"));
  assert.ok(report.includes("utm_campaign"));
});

await check("UTM plan + generator exist and generate correctly tagged links", () => {
  const dir = resolve("..", "vorunea-growth-matrix", "utm");
  assert.ok(existsSync(resolve(dir, "utm-plan.md")), "utm-plan.md missing");
  const script = resolve(dir, "utm-links.mjs");
  assert.ok(existsSync(script), "utm-links.mjs missing");
  const out = execFileSync(process.execPath, [script, "we_need_to_talk", "video_01", "/en/zodiac"], {
    encoding: "utf8",
  });
  assert.ok(out.includes("utm_source=youtube&utm_medium=shorts&utm_campaign=we_need_to_talk&utm_content=video_01"));
  assert.ok(out.includes("utm_source=tiktok&utm_medium=video&utm_campaign=we_need_to_talk&utm_content=video_01"));
  assert.ok(out.includes("utm_source=instagram&utm_medium=reels&utm_campaign=we_need_to_talk&utm_content=video_01"));
  assert.ok(out.includes("utm_source=facebook&utm_medium=social&utm_campaign=we_need_to_talk&utm_content=video_01"));
  assert.ok(out.includes("utm_source=pinterest&utm_medium=pin&utm_campaign=we_need_to_talk&utm_content=video_01"));
  assert.ok(out.includes("we_need_to_talk_video_01"));
  let failed = false;
  try {
    execFileSync(process.execPath, [script, "Bad Campaign", "video_01"], { stdio: "pipe" });
  } catch {
    failed = true;
  }
  assert.equal(failed, true, "invalid campaign slug must be rejected");
});

if (failures.length > 0) {
  console.error(`\nATTRIBUTION_FAILED ${failures.length}`);
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
}
console.log(`\nATTRIBUTION_PASSED ${pass}`);
