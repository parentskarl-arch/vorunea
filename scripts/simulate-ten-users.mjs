/**
 * Ten-persona full-flow simulation against the live Vorunea server.
 * Produces reports/simulation-results.json and reports/Vorunea-ten-persona-report.html.
 * Run: node scripts/simulate-ten-users.mjs
 */
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { buildShareCardSvg } from "../src/features/birth-chart/share-card.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const REPORT_DIR = "reports";
const TODAY = new Date().toISOString().slice(0, 10);

const PERSONAS = [
  {
    id: "P01", name: "Maya Chen", country: "美国", countryCode: "US", city: "New York",
    expectedCity: "New York City", expectedTimeZone: "America/New_York", expectedSign: "gemini",
    birthDate: "1994-06-08", birthTime: "14:20", locale: "en", source: "youtube",
    personality: "外向健谈、同时开三条线、新鲜感一过就分心",
    question: "Why do I keep losing interest once things start to feel routine?",
    focus: "新鲜感与持续性",
  },
  {
    id: "P02", name: "林砚", country: "中国", countryCode: "CN", city: "贵阳",
    expectedCity: "Guiyang", expectedTimeZone: "Asia/Shanghai", expectedSign: "scorpio",
    birthDate: "1991-11-12", birthTime: "03:40", locale: "zh", source: "yt_shorts",
    personality: "内敛克制、重情但不肯示弱、情绪压在心里",
    question: "我为什么明明很在意，却总装得无所谓？",
    focus: "情感表达与防御",
  },
  {
    id: "P03", name: "Oliver Grant", country: "英国", countryCode: "GB", city: "London",
    expectedCity: "London", expectedTimeZone: "Europe/London", expectedSign: "capricorn",
    birthDate: "1988-01-06", birthTime: "09:10", locale: "en", source: "youtube",
    personality: "计划控、责任感重、一闲下来就有负罪感",
    question: "Why do I feel guilty whenever I take a break?",
    focus: "责任与休息",
  },
  {
    id: "P04", name: "佐藤遥", country: "日本", countryCode: "JP", city: "Tokyo",
    expectedCity: "Tokyo", expectedTimeZone: "Asia/Tokyo", expectedSign: "pisces",
    birthDate: "1997-03-14", birthTime: null, locale: "zh", source: "direct",
    personality: "高共情、边界模糊、容易吸收身边人的情绪",
    question: "我总是被别人的情绪牵着走，怎么才能有自己的边界？",
    focus: "共情与边界（未知出生时间）",
  },
  {
    id: "P05", name: "Lukas Weber", country: "德国", countryCode: "DE", city: "Berlin",
    expectedCity: "Berlin", expectedTimeZone: "Europe/Berlin", expectedSign: "leo",
    birthDate: "1985-08-02", birthTime: "16:30", locale: "en", source: "direct",
    personality: "要强、在意认可、把作品等同于自我价值",
    question: "Why do I care so much about how others judge my work?",
    focus: "认可与自我价值",
  },
  {
    id: "P06", name: "Beatriz Lima", country: "巴西", countryCode: "BR", city: "São Paulo", cityQuery: "Sao Paulo",
    expectedCity: "Sao Paulo", expectedTimeZone: "America/Sao_Paulo", expectedSign: "sagittarius",
    birthDate: "1999-12-05", birthTime: "11:05", locale: "en", source: "yt_shorts",
    personality: "自由至上、讨厌被框住、关系一稳定就想跑",
    question: "Why do I want to run whenever a relationship starts to feel settled?",
    focus: "自由与承诺",
  },
  {
    id: "P07", name: "Arjun Mehta", country: "印度", countryCode: "IN", city: "Mumbai",
    expectedCity: "Mumbai", expectedTimeZone: "Asia/Kolkata", expectedSign: "virgo",
    birthDate: "1992-09-10", birthTime: "06:50", locale: "en", source: "youtube",
    personality: "细节控、自我挑剔、交出不完美就难受",
    question: "Why is it so hard for me to accept something that isn't perfect?",
    focus: "完美主义与自我苛责",
  },
  {
    id: "P08", name: "沈知微", country: "法国", countryCode: "FR", city: "Paris",
    expectedCity: "Paris", expectedTimeZone: "Europe/Paris", expectedSign: "libra",
    birthDate: "1996-10-04", birthTime: "18:20", locale: "zh", source: "direct",
    personality: "关系导向、怕冲突、做决定前反复权衡",
    question: "我为什么总是迟迟做不了决定，怕让谁不高兴？",
    focus: "选择与冲突回避",
  },
  {
    id: "P09", name: "Jack Wilson", country: "澳大利亚", countryCode: "AU", city: "Sydney",
    expectedCity: "Sydney", expectedTimeZone: "Australia/Sydney", expectedSign: "aquarius",
    birthDate: "1990-02-04", birthTime: "23:15", locale: "en", source: "youtube",
    personality: "独立疏离、反常规、关系一近就往后退",
    question: "Why do I pull away when people get too close?",
    focus: "独立与亲密（深夜出生）",
  },
  {
    id: "P10", name: "陈禾", country: "加拿大", countryCode: "CA", city: "Vancouver",
    expectedCity: "Vancouver", expectedTimeZone: "America/Vancouver", expectedSign: "taurus",
    birthDate: "1987-05-02", birthTime: "01:30", locale: "zh", source: "yt_shorts",
    personality: "慢热求稳、重安全感、明知该变也不愿动",
    question: "我为什么改变习惯这么难，哪怕知道该变？",
    focus: "安全感与改变",
  },
];

