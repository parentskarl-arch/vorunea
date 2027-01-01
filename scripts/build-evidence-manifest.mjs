#!/usr/bin/env node
/**
 * Build a deterministic SHA-256 evidence manifest for original content assets.
 * Submit evidence/content-hashes.json (or its aggregateSha256) to a trusted
 * timestamp / copyright registration service to establish a time-stamped record.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "evidence/content-hashes.json");

const ASSETS = [
  "src/features/zodiac/data.ts",
  "src/features/zodiac/questions.ts",
  "src/features/horoscope/copy.ts",
  "src/features/horoscope/transit-reading.ts",
  "src/features/horoscope/period-data.ts",
  "src/features/horoscope/period-reading.ts",
  "src/features/horoscope/sign-pages-copy.ts",
  "src/features/ai-reading/knowledge.ts",
  "src/features/ai-reading/labels.ts",
  "src/features/ai-reading/interpreter.ts",
  "src/features/ai-reading/questions.ts",
  "src/features/ai-reading/free-question.ts",
  "src/features/ai-reading/aspect-prose.ts",
  "src/features/ai-reading/synthesis.ts",
  "src/features/ai-reading/llm.ts",
  "src/features/daily-draw/fortune.ts",
  "src/features/daily-draw/copy.ts",
  "src/features/daily-draw/ledger.ts",
  "src/features/birth-chart/share-card.ts",
  "src/features/compatibility/share-card.ts",
  "src/features/compatibility/invite.ts",
  "src/features/compatibility/invite-copy.ts",
  "src/components/astrology/ChartWheel.tsx",
  "public/brand/logo.svg",
  "public/manifest.webmanifest",
  "messages/en.json",
  "messages/zh.json",
  "src/lib/brand.ts",
  "THIRD_PARTY_NOTICES.md",
];

const items = ASSETS.map((rel) => {
  const abs = path.join(ROOT, rel);
  const buf = fs.readFileSync(abs);
  return {
    path: rel,
    bytes: buf.length,
    sha256: crypto.createHash("sha256").update(buf).digest("hex"),
  };
});

const aggregate = crypto
  .createHash("sha256")
  .update(items.map((i) => `${i.path}:${i.sha256}`).join("\n"))
  .digest("hex");

let gitHead = null;
try {
  gitHead = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
} catch {
  gitHead = null;
}

const manifest = {
  purpose: "Content authorship and timestamp evidence / 内容原创性与时间存证清单",
  generatedAt: new Date().toISOString(),
  gitHead,
  ownershipNote:
    "Original copy, editorial rules, SVG templates and code authored for this project; third-party data and licences are listed in THIRD_PARTY_NOTICES.md. AI-generated wording is not claimed as exclusive copyright.",
  assetCount: items.length,
  aggregateSha256: aggregate,
  items,
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(`Wrote ${path.relative(ROOT, OUT)}: ${items.length} assets, aggregate ${aggregate}`);
