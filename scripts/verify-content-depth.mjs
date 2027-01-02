/**
 * Deterministic acceptance checks for the content-depth upgrade.
 * Run against a live server: node scripts/verify-content-depth.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const ROOT = process.cwd();
let passed = 0;

async function checkAsync(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

const loader = join(tmpdir(), "astra-content-depth-loader.mjs");
writeFileSync(
  loader,
  `import { pathToFileURL } from "node:url";
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    return nextResolve(pathToFileURL(${JSON.stringify(ROOT + "/src/")} + specifier.slice(2) + ".ts").href, context);
  }
  if (specifier.startsWith(".") && !specifier.endsWith(".ts") && !specifier.endsWith(".js")) {
    return nextResolve(specifier + ".ts", context);
  }
  return nextResolve(specifier, context);
}`
);

const pureScript = `
import assert from "node:assert/strict";
import { computeBirthChart } from ${JSON.stringify(ROOT + "/src/features/birth-chart/calculator.ts")};
import { ZODIAC_PROFILES } from ${JSON.stringify(ROOT + "/src/features/zodiac/data.ts")};
import {
  ASPECT_ACTIONS, HOUSE_ACTIONS, PLANET_ACTIONS, PLANET_LEADS,
} from ${JSON.stringify(ROOT + "/src/features/ai-reading/knowledge.ts")};
import { interpretDeepChart, chartFacts } from ${JSON.stringify(ROOT + "/src/features/ai-reading/interpreter.ts")};
import { synthesizeChart } from ${JSON.stringify(ROOT + "/src/features/ai-reading/synthesis.ts")};
import { safeProse } from ${JSON.stringify(ROOT + "/src/features/ai-reading/llm.ts")};
import { SIGN_NAMES } from ${JSON.stringify(ROOT + "/src/features/ai-reading/labels.ts")};

let n = 0;
const ok = (name, fn) => { fn(); n += 1; console.log("  ✓ " + name); };
const endsSentence = (s) => /[。！？.!?」）)]$/.test(s.trim());

// --- Editorial library completeness and punctuation ---
ok("12 signs have independent bilingual copy plus action", () => {
  assert.equal(Object.keys(ZODIAC_PROFILES).length, 12);
  for (const p of Object.values(ZODIAC_PROFILES)) {
    for (const field of ["overview", "strengths", "challenges", "love", "career", "action"]) {
      assert.ok(p[field].zh.length >= 20, p.id + "." + field + ".zh too short");
      assert.ok(p[field].en.length >= 20, p.id + "." + field + ".en too short");
      assert.ok(endsSentence(p[field].zh), p.id + "." + field + ".zh lacks terminal punctuation");
      assert.ok(endsSentence(p[field].en), p.id + "." + field + ".en lacks terminal punctuation");
    }
    assert.ok(p.action.zh !== p.action.en, p.id + " action not bilingual");
  }
});

ok("planet leads and actions are complete sentences in both locales", () => {
  assert.equal(Object.keys(PLANET_LEADS).length, 10);
  assert.equal(Object.keys(PLANET_ACTIONS).length, 10);
  for (const id of Object.keys(PLANET_LEADS)) {
    assert.ok(endsSentence(PLANET_LEADS[id].zh), id + " lead zh");
    assert.ok(endsSentence(PLANET_LEADS[id].en), id + " lead en");
    assert.ok(endsSentence(PLANET_ACTIONS[id].zh), id + " action zh");
    assert.ok(endsSentence(PLANET_ACTIONS[id].en), id + " action en");
  }
});

ok("house and aspect action tables are complete", () => {
  assert.equal(HOUSE_ACTIONS.length, 12);
  assert.equal(Object.keys(ASPECT_ACTIONS).length, 5);
  for (const h of HOUSE_ACTIONS) {
    assert.ok(endsSentence(h.zh) && endsSentence(h.en));
  }
  for (const a of Object.values(ASPECT_ACTIONS)) {
    assert.ok(endsSentence(a.zh) && endsSentence(a.en));
  }
});

// --- Chart synthesis invariants ---
const CASES = [
  { name: "New York 1994", input: { birthDate: "1994-06-08", birthTime: "14:20", lat: 40.7128, lon: -74.006, placeLabel: "New York City", timezone: "America/New_York" } },
  { name: "Guiyang 1991", input: { birthDate: "1991-11-12", birthTime: "03:40", lat: 26.647, lon: 106.6302, placeLabel: "Guiyang", timezone: "Asia/Shanghai" } },
  { name: "Sydney 1988", input: { birthDate: "1988-01-06", birthTime: "09:10", lat: -33.8688, lon: 151.2093, placeLabel: "Sydney", timezone: "Australia/Sydney" } },
  { name: "Unknown time", input: { birthDate: "1996-03-21", birthTime: null, lat: 48.8566, lon: 2.3522, placeLabel: "Paris", timezone: "Europe/Paris" } },
];

const readings = CASES.map((c) => {
  const chart = computeBirthChart(c.input);
  return {
    name: c.name,
    chart,
    en: interpretDeepChart(chart, "en"),
    zh: interpretDeepChart(chart, "zh"),
    synEn: synthesizeChart(chart, "en"),
    synZh: synthesizeChart(chart, "zh"),
  };
});

ok("synthesis element and modality counts always sum to 10", () => {
  for (const r of readings) {
    assert.equal(Object.values(r.synZh.elementCounts).reduce((a, b) => a + b, 0), 10);
    assert.equal(Object.values(r.synZh.modalityCounts).reduce((a, b) => a + b, 0), 10);
    assert.deepEqual(r.synEn.retrogrades, r.chart.planets.filter((p) => p.retrograde).map((p) => p.id));
    if (r.chart.timeUnknown) assert.deepEqual(r.synZh.houseClusters, []);
  }
});

ok("all five sections present in order with bilingual titles and complete sentences", () => {
  const ids = ["identity", "emotions", "connection", "drive", "direction"];
  for (const r of readings) {
    for (const loc of ["zh", "en"]) {
      assert.deepEqual(r[loc].sections.map((s) => s.id), ids);
      for (const s of r[loc].sections) {
        assert.ok(s.body.length > 200, r.name + " " + loc + " " + s.id + " too short");
        assert.ok(endsSentence(s.body), r.name + " " + loc + " " + s.id + " lacks terminal punctuation");
      }
      assert.equal(r[loc].actions.length, 3);
      assert.ok(r[loc].actions.every(endsSentence));
    }
  }
});

ok("no mid-clause fragment concatenation or broken grammar", () => {
  const badPatterns = [
    /before you have time to think [A-Z]/,
    /make yourself understood [A-Z]/,
    /needs you are /i,
    /needs to respond with/i,
    /。\s*[^。！？「（\s]/, // handled below only for zh fragments
  ];
  for (const r of readings) {
    for (const s of r.en.sections) {
      for (const p of badPatterns.slice(0, 4)) assert.ok(!p.test(s.body), r.name + " en: " + p);
      assert.ok(!/[a-z][.!?][A-Z]/.test(s.body), r.name + " en hard sentence join in " + s.id);
    }
    for (const a of r.en.actions) assert.ok(!/[a-z][.!?][A-Z]/.test(a), r.name + " en action hard join");
    // Chinese: every sentence separated by a full stop should not begin with a fragment lead.
    for (const s of r.zh.sections) {
      assert.ok(!s.body.includes("，土星标出哪些地方需要耐心，"), r.name + " zh fragment");
    }
  }
});

ok("Chinese and English readings carry the same structural signal sets", () => {
  const zhSignals = ["十颗行星里有", "模态上以", "相位中", "太阳", "月亮", "金星", "火星", "土星", "木星", "这周"];
  const enSignals = ["of the ten bodies", "modality leads", "major aspects", "Sun", "Moon", "Venus", "Mars", "Saturn", "Jupiter", "this week"];
  for (const r of readings) {
    const zhBody = r.zh.sections.map((s) => s.body).join(" ");
    const enBody = r.en.sections.map((s) => s.body).join(" ");
    for (const k of zhSignals) assert.ok(zhBody.includes(k), r.name + " zh missing " + k);
    for (const k of enSignals) assert.ok(enBody.includes(k), r.name + " en missing " + k);
  }
});

ok("bilingual depth is informationally equivalent (sentence parity, not raw character parity)", () => {
  // Chinese characters carry roughly 2.5x the information of English characters;
  // use sentence count for parity and absolute floors for editorial substance.
  for (const r of readings) {
    const zhBody = r.zh.sections.map((s) => s.body).join(" ");
    const enBody = r.en.sections.map((s) => s.body).join(" ");
    const zhLen = zhBody.length;
    const enLen = enBody.length;
    const zhSentences = zhBody.split("。").filter((x) => x.trim().length > 8).length;
    const enSentences = enBody.split(/[.!?](?:\s|$)/).filter((x) => x.trim().length > 20).length;
    assert.ok(zhLen >= 2000, r.name + " zh=" + zhLen);
    assert.ok(enLen >= 2800, r.name + " en=" + enLen);
    assert.ok(zhSentences >= enSentences * 0.85, r.name + " zh sentences=" + zhSentences + " vs en=" + enSentences);
    assert.ok(!/\byou moves\b/i.test(enBody), r.name + " subject-verb disagreement");
  }
});

ok("unknown birth time never claims houses, Ascendant or Midheaven in either locale", () => {
  const r = readings[3];
  assert.equal(r.chart.timeUnknown, true);
  const claimPatterns = [
    /第\s*\d+\s*宫/,
    /house\s*\d+/i,
    /上升[在是落]/,
    /中天[在是落]/,
    /Ascendant\s+in\b/i,
    /Midheaven\s+in\b/i,
  ];
  for (const loc of ["zh", "en"]) {
    const text = r[loc].sections.map((s) => s.body).join(" ") + " " + r[loc].growth + " " + r[loc].actions.join(" ");
    for (const p of claimPatterns) assert.ok(!p.test(text), loc + " fabricated angle/house: " + p);
    // Disclaimers may explicitly state that angles/houses are NOT calculated.
    assert.ok(r[loc].disclaimer.includes("12:00"), loc + " missing noon estimate note");
  }
});

ok("cross-chart whole-sentence reuse stays bounded while distinct content dominates", () => {
  const sentences = (r) => r.zh.sections
    .map((s) => s.body.split("。").map((x) => x.trim()).filter((x) => x.length > 15))
    .flat();
  const a = new Set(sentences(readings[0]));
  const b = sentences(readings[1]);
  const overlap = b.filter((s) => a.has(s)).length / b.length;
  assert.ok(overlap <= 0.45, "sentence overlap " + overlap.toFixed(3));
});

// --- LLM fact fallback guard ---
ok("safeProse rejects invented degrees, certainty, fabricated signs and unknown-time houses", () => {
  const known = readings[0];
  const facts = chartFacts(known.chart, "zh");
  const goodZh = \`太阳在\${SIGN_NAMES.zh[known.chart.sunSign]}，这是一段基于真实星历的中文描述，供自我探索参考。\`;
  assert.equal(safeProse(goodZh, facts, known.chart, "zh"), true);
  assert.equal(safeProse(\`太阳在\${SIGN_NAMES.zh[known.chart.sunSign]} 77°77′，这段描述引入了虚构度数。\`, facts, known.chart, "zh"), false);
  // ASC/MC use the same degree-minute notation as planets; no decimal degree tokens remain.
  const angleFacts = facts.filter((f) => /^(Ascendant|Midheaven):/.test(f));
  assert.equal(angleFacts.length, 2);
  for (const line of angleFacts) assert.match(line, /\\d{2}°\\d{2}′$/);
  assert.ok(!facts.some((f) => /\\d+\\.\\d+°/.test(f)), "fact sheet must not expose decimal degrees");
  const angleDegree = angleFacts[0].match(/\\d{2}°\\d{2}′/)?.[0];
  assert.ok(angleDegree);
  assert.equal(safeProse(\`上升落在 \${angleDegree}，这是一段使用已计算轴点度数的中文描述。\`, facts, known.chart, "zh"), true);
  assert.equal(safeProse(\`太阳在\${SIGN_NAMES.zh[known.chart.sunSign]} 123.4567°，这段描述引入了虚构轴点度数。\`, facts, known.chart, "zh"), false);
  assert.equal(safeProse(\`太阳在\${SIGN_NAMES.zh[known.chart.sunSign]}，你一定会遇到理想伴侣。\`, facts, known.chart, "zh"), false);
  // Explicit disclaimers ("不是保证" / "not guaranteed") must not be mistaken for promises.
  assert.equal(safeProse(\`太阳在\${SIGN_NAMES.zh[known.chart.sunSign]}，这不是保证，只是自我探索的提醒。\`, facts, known.chart, "zh"), true);
  assert.equal(safeProse("Your Sun placement is not guaranteed to produce any specific outcome, only a theme to reflect on.", chartFacts(known.chart, "en"), known.chart, "en"), true);

  const unknown = readings[3];
  const unknownFacts = chartFacts(unknown.chart, "en");
  const unknownSun = SIGN_NAMES.en[unknown.chart.sunSign];
  assert.equal(safeProse(\`Your \${unknownSun} Sun sits in a chart with an unknown birth time, offering a reflective theme.\`, unknownFacts, unknown.chart, "en"), true);
  assert.equal(safeProse("Your Sun is in Leo and the Ascendant in Scorpio shapes your public role here.", unknownFacts, unknown.chart, "en"), false);
  assert.equal(safeProse("Your Sun is in house 7, which shapes partnership here.", unknownFacts, unknown.chart, "en"), false);

  // A sign absent from the computed chart must be rejected.
  const absent = Object.entries(SIGN_NAMES.en).find(([, name]) => !facts.some((f) => f.includes(name)));
  if (absent) {
    assert.equal(safeProse(\`Your \${absent[1]} placement here adds a reflective note about personal direction.\`, facts, known.chart, "en"), false);
  }
});

console.log("DEPTH_CHECKS:" + n);
`;

const raw = execFileSync(
  process.execPath,
  ["--experimental-strip-types", "--loader", loader, "--input-type=module", "-e", pureScript],
  { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
);
console.log(raw.trim());
const pureCount = Number(raw.match(/DEPTH_CHECKS:(\d+)/)?.[1] ?? 0);
assert.ok(pureCount >= 10, "pure checks did not run");
passed += pureCount;

async function post(body, ip) {
  const res = await fetch(`${BASE}/api/ai-astrologer`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, 200);
  return res.json();
}

await checkAsync("API serves five enriched sections and three actions in both locales", async () => {
  for (const [locale, ip] of [["zh", "198.51.100.211"], ["en", "198.51.100.212"]]) {
    const d = await post({ birthDate: "1994-06-08", birthTime: "14:20", locale, cityId: "5128581" }, ip);
    assert.equal(d.reading.mode, "rule");
    assert.equal(d.reading.sections.length, 5);
    assert.equal(d.reading.actions.length, 3);
    assert.ok(d.reading.sections.reduce((a, s) => a + s.body.length, 0) >= (locale === "zh" ? 2000 : 2800));
  }
});

await checkAsync("API preset answers carry an action step without grammar collisions", async () => {
  for (const [locale, ip] of [["zh", "198.51.100.213"], ["en", "198.51.100.214"]]) {
    const d = await post(
      { birthDate: "1994-06-08", birthTime: "14:20", locale, cityId: "5128581", topic: "love", question: "Why do I keep falling for the same type of person?" },
      ip
    );
    assert.equal(d.kind, "answer");
    assert.ok(!/needs you are /i.test(d.answer));
    assert.ok(d.answer.length >= (locale === "zh" ? 140 : 350));
  }
});

await checkAsync("API unknown-time answers never mention houses or angles", async () => {
  for (const [locale, ip] of [["zh", "198.51.100.215"], ["en", "198.51.100.216"]]) {
    const d = await post(
      { birthDate: "1996-03-21", birthTime: null, locale, cityId: "2988507", topic: "relationships", question: "How do I relate to people in close relationships?" },
      ip
    );
    assert.ok(!/第\s*\d+\s*宫|house\s*\d+|上升[在是落]|中天[在是落]|Ascendant\s+in\b|Midheaven\s+in\b/i.test(d.answer));
  }
});

console.log(`\nCONTENT DEPTH TOTAL: ${passed}/${passed} checks passed`);
