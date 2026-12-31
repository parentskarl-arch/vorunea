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

  // Card copy keeps its paragraph breaks. Start each paragraph on a new line,
  // but don't waste a full line on an empty gap.
  const paragraphs = text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  for (const paragraph of paragraphs) {
    if (line.trim()) {
      lines.push(line.trim());
      line = "";
      units = 0;
    }
    // Keep a visual gap between paragraphs: an empty entry is rendered as
    // extra vertical space, never as a text line, and doesn't count to maxLines.
    if (lines.filter(Boolean).length >= maxLines) return lines;
    if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
    for (const match of paragraph.matchAll(tokens)) {
      const token = match[0];
      const w = [...token].reduce((sum, ch) => sum + width(ch), 0);
      // Keep closing punctuation attached to the previous line instead of starting a new one.
      if (units + w > maxUnits && line.trim() && !closing.test(token)) {
        lines.push(line.trim());
        if (lines.filter(Boolean).length >= maxLines) return lines;
        line = "";
        units = 0;
      }
      if (/^\s+$/.test(token) && !line) continue;
      line += token;
      units += w;
    }
  }
  if (line.trim() && lines.filter(Boolean).length < maxLines) lines.push(line.trim());
  return lines;
}

/** Extra space between paragraphs, as a fraction of the line height. */
const PARAGRAPH_GAP = 0.42;

/** Vertical distance from the first baseline to the last baseline. */
function blockHeight(lines: string[], lineHeight: number): number {
  let offset = 0;
  let rendered = 0;
  for (const line of lines) {
    if (!line) {
      offset += Math.round(lineHeight * PARAGRAPH_GAP);
      continue;
    }
    if (rendered > 0) offset += lineHeight;
    rendered += 1;
  }
  return offset;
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
  const out: string[] = [];
  let cursor = y;
  let rendered = 0;
  for (const line of lines) {
    if (!line) {
      cursor += Math.round(lineHeight * PARAGRAPH_GAP);
      continue;
    }
    if (rendered > 0) cursor += lineHeight;
    out.push(`<text x="${x}" y="${cursor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(line)}</text>`);
    rendered += 1;
  }
  return out.join("");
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
  const skyLabel = zh ? "今日星象关联" : "TODAY'S SKY CONNECTION";
  const actionLabel = zh ? "今天能做的一件小事" : "TODAY'S SMALL STEP";
  const footer = zh
    ? "以当天星象为灵感背景 · 并非对个人事件的预测"
    : "Inspired by today's sky — not a prediction about your life";
  const url = `https://vorunea.com/${locale}/daily-draw`;

  const titleLines = wrap(card.title, 12, 2);
  const skyLines = wrap(card.skyFact, 26, 3);
  const actionLines = wrap(card.action, 25, 4);

  const titleY = 610;
  const titleLineHeight = 86;
  const titleBottom = titleY + blockHeight(titleLines, titleLineHeight);

  // Sky and action boxes use a fixed size; the body copy chooses the largest
  // font size that still leaves room for them and the brand footer.
  const skyTextY = 84;
  const skyLineHeight = 46;
  const skyBoxHeight = skyTextY + blockHeight(skyLines, skyLineHeight) + 28;
  const actionTextY = 84;
  const actionLineHeight = 46;
  const actionBoxHeight = actionTextY + blockHeight(actionLines, actionLineHeight) + 28;
  const maxBottom = 1680;

  let bodySize = 36;
  let bodyLineHeight = 50;
  let bodyLines: string[] = [];
  let bodyY = titleBottom + 112;
  let skyBoxY = 0;
  for (const size of [42, 40, 38, 36, 34, 32, 30]) {
    const lineHeight = Math.round(size * 1.38);
    const maxUnits = Math.max(12, Math.floor(824 / size));
    const lines = wrap(card.line, maxUnits, 20);
    const firstBaseline = titleBottom + 112;
    const lastBaseline = firstBaseline + blockHeight(lines, lineHeight);
    const boxY = lastBaseline + 62;
    const actionY = boxY + skyBoxHeight + 24;
    if (actionY + actionBoxHeight <= maxBottom) {
      bodySize = size;
      bodyLineHeight = lineHeight;
      bodyLines = lines;
      bodyY = firstBaseline;
      skyBoxY = boxY;
      break;
    }
  }
  if (!bodyLines.length) {
    bodySize = 30;
    bodyLineHeight = Math.round(30 * 1.38);
    bodyLines = wrap(card.line, Math.max(12, Math.floor(824 / 30)), 20);
    bodyY = titleBottom + 112;
    skyBoxY = bodyY + blockHeight(bodyLines, bodyLineHeight) + 62;
  }
  const actionBoxY = skyBoxY + skyBoxHeight + 24;
  const actionTextStartY = actionBoxY + actionTextY;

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
  ${textLines(titleLines, 540, titleY, titleLineHeight, 72, "#F5E6C8", "600").replace(/<text /g, '<text text-anchor="middle" ')}
  ${textLines(bodyLines, 120, bodyY, bodyLineHeight, bodySize, "#F5E6C8")}
  <rect x="96" y="${skyBoxY}" width="${SHARE_CARD_WIDTH - 192}" height="${skyBoxHeight}" rx="24" fill="#FFFFFF" fill-opacity="0.04" stroke="#D4AF37" stroke-opacity="0.22"/>
  <text x="132" y="${skyBoxY + 44}" font-family="${font}" font-size="24" letter-spacing="2" fill="#D4AF37">${esc(skyLabel)}</text>
  ${textLines(skyLines, 132, skyBoxY + skyTextY, skyLineHeight, 32, "#C8CDE4")}
  <rect x="96" y="${actionBoxY}" width="${SHARE_CARD_WIDTH - 192}" height="${actionBoxHeight}" rx="24" fill="#D4AF37" fill-opacity="0.07" stroke="#D4AF37" stroke-opacity="0.3"/>
  <text x="132" y="${actionBoxY + 44}" font-family="${font}" font-size="24" letter-spacing="2" fill="#D4AF37">${esc(actionLabel)}</text>
  ${textLines(actionLines, 132, actionTextStartY, actionLineHeight, 32, "#F5E6C8")}
  <text x="540" y="${SHARE_CARD_HEIGHT - 195}" text-anchor="middle" font-family="${font}" font-size="34" font-weight="600" fill="#D4AF37">Vorunea</text>
  <text x="540" y="${SHARE_CARD_HEIGHT - 140}" text-anchor="middle" font-family="${font}" font-size="26" fill="#9A9FB8">${esc(url)}</text>
  <text x="540" y="${SHARE_CARD_HEIGHT - 96}" text-anchor="middle" font-family="${font}" font-size="20" fill="#7A809C">${esc(footer)}</text>
</svg>`;
}
