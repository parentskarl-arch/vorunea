/**
 * Layout acceptance: generated results must never be hidden below a prominent
 * "generate" button when the user arrives with an already-generated result.
 * Run: node scripts/verify-result-first-layout.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

const astrologer = read("src/components/astrology/AstrologerPanel.tsx");
const birthChart = read("src/components/astrology/BirthChartForm.tsx");
const compatibility = read("src/components/astrology/CompatibilityForm.tsx");
const zhMessages = JSON.parse(read("messages/zh.json"));
const enMessages = JSON.parse(read("messages/en.json"));

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

check("AstrologerPanel keeps generated reading ahead of the birth-details form", () => {
  const order = astrologer.indexOf('className="order-1 space-y-6" ref={resultRef}');
  const details = astrologer.indexOf('data-astrologer-profile="collapsed"');
  assert.ok(order > 0, "reading container must have order-1 and resultRef");
  assert.ok(details > order, "collapsible profile form must come after the reading in source order");
  assert.ok(astrologer.includes('className="order-2 mx-auto w-full max-w-2xl'), "form wrapper must be order-2");
});

check("AstrologerPanel exposes a refresh action above the reading", () => {
  const refresh = astrologer.indexOf('{busy ? t("loading") : t("refreshReading")}');
  const readingHead = astrologer.indexOf('{t("readingEyebrow")}');
  assert.ok(refresh > 0 && refresh < readingHead, "refresh button must appear before the reading headline");
});

check("AstrologerPanel scrolls to the reading after generation", () => {
  assert.ok(
    astrologer.includes("resultRef.current?.scrollIntoView({ behavior: \"smooth\", block: \"start\" })"),
    "must scroll to the result container after a reading is generated"
  );
  assert.ok(astrologer.includes("takePendingQuestion()"), "auto-handoff path must remain intact");
});

check("BirthChartForm scrolls to top after replacing the form with results", () => {
  assert.ok(birthChart.includes("setResult(chartResult);"));
  assert.ok(
    birthChart.includes("window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: \"smooth\" }))"),
    "must return to top so the result header is visible"
  );
});

check("CompatibilityForm retains its result-first scroll behaviour", () => {
  assert.equal(
    (compatibility.match(/window\.scrollTo\(\{ top: 0, behavior: "smooth" \}\)/g) ?? []).length,
    2,
    "both invite and direct compatibility paths must scroll to top"
  );
});

check("517 message leaf contract unchanged", () => {
  const count = (o) => Object.values(o).reduce((n, v) => n + (typeof v === "object" && v !== null ? count(v) : 1), 0);
  assert.equal(count(zhMessages), 517);
  assert.equal(count(enMessages), 517);
  assert.deepEqual(Object.keys(zhMessages.AstrologerPage), Object.keys(enMessages.AstrologerPage));
});

console.log(`RESULT_FIRST_LAYOUT_PASSED ${passed}`);
