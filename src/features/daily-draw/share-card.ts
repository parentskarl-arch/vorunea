import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from "@/features/birth-chart/share-card";
import type { DailyDrawCard } from "./fortune";
import type { Locale } from "@/types";

/** Escape text for safe embedding in SVG text nodes. */
function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Wrap text into lines that fit the card width.
 * Chinese wraps per character; English wraps on word boundaries.
 */
function wrap(text: string, maxUnits: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  let units = 0;
  const isCjk = (ch: string) => /[\u2e80-\u9fff\uff00-\uffef]/.test(ch);
  const width = (ch: string) => (isCjk(ch) ? 1 : 0.55);

  const tokens = /[\u2e80-\u9fff\uff00-\uffef]|[^\s\u2e80-\u9fff\uff00-\uffef]+|\s+/g;
  const closing = /^[。，、；：！？）」』】》]$/;
  for (const match of text.matchAll(tokens)) {
    const token = match[0];
    const w = [...token].reduce((sum, ch) => sum + width(ch), 0);
    // Keep closing punctuation attached to the previous line instead of starting a new one.
    if (units + w > maxUnits && line.trim() && !closing.test(token)) {
      lines.push(line.trim());
      if (lines.length >= maxLines) return lines;
      line = "";
      units = 0;
    }
    if (/^\s+$/.test(token) && !line) continue;
    line += token;
    units += w;
  }
  if (line.trim() && lines.length < maxLines) lines.push(line.trim());
  return lines;
}

function textLines(
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
  size: number,
  fill: string,
  weight = "400",
): string {
  return lines
    .map(
      (line, i) =>
        `<text x="${x}" y="${y + i * lineHeight}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(line)}</text>`,
    )
    .join("");
}

/**
 * Build a self-contained 1080x1920 SVG card for sharing a Daily Draw.
 * Privacy: only prints the public sky-based card text — never birth details,
 * the personal reading, or any saved profile.
 */
export function buildDailyDrawCardSvg(card: DailyDrawCard, locale: Locale): string {
  const zh = locale === "zh";
  const font = zh
    ? "'PingFang SC','Hiragino Sans GB','STHeiti',sans-serif"
    : "'Helvetica Neue',Helvetica,Arial,sans-serif";
  const kicker = zh ? "V O R U N E A · 今日星签" : "V O R U N E A · DAILY DRAW";
  const eyebrow = zh ? `第 ${card.drawIndex} 张 · ${card.tierLabel}` : `Card ${card.drawIndex} · ${card.tierLabel}`;
  const skyLabel = zh ? "今日天空" : "TODAY'S SKY";
  const actionLabel = zh ? "今天能做的一件小事" : "TODAY'S SMALL STEP";
  const footer = zh ? "娱乐与自我探索 · 基于真实天文计算" : "Entertainment & self-exploration · Real astronomical calculation";
  const url = `https://vorunea.com/${locale}/daily-draw`;

  const titleLines = wrap(card.title, 12, 2);
  const bodyLines = wrap(card.line, 18, 5);
  const skyLines = wrap(card.skyFact, 26, 3);
  const actionLines = wrap(card.action, 24, 3);

  const titleY = 640;
  const bodyY = titleY + titleLines.length * 92 + 70;
  const skyBoxY = bodyY + bodyLines.length * 60 + 60;
  const skyTextY = skyBoxY + 78;
  const actionBoxY = skyTextY + skyLines.length * 48 + 60;
  const actionTextY = actionBoxY + 76;

  // Deterministic star positions (no Math.random: SSR/client parity).
  const stars: string[] = [];
  for (let i = 0; i < 72; i++) {
    const x = (i * 397 + 113) % SHARE_CARD_WIDTH;
    const y = (i * 719 + 241) % SHARE_CARD_HEIGHT;
    const r = i % 9 === 0 ? 2.4 : 1.2;
    const o = (0.18 + ((i * 37) % 50) / 100).toFixed(2);
    stars.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#F5E6C8" opacity="${o}"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" viewBox="0 0 ${SHARE_CARD_WIDTH} ${SHARE_CARD_HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0A0E1E"/>
      <stop offset="1" stop-color="#121830"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="34%" r="55%">
      <stop offset="0" stop-color="#D4AF37" stop-opacity="0.12"/>
      <stop offset="1" stop-color="#D4AF37" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" fill="url(#bg)"/>
  <rect width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" fill="url(#glow)"/>
  ${stars.join("")}
  <rect x="56" y="56" width="${SHARE_CARD_WIDTH - 112}" height="${SHARE_CARD_HEIGHT - 112}" rx="36" fill="none" stroke="#D4AF37" stroke-opacity="0.32" stroke-width="2"/>
  <text x="540" y="170" text-anchor="middle" font-family="${font}" font-size="30" letter-spacing="4" fill="#D4AF37">${esc(kicker)}</text>
  <text x="540" y="235" text-anchor="middle" font-family="${font}" font-size="32" fill="#9A9FB8">${esc(card.date)}</text>
  <text x="540" y="430" text-anchor="middle" font-family="${font}" font-size="148" fill="#D4AF37">${esc(card.glyph)}</text>
  <text x="540" y="530" text-anchor="middle" font-family="${font}" font-size="30" letter-spacing="2" fill="#9A9FB8">${esc(eyebrow)}</text>
  ${textLines(titleLines, 540, titleY, 92, 72, "#F5E6C8", "600").replace(/<text /g, '<text text-anchor="middle" ')}
  ${textLines(bodyLines, 120, bodyY, 60, 42, "#F5E6C8")}
  <rect x="96" y="${skyBoxY}" width="${SHARE_CARD_WIDTH - 192}" height="${skyTextY - skyBoxY + skyLines.length * 48 - 18}" rx="24" fill="#FFFFFF" fill-opacity="0.04" stroke="#D4AF37" stroke-opacity="0.22"/>
  <text x="132" y="${skyBoxY + 44}" font-family="${font}" font-size="24" letter-spacing="2" fill="#D4AF37">${esc(skyLabel)}</text>
  ${textLines(skyLines, 132, skyTextY, 48, 32, "#C8CDE4")}
  <rect x="96" y="${actionBoxY}" width="${SHARE_CARD_WIDTH - 192}" height="${actionTextY - actionBoxY + actionLines.length * 48 - 18}" rx="24" fill="#D4AF37" fill-opacity="0.07" stroke="#D4AF37" stroke-opacity="0.3"/>
  <text x="132" y="${actionBoxY + 44}" font-family="${font}" font-size="24" letter-spacing="2" fill="#D4AF37">${esc(actionLabel)}</text>
  ${textLines(actionLines, 132, actionTextY, 48, 32, "#F5E6C8")}
  <text x="540" y="${SHARE_CARD_HEIGHT - 195}" text-anchor="middle" font-family="${font}" font-size="34" font-weight="600" fill="#D4AF37">Vorunea</text>
  <text x="540" y="${SHARE_CARD_HEIGHT - 140}" text-anchor="middle" font-family="${font}" font-size="26" fill="#9A9FB8">${esc(url)}</text>
  <text x="540" y="${SHARE_CARD_HEIGHT - 96}" text-anchor="middle" font-family="${font}" font-size="20" fill="#7A809C">${esc(footer)}</text>
</svg>`;
}
