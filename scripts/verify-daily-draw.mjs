/**
 * Deterministic acceptance checks for the Daily Draw and Starlight ledger.
 * Run against a live server: node scripts/verify-daily-draw.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
let passed = 0;

function check(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

async function checkAsync(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

// --- Pure ledger, fortune, storage and privacy checks in one Node subprocess ---
const loader = join(tmpdir(), "astra-daily-draw-loader.mjs");
writeFileSync(
  loader,
  `import { pathToFileURL } from "node:url";
const root = ${JSON.stringify(process.cwd() + "/src/")};
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    return nextResolve(pathToFileURL(root + specifier.slice(2) + ".ts").href, context);
  }
  if (specifier.startsWith(".") && !specifier.endsWith(".ts") && !specifier.endsWith(".js")) {
    return nextResolve(specifier + ".ts", context);
  }
  return nextResolve(specifier, context);
}
`
);

const pureScript = `
import assert from "node:assert/strict";
import {
  POINTS_KEY, WELCOME_BONUS, CHECKIN_REWARD, FIRST_DRAW_REWARD, HOROSCOPE_VISIT_REWARD,
  EXTRA_DRAW_COST, FREE_DRAWS_PER_DAY, MAX_DRAWS_PER_DAY, MAX_LEDGER_ENTRIES,
  createInitialLedger, sanitizeLedger, reconcileLedger, pointsSummary,
  applyCheckIn, applyFirstDraw, applyExtraDraw, applyHoroscopeVisit, shiftLocalDate,
} from ${JSON.stringify(process.cwd() + "/src/features/daily-draw/ledger.ts")};
import { DRAW_CARDS, TIER_NAMES, ANCHOR_LABELS } from ${JSON.stringify(process.cwd() + "/src/features/daily-draw/copy.ts")};
import { buildDailyDraw, drawCardIdFor, anchorSkyFact } from ${JSON.stringify(process.cwd() + "/src/features/daily-draw/fortune.ts")};
import { computeDailySky } from ${JSON.stringify(process.cwd() + "/src/features/horoscope/calculator.ts")};
import { readPointsLedger, writePointsLedger } from ${JSON.stringify(process.cwd() + "/src/lib/points-store.ts")};
import { readDrawHistory, writeDrawHistory, DRAW_HISTORY_KEY } from ${JSON.stringify(process.cwd() + "/src/lib/daily-draw-store.ts")};
import { LOCAL_DATA_KEYS, exportLocalData, clearAllLocalData } from ${JSON.stringify(process.cwd() + "/src/lib/profile-store.ts")};

const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => store.has(k) ? store.get(k) : null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
};
const AT = "2026-12-29T04:00:00.000Z";
const D = "2026-12-29";
const ok = (name, fn) => { fn(); console.log("OK " + name); };

ok("initial-ledger", () => {
  const l = createInitialLedger(D);
  assert.equal(l.balance, WELCOME_BONUS);
  assert.equal(l.highWaterDate, D);
  assert.equal(l.entries.length, 0);
  assert.equal(pointsSummary(l, D).freeDrawsLeft, 1);
});

ok("checkin-once-per-day", () => {
  let l = createInitialLedger(D);
  const r = applyCheckIn(l, D, AT);
  assert.equal(r.ok, true);
  assert.equal(r.reward, CHECKIN_REWARD);
  assert.equal(r.ledger.balance, WELCOME_BONUS + CHECKIN_REWARD);
  assert.equal(r.ledger.streak, 1);
  const again = applyCheckIn(r.ledger, D, AT);
  assert.equal(again.ok, false);
  assert.equal(again.code, "already_claimed");
  assert.equal(again.ledger.balance, r.ledger.balance);
});

ok("first-draw-free-and-rewarded", () => {
  let l = createInitialLedger(D);
  const early = applyExtraDraw(l, D, AT);
  assert.equal(early.ok, false);
  assert.equal(early.code, "free_draw_first");
  const r = applyFirstDraw(l, D, AT);
  assert.equal(r.ok, true);
  assert.equal(r.reward, FIRST_DRAW_REWARD);
  assert.equal(r.ledger.daily.draws, 1);
  assert.equal(applyFirstDraw(r.ledger, D, AT).code, "already_claimed");
});

ok("extra-draw-cost-and-limit", () => {
  const funded = sanitizeLedger({ ...createInitialLedger(D), baseBalance: 200, balance: 200 }, D);
  let l = applyFirstDraw(funded, D, AT).ledger;
  for (let i = 2; i <= MAX_DRAWS_PER_DAY; i++) {
    const r = applyExtraDraw(l, D, AT);
    assert.equal(r.ok, true, "draw " + i + " must succeed");
    assert.equal(r.delta, -EXTRA_DRAW_COST);
    l = r.ledger;
    assert.equal(l.daily.draws, i);
  }
  assert.equal(applyExtraDraw(l, D, AT).code, "draw_limit_reached");
  assert.equal(pointsSummary(l, D).extraDrawsLeft, 0);
});

ok("insufficient-points", () => {
  let l = applyFirstDraw(createInitialLedger(D), D, AT).ledger;
  // 20 + 5 = 25 -> two extra draws leave 5, third must fail
  l = applyExtraDraw(l, D, AT).ledger;
  l = applyExtraDraw(l, D, AT).ledger;
  assert.equal(l.balance, 5);
  const fail = applyExtraDraw(l, D, AT);
  assert.equal(fail.ok, false);
  assert.equal(fail.code, "insufficient_points");
  assert.equal(fail.ledger.balance, 5);
});

ok("horoscope-visit-once", () => {
  const l = createInitialLedger(D);
  const r = applyHoroscopeVisit(l, D, AT);
  assert.equal(r.ok, true);
  assert.equal(r.reward, HOROSCOPE_VISIT_REWARD);
  assert.equal(applyHoroscopeVisit(r.ledger, D, AT).code, "already_claimed");
});

ok("streak-milestones-and-reset", () => {
  let l = createInitialLedger("2026-12-01");
  const expected = { 3: 10, 7: 25, 14: 50, 30: 100 };
  for (let day = 1; day <= 30; day++) {
    const date = shiftLocalDate("2026-12-01", day - 1);
    const r = applyCheckIn(l, date, AT);
    assert.equal(r.ok, true, "day " + day);
    assert.equal(r.ledger.streak, day);
    assert.equal(r.reward, CHECKIN_REWARD + (expected[day] ?? 0));
    l = r.ledger;
  }
  const gap = applyCheckIn(l, "2027-01-02", AT);
  assert.equal(gap.ok, true);
  assert.equal(gap.ledger.streak, 1);
});

ok("clock-backwards-blocked", () => {
  const l = applyCheckIn(createInitialLedger("2026-12-29"), "2026-12-29", AT).ledger;
  assert.equal(applyCheckIn(l, "2026-12-28", AT).code, "clock_backwards");
  assert.equal(applyFirstDraw(l, "2026-12-28", AT).code, "clock_backwards");
  assert.equal(applyExtraDraw(l, "2026-12-28", AT).code, "clock_backwards");
  assert.equal(applyHoroscopeVisit(l, "2026-12-28", AT).code, "clock_backwards");
  assert.equal(pointsSummary(l, "2026-12-28").clockBackwards, true);
});

ok("reconcile-repairs-corrupted-balance", () => {
  let l = applyCheckIn(createInitialLedger(D), D, AT).ledger;
  const expected = l.balance;
  const corrupted = sanitizeLedger({ ...l, balance: 99999 }, D);
  assert.equal(corrupted.balance, expected);
  assert.equal(reconcileLedger(corrupted).balance, expected);
  assert.equal(sanitizeLedger({ schemaVersion: 99, balance: 1 }, D).balance, WELCOME_BONUS);
});

ok("entry-folding-preserves-balance", () => {
  let l = createInitialLedger("2026-01-01");
  let date = "2026-01-01";
  for (let i = 0; i < MAX_LEDGER_ENTRIES + 12; i++) {
    date = shiftLocalDate(date, 1);
    l = applyHoroscopeVisit(l, date, AT).ledger;
  }
  assert.equal(l.entries.length, MAX_LEDGER_ENTRIES);
  assert.ok(l.baseEntries > 0);
  assert.equal(reconcileLedger(l).balance, l.balance);
  assert.equal(l.balance, WELCOME_BONUS + l.baseEntries * HOROSCOPE_VISIT_REWARD + l.entries.length * HOROSCOPE_VISIT_REWARD);
});

ok("fortune-deterministic-and-bilingual-stable", () => {
  const a = buildDailyDraw(D, 1, "en");
  const b = buildDailyDraw(D, 1, "en");
  const zh = buildDailyDraw(D, 1, "zh");
  assert.equal(a.cardId, b.cardId);
  assert.equal(a.cardId, zh.cardId);
  assert.notEqual(a.title, zh.title);
  assert.ok(a.skyFact.length > 0 && zh.skyFact.length > 0);
  assert.ok(a.title.length > 0 && a.line.length > 0 && a.action.length > 0);
  assert.equal(a.isFree, true);
  assert.equal(buildDailyDraw(D, 2, "en").isFree, false);
});

ok("fortune-six-cards-distinct", () => {
  const ids = Array.from({ length: MAX_DRAWS_PER_DAY }, (_, i) => drawCardIdFor(D, i + 1));
  assert.equal(new Set(ids).size, MAX_DRAWS_PER_DAY);
});

ok("fortune-sky-fact-prints-real-anchor", () => {
  const sky = computeDailySky(D);
  const seen = new Set();
  for (const c of DRAW_CARDS) {
    if (seen.has(c.anchor)) continue;
    seen.add(c.anchor);
    const zh = anchorSkyFact(sky, c.anchor, "zh");
    const en = anchorSkyFact(sky, c.anchor, "en");
    assert.notEqual(zh, ANCHOR_LABELS[c.anchor].zh, c.anchor + " fell back to label");
    assert.notEqual(en, ANCHOR_LABELS[c.anchor].en, c.anchor + " fell back to label");
    if (["moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn"].includes(c.anchor)) {
      assert.match(zh, /[°]/, c.anchor + " missing degree: " + zh);
      assert.match(en, /[°]/, c.anchor + " missing degree: " + en);
    }
    if (c.anchor === "phase") assert.match(zh, /%/, "phase missing illumination: " + zh);
    if (c.anchor === "aspect") assert.match(zh, /[°]/, "aspect missing orb: " + zh);
  }
  // 2026-12-31: Jupiter is retrograde in Leo; the Sun is direct.
  const jupiterDay = computeDailySky("2026-12-31");
  assert.match(anchorSkyFact(jupiterDay, "jupiter", "zh"), /逆行/, "Jupiter should be marked retrograde");
  assert.match(anchorSkyFact(jupiterDay, "jupiter", "en"), /Retrograde/);
  assert.doesNotMatch(anchorSkyFact(jupiterDay, "sun", "zh"), /逆行/);
  const jup = jupiterDay.planets.find((p) => p.id === "Jupiter");
  assert.equal(jup.retrograde, true);
});

ok("fortune-varies-across-dates", () => {
  const firstCards = new Set();
  for (let i = 0; i < 14; i++) firstCards.add(drawCardIdFor(shiftLocalDate(D, i), 1));
  assert.ok(firstCards.size >= 6, "daily first card should rotate across dates");
});

ok("fortune-first-draw-rotates-full-cycle-without-repeat", () => {
  const size = DRAW_CARDS.length;
  const seen = [];
  for (let i = 0; i < size; i++) seen.push(drawCardIdFor(shiftLocalDate("2027-01-01", i), 1));
  assert.equal(new Set(seen).size, size, "first draw must hit every card once per cycle");
  for (let i = 0; i < size; i++) {
    const prev = drawCardIdFor(shiftLocalDate("2027-01-01", i), 1);
    for (let back = 1; back <= 7; back++) {
      const earlier = drawCardIdFor(shiftLocalDate("2027-01-01", i - back), 1);
      assert.notEqual(prev, earlier, "first draw must not repeat within 7 days");
    }
  }
});

ok("fortune-cards-complete", () => {
  assert.equal(DRAW_CARDS.length, 36);
  assert.equal(new Set(DRAW_CARDS.map((c) => c.id)).size, 36);
  assert.equal(new Set(DRAW_CARDS.map((c) => c.title.zh)).size, 36);
  assert.equal(new Set(DRAW_CARDS.map((c) => c.title.en)).size, 36);
  const anchors = new Set(DRAW_CARDS.map((c) => c.anchor));
  for (const a of ["moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn", "phase", "aspect"]) {
    assert.ok(anchors.has(a), "anchor " + a + " has no card");
  }
  for (const c of DRAW_CARDS) {
    assert.ok(c.title.en && c.title.zh);
    assert.ok(c.line.en && c.line.zh);
    assert.ok(c.action.en && c.action.zh);
    assert.ok(TIER_NAMES[c.tier]);
    assert.ok(ANCHOR_LABELS[c.anchor]);
  }
});

ok("local-storage-roundtrip-and-privacy", () => {
  let l = applyFirstDraw(createInitialLedger(D), D, AT).ledger;
  assert.equal(writePointsLedger(l), true);
  assert.equal(writeDrawHistory(D, [1]), true);
  assert.equal(readPointsLedger(D).balance, l.balance);
  assert.deepEqual(readDrawHistory(D), [1]);
  assert.deepEqual(readDrawHistory("2026-12-30"), []);
  const exported = JSON.parse(exportLocalData());
  assert.equal(exported.starlight.balance, l.balance);
  assert.deepEqual(exported.dailyDraw.indexes, [1]);
  assert.ok(LOCAL_DATA_KEYS.includes(POINTS_KEY));
  assert.ok(LOCAL_DATA_KEYS.includes(DRAW_HISTORY_KEY));
  const json = JSON.stringify(l);
  for (const forbidden of ["birthDate", "birthTime", "lat", "lon", "city", "email"]) {
    assert.ok(!json.includes(forbidden), "ledger must not contain " + forbidden);
  }
  clearAllLocalData();
  assert.equal(store.size, 0);
  assert.equal(readPointsLedger(D).balance, WELCOME_BONUS);
});
`;

const pureOut = execFileSync(
  process.execPath,
  ["--experimental-strip-types", "--loader", loader, "--input-type=module", "-e", pureScript],
  { cwd: process.cwd(), encoding: "utf8" }
);
for (const line of pureOut.trim().split("\n")) {
  check(`pure: ${line.replace(/^OK /, "")}`, () => {});
}

// --- HTTP / integration checks ---
const enMessages = JSON.parse(readFileSync("messages/en.json", "utf8"));
const zhMessages = JSON.parse(readFileSync("messages/zh.json", "utf8"));
function flatten(obj, prefix = "") {
  const out = new Set();
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      for (const leaf of flatten(v, key)) out.add(leaf);
    } else out.add(key);
  }
  return out;
}

await checkAsync("en/zh message keys match", async () => {
  const en = flatten(enMessages);
  const zh = flatten(zhMessages);
  assert.equal(en.size, 517);
  assert.deepEqual(en, zh);
});

await checkAsync("daily-draw pages return 200 with localized title", async () => {
  for (const [locale, title] of [["en", "Daily Star Card"], ["zh", "每日星签"]]) {
    const res = await fetch(`${BASE}/${locale}/daily-draw`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes(title), `missing ${title} on /${locale}/daily-draw`);
    assert.ok(html.includes("DailyDraw") || html.includes("每日星签"));
  }
});

await checkAsync("daily-draw API returns real sky for device-local date", async () => {
  const date = new Date().toLocaleDateString("en-CA");
  const res = await fetch(`${BASE}/api/daily-draw?date=${date}`, {
    headers: { "x-forwarded-for": "198.51.100.81" },
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.date, date);
  assert.match(body.sky.referenceUtcIso, /^\d{4}-\d{2}-\d{2}T12:00:00\.000Z$/);
  assert.ok(Array.isArray(body.sky.planets) && body.sky.planets.length === 7);
  assert.ok(typeof body.sky.illumination === "number");
});

await checkAsync("daily-draw API rejects invalid and future dates", async () => {
  for (const date of ["2026-13-40", "not-a-date", "2099-01-01"]) {
    const res = await fetch(`${BASE}/api/daily-draw?date=${date}`, {
      headers: { "x-forwarded-for": "198.51.100.82" },
    });
    assert.equal(res.status, 400, `expected 400 for ${date}`);
  }
});

await checkAsync("sitemap includes daily-draw in both locales", async () => {
  const res = await fetch(`${BASE}/sitemap.xml`);
  assert.equal(res.status, 200);
  const xml = await res.text();
  assert.ok(xml.includes("/en/daily-draw"));
  assert.ok(xml.includes("/zh/daily-draw"));
});

await checkAsync("privacy policy covers Starlight ledger", async () => {
  const res = await fetch(`${BASE}/en/privacy`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.ok(html.includes("Daily Draw and Starlight"));
  assert.ok(html.includes("server-side ledger will become authoritative"));
});

console.log(`\nTOTAL ${passed}/${passed} passed`);
