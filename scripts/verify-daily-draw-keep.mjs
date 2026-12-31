#!/usr/bin/env node
/** Deterministic checks for the four new Daily Draw cards and the post-draw keep-note. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DRAW_CARDS } from "../src/features/daily-draw/copy.ts";
import { KEEP_NOTE_UI } from "../src/features/daily-draw/keep-note.ts";

let pass = 0;
function check(name, fn) {
  fn();
  pass += 1;
  console.log(`✓ ${name}`);
}

const NEW = [
  { id: "seen", zh: "「收到」也算回信", action: "先回一句「我看到了，等我忙完好好回你。」" },
  { id: "saturday", zh: "给周六留个空位", action: "圈出一小时，先别答应任何人。" },
  { id: "small", zh: "这次别点老样子", action: "换条路回家，找一家以前没留意过的小店。" },
  { id: "compliment", zh: "夸奖请签收", action: "下次试着只说「谢谢，我听了真开心。」" },
];

check("four new cards use the exact report wording and native English", () => {
  assert.equal(DRAW_CARDS.length, 36);
  for (const item of NEW) {
    const c = DRAW_CARDS.find((x) => x.id === item.id);
    assert.ok(c, item.id);
    assert.equal(c.title.zh, item.zh);
    assert.equal(c.action.zh, item.action);
    assert.match(c.title.en, /[A-Za-z]/);
    assert.doesNotMatch(c.title.en, /[\u4e00-\u9fff]/);
    assert.ok(c.line.en.length >= 40 && c.action.en.length >= 20, item.id);
  }
});

check("keep-note copy is native in both locales", () => {
  assert.deepEqual(Object.keys(KEEP_NOTE_UI).sort(), ["en", "zh"]);
  const zh = KEEP_NOTE_UI.zh;
  const en = KEEP_NOTE_UI.en;
  assert.equal(zh.title, "这张签，你想留给谁？");
  assert.equal(zh.selfReply, "今晚睡前再读一遍，看看先跳出来的还是不是同一句。");
  assert.equal(zh.friendInvite, "有一行特别像你，猜猜我说的是哪行？");
  assert.doesNotMatch(en.title, /[\u4e00-\u9fff]/);
  assert.match(en.title, /keeping this card/i);
  assert.match(en.friendInvite, /Guess which one/i);
  assert.notEqual(zh.friendInvite, en.friendInvite);
});

check("keep-note is wired into the revealed card", () => {
  const panel = readFileSync("src/components/astrology/DailyDrawPanel.tsx", "utf8");
  const note = readFileSync("src/components/astrology/DailyDrawKeepNote.tsx", "utf8");
  assert.match(panel, /<DailyDrawKeepNote/);
  assert.match(note, /KEEP_NOTE_UI\[locale\]/);
  assert.match(note, /copyText\(/);
});

console.log(`DAILY_DRAW_KEEP_PASSED ${pass}`);
