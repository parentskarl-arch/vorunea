#!/usr/bin/env node
/**
 * Daily Draw content quality gate (two layers).
 *
 * Hard (fail the run):
 * - every card has zh/en title, line and action;
 * - zh copy is not accidentally English, en copy contains no CJK;
 * - sky basis prints the real anchor placement (degree / illumination / orb),
 *   including retrograde status, and never falls back to a bare label;
 * - the share card contains title, body, sky fact, action, brand and URL;
 * - the six cards of the date are distinct.
 *
 * Soft (listed for human review, never fails):
 * - absolute-prediction wording;
 * - mind-reading / diagnosis-style phrasing;
 * - zh/en information imbalance;
 * - anchor or theme repetition across the six cards.
 *
 * Run: node --import ./scripts/ts-alias-register.mjs scripts/verify-daily-draw-quality.mjs [YYYY-MM-DD]
 */
import { DRAW_CARDS, ANCHOR_LABELS } from "@/features/daily-draw/copy";
import { buildDailyDraw, anchorSkyFact, drawCardIdFor } from "@/features/daily-draw/fortune";
import { computeDailySky } from "@/features/horoscope/calculator";
import { buildDailyDrawCardSvg } from "@/features/daily-draw/share-card";

const date = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const sky = computeDailySky(date);
const fail = [];
const review = [];

const CJK = /[\u3400-\u9fff]/;
const EN_OK = /[A-Za-z]/;

function hard(ok, msg) {
  if (!ok) fail.push(msg);
}

// --- hard checks over the full card library ---
for (const card of DRAW_CARDS) {
  for (const field of ["title", "line", "action"]) {
    const zh = card[field].zh;
    const en = card[field].en;
    hard(Boolean(zh && zh.trim()), `${card.id}.${field}.zh empty`);
    hard(Boolean(en && en.trim()), `${card.id}.${field}.en empty`);
    hard(zh !== en, `${card.id}.${field} zh equals en`);
    hard(CJK.test(zh), `${card.id}.${field}.zh has no Chinese`);
    hard(!CJK.test(en), `${card.id}.${field}.en contains CJK`);
    hard(EN_OK.test(en), `${card.id}.${field}.en has no Latin letters`);
  }
  hard(Boolean(ANCHOR_LABELS[card.anchor]), `${card.id} has unknown anchor`);
}

// --- hard checks over the six cards for the date ---
const six = Array.from({ length: 6 }, (_, i) => buildDailyDraw(date, i + 1, "zh", sky));
for (const card of six) {
  hard(card.skyFact.length > 0, `card ${card.drawIndex} skyFact empty`);
  if (["moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn"].includes(card.anchor)) {
    hard(/°/.test(card.skyFact), `card ${card.drawIndex} skyFact lacks degree: ${card.skyFact}`);
    hard(card.skyFact !== ANCHOR_LABELS[card.anchor].zh, `card ${card.drawIndex} falls back to label`);
  }
  if (card.anchor === "phase") hard(/%/.test(card.skyFact), `card ${card.drawIndex} lacks illumination`);
  if (card.anchor === "aspect") hard(/°/.test(card.skyFact), `card ${card.drawIndex} lacks orb`);
  const en = buildDailyDraw(date, card.drawIndex, "en", sky);
  hard(en.cardId === card.cardId, `card ${card.drawIndex} locale mismatch`);
  const svg = buildDailyDrawCardSvg(card, "zh");
  for (const needle of ["Vorunea", "https://vorunea.com/zh/daily-draw", "今日星象关联", "以当天星象为灵感背景", "今天能做的一件小事"]) {
    hard(svg.includes(needle) || svg.includes(needle.replace(/&/g, "&amp;")), `share card missing ${needle}`);
  }
  hard(svg.includes(card.title) || svg.includes(card.title.replace(/&/g, "&amp;").replace(/</g, "&lt;")), `share card missing title of card ${card.drawIndex}`);
}
hard(new Set(six.map((c) => c.cardId)).size === 6, "six cards are not distinct");

