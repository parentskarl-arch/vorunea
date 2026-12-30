#!/usr/bin/env node
/** Deterministic checks for the resonance-first birth chart moment cards. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MOMENT_COPY, MOMENT_UI, SECTION_PROMPTS } from "../src/features/birth-chart/moment.ts";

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

check("all 12 Moon signs have native zh and en cards", () => {
  assert.deepEqual(Object.keys(MOMENT_COPY).sort(), [...SIGNS].sort());
  for (const sign of SIGNS) {
    for (const locale of ["zh", "en"]) {
      const copy = MOMENT_COPY[sign][locale];
      assert.ok(copy.question.length >= 10, `${sign}.${locale}.question`);
      assert.ok(copy.moment.length >= 30, `${sign}.${locale}.moment`);
      assert.ok(copy.probe.length >= 8, `${sign}.${locale}.probe`);
      assert.equal(copy.options.length, 3, `${sign}.${locale}.options`);
      assert.ok(copy.noneLabel && copy.nonePlaceholder && copy.noneAiPrefix);
      for (const option of copy.options) {
        assert.ok(option.label && option.reply && option.aiQuestion, `${sign}.${locale} option`);
      }
    }
  }
});

check("zh and en are written natively, not translated from each other", () => {
  for (const sign of SIGNS) {
    const zh = MOMENT_COPY[sign].zh;
    const en = MOMENT_COPY[sign].en;
    const zhBlob = [
      zh.question, zh.moment, zh.probe, zh.noneLabel, zh.nonePlaceholder,
      ...zh.options.flatMap((o) => [o.label, o.reply, o.aiQuestion]),
    ].join(" ");
    const enBlob = [
      en.question, en.moment, en.probe, en.noneLabel, en.nonePlaceholder,
      ...en.options.flatMap((o) => [o.label, o.reply, o.aiQuestion]),
    ].join(" ");
    assert.ok(!/[A-Za-z]{3,}/.test(zhBlob), `${sign}.zh contains English words`);
    assert.ok(!/[\u4e00-\u9fff]/.test(enBlob), `${sign}.en contains Chinese characters`);
    assert.ok(zh.question !== en.question && zh.moment !== en.moment);
  }
  for (const locale of ["zh", "en"]) {
    const ui = MOMENT_UI[locale];
    for (const value of Object.values(ui)) {
      if (locale === "zh") assert.ok(!/[A-Za-z]{3,}/.test(value), `UI zh: ${value}`);
      else assert.ok(!/[\u4e00-\u9fff]/.test(value), `UI en: ${value}`);
    }
    for (const element of ["fire", "earth", "air", "water"]) {
      for (const value of Object.values(SECTION_PROMPTS[locale][element])) {
        if (locale === "zh") assert.ok(!/[A-Za-z]{3,}/.test(value), `section zh: ${value}`);
        else assert.ok(!/[\u4e00-\u9fff]/.test(value), `section en: ${value}`);
      }
    }
  }
});

check("no two Moon cards share a question or opening moment line", () => {
  for (const locale of ["zh", "en"]) {
    const questions = new Set(SIGNS.map((s) => MOMENT_COPY[s][locale].question));
    const moments = new Set(SIGNS.map((s) => MOMENT_COPY[s][locale].moment));
    assert.equal(questions.size, 12, `duplicate ${locale} question`);
    assert.equal(moments.size, 12, `duplicate ${locale} moment`);
  }
});

check("the Aquarius Moon scene matches the user's review case", () => {
  const zh = MOMENT_COPY.aquarius.zh;
  assert.ok(zh.question.includes("为什么我明明很喜欢一个人，有时候却不想回消息？"));
  assert.ok(zh.moment.includes("想给自己留一个安静的晚上，和喜欢对方并不冲突"));
  assert.equal(zh.options[0].label, "我只是想歇一会儿");
  assert.ok(zh.options[0].reply.includes("我今天有点累，想安静一晚"));
  assert.equal(zh.options[1].label, "我怕回了就没完没了");
  assert.ok(zh.options[1].reply.includes("你担心的是聊太久，还是怕先说晚安会让对方失望？"));
});

check("result page leads with the resonance card and carries questions into AI", () => {
  const form = readFileSync(new URL("src/components/astrology/BirthChartForm.tsx", ROOT), "utf8");
  const card = readFileSync(new URL("src/components/astrology/ChartMomentCard.tsx", ROOT), "utf8");
  const panel = readFileSync(new URL("src/components/astrology/AstrologerPanel.tsx", ROOT), "utf8");
  const handoff = readFileSync(new URL("src/lib/pending-question.ts", ROOT), "utf8");
  assert.ok(form.indexOf("<ChartMomentCard") < form.indexOf("<ShareChartButtons"));
  assert.ok(form.indexOf("<ChartMomentCard") < form.indexOf("<details"));
  assert.ok(form.includes("queuePendingQuestion(question)") && form.includes('router.push("/ai-astrologer")'));
  assert.ok(form.includes("moment.sectionPrompts.personality"));
  assert.ok(card.includes("copy.noneAiPrefix") && card.includes("onAsk(chosen.aiQuestion)"));
  assert.ok(panel.includes("takePendingQuestion()") && panel.includes('void run({ question: pending }'));
  assert.ok(handoff.includes("sessionStorage") && !handoff.includes("localStorage"));
});

console.log(`\nChart moment checks: ${pass}/${pass} passed.`);
