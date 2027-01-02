/**
 * Focus acceptance: the AI astrologer page must lead with one reading and one
 * follow-up action, with raw chart data and cross-tool links tucked away.
 * Run: node scripts/verify-astrologer-focus.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const astrologer = read("src/components/astrology/AstrologerPanel.tsx");
const zhMessages = JSON.parse(read("messages/zh.json"));
const enMessages = JSON.parse(read("messages/en.json"));

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

check("reading sections render as one continuous flow, not separate cards", () => {
  assert.ok(astrologer.includes("reading.sections.map((section) => ("));
  const start = astrologer.indexOf("reading.sections.map((section) => (");
  const end = astrologer.indexOf("t(\"strengthsTitle\")", start);
  const block = astrologer.slice(start, end);
  assert.ok(!block.includes("panelClass"), "section bodies must not be wrapped in card panels");
  assert.ok(!block.includes("CROSS_HOOK_HREFS"), "sections must not carry inline promo links");
});

check("in-page cross-promotion hooks removed from the astrologer reading", () => {
  assert.ok(!astrologer.includes("CROSS_HOOK_HREFS"));
  assert.ok(!astrologer.includes("useTranslations(\"CrossHooks\")"));
  assert.ok(!astrologer.includes("utm_campaign=cross_"));
});

check("raw chart data and next-step card live in a collapsed drawer", () => {
  const drawer = astrologer.indexOf('data-astrologer-chart-data="collapsed"');
  assert.ok(drawer > 0, "chart data drawer must be collapsed by default");
  for (const key of [
    't("placementsTitle")',
    't("aspectsTitle")',
    't("factsTitle")',
    't("goCompatibility")',
    't("goChart")',
    '<NextStepCard locale={locale} current="astrologer" />',
  ]) {
    assert.ok(astrologer.indexOf(key) > drawer, `${key} must stay inside the collapsed drawer`);
  }
});

check("answers appear before the follow-up form so handoff questions are visible first", () => {
  const answers = astrologer.indexOf('data-astrologer-answers="first"');
  const form = astrologer.indexOf('placeholder={t("questionPlaceholder")}');
  assert.ok(answers > 0, "answers container must be marked");
  assert.ok(answers < form, "answers must precede the question input");
});

check("all generated reading fields still render", () => {
  for (const key of [
    "reading.headline",
    "reading.sections.map",
    "reading.strengths.map",
    "reading.blindSpots.map",
    "reading.growth",
    "reading.actions?.length",
    "reading.keyPlacements.map",
    "reading.keyAspects.length",
    "reading.disclaimer",
    "facts.map",
  ]) {
    assert.ok(astrologer.includes(key), `${key} must be preserved`);
  }
});

check("528 message leaf contract unchanged", () => {
  const count = (o) => Object.values(o).reduce((n, v) => n + (typeof v === "object" && v !== null ? count(v) : 1), 0);
  assert.equal(count(zhMessages), 528);
  assert.equal(count(enMessages), 528);
  assert.deepEqual(Object.keys(zhMessages.AstrologerPage), Object.keys(enMessages.AstrologerPage));
});

console.log(`ASTROLOGER_FOCUS_PASSED ${passed}`);
