#!/usr/bin/env node
/**
 * Export the six deterministic Daily Draw cards for a date, in Chinese and
 * English, together with the calculated sky they are anchored to.
 *
 * Usage: node --import ./scripts/ts-alias-register.mjs scripts/export-daily-draw.mjs [YYYY-MM-DD] [outdir]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDailyDraw, buildSkySummary } from "@/features/daily-draw/fortune";
import { computeDailySky } from "@/features/horoscope/calculator";
import { SIGN_NAMES } from "@/features/birth-chart/share-card";
import { ASPECT_GLYPHS } from "@/features/birth-chart/calculator";
import { PHASE_NAMES } from "@/features/daily-draw/copy";

const date = process.argv[2] ?? "2026-12-31";
const outDir = process.argv[3] ?? "reports";
mkdirSync(outDir, { recursive: true });

const sky = computeDailySky(date);
const summaryZh = buildSkySummary(sky, "zh");
const summaryEn = buildSkySummary(sky, "en");
const shareUrl = "https://vorunea.com/zh/daily-draw";
const shareUrlEn = "https://vorunea.com/en/daily-draw";

function shareText(card, locale) {
  return locale === "zh"
    ? `【Vorunea 今日星签 · ${card.date}】\n${card.glyph} ${card.title}\n${card.line}\n今日小动作：${card.action}\n今日星象关联：${card.skyFact}\n来抽你的：${shareUrl}`
    : `Vorunea Daily Draw · ${card.date}\n${card.glyph} ${card.title}\n${card.line}\nToday's small step: ${card.action}\nToday's sky connection: ${card.skyFact}\nDraw yours: ${shareUrlEn}`;
}

const cards = Array.from({ length: 6 }, (_, i) => {
  const drawIndex = i + 1;
  const zh = buildDailyDraw(date, drawIndex, "zh", sky);
  const en = buildDailyDraw(date, drawIndex, "en", sky);
  return {
    drawIndex,
    isFree: drawIndex === 1,
    cardId: zh.cardId,
    tier: zh.tier,
    glyph: zh.glyph,
    anchor: zh.anchor,
    zh: { ...zh, shareText: shareText(zh, "zh") },
    en: { ...en, shareText: shareText(en, "en") },
  };
});

const payload = {
  date,
  generatedAt: new Date().toISOString(),
  sky: {
    referenceUtcIso: sky.referenceUtcIso,
    summary: { zh: summaryZh, en: summaryEn },
    planets: sky.planets.map((p) => ({
      id: p.id,
      glyph: p.glyph,
      sign: p.sign,
      signZh: SIGN_NAMES.zh[p.sign],
      signEn: SIGN_NAMES.en[p.sign],
      degree: p.degree,
      minute: p.minute,
      retrograde: p.retrograde,
    })),
    aspects: sky.aspects.map((a) => ({
      a: a.a,
      b: a.b,
      type: a.type,
      glyph: ASPECT_GLYPHS[a.type],
      orb: a.orb,
      angle: a.angle,
      estimated: a.estimated,
    })),
  },
  cards,
};

const jsonPath = join(outDir, `daily-draw-${date}-bilingual.json`);
writeFileSync(jsonPath, JSON.stringify(payload, null, 2) + "\n");

const lines = [];
lines.push(`# Daily Draw · ${date} · 中英对照导出`);
lines.push("");
lines.push(`- 基准时刻：${sky.referenceUtcIso ?? "—"}（所有位置与相位均以该时刻实算）`);
lines.push(`- 天象摘要：太阳 ${summaryZh.sunSignLabel} · 月亮 ${summaryZh.moonSignLabel} · ${summaryZh.moonPhaseLabel} ${summaryZh.illumination}% / Sun in ${summaryEn.sunSignLabel} · Moon in ${summaryEn.moonSignLabel} · ${summaryEn.moonPhaseLabel} ${summaryEn.illumination}%`);
lines.push(`- 抽签算法：日期序号取模 → 当日起点（36 张卡库，36 天一轮不重复）；固定步长 +5；同日 1–6 张不重复；语言不改变序列`);
lines.push(`- 说明：每张卡的 anchor 是编辑绑定的天体，skyFact 是当日该天体的真实位置；它是今日星象关联（灵感背景），并非由星象推导主题，也不是对个人事件的预测`);
lines.push("");
lines.push("## 天象层（12:00 UTC 实算）");
lines.push("");
lines.push("| 星体 | 位置（中） | 位置（英） | 逆行 |");
lines.push("|---|---|---|---|");
for (const p of payload.sky.planets) {
  lines.push(`| ${p.id} ${p.glyph} | ${p.signZh} ${p.degree}°${String(p.minute).padStart(2, "0")}′ | ${p.signEn} ${p.degree}°${String(p.minute).padStart(2, "0")}′ | ${p.retrograde ? "是 / yes" : "否 / no"} |`);
}
lines.push("");
lines.push("| 相位 | 容许度 | 备注 |");
lines.push("|---|---|---|");
for (const a of payload.sky.aspects) {
  lines.push(`| ${a.a} ${a.glyph} ${a.b} (${a.type}) | ${a.orb.toFixed(2)}° | ${a.estimated ? "估算 / estimated" : "实算 / computed"} |`);
}
lines.push("");
lines.push("## 六张星签 · 中英对照");
cards.forEach((c) => {
  lines.push("");
  lines.push(`### 第 ${c.drawIndex} / 6 张 · id: ${c.cardId} · ${c.tier} · anchor: ${c.anchor} · ${c.isFree ? "免费 / Free" : "10 ✦"}`);
  lines.push("");
  lines.push(`**中文**`);
  lines.push("");
  lines.push(`- 等级 / 标题：${c.zh.tierLabel} · ${c.glyph} ${c.zh.title}`);
  lines.push(`- 今日星象关联：${c.zh.anchorLabel} · ${c.zh.skyFact}`);
  lines.push(`- 正文：${c.zh.line}`);
  lines.push(`- 今日小动作：${c.zh.action}`);
  lines.push(`- 分享文案（自动生成）：`);
  lines.push("```");
  lines.push(c.zh.shareText);
  lines.push("```");
  lines.push("");
  lines.push(`**English**`);
  lines.push("");
  lines.push(`- Tier / Title：${c.en.tierLabel} · ${c.glyph} ${c.en.title}`);
  lines.push(`- Today's Sky Connection：${c.en.anchorLabel} · ${c.en.skyFact}`);
  lines.push(`- Body：${c.en.line}`);
  lines.push(`- One small thing：${c.en.action}`);
  lines.push(`- Share text (auto-generated):`);
  lines.push("```");
  lines.push(c.en.shareText);
  lines.push("```");
});
lines.push("");
const mdPath = join(outDir, `daily-draw-${date}-bilingual.md`);
writeFileSync(mdPath, lines.join("\n") + "\n");
console.log("wrote", mdPath);
console.log("wrote", jsonPath);
