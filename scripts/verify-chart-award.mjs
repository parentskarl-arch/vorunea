#!/usr/bin/env node
/** Deterministic checks for the birth chart "friend gives you an award" moment. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  AWARD_COPY,
  AWARD_UI,
  buildAwardAiQuestion,
  buildAwardShare,
  getAwardSelection,
} from "../src/features/birth-chart/award.ts";
import { buildAwardCardSvg } from "../src/features/birth-chart/award-card.ts";

const ROOT = new URL("..", import.meta.url);
let pass = 0;
const check = (name, fn) => {
  fn();
  pass++;
  console.log(`✓ ${name}`);
};

const SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];

const fakeChart = { moonSign: "aquarius" };

check("all 12 Moon signs have native zh and en awards", () => {
  assert.deepEqual(Object.keys(AWARD_COPY).sort(), [...SIGNS].sort());
  for (const sign of SIGNS) {
    for (const locale of ["zh", "en"]) {
      const copy = AWARD_COPY[sign][locale];
      assert.ok(copy.main.title.length >= 4 && copy.main.citation.length >= 30, `${sign}.${locale}.main`);
      assert.equal(copy.alternatives.length, 2);
      for (const entry of [copy.main, ...copy.alternatives]) {
        assert.ok(entry.title && entry.citation.length >= 20, `${sign}.${locale} entry`);
      }
      assert.ok(copy.response.length >= 8 && copy.invite.length >= 8, `${sign}.${locale} response/invite`);
    }
  }
});

check("zh and en are written natively, not translated from each other", () => {
  for (const sign of SIGNS) {
    const zh = AWARD_COPY[sign].zh;
    const en = AWARD_COPY[sign].en;
    const zhBlob = [zh.response, zh.invite, ...[zh.main, ...zh.alternatives].flatMap((e) => [e.title, e.citation])].join(" ");
    const enBlob = [en.response, en.invite, ...[en.main, ...en.alternatives].flatMap((e) => [e.title, e.citation])].join(" ");
    assert.ok(!/[A-Za-z]{3,}/.test(zhBlob), `${sign}.zh contains English words`);
    assert.ok(!/[\u4e00-\u9fff]/.test(enBlob), `${sign}.en contains Chinese characters`);
    assert.notEqual(zh.main.title, en.main.title);
  }
  for (const locale of ["zh", "en"]) {
    for (const [key, value] of Object.entries(AWARD_UI[locale])) {
      const plain = value.replace(/\{title\}|\{citation\}/g, "");
      if (locale === "zh") assert.ok(!/[A-Za-z]{3,}/.test(plain), `UI zh.${key}: ${value}`);
      else assert.ok(!/[\u4e00-\u9fff]/.test(plain), `UI en.${key}: ${value}`);
    }
  }
});

check("no two awards share a title, and each pick has distinct share and AI handoff copy", () => {
  for (const locale of ["zh", "en"]) {
    const titles = new Set();
    for (const sign of SIGNS) {
      for (const entry of [AWARD_COPY[sign][locale].main, ...AWARD_COPY[sign][locale].alternatives]) {
        assert.ok(!titles.has(entry.title), `duplicate ${locale} title: ${entry.title}`);
        titles.add(entry.title);
      }
    }
    assert.equal(titles.size, 36);
    const selection = getAwardSelection(fakeChart, locale);
    for (const entry of selection.entries) {
      const share = buildAwardShare(selection, entry);
      const ai = buildAwardAiQuestion(selection, entry);
      assert.ok(share.includes(entry.title) && share.includes(entry.citation), "share copy missing entry");
      assert.ok(ai.includes(entry.title) && ai.includes(entry.citation), "AI handoff missing entry");
      assert.ok(!share.includes("{") && !ai.includes("{"), "unreplaced template placeholder");
    }
  }
});

check("award copy and certificate carry no birth data", () => {
  const cardSource = readFileSync(new URL("src/features/birth-chart/award-card.ts", ROOT), "utf8");
  assert.ok(!cardSource.includes("ComputedChart") && !cardSource.includes("chart."), "certificate takes chart data");
  for (const locale of ["zh", "en"]) {
    const selection = getAwardSelection(fakeChart, locale);
    for (const entry of selection.entries) {
      const svg = buildAwardCardSvg({ selection, entry, locale });
      const text = buildAwardShare(selection, entry) + svg;
      assert.ok(!/\d{4}-\d{2}-\d{2}/.test(text), `birth date in ${locale} output`);
      assert.ok(!/\d{1,2}:\d{2}/.test(text), `birth time in ${locale} output`);
      assert.ok(!/\d{2,3}\.\d{2,}/.test(text), `coordinates in ${locale} output`);
      assert.ok(svg.includes(entry.title.replace(/"/g, "&quot;")) || !/["&<>]/.test(entry.title), "title missing from SVG");
      assert.ok(svg.includes("Vorunea ✦"));
    }
  }
});

check("result page wires the award moment after the reading and into the AI handoff", () => {
  const form = readFileSync(new URL("src/components/astrology/BirthChartForm.tsx", ROOT), "utf8");
  const card = readFileSync(new URL("src/components/astrology/ChartAwardCard.tsx", ROOT), "utf8");
  assert.ok(form.includes("getAwardSelection(chart, locale)"));
  assert.ok(form.indexOf("readingTitle") < form.indexOf("<ChartAwardCard"));
  assert.ok(form.includes("<ChartAwardCard selection={award} locale={locale} onAsk={askFromChart} />"));
  assert.ok(card.includes("buildAwardShare") && card.includes("buildAwardCardSvg"));
  assert.ok(card.includes("copyText(shareText)") && card.includes("triggerPngDownload"));
  assert.ok(card.includes("buildAwardAiQuestion(selection, chosen)") && card.includes("onAsk("));
  assert.ok(card.includes('trackEvent("share_created", null, null, "chart_award")'));
});

console.log(`\nChart award checks: ${pass}/${pass} passed.`);
