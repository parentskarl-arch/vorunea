#!/usr/bin/env node
/**
 * Export the entire Daily Draw card library (all 28 cards, zh + en) for editorial
 * review: id, glyph, tier, anchor, title, body (paragraphs preserved), action,
 * plus character/word counts used by the quality gate.
 *
 * Usage: node --import ./scripts/ts-alias-register.mjs scripts/export-daily-draw-library.mjs [outdir]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DRAW_CARDS, TIER_NAMES, ANCHOR_LABELS } from "@/features/daily-draw/copy";

const outDir = process.argv[2] ?? "reports";
mkdirSync(outDir, { recursive: true });

const cards = DRAW_CARDS.map((c, i) => ({
  order: i + 1,
  id: c.id,
  glyph: c.glyph,
  tier: c.tier,
  tierLabel: TIER_NAMES[c.tier],
  anchor: c.anchor,
  anchorLabel: ANCHOR_LABELS[c.anchor],
  zh: {
    title: c.title.zh,
    line: c.line.zh,
    action: c.action.zh,
    paragraphs: c.line.zh.split(/\n+/).filter(Boolean).length,
    lineChars: [...c.line.zh.replace(/\s+/g, "")].length,
    actionChars: [...c.action.zh].length,
  },
  en: {
    title: c.title.en,
    line: c.line.en,
    action: c.action.en,
    paragraphs: c.line.en.split(/\n+/).filter(Boolean).length,
    lineWords: c.line.en.trim().split(/\s+/).length,
    actionWords: c.action.en.trim().split(/\s+/).length,
  },
}));

const byTier = {};
const byAnchor = {};
for (const c of cards) {
  byTier[c.tier] = (byTier[c.tier] ?? 0) + 1;
  byAnchor[c.anchor] = (byAnchor[c.anchor] ?? 0) + 1;
}

const payload = {
  generatedAt: new Date().toISOString(),
  cardCount: cards.length,
  byTier,
  byAnchor,
  uniqueness: {
    zhTitles: new Set(cards.map((c) => c.zh.title)).size,
    enTitles: new Set(cards.map((c) => c.en.title)).size,
  },
  cards,
};

const jsonPath = join(outDir, "daily-draw-library.json");
writeFileSync(jsonPath, JSON.stringify(payload, null, 2) + "\n");
console.log("wrote", jsonPath);
console.log("cards", payload.cardCount, "| tiers", JSON.stringify(byTier), "| anchors", JSON.stringify(byAnchor));
