#!/usr/bin/env node
/** Deterministic checks for the privacy-safe compatibility question card and late game. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getLateGame, getQuestionCard, pickQuestionDimension } from "../src/features/compatibility/question.ts";

const ROOT = new URL("..", import.meta.url);
const DIMS = ["emotional", "attraction", "communication", "rhythm"];
let pass = 0;
const check = (name, fn) => {
  fn();
  pass++;
  console.log(`✓ ${name}`);
};

check("all four dimensions have native zh and en prompt cards", () => {
  for (const dim of DIMS) {
    for (const locale of ["zh", "en"]) {
      const c = getQuestionCard(locale, dim);
      for (const key of ["eyebrow", "scene", "line", "invite", "save", "copy", "copied", "previewHint", "disclaimer"]) {
        assert.ok(c[key] && c[key].length >= 4, `${dim}.${locale}.${key}`);
      }
      assert.ok(c.line.includes("？") || c.line.includes("?"), `${dim}.${locale}.line must be a question`);
      const blob = [c.eyebrow, c.scene, c.line, c.invite, c.save, c.copied, c.previewHint, c.disclaimer].join(" ");
      if (locale === "zh") assert.ok(!/[A-Za-z]{3,}/.test(blob), `${dim}.zh contains English: ${blob}`);
      else assert.ok(!/[\u4e00-\u9fff]/.test(blob), `${dim}.en contains Chinese: ${blob}`);
    }
    assert.notEqual(getQuestionCard("zh", dim).line, getQuestionCard("en", dim).line);
  }
});

check("no two dimensions repeat a question in either language", () => {
  for (const locale of ["zh", "en"]) {
    const lines = DIMS.map((d) => getQuestionCard(locale, d).line);
    assert.equal(new Set(lines).size, 4, `duplicate ${locale} question`);
  }
});

check("prompt cards carry no score, birth data, coordinates or sign names", () => {
  const forbidden = [
    /共振指数/, /resonance index/i, /\d+\s*\/\s*100/, /出生/, /birth\s*(date|time|place)/i,
    /[♈-♓]/, /\b(aries|leo|aquarius|pisces)\b/i, /经度|纬度|\b(lat|lon|latitude|longitude)\b/i,
  ];
  for (const dim of DIMS) {
    for (const locale of ["zh", "en"]) {
      const c = getQuestionCard(locale, dim);
      const blob = [c.eyebrow, c.scene, c.line, c.invite].join(" ");
      for (const re of forbidden) assert.ok(!re.test(blob), `${dim}.${locale} leaked ${re}: ${blob}`);
    }
  }
});

check("late-game prompt has three native options and a shareable line in each language", () => {
  for (const locale of ["zh", "en"]) {
    const g = getLateGame(locale);
    assert.equal(g.options.length, 3);
    assert.ok(g.scene && g.next && g.share && g.shareButton);
    const blob = [
      g.eyebrow, g.scene, g.next, g.guessPrompt, g.share, g.shareButton,
      ...g.options.flatMap((o) => [o.label, o.reply]),
    ].join(" ");
    if (locale === "zh") assert.ok(!/[A-Za-z]{3,}/.test(blob), `late-game zh contains English: ${blob}`);
    else assert.ok(!/[\u4e00-\u9fff]/.test(blob), `late-game en contains Chinese: ${blob}`);
  }
});

check("the lowest-scoring dimension is chosen first", () => {
  const dims = [
    { id: "emotional", score: 70 },
    { id: "attraction", score: 66 },
    { id: "communication", score: 48 },
    { id: "rhythm", score: 60 },
  ];
  assert.equal(pickQuestionDimension({ dimensions: dims }), "communication");
  assert.equal(
    pickQuestionDimension({
      dimensions: dims.map((d) => (d.id === "communication" ? { ...d, score: 90 } : d)),
    }),
    "rhythm"
  );
});

check("question card SVG and result wiring keep scores and birth data out of the sendable card", () => {
  const svgSrc = readFileSync(new URL("src/features/compatibility/question-card.ts", ROOT), "utf8");
  assert.ok(svgSrc.includes("copy.scene") && svgSrc.includes("copy.line") && svgSrc.includes("copy.invite"));
  assert.ok(svgSrc.includes("Vorunea ✦"));
  for (const leaked of ["metrics", "reading.headline", "scoreLabel", "birthDate", "birthTime", "placeLabel"]) {
    assert.ok(!svgSrc.includes(leaked), `question card source references ${leaked}`);
  }
  const form = readFileSync(new URL("src/components/astrology/CompatibilityForm.tsx", ROOT), "utf8");
  assert.ok(form.includes("<CompatibilityQuestionCard") && form.includes("<CompatibilityLateGame"));
  assert.ok(form.indexOf("reading.summary") < form.indexOf("<CompatibilityQuestionCard"));
  assert.ok(form.indexOf("<CompatibilityQuestionCard") < form.indexOf('dimensions.map'));
  assert.ok(form.includes("getQuestionCard(locale, dim.id).line"));
  for (const locale of ["zh", "en"]) {
    const msg = JSON.parse(readFileSync(new URL(`messages/${locale}.json`, ROOT), "utf8"));
    assert.ok(msg.CompatibilityPage.subtitle.length > 20);
    assert.ok(msg.CompatibilityPage.submit.length > 6);
  }
});

console.log(`\nCompatibility question checks: ${pass}/${pass} passed.`);
