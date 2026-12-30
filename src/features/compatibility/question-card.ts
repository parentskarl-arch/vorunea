import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from "../birth-chart/share-card";
import type { QuestionCardCopy } from "./question";
import type { Locale } from "../../types";

/**
 * Privacy-safe 1080x1920 (9:16) question card for sending to a partner.
 * Carries only the scene and the question — no score, no signs, no birth data.
 */

const FONT = "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei',system-ui,-apple-system,sans-serif";

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Wrap at natural punctuation or word boundaries instead of splitting words mid-way. */
function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const out: string[] = [];
  let rest = text.trim();
  while (rest.length > maxChars && out.length < maxLines - 1) {
    let cut = maxChars;
    for (let i = maxChars; i >= Math.floor(maxChars * 0.5); i--) {
      if (/[，。？！、,;:.!?\s]/.test(rest[i - 1])) {
        cut = i;
        break;
      }
    }
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest && out.length < maxLines) out.push(rest);
  return out;
}

export function buildCompatibilityQuestionCardSvg({
  copy,
  locale,
}: {
  copy: QuestionCardCopy;
  locale: Locale;
}): string {
  const sceneLines = wrapLines(copy.scene, locale === "zh" ? 24 : 42, 4);
  const lineLines = wrapLines(copy.line, locale === "zh" ? 16 : 30, 5);
  const inviteLines = wrapLines(copy.invite, locale === "zh" ? 26 : 46, 3);

  const sceneStart = 440;
  const sceneSvg = sceneLines
    .map((line, i) =>
      `<text x="540" y="${sceneStart + i * 44}" text-anchor="middle" fill="#B9B1A0" font-family="${FONT}" font-size="26">${escapeXml(line)}</text>`
    )
    .join("");

  const lineStart = Math.max(780, sceneStart + sceneLines.length * 44 + 100);
  const lineSvg = lineLines
    .map((line, i) =>
      `<text x="540" y="${lineStart + i * 76}" text-anchor="middle" fill="#F5EFE1" font-family="${FONT}" font-size="46" font-weight="600">${escapeXml(line)}</text>`
    )
    .join("");

  const inviteStart = Math.max(1300, lineStart + lineLines.length * 76 + 100);
  const inviteSvg = inviteLines
    .map((line, i) =>
      `<text x="540" y="${inviteStart + i * 46}" text-anchor="middle" fill="#F3D08A" font-family="${FONT}" font-size="28">${escapeXml(line)}</text>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" viewBox="0 0 ${SHARE_CARD_WIDTH} ${SHARE_CARD_HEIGHT}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="30%" r="80%">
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
  <circle cx="540" cy="460" r="360" fill="none" stroke="#D8B26A" stroke-opacity="0.12" stroke-width="2" />
  <circle cx="540" cy="460" r="275" fill="none" stroke="#D8B26A" stroke-opacity="0.08" stroke-width="1.5" />
  <rect x="54" y="54" width="972" height="1812" rx="36" fill="none" stroke="#D8B26A" stroke-opacity="0.28" stroke-width="2" />

  <text x="540" y="160" text-anchor="middle" fill="#D8B26A" font-family="${FONT}" font-size="24" letter-spacing="4">${escapeXml(copy.eyebrow)}</text>
  <line x1="430" y1="210" x2="650" y2="210" stroke="url(#gold)" stroke-width="2" />

  ${sceneSvg}
  <line x1="150" y1="${lineStart - 88}" x2="930" y2="${lineStart - 88}" stroke="#D8B26A" stroke-opacity="0.18" />
  ${lineSvg}
  <line x1="430" y1="${inviteStart - 62}" x2="650" y2="${inviteStart - 62}" stroke="url(#gold)" stroke-width="2" />
  ${inviteSvg}

  <line x1="110" y1="1660" x2="970" y2="1660" stroke="#D8B26A" stroke-opacity="0.22" />
  <text x="540" y="1740" text-anchor="middle" fill="#F3D08A" font-family="${FONT}" font-size="34" letter-spacing="8">Vorunea ✦</text>
  <text x="540" y="1800" text-anchor="middle" fill="#8F8878" font-family="${FONT}" font-size="20">${escapeXml(copy.disclaimer)}</text>
</svg>`;
}
