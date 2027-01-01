import type { DeepReading } from "./interpreter";
import {
  buildQrGeometry,
  buildQrSvg,
  QR_CARD_PADDING,
  QR_CARD_SIZE,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
  wrapShareText,
  type QrGeometry,
} from "@/features/birth-chart/share-card";
import type { Locale } from "../../types";

/**
 * Standalone 1080x1920 share card for the AI astrologer reading. Pure SVG
 * string generation — no DOM, no runtime image deps. Reuses the birth-chart
 * card's QR geometry so mobile rasterisation (svgToPngAsset) behaves
 * identically on every engine.
 *
 * Privacy line: the card carries ONLY the reading content (headline, summary,
 * growth, actions). No birth date, place, time or planet table ever enters
 * the builder, so nothing on-card can identify the person.
 */

const FONT = "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei',system-ui,-apple-system,sans-serif";
const GOLD = "#ECD6A8";
const GOLD_SOFT = "#C9AE78";
const INK = "#F6EFE0";
const MUTED = "#9AA4BC";

const COPY = {
  zh: {
    eyebrow: "VORUNEA · AI 占星师",
    summaryLabel: "这句话最像你",
    growthLabel: "接下来留意",
    actionsLabel: "三件小事",
    scanHint: "生成你的专属解读",
    host: "vorunea.com",
  },
  en: {
    eyebrow: "VORUNEA · AI ASTROLOGER",
    summaryLabel: "The line that sounds like you",
    growthLabel: "What to watch next",
    actionsLabel: "Three small steps",
    scanHint: "Get your own reading",
    host: "vorunea.com",
  },
} as const;

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** First complete sentence of a reading body — the mobile-first summary. */
export function readingSummaryLine(body: string): string {
  return (body.match(/^[^。！？.!?]+[。！？.!?]?/)?.[0] ?? body).trim();
}

function publicHost(siteOrigin?: string): string {
  if (!siteOrigin || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(siteOrigin)) return "";
  return siteOrigin.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
}

/** QR points to the AI astrologer page so each scan is measurable. */
export function astrologerCardQrUrl(locale: Locale, siteOrigin?: string): string {
  return `https://${publicHost(siteOrigin) || "vorunea.com"}/${locale}/ai-astrologer?utm_source=qr&utm_campaign=astrologer_card`;
}

export function buildAstrologerCardQrGeometry(locale: Locale, siteOrigin?: string): QrGeometry {
  return buildQrGeometry(astrologerCardQrUrl(locale, siteOrigin), 1008 - QR_CARD_SIZE, 1632);
}

function lines(
  text: string,
  maxUnits: number,
  maxLines: number,
  x: number,
  y: number,
  size: number,
  color: string,
  lineHeight: number
): string {
  return wrapShareText(text, maxUnits, maxLines)
    .map((line, i) => `<text x="${x}" y="${y + i * lineHeight}" font-size="${size}" fill="${color}">${escapeXml(line)}</text>`)
    .join("");
}

export interface AstrologerCardInput {
  reading: DeepReading;
  locale: Locale;
  siteOrigin?: string;
}

export function buildAstrologerShareCardSvg({ reading, locale, siteOrigin }: AstrologerCardInput): string {
  const c = COPY[locale];
  const qrUrl = astrologerCardQrUrl(locale, siteOrigin);
  const qrX = 1008 - QR_CARD_SIZE;
  const qrY = 1632;
  const summary = readingSummaryLine(reading.sections[0]?.body ?? "");
  const actions = reading.actions.slice(0, 3);

  const actionRows = actions.map((action, i) => {
    const top = 960 + i * 140;
    const wrapped = wrapShareText(action, 30, 2);
    return [
      `<rect x="90" y="${top}" width="900" height="120" rx="22" fill="#121A33" stroke="#2B355A" stroke-width="1.5"/>`,
      `<text x="128" y="${top + 44}" font-size="22" fill="${GOLD}">0${i + 1}</text>`,
      ...wrapped.map((line, j) =>
        `<text x="196" y="${top + 46 + j * 40}" font-size="27" fill="${INK}">${escapeXml(line)}</text>`
      ),
    ].join("");
  }).join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" viewBox="0 0 ${SHARE_CARD_WIDTH} ${SHARE_CARD_HEIGHT}">`,
    `<defs><radialGradient id="astroGlow" cx="50%" cy="12%" r="65%"><stop offset="0%" stop-color="#2A2548" stop-opacity="0.85"/><stop offset="100%" stop-color="#0A0E1E" stop-opacity="0"/></radialGradient></defs>`,
    `<rect width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" fill="#0A0E1E"/>`,
    `<rect width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" fill="url(#astroGlow)"/>`,
    `<g fill="${GOLD}" opacity="0.45"><circle cx="110" cy="110" r="2"/><circle cx="930" cy="90" r="2.5"/><circle cx="800" cy="220" r="1.6"/><circle cx="220" cy="430" r="1.8"/><circle cx="985" cy="620" r="2"/><circle cx="120" cy="1130" r="1.6"/><circle cx="950" cy="1450" r="2"/></g>`,
    `<text x="90" y="132" font-family="${FONT}" font-size="24" letter-spacing="4" fill="${GOLD_SOFT}">${escapeXml(c.eyebrow)}</text>`,
    ...wrapShareText(reading.headline, 18, 2).map((line, i) =>
      `<text x="90" y="${230 + i * 62}" font-family="${FONT}" font-size="44" font-weight="600" fill="${INK}">${escapeXml(line)}</text>`
    ),
    `<text x="90" y="368" font-family="${FONT}" font-size="30" font-weight="600" fill="${GOLD}">${escapeXml(c.summaryLabel)}</text>`,
    `<rect x="90" y="400" width="900" height="220" rx="28" fill="#161C36" stroke="${GOLD}" stroke-width="2"/>`,
    `<g font-family="${FONT}">${lines(summary, 26, 3, 128, 470, 32, GOLD, 50)}</g>`,
    `<text x="90" y="700" font-family="${FONT}" font-size="30" font-weight="600" fill="${GOLD}">${escapeXml(c.growthLabel)}</text>`,
    `<g font-family="${FONT}">${lines(reading.growth, 30, 4, 90, 752, 28, INK, 44)}</g>`,
    `<text x="90" y="920" font-family="${FONT}" font-size="30" font-weight="600" fill="${GOLD}">${escapeXml(c.actionsLabel)}</text>`,
    `<g font-family="${FONT}">${actionRows}</g>`,
    `<line x1="90" y1="1470" x2="990" y2="1470" stroke="#2B355A" stroke-width="1.5"/>`,
    `<g font-family="${FONT}">`,
    `<text x="90" y="1560" font-size="34" font-weight="600" fill="${INK}">${escapeXml(c.scanHint)}</text>`,
    `<text x="90" y="1614" font-size="26" fill="${GOLD_SOFT}">${escapeXml(c.host)}</text>`,
    lines(reading.disclaimer, 28, 2, 90, 1680, 20, MUTED, 30),
    `</g>`,
    buildQrSvg(qrUrl, qrX, qrY, QR_CARD_SIZE, QR_CARD_PADDING),
    `</svg>`,
  ].join("");
}
