#!/usr/bin/env node
/**
 * Feature metrics report from the anonymous event snapshot.
 *
 * Usage:
 *   node --import ./scripts/ts-alias-register.mjs scripts/metrics-report.mjs [baseUrl] [days]
 *   ASTRA_BASE_URL=https://vorunea.com node --import ./scripts/ts-alias-register.mjs scripts/metrics-report.mjs
 *
 * GET /api/events is read-only and anonymous, so this is safe to run against
 * production. Writes reports/metrics-<to>.md and prints the same numbers.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildFeatureMetrics, formatRate } from "../src/features/metrics/funnels.ts";
import { buildTrafficMetrics, CONVERSION_LABEL } from "../src/features/metrics/traffic.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const BASE = (process.argv[2] ?? process.env.ASTRA_BASE_URL ?? "https://vorunea.com").replace(/\/$/, "");
const DAYS = Number(process.argv[3] ?? 30);

const res = await fetch(`${BASE}/api/events?days=${Number.isFinite(DAYS) ? DAYS : 30}`);
if (!res.ok) {
  console.error(`GET ${BASE}/api/events failed: ${res.status}`);
  process.exit(1);
}
const snapshot = await res.json();
if (!snapshot.byEventDetail) {
  console.error("Snapshot has no byEventDetail — deploy the version that records the detail dimension first.");
  process.exit(1);
}

const result = buildFeatureMetrics(snapshot);
const traffic = buildTrafficMetrics(snapshot);
const lines = [];
const push = (line = "") => lines.push(line);

push(`# Vorunea 功能指标报告 · ${result.from} → ${result.to}`);
push("");
push(`> 数据源：\`${BASE}/api/events?days=${DAYS}\`（匿名聚合计数，保留 90 天，不含 Cookie、IP、出生资料）。`);
push(`> 样本量：${result.total} 次事件。**这些都是事件次数，不是去重人数** —— 没有标识符就无法算严格 UV；回访按本机每天去重一次。`);
push(`> 生成时间：${new Date().toISOString()}`);
push("");
push("## 一、流量来源：访客是从哪里进入的");
push("");
push("> 入口判定顺序：`utm_source` / `utm_medium` / `utm_campaign` / `utm_content` → 外站 Referrer 域名 → 直接访问。");
push("> `session_entry` = 每个标签页会话的落地页（每次进入记 1 次）；同一标签页内后续页面的完成事件沿用入口来源。");
push("");
if (!traffic.hasEntryData) {
  push("**还没有 `session_entry` 数据**（本版本部署后开始累计）。历史期间只有全部事件的旧来源计数：");
  push("");
  push("| 来源（旧口径：全部事件） | 次数 |");
  push("|---|---|");
  for (const [src, n] of Object.entries(traffic.legacyBySource).sort((a, b) => b[1] - a[1])) {
    push(`| ${src} | ${n} |`);
  }
} else {
  push(`入口会话合计：**${traffic.entries}** 次（其中未带任何 UTM / 外链来源的「直接访问」占 ${formatRate(traffic.untaggedShare)}）。`);
  push("");
  const qaRow = traffic.sources.find((row) => row.source === "qa");
  if (qaRow) {
    push(`> 标记为「内部验证 / 自动化」（\`utm_source=qa\`）的进入 ${qaRow.entries} 次、关键完成事件 ${qaRow.conversions} 次。这一行是我们自己的检查流量，不要计入渠道判断；下面的漏斗是**全部事件**口径，复盘时请先用下面的数字减去这一行。`);
    push("");
  }
  push("| 来源 | 进入次数 | 占比 | 页面浏览 | 关键完成事件 |");
  push("|---|---|---|---|---|");
  for (const row of traffic.sources) {
    push(`| ${row.label.zh} / ${row.label.en} | ${row.entries} | ${formatRate(row.share)} | ${row.pageViews} | ${row.conversions} |`);
  }
  push("");
  push(`> 「关键完成事件」= ${CONVERSION_LABEL.zh}，按入口来源归因（同一标签页内）。`);
  push("> 注意：`session_entry` 上线前产生的历史事件没有入口记录（全部记作 direct），它们仍会算进 direct 的完成列；上线后的数据两者才可直接对比。");
  push("");
  push("### 带货内容排行（utm_campaign + utm_content）");
  push("");
  if (traffic.campaigns.length === 0) {
    push("还没有带 `utm_campaign` 的访问。每条外链都应按 `utm_source` + `utm_medium` + `utm_campaign`（+ 可选 `utm_content`）打标签，否则只会落进「直接访问」。");
  } else {
    push("| 活动标签 | 进入次数 | 页面浏览 | 关键完成事件 |");
    push("|---|---|---|---|");
    for (const row of traffic.campaigns.slice(0, 20)) {
      push(`| ${row.campaign} | ${row.entries} | ${row.pageViews} | ${row.conversions} |`);
    }
  }
  push("");
  push("> 读法：某一来源进入次数高但关键完成事件低 → 落地页与内容承诺不匹配，先改落地页；进入次数高且完成高 → 这条内容值得追投/复用。");
  push("> 限制：`session_entry` 是「标签页会话次数」，不是去重人数；没有标识符就不做跨设备 UV。");
}
push("");
push("## 二、先看排行：哪个功能真正被完成");
push("");
push("| 排名 | 功能 | 访问 | 完成 | 分享 | 回访 |");
push("|---|---|---|---|---|---|");
result.ranking.forEach((r, i) => {
  push(`| ${i + 1} | ${r.label.zh} / ${r.label.en} | ${r.visits} | ${r.completions} | ${r.shares} | ${r.returns} |`);
});
push("");
push("> 读法：访问高但完成低 = 门槛/文案问题；完成高但分享低 = 缺少分享动机或分享图不好用；完成高且有回访 = 值得继续加厚。");
push("");
push("## 三、五组功能漏斗");
for (const feature of result.features) {
  push("");
  push(`### ${feature.label.zh} / ${feature.label.en}`);
  push("");
  push("| 指标 | 数值 | 分母 | 比率 | 口径 |");
  push("|---|---|---|---|---|");
  for (const row of feature.rows) {
    const base = row.base === null ? "—" : String(row.base);
    push(`| ${row.label.zh} | ${row.value} | ${base} | ${formatRate(row.rate)} | ${row.rule.zh} |`);
  }
}
push("");
push("## 四、十二星座选择分布（horoscope_sign_selected）");
push("");
push("| 星座 | 选择次数 | 占比 |");
push("|---|---|---|");
for (const s of result.signDistribution) {
  push(`| ${s.sign} | ${s.count} | ${formatRate(s.share)} |`);
}
push("");
push("## 五、主线跳转点击（next_step_click）");
push("");
if (result.nextStepClicks.length === 0) {
  push("还没有记录（新版本上线后开始累计）。");
} else {
  push("| 目标 | 点击 |");
  push("|---|---|");
  for (const c of result.nextStepClicks) push(`| ${c.target} | ${c.count} |`);
}
push("");
push("## 六、怎么读这张表（判断线，不是 KPI 空话）");
push("");
push("- **样本 < 100 次访问时只看方向**：比率波动大（10 次里差 1 次就是 10 个百分点），不要据此砍功能。");
push("- **首签率** < 40%：星签页到抽签之间的文案/按钮有问题；> 70% 说明抽签本身有吸引力。");
push("- **二次抽签率** < 10%：星尘的「再抽一张」没有给出足够理由；> 25% 说明库容和回响设计起作用。");
push("- **次日回访率** 是唯一能判断「明天会不会回来」的指标，需要至少连续 2 天的数据才有意义。");
push("- **出生星盘 / 合盘 的开始填写率** < 25%：表单太长或字段顺序不对（先问出生日期，位置放后面）。");
push("- **成功计算率** < 80%：校验、城市搜索或时区提示有摩擦，优先修。");
push("- **星盘→AI 占星师比例** < 15%：星盘结果页的下一步不够显眼；> 30% 说明衔接成立。");
push("- **AI 后续提问率** < 20%：首次解读太长或没有给出可点的追问入口。");
push("- **流量来源**：未标记「直接访问」长期 > 60% → 说明外链没打 UTM 或 Referrer 被 App 抹掉，先补齐链接模板；某一来源占比 > 70% → 渠道过于单一，考虑第二入口。");
push("- **口径变更（2026-12-31 起）**：`daily_card_complete` 只记当天第一张，加抽单独记 `daily_card_redraw`；`birth_chart_view` / `compatibility_view` / `astrologer_view` 与回访事件从同日起才开始累计。因此 12-31 之前的历史数据里首签率可能 > 100%、星盘「访问」为 0 而「完成」不为 0，属历史口径差异，不代表异常。");
push("");

const md = lines.join("\n");
console.log(md);

const outDir = path.join(ROOT, "reports");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `metrics-${result.to}.md`);
fs.writeFileSync(outFile, md, "utf8");
fs.writeFileSync(
  path.join(outDir, `metrics-${result.to}.json`),
  JSON.stringify(result, null, 2),
  "utf8"
);
console.log(`\nwrote reports/metrics-${result.to}.md`);
