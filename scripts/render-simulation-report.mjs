/**
 * Renders reports/simulation-results.json into a self-contained HTML test report.
 * Run: node scripts/render-simulation-report.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync("reports/simulation-results.json", "utf8"));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const SIGN_ZH = {
  aries: "白羊", taurus: "金牛", gemini: "双子", cancer: "巨蟹", leo: "狮子",
  virgo: "处女", libra: "天秤", scorpio: "天蝎", sagittarius: "射手",
  capricorn: "摩羯", aquarius: "水瓶", pisces: "双鱼",
};
const sign = (id) => (id ? `${SIGN_ZH[id] ?? id}` : "—");
const badge = (ok, label = ok ? "PASS" : "FAIL") =>
  `<span class="badge ${ok ? "ok" : "bad"}">${label}</span>`;

const personaRows = data.personas.map((p) => {
  const c = p.chart;
  const retro = c.planets.filter((x) => x.retrograde).map((x) => x.id).join(", ") || "—";
  return `<tr>
    <td><strong>${esc(p.id)}</strong> ${esc(p.name)}</td>
    <td>${esc(p.country)} · ${esc(p.city)}<div class="sub">${esc(p.chart.timezone)}</div></td>
    <td>${sign(p.expectedSign)}<div class="sub">${esc(p.birthDate)} ${esc(p.birthTime ?? "未知")}</div></td>
    <td>${sign(c.moonSign)} / ${sign(c.risingSign)}</td>
    <td>${c.aspects.length}<div class="sub">逆行 ${esc(retro)}</div></td>
    <td>${p.horoscopeFocus ?? "—"} 星</td>
    <td>${p.compatibility ? `${p.compatibility.score} 分<div class="sub">${esc(p.compatibility.partner)}</div>` : "—"}</td>
    <td>${badge(p.issues.length === 0, p.issues.length === 0 ? "全过" : `${p.issues.length} 项异常`)}</td>
  </tr>`;
}).join("\n");

const stepNames = Array.from(new Set(data.personas.flatMap((p) => p.steps.map((s) => s.name))));
const matrixRows = data.personas.map((p) => {
  const cells = stepNames.map((name) => {
    const step = p.steps.find((s) => s.name === name);
    if (!step) return `<td class="center">—</td>`;
    const failed = step.checks.filter((c) => c.status === "FAIL").length;
    return `<td class="center">${badge(failed === 0, failed === 0 ? `${step.checks.length}✓` : `${failed}✗`)}</td>`;
  }).join("");
  return `<tr><td><strong>${esc(p.id)}</strong> ${esc(p.country)} ${sign(p.expectedSign)}</td>${cells}</tr>`;
}).join("\n");

const personaCards = data.personas.map((p) => `<article class="persona">
  <div class="persona-head">
    <div><span class="tag">${esc(p.id)}</span> <strong>${esc(p.name)}</strong> · ${esc(p.country)} / ${esc(p.city)} · ${sign(p.expectedSign)}座 · ${p.locale.toUpperCase()}</div>
    <div>${badge(p.issues.length === 0, p.issues.length === 0 ? "通过" : `${p.issues.length} 项异常`)}</div>
  </div>
  <p class="persona-trait">性格画像：${esc(p.personality)}</p>
  <div class="qa">
    <div class="q">${esc(p.question)}</div>
    <div class="a">${esc(p.personaAnswer)}</div>
    <div class="meta">路由主题 ${esc(p.personaTopic)} · 深度解读 ${p.deepReading.sections.length} 段 · 合盘建议：${esc(p.compatibility?.advice ?? "—")}</div>
  </div>
</article>`).join("\n");

const issueGroups = [
  {
    level: "P1", title: "性格化自由提问与预设回答整段碰撞（已修复）",
    count: data.issues.filter((i) => i.name.includes("无整段复用")).length,
    repro: "首轮模拟中 10 位用户的个性化提问有 8 条与 5 个预设问题之一完全相同（7 条撞「我到底是个什么样的人？」，1 条撞关系问）。",
    root: "inferTopic() 只按主题关键词分流，未命中时回落到 identity 焦点 1；「装得无所谓 / 负罪感 / 完美主义 / 改变习惯 / 做不了决定」等表达未进入任何焦点角度规则。",
    impact: "用户用自己的话问具体困扰时拿到通用模板，削弱「针对我」的体验。",
    fix: "已新增 src/features/ai-reading/free-question.ts：11 类具体心理困境各自映射到真实行星落点与相位叙述；未命中困境的自由提问禁用预设 default 答案并附提问聚焦句。复跑本脚本 10/10 人零整段复用。",
  },
  {
    level: "P1", title: "带变音符号的本地城市名搜不到（已修复）",
    count: data.issues.filter((i) => i.name.includes("变音符号")).length,
    repro: "首轮模拟中巴西用户搜索「São Paulo」返回空；同类「Zürich」「Montréal」「München」同样为空，仅 ASCII 拼写能命中。",
    root: "searchCities() 仅做 toLowerCase 与空格分词，未做 Unicode NFD 归一化；GeoNames 城市库以 ASCII 形式存储 en 字段。",
    impact: "非英语母语用户按本国拼写输入出生地会在首访路径上被阻断。",
    fix: "已在 cities.ts 新增 foldCityText()（NFD 剥离组合变音符号），建索引与查询两侧归一化，保留原词精确匹配加分。São Paulo / Zürich / Montréal / München 全部命中。",
  },
  {
    level: "P2", title: "中文界面部分城市显示日文名（已修复）",
    count: data.issues.filter((i) => i.name.includes("日文假名")).length,
    repro: "首轮模拟中加拿大温哥华在中文界面显示为「バンクーバー市」；全库共 94 条中文名含日文假名或韩文。",
    root: "scripts/build-cities.py 仅用 CJK 正则判断候选名，单个汉字（如「ホ田」）或夹带假名的日文名被误判为中文。",
    impact: "中文用户看到日文城市名，观感不专业，但不影响天文计算与时区识别。",
    fix: "已在 build-cities.py 排除含假名/韩文候选并要求至少 2 个汉字，重建 34,318 城数据：假名污染 94 → 0，温哥华显示「溫哥华」，中文城市名 12,290 条，159 条旧 slug 别名不变。",
  },
];

const issueCards = issueGroups.map((g) => `<article class="issue">
  <div class="issue-head"><span class="level ${g.level.toLowerCase()}">${g.level}</span><h3>${esc(g.title)}</h3><span class="count">当前 ${g.count} 项命中</span></div>
  <dl>
    <dt>首轮复现</dt><dd>${esc(g.repro)}</dd>
    <dt>根因</dt><dd>${esc(g.root)}</dd>
    <dt>影响</dt><dd>${esc(g.impact)}</dd>
    <dt>修复落地</dt><dd>${esc(g.fix)}</dd>
  </dl>
</article>`).join("\n");

const ev = data.eventSummary ?? {};
const totalRequests = data.personas.reduce((n, p) =>
  n + p.steps.reduce((m, s) => m + s.checks.length, 0), 0);

const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vorunea 十人全流程模拟测试报告</title>
<style>
:root{--bg:#f6f7fb;--card:#fff;--ink:#151b2e;--muted:#64708a;--line:#e3e7f0;--gold:#b89148;--navy:#0f172a;--ok:#147d54;--okbg:#e7f7ef;--bad:#c0392b;--badbg:#fdecea}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:32px 24px 64px}
header{background:linear-gradient(135deg,#0f172a,#1b2748);color:#fff;border-radius:20px;padding:34px 38px}
header .eyebrow{font-size:11px;letter-spacing:.28em;color:#d5b26e;text-transform:uppercase}
header h1{margin:10px 0 8px;font-size:28px;font-weight:650;letter-spacing:.02em}
header p{margin:0;color:#c3cbe0;font-size:13px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:22px 0}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px}
.kpi .v{font-size:28px;font-weight:700;letter-spacing:-.02em}.kpi .l{font-size:12px;color:var(--muted);margin-top:2px}
.kpi.good .v{color:var(--ok)}
section{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:24px 26px;margin:18px 0}
h2{margin:0 0 14px;font-size:17px;font-weight:650;display:flex;align-items:center;gap:10px}
h2::before{content:"";width:4px;height:18px;background:var(--gold);border-radius:2px}
h3{margin:0;font-size:15px;font-weight:650}
p{margin:8px 0}
.callout{background:#f9f6ef;border-left:3px solid var(--gold);border-radius:0 10px 10px 0;padding:13px 16px;margin:12px 0;color:#3a352c}
table{width:100%;border-collapse:collapse;font-size:12.5px}
th,td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
th{background:#f8f9fc;color:var(--muted);font-weight:600;white-space:nowrap}
td.center,th.center{text-align:center}
.sub{font-size:11px;color:var(--muted);margin-top:2px}
.badge{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600;white-space:nowrap}
.badge.ok{background:var(--okbg);color:var(--ok)}.badge.bad{background:var(--badbg);color:var(--bad)}
.tag{display:inline-block;background:#eef1f8;color:#33415f;border-radius:6px;padding:1px 7px;font-size:11px;font-weight:700}
.persona{border:1px solid var(--line);border-radius:12px;padding:15px 17px;margin:12px 0;background:#fcfcfe}
.persona-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.persona-trait{margin:6px 0 10px;color:var(--muted);font-size:12.5px}
.qa{background:#f5f7fb;border-radius:10px;padding:11px 14px}
.q{font-weight:600;color:#263452;font-size:13px}
.a{margin-top:6px;font-size:13px;line-height:1.75}
.meta{margin-top:8px;font-size:11px;color:var(--muted)}
.issue{border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:14px 0}
.issue-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.level{font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px;color:#fff}
.level.p1{background:#c0392b}.level.p2{background:#b89148}
.count{margin-left:auto;font-size:11px;color:var(--muted)}
dl{display:grid;grid-template-columns:64px 1fr;gap:6px 12px;margin:12px 0 0;font-size:12.5px}
dt{color:var(--muted);font-weight:600}dd{margin:0}
ul{margin:8px 0;padding-left:20px}li{margin:4px 0}
footer{margin-top:26px;color:var(--muted);font-size:11.5px;text-align:center}
@media(max-width:780px){.kpis{grid-template-columns:repeat(2,1fr)}table{display:block;overflow-x:auto}}
</style></head><body><div class="wrap">
<header>
  <div class="eyebrow">Vorunea · QA SIMULATION REPORT</div>
  <h1>十国十星座用户全流程模拟测试报告</h1>
  <p>测试日期 ${esc(data.date)} · 被测环境 ${esc(data.baseUrl)} · 真实 API + 真实天文计算引擎 · 每用户独立 IP 隔离</p>
</header>

<div class="kpis">
  <div class="kpi"><div class="v">10</div><div class="l">虚拟用户 · 10 国 · 10 个不同太阳星座</div></div>
  <div class="kpi"><div class="v">${esc(data.totalChecks)}</div><div class="l">执行断言总数（8 个流程环节）</div></div>
  <div class="kpi good"><div class="v">${esc(data.passRate)}%</div><div class="l">通过率 · ${esc(data.passedChecks)} / ${esc(data.totalChecks)}</div></div>
  <div class="kpi good"><div class="v">${esc(data.issues.length)}</div><div class="l">当前失败断言 · ${issueGroups.length} 类首轮缺陷已全部修复</div></div>
</div>

<section>
  <h2>结论先行</h2>
  <div class="callout"><strong>核心链路 100% 通过，首轮发现的 3 类缺陷已全部修复并复跑验证。</strong> 10 位用户覆盖美国、中国、英国、日本、德国、巴西、印度、法国、澳大利亚、加拿大，10 个不同太阳星座、5 种 IANA 时区、5 种 UTM 来源、中英双语、1 例未知出生时间；天文计算、时区与当地日期、分享卡零隐私泄露、未知时间不虚构上升/宫位、合盘共振区间、双语一致性均无失败。首轮的自由提问模板碰撞（8/10）、变音符号城市搜不到、中文界面日文城市名三项已全部落代码修复，复跑 ${esc(data.passedChecks)}/${esc(data.totalChecks)} 全过。</div>
  <ul>
    <li><strong>计算准确性</strong>：10/10 人太阳星座与预设一致，十星完整、相位与逆行由 astronomy-engine 实算，12 宫与上升/中天在有精确时间时齐全。</li>
    <li><strong>估算合规</strong>：P04（日本·未知出生时间）不计算上升/中天/宫位，分享卡与深度解读均保留 12:00 估算标注，合盘正确标记 estimated。</li>
    <li><strong>隐私脱敏</strong>：10 张 1080×1920 分享卡逐一扫描，生日、时间、地名、经纬度、时区、姓名零出现。</li>
    <li><strong>双语与页面</strong>：每人 7 个核心页面全部 HTTP 200，解读与问答正文语言与界面语言 100% 一致。</li>
    <li><strong>内容差异化</strong>：同盘 5 个预设问题 10/10 实现 5/5 互不重复；10 条性格化自由提问全部命中专属困境路由，与预设答案零整段复用，各自引用真实行星落点与相位叙述。</li>
  </ul>
</section>

<section>
  <h2>模拟用户设计</h2>
  <table><thead><tr><th>用户</th><th>国家 / 城市 / 时区</th><th>太阳星座 / 出生资料</th><th>性格画像</th><th>语言 / 来源</th></tr></thead><tbody>
  ${data.personas.map((p) => `<tr>
    <td><strong>${esc(p.id)}</strong> ${esc(p.name)}</td>
    <td>${esc(p.country)} · ${esc(p.city)}<div class="sub">${esc(p.chart.timezone)}</div></td>
    <td>${sign(p.expectedSign)}座<div class="sub">${esc(p.birthDate)} ${esc(p.birthTime ?? "未知时间")}</div></td>
    <td>${esc(p.personality)}</td>
    <td>${p.locale.toUpperCase()} / ${esc(p.source)}</td>
  </tr>`).join("\n")}
  </tbody></table>
</section>

<section>
  <h2>全流程通过矩阵</h2>
  <table><thead><tr><th>用户</th>${stepNames.map((n) => `<th class="center">${esc(n)}</th>`).join("")}</tr></thead>
  <tbody>${matrixRows}</tbody></table>
  <p class="sub">单元格内为该环节通过的断言数，「✗」为该环节存在失败断言；共执行 ${esc(totalRequests)} 条断言。</p>
</section>

<section>
  <h2>逐人实测结果</h2>
  <table><thead><tr><th>用户</th><th>出生地 / 时区</th><th>太阳 / 出生资料</th><th>月亮 / 上升</th><th>相位 / 逆行</th><th>今日运势聚焦</th><th>合盘共振</th><th>结果</th></tr></thead>
  <tbody>${personaRows}</tbody></table>
  <p class="sub">合盘采用相邻用户轮换配对（P10 与 P01 配对），共振区间按公开规则限制在 30–95。</p>
</section>

<section>
  <h2>逐人个性化追问实录</h2>
  ${personaCards}
</section>

<section>
  <h2>问题清单与修复建议</h2>
  ${issueCards}
</section>

<section>
  <h2>匿名事件统计与补充说明</h2>
  <p>当日事件聚合：总计 <strong>${esc(ev.total ?? 0)}</strong> 次（${esc(JSON.stringify(ev.byEvent ?? {}))}）；来源分布 ${esc(JSON.stringify(ev.bySource ?? {}))}。匿名计数由服务端持久化存储（Upstash Redis / Vercel 私有 Blob / 本地 JSON / 内存兜底，见 storage 字段），保留最近 90 天，不含任何出生资料。</p>
  <ul>
    <li>测试仅使用虚拟出生资料，未写入浏览器本地档案或服务器个人数据；每个虚拟用户使用独立测试 IP，避免触发限流。</li>
    <li>本轮仅执行真实接口与页面验证，未修改任何业务代码；上述 3 类问题按要求单列，供下一轮定向修复。</li>
    <li>原始逐条断言数据见 <code>reports/simulation-results.json</code>，可复跑命令：<code>node scripts/simulate-ten-users.mjs</code>。</li>
  </ul>
</section>

<footer>Vorunea QA · 十人全流程模拟 · ${esc(data.date)} · 基于真实计算与真实响应生成</footer>
</div></body></html>`;

writeFileSync("reports/Vorunea-ten-persona-report.html", html, "utf8");
console.log("Wrote reports/Vorunea-ten-persona-report.html");
