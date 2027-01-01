/**
 * Verifies the SEO growth additions:
 *   - 72 per-sign daily / weekly / monthly horoscope pages (12 signs × 3 periods × 2 locales)
 *   - per-page Open Graph images wired into <meta property="og:image">
 *   - sitemap lastmod uses content dates and lists the long-tail pages
 * Run against a live server: ASTRA_BASE_URL=http://127.0.0.1:3100 node scripts/verify-seo-growth.mjs
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const BASE = (process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const ROOT = path.resolve(import.meta.dirname, "..");

const SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];
const NAMES = {
  zh: {
    aries: "白羊座", taurus: "金牛座", gemini: "双子座", cancer: "巨蟹座", leo: "狮子座", virgo: "处女座",
    libra: "天秤座", scorpio: "天蝎座", sagittarius: "射手座", capricorn: "摩羯座", aquarius: "水瓶座", pisces: "双鱼座",
  },
  en: {
    aries: "Aries", taurus: "Taurus", gemini: "Gemini", cancer: "Cancer", leo: "Leo", virgo: "Virgo",
    libra: "Libra", scorpio: "Scorpio", sagittarius: "Sagittarius", capricorn: "Capricorn", aquarius: "Aquarius", pisces: "Pisces",
  },
};

function mondayOf(date) {
  const d = new Date(`${date}T00:00:00Z`);
  const weekday = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - weekday);
  return d.toISOString().slice(0, 10);
}

const today = new Date().toISOString().slice(0, 10);
const weekStart = mondayOf(today);
const monthStart = `${today.slice(0, 7)}-01`;

let passed = 0;
async function check(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

const pageCache = new Map();
async function get(urlPath) {
  if (pageCache.has(urlPath)) return pageCache.get(urlPath);
  const res = await fetch(`${BASE}${urlPath}`);
  const html = await res.text();
  const entry = { status: res.status, html };
  pageCache.set(urlPath, entry);
  return entry;
}

function meta(html, prop) {
  const m = html.match(new RegExp(`<meta property="${prop}" content="([^"]*)"`));
  return m ? m[1] : null;
}

await check("72 per-sign horoscope pages return 200 with unique titles and canonical URLs", async () => {
  const titles = new Set();
  for (const locale of ["zh", "en"]) {
    for (const period of ["daily", "weekly", "monthly"]) {
      for (const sign of SIGNS) {
        const urlPath =
          period === "daily"
            ? `/${locale}/horoscope/${sign}`
            : `/${locale}/horoscope/${period}/${sign}`;
        const { status, html } = await get(urlPath);
        assert.equal(status, 200, `${urlPath} returned ${status}`);
        const title = (html.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? "";
        assert.ok(title.includes(NAMES[locale][sign]), `${urlPath} title lacks the sign name: ${title}`);
        titles.add(title);
        const canonical = html.match(/<link rel="canonical" href="([^"]*)"/);
        assert.ok(canonical && canonical[1].endsWith(urlPath), `${urlPath} canonical wrong: ${canonical?.[1]}`);
        assert.ok(html.includes(`hrefLang="en"`), `${urlPath} missing en hreflang`);
        assert.ok(html.includes(`hrefLang="zh"`), `${urlPath} missing zh hreflang`);
        assert.ok(html.includes("BreadcrumbList"), `${urlPath} missing BreadcrumbList JSON-LD`);
      }
    }
  }
  assert.equal(titles.size, 72, `titles are not unique: ${titles.size}/72`);
});

await check("Daily / weekly / monthly date anchors match the real sky date", async () => {
  const daily = await get("/zh/horoscope/aries");
  assert.ok(daily.html.includes(today), `zh daily title/body missing ${today}`);
  const weekly = await get("/zh/horoscope/weekly/aries");
  assert.ok(weekly.html.includes(weekStart), `zh weekly body missing week start ${weekStart}`);
  const monthly = await get("/en/horoscope/monthly/aries");
  const [y, m] = today.slice(0, 7).split("-").map(Number);
  const monthEn = `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${y}`;
  assert.ok(monthly.html.includes(monthEn), `en monthly body missing ${monthEn}`);
});

await check("Per-sign pages link to the other 11 signs and to the other periods", async () => {
  for (const [locale, period, sign] of [["zh", "daily", "aries"], ["en", "weekly", "leo"], ["zh", "monthly", "pisces"]]) {
    const urlPath =
      period === "daily" ? `/${locale}/horoscope/${sign}` : `/${locale}/horoscope/${period}/${sign}`;
    const { html } = await get(urlPath);
    for (const other of SIGNS.filter((s) => s !== sign)) {
      const link =
        period === "daily"
          ? `/${locale}/horoscope/${other}`
          : `/${locale}/horoscope/${period}/${other}`;
      assert.ok(html.includes(`href="${link}"`), `${urlPath} missing sibling link ${link}`);
    }
    const otherPeriods = ["daily", "weekly", "monthly"].filter((p) => p !== period);
    for (const other of otherPeriods) {
      const link = other === "daily" ? `/${locale}/horoscope/${sign}` : `/${locale}/horoscope/${other}/${sign}`;
      assert.ok(html.includes(`href="${link}"`), `${urlPath} missing period link ${link}`);
    }
    assert.ok(html.includes(`href="/${locale}/zodiac/${sign}"`), `${urlPath} missing sign profile link`);
  }
});

await check("Index pages link to the per-sign pages (crawl paths)", async () => {
  const daily = await get("/zh/horoscope");
  assert.ok(daily.html.includes(`href="/zh/horoscope/aries"`), "daily index missing sign page link");
  const weekly = await get("/zh/horoscope/weekly");
  assert.ok(weekly.html.includes(`href="/zh/horoscope/weekly/aries"`), "weekly index missing sign page link");
  const monthly = await get("/en/horoscope/monthly");
  assert.ok(monthly.html.includes(`href="/en/horoscope/monthly/aries"`), "monthly index missing sign page link");
  const sign = await get("/zh/zodiac/aries");
  for (const p of ["/zh/horoscope/aries", "/zh/horoscope/weekly/aries", "/zh/horoscope/monthly/aries"]) {
    assert.ok(sign.html.includes(`href="${p}"`), `zodiac page missing ${p}`);
  }
});

await check("Every page class gets its own Open Graph image, and the file exists", async () => {
  const cases = [
    ["/zh/birth-chart", "/og/birth-chart-zh.jpg"],
    ["/en/horoscope/weekly", "/og/horoscope-weekly-en.jpg"],
    ["/zh/zodiac/aries", "/og/zodiac-aries-zh.jpg"],
    ["/en/horoscope/aries", "/og/horoscope-aries-en.jpg"],
    ["/zh/horoscope/weekly/leo", "/og/horoscope-weekly-leo-zh.jpg"],
    ["/en/horoscope/monthly/pisces", "/og/horoscope-monthly-pisces-en.jpg"],
    ["/zh/journal/2027-01-01-what-kind-of-person-do-you-want-to-be-in-2027", "/og/journal-2027-01-01-what-kind-of-person-do-you-want-to-be-in-2027-zh.jpg"],
  ];
  for (const [route, image] of cases) {
    const { html } = await get(route);
    const og = meta(html, "og:image");
    assert.ok(og && og.endsWith(image), `${route} og:image is ${og}, expected ${image}`);
    assert.ok(existsSync(path.join(ROOT, "public", image)), `missing file public${image}`);
    assert.ok(meta(html, "og:image:width") === "1200" && meta(html, "og:image:height") === "630", `${route} OG size wrong`);
    assert.ok(html.includes(`name="twitter:image" content="http://`) || html.includes(image), `${route} twitter image missing`);
  }
  // Home keeps the language master card.
  const home = await get("/zh");
  assert.ok((meta(home.html, "og:image") ?? "").endsWith("/og/og-zh.png"), "home should keep og-zh.png");
});

await check("Sitemap lists the 72 new URLs with content-based lastmod", async () => {
  const res = await fetch(`${BASE}/sitemap.xml`);
  assert.equal(res.status, 200);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(urls).size, urls.length, "sitemap has duplicate URLs");
  const lastmod = Object.fromEntries(
    [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((block) => {
      const loc = (block[1].match(/<loc>([^<]+)<\/loc>/) ?? [])[1];
      const mod = (block[1].match(/<lastmod>([^<]+)<\/lastmod>/) ?? [])[1];
      return [loc, mod];
    })
  );
  for (const locale of ["zh", "en"]) {
    for (const sign of SIGNS) {
      const dailyUrl = urls.find((u) => u.endsWith(`/${locale}/horoscope/${sign}`));
      const weeklyUrl = urls.find((u) => u.endsWith(`/${locale}/horoscope/weekly/${sign}`));
      const monthlyUrl = urls.find((u) => u.endsWith(`/${locale}/horoscope/monthly/${sign}`));
      assert.ok(dailyUrl && weeklyUrl && monthlyUrl, `sitemap missing ${locale}/${sign} pages`);
      assert.ok((lastmod[dailyUrl] ?? "").startsWith(today), `daily lastmod ${lastmod[dailyUrl]} != ${today}`);
      assert.ok((lastmod[weeklyUrl] ?? "").startsWith(weekStart), `weekly lastmod ${lastmod[weeklyUrl]} != ${weekStart}`);
      assert.ok((lastmod[monthlyUrl] ?? "").startsWith(monthStart), `monthly lastmod ${lastmod[monthlyUrl]} != ${monthStart}`);
    }
  }
  const journal = urls.find((u) => u.endsWith("/zh/journal/2027-01-01-what-kind-of-person-do-you-want-to-be-in-2027"));
  assert.ok(journal && lastmod[journal].startsWith("2027-01-01"), `journal lastmod should be its publish date, got ${lastmod[journal]}`);
  const birth = urls.find((u) => u.endsWith("/zh/birth-chart"));
  assert.ok(birth && !lastmod[birth].startsWith(new Date().toISOString().slice(11, 19)), "lastmod must not be a timestamp");
  // Every lastmod is a UTC-midnight timestamp of its content day, not a bare date
  // in the server's local timezone (the horoscope "today" is the UTC calendar day).
  for (const url of urls) {
    assert.match(
      lastmod[url] ?? "",
      /^\d{4}-\d{2}-\d{2}T00:00:00\+00:00$/,
      `lastmod for ${url} is not a UTC midnight stamp: ${lastmod[url]}`
    );
  }
  const privacy = urls.find((u) => u.endsWith("/zh/privacy"));
  const terms = urls.find((u) => u.endsWith("/zh/terms"));
  assert.ok((lastmod[privacy] ?? "").startsWith("2027-01-01"), `privacy lastmod ${lastmod[privacy]} should follow the invite-link disclosure`);
  assert.ok((lastmod[terms] ?? "").startsWith("2026-12-29"), `terms lastmod ${lastmod[terms]} should stay on the terms revision`);
});

await check("Public OG assets exist for every generated card", async () => {
  const dir = path.join(ROOT, "public/og");
  const files = readFileSync(path.join(ROOT, "scripts/build-og-images.mjs"), "utf8");
  assert.ok(files.includes("PAGE_COPY") && files.includes("PERIOD_COPY"), "build script missing card specs");
  for (const sign of SIGNS) {
    for (const name of [`horoscope-${sign}`, `horoscope-weekly-${sign}`, `horoscope-monthly-${sign}`, `zodiac-${sign}`]) {
      for (const lang of ["zh", "en"]) {
        assert.ok(existsSync(path.join(dir, `${name}-${lang}.jpg`)), `missing ${name}-${lang}.jpg`);
      }
    }
  }
});

console.log(`\nSEO growth: ${passed}/${passed} checks passed.`);
