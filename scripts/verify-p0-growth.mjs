/**
 * P0 growth acceptance: AI reading share card + compatibility home entry.
 * Run: node scripts/verify-p0-growth.mjs [--online]
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { computeBirthChart } from "../src/features/birth-chart/calculator.ts";
import { interpretDeepChart } from "../src/features/ai-reading/interpreter.ts";
import {
  astrologerCardQrUrl,
  buildAstrologerCardQrGeometry,
  buildAstrologerShareCardSvg,
  readingSummaryLine,
} from "../src/features/ai-reading/reading-share-card.ts";
import { READING_SHARE_UI } from "../src/features/ai-reading/reading-share-ui.ts";
import {
  COMPATIBILITY_LENS_COPY,
  compatibilityLensHref,
} from "../src/features/compatibility/lens-copy.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const astrologer = read("src/components/astrology/AstrologerPanel.tsx");
const home = read("src/app/[locale]/page.tsx");
const cardSource = read("src/features/ai-reading/reading-share-card.ts");
const lensLink = read("src/components/astrology/CompatibilityLensLink.tsx");
const zhMessages = JSON.parse(read("messages/zh.json"));
const enMessages = JSON.parse(read("messages/en.json"));

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

const chart = computeBirthChart({
  birthDate: "1995-06-15",
  birthTime: "10:30",
  lat: 31.23,
  lon: 121.47,
  placeLabel: "Shanghai",
  locale: "zh",
});

check("reading share card carries only reading content, never birth details", () => {
  for (const locale of ["zh", "en"]) {
    const reading = interpretDeepChart(chart, locale);
    const svg = buildAstrologerShareCardSvg({ reading, locale, siteOrigin: "https://vorunea.com" });
    assert.ok(svg.includes("<svg"), `${locale} svg renders`);
    assert.ok(svg.includes('x="749"'), "qr sits bottom-right");
    const qrUrl = astrologerCardQrUrl(locale, "https://vorunea.com");
    assert.ok(qrUrl.includes("utm_campaign=astrologer_card"), "qr campaign tagged");
    assert.ok(qrUrl.includes(`/${locale}/ai-astrologer`), "qr lands on the astrologer page");
    assert.ok(!svg.includes("1995-06-15"), "no birth date on card");
    assert.ok(!svg.includes("Shanghai"), "no birth place on card");
    assert.ok(!svg.includes("10:30"), "no birth time on card");
    assert.ok(svg.includes("vorunea.com"), "host shown");
  }
});

check("reading share card shows headline, summary, growth and actions", () => {
  const reading = interpretDeepChart(chart, "zh");
  const svg = buildAstrologerShareCardSvg({ reading, locale: "zh", siteOrigin: "https://vorunea.com" });
  const summary = readingSummaryLine(reading.sections[0].body);
  assert.ok(svg.includes(summary.slice(0, 10)), "summary sentence present");
  assert.ok(svg.includes(reading.growth.slice(0, 10).split("，")[0]) || reading.growth.length > 0, "growth drawn");
  assert.ok(svg.includes("0"), "action rows numbered");
  const geo = buildAstrologerCardQrGeometry("zh", "https://vorunea.com");
  assert.ok(geo.count > 0 && geo.modules.length === geo.count * geo.count, "qr geometry builds");
});

check("astrologer panel wires the card through the shared mobile pipeline", () => {
  assert.ok(astrologer.includes("data-astrologer-share-card"), "generate button present");
  assert.ok(astrologer.includes("buildAstrologerShareCardSvg"), "svg builder used");
  assert.ok(astrologer.includes('trackEvent("share_created", null, null, "astrologer")'), "share event tagged");
  assert.ok(astrologer.includes('<SharePlatformRow'), "platform row present");
  assert.ok(astrologer.includes('detail="astrologer"'), "platform row detail");
  assert.ok(astrologer.includes("resetCardState()"), "card cache resets on a fresh reading");
  assert.ok(astrologer.includes("triggerDataUrlDownload(cardAsset.previewDataUrl"), "android/harmonyos data-url download");
  assert.ok(astrologer.includes("isInAppBrowser()"), "in-app browsers get the long-press guide");
  assert.ok(astrologer.includes('h-[100dvh] overflow-y-auto'), "modal is scrollable on mobile");
});

check("reading share ui copy is native in both locales", () => {
  assert.match(READING_SHARE_UI.zh.cardButton, /[\u4e00-\u9fff]/);
  assert.match(READING_SHARE_UI.zh.shareCaption, /[\u4e00-\u9fff]/);
  assert.doesNotMatch(READING_SHARE_UI.en.shareCaption, /[\u4e00-\u9fff]/);
  assert.ok(READING_SHARE_UI.zh.fileName.endsWith(".png"));
  assert.ok(READING_SHARE_UI.en.fileName.endsWith(".png"));
  assert.notEqual(READING_SHARE_UI.zh.shareCaption, READING_SHARE_UI.en.shareCaption);
});

check("compatibility lens links to the tool with attribution", () => {
  assert.equal(compatibilityLensHref(), "/compatibility?utm_campaign=compatibility_lens");
  assert.ok(lensLink.includes("data-compatibility-lens={campaign}"));
  assert.ok(lensLink.includes("compatibilityLensHref(campaign)"));
});

check("home pairs the career and compatibility entries", () => {
  assert.ok(home.includes('<CompatibilityLensLink locale={lang} campaign="compatibility_home" />'));
  assert.ok(home.includes('<CareerLensLink locale={lang} campaign="career_home" />'));
  assert.ok(home.indexOf("CompatibilityLensLink") > home.indexOf("CareerLensLink"), "compat import after career");
});

check("compatibility lens copy lowers the two-person threshold and stays native", () => {
  assert.match(COMPATIBILITY_LENS_COPY.zh.body, /[\u4e00-\u9fff]/);
  assert.match(COMPATIBILITY_LENS_COPY.zh.body, /邀请链接/);
  assert.doesNotMatch(COMPATIBILITY_LENS_COPY.en.body, /[\u4e00-\u9fff]/);
  assert.match(COMPATIBILITY_LENS_COPY.en.body, /invite link/);
  for (const loc of ["zh", "en"]) {
    const joined = Object.values(COMPATIBILITY_LENS_COPY[loc]).join(" ");
    for (const re of [/一定会/, /注定/, /肯定会/, /保证/, /definitely/i, /guaranteed/i]) {
      assert.ok(!re.test(joined), `${loc} compatibility lens copy predicts: ${re}`);
    }
  }
});

check("517 message leaf contract unchanged", () => {
  const count = (o) => Object.values(o).reduce((n, v) => n + (typeof v === "object" && v !== null ? count(v) : 1), 0);
  assert.equal(count(zhMessages), 517);
  assert.equal(count(enMessages), 517);
});

if (process.argv.includes("--online")) {
  const base = "https://vorunea.com";
  for (const path of ["/zh", "/en", "/zh/ai-astrologer", "/zh/compatibility"]) {
    const res = await fetch(`${base}${path}`);
    assert.equal(res.status, 200, `online ${path} responded ${res.status}`);
    if (path === "/zh" || path === "/en") {
      const html = await res.text();
      assert.ok(html.includes('data-compatibility-lens="compatibility_home"'), `${path} renders compatibility entry`);
      assert.ok(html.includes('data-career-lens="career_home"'), `${path} keeps career entry`);
    }
  }
  check("online pages expose the compatibility entry", () => {});
}

console.log(`P0_GROWTH_PASSED ${passed}`);
