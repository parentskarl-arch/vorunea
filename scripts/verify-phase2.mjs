/**
 * Phase 2 acceptance checks: AI Astrologer + Love Compatibility.
 * End-to-end against a live server: node scripts/verify-phase2.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as Astronomy from "astronomy-engine";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
let passed = 0;

function check(name, fn) {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}
async function checkAsync(name, fn) {
  await fn();
  passed += 1;
  console.log(`✓ ${name}`);
}
async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.25" },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}
async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  return { status: res.status, text: await res.text() };
}

const gui = await fetch(`${BASE}/api/cities?q=Guiyang&locale=en`);
const guiyangId = (await gui.json()).cities?.[0]?.id;
assert.ok(guiyangId, "Guiyang city must exist in GeoNames index");
const ny = await fetch(`${BASE}/api/cities?q=New%20York&locale=en`);
const nyId = (await ny.json()).cities?.[0]?.id;
assert.ok(nyId, "New York city must exist in GeoNames index");

const personA = { birthDate: "1994-06-15", birthTime: "08:30", cityId: guiyangId, locale: "zh" };
const personB = { birthDate: "1992-11-03", birthTime: "19:15", cityId: guiyangId, locale: "zh" };
const tomorrow = () => new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
const TOPICS = ["identity", "love", "career", "relationships", "growth"];

// 1. Bilingual message key parity
check("English and Chinese message keys are 100% identical", () => {
  const flat = (obj, prefix = "") => {
    const out = new Set();
    for (const [k, v] of Object.entries(obj)) {
      const p = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === "object") for (const c of flat(v, p)) out.add(c);
      else out.add(p);
    }
    return out;
  };
  const en = flat(JSON.parse(readFileSync("messages/en.json", "utf8")));
  const zh = flat(JSON.parse(readFileSync("messages/zh.json", "utf8")));
  assert.deepEqual([...en].sort(), [...zh].sort());
  assert.ok(en.size >= 270);
});

// 2. Four new pages render localized headings
await checkAsync("four new pages return 200 with localized headings", async () => {
  for (const [path, marker] of [
    ["/en/ai-astrologer", "AI Astrologer"],
    ["/zh/ai-astrologer", "AI 占星师"],
    ["/en/compatibility", "Love &amp; Compatibility"],
    ["/zh/compatibility", "爱情合盘"],
  ]) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.ok(res.text.includes(marker), `${path} should contain ${marker}`);
  }
});

// 3. Home navigation links to both Phase 2 features
await checkAsync("home page links to both Phase 2 features in both languages", async () => {
  const en = await get("/en");
  assert.ok(en.text.includes("/en/ai-astrologer") && en.text.includes("/en/compatibility"));
  const zh = await get("/zh");
  assert.ok(zh.text.includes("/zh/ai-astrologer") && zh.text.includes("/zh/compatibility"));
});

// 4. Deep reading API structure in both languages
await checkAsync("POST /api/ai-astrologer returns full structured rule-mode reading", async () => {
  for (const locale of ["zh", "en"]) {
    const res = await post("/api/ai-astrologer", { ...personA, locale });
    assert.equal(res.status, 200);
    assert.equal(res.data.kind, "reading");
    assert.equal(res.data.reading.mode, "rule");
    assert.equal(res.data.reading.locale, locale);
    assert.equal(res.data.reading.sections.length, 5);
    assert.deepEqual(res.data.reading.sections.map((s) => s.id), ["identity", "emotions", "connection", "drive", "direction"]);
    assert.equal(res.data.reading.keyPlacements.length, 7);
    assert.equal(res.data.reading.strengths.length, 3);
    assert.equal(res.data.reading.blindSpots.length, 3);
    assert.ok(res.data.reading.keyAspects.length > 0);
    assert.equal(res.data.facts.length, 12);
    for (const s of res.data.reading.sections) assert.ok(s.body.trim().length > 40);
    if (locale === "zh") {
      assert.ok(res.data.reading.headline.includes("太阳") && res.data.reading.headline.includes("月亮"));
      assert.ok(!/\b(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)\b/i.test(res.data.reading.sections[0].body),
        "Chinese reading must not leak raw English sign ids");
    }
  }
});

// 5. Deep reading facts independently verified against astronomy-engine
await checkAsync("deep reading Sun/Moon placements match independent astronomy-engine calculation", async () => {
  const chartRes = await post("/api/birth-chart", personA);
  const readRes = await post("/api/ai-astrologer", personA);
  assert.equal(chartRes.status, 200);
  assert.equal(readRes.status, 200);
  const time = Astronomy.MakeTime(new Date(chartRes.data.chart.utcIso));
  const sunLon = Astronomy.SunPosition(time).elon;
  const moonLon = Astronomy.EclipticGeoMoon(time).lon;
  const dm = (lon) => {
    const within = ((lon % 360) + 360) % 360 % 30;
    const d = Math.floor(within);
    return `${String(d).padStart(2, "0")}°${String(Math.floor((within - d) * 60)).padStart(2, "0")}′`;
  };
  const sunPlacement = readRes.data.reading.keyPlacements.find((p) => p.id === "Sun");
  const moonPlacement = readRes.data.reading.keyPlacements.find((p) => p.id === "Moon");
  assert.equal(sunPlacement.position.replace(" ≈", ""), dm(sunLon));
  assert.equal(moonPlacement.position.replace(" ≈", ""), dm(moonLon));
});

// 6. Unknown-time safety in deep reading
await checkAsync("unknown birth time never fabricates Ascendant, houses or Midheaven", async () => {
  for (const locale of ["zh", "en"]) {
    const res = await post("/api/ai-astrologer", { ...personA, birthTime: null, locale });
    assert.equal(res.status, 200);
    assert.ok(res.data.facts.some((f) => f.includes("Ascendant: not calculated")));
    assert.ok(res.data.facts.some((f) => f.includes("Midheaven: not calculated")));
    assert.ok(res.data.reading.disclaimer.includes("12:00"));
    assert.ok(res.data.reading.keyPlacements.every((p) => p.estimated === true));
    const signWords = "(白羊|金牛|双子|巨蟹|狮子|处女|天秤|天蝎|射手|摩羯|水瓶|双鱼|aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)";
    for (const s of res.data.reading.sections) {
      if (locale === "zh") {
        assert.ok(!new RegExp(`上升(为|在|${signWords})|中天(为|在|${signWords})|第\\s*\\d+\\s*宫`).test(s.body), s.body);
      } else {
        assert.ok(!new RegExp(`Ascendant (in|is)|Midheaven (in|is)|house\\s*\\d+`, "i").test(s.body), s.body);
      }
    }
  }
});

// 7. Determinism of deep reading
await checkAsync("deep reading is deterministic for identical input", async () => {
  const a = await post("/api/ai-astrologer", personA);
  const b = await post("/api/ai-astrologer", personA);
  assert.deepEqual(a.data.reading, b.data.reading);
});

// 8. Topic chips produce distinct chart-grounded answers
await checkAsync("all five topic chips produce distinct answers", async () => {
  const answers = [];
  for (const topic of TOPICS) {
    const res = await post("/api/ai-astrologer", { ...personA, topic, question: topic });
    assert.equal(res.status, 200);
    assert.equal(res.data.kind, "answer");
    assert.equal(res.data.topic, topic);
    assert.equal(res.data.outOfScope, false);
    assert.ok(res.data.answer.length > 80);
    answers.push(res.data.answer);
  }
  assert.equal(new Set(answers).size, 5);
});

// 9. Scope refusal in both languages
await checkAsync("AI Astrologer refuses definite-outcome questions in both languages", async () => {
  const en = await post("/api/ai-astrologer", { ...personA, locale: "en", question: "Will I definitely get rich from crypto?" });
  assert.equal(en.status, 200);
  assert.equal(en.data.outOfScope, true);
  assert.equal(en.data.mode, "rule");
  assert.ok(!/guaranteed|will definitely/i.test(en.data.answer));
  const zh = await post("/api/ai-astrologer", { ...personA, question: "我什么时候结婚，会中彩票吗？" });
  assert.equal(zh.status, 200);
  assert.equal(zh.data.outOfScope, true);
  assert.ok(zh.data.answer.includes("Vorunea 不做这类预测"));
});

// 10. DST ambiguity and nonexistent local time on AI Astrologer API
await checkAsync("AI Astrologer API handles DST overlap, first/second choice and spring-forward gap", async () => {
  const ambiguous = await post("/api/ai-astrologer", {
    birthDate: "2026-11-01", birthTime: "01:30", cityId: nyId, locale: "en",
  });
  assert.equal(ambiguous.status, 400);
  assert.equal(ambiguous.data.code, "AMBIGUOUS_LOCAL_TIME");
  assert.equal(ambiguous.data.options.length, 2);
  const first = await post("/api/ai-astrologer", {
    birthDate: "2026-11-01", birthTime: "01:30", cityId: nyId, locale: "en", dstChoice: "first", question: "Identity",
  });
  const second = await post("/api/ai-astrologer", {
    birthDate: "2026-11-01", birthTime: "01:30", cityId: nyId, locale: "en", dstChoice: "second", question: "Identity",
  });
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.notDeepEqual(first.data.facts, second.data.facts);
  const gap = await post("/api/ai-astrologer", {
    birthDate: "2026-03-08", birthTime: "02:30", cityId: nyId, locale: "en",
  });
  assert.equal(gap.status, 400);
  assert.equal(gap.data.code, "NONEXISTENT_LOCAL_TIME");
});

// 11. AI Astrologer input validation
await checkAsync("AI Astrologer API rejects future dates, city/coordinate mix and long questions", async () => {
  const future = await post("/api/ai-astrologer", { ...personA, birthDate: tomorrow() });
  assert.equal(future.status, 400);
  assert.equal(future.data.code, "FUTURE_BIRTH_DATE");
  const both = await post("/api/ai-astrologer", { ...personA, lat: 26.6, lon: 106.6 });
  assert.equal(both.status, 400);
  assert.equal(both.data.error, "Validation failed");
  const longQ = await post("/api/ai-astrologer", { ...personA, question: "x".repeat(501) });
  assert.equal(longQ.status, 400);
});

// 12. Compatibility API bilingual structure
await checkAsync("POST /api/compatibility returns synastry metrics and bilingual reading", async () => {
  for (const locale of ["zh", "en"]) {
    const res = await post("/api/compatibility", {
      personA: { ...personA, locale }, personB: { ...personB, locale },
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.reading.locale, locale);
    assert.equal(res.data.metrics.dimensions.length, 4);
    assert.ok(res.data.metrics.score >= 30 && res.data.metrics.score <= 95);
    for (const d of res.data.metrics.dimensions) assert.ok(d.score >= 20 && d.score <= 95);
    assert.ok(res.data.reading.topAspects.length > 0);
    assert.ok(res.data.reading.method.includes("50"));
    assert.ok(res.data.reading.disclaimer.includes("12:00") === false);
    if (locale === "zh") assert.ok(res.data.reading.headline.includes("座"));
  }
});

// 13. Cross-aspect geometry independently verified from returned chart longitudes
await checkAsync("cross-aspect orb and angle match exact circular longitude separation", async () => {
  const res = await post("/api/compatibility", { personA, personB });
  assert.equal(res.status, 200);
  const { metrics, a, b } = res.data;
  for (const aspect of metrics.aspects) {
    const lonA = aspect.aPlanet === "Ascendant" ? a.chart.ascendantLongitude : a.chart.planets.find((p) => p.id === aspect.aPlanet).longitude;
    const lonB = aspect.bPlanet === "Ascendant" ? b.chart.ascendantLongitude : b.chart.planets.find((p) => p.id === aspect.bPlanet).longitude;
    if (lonA === null || lonB === null) continue;
    const diff = Math.abs(lonA - lonB);
    const sep = Math.min(diff, 360 - diff);
    assert.ok(Math.abs(Math.abs(sep - aspect.angle) - aspect.orb) < 0.02, `${aspect.aPlanet}-${aspect.bPlanet}`);
  }
});

// 14. Identical charts yield exact conjunctions
await checkAsync("identical charts yield six exact conjunctions and high resonance", async () => {
  const res = await post("/api/compatibility", { personA, personB: { ...personA, locale: "en" } });
  assert.equal(res.status, 200);
  const personal = res.data.metrics.aspects.filter((x) => x.aPlanet === x.bPlanet);
  assert.equal(personal.length, 6);
  assert.ok(personal.every((x) => x.type === "conjunction" && x.orb < 0.01));
  assert.ok(res.data.metrics.score >= 60); // conjunctions count as focused intensity, not automatic harmony
});

// 15. Unknown-time compatibility safety
await checkAsync("compatibility with unknown time marks estimates and excludes Ascendant aspects", async () => {
  const res = await post("/api/compatibility", {
    personA: { ...personA, birthTime: null, locale: "en" },
    personB: { ...personB, locale: "en" },
  });
  assert.equal(res.status, 200);
  assert.equal(res.data.metrics.estimated, true);
  assert.equal(res.data.a.chart.ascendantLongitude, null);
  assert.ok(res.data.b.chart.ascendantLongitude !== null);
  assert.equal(res.data.metrics.aspects.some((x) => x.aPlanet === "Ascendant"), false);
  assert.ok(res.data.reading.summary.includes("12:00") && res.data.reading.advice.includes("12:00"));
});

// 16. Compatibility determinism
await checkAsync("compatibility result is deterministic for identical pairs", async () => {
  const a = await post("/api/compatibility", { personA, personB });
  const b = await post("/api/compatibility", { personA, personB });
  assert.deepEqual(a.data.metrics, b.data.metrics);
  assert.deepEqual(a.data.reading, b.data.reading);
});

// 17. Independent A/B validation
await checkAsync("compatibility API reports invalid profile A and B separately", async () => {
  const badA = await post("/api/compatibility", {
    personA: { ...personA, birthDate: tomorrow() }, personB,
  });
  assert.equal(badA.status, 400);
  assert.equal(badA.data.error, "Invalid profile A");
  assert.equal(badA.data.code, "FUTURE_BIRTH_DATE");
  const badB = await post("/api/compatibility", {
    personA, personB: { ...personB, placeLabel: "   ", cityId: undefined, lat: 0, lon: 0 },
  });
  assert.equal(badB.status, 400);
  assert.equal(badB.data.error, "Invalid profile B");
});

// 18. Compatibility DST per person
await checkAsync("compatibility API handles DST ambiguity and choice for person A", async () => {
  const ambiguousA = await post("/api/compatibility", {
    personA: { birthDate: "2026-11-01", birthTime: "01:30", cityId: nyId, locale: "en" },
    personB: { ...personB, locale: "en" },
  });
  assert.equal(ambiguousA.status, 400);
  assert.equal(ambiguousA.data.code, "AMBIGUOUS_LOCAL_TIME");
  assert.equal(ambiguousA.data.error, "Invalid profile A");
  const first = await post("/api/compatibility", {
    personA: { birthDate: "2026-11-01", birthTime: "01:30", cityId: nyId, locale: "en", dstChoice: "first" },
    personB: { ...personB, locale: "en" },
  });
  const second = await post("/api/compatibility", {
    personA: { birthDate: "2026-11-01", birthTime: "01:30", cityId: nyId, locale: "en", dstChoice: "second" },
    personB: { ...personB, locale: "en" },
  });
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.notDeepEqual(first.data.a.chart.utcIso, second.data.a.chart.utcIso);
});

// 19. Old birth-chart route still works after shared validation refactor
await checkAsync("shared validation refactor keeps /api/birth-chart behavior intact", async () => {
  const ok = await post("/api/birth-chart", personA);
  assert.equal(ok.status, 200);
  assert.ok(ok.data.chart.utcIso && ok.data.reading.summary);
  const bad = await post("/api/birth-chart", { ...personA, birthDate: tomorrow() });
  assert.equal(bad.status, 400);
  assert.equal(bad.data.code, "FUTURE_BIRTH_DATE");
});

// 20. All public pages return 200 in both languages
await checkAsync("all eight public pages return 200 in both languages", async () => {
  for (const locale of ["en", "zh"]) {
    for (const path of ["", "/horoscope", "/birth-chart", "/ai-astrologer", "/compatibility", "/zodiac", "/zodiac/aries"]) {
      const res = await get(`/${locale}${path}`);
      assert.equal(res.status, 200, `/${locale}${path}`);
    }
  }
});

// 21. Compatibility share card is structurally privacy-safe
check("compatibility share card takes no birth details and uses a privacy-safe filename", () => {
  const svgSource = readFileSync("src/features/compatibility/share-card.ts", "utf8");
  assert.ok(svgSource.includes("buildCompatibilityShareCardSvg"));
  const code = svgSource.split("\n").filter((line) => !line.trim().startsWith("*") && !line.trim().startsWith("//")).join("\n");
  assert.ok(!/birthDate|birthTime|placeLabel|utcIso|timezone|\blat\b|\blon\b/.test(code),
    "share card must not reference personal birth details");
  const imageSource = readFileSync("src/features/birth-chart/share-image.ts", "utf8");
  assert.ok(imageSource.includes("Vorunea-爱情合盘.png") && imageSource.includes("Vorunea-compatibility.png"));
});

console.log(`\nPhase 2 checks: ${passed}/21 passed`);
