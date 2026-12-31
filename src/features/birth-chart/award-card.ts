import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from "./share-card";
import type { AwardEntry, AwardSelection } from "./award";
import type { Locale } from "../../types";

/**
 * Privacy-safe 1080x1920 (9:16) award certificate.
 * Carries only the award title, its citation and the invitation — no birth data.
 */

const FONT = "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei',system-ui,-apple-system,sans-serif";

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Break after punctuation in Chinese, at word boundaries in English; never leave a leading punctuation. */
function wrapLines(text: string, maxUnits: number, maxLines: number, locale: Locale): string[] {
  const out: string[] = [];
  let rest = text.trim();
  const isZh = locale === "zh";
  while (rest.length > maxUnits && out.length < maxLines - 1) {
    let cut = maxUnits;
    if (isZh) {
      for (let i = maxUnits; i >= Math.floor(maxUnits * 0.55); i--) {
        if (/[，。？！、：；]/.test(rest[i - 1])) {
          cut = i;
          break;
        }
      }
    } else {
      const space = rest.lastIndexOf(" ", maxUnits);
      if (space > Math.floor(maxUnits * 0.55)) cut = space;
    }
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest && out.length < maxLines) out.push(rest);
  return out;
}

export function buildAwardCardSvg({
  selection,
  entry,
  locale,
}: {
  selection: AwardSelection;
  entry: AwardEntry;
  locale: Locale;
}): string {
  const { ui, copy } = selection;
  const titleLines = wrapLines(entry.title, locale === "zh" ? 16 : 28, 3, locale);
  const citationLines = wrapLines(entry.citation, locale === "zh" ? 21 : 40, 7, locale);
  const inviteLines = wrapLines(copy.invite, locale === "zh" ? 24 : 44, 3, locale);

  const titleY = 500;
  const titleStep = 82;
  const titleSvg = titleLines
    .map((line, i) =>
      `<text x="540" y="${titleY + i * titleStep}" text-anchor="middle" fill="#F5EFE1" font-family="${FONT}" font-size="${locale === "zh" ? 54 : 46}" font-weight="600">${escapeXml(line)}</text>`
    )
    .join("");

  const sealY = titleY + titleLines.length * titleStep + 40;
  const labelY = sealY + 110;
  const citationY = labelY + 90;
  const citationStep = locale === "zh" ? 54 : 48;
  const citationSvg = citationLines
    .map((line, i) =>
      `<text x="540" y="${citationY + i * citationStep}" text-anchor="middle" fill="#D8D0BF" font-family="${FONT}" font-size="${locale === "zh" ? 30 : 28}">${escapeXml(line)}</text>`
    )
    .join("");

  const inviteY = citationY + citationLines.length * citationStep + 130;
  const inviteSvg = inviteLines
    .map((line, i) =>
      `<text x="540" y="${inviteY + i * 48}" text-anchor="middle" fill="#F3D08A" font-family="${FONT}" font-size="28">${escapeXml(line)}</text>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" viewBox="0 0 ${SHARE_CARD_WIDTH} ${SHARE_CARD_HEIGHT}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="28%" r="82%">
      <stop offset="0%" stop-color="#1B274F" />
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
  <circle cx="540" cy="${sealY}" r="330" fill="none" stroke="#D8B26A" stroke-opacity="0.10" stroke-width="2" />
  <circle cx="540" cy="${sealY}" r="245" fill="none" stroke="#D8B26A" stroke-opacity="0.07" stroke-width="1.5" />
  <rect x="54" y="54" width="972" height="1812" rx="36" fill="none" stroke="#D8B26A" stroke-opacity="0.28" stroke-width="2" />
  <rect x="78" y="78" width="924" height="1764" rx="28" fill="none" stroke="#D8B26A" stroke-opacity="0.12" stroke-width="1" />

  <text x="540" y="160" text-anchor="middle" fill="#D8B26A" font-family="${FONT}" font-size="24" letter-spacing="4">${escapeXml(ui.eyebrow)}</text>
  <line x1="430" y1="210" x2="650" y2="210" stroke="url(#gold)" stroke-width="2" />

  ${titleSvg}

  <circle cx="540" cy="${sealY}" r="34" fill="#D8B26A" fill-opacity="0.10" stroke="#D8B26A" stroke-opacity="0.45" stroke-width="1.5" />
  <text x="540" y="${sealY + 12}" text-anchor="middle" fill="#F3D08A" font-family="${FONT}" font-size="34">✦</text>

  <text x="540" y="${labelY}" text-anchor="middle" fill="#D8B26A" font-family="${FONT}" font-size="22" letter-spacing="3">${escapeXml(ui.citationLabel)}</text>
  ${citationSvg}
  <line x1="430" y1="${inviteY - 64}" x2="650" y2="${inviteY - 64}" stroke="url(#gold)" stroke-width="2" />
  ${inviteSvg}

  <line x1="110" y1="1660" x2="970" y2="1660" stroke="#D8B26A" stroke-opacity="0.22" />
  <text x="540" y="1740" text-anchor="middle" fill="#F3D08A" font-family="${FONT}" font-size="34" letter-spacing="8">Vorunea ✦</text>
  <text x="540" y="1800" text-anchor="middle" fill="#8F8878" font-family="${FONT}" font-size="20">${escapeXml(ui.disclaimer)}</text>
</svg>`;
}