const PRESET_QUESTIONS = {
  zh: [
    "我到底是个什么样的人？",
    "我为什么总被同一种人吸引？",
    "最近工作卡住了怎么办？",
    "跟人相处时，我容易卡在哪儿？",
    "接下来我最该补的一课是什么？",
  ],
  en: [
    "What am I actually like?",
    "Why do I keep falling for the same kind of person?",
    "Work feels stuck lately — what helps?",
    "Where do I tend to get stuck with people?",
    "What's the one thing I should work on next?",
  ],
};

const CJK = /[\u4e00-\u9fff]/;
const LONG_EN_RUN = /[A-Za-z]+(?: [A-Za-z]+){7,}/;

const results = [];
const globalIssues = [];
let totalChecks = 0;
let failedChecks = 0;

async function req(path, { ip, method = "GET", body } = {}) {
  const headers = { "x-forwarded-for": ip };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const started = Date.now();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const latencyMs = Date.now() - started;
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  return { status: res.status, data, latencyMs };
}

function record(persona, step, name, fn, meta = {}) {
  const item = { name, status: "PASS", detail: "", latencyMs: meta.latencyMs ?? 0 };
  try {
    item.detail = fn() ?? "";
    totalChecks += 1;
  } catch (error) {
    item.status = "FAIL";
    item.detail = error.message;
    failedChecks += 1;
    const issue = { persona: persona.id, step, name, detail: error.message };
    persona.issues.push(issue);
    globalIssues.push(issue);
  }
  step.checks.push(item);
  return item;
}

