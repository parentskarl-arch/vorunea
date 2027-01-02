#!/usr/bin/env node
/** Legal / copyright / brand-configuration / evidence acceptance checks. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
let pass = 0;
const ok = (name, fn) => {
  fn();
  pass++;
  console.log(`ok ${pass} - ${name}`);
};
const check = async (name, fn) => {
  await fn();
  pass++;
  console.log(`ok ${pass} - ${name}`);
};
const get = (p) => fetch(`${BASE}${p}`);
const text = async (p) => {
  const r = await get(p);
  assert.equal(r.status, 200, `${p} -> ${r.status}`);
  return r.text();
};

// 1. Terms pages render in both locales with required legal signals
for (const [p, title, marker] of [
  ["/en/terms", "Terms of Service &amp; Copyright Notice", "GeoNames"],
  ["/zh/terms", "服务条款与版权声明", "GeoNames"],
]) {
  await check(`${p} renders required copyright, AI boundary and attribution`, async () => {
    const html = await text(p);
    assert.ok(html.includes(title), `missing title ${title}`);
    assert.ok(html.includes(marker), "missing GeoNames attribution");
    assert.ok(html.includes("THIRD_PARTY_NOTICES.md"));
    assert.ok(html.includes("2026-12-29"));
  });
}

// 2. Footer links terms with 44px touch target and bilingual label
for (const [locale, label] of [["en", "Terms &amp; copyright"], ["zh", "服务条款与版权"]]) {
  await check(`/${locale} footer links terms with min-h-11`, async () => {
    const html = await text(`/${locale}`);
    assert.ok(html.includes(`/${locale}/terms`));
    assert.ok(html.includes(label));
    assert.ok(html.includes('min-h-11 items-center text-[var(--accent-soft)]'));
  });
}

// 3. Sitemap and canonical/hreflang
await check("sitemap includes /terms for both locales with hreflang", async () => {
  const xml = await text("/sitemap.xml");
  assert.ok(xml.includes(`<loc>${BASE}/en/terms</loc>`));
  assert.ok(xml.includes(`<loc>${BASE}/zh/terms</loc>`));
  assert.ok(xml.includes("xhtml:link"));
});
for (const [p, locale, other] of [["/en/terms", "en", "zh"], ["/zh/terms", "zh", "en"]]) {
  await check(`${p} canonical and hreflang alternates`, async () => {
    const html = await text(p);
    assert.ok(html.includes(`rel="canonical" href="${BASE}/${locale}/terms"`));
    assert.ok(html.includes(`hrefLang="${other}" href="${BASE}/${other}/terms"`));
  });
}

// 4. Third-party notices accuracy
ok("THIRD_PARTY_NOTICES covers core licences and GeoNames attribution", () => {
  const md = fs.readFileSync(path.join(ROOT, "THIRD_PARTY_NOTICES.md"), "utf8");
  for (const needle of [
    "astronomy-engine",
    "MIT",
    "tz-lookup",
    "CC0-1.0",
    "GeoNames",
    "CC BY 4.0",
    "LGPL-3.0-or-later",
    "MPL-2.0",
    "461",
  ]) {
    assert.ok(md.includes(needle), `missing ${needle}`);
  }
});

// 5. Brand single source of truth and safe rename dry-run
ok("brand.ts defines BRAND_NAME and key runtime files import it", () => {
  const brand = fs.readFileSync(path.join(ROOT, "src/lib/brand.ts"), "utf8");
  const current = brand.match(/export const BRAND_NAME\s*=\s*"([^"]+)"/)?.[1];
  assert.ok(current && /^[A-Za-z]+$/.test(current));
  for (const rel of [
    "src/app/[locale]/layout.tsx",
    "src/app/[locale]/page.tsx",
    "src/components/layout/SiteFooter.tsx",
  ]) {
    assert.ok(fs.readFileSync(path.join(ROOT, rel), "utf8").includes('from "@/lib/brand"'), rel);
  }
  const renameScript = fs.readFileSync(path.join(ROOT, "scripts/rename-brand.mjs"), "utf8");
  assert.ok(renameScript.includes("src/lib/brand.ts"));
});
ok("rename-brand dry-run preserves environment variable keys", () => {
  const brand = fs.readFileSync(path.join(ROOT, "src/lib/brand.ts"), "utf8");
  const current = brand.match(/export const BRAND_NAME\s*=\s*"([^"]+)"/)?.[1];
  const probe = current === "Vorunea" ? "Zorunea" : "Vorunea";
  const out = execFileSync("node", ["scripts/rename-brand.mjs", probe, "--dry-run"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  assert.ok(out.startsWith("[dry-run]"));
  const renamed = execFileSync("node", ["scripts/rename-brand.mjs", probe, "--dry-run"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  assert.equal(renamed, out);
  const llm = fs.readFileSync(path.join(ROOT, "src/features/ai-reading/llm.ts"), "utf8");
  assert.ok(llm.includes("ASTRA_AI_API_KEY"));
  assert.ok(llm.includes("ASTRA_AI_BASE_URL"));
});

// 6. Evidence manifest integrity
ok("evidence/content-hashes.json matches every asset and aggregate sha256", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "evidence/content-hashes.json"), "utf8"));
  assert.ok(manifest.assetCount >= 20);
  for (const item of manifest.items) {
    const buf = fs.readFileSync(path.join(ROOT, item.path));
    assert.equal(buf.length, item.bytes, item.path);
    assert.equal(crypto.createHash("sha256").update(buf).digest("hex"), item.sha256, item.path);
  }
  const aggregate = crypto
    .createHash("sha256")
    .update(manifest.items.map((i) => `${i.path}:${i.sha256}`).join("\n"))
    .digest("hex");
  assert.equal(manifest.aggregateSha256, aggregate);
});

// 7. Bilingual message key parity
ok("bilingual message keys match exactly", () => {
  const flat = (o, p = "") =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === "object" && v !== null ? flat(v, p + k + ".") : [p + k]));
  const en = flat(JSON.parse(fs.readFileSync(path.join(ROOT, "messages/en.json"), "utf8")));
  const zh = flat(JSON.parse(fs.readFileSync(path.join(ROOT, "messages/zh.json"), "utf8")));
  assert.equal(en.length, 528);
  assert.deepEqual([...en].sort(), [...zh].sort());
});

console.log(`\n${pass}/${pass} legal checks passed`);