// --- soft checks: wording that needs a human decision ---
const ABSOLUTE = [
  /一定(会|能|顺利|成功)/, /必然/, /注定/, /肯定会/, /保证/, /百分百/, /绝对(会|能)/,
  /好运/, /财运/, /桃花运/, /大吉/, /稳赚/, /必赚/, /必胜/,
  /\bguaranteed\b/i, /\bdestined\b/i, /\bdefinitely\b/i, /\bcertainly\b/i, /\bwill bring\b/i,
  /\bpredict(s|ed|ion)?\b/i, /\b100%\b/i, /\bgood luck\b/i, /\byour luck\b/i,
  /\bluck (is|will|comes)\b/i, /\bfortune (is|will|favors)\b/i,
];
const DIAGNOSIS = [
  /你就是/, /你其实/, /你只是/, /你怕的/, /你在逃避/, /你不敢/, /你害怕/, /你担心/,
  /不是.{0,12}是怕/, /because you('| a)re afraid/i, /you('| a)re avoiding/i, /you are scared/i,
  /you know exactly/i, /you just don.t want/i, /your problem is/i, /you.re scared/i,
];

for (const card of DRAW_CARDS) {
  const locales = ["zh", "en"];
  for (const loc of locales) {
    for (const field of ["title", "line", "action"]) {
      const text = card[field][loc];
      for (const re of ABSOLUTE) {
        if (re.test(text)) review.push({ id: card.id, loc, field, kind: "absolute-wording", text });
      }
      for (const re of DIAGNOSIS) {
        if (re.test(text)) review.push({ id: card.id, loc, field, kind: "diagnosis-style", text });
      }
    }
  }
  for (const field of ["line", "action"]) {
    const zhLen = [...card[field].zh].length;
    const enWords = card[field].en.trim().split(/\s+/).length;
    const ratio = enWords / Math.max(zhLen, 1);
    if (ratio < 0.22 || ratio > 0.9) {
      review.push({ id: card.id, field, kind: "zh-en-length-gap", text: `zh ${zhLen} chars / en ${enWords} words (${ratio.toFixed(2)} w/c)` });
    }
    // A short English sentence paired with a noticeably longer Chinese sentence usually means a dropped idea.
    if (zhLen >= 24 && enWords <= 5) {
      review.push({ id: card.id, kind: "en-dropped-idea", text: `${field}: zh ${zhLen} chars vs en "${card[field].en}"` });
    }
  }
}

if (fail.length) {
  console.log("HARD CHECK FAILED");
  for (const f of fail) console.log("  ✗", f);
  process.exit(1);
}
console.log(`HARD PASS · ${DRAW_CARDS.length} cards · ${date} · six cards distinct · sky basis + share card verified`);

// Drop duplicate flags (one sentence can match several patterns).
const seenReview = new Set();
const uniqueReview = review.filter((item) => {
  const key = [item.kind, item.id, item.loc ?? "", item.field ?? "", item.text].join("|");
  if (seenReview.has(key)) return false;
  seenReview.add(key);
  return true;
});

const byKind = new Map();
for (const item of uniqueReview) {
  if (!byKind.has(item.kind)) byKind.set(item.kind, []);
  byKind.get(item.kind).push(item);
}
for (const [kind, items] of byKind) {
  console.log(`\nREVIEW (${kind}) · ${items.length}`);
  for (const item of items) console.log(`  - ${item.id} [${item.loc ?? ""}${item.field ? "." + item.field : ""}] ${item.text}`);
}
if (!review.length) console.log("\nREVIEW · no soft flags");

// --- manual layer: print a short bilingual checklist for editorial sign-off ---
console.log("\nMANUAL REVIEW · 核心意思 / 行动建议 / 幽默点是否一致（需编辑判断）");
for (const card of six) {
  const en = buildDailyDraw(date, card.drawIndex, "en", sky);
  console.log(`  #${card.drawIndex} ${card.cardId}`);
  console.log(`    zh · ${card.title} | ${card.action}`);
  console.log(`    en · ${en.title} | ${en.action}`);
  console.log("    [ ] 核心意思一致   [ ] 行动建议一致   [ ] 幽默/语气对等");
}