async function runPersona(persona, index) {
  const ip = `198.51.100.${20 + index}`;
  const p = { ...persona, ip, issues: [], steps: [] };
  const makeStep = (name) => {
    const s = { name, checks: [], latencyMs: 0, httpStatus: null };
    p.steps.push(s);
    return s;
  };
  const birthPayload = {
    birthDate: p.birthDate,
    birthTime: p.birthTime,
    locale: p.locale,
    ...(p.cityId ? { cityId: p.cityId } : {}),
  };

  // Step 1: city search
  {
    const s = makeStep("城市搜索与时区识别");
    const r = await req(`/api/cities?q=${encodeURIComponent(p.cityQuery ?? p.city)}&locale=${p.locale}`, { ip });
    s.httpStatus = r.status; s.latencyMs = r.latencyMs;
    const city = r.data?.cities?.find((c) => c.country === p.countryCode && c.en === p.expectedCity);
    record(p, s, "城市接口 200 且命中目标城市", () => {
      assert.equal(r.status, 200);
      assert.ok(city, `city ${p.expectedCity} (${p.countryCode}) not found`);
      assert.equal(city.timezone, p.expectedTimeZone, `timezone mismatch: ${city.timezone}`);
      return `${city.id} · ${city.timezone} · ${city.lat.toFixed(2)}, ${city.lon.toFixed(2)}`;
    });
    if (!city) return p;
    if (p.locale === "zh") {
      record(p, s, "中文界面城市名不含日文假名", () => {
        assert.ok(!/[\u3040-\u30ff]/.test(city.zh), `city.zh contains kana: ${city.zh}`);
        return city.zh;
      });
    }
    if (p.id === "P06") {
      const diacritic = await req(`/api/cities?q=${encodeURIComponent("São Paulo")}&locale=en`, { ip });
      record(p, s, "本地语言带变音符号城市名可搜到", () => {
        assert.ok(diacritic.data?.cities?.some((c) => c.country === "BR" && c.en === "Sao Paulo"),
          "searching 'São Paulo' returns no match");
        return "São Paulo 命中";
      });
    }
    p.cityId = city.id;
    p.cityObj = city;
    birthPayload.cityId = city.id;
  }

  // Step 2: birth chart
  {
    const s = makeStep("出生星盘计算");
    const r = await req("/api/birth-chart", { ip, method: "POST", body: birthPayload });
    s.httpStatus = r.status; s.latencyMs = r.latencyMs;
    record(p, s, "HTTP 200 且十星完整", () => {
      assert.equal(r.status, 200, JSON.stringify(r.data));
      assert.equal(r.data.chart.planets.length, 10);
      return `${r.data.chart.planets.length} 颗星 · ${r.data.chart.aspects.length} 个相位`;
    });
    if (r.status !== 200) return p;
    const c = r.data.chart;
    record(p, s, "太阳星座与预设一致", () => {
      assert.equal(c.sunSign, p.expectedSign, `expected ${p.expectedSign}, got ${c.sunSign}`);
      return `${c.sunSign} ${c.planets.find((x) => x.id === "Sun")?.degree ?? ""}°`;
    });
    record(p, s, "时区与当地出生日期一致", () => {
      assert.equal(c.timezone, p.expectedTimeZone);
      assert.equal(c.birthDate, p.birthDate);
      assert.equal(c.birthTime, p.birthTime);
      return `${c.timezone} · ${c.birthDate} ${c.birthTime ?? "未知"}`;
    });
    record(p, s, "未知时间/正常时间边界正确", () => {
      assert.equal(c.timeUnknown, p.birthTime === null);
      if (p.birthTime === null) {
        assert.equal(c.risingSign, null);
        assert.equal(c.midheavenSign, null);
        assert.equal(c.houses.length, 0);
        assert.equal(c.aspectsEstimated, true);
        return "不计算上升/中天/宫位，估算标记齐全";
      }
      assert.equal(c.houses.length, 12);
      assert.ok(c.risingSign && c.midheavenSign);
      return `上升 ${c.risingSign} · 中天 ${c.midheavenSign} · 12 宫`;
    });
    record(p, s, "解读语言与界面语言一致", () => {
      const text = `${r.data.reading.summary} ${r.data.reading.personality}`;
      if (p.locale === "zh") assert.ok(CJK.test(text), "Chinese reading missing CJK");
      else assert.ok(!CJK.test(text), "English reading contains CJK");
      return `${r.data.reading.dominantElement} · 摘要 ${r.data.reading.summary.length} 字`;
    });
    p.chart = c;
    p.chartReading = r.data.reading;
  }

  // Step 3: share card privacy
  {
    const s = makeStep("分享卡生成与隐私脱敏");
    const svg = buildShareCardSvg({
      chart: p.chart, reading: p.chartReading, locale: p.locale,
      siteOrigin: "https://astra.example.com",
    });
    s.latencyMs = 1; s.httpStatus = 200;
    record(p, s, "1080×1920 画布与合法 SVG", () => {
      assert.match(svg, /width="1080" height="1920" viewBox="0 0 1080 1920"/);
      assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
      return `${svg.length} 字节`;
    });
    record(p, s, "零出生资料泄露", () => {
      const forbidden = [p.birthDate, p.birthTime, p.cityObj.en, p.cityObj.zh,
        String(p.chart.lat), String(p.chart.lon), p.chart.timezone, p.name];
      for (const token of forbidden) {
        if (token && svg.includes(token)) throw new Error(`share card leaked: ${token}`);
      }
      return "生日/时间/地名/坐标/时区/姓名均未出现";
    });
    record(p, s, "未知时间估算标注保留", () => {
      if (p.birthTime === null) {
        assert.ok(svg.includes("12:00") || svg.includes("estimated"), "missing estimate marker");
        return "含 12:00 估算标注";
      }
      assert.ok(!svg.includes("≈ 按当地中午 12:00 估算"));
      return "已知时间无估算误标";
    });
  }

  // Step 4: zodiac & horoscope
  {
    const s = makeStep("星座详情页与每日运势");
    const z = await req(`/${p.locale}/zodiac/${p.expectedSign}`, { ip });
    const h = await req("/api/horoscope", { ip });
    s.httpStatus = `${z.status}/${h.status}`; s.latencyMs = z.latencyMs + h.latencyMs;
    record(p, s, "本命星座详情页 200", () => {
      assert.equal(z.status, 200);
      return `/${p.locale}/zodiac/${p.expectedSign}`;
    });
    record(p, s, "每日运势返回 12 星座与真实月相", () => {
      assert.equal(h.status, 200);
      assert.equal(h.data.forecasts.length, 12);
      assert.ok(h.data.sky.moonPhase);
      return `${TODAY} · ${h.data.sky.moonPhase} · 12 星座`;
    });
    p.horoscopeFocus = h.data.forecasts.find((f) => f.sign === p.expectedSign)?.focus ?? null;
  }

  // Step 5: AI astrologer deep reading
  {
    const s = makeStep("AI 占星师深度解读");
    const r = await req("/api/ai-astrologer", { ip, method: "POST", body: birthPayload });
    s.httpStatus = r.status; s.latencyMs = r.latencyMs;
    record(p, s, "五段解读与事实表完整", () => {
      assert.equal(r.status, 200);
      assert.equal(r.data.kind, "reading");
      assert.equal(r.data.reading.sections.length, 5);
      assert.ok(r.data.facts.length >= 10);
      return `mode=${r.data.reading.mode} · 5 段 · ${r.data.facts.length} 条事实`;
    });
    record(p, s, "解读正文语言与界面语言一致", () => {
      const body = r.data.reading.sections.map((x) => x.body).join(" ");
      if (p.locale === "zh") assert.ok(CJK.test(body) && !LONG_EN_RUN.test(body), "Chinese reading has long English run");
      else assert.ok(!CJK.test(body), "English reading contains CJK");
      return `${body.length} 字符`;
    });
    if (p.birthTime === null) {
      record(p, s, "未知时间不虚构上升/中天/宫位", () => {
        assert.ok(r.data.facts.some((f) => f.includes("Ascendant: not calculated")));
        assert.ok(r.data.facts.some((f) => f.includes("Midheaven: not calculated")));
        assert.ok(r.data.reading.keyPlacements.every((x) => x.estimated === true));
        const signWords = "(白羊|金牛|双子|巨蟹|狮子|处女|天秤|天蝎|射手|摩羯|水瓶|双鱼)";
        for (const sec of r.data.reading.sections) {
          assert.ok(!new RegExp(`上升(为|在|${signWords})|中天(为|在|${signWords})|第\\s*\\d+\\s*宫`).test(sec.body), sec.body);
        }
        return "事实表与五段正文均无虚构宫位";
      });
    }
    p.deepReading = r.data.reading;
  }

  // Step 6: persona-specific question + 5 preset questions
  {
    const s = makeStep("主题问答与个性化追问");
    const answers = [];
    const personaQ = await req("/api/ai-astrologer", {
      ip, method: "POST", body: { ...birthPayload, question: p.question },
    });
    s.httpStatus = personaQ.status; s.latencyMs = personaQ.latencyMs;
    record(p, s, "性格相关自由提问返回有效回答", () => {
      assert.equal(personaQ.status, 200);
      assert.equal(personaQ.data.kind, "answer");
      assert.equal(personaQ.data.outOfScope, false);
      assert.ok(personaQ.data.answer.length > 40, "answer too short");
      return `topic=${personaQ.data.topic} · ${personaQ.data.answer.length} 字符`;
    });
    p.personaAnswer = personaQ.data.answer;
    p.personaTopic = personaQ.data.topic;

    for (const q of PRESET_QUESTIONS[p.locale]) {
      const r = await req("/api/ai-astrologer", {
        ip, method: "POST", body: { ...birthPayload, question: q },
      });
      s.latencyMs += r.latencyMs;
      record(p, s, `预设问题「${q.slice(0, 18)}」`, () => {
        assert.equal(r.status, 200);
        assert.equal(r.data.kind, "answer");
        assert.ok(r.data.answer.length > 40);
        return `${r.data.topic} · ${r.data.answer.length} 字符`;
      });
      answers.push(r.data.answer);
    }
    record(p, s, "同盘 5 个预设问题回答互不重复", () => {
      const unique = new Set(answers).size;
      assert.equal(unique, 5, `only ${unique}/5 unique answers`);
      return "5/5 差异";
    });
    record(p, s, "自由提问与预设问题无整段复用", () => {
      assert.ok(!answers.includes(p.personaAnswer), "persona question duplicated a preset answer");
      return "与 5 个预设均不同";
    });
    record(p, s, "回答正文语言与界面语言一致", () => {
      for (const a of [p.personaAnswer, ...answers]) {
        if (p.locale === "zh") assert.ok(CJK.test(a) && !LONG_EN_RUN.test(a));
        else assert.ok(!CJK.test(a), `CJK in English answer: ${a.slice(0, 60)}`);
      }
      return "6/6 回答语言一致";
    });
    p.presetAnswers = answers;
  }

  // Step 7: compatibility with next persona
  {
    const s = makeStep("爱情合盘（与下一位轮换配对）");
    const partner = PERSONAS[(index + 1) % PERSONAS.length];
    const partnerPayload = {
      birthDate: partner.birthDate, birthTime: partner.birthTime,
      cityId: partner.cityId, locale: p.locale,
    };
    const r = await req("/api/compatibility", {
      ip, method: "POST", body: { personA: birthPayload, personB: partnerPayload },
    });
    s.httpStatus = r.status; s.latencyMs = r.latencyMs;
    record(p, s, "合盘 200 且共振分数在公开区间", () => {
      assert.equal(r.status, 200, JSON.stringify(r.data));
      assert.ok(r.data.metrics.score >= 30 && r.data.metrics.score <= 95);
      assert.equal(r.data.metrics.dimensions.length, 4);
      return `与 ${partner.name} · ${r.data.metrics.score} 分 · ${r.data.metrics.aspects.length} 个交叉相位`;
    });
    if (r.status === 200) {
      record(p, s, "合盘解读语言与估算边界正确", () => {
        const text = `${r.data.reading.summary} ${r.data.reading.advice}`;
        if (p.locale === "zh") assert.ok(CJK.test(text) && !LONG_EN_RUN.test(text));
        else assert.ok(!CJK.test(text));
        if (p.birthTime === null || partner.birthTime === null) {
          assert.equal(r.data.metrics.estimated, true);
        }
        return `estimated=${r.data.metrics.estimated} · ${text.length} 字符`;
      });
      p.compatibility = {
        partner: partner.name, score: r.data.metrics.score,
        aspects: r.data.metrics.aspects.length, estimated: r.data.metrics.estimated,
        advice: r.data.reading.advice,
      };
    }
  }

  // Step 8: localized pages + event conversion
  {
    const s = makeStep("双语页面可达性与匿名转化事件");
    const paths = ["/birth-chart", "/ai-astrologer", "/compatibility", "/horoscope", "/zodiac", "/privacy", "/start"];
    const statuses = [];
    for (const path of paths) {
      const r = await req(`/${p.locale}${path}`, { ip });
      statuses.push(`${path}:${r.status}`);
      record(p, s, `页面 /${p.locale}${path} 200`, () => {
        assert.equal(r.status, 200, `${p.locale}${path} -> ${r.status}`);
        return `${r.latencyMs}ms`;
      }, { latencyMs: r.latencyMs });
    }
    const ev = await req("/api/events", {
      ip, method: "POST", body: { event: "chart_generated", source: p.source },
    });
    record(p, s, "匿名 UTM 转化事件写入", () => {
      assert.equal(ev.status, 200, JSON.stringify(ev.data));
      return `source=${p.source}`;
    }, { latencyMs: ev.latencyMs });
  }

  return p;
}

