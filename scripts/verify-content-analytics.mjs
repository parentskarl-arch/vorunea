/**
 * Content-to-tool analytics acceptance checks (30 whitelisted events, closed detail enum, social/search/referral UTM sources).
 * Run against a live server: node scripts/verify-content-analytics.mjs
 * Set ASTRA_BASE_URL=https://vorunea.com for online checks (POST is local-only).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const LOCAL_ONLY = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(BASE);
let passed = 0;
const check = async (name, fn) => {
  await fn();
  passed += 1;
  console.log(`✓ ${name}`);
};
const read = (rel) => readFileSync(resolve(rel), "utf8");

const EXPECTED_EVENTS = [
  "start_visit",
  "horoscope_daily_visit",
  "horoscope_weekly_visit",
  "horoscope_monthly_visit",
  "chart_generated",
  "reading_generated",
  "compatibility_generated",
  "share_created",
  "profile_saved",
  "birth_chart_start",
  "compatibility_start",
  "article_view",
  "article_to_tool_click",
  "daily_card_view",
  "daily_card_complete",
  "daily_card_redraw",
  "horoscope_sign_selected",
  "horoscope_interaction_click",
  "horoscope_history_view",
  "birth_chart_view",
  "chart_to_astrologer",
  "compatibility_view",
  "astrologer_view",
  "astrologer_question",
  "next_step_click",
  "return_visit",
  "session_entry",
  "site_view",
  "daily_card_start",
  "astrologer_start",
  "career_view",
  "personal_horoscope_view",
  "feedback_up",
  "feedback_down",
];

await check("analytics whitelist contains 34 unique events", () => {
  const analytics = read("src/lib/analytics.ts");
  const block = analytics.match(/export const EVENT_NAMES = \[([\s\S]*?)\] as const;/);
  assert.ok(block, "EVENT_NAMES not found");
  const names = [...block[1].matchAll(/"([a-z_]+)"/g)].map((m) => m[1]);
  assert.equal(names.length, EXPECTED_EVENTS.length);
  assert.equal(new Set(names).size, names.length);
  for (const e of EXPECTED_EVENTS) assert.ok(names.includes(e), `missing ${e}`);
});

await check("start-of-flow events fire at most once per tab session", () => {
  const analytics = read("src/lib/analytics.ts");
  assert.ok(analytics.includes("export function trackStartOnce"));
  assert.ok(analytics.includes("startedInTab.has(name)"));
  assert.ok(analytics.includes("startedInTab.add(name)"));
});

await check("birth_chart_start is wired to first form interaction and submit", () => {
  const src = read("src/components/astrology/BirthChartForm.tsx");
  assert.ok(src.includes('trackStartOnce("birth_chart_start")'));
  assert.ok(src.includes("onChange={markStart}"));
  assert.ok(src.includes("markStart();"));
  assert.ok(src.includes('trackEvent("chart_generated")'));
});

await check("compatibility_start is wired to first form interaction and submit", () => {
  const src = read("src/components/astrology/CompatibilityForm.tsx");
  assert.ok(src.includes('trackStartOnce("compatibility_start")'));
  assert.ok(src.includes("onChange={markStart}"));
  assert.ok(src.includes("markStart();"));
  assert.ok(src.includes('trackEvent("compatibility_generated")'));
});

await check("article_view is mounted on journal entry pages", () => {
  const src = read("src/app/[locale]/journal/[slug]/page.tsx");
  assert.ok(src.includes('<PageVisitTracker event="article_view" />'));
});

await check("article_to_tool_click is wired to CTAs and inline tool links", () => {
  const link = read("src/components/astrology/TrackedToolLink.tsx");
  assert.ok(link.includes('trackEvent("article_to_tool_click")'));
  assert.ok(link.includes("export function isToolHref"));
  const entry = read("src/app/[locale]/journal/[slug]/page.tsx");
  const calendar = read("src/app/[locale]/cosmic-calendar/page.tsx");
  const body = read("src/components/astrology/JournalBody.tsx");
  assert.ok(entry.includes("<TrackedToolLink href=\"/birth-chart\""));
  assert.ok(calendar.includes("<TrackedToolLink href=\"/birth-chart\""));
  assert.ok(body.includes("isToolHref(link[2])"));
});

await check("payload stays strictly anonymous (no PII or article slug)", () => {
  const analytics = read("src/lib/analytics.ts");
  const route = read("src/app/api/events/route.ts");
  assert.ok(route.includes(".strict()"));
  const start = analytics.indexOf("const payload = JSON.stringify");
  assert.ok(start > 0);
  const payload = analytics.slice(start, start + 200);
  assert.ok(!/birth|date|time|lat|lon|slug|email|ip|ua/i.test(payload));
});

await check("daily_card_view is mounted on daily draw page and daily_card_complete on draw", () => {
  const page = read("src/app/[locale]/daily-draw/page.tsx");
  const panel = read("src/components/astrology/DailyDrawPanel.tsx");
  assert.ok(page.includes('<PageVisitTracker event="daily_card_view" />'));
  assert.ok(panel.includes('trackEvent("daily_card_complete")'));
});

await check("social, search, email and referral sources are accepted as anonymous UTM sources", () => {
  const analytics = read("src/lib/analytics.ts");
  const block = analytics.match(/export const ALLOWED_SOURCES = \[([\s\S]*?)\] as const;/);
  assert.ok(block, "ALLOWED_SOURCES not found");
  const sources = [...block[1].matchAll(/"([a-z_]+)"/g)].map((m) => m[1]);
  for (const s of [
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
  ]) {
    assert.ok(sources.includes(s), `missing source ${s}`);
  }
  for (const needle of ['s.includes("instagram")', 's.includes("tiktok")', 's.includes("pinterest")', 's.includes("google")', 's === "qr"']) {
    assert.ok(analytics.includes(needle), `missing normalizeSource rule ${needle}`);
  }
  assert.ok(analytics.includes("export function sourceFromReferrer"), "missing referrer fallback");
  assert.ok(analytics.includes("export function resolveCampaign"), "missing utm_content merge");
});

await check("event store validates against the same 30-name whitelist and the detail enum", () => {
  const store = read("src/lib/event-store.ts");
  assert.ok(store.includes("EVENT_NAMES"));
  assert.ok(store.includes("partsInvalid"));
  assert.ok(store.includes("ALLOWED_DETAILS"));
  assert.ok(store.includes("byEventDetail"));
  assert.ok(store.includes("byDayEvent"));
  assert.ok(store.includes("byEventSource"));
  assert.ok(store.includes("byEventCampaign"));
});

await check("detail is a closed enum, so no free text or PII can ride along", () => {
  const analytics = read("src/lib/analytics.ts");
  const route = read("src/app/api/events/route.ts");
  assert.ok(analytics.includes("export const ALLOWED_DETAILS"));
  assert.ok(analytics.includes("export function normalizeDetail"));
  assert.ok(route.includes("detail: z.enum(ALLOWED_DETAILS).optional()"));
});

if (LOCAL_ONLY) {
  const post = async (body) => {
    const res = await fetch(`${BASE}/api/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return { status: res.status, json: await res.json() };
  };

  for (const event of EXPECTED_EVENTS.slice(9)) {
    await check(`POST /api/events accepts ${event}`, async () => {
      const { status, json } = await post({ event, source: "direct", campaign: "none" });
      assert.equal(status, 200, JSON.stringify(json));
      assert.equal(json.ok, true);
      assert.equal(json.event, event);
    });
  }

  await check("POST /api/events accepts a whitelisted detail and rejects free text", async () => {
    const ok = await post({ event: "share_created", source: "direct", detail: "daily_card" });
    assert.equal(ok.status, 200, JSON.stringify(ok.json));
    assert.equal(ok.json.detail, "daily_card");
    const free = await post({ event: "share_created", source: "direct", detail: "my name is Kai" });
    assert.equal(free.status, 400);
    const birthday = await post({ event: "share_created", source: "direct", detail: "19900101" });
    assert.equal(birthday.status, 400);
  });

  await check("POST /api/events rejects unknown event and PII fields", async () => {
    const unknown = await post({ event: "made_up_event" });
    assert.equal(unknown.status, 400);
    const pii = await post({ event: "article_view", birthDate: "1995-01-01" });
    assert.equal(pii.status, 400);
    const slug = await post({ event: "article_view", slug: "private" });
    assert.equal(slug.status, 400);
  });
} else {
  console.log("· skipping POST checks on remote host to avoid polluting production counters");
}

await check("GET /api/events returns a valid snapshot", async () => {
  const res = await fetch(`${BASE}/api/events?days=1`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(typeof data.total, "number");
  assert.ok(data.byEvent && typeof data.byEvent === "object");
  assert.ok(["upstash", "blob", "file", "memory"].includes(data.storage));
});

console.log(`\nContent analytics acceptance: ${passed}/${passed} passed`);
