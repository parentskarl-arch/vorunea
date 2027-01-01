import type { CareerView } from "./career";
import {
  buildQrGeometry,
  buildQrSvg,
  QR_CARD_PADDING,
  QR_CARD_SIZE,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
  wrapShareText,
  type QrGeometry,
} from "./share-card";
import type { Locale } from "../../types";

/**
 * Standalone 1080x1920 career share card. Pure SVG string generation — no DOM,
 * no runtime image deps. Reuses the birth-chart card's QR geometry so mobile
 * rasterisation (svgToPngAsset) behaves identically on every engine.
 */

const FONT = "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei',system-ui,-apple-system,sans-serif";
const GOLD = "#ECD6A8";
const GOLD_SOFT = "#C9AE78";
const INK = "#F6EFE0";
const MUTED = "#9AA4BC";

const COPY = {
  zh: {
    eyebrow: "VORUNEA · YOUR COSMIC GUIDE",
    traitsTitle: "你可能擅长",
    pillarsTitle: "你的职场星象档案",
    scanHint: "看看你的职场配置",
    host: "vorunea.com",
  },
  en: {
    eyebrow: "VORUNEA · YOUR COSMIC GUIDE",
    traitsTitle: "Where you may shine",
    pillarsTitle: "Your career sky profile",
    scanHint: "See what your chart says",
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

function publicHost(siteOrigin?: string): string {
  if (!siteOrigin || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(siteOrigin)) return "";
  return siteOrigin.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
}

/** QR points back to the birth-chart page, tagged so career-card scans are measurable. */
export function careerShareCardQrUrl(locale: Locale, siteOrigin?: string): string {
  return `https://${publicHost(siteOrigin) || "vorunea.com"}/${locale}/birth-chart?utm_source=qr&utm_campaign=career_talent_card`;
}

export function buildCareerShareCardQrGeometry(locale: Locale, siteOrigin?: string): QrGeometry {
  return buildQrGeometry(careerShareCardQrUrl(locale, siteOrigin), 1008 - QR_CARD_SIZE, 1632);
}

function lines(text: string, maxUnits: number, maxLines: number, x: number, y: number, size: number, color: string, lineHeight: number): string {
  return wrapShareText(text, maxUnits, maxLines)
    .map((line, i) => `<text x="${x}" y="${y + i * lineHeight}" font-size="${size}" fill="${color}">${escapeXml(line)}</text>`)
    .join("");
}

export function buildCareerShareCardSvg({
  view,
  locale,
  siteOrigin,
}: {
  view: CareerView;
  locale: Locale;
  siteOrigin?: string;
}): string {
  const c = COPY[locale];
  const qrUrl = careerShareCardQrUrl(locale, siteOrigin);
  const qrX = 1008 - QR_CARD_SIZE;
  const qrY = 1632;

  const traitBlocks = view.traits.map((trait, i) => {
    const top = 650 + i * 152;
    const wrapped = wrapShareText(trait, 30, 2);
    return [
      `<rect x="90" y="${top}" width="900" height="132" rx="22" fill="#121A33" stroke="#2B355A" stroke-width="1.5"/>`,
      `<text x="128" y="${top + 44}" font-size="22" fill="${GOLD}">0${i + 1}</text>`,
      ...wrapped.map((line, j) =>
        `<text x="196" y="${top + 50 + j * 42}" font-size="29" fill="${INK}">${escapeXml(line)}</text>`
      ),
    ].join("");
  }).join("");

  const pillarTags = view.pillars.map((pillar, i) => {
    const x = 90 + i * 306;
    return [
      `<rect x="${x}" y="1240" width="288" height="152" rx="20" fill="#121A33" stroke="#2B355A" stroke-width="1.5"/>`,
      `<text x="${x + 24}" y="1284" font-size="22" fill="${GOLD_SOFT}">${escapeXml(pillar.label)}</text>`,
      ...wrapShareText(pillar.value, 14, 2).map((line, j) =>
        `<text x="${x + 24}" y="${1326 + j * 34}" font-size="25" fill="${INK}">${escapeXml(line)}</text>`
      ),
    ].join("");
  }).join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" viewBox="0 0 ${SHARE_CARD_WIDTH} ${SHARE_CARD_HEIGHT}">`,
    `<defs><radialGradient id="careerGlow" cx="50%" cy="12%" r="65%"><stop offset="0%" stop-color="#2A2548" stop-opacity="0.85"/><stop offset="100%" stop-color="#0A0E1E" stop-opacity="0"/></radialGradient></defs>`,
    `<rect width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" fill="#0A0E1E"/>`,
    `<rect width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" fill="url(#careerGlow)"/>`,
    `<g fill="${GOLD}" opacity="0.45"><circle cx="96" cy="120" r="2"/><circle cx="920" cy="96" r="2.5"/><circle cx="780" cy="210" r="1.6"/><circle cx="240" cy="420" r="1.8"/><circle cx="980" cy="560" r="2"/><circle cx="130" cy="1080" r="1.6"/><circle cx="940" cy="1420" r="2"/></g>`,
    `<text x="90" y="132" font-family="${FONT}" font-size="24" letter-spacing="4" fill="${GOLD_SOFT}">${escapeXml(c.eyebrow)}</text>`,
    `<text x="90" y="226" font-family="${FONT}" font-size="62" font-weight="600" fill="${INK}">${escapeXml(view.title)}</text>`,
    `<rect x="90" y="290" width="900" height="168" rx="28" fill="#161C36" stroke="${GOLD}" stroke-width="2"/>`,
    `<text x="540" y="398" text-anchor="middle" font-family="${FONT}" font-size="66" font-weight="600" fill="${GOLD}">${escapeXml(view.talent)}</text>`,
    `<text x="90" y="556" font-family="${FONT}" font-size="30" font-weight="600" fill="${GOLD}">${escapeXml(c.traitsTitle)}</text>`,
    `<g font-family="${FONT}">${traitBlocks}</g>`,
    `<text x="90" y="1188" font-family="${FONT}" font-size="30" font-weight="600" fill="${GOLD}">${escapeXml(c.pillarsTitle)}</text>`,
    `<g font-family="${FONT}">${pillarTags}</g>`,
    `<line x1="90" y1="1470" x2="990" y2="1470" stroke="#2B355A" stroke-width="1.5"/>`,
    `<g font-family="${FONT}">`,
    `<text x="90" y="1560" font-size="34" font-weight="600" fill="${INK}">${escapeXml(c.scanHint)}</text>`,
    `<text x="90" y="1614" font-size="26" fill="${GOLD_SOFT}">${escapeXml(c.host)}</text>`,
    lines(view.disclaimer, 28, 2, 90, 1680, 20, MUTED, 30),
    `</g>`,
    buildQrSvg(qrUrl, qrX, qrY, QR_CARD_SIZE, QR_CARD_PADDING),
    `</svg>`,
  ].join("");
}