async function main() {
  mkdirSync(REPORT_DIR, { recursive: true });
  console.log(`Vorunea ten-persona simulation @ ${BASE} (${TODAY})`);
  // Pre-resolve city ids so every persona can act as a compatibility partner in any order.
  for (const persona of PERSONAS) {
    const r = await req(`/api/cities?q=${encodeURIComponent(persona.cityQuery ?? persona.city)}&locale=${persona.locale}`, {
      ip: "198.51.100.19",
    });
    const city = r.data?.cities?.find((c) => c.country === persona.countryCode && c.en === persona.expectedCity);
    if (!city) throw new Error(`Unable to pre-resolve city for ${persona.id}: ${persona.city}`);
    persona.cityId = city.id;
  }
  for (let i = 0; i < PERSONAS.length; i += 1) {
    const p = await runPersona(PERSONAS[i], i);
    results.push(p);
    const failed = p.issues.length;
    const checks = p.steps.reduce((n, s) => n + s.checks.length, 0);
    console.log(`  ${p.id} ${p.country}/${p.expectedSign}/${p.locale} — ${checks - failed}/${checks} checks${failed ? `, ${failed} FAIL` : ""}`);
  }
  const eventSummary = await req("/api/events", { ip: "198.51.100.250" });
  const report = {
    date: TODAY,
    baseUrl: BASE,
    totalChecks,
    failedChecks,
    passedChecks: totalChecks - failedChecks,
    passRate: totalChecks === 0 ? 0 : Number(((totalChecks - failedChecks) / totalChecks * 100).toFixed(1)),
    issues: globalIssues,
    eventSummary: eventSummary.data,
    personas: results,
  };
  writeFileSync(`${REPORT_DIR}/simulation-results.json`, JSON.stringify(report, null, 2), "utf8");
  console.log(`\nTOTAL: ${report.passedChecks}/${report.totalChecks} checks passed (${report.passRate}%)`);
  if (globalIssues.length) {
    console.log("ISSUES:");
    for (const issue of globalIssues) console.log(`  - ${issue.persona} ${issue.name}: ${issue.detail}`);
  }
  writeFileSync(`${REPORT_DIR}/simulation-summary.json`, JSON.stringify({
    date: report.date, totalChecks: report.totalChecks, passedChecks: report.passedChecks,
    failedChecks: report.failedChecks, passRate: report.passRate,
    issues: globalIssues, eventSummary: report.eventSummary,
  }, null, 2), "utf8");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
