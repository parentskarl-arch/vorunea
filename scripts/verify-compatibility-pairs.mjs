/**
 * Verifies the 66 Sun-sign pairing pages (132 locale URLs), index page,
 * internal links, visible breadcrumbs and sitemap entries.
 * Run against a live server: ASTRA_BASE_URL=http://127.0.0.1:3100 node scripts/verify-compatibility-pairs.mjs
 */
import assert from "node:assert/strict";

const BASE = (process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];
const PAIRS = SIGNS.flatMap((a, i) => SIGNS.slice(i + 1).map((b) => `${a}-${b}`));

let passed = 0;
async function check(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

const cache = new Map();
async function get(urlPath) {
  if (cache.has(urlPath)) return cache.get(urlPath);
  const res = await fetch(`${BASE}${urlPath}`);
  const html = await res.text();
  const entry = { status: res.status, html };
  cache.set(urlPath, entry);
  return entry;
}

assert.equal(PAIRS.length, 66, "expected 66 unordered pairs");

await check("All 132 pair pages return 200 with unique titles, canonical, hreflang and breadcrumbs", async () => {
  const titles = new Set();
  for (const locale of ["en", "zh"]) {
    for (const pair of PAIRS) {
      const path = `/${locale}/compatibility/${pair}`;
      const { status, html } = await get(path);
      assert.equal(status, 200, `${path} returned ${status}`);
      const title = (html.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? "";
      assert.ok(title.includes("Vorunea"), `${path} title missing brand: ${title}`);
      titles.add(title);
      const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) ?? [])[1];
      assert.ok(canonical && canonical.endsWith(path), `${path} canonical wrong: ${canonical}`);
      for (const hreflang of ["en", "zh", "x-default"]) {
        assert.ok(html.includes(`hrefLang="${hreflang}"`), `${path} missing hreflang ${hreflang}`);
      }
      assert.ok(html.includes('<nav aria-label="Breadcrumb"'), `${path} missing visible breadcrumb`);
      assert.ok(html.includes("BreadcrumbList"), `${path} missing BreadcrumbList JSON-LD`);
      assert.ok(html.includes(`href="/${locale}/compatibility/pairs"`), `${path} missing hub link`);
      assert.ok(html.includes(`href="/${locale}/compatibility"`), `${path} missing synastry CTA`);
    }
  }
  assert.equal(titles.size, 132, `titles are not unique: ${titles.size}/132`);
});

await check("Reversed slugs redirect to canonical; unknown slugs are not found", async () => {
  for (const [path, target] of [
    ["/en/compatibility/taurus-aries", "/en/compatibility/aries-taurus"],
    ["/zh/compatibility/pisces-leo", "/zh/compatibility/leo-pisces"],
  ]) {
    const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
    assert.ok(res.status === 307 || res.status === 308, `${path} should redirect, got ${res.status}`);
    assert.equal(new URL(res.headers.get("location"), BASE).pathname, target);
  }
  for (const path of [
    "/zh/compatibility/aries-aries",
    "/en/compatibility/aries-notasign",
  ]) {
    const res = await fetch(`${BASE}${path}`);
    const html = await res.text();
    // Next.js PPR can emit one cold soft-404 (200 with its not-found fallback);
    // subsequent renders return a hard 404. Neither exposes pair content.
    assert.ok(res.status === 404 || html.includes("NEXT_HTTP_ERROR_FALLBACK"), `${path} exposes content`);
    assert.ok(!html.includes("What tends to click") && !html.includes("容易合拍的地方"), `${path} renders pair content`);
  }
});

await check("Hub index lists all 66 pairings in both locales", async () => {
  for (const locale of ["en", "zh"]) {
    const { status, html } = await get(`/${locale}/compatibility/pairs`);
    assert.equal(status, 200);
    for (const pair of PAIRS) {
      assert.ok(html.includes(`href="/${locale}/compatibility/${pair}"`), `hub missing ${pair}`);
    }
    assert.ok(html.includes('<nav aria-label="Breadcrumb"'), "hub missing visible breadcrumb");
  }
});

await check("Tool page and zodiac profile pages link into the pairings", async () => {
  const tool = await get("/en/compatibility");
  assert.ok(tool.html.includes('href="/en/compatibility/pairs"'), "compatibility page missing hub link");
  assert.ok(tool.html.includes('href="/en/compatibility/aries-taurus"'), "compatibility page missing pair preview");
  for (const sign of SIGNS) {
    const { html } = await get(`/en/zodiac/${sign}`);
    const expected = PAIRS.filter((p) => p.startsWith(`${sign}-`) || p.endsWith(`-${sign}`));
    assert.equal(expected.length, 11);
    for (const pair of expected) {
      assert.ok(html.includes(`href="/en/compatibility/${pair}"`), `/zodiac/${sign} missing ${pair}`);
    }
  }
});

await check("Sitemap lists all 134 new URLs with x-default and UTC midnight lastmod", async () => {
  const res = await fetch(`${BASE}/sitemap.xml`);
  assert.equal(res.status, 200);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.equal(new Set(urls).size, urls.length, "sitemap has duplicate URLs");
  for (const locale of ["en", "zh"]) {
    assert.ok(urls.includes(`/${locale}/compatibility/pairs`));
    for (const pair of PAIRS) {
      assert.ok(urls.includes(`/${locale}/compatibility/${pair}`), `sitemap missing ${pair}`);
    }
  }
  assert.ok(xml.includes('rel="alternate" hreflang="x-default"'), "sitemap missing x-default hreflang");
  const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  for (const block of blocks) {
    const lastmod = (block.match(/<lastmod>([^<]+)<\/lastmod>/) ?? [])[1];
    assert.match(lastmod ?? "", /^\d{4}-\d{2}-\d{2}T00:00:00\+00:00$/, `bad lastmod: ${lastmod}`);
  }
});

console.log(`\nCompatibility pairs: ${passed}/${passed} checks passed.`);
