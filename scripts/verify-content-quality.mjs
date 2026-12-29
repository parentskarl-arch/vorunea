/**
 * Content quality checks for the interpretation layer.
 * Run against a live server: node scripts/verify-content-quality.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const BIRTH = {
  birthDate: "1995-06-01",
  birthTime: "08:30",
  placeLabel: "贵阳",
  lat: 26.647,
  lon: 106.63,
  timeZone: "Asia/Shanghai",
};
const ASPECT_MARKERS_ZH = ["这组相位，说的其实就是一件事", "自带的顺风局", "这不是你矫情"];
const ASPECT_MARKERS_EN = ["really comes down to one thing", "built-in tailwind", "You're not being dramatic"];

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
let requestSeq = 0;
async function post(path, body) {
  requestSeq += 1;
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": `198.51.100.${(60 + requestSeq) % 200 + 1}`,
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

const QUESTIONS = {
  zh: [
    "我到底是个什么样的人？",
    "别人第一眼觉得我是什么气场？",
    "我内心真正想要什么？",
    "我为什么总被同一种人吸引？",
    "我在亲密关系里怎样才算安心？",
    "关于感情我该注意什么？",
    "我适合做什么工作？",
    "最近工作卡住了怎么办？",
    "我该怎么表达自己？",
    "跟人相处时我容易卡在哪儿？",
    "我总是不会拒绝别人怎么办？",
    "我在朋友聚会里通常是什么状态？",
    "接下来我最该补的一课是什么？",
    "我有哪些容易忽略的缺点？",
    "下一步具体能做什么？",
  ],
  en: [
    "What am I actually like?",
    "How do others see me at first?",
    "What is my inner world like?",
    "Why do I keep falling for the same type?",
    "What makes me feel safe in love?",
    "What should I watch out for in love?",
    "What work suits me?",
    "I feel stuck at work, what helps?",
    "How should I express myself?",
    "Where do I get stuck with people?",
    "I can't say no, how do I set boundaries?",
    "How do I act in a group of friends?",
    "What should I work on next?",
    "What are my blind spots?",
    "What is one concrete next step?",
  ],
};

console.log("Content quality checks:");

for (const locale of ["zh", "en"]) {
  await checkAsync(`${locale}: 15 focused questions produce 15 distinct chart-grounded answers`, async () => {
    const answers = [];
    for (const question of QUESTIONS[locale]) {
      const res = await post("/api/ai-astrologer", { ...BIRTH, locale, question });
      assert.equal(res.status, 200, `failed for ${question}`);
      const answer = res.data.answer;
      assert.ok(answer.length > 80, `too short for ${question}`);
      assert.equal(res.data.outOfScope, false);
      answers.push(answer);
    }
    assert.equal(new Set(answers).size, 15, "answers collapsed into duplicates");
    assert.ok(!answers.some((a) => a.includes("一边的需求与另一边的节奏")), "generic fallback prose leaked");
  });

  await checkAsync(`${locale}: answers cite concrete aspects from the chart`, async () => {
    const markers = locale === "zh" ? ASPECT_MARKERS_ZH : ASPECT_MARKERS_EN;
    let withAspect = 0;
    for (const question of QUESTIONS[locale].slice(0, 5)) {
      const res = await post("/api/ai-astrologer", { ...BIRTH, locale, question });
      if (markers.some((m) => res.data.answer.includes(m))) withAspect += 1;
    }
    assert.ok(withAspect >= 4, `only ${withAspect}/5 answers included aspect prose`);
  });
}

await checkAsync("deep reading distributes distinct aspect sentences across sections", async () => {
  for (const locale of ["zh", "en"]) {
    const res = await post("/api/ai-astrologer", { ...BIRTH, locale });
    assert.equal(res.status, 200);
    const markers = locale === "zh" ? ASPECT_MARKERS_ZH : ASPECT_MARKERS_EN;
    const bodies = res.data.reading.sections.map((s) => s.body);
    const matched = bodies.filter((b) => markers.some((m) => b.includes(m)));
    assert.ok(matched.length >= 3, `${locale}: only ${matched.length}/5 sections cite aspects`);
    assert.equal(new Set(matched).size, matched.length, `${locale}: duplicate section bodies`);
  }
});

await checkAsync("unknown birth time never asserts Ascendant or house placements", async () => {
  for (const locale of ["zh", "en"]) {
    const res = await post("/api/ai-astrologer", {
      birthDate: "1995-06-01",
      placeLabel: "贵阳",
      lat: 26.647,
      lon: 106.63,
      timeZone: "Asia/Shanghai",
      locale,
      question: "我适合做什么工作？",
    });
    assert.equal(res.status, 200);
    assert.ok(!/第\s*\d+\s*宫|house\s*\d+/i.test(res.data.answer), `${locale}: invented house`);
    assert.ok(!/上升[\u2648-\u2653]|Ascendant in/i.test(res.data.answer), `${locale}: invented Ascendant`);
  }
});

await checkAsync("love answers never leak career copy for Mars in Virgo", async () => {
  const res = await post("/api/ai-astrologer", {
    ...BIRTH,
    locale: "zh",
    question: "我为什么总被同一种人吸引？",
  });
  assert.ok(!res.data.answer.includes("分析、编辑、医疗、运营与品控"), "career copy leaked into love answer");
});

await checkAsync("compatibility advice is symmetric and free of placeholder patches", async () => {
  const other = { ...BIRTH, birthDate: "1993-11-18", birthTime: "19:15" };
  const res = await post("/api/compatibility", {
    personA: { ...BIRTH, locale: "zh" },
    personB: other,
  });
  assert.equal(res.status, 200, JSON.stringify(res.data));
  const advice = res.data.reading.advice;
  assert.ok(advice.includes("一方金星") && advice.includes("另一方金星"), "advice is one-sided");
  assert.ok(!advice.includes("Needs"), "placeholder text leaked");
});

check("no temporary placeholder patches in interpretation sources", () => {
  for (const file of [
    "src/features/ai-reading/questions.ts",
    "src/features/ai-reading/aspect-prose.ts",
    "src/features/ai-reading/interpreter.ts",
    "src/features/compatibility/interpretation.ts",
  ]) {
    const src = readFileSync(file, "utf8");
    assert.ok(!src.includes('replace("Needs"'), `${file}: Needs patch`);
    assert.ok(!src.includes("blindness"), `${file}: blindness patch`);
    assert.ok(!src.includes("TODO"), `${file}: TODO`);
  }
});

console.log(`\nContent quality checks: ${passed}/${passed} passed.`);
