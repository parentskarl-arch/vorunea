#!/usr/bin/env node
/** Resilience / SEO structured-data / bilingual error UX acceptance checks. */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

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
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const en = JSON.parse(read("messages/en.json"));
const zh = JSON.parse(read("messages/zh.json"));

// 1. Localized error / not-found boundaries exist
ok("bilingual error and not-found boundaries exist", () => {
  for (const file of ["error.tsx", "not-found.tsx"]) {
    assert.ok(read(`src/app/[locale]/${file}`).includes('"System"'), `${file}: missing System namespace`);
  }
  for (const key of ["errorTitle", "errorBody", "retry", "goHome", "notFoundTitle", "notFoundBody", "loading"]) {
    assert.equal(typeof en.System[key], "string", `en.System.${key}`);
    assert.equal(typeof zh.System[key], "string", `zh.System.${key}`);
  }
  assert.ok(read("src/app/[locale]/error.tsx").includes("onClick={reset}"));
  assert.ok(read("src/app/[locale]/not-found.tsx").includes('href="/birth-chart"'));
  const rootNotFound = read("src/app/not-found.tsx");
  assert.ok(rootNotFound.includes("x-astra-pathname"));
  assert.ok(rootNotFound.includes('messages/en.json') && rootNotFound.includes('messages/zh.json'));
  assert.ok(read("src/proxy.ts").includes('headers.set("x-astra-pathname"'));
});

// 2. Rate-limit feedback is localized and wired into every user-facing form
ok("429 rate-limit message is bilingual and wired into forms", () => {
  assert.ok(en.BirthChart.errorRateLimited.includes("wait"));
  assert.ok(zh.BirthChart.errorRateLimited.includes("稍等"));
  assert.ok(en.DailyDraw.errorRateLimited.includes("wait"));
  assert.ok(zh.DailyDraw.errorRateLimited.includes("稍等"));
  for (const file of [
    "src/components/astrology/BirthChartForm.tsx",
    "src/components/astrology/AstrologerPanel.tsx",
    "src/components/astrology/CompatibilityForm.tsx",
  ]) {
    assert.ok(read(file).includes("RATE_LIMITED"), `${file}: missing 429 handling`);
  }
});

// 3. Structured data module is safe and fact-aligned
ok("structured-data serializer escapes script-closing tokens", () => {
  const src = read("src/lib/structured-data.ts");
  assert.ok(src.includes('replace(/</g, "\\\\u003c")'));
  assert.ok(!src.includes("guaranteed"));
  assert.ok(src.includes("Equal House"));
});

await check("homepage JSON-LD parses with WebApplication and FAQPage in both locales", async () => {
  for (const [pathname, lang, title] of [
    ["/en", "en", "Page not found"],
    ["/zh", "zh", "页面不存在"],
  ]) {
    const r = await fetch(`${BASE}${pathname}`);
    assert.equal(r.status, 200, `${pathname} -> ${r.status}`);
    const html = await r.text();
    const matches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    // Layout emits site-level Organization + WebSite; the homepage adds its own WebApplication + FAQPage graph.
    assert.ok(matches.length >= 2, `${pathname}: expected site + page JSON-LD scripts, got ${matches.length}`);
    const parsed = matches.map((m) => JSON.parse(m[1]));
    for (const [i, raw] of matches.map((m, idx) => [idx, m[1]])) {
      assert.ok(!raw.includes("</script>"));
      assert.equal(parsed[i]["@context"], "https://schema.org");
    }
    const siteGraph = parsed.find((d) => (d["@graph"] ?? []).some((x) => x["@type"] === "Organization"));
    assert.ok(siteGraph, `${pathname}: missing site-level Organization/WebSite JSON-LD`);
    const data = parsed.find((d) => (d["@graph"] ?? []).some((x) => x["@type"] === "WebApplication"));
    assert.ok(data, `${pathname}: missing WebApplication/FAQPage JSON-LD`);
    const app = data["@graph"].find((x) => x["@type"] === "WebApplication");
    const faq = data["@graph"].find((x) => x["@type"] === "FAQPage");
    assert.ok(app && faq, `${pathname}: missing graph types`);
    assert.equal(app.inLanguage, lang);
    assert.equal(app.isAccessibleForFree, true);
    assert.equal(app.offers.price, "0");
    assert.ok(app.featureList.length >= 5);
    assert.equal(faq.inLanguage, lang);
    assert.equal(faq.mainEntity.length, 4);
    assert.ok(html.includes(title === "Page not found" ? "self-discovery" : "自我探索"));
    assert.ok(r.headers.get("content-security-policy")?.includes("default-src 'self'"));
  }
});

await check("unknown route renders localized 404 page in both locales", async () => {
  for (const [pathname, marker, forbidden] of [
    ["/en/this-page-does-not-exist-xyz", "Page not found", "页面不存在"],
    ["/zh/this-page-does-not-exist-xyz", "页面不存在", "Page not found"],
  ]) {
    const r = await fetch(`${BASE}${pathname}`);
    assert.equal(r.status, 404, `${pathname} -> ${r.status}`);
    const html = await r.text();
    assert.ok(html.includes(marker), `${pathname}: missing localized title`);
    assert.ok(!html.includes(forbidden), `${pathname}: wrong locale leaked`);
    assert.ok(html.includes('href="/en"') || html.includes('href="/zh"'), `${pathname}: missing home link`);
  }
});

// 4. Bilingual key parity
ok("bilingual message keys match exactly", () => {
  const flat = (o, p = "") =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === "object" && v !== null ? flat(v, p + k + ".") : [p + k]));
  const a = flat(en);
  const b = flat(zh);
  assert.equal(a.length, 528);
  assert.deepEqual([...a].sort(), [...b].sort());
});

console.log(`\n${pass}/${pass} experience checks passed`);
