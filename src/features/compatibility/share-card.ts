import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from "../birth-chart/share-card";
import type { CompatibilityMetrics } from "./calculator";
import type { CompatibilityReading } from "./interpretation";
import type { Locale } from "../../types";

/**
 * Privacy-safe 1080x1920 (9:16) social share card for a compatibility reading.
 * Never includes birth dates, times, places, coordinates, timezones or names.
 */

const FONT = "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei',system-ui,-apple-system,sans-serif";

const COPY = {
  zh: {
    eyebrow: "Vorunea · LOVE COMPATIBILITY",
    title: "双人星盘共振",
    score: "共振指数",
    dimension: "关系维度",
    aspects: "主要交叉相位",
    estimated: "≈ 含当地中午 12:00 估算",
    footer: "真实星历计算 · 规则指标，不预测关系结果",
  },
  en: {
    eyebrow: "Vorunea · LOVE COMPATIBILITY",
    title: "Cosmic Resonance",
    score: "Resonance index",
    dimension: "Relationship dimensions",
    aspects: "Cross-aspects",
    estimated: "≈ includes local noon (12:00) estimates",
    footer: "Calculated ephemeris · rule index, not a relationship forecast",
  },
} as const;

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const out: string[] = [];
  let current = "";
  for (const ch of text) {
    current += ch;
    if (current.length >= maxChars) {
      out.push(current);
      current = "";
      if (out.length >= maxLines) break;
    }
  }
  if (current && out.length < maxLines) out.push(current);
  return out;
}

export function buildCompatibilityShareCardSvg({
  metrics,
  reading,
  locale,
}: {
  metrics: CompatibilityMetrics;
  reading: CompatibilityReading;
  locale: Locale;
}): string {
  const c = COPY[locale];
  const dims = metrics.dimensions;
  const topAspects = reading.topAspects.slice(0, 3);
  const summaryLines = wrapLines(reading.advice, locale === "zh" ? 34 : 58, 3);

  const dimensionRows = dims.map((dim, i) => {
    const y = 950 + i * 100;
    const label = escapeXml(reading.dimensionLabels[dim.id]);
    const width = Math.round((dim.score / 100) * 720);
    return `
      <text x="110" y="${y}" fill="#C9B68C" font-family="${FONT}" font-size="26">${label}</text>
      <text x="970" y="${y}" text-anchor="end" fill="#F3D08A" font-family="${FONT}" font-size="26">${dim.score}</text>
      <rect x="110" y="${y + 20}" width="860" height="10" rx="5" fill="#1C2543" />
      <rect x="110" y="${y + 20}" width="${width}" height="10" rx="5" fill="#D8B26A" />`;
  }).join("");

  const aspectRows = topAspects.map((a, i) => {
    const y = 1630 + i * 55;
    return `
      <text x="110" y="${y}" fill="#E8DFC8" font-family="${FONT}" font-size="26">${escapeXml(a.label)} · ${escapeXml(a.name)}</text>
      <text x="970" y="${y}" text-anchor="end" fill="#A99A79" font-family="${FONT}" font-size="24">${escapeXml(a.orb)}</text>`;
  }).join("");

  const adviceLines = summaryLines.map((line, i) =>
    `<text x="110" y="${1400 + i * 40}" fill="#B9B1A0" font-family="${FONT}" font-size="24">${escapeXml(line)}</text>`
  ).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" viewBox="0 0 ${SHARE_CARD_WIDTH} ${SHARE_CARD_HEIGHT}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="28%" r="78%">
      <stop offset="0%" stop-color="#182348" />
      <stop offset="55%" stop-color="#0C1227" />
      <stop offset="100%" stop-color="#070A18" />
    </radialGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C69B53" />
      <stop offset="50%" stop-color="#F3D08A" />
      <stop offset="100%" stop-color="#C69B53" />
    </linearGradient>
  </defs>
  <rect width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" fill="url(#bg)" />
  <circle cx="540" cy="500" r="380" fill="none" stroke="#D8B26A" stroke-opacity="0.14" stroke-width="2" />
  <circle cx="540" cy="500" r="300" fill="none" stroke="#D8B26A" stroke-opacity="0.10" stroke-width="1.5" />
  <circle cx="540" cy="500" r="215" fill="none" stroke="#D8B26A" stroke-opacity="0.08" stroke-width="1" />
  <rect x="54" y="54" width="972" height="1812" rx="36" fill="none" stroke="#D8B26A" stroke-opacity="0.28" stroke-width="2" />

  <text x="540" y="150" text-anchor="middle" fill="#D8B26A" font-family="${FONT}" font-size="24" letter-spacing="8">${escapeXml(c.eyebrow)}</text>
  <text x="540" y="235" text-anchor="middle" fill="#F5EFE1" font-family="${FONT}" font-size="56" font-weight="600">${escapeXml(c.title)}</text>
  <text x="540" y="360" text-anchor="middle" fill="#F3D08A" font-family="${FONT}" font-size="64">${escapeXml(reading.headline.replace(/[♈-♓]/g, "").trim())}</text>

  <circle cx="540" cy="620" r="172" fill="#0B1124" fill-opacity="0.85" stroke="url(#gold)" stroke-width="3" />
  <text x="540" y="605" text-anchor="middle" fill="#F3D08A" font-family="${FONT}" font-size="96" font-weight="600">${metrics.score}</text>
  <text x="540" y="660" text-anchor="middle" fill="#B9B1A0" font-family="${FONT}" font-size="24">${escapeXml(c.score)} / 100</text>
  <text x="540" y="740" text-anchor="middle" fill="#C9B68C" font-family="${FONT}" font-size="24">${escapeXml(reading.scoreLabel)}</text>

  <line x1="110" y1="805" x2="970" y2="805" stroke="#D8B26A" stroke-opacity="0.22" />
  <text x="110" y="865" fill="#D8B26A" font-family="${FONT}" font-size="26" letter-spacing="3">${escapeXml(c.dimension)}</text>

  ${dimensionRows}

  <line x1="110" y1="1340" x2="970" y2="1340" stroke="#D8B26A" stroke-opacity="0.22" />
  ${adviceLines}

  <text x="110" y="1580" fill="#D8B26A" font-family="${FONT}" font-size="26" letter-spacing="3">${escapeXml(c.aspects)}</text>
  ${aspectRows}

  ${metrics.estimated ? `<text x="540" y="1800" text-anchor="middle" fill="#E9A178" font-family="${FONT}" font-size="22">${escapeXml(c.estimated)}</text>` : ""}
  <text x="540" y="1845" text-anchor="middle" fill="#8F8878" font-family="${FONT}" font-size="20">${escapeXml(c.footer)}</text>
</svg>`;
}
