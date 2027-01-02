/**
 * Mobile focus + site-wide career-link acceptance.
 * Run: node scripts/verify-career-lens.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { computeBirthChart } from "../src/features/birth-chart/calculator.ts";
import { interpretDeepChart } from "../src/features/ai-reading/interpreter.ts";
import { CAREER_LENS_COPY, careerLensHref } from "../src/features/career/lens-copy.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const astrologer = read("src/components/astrology/AstrologerPanel.tsx");
const home = read("src/app/[locale]/page.tsx");
const careerPanel = read("src/components/astrology/CareerViewPanel.tsx");
const birthForm = read("src/components/astrology/BirthChartForm.tsx");
const lensLink = read("src/components/astrology/CareerLensLink.tsx");
const zhMessages = JSON.parse(read("messages/zh.json"));
const enMessages = JSON.parse(read("messages/en.json"));

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

check("full reading chapters are collapsed by default on mobile", () => {
  assert.ok(astrologer.includes('data-reading-section={section.id}'));
  assert.ok(astrologer.includes("function firstSentence(body: string)"));
  assert.ok(astrologer.includes("firstSentence(reading.sections[0]?.body ?? \"\")"));
  const summary = astrologer.slice(
    astrologer.indexOf("data-reading-section={section.id}"),
    astrologer.indexOf("t(\"strengthsTitle\")")
  );
  assert.ok(summary.includes("<details"), "each chapter must be a details element");
  assert.ok(!summary.includes("<p className=\"mt-2 text-sm leading-7"), "full bodies must not render expanded");
});

check("default visible reading text stays under 500 characters on mobile", () => {
  const chart = computeBirthChart({
    birthDate: "1995-06-15",
    birthTime: "10:30",
    lat: 31.23,
    lon: 121.47,
    placeLabel: "Shanghai",
    locale: "zh",
  });
  const r = interpretDeepChart(chart, "zh");
  const first = (r.sections[0].body.match(/^[^。！？.!?]+[。！？.!?]?/)?.[0] ?? "").trim();
  const titles = r.sections.map((s) => s.title).join("");
  const actions = r.actions.join("");
  const strengthsBlindLabel = "长处 · 容易忽略的地方";
  const visible = first.length + r.growth.length + actions.length + titles.length + strengthsBlindLabel.length;
  assert.ok(visible < 500, `default visible reading is ${visible} chars, target < 500`);
  const total = r.sections.reduce((a, s) => a + s.body.length, 0) + r.strengths.join("").length + r.blindSpots.join("").length + r.growth.length + actions.length;
  assert.ok(total > 3000, "full reading content must remain intact");
});

check("career lens links share one anchored, attributed destination", () => {
  assert.equal(careerLensHref(), "/birth-chart?utm_campaign=career_lens#career-view");
  assert.ok(lensLink.includes("careerLensHref(campaign)"));
  assert.ok(lensLink.includes("data-career-lens={campaign}"));
  assert.ok(careerPanel.includes('id="career-view"'));
  assert.ok(careerPanel.includes("data-career-view"));
  assert.ok(birthForm.includes('window.location.hash === "#career-view"'));
  assert.ok(birthForm.includes('document.getElementById("career-view")?.scrollIntoView'));
});

check("career lens is woven into home, astrologer and the journey spine", () => {
  assert.ok(home.includes('<CareerLensLink locale={lang} campaign="career_home" />'));
  assert.ok(astrologer.includes('campaign="career_from_astrologer"'));
  assert.ok(astrologer.includes('<NextStepCard locale={locale} current="astrologer" />'));
  assert.ok(read("src/features/journey/next-step.ts").includes('| "career"'));
  assert.ok(read("src/features/journey/next-step.ts").includes('target === "career" ? "#career-view" : ""'));
});

check("career lens copy is native in both locales and avoids outcome claims", () => {
  assert.match(CAREER_LENS_COPY.zh.title, /[\u4e00-\u9fff]/);
  assert.match(CAREER_LENS_COPY.zh.body, /[\u4e00-\u9fff]/);
  assert.doesNotMatch(CAREER_LENS_COPY.zh.body, /[A-Za-z]{3,}/);
  assert.doesNotMatch(CAREER_LENS_COPY.en.title, /[\u4e00-\u9fff]/);
  assert.doesNotMatch(CAREER_LENS_COPY.en.body, /[\u4e00-\u9fff]/);
  for (const loc of ["zh", "en"]) {
    const joined = Object.values(CAREER_LENS_COPY[loc]).join(" ");
    for (const re of [/一定会/, /注定/, /肯定会/, /保证/, /definitely/i, /guaranteed/i, /will happen/i]) {
      assert.ok(!re.test(joined), `${loc} career lens copy predicts: ${re}`);
    }
  }
});

check("528 message leaf contract unchanged", () => {
  const count = (o) => Object.values(o).reduce((n, v) => n + (typeof v === "object" && v !== null ? count(v) : 1), 0);
  assert.equal(count(zhMessages), 528);
  assert.equal(count(enMessages), 528);
  assert.deepEqual(Object.keys(zhMessages.AstrologerPage), Object.keys(enMessages.AstrologerPage));
});

console.log(`CAREER_LENS_PASSED ${passed}`);
