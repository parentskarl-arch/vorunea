/**
 * Deterministic acceptance for anonymous accuracy feedback.
 * Run: node scripts/verify-accuracy-feedback.mjs [--online]
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FEEDBACK_COPY, FEEDBACK_SURFACES } from "../src/features/feedback/copy.ts";
import { feedbackKey, shortFingerprint } from "../src/lib/feedback-store.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const analytics = read("src/lib/analytics.ts");
const component = read("src/components/astrology/AccuracyFeedback.tsx");
const store = read("src/lib/feedback-store.ts");
const astrologer = read("src/components/astrology/AstrologerPanel.tsx");
const careerPanel = read("src/components/astrology/CareerViewPanel.tsx");
const dailyDraw = read("src/components/astrology/DailyDrawPanel.tsx");
const zhMessages = JSON.parse(read("messages/zh.json"));
const enMessages = JSON.parse(read("messages/en.json"));

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

check("feedback events and surface details form a closed, duplicate-free whitelist", () => {
  const events = [...analytics.match(/export const EVENT_NAMES = \[([\s\S]*?)\] as const;/)[1].matchAll(/"([a-z_]+)"/g)].map((m) => m[1]);
  const details = [...analytics.match(/export const ALLOWED_DETAILS = \[([\s\S]*?)\] as const;/)[1].matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(events).size, events.length, "duplicate event name");
  assert.ok(events.includes("feedback_up") && events.includes("feedback_down"));
  for (const surface of FEEDBACK_SURFACES) {
    assert.equal(details.filter((d) => d === surface).length, 1, `detail ${surface} missing or duplicated`);
  }
  assert.equal(FEEDBACK_SURFACES.length, 4);
});

check("all four interpretation surfaces are wired to the feedback control", () => {
  const wiring = [
    [astrologer, 'surface="astrologer_reading"'],
    [astrologer, 'surface="astrologer_answer"'],
    [careerPanel, 'surface="career_view"'],
    [dailyDraw, 'surface="daily_card"'],
  ];
  for (const [file, needle] of wiring) assert.ok(file.includes(needle), `missing ${needle}`);
  assert.equal((astrologer.match(/<AccuracyFeedback/g) ?? []).length, 2);
});

check("feedback appears only after choosing a specific question or result, never on the overview", () => {
  const detailsStart = astrologer.indexOf("data-reading-section={section.id}");
  assert.ok(detailsStart > 0, "reading sections not found");
  const detailsEnd = astrologer.indexOf("</details>", detailsStart);
  assert.ok(detailsEnd > detailsStart, "reading section closing tag not found");
  const sectionBlock = astrologer.slice(detailsStart, detailsEnd);
  assert.ok(sectionBlock.includes('surface="astrologer_reading"'), "feedback must sit inside an expanded reading section");
  const disclaimerPos = astrologer.indexOf("{reading.disclaimer}");
  const overviewTail = astrologer.slice(detailsEnd, disclaimerPos);
  assert.ok(!overviewTail.includes("<AccuracyFeedback"), "overview bottom must not show feedback before a question is chosen");
  assert.ok(astrologer.includes('surface="astrologer_answer"'), "chosen-question answers must keep feedback");
  assert.ok(careerPanel.indexOf('surface="career_view"') > careerPanel.indexOf("view.talent"));
  assert.ok(dailyDraw.indexOf('surface="daily_card"') > dailyDraw.indexOf("latest.line"));
});

check("local memory stores only anonymous fingerprints and votes", () => {
  assert.ok(store.includes('const STORAGE_KEY = "vorunea.feedback.v1"'));
  assert.ok(store.includes("export function saveVote("));
  assert.ok(store.includes("export function clearVote("));
  assert.ok(store.includes("Math.imul(hash, 0x01000193)"));
  assert.ok(!store.includes("window.localStorage.setItem(STORAGE_KEY, content"));
  assert.equal(shortFingerprint("same reading"), shortFingerprint("same reading"));
  assert.notEqual(shortFingerprint("same reading"), shortFingerprint("other reading"));
  const key = feedbackKey("career_view", "1995-06-15 Shanghai");
  assert.ok(key.startsWith("career_view:"));
  assert.ok(!key.includes("1995"));
  assert.ok(!key.includes("Shanghai"));
});

check("component supports save, change vote and undo without sending free text", () => {
  assert.ok(component.includes('trackEvent(next === "up" ? "feedback_up" : "feedback_down", null, null, surface)'));
  assert.ok(component.includes("saveVote(key, next);"));
  assert.ok(component.includes("clearVote(key);"));
  assert.ok(component.includes("aria-pressed={vote === \"up\"}"));
  assert.ok(component.includes("aria-pressed={vote === \"down\"}"));
  assert.ok(component.includes('status === "updated"'));
  assert.ok(component.includes('status === "cleared"'));
  assert.ok(!component.includes("trackEvent(") || !/trackEvent\([^)]*content/.test(component));
});

check("feedback copy is native in both locales and avoids outcome claims", () => {
  for (const loc of ["zh", "en"]) {
    const joined = Object.values(FEEDBACK_COPY[loc]).join(" ");
    assert.ok(joined.length > 40);
    if (loc === "zh") {
      assert.doesNotMatch(FEEDBACK_COPY.zh.up, /[A-Za-z]{3,}/);
      assert.doesNotMatch(FEEDBACK_COPY.zh.down, /[A-Za-z]{3,}/);
    } else {
      assert.doesNotMatch(FEEDBACK_COPY.en.up, /[\u4e00-\u9fff]/);
      assert.doesNotMatch(FEEDBACK_COPY.en.down, /[\u4e00-\u9fff]/);
    }
    for (const re of [/一定会/, /注定/, /保证/, /definitely/i, /guaranteed/i]) {
      assert.ok(!re.test(joined), `${loc} feedback copy predicts: ${re}`);
    }
  }
  assert.notDeepEqual(FEEDBACK_COPY.zh.up, FEEDBACK_COPY.en.up);
});

check("517 message leaf contract unchanged", () => {
  const count = (o) => Object.values(o).reduce((n, v) => n + (typeof v === "object" && v !== null ? count(v) : 1), 0);
  assert.equal(count(zhMessages), 517);
  assert.equal(count(enMessages), 517);
});

if (process.argv.includes("--online")) {
  const base = "https://vorunea.com";
  const res = await fetch(`${base}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "feedback_up", source: "qa", detail: "career_view" }),
  });
  assert.equal(res.status, 200, `POST returned ${res.status}`);
  const snapshot = await (await fetch(`${base}/api/events?days=1`)).json();
  assert.equal(snapshot.storage, "upstash");
  assert.ok((snapshot.byEvent["feedback_up"] ?? 0) >= 1, "feedback_up not counted in live snapshot");
  assert.ok((snapshot.byEventDetail["feedback_up|career_view"] ?? 0) >= 1, "detail not counted");
  passed += 1;
  console.log(`ok ${passed} - live /api/events accepts the new feedback event with qa source`);
}

console.log(`ACCURACY_FEEDBACK_PASSED ${passed}`);
