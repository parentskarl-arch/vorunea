#!/usr/bin/env node
/** Deterministic checks for privacy wording, section order, Starlight rules and Focus display. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), "utf8");
const zh = JSON.parse(read("messages/zh.json"));
const en = JSON.parse(read("messages/en.json"));
let pass = 0;
const check = (name, fn) => {
  fn();
  pass++;
  console.log(`✓ ${name}`);
};

check("privacy sections render in strict 1-9 order in both locales", () => {
  const page = read("src/app/[locale]/privacy/page.tsx");
  const block = page.match(/const SECTIONS = \[([\s\S]*?)\] as const/)?.[1];
  assert.ok(block, "SECTIONS array not found");
  const keys = [...block.matchAll(/"([a-zA-Z]+)"/g)].map((m) => m[1]);
  assert.equal(keys.length, 9);
  for (const [i, key] of keys.entries()) {
    assert.ok(zh.Privacy.sections[key].title.startsWith(`${i + 1}. `), `zh ${key}`);
    assert.ok(/^\d+\. /.test(en.Privacy.sections[key].title), `en ${key}`);
  }
  assert.equal(
    keys.findIndex((k) => k === "rights") + 1,
    Number(zh.Privacy.sections.rights.title.match(/^(\d+)/)[1])
  );
  assert.equal(
    keys.findIndex((k) => k === "points") + 1,
    Number(zh.Privacy.sections.points.title.match(/^(\d+)/)[1])
  );
});

check("privacy overview states calculation requests plainly in both locales", () => {
  const z = zh.Privacy.sections.overview.body;
  const e = en.Privacy.sections.overview.body;
  for (const text of [z, e]) {
    assert.ok(/最少字段|minimum fields/.test(text));
    assert.ok(/服务器|server/.test(text));
    assert.ok(/丢弃|discards/.test(text));
    assert.ok(/个人档案|personal profile/.test(text));
    assert.ok(/本地|local storage/.test(text));
    assert.ok(!/在任何情况下都不会离开|never leaves your device/.test(text));
  }
  assert.ok(z.includes("服务器算完即丢弃"));
  assert.ok(e.includes("discards them as soon as the calculation finishes"));
  assert.ok(!/[A-Za-z]{4,}/.test(z.replace(/Vorunea|JSON|UTC/g, "")));
  assert.ok(!/[\u4e00-\u9fff]/.test(e));
});

check("English terms grammar is fixed", () => {
  const body = en.Terms.sections.aiBoundary.body;
  assert.ok(!body.includes("a transparent, fixed rules"));
  assert.ok(body.includes("a transparent, rule-based engine that generates bilingual readings"));
  assert.ok(!body.includes("fixed rules that writes"));
});

check("Starlight rules explain earning, spending, expiry and device limits natively", () => {
  const d = zh.DailyDraw;
  assert.ok(d.freeNote.includes("永久免费") && d.freeNote.includes("20"));
  assert.ok(d.earnCheckinValue.includes("+10") && d.earnFirstValue.includes("+5"));
  assert.ok(d.earnHoroscopeValue.includes("+2"));
  assert.ok(d.earnStreakValue.includes("+10 / +25 / +50 / +100"));
  assert.ok(d.spendExtraValue.includes("−10") && d.spendExtraValue.includes("6 签"));
  assert.ok(d.insufficient.includes("不能加抽") && d.insufficient.includes("第一签仍然免费"));
  assert.ok(d.rulesIntro.includes("不过期") && d.rulesIntro.includes("不能购买"));
  assert.ok(d.privacyNote.includes("换设备") && d.privacyNote.includes("清零") && d.privacyNote.includes("1:1"));
  assert.ok(d.dateLabel.includes("本机日期") && d.disclaimer.includes("12:00 UTC"));
  assert.ok(!/[A-Za-z]{4,}/.test([d.freeNote, d.insufficient, d.rulesIntro, d.privacyNote, d.disclaimer].join(" ").replace(/Vorunea|UTC|JSON/g, "")));

  const e = en.DailyDraw;
  assert.ok(e.freeNote.includes("always free") && e.freeNote.includes("20"));
  assert.ok(e.insufficient.includes("first draw each day is still free"));
  assert.ok(e.rulesIntro.includes("never expires") && e.rulesIntro.includes("cannot be bought"));
  assert.ok(e.privacyNote.includes("Switching devices") && e.privacyNote.includes("resets") && e.privacyNote.includes("1:1"));
  assert.ok(e.dateLabel.includes("device local") && e.disclaimer.includes("12:00 UTC"));
  assert.ok(!/[\u4e00-\u9fff]/.test([e.freeNote, e.insufficient, e.rulesIntro, e.privacyNote, e.disclaimer].join(" ")));
});

check("horoscope date wording separates sky reference date from local date", () => {
  assert.ok(zh.HoroscopePage.skyNote.includes("星象基准日期") && zh.HoroscopePage.skyNote.includes("12:00 UTC"));
  assert.ok(en.HoroscopePage.skyNote.includes("Sky reference date") && en.HoroscopePage.skyNote.includes("12:00 UTC"));
});

check("all three horoscope views show the numeric focus alongside the stars", () => {
  for (const p of [
    "src/app/[locale]/horoscope/weekly/page.tsx",
    "src/app/[locale]/horoscope/monthly/page.tsx",
  ]) {
    const src = read(p);
    assert.ok(src.includes("{forecast.focus}/5"), `${p} missing numeric focus`);
    assert.ok(src.includes('aria-label={`${forecast.focus}/5`}'), `${p} missing aria-label`);
    assert.ok(src.includes('"✦"') && src.includes('"✧"'), `${p} must use filled and hollow star glyphs`);
    assert.ok(!src.includes("opacity-25"), `${p} still dims five filled stars`);
  }
  const daily = read("src/components/astrology/DailySignSection.tsx");
  assert.ok(daily.includes("{card.focus}/5"), "daily sign board missing numeric focus");
  assert.ok(daily.includes('aria-label={`${card.focus}/5`}'), "daily sign board missing aria-label");
  assert.ok(daily.includes('"✦"') && daily.includes('"✧"'), "daily sign board must use filled and hollow star glyphs");
  assert.ok(!daily.includes("opacity-25"), "daily sign board still dims five filled stars");
});

check("daily draw copy bases the card on today's calculated planetary sky, not the sky overhead", () => {
  assert.ok(zh.DailyDraw.subtitle.includes("当天真实天象"));
  assert.ok(!zh.DailyDraw.subtitle.includes("头顶"));
  assert.ok(en.DailyDraw.subtitle.includes("today's actual planetary sky"));
  assert.ok(!en.DailyDraw.subtitle.includes("sky above you"));
  assert.ok(en.HomePage.drawBannerBody.includes("today's actual planetary sky"));
});

check("daily draw UI guards against rapid double taps and re-reads storage before writing", () => {
  const src = read("src/components/astrology/DailyDrawPanel.tsx");
  assert.ok(src.includes("checkInRef = useRef(false)") && src.includes("drawingRef = useRef(false)"));
  assert.ok(src.includes("if (!ready || checkInRef.current) return;"));
  assert.ok(src.includes("if (!sky || !canDraw || drawing || drawingRef.current) return;"));
  assert.ok(src.includes("applyCheckIn(readPointsLedger(currentDate)"));
  assert.ok(src.includes("const freshLedger = readPointsLedger(currentDate)"));
  assert.ok(src.includes("const freshIndexes = readDrawHistory(currentDate)"));
});

console.log(`\nTrust fixes checks: ${pass}/${pass} passed.`);
