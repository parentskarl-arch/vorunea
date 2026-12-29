/**
 * Renders reports/social-creators-results.json into a self-contained HTML report.
 * Run: node scripts/render-social-report.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync("reports/social-creators-results.json", "utf8"));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SIGN_ZH = {
  aries: "白羊", taurus: "金牛", gemini: "双子", cancer: "巨蟹", leo: "狮子",
  virgo: "处女", libra: "天秤", scorpio: "天蝎", sagittarius: "射手",
  capricorn: "摩羯", aquarius: "水瓶", pisces: "双鱼",
};
const decisionBadge = (d) => {
  const cls = d === "愿意分享" ? "yes" : d.startsWith("条件分享") ? "cond" : "no";
  return `<span class="badge ${cls}">${esc(d)}</span>`;
};

const rows = data.results.map((r) => {
  const s = r.signals;
  return `<tr>
    <td><strong>${esc(r.id)}</strong> ${esc(r.name)}<div class="sub">${esc(r.platform)} · ${esc(r.followers)}</div></td>
    <td>${esc(r.country)} · ${esc(r.city)}<div class="sub">${sign(r.expectedSign)}座 · ${r.locale.toUpperCase()}</div></td>
    <td>${esc(r.motive)}</td>
    <td class="num">${s.retrogradeCount} / ${s.aspectCount} / ${s.houses}</td>
    <td class="num">${s.dailyFocus} / ${s.synastryScore}</td>
    <td class="num">${r.scores.local} → ${r.scores.deployed}<div class="sub">门槛 ${r.scores.threshold}</div></td>
    <td>${decisionBadge(r.decision)}</td>
  </tr>`;
}).join("\n");

const cards = data.results.map((r) => {
  const s = r.signals;
  const dims = r.dimensions.local;
  const bars = Object.entries(dims).map(([k, v]) => `<div class="barrow"><span>${k}</span><div class="bar"><i style="width:${Math.round(v)}%"></i></div><em>${Math.round(v)}</em></div>`).join("");
  const reasons = [];
  if (s.redLineViolated) reasons.push("触发个人红线（不满足其硬性分享前提）");
  if (!s.motiveLocal && s.motiveDeployed) reasons.push("本地预览缺域名水印，正式域名部署后满足动机");
  if (!s.motiveLocal && !s.motiveDeployed) reasons.push("实测内容未达到其选题门槛（相位/逆行/厚度不足）");
  if (s.estimated) reasons.push("未知出生时间，分享卡带 12:00 估算标注");
  if (s.privacyClean) reasons.push("分享卡零出生资料泄露");
  if (s.domainWatermark) reasons.push("正式域名水印可用（astra.example.com）");
  return `<article class="card">
    <div class="card-head"><div><span class="tag">${esc(r.id)}</span> <strong>${esc(r.name)}</strong> · ${esc(r.country)} ${esc(r.city)} · ${sign(r.expectedSign)}座 · ${esc(r.platform)}</div>${decisionBadge(r.decision)}</div>
    <p class="trait">${esc(r.persona)}</p>
    <div class="grid">
      <div class="bars"><div class="mini">本地预览维度分（加权总分 ${r.scores.local} / 部署后 ${r.scores.deployed} / 门槛 ${r.scores.threshold}）</div>${bars}</div>
      <div class="facts">
        <div class="mini">实测信号</div>
        <ul>
          <li>逆行 ${s.retrogradeCount} · 相位 ${s.aspectCount} · 宫位 ${s.houses}</li>
          <li>解读正文 ${s.readingChars} 字符 · 问答 ${s.answersUnique}/5 差异</li>
          <li>今日运势聚焦 ${s.dailyFocus} 星 · 轮换合盘 ${s.synastryScore} 分（${esc(s.partner)}）</li>
          <li>隐私脱敏 ${s.privacyClean ? "通过" : "失败"} · 估算标注 ${s.estimateMarked ? "有" : "无"}</li>
          <li>动机命中：本地 ${s.motiveLocal ? "是" : "否"} / 部署 ${s.motiveDeployed ? "是" : "否"}</li>
        </ul>
      </div>
    </div>
    <p class="why"><strong>判定依据：</strong>${esc(reasons.join("；"))}</p>
  </article>`;
}).join("\n");

function sign(id) { return SIGN_ZH[id] ?? id ?? "—"; }
const yes = data.counts["愿意分享"] ?? 0;
const cond = data.counts["条件分享（部署正式域名后）"] ?? 0;
const no = data.counts["不愿意分享"] ?? 0;
const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vorunea 十位星座社交达人分享意愿模拟报告</title>
<style>
:root{--bg:#f6f7fb;--card:#fff;--ink:#151b2e;--muted:#64708a;--line:#e3e7f0;--gold:#b89148;--yes:#147d54;--yesbg:#e7f7ef;--cond:#a76a11;--condbg:#fdf3e2;--no:#c0392b;--nobg:#fdecea}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:32px 24px 64px}
header{background:linear-gradient(135deg,#0f172a,#1b2748);color:#fff;border-radius:20px;padding:34px 38px}
header .eyebrow{font-size:11px;letter-spacing:.28em;color:#d5b26e}
header h1{margin:10px 0 8px;font-size:27px;font-weight:650}
header p{margin:0;color:#c3cbe0;font-size:13px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:22px 0}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px}
.kpi .v{font-size:28px;font-weight:700}.kpi .l{font-size:12px;color:var(--muted);margin-top:2px}
.kpi.yes .v{color:var(--yes)}.kpi.cond .v{color:var(--cond)}.kpi.no .v{color:var(--no)}
section{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:24px 26px;margin:18px 0}
h2{margin:0 0 14px;font-size:17px;font-weight:650;display:flex;align-items:center;gap:10px}
h2::before{content:"";width:4px;height:18px;background:var(--gold);border-radius:2px}
.callout{background:#f9f6ef;border-left:3px solid var(--gold);border-radius:0 10px 10px 0;padding:13px 16px;margin:12px 0;color:#3a352c}
table{width:100%;border-collapse:collapse;font-size:12.5px}
th,td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
th{background:#f8f9fc;color:var(--muted);font-weight:600;white-space:nowrap}
td.num{text-align:center;white-space:nowrap}
.sub{font-size:11px;color:var(--muted);margin-top:2px}
.badge{display:inline-block;padding:3px 9px;border-radius:99px;font-size:11px;font-weight:600;white-space:nowrap}
.badge.yes{background:var(--yesbg);color:var(--yes)}.badge.cond{background:var(--condbg);color:var(--cond)}.badge.no{background:var(--nobg);color:var(--no)}
.tag{display:inline-block;background:#eef1f8;color:#33415f;border-radius:6px;padding:1px 7px;font-size:11px;font-weight:700}
.card{border:1px solid var(--line);border-radius:12px;padding:15px 17px;margin:12px 0;background:#fcfcfe}
.card-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.trait{margin:6px 0 12px;color:var(--muted);font-size:12.5px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.mini{font-size:11px;color:var(--muted);font-weight:600;margin-bottom:6px}
.barrow{display:grid;grid-template-columns:72px 1fr 28px;align-items:center;gap:8px;font-size:11.5px;margin:3px 0}
.bar{height:7px;background:#e9edf5;border-radius:99px;overflow:hidden}.bar i{display:block;height:100%;background:var(--gold);border-radius:99px}
.barrow em{font-style:normal;color:var(--muted);text-align:right}
.facts ul{margin:0;padding-left:16px;font-size:12px}.facts li{margin:2px 0}
.why{margin:10px 0 0;font-size:12px;background:#f5f7fb;border-radius:8px;padding:8px 11px}
ul{margin:8px 0;padding-left:20px}li{margin:4px 0}
code{background:#eef1f8;border-radius:4px;padding:1px 5px;font-size:11.5px}
footer{margin-top:26px;color:var(--muted);font-size:11.5px;text-align:center}
@media(max-width:780px){.kpis{grid-template-columns:repeat(2,1fr)}.grid{grid-template-columns:1fr}table{display:block;overflow-x:auto}}
</style></head><body><div class="wrap">
<header>
  <div class="eyebrow">Vorunea · CREATOR SHARE SIMULATION</div>
  <h1>十位星座社交达人分享意愿模拟报告</h1>
  <p>测试日期 ${esc(data.date)} · 被测环境 ${esc(data.baseUrl)} · 真实 API + 真实分享卡 SVG 渲染 + 透明加权判定模型</p>
</header>

<div class="kpis">
  <div class="kpi yes"><div class="v">${yes} / 10</div><div class="l">当前本地预览下愿意分享</div></div>
  <div class="kpi cond"><div class="v">${cond} / 10</div><div class="l">条件分享（部署正式域名后）</div></div>
  <div class="kpi no"><div class="v">${no} / 10</div><div class="l">不愿意分享</div></div>
  <div class="kpi"><div class="v">${yes + cond} / 10</div><div class="l">正式域名部署后合计愿意分享</div></div>
</div>

<section>
  <h2>结论先行</h2>
  <div class="callout"><strong>10 人中有 ${yes} 人现在就愿意分享，${cond} 人卡在「本地预览不显示域名水印」，正式部署后合计 ${yes + cond} 人愿意分享，${no} 人不愿意。</strong> 隐私脱敏 10/10 通过，不是分享阻碍；真正影响达人转发的是「域名水印是否可引流」与「单盘内容厚度是否够当选题」。</div>
  <ul>
    <li><strong>隐私不是阻力</strong>：10 张本地卡与 10 张正式域名卡共 20 次渲染，生日、时间、地名、经纬度、时区、姓名全部零出现；连最严格的隐私派 C06 也给出「愿意分享」。</li>
    <li><strong>域名水印是最大增量</strong>：当前 <code>siteOrigin = window.location.origin</code>，本地 <code>127.0.0.1</code> 不印水印；部署正式域名后显示 <code>astra.example.com</code>，两位引流型达人 C02、C08 从不发转为愿意发，愿意分享人数由 ${yes} 升至 ${yes + cond}。</li>
    <li><strong>估算标注是双刃剑</strong>：C07（未知出生时间平权号）正因带 12:00 估算标注而愿意分享，C01/C06/C09/C10 则把估算视为硬红线；当前 10 位达人仅 1 位未知时间，两条路线不冲突。</li>
    <li><strong>唯一拒绝者 C09</strong>：「星盘图解课」要求 12 宫 + ≥14 相位 + 足够解读厚度，其实测盘只有 12 个相位、0 逆行、解读 939 字符，未达其专业选题门槛，本地 69 分 / 部署 72 分，均低于门槛 75。</li>
  </ul>
</section>

<section>
  <h2>判定模型（可复核）</h2>
  <p>每位达人都有明确的<strong>分享动机</strong>、<strong>个人红线</strong>（任一触发直接判「不愿意分享」）、<strong>5 维权重</strong>与<strong>通过门槛</strong>。5 个维度全部由真实执行结果计算，不靠主观打分：</p>
  <ul>
    <li><code>visual</code> 可晒度：三件套齐全 100，未知时间 −30，缺上升 −20。</li>
    <li><code>privacy</code> 隐私安全：分享卡零出生资料泄露 100，否则 0。</li>
    <li><code>depth</code> 内容厚度：解读正文字数（按中/英各自基线归一化）+ 相位数量 + 逆行行星数量。</li>
    <li><code>relevance</code> 动机命中：该达人关注的实测条件满足 100，否则 40（如合盘 ≥60、聚焦 ≥3、逆行 ≥1、域名水印存在）。</li>
    <li><code>brand</code> 引流可识别：正式域名水印存在 100，本地预览无水印 30。</li>
  </ul>
  <p>先评当前本地预览（<code>${esc(data.baseUrl)}</code>），再评正式域名（<code>${esc(data.prodOrigin)}</code>）：本地分 ≥ 门槛 → <strong>愿意分享</strong>；否则部署分 ≥ 门槛 → <strong>条件分享（部署正式域名后）</strong>；两者皆不达标或触发红线 → <strong>不愿意分享</strong>。这是基于实测信号的行为模拟，不等同于真人问卷。</p>
</section>

<section>
  <h2>十位达人总览</h2>
  <table><thead><tr><th>达人 / 平台</th><th>地区 / 星座</th><th>分享动机</th><th>逆行 / 相位 / 宫位</th><th>运势聚焦 / 合盘</th><th>本地分 → 部署分</th><th>判定</th></tr></thead>
  <tbody>${rows}</tbody></table>
  <p class="sub">共执行 ${esc(data.totalChecks)} 条流程与分享卡断言，通过 ${esc(data.passedChecks)} 条；合盘按相邻达人轮换配对（C10 与 C01 配对）。</p>
</section>

<section>
  <h2>逐人评分与判定依据</h2>
  ${cards}
</section>

<section>
  <h2>推荐动作</h2>
  <ul>
    <li><strong>部署正式域名是分享转化的直接开关</strong>：两位引流型达人由此从不发转为愿意发，合计愿意分享 ${yes + cond}/10；上线时务必设置 <code>NEXT_PUBLIC_SITE_URL</code> 为正式域名。</li>
    <li><strong>给内容偏薄的盘提供「加料」入口</strong>：C09 这类专业教学号因相位少、无逆行而不发，可在解读页增加「换一个案例 / 查看更多相位」或展示外行星相位，提高单个星盘的可选题率。</li>
    <li><strong>分享卡保留估算标注</strong>：C07 证明标注不会劝退未知时间人群，反而是其分享理由；不要为追求美观隐藏估算提示。</li>
  </ul>
  <p class="sub">原始数据：<code>reports/social-creators-results.json</code>；复跑：<code>node scripts/simulate-social-creators.mjs &amp;&amp; node scripts/render-social-report.mjs</code>。</p>
</section>

<footer>Vorunea QA · 十位社交达人分享意愿模拟 · ${esc(data.date)} · 基于真实计算与真实响应生成</footer>
</div></body></html>`;

writeFileSync("reports/Vorunea-social-creators-report.html", html, "utf8");
console.log("Wrote reports/Vorunea-social-creators-report.html");
