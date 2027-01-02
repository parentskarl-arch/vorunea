/**
 * Verifies the 48 planet-in-sign knowledge pages (96 locale URLs), hub index,
 * internal links, visible breadcrumbs and sitemap entries.
 * Run against a live server: ASTRA_BASE_URL=http://127.0.0.1:3000 node scripts/verify-planet-placements.mjs
 */
import assert from "node:assert/strict";

const BASE = (process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];
const PLANETS = ["sun", "moon", "venus", "mars"];
const PLACEMENTS = PLANETS.flatMap((planet) => SIGNS.map((sign) => `${planet}-${sign}`));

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

assert.equal(PLACEMENTS.length, 48, "expected 48 placements");

await check("All 96 placement pages return 200 with unique titles, canonical, hreflang and breadcrumbs", async () => {
  const titles = new Set();
  for (const locale of ["en", "zh"]) {
    for (const placement of PLACEMENTS) {
      const path = `/${locale}/planets/${placement}`;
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
      assert.ok(html.includes(`href="/${locale}/planets"`), `${path} missing hub link`);
      assert.ok(html.includes(`href="/${locale}/birth-chart"`), `${path} missing birth chart CTA`);
      assert.ok(html.includes("How it tends to show up") || html.includes("通常怎么表现出来"), `${path} missing core copy`);
    }
  }
  assert.equal(titles.size, 96, `titles are not unique: ${titles.size}/96`);
});

await check("Invalid placement slugs do not expose content", async () => {
  for (const path of [
    "/en/planets/sun-notasign",
    "/zh/planets/mercury-aries",
    "/en/planets/aries-taurus",
  ]) {
    const res = await fetch(`${BASE}${path}`);
    const html = await res.text();
    assert.ok(res.status === 404 || html.includes("NEXT_HTTP_ERROR_FALLBACK"), `${path} exposes content`);
    assert.ok(!html.includes("How it tends to show up") && !html.includes("通常怎么表现出来"), `${path} renders placement content`);
  }
});

await check("Hub index lists all 48 placements in both locales", async () => {
  for (const locale of ["en", "zh"]) {
    const { status, html } = await get(`/${locale}/planets`);
    assert.equal(status, 200);
    for (const placement of PLACEMENTS) {
      assert.ok(html.includes(`href="/${locale}/planets/${placement}"`), `hub missing ${placement}`);
    }
    assert.ok(html.includes('<nav aria-label="Breadcrumb"'), "hub missing visible breadcrumb");
  }
});

await check("Birth chart and zodiac profile pages link into the placements", async () => {
  for (const locale of ["en", "zh"]) {
    const tool = await get(`/${locale}/birth-chart`);
    assert.ok(tool.html.includes(`href="/${locale}/planets"`), `${locale}/birth-chart missing hub link`);
    for (const sign of SIGNS) {
      const { html } = await get(`/${locale}/zodiac/${sign}`);
      for (const planet of PLANETS) {
        const id = `${planet}-${sign}`;
        assert.ok(html.includes(`href="/${locale}/planets/${id}"`), `/${locale}/zodiac/${sign} missing ${id}`);
      }
      assert.ok(html.includes(`href="/${locale}/planets"`), `/${locale}/zodiac/${sign} missing hub link`);
    }
  }
});

await check("Each placement page links to its sibling placements and sign profile", async () => {
  for (const locale of ["en", "zh"]) {
    for (const placement of PLACEMENTS) {
      const [planet, sign] = placement.split("-");
      const { html } = await get(`/${locale}/planets/${placement}`);
      for (const other of PLANETS.filter((p) => p !== planet)) {
        assert.ok(html.includes(`href="/${locale}/planets/${other}-${sign}"`), `${placement} missing sibling planet ${other}`);
      }
      for (const other of SIGNS.filter((s) => s !== sign)) {
        assert.ok(html.includes(`href="/${locale}/planets/${planet}-${other}"`), `${placement} missing sibling sign ${other}`);
      }
      assert.ok(html.includes(`href="/${locale}/zodiac/${sign}"`), `${placement} missing sign profile link`);
    }
  }
});

await check("Sitemap lists all 98 new URLs with x-default and UTC midnight lastmod", async () => {
  const res = await fetch(`${BASE}/sitemap.xml`);
  assert.equal(res.status, 200);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.equal(new Set(urls).size, urls.length, "sitemap has duplicate URLs");
  for (const locale of ["en", "zh"]) {
    assert.ok(urls.includes(`/${locale}/planets`));
    for (const placement of PLACEMENTS) {
      assert.ok(urls.includes(`/${locale}/planets/${placement}`), `sitemap missing ${placement}`);
    }
  }
  assert.ok(xml.includes('rel="alternate" hreflang="x-default"'), "sitemap missing x-default hreflang");
  const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  for (const block of blocks) {
    const lastmod = (block.match(/<lastmod>([^<]+)<\/lastmod>/) ?? [])[1];
    assert.match(lastmod ?? "", /^\d{4}-\d{2}-\d{2}T00:00:00\+00:00$/, `bad lastmod: ${lastmod}`);
  }
});

console.log(`\nPlanet placements: ${passed}/${passed} checks passed.`);
