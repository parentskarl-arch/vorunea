#!/usr/bin/env node
/**
 * One-command brand rename with src/lib/brand.ts as the single source of truth.
 *
 * Usage:
 *   node scripts/rename-brand.mjs <NewName> [--dry-run]
 *
 * Reads the current BRAND_NAME from src/lib/brand.ts, replaces standalone word
 * occurrences in user-facing files, and updates BRAND_NAME. Environment keys
 * like ASTRA_AI_API_KEY / ASTRA_BASE_URL are never touched.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const BRAND_FILE = path.join(ROOT, "src/lib/brand.ts");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const nextName = args.find((a) => !a.startsWith("--"));

if (!nextName || !/^[A-Za-z][A-Za-z0-9]{1,23}$/.test(nextName)) {
  console.error("Usage: node scripts/rename-brand.mjs <NewName> [--dry-run]");
  console.error("NewName must be 2-24 ASCII letters/digits, starting with a letter.");
  process.exit(1);
}

const brandSrc = fs.readFileSync(BRAND_FILE, "utf8");
const match = brandSrc.match(/export const BRAND_NAME\s*=\s*"([^"]+)"/);
if (!match) {
  console.error("Could not read BRAND_NAME from src/lib/brand.ts");
  process.exit(1);
}
const oldName = match[1];
if (oldName === nextName) {
  console.log(`Brand is already "${nextName}". Nothing to do.`);
  process.exit(0);
}

const pattern = new RegExp(`\\b${oldName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g");

const targets = [
  "src",
  "messages",
  "public/manifest.webmanifest",
  "scripts",
  "README.md",
  "THIRD_PARTY_NOTICES.md",
  "AGENTS.md",
];
const skipFiles = new Set(["scripts/rename-brand.mjs"]);

function collect(rel) {
  const abs = path.join(ROOT, rel);
  if (skipFiles.has(rel)) return [];
  const stat = fs.statSync(abs);
  if (stat.isFile()) return /\.(ts|tsx|mjs|js|json|md|webmanifest|py)$/.test(rel) ? [rel] : [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const child = path.posix.join(rel, e.name);
    if (e.isDirectory() && (e.name === "node_modules" || e.name === ".next")) return [];
    return collect(child);
  });
}

const files = targets.flatMap(collect);
let total = 0;
const changed = [];

for (const rel of files) {
  const abs = path.join(ROOT, rel);
  const before = fs.readFileSync(abs, "utf8");
  let after;
  if (rel === "src/lib/brand.ts") {
    after = before.replace(/export const BRAND_NAME\s*=\s*"[^"]+"/, `export const BRAND_NAME = "${nextName}"`);
  } else {
    after = before.replace(pattern, nextName);
  }
  if (after === before) continue;
  const count = (before.match(pattern) ?? []).length;
  total += rel === "src/lib/brand.ts" ? 1 : count;
  changed.push(`${rel} (${rel === "src/lib/brand.ts" ? 1 : count})`);
  if (!dryRun) fs.writeFileSync(abs, after, "utf8");
}

console.log(`${dryRun ? "[dry-run] " : ""}Rename "${oldName}" -> "${nextName}": ${changed.length} files, ${total} replacements`);
for (const line of changed) console.log("  " + line);
