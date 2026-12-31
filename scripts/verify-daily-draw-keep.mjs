#!/usr/bin/env node
/** Deterministic checks for the four new Daily Draw cards and the post-draw keep-note. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DRAW_CARDS } from "../src/features/daily-draw/copy.ts";
import { KEEP_NOTE_UI } from "../src/features/daily-draw/keep-note.ts";
import { DRAW_QUESTIONS } from "../src/features/daily-draw/questions.ts";
import { DRAW_UI } from "../src/features/daily-draw/ui.ts";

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

check("every card has a native closing question, unique per locale", () => {
  assert.equal(Object.keys(DRAW_QUESTIONS).length, 36);
  const zhSet = new Set();
  const enSet = new Set();
  for (const c of DRAW_CARDS) {
    const q = DRAW_QUESTIONS[c.id];
    assert.ok(q, `${c.id} missing question`);
    assert.match(q.zh, /[\u4e00-\u9fff]/, `${c.id} zh question`);
    assert.doesNotMatch(q.en, /[\u4e00-\u9fff]/, `${c.id} en question has CJK`);
    assert.ok(q.zh.length >= 8 && q.zh.length <= 40, `${c.id} zh question length`);
    assert.ok(q.en.length >= 25 && q.en.length <= 120, `${c.id} en question length`);
    assert.ok(q.zh.includes("？") || q.zh.includes("?"), `${c.id} zh question mark`);
    assert.ok(q.en.endsWith("?"), `${c.id} en question mark`);
    zhSet.add(q.zh);
    enSet.add(q.en);
  }
  assert.equal(zhSet.size, 36);
  assert.equal(enSet.size, 36);
});

check("interaction copy is native, hedged and off the leaf-key contract", () => {
  for (const loc of ["zh", "en"]) {
    const ui = DRAW_UI[loc];
    assert.ok(ui.preDraw(10, 6).length > 20);
    assert.ok(ui.confirmAsk(10, 20).includes("10"));
    assert.ok(ui.echoTitle(36).includes("36"));
    assert.ok(ui.echoBody.length > 15);
    assert.ok(ui.questionTitle.length > 2);
    assert.ok(ui.nightTitle.length > 2);
    assert.ok(ui.nightPlaceholder.length > 10);
  }
  assert.match(DRAW_UI.zh.preDraw(10, 6), /免费/);
  assert.match(DRAW_UI.en.preDraw(10, 6), /free/i);
  assert.doesNotMatch(DRAW_UI.en.echoBody, /[\u4e00-\u9fff]/);
  assert.doesNotMatch(DRAW_UI.en.confirmYes, /[\u4e00-\u9fff]/);
});

check("echo memory only fires for a different day and is device-local", async () => {
  const mem = await import("../src/lib/daily-draw-memory.ts");
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => void store.set(k, String(v)),
      removeItem: (k) => void store.delete(k),
    },
  };
  assert.equal(mem.rememberCardEcho("tide", "2027-01-04"), null);
  assert.equal(mem.rememberCardEcho("tide", "2027-01-04"), null, "same day is not an echo");
  assert.equal(mem.rememberCardEcho("tide", "2027-02-09"), "2027-01-04");
  assert.equal(mem.daysBetween("2027-01-04", "2027-02-09"), 36);
  assert.equal(mem.daysBetween("bad", "2027-02-09"), Number.NaN);
  assert.equal(mem.readNightNote("2027-01-04"), "");
  assert.equal(mem.writeNightNote("2027-01-04", "写了三行，删到一行。"), true);
  assert.equal(mem.readNightNote("2027-01-04"), "写了三行，删到一行。");
  assert.equal(mem.writeNightNote("2027-01-04", "   "), true);
  assert.equal(mem.readNightNote("2027-01-04"), "");
  assert.match(store.get(mem.DRAW_ECHO_KEY), /2027-02-09/);
  delete globalThis.window;
});

check("panel wires pre-draw rules, confirm, echo, question and night note", () => {
  const panel = readFileSync("src/components/astrology/DailyDrawPanel.tsx", "utf8");
  assert.match(panel, /ui\.preDraw\(EXTRA_DRAW_COST, MAX_DRAWS_PER_DAY\)/);
  assert.match(panel, /confirmRedraw/);
  assert.match(panel, /rememberCardEcho\(revealed\.cardId, currentDate\)/);
  assert.match(panel, /ui\.echoTitle\(echo\.days\)/);
  assert.match(panel, /latest\.question/);
  assert.match(panel, /writeNightNote\(currentDate, nightText\)/);
});

console.log(`DAILY_DRAW_KEEP_PASSED ${pass}`);
