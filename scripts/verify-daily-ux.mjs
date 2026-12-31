#!/usr/bin/env node
/**
 * Deterministic checks for the simplified daily horoscope layout:
 * sign picker + remembered sign, compact daily action panel, folded date
 * picker, and the local-date follow fix.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DAILY_UI } from "../src/features/horoscope/daily-ui.ts";
import { KNOWN_SIGNS, isKnownSign } from "../src/lib/sign-preference.ts";
import { ACTION_PROMPTS } from "../src/features/horoscope/action-prompts.ts";
import { ZODIAC_ORDER } from "../src/features/birth-chart/calculator.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const read = (p) => readFileSync(p, "utf8");
const unescapeHtml = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

let pass = 0;
function check(name, fn) {
  fn();
  pass += 1;
  console.log(`✓ ${name}`);
}
async function checkAsync(name, fn) {
  await fn();
  pass += 1;
  console.log(`✓ ${name}`);
}
async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers: { "user-agent": "vorunea-verify-daily-ux" } });
  return { status: res.status, text: unescapeHtml(await res.text()) };
}

// ---------- static ----------

check("known sign list matches the zodiac order used by the calculator", () => {
  assert.deepEqual([...KNOWN_SIGNS], [...ZODIAC_ORDER]);
  assert.equal(isKnownSign("aries"), true);
  assert.equal(isKnownSign("ophiuchus"), false);
  assert.equal(isKnownSign(null), false);
  assert.equal(isKnownSign({ sign: "aries" }), false);
});

check("sign preference stays device-local and URL-shareable", () => {
  const src = read("src/lib/sign-preference.ts");
  assert.ok(src.includes('SIGN_PREF_KEY = "vorunea.sign.v1"'));
  assert.ok(src.includes("window.localStorage.setItem") && src.includes("window.localStorage.getItem"));
  assert.ok(src.includes("CustomEvent") && src.includes("replaceState"));
  assert.ok(src.includes('url.searchParams.set("sign", sign)'));
  // No birth data ever enters this preference module.
  assert.ok(!/birthDate|birthTime|birthPlace/.test(src));
});

check("daily UI copy is natively authored in both locales", () => {
  for (const lang of ["zh", "en"]) {
    const copy = DAILY_UI[lang];
    for (const [key, value] of Object.entries(copy)) {
      if (typeof value === "function") {
        assert.ok(value("X").length > 3, `${lang}.${key} returned too little`);
      } else {
        assert.ok(typeof value === "string" && value.trim().length > 1, `${lang}.${key} empty`);
      }
    }
  }
  const enBlob = Object.entries(DAILY_UI.en)
    .map(([k, v]) => (typeof v === "function" ? v("Aries") : v) + k)
    .join(" ");
  assert.doesNotMatch(enBlob, /[\u4e00-\u9fff]/, "English copy contains Chinese characters");
  const zhBlob = Object.values(DAILY_UI.zh)
    .map((v) => (typeof v === "function" ? v("白羊座") : v))
    .join(" ");
  assert.match(zhBlob, /[\u4e00-\u9fff]/);
  assert.notEqual(DAILY_UI.zh.pickerPrompt, DAILY_UI.en.pickerPrompt);
  assert.ok(DAILY_UI.zh.signPickLabel("白羊座").includes("白羊座"));
  assert.ok(DAILY_UI.en.signPickLabel("Aries").includes("Aries"));
});

check("sign picker remembers the sign and scrolls to that card", () => {
  const picker = read("src/components/astrology/DailySignPicker.tsx");
  assert.ok(picker.includes("writeStoredSign") && picker.includes("notifySignChange"));
  assert.ok(picker.includes("replaceSignParam") && picker.includes("scrollIntoView"));
  assert.ok(picker.includes('data-sign={sign.id}') && picker.includes("aria-pressed={selected}"));
  assert.ok(picker.includes("min-h-11"), "chips must keep 44px touch targets");
});

check("sign board moves the chosen sign first without dropping any card", () => {
  const board = read("src/components/astrology/DailySignSection.tsx");
  assert.ok(board.includes("readStoredSign") && board.includes("onSignChange"));
  assert.ok(board.includes("cards.filter((card) => card.id === active)"));
  assert.ok(board.includes("cards.filter((card) => card.id !== active)"));
  assert.ok(board.includes("id={card.id}"), "cards keep their anchor ids");
  assert.ok(board.includes("copy.yourSignBadge"));
  // All twelve cards are always rendered (no filtering out of other signs).
  assert.ok(board.includes("{ordered.map((card) =>"));
});

check("action panel is sign-aware, folded, compact and remembers the evening check-in", () => {
  const panel = read("src/components/astrology/DailyActionPanel.tsx");
  assert.ok(panel.includes("MODALITY_CHALLENGE"));
  assert.ok(panel.includes("mutable: 0, cardinal: 1, fixed: 2"));
  assert.ok(panel.includes('STORAGE_KEY = "vorunea.daily-action.v1"'));
  assert.ok(panel.includes("window.localStorage.setItem"));
  assert.ok(panel.includes("<details"));
  assert.ok(panel.includes("<summary"));
  assert.ok(panel.includes("copy.otherChallenges"));
  assert.ok(panel.includes("copy.signPickLabel"));
  assert.ok(panel.includes("copy.eveningSaved"));
  assert.ok(panel.includes('className="sr-only"'), "visible title is not duplicated");
  const page = read("src/app/[locale]/horoscope/page.tsx");
  assert.ok(page.includes("modalities={ZODIAC_MODALITIES}") && page.includes("signNames={signNames}"));
});

check("date picker is folded, scroll-safe and keeps other query params", () => {
  const bar = read("src/components/astrology/HoroscopeDateBar.tsx");
  assert.ok(bar.includes("<details") && bar.includes("<summary"));
  assert.ok(bar.includes("{ scroll: false }"));
  assert.ok(bar.includes("new URL(window.location.href)"));
  assert.ok(bar.includes('url.searchParams.set("date", nextDate)'));
  assert.ok(bar.includes('url.searchParams.delete("local")'));
  assert.ok(bar.includes("copy.backToToday"));
  const page = read("src/app/[locale]/horoscope/page.tsx");
  assert.ok(!page.includes('method="get"'), "old full-reload GET form should be gone");
  assert.ok(page.indexOf("<HoroscopeDateBar") < page.indexOf("<HoroscopeTabs"));
});

check("local-date sync keeps following the device calendar without pinning old dates", () => {
  const sync = read("src/components/astrology/LocalDateSync.tsx");
  assert.ok(sync.includes('searchParams.get("local") === "1"'));
  assert.ok(sync.includes("const followsDevice = !dateParam ||"));
  assert.ok(sync.includes('params.set("local", "1")'));
  assert.ok(sync.includes("new URLSearchParams(window.location.search)"));
});

// ---------- rendered (requires a running server) ----------

for (const locale of ["zh", "en"]) {
  await checkAsync(`/${locale}/horoscope renders picker, folded date bar, compact sky and folded weather`, async () => {
    const page = await get(`/${locale}/horoscope`);
    assert.equal(page.status, 200);
    const copy = DAILY_UI[locale];
    const html = page.text;
    assert.ok(html.includes(copy.pickerPrompt), "missing picker prompt");
    assert.ok(html.includes(copy.pickerHint), "missing picker hint");
    assert.ok(html.includes(copy.dateToggle), "missing date disclosure");
    assert.ok(html.includes(copy.skyNoteToggle), "missing folded sky note");
    assert.ok(html.includes(copy.weatherShow), "missing folded weather summary");
    for (const sign of ZODIAC_ORDER) {
      assert.ok(html.includes(`data-sign="${sign}"`), `${locale} picker missing ${sign}`);
      assert.ok(html.includes(`id="${sign}"`), `${locale} card missing ${sign}`);
    }
    // Sky reference time stays visible even though the explanation is folded.
    assert.ok(html.includes("12:00 UTC"));
    // Weather copy remains in the document for the folded card.
    const weather = JSON.parse(read(`messages/${locale}.json`)).WeatherContext;
    assert.ok(html.includes(weather.title) && html.includes(weather.sourceNote));
  });

  await checkAsync(`/${locale}/horoscope?sign=aries puts Aries first and marks the picker`, async () => {
    const page = await get(`/${locale}/horoscope?sign=aries`);
    assert.equal(page.status, 200);
    const html = page.text;
    assert.ok(/data-sign="aries"[^>]*aria-pressed="true"/.test(html), "aries chip not pressed");
    assert.ok(html.indexOf('id="aries"') < html.indexOf('id="taurus"'), "aries card not first");
    // Cardinal signs get challenge index 1 (making a move) ahead of the other two.
    const c = ACTION_PROMPTS[locale].challenges;
    assert.ok(
      html.indexOf(c[1].title) < html.indexOf(c[0].title) && html.indexOf(c[1].title) < html.indexOf(c[2].title),
      "cardinal lead challenge not first"
    );
    assert.ok(html.includes(DAILY_UI[locale].signPickLabel(JSON.parse(read(`messages/${locale}.json`)).Zodiac.names.aries)));
  });

  await checkAsync(`/${locale}/horoscope?sign=pisces moves Pisces to the front (mutable lead)`, async () => {
    const page = await get(`/${locale}/horoscope?sign=pisces`);
    assert.equal(page.status, 200);
    const html = page.text;
    assert.ok(html.indexOf('id="pisces"') < html.indexOf('id="aries"'), "pisces card not first");
    assert.ok(/data-sign="pisces"[^>]*aria-pressed="true"/.test(html));
    const c = ACTION_PROMPTS[locale].challenges;
    assert.ok(html.indexOf(c[0].title) < html.indexOf(c[1].title), "mutable lead challenge not first");
  });

  await checkAsync(`/${locale}/horoscope ignores an unknown sign and keeps the default order`, async () => {
    const page = await get(`/${locale}/horoscope?sign=not-a-sign`);
    assert.equal(page.status, 200);
    const html = page.text;
    assert.ok(html.indexOf('id="aries"') < html.indexOf('id="taurus"'));
    assert.ok(/data-sign="aries"[^>]*aria-pressed="false"/.test(html));
  });
}

await checkAsync("/zh/horoscope?date=2026-12-24 shows that date in the folded bar and sky reference", async () => {
  const page = await get("/zh/horoscope?date=2026-12-24");
  assert.equal(page.status, 200);
  assert.ok(page.text.includes("2026年12月24日"), "missing localized date");
  assert.ok(page.text.includes('value="2026-12-24"'), "date input not prefilled");
  assert.ok(page.text.includes("2026-12-24") && page.text.includes("12:00 UTC"), "sky reference date missing");
});

await checkAsync("/en/horoscope?date=2026-12-24 shows that date in English", async () => {
  const page = await get("/en/horoscope?date=2026-12-24");
  assert.equal(page.status, 200);
  assert.ok(page.text.includes("December 24, 2026"));
});

console.log(`DAILY_UX_PASSED ${pass}`);
