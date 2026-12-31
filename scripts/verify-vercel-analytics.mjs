#!/usr/bin/env node
/**
 * Guards for Vercel Web Analytics (Hobby / free tier) wiring.
 * Free tier facts: 50k events/month, 1-month reporting window, no custom events, no UTM breakdown.
 * Page views + referrers + devices + countries are included; our own event layer covers funnels.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), "utf8");
let pass = 0;
const check = (name, fn) => {
  fn();
  pass++;
  console.log(`✓ ${name}`);
};

check("@vercel/analytics is a declared and installed dependency", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.ok(pkg.dependencies["@vercel/analytics"], "dependency missing from package.json");
  const installed = JSON.parse(read("node_modules/@vercel/analytics/package.json"));
  assert.match(installed.version, /^\d+\.\d+\.\d+$/);
  assert.ok(pkg.dependencies["@vercel/analytics"].replace(/^[^\d]*/, "") === installed.version ||
    installed.version.startsWith(pkg.dependencies["@vercel/analytics"].replace(/^[^\d]*/, "").split(".").slice(0, 2).join(".")));
});

check("locale layout renders <Analytics /> unconditionally inside <body>", () => {
  const layout = read("src/app/[locale]/layout.tsx");
  assert.ok(layout.includes('import { Analytics } from "@vercel/analytics/next";'));
  const renderAt = layout.indexOf("<Analytics />");
  const bodyAt = layout.indexOf("<body");
  assert.ok(renderAt > bodyAt && renderAt > 0, "<Analytics /> must sit inside <body>");
  assert.ok(!/process\.env[^\n]*\n?[^\n]*<Analytics/.test(layout), "<Analytics /> must not be gated by an env check");
  // /next is the supported entry; the root entry only exposes raw inject/track helpers.
  assert.ok(!layout.includes('from "@vercel/analytics"'));
});

check("CSP still allows the same-origin analytics script and beacon", () => {
  const config = read("next.config.ts");
  const csp = config.slice(config.indexOf("Content-Security-Policy"));
  const scriptSrc = /"script-src ([^"]+)"/.exec(csp)?.[1] ?? "";
  const connectSrc = /"connect-src ([^"]+)"/.exec(csp)?.[1] ?? "";
  assert.ok(scriptSrc.split(/\s+/).includes("'self'"), "script-src must keep 'self' (script is proxied at /<base>/script.js)");
  assert.ok(!scriptSrc.includes("*"), "script-src must not be widened to a wildcard");
  assert.ok(connectSrc.split(/\s+/).includes("'self'"), "connect-src must keep 'self' (beacon posts to /<base>/view)");
});

check("analytics script path resolves same-origin, not a third-party host", () => {
  const dist = read("node_modules/@vercel/analytics/dist/next/index.mjs");
  assert.ok(dist.includes('"/_vercel/insights/script.js"'), "fallback script must be same-origin");
  assert.ok(dist.includes("NEXT_PUBLIC_VERCEL_OBSERVABILITY_BASEPATH"), "project basePath support expected");
  assert.ok(!dist.includes('src = "https://va.vercel-scripts.com') || dist.includes("isDevelopment()"), "third-party host only allowed in dev");
});

check("no Vercel custom events are emitted (Hobby plan excludes them)", () => {
  const files = ["src/app/[locale]/layout.tsx", "src/components/layout/SiteHeader.tsx"];
  for (const file of files) {
    const src = read(file);
    assert.ok(!/\btrack\s*\(/.test(src), `${file} must not call track() from @vercel/analytics`);
  }
});

check("privacy copy discloses Vercel Web Analytics truthfully in both locales", () => {
  const zh = JSON.parse(read("messages/zh.json")).Privacy.sections.analytics.body;
  const en = JSON.parse(read("messages/en.json")).Privacy.sections.analytics.body;
  assert.ok(zh.includes("Vercel Web Analytics") && zh.includes("不使用 Cookie"));
  assert.ok(en.includes("Vercel Web Analytics") && en.includes("cookieless"));
});

console.log(`\nVercel Web Analytics checks: ${pass}/${pass} passed.`);
