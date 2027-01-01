/**
 * Career-view acceptance checks.
 * Run: node --import ./scripts/ts-alias-register.mjs scripts/verify-career-view.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getCareerView } from "../src/features/birth-chart/career.ts";
import {
  buildCareerShareCardQrGeometry,
  buildCareerShareCardSvg,
  careerShareCardQrUrl,
} from "../src/features/birth-chart/career-share-card.ts";
import { ALLOWED_DETAILS, EVENT_NAMES } from "../src/lib/analytics.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

function makeChart(overrides = {}) {
  return {
    timezone: "Asia/Shanghai",
    utcIso: "1995-06-15T04:00:00.000Z",
    timeUnknown: false,
    localTimeStatus: "normal",
    dstChoice: null,
    birthDate: "1995-06-15",
    birthTime: "12:00",
    placeLabel: "上海",
    lat: 31.23,
    lon: 121.47,
    sunSign: "gemini",
    sunSignEstimated: false,
    moonSign: "aquarius",
    risingSign: "sagittarius",
    midheavenSign: "virgo",
    ascendantLongitude: 250,
    midheavenLongitude: 160,
    houseSystem: "equal",
    houses: [
      { house: 1, longitude: 250, sign: "sagittarius", degree: 10, minute: 0 },
      { house: 6, longitude: 400, sign: "aries", degree: 10, minute: 0 },
      { house: 10, longitude: 520, sign: "virgo", degree: 10, minute: 0 },
    ],
    aspects: [],
    aspectsEstimated: false,
    planets: [
      { id: "Sun", glyph: "☉", longitude: 84, sign: "gemini", degree: 24, minute: 0, retrograde: false },
      { id: "Moon", glyph: "☽", longitude: 310, sign: "aquarius", degree: 10, minute: 0, retrograde: false },
      { id: "Saturn", glyph: "♄", longitude: 20, sign: "aries", degree: 20, minute: 0, retrograde: false },
    ],
    ...overrides,
  };
}

let count = 0;
function check(name, fn) {
  fn();
  count += 1;
  console.log(`✓ ${name}`);
}

check("known birth time uses Midheaven, 6th house and Saturn", () => {
  const zh = getCareerView(makeChart(), "zh");
  assert.equal(zh.unknownNote, null);
  assert.match(zh.pillars[0].value, /处女座.*中天/);
  assert.match(zh.pillars[1].value, /白羊座.*第六宫/);
  assert.match(zh.pillars[2].value, /白羊座.*土星/);
  assert.equal(zh.traits.length, 3);
});

check("unknown birth time never invents Midheaven or houses", () => {
  for (const locale of ["zh", "en"]) {
    const v = getCareerView(
      makeChart({ timeUnknown: true, midheavenSign: null, ascendantLongitude: null, midheavenLongitude: null, houses: [] }),
      locale
    );
    assert.ok(v.unknownNote, "must explain what is not calculated");
    assert.equal(v.pillars[1].value, locale === "zh" ? "未计算" : "Not calculated");
    assert.doesNotMatch(v.pillars[0].value, /中天|Midheaven/);
    assert.match(v.pillars[0].note, /中天需要精确出生时间|Midheaven needs an exact birth time/);
  }
});

check("Chinese and English copy are native and never translated duplicates", () => {
  const zh = getCareerView(makeChart(), "zh");
  const en = getCareerView(makeChart(), "en");
  assert.notEqual(zh.talent, en.talent);
  for (let i = 0; i < 3; i += 1) assert.notEqual(zh.traits[i], en.traits[i]);
  assert.match(zh.disclaimer, /不构成职业建议/);
  assert.match(en.disclaimer, /not career advice/);
  for (const text of [zh.title, ...zh.traits, zh.disclaimer, en.title, ...en.traits, en.disclaimer]) {
    assert.doesNotMatch(text, /一定会|必须跳槽|保证升职|will definitely|guaranteed promotion/);
  }
});

check("career share card carries tagged QR and no birth details", () => {
  const view = getCareerView(makeChart(), "zh");
  const svg = buildCareerShareCardSvg({ view, locale: "zh", siteOrigin: "https://vorunea.com" });
  assert.match(svg, /width="1080" height="1920"/);
  assert.match(svg, /data-qr="chart"/);
  assert.match(careerShareCardQrUrl("zh", "https://vorunea.com"), /utm_source=qr&utm_campaign=career_talent_card/);
  assert.doesNotMatch(svg, /1995-06-15|上海|12:00/);
  assert.equal(buildCareerShareCardQrGeometry("zh", "https://vorunea.com").modules.length > 0, true);
});

check("analytics whitelist and result-page wiring are in place", () => {
  assert.ok(EVENT_NAMES.includes("career_view"));
  assert.ok(ALLOWED_DETAILS.includes("career"));
  const form = read("src/components/astrology/BirthChartForm.tsx");
  assert.match(form, /<CareerViewPanel chart=\{chart\} locale=\{locale\} onAsk=\{askFromChart\} \/>/);
  const panel = read("src/components/astrology/CareerViewPanel.tsx");
  assert.match(panel, /trackEvent\("career_view"\)/);
  assert.match(panel, /trackEvent\("share_created", null, null, "career"\)/);
  assert.match(panel, /h-\[100dvh\]/);
});

console.log(`CAREER_VIEW_PASSED ${count}`);
