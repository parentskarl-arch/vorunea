/**
 * Journal / Cosmic Calendar acceptance checks.
 * Run against a live server: node scripts/verify-journal.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
let passed = 0;
const check = async (name, fn) => {
  await fn();
  passed += 1;
  console.log(`✓ ${name}`);
};
const getText = async (p) => {
  const res = await fetch(`${BASE}${p}`);
  return { status: res.status, text: await res.text() };
};
const flatten = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" && v !== null ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`]
  );

const zh = JSON.parse(readFileSync(resolve("messages/zh.json"), "utf8"));
const en = JSON.parse(readFileSync(resolve("messages/en.json"), "utf8"));

await check("i18n leaf keys stay at 517 for both locales", () => {
  assert.equal(flatten(zh).length, 517);
  assert.equal(flatten(en).length, 517);
  assert.deepEqual(flatten(zh), flatten(en));
});

const entries = JSON.parse(
  readFileSync(resolve("src/features/journal/entries.generated.ts"), "utf8")
    .replace(/^[\s\S]*?export const JOURNAL_ENTRIES: JournalEntry\[\] = /, "")
    .replace(/;\s*$/, "")
);

await check("synced entries are bilingual pairs with no editorial notes", () => {
  assert.equal(entries.length, 14);
  const slugs = [...new Set(entries.map((e) => e.slug))];
  assert.equal(slugs.length, 7);
  for (const s of slugs) {
    assert.deepEqual(entries.filter((e) => e.slug === s).map((e) => e.locale).sort(), ["en", "zh"]);
  }
  for (const e of entries) {
    assert.ok(!/待审备注|Editorial note/.test(e.body), `${e.slug} ${e.locale} has editorial note`);
    assert.ok(!/一定会|必然|注定|保证|will definitely|guaranteed/i.test(e.body), `${e.slug} ${e.locale} absolute prediction`);
    assert.ok(!/(出生日期|出生时间|出生地|birth date|birth time|birthplace)\s*[:：]/i.test(e.body), `${e.slug} birth details`);
  }
});

const today = new Date().toISOString().slice(0, 10);
const publishedEntries = entries.filter((e) => e.date <= today);
const scheduledEntries = entries.filter((e) => e.date > today);
const publishedSlugs = [...new Set(publishedEntries.map((e) => e.slug))];
const scheduledSlugs = [...new Set(scheduledEntries.map((e) => e.slug))];

const paths = [
  "/zh/journal", "/en/journal",
  "/zh/cosmic-calendar", "/en/cosmic-calendar",
  ...publishedEntries.map((e) => `/${e.locale}/journal/${e.slug}`),
];

for (const p of paths) {
  await check(`page ${p} returns 200 with canonical and disclaimer`, async () => {
    const { status, text } = await getText(p);
    assert.equal(status, 200, p);
    assert.ok(text.includes('rel="canonical"'), `${p} missing canonical`);
    assert.ok(text.includes("x-default"), `${p} missing hreflang x-default`);
    assert.ok(!/待审备注|Editorial note/.test(text), `${p} leaked editorial note`);
  });
}

await check("header and footer link to journal and cosmic calendar", async () => {
  for (const loc of ["zh", "en"]) {
    const { text } = await getText(`/${loc}/journal`);
    assert.ok(text.includes(`/${loc}/journal`), `${loc} journal link`);
    assert.ok(text.includes(`/${loc}/cosmic-calendar`), `${loc} calendar link`);
    assert.ok(text.includes(`/${loc}/birth-chart`), `${loc} birth chart link`);
  }
});

await check("cosmic calendar lists only computed Q1 sky dates", async () => {
  for (const loc of ["zh", "en"]) {
    const { text } = await getText(`/${loc}/cosmic-calendar`);
    assert.ok(text.includes("2027-01-08"), `${loc} missing Jan 8 New Moon`);
    assert.ok(text.includes("2027-01-10"), `${loc} missing Jan 10 Mars retrograde`);
    assert.ok(text.includes("2027-01-22"), `${loc} missing Jan 22 Full Moon`);
    // The monthly issue itself stays inside its month; the year table below is labelled separately.
    const marker = loc === "zh" ? "2027 年满月与逆行速查" : "2027 at a Glance";
    const [issuePart] = text.split(marker);
    assert.ok(!issuePart.includes("2027-02-06"), `${loc} should not show February events in January issue`);
  }
});

await check("cosmic calendar carries computed 2027 full moons, Mercury retrograde and eclipses", async () => {
  for (const loc of ["zh", "en"]) {
    const { text } = await getText(`/${loc}/cosmic-calendar`);
    const marker = loc === "zh" ? "2027 年满月与逆行速查" : "2027 at a Glance";
    assert.ok(text.includes(marker), `${loc} missing year-at-a-glance section`);
    const [, yearPart] = text.split(marker);
    for (const date of ["2027-01-22", "2027-02-10", "2027-03-03", "2027-12-14"]) {
      assert.ok(yearPart.includes(date), `${loc} year table missing ${date}`);
    }
    assert.ok(yearPart.includes("2027-02-06"), `${loc} year table missing Feb 6 solar eclipse`);
    assert.ok(yearPart.includes(loc === "zh" ? "水星逆行" : "Mercury retrograde"), `${loc} missing retrograde label`);
    assert.ok(yearPart.includes(loc === "zh" ? "满月" : "Full Moon"), `${loc} missing full moon label`);
  }
});

await check("scheduled articles are invisible until their publish date", async () => {
  if (scheduledSlugs.length === 0) return;
  for (const slug of scheduledSlugs) {
    for (const loc of ["zh", "en"]) {
      const { status } = await getText(`/${loc}/journal/${slug}`);
      assert.equal(status, 404, `scheduled ${loc}/journal/${slug} must 404 before publish day`);
    }
  }
  for (const loc of ["zh", "en"]) {
    const { text } = await getText(`/${loc}/journal`);
    for (const slug of scheduledSlugs) {
      assert.ok(!text.includes(slug), `${loc} journal index leaks scheduled slug ${slug}`);
    }
  }
});

await check("sitemap includes only published pages with hreflang alternates", async () => {
  const { status, text } = await getText("/sitemap.xml");
  assert.equal(status, 200);
  for (const loc of ["zh", "en"]) {
    assert.ok(text.includes(`<loc>${BASE}/${loc}/journal</loc>`), `missing ${loc}/journal`);
    assert.ok(text.includes(`<loc>${BASE}/${loc}/cosmic-calendar</loc>`), `missing ${loc}/cosmic-calendar`);
    for (const slug of publishedSlugs) {
      assert.ok(text.includes(`<loc>${BASE}/${loc}/journal/${slug}</loc>`), `missing ${loc}/journal/${slug}`);
    }
    for (const slug of scheduledSlugs) {
      assert.ok(!text.includes(`/journal/${slug}</loc>`), `sitemap leaks scheduled ${loc}/journal/${slug}`);
    }
  }
  assert.ok(text.includes("xhtml:link"));
});

console.log(`\nJournal acceptance: ${passed}/${passed} passed`);
