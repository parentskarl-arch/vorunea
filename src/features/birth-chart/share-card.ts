import qrcode from "qrcode-generator";
import type { ComputedChart } from "./calculator";
import type { ChartInterpretation } from "./interpretation";
import type { Locale, ZodiacSignId } from "../../types";

/**
 * Self-contained 1080x1920 (9:16) social share card for a computed birth chart.
 * Pure string generation: no DOM, no external fonts, no network requests, no runtime deps.
 * Wheel geometry mirrors ChartWheel.tsx (Equal House, 0° Aries at 9 o'clock, CCW).
 */

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1920;

const CX = 240;
const CY = 240;
const OUTER_R = 214;
const TICK_INNER_R = 206;
const BAND_INNER_R = 176;
const HOUSE_R = 172;
const CORE_R = 66;
const DEG = Math.PI / 180;

const SIGN_GLYPHS: Record<ZodiacSignId, string> = {
  aries: "♈", taurus: "♉", gemini: "♊", cancer: "♋",
  leo: "♌", virgo: "♍", libra: "♎", scorpio: "♏",
  sagittarius: "♐", capricorn: "♑", aquarius: "♒", pisces: "♓",
};
const ZODIAC_ORDER: ZodiacSignId[] = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];
type AspectType = "conjunction" | "sextile" | "square" | "trine" | "opposition";
const ASPECT_COLORS: Record<AspectType, string> = {
  conjunction: "#F3D08A",
  sextile: "#7EC8E3",
  square: "#E27A7A",
  trine: "#86C8A0",
  opposition: "#D89BC4",
};
const PLANET_GLYPHS: Record<string, string> = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇",
};
const STAR_FIELD = [
  [38, 52, 1.1], [92, 24, 0.8], [428, 36, 1.2], [456, 108, 0.9],
  [24, 184, 0.8], [452, 296, 1.0], [54, 428, 1.1], [402, 452, 0.9],
  [148, 18, 0.7], [312, 22, 0.9], [16, 322, 0.8], [466, 402, 0.7],
];

const FONT = "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei',system-ui,-apple-system,sans-serif";
const GLYPH_FONT = "'Apple Symbols','Segoe UI Symbol','Noto Sans Symbols 2',system-ui,sans-serif";

const COPY = {
  zh: {
    eyebrow: "Vorunea · MY BIRTH CHART",
    title: "你的星象速览",
    subtitle: "太阳 · 月亮 · 上升 · 四元素",
    sun: "太阳",
    moon: "月亮",
    rising: "上升",
    unknown: "未计算",
    estimated: "≈ 按当地中午 12:00 估算 · 虚线相位为估算",
    readingTitle: "星象摘要",
    elementsTitle: "四元素分布",
    elements: { fire: "火", earth: "土", air: "风", water: "水" },
    elementColors: { fire: "#E9A178", earth: "#A8C38A", air: "#9BC7E9", water: "#B7A6E8" },
    footer: "真实星历计算 · 仅供娱乐与自我探索",
    scanHint: "扫码生成你的星盘",
  },
  en: {
    eyebrow: "Vorunea · MY BIRTH CHART",
    title: "Your Cosmic Snapshot",
    subtitle: "Sun · Moon · Ascendant · Elements",
    sun: "Sun",
    moon: "Moon",
    rising: "Ascendant",
    unknown: "Not calculated",
    estimated: "≈ estimated for local noon (12:00) · dashed aspects are estimates",
    readingTitle: "Reading highlights",
    elementsTitle: "Element balance",
    elements: { fire: "Fire", earth: "Earth", air: "Air", water: "Water" },
    elementColors: { fire: "#E9A178", earth: "#A8C38A", air: "#9BC7E9", water: "#B7A6E8" },
    footer: "Calculated ephemeris · for entertainment & self-exploration only",
    scanHint: "Scan to make your own chart",
  },
} as const;

export const SIGN_NAMES: Record<Locale, Record<ZodiacSignId, string>> = {
  zh: {
    aries: "白羊座", taurus: "金牛座", gemini: "双子座", cancer: "巨蟹座",
    leo: "狮子座", virgo: "处女座", libra: "天秤座", scorpio: "天蝎座",
    sagittarius: "射手座", capricorn: "摩羯座", aquarius: "水瓶座", pisces: "双鱼座",
  },
  en: {
    aries: "Aries", taurus: "Taurus", gemini: "Gemini", cancer: "Cancer",
    leo: "Leo", virgo: "Virgo", libra: "Libra", scorpio: "Scorpio",
    sagittarius: "Sagittarius", capricorn: "Capricorn", aquarius: "Aquarius", pisces: "Pisces",
  },
};

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function charUnits(ch: string): number {
  const code = ch.codePointAt(0) ?? 0;
  if (code >= 0x2e80 && code <= 0x9fff) return 1;
  if (code >= 0xf900 && code <= 0xfaff) return 1;
  if (code >= 0xff00 && code <= 0xffef) return 1;
  if (ch === " ") return 0.3;
  if (/[.,;:!|'"·°′≈]/.test(ch)) return 0.35;
  return 0.55;
}

/** Wrap mixed CJK / Latin text into lines by visual width, with ellipsis on overflow. */
export function wrapShareText(text: string, maxUnits: number, maxLines: number): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const tokens = clean.match(/[\u2e80-\u9fff\u3000-\u303f\uff00-\uffef]|[^\s\u2e80-\u9fff\u3000-\u303f\uff00-\uffef]+|\s+/g) ?? [clean];
  const lines: string[] = [];
  let current = "";
  let width = 0;

  for (const token of tokens) {
    const tokenWidth = [...token].reduce((sum, ch) => sum + charUnits(ch), 0);
    if (width > 0 && width + tokenWidth > maxUnits) {
      lines.push(current.trimEnd());
      if (lines.length === maxLines) {
        let last = lines[maxLines - 1];
        while (last && [...last].reduce((s, c) => s + charUnits(c), 0) > maxUnits - 1) {
          last = last.slice(0, -1);
        }
        lines[maxLines - 1] = `${last.trimEnd()}…`;
        return lines;
      }
      current = token.trimStart();
      width = [...current].reduce((sum, ch) => sum + charUnits(ch), 0);
    } else {
      current += token;
      width += tokenWidth;
    }
  }
  if (current.trim()) lines.push(current.trimEnd());
  return lines.slice(0, maxLines);
}

function polar(longitude: number, radius: number) {
  const theta = (180 - longitude) * DEG;
  return { x: CX + radius * Math.cos(theta), y: CY + radius * Math.sin(theta) };
}

function renderWheel(chart: ComputedChart, locale: Locale): string {
  const digits = (v: number) => String(v).padStart(2, "0");
  const ascStart = chart.ascendantLongitude ?? 0;
  const sorted = [...chart.planets].sort((a, b) => a.longitude - b.longitude);
  const radii = sorted.map((planet, index) => {
    let radius = 136;
    for (let j = 0; j < index; j += 1) {
      const diff = Math.abs(planet.longitude - sorted[j].longitude);
      if (Math.min(diff, 360 - diff) < 10) radius -= 19;
    }
    return Math.max(84, radius);
  });
  const planetRadius = new Map(sorted.map((planet, index) => [planet.id, radii[index]]));
  const planetById = new Map(chart.planets.map((planet) => [planet.id, planet]));
  const parts: string[] = [];

  parts.push(`<circle cx="${CX}" cy="${CY}" r="${OUTER_R + 20}" fill="url(#sc-space)"/>`);
  for (const [x, y, r] of STAR_FIELD) {
    parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#E8D5A8" opacity="0.35"/>`);
  }
  parts.push(
    `<circle cx="${CX}" cy="${CY}" r="${OUTER_R}" fill="none" stroke="#C9A96A" stroke-width="1.2" opacity="0.75"/>`,
    `<circle cx="${CX}" cy="${CY}" r="${BAND_INNER_R}" fill="none" stroke="#C9A96A" stroke-width="0.9" opacity="0.55"/>`,
    `<circle cx="${CX}" cy="${CY}" r="${HOUSE_R}" fill="none" stroke="#C9A96A" stroke-width="0.6" opacity="0.35"/>`,
    `<circle cx="${CX}" cy="${CY}" r="${CORE_R}" fill="url(#sc-core)" stroke="#C9A96A" stroke-width="0.9" opacity="0.9"/>`
  );

  for (let i = 0; i < 72; i += 1) {
    const longitude = i * 5;
    const major = i % 6 === 0;
    const p1 = polar(longitude, OUTER_R);
    const p2 = polar(longitude, major ? BAND_INNER_R : TICK_INNER_R);
    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(2)}" stroke="#C9A96A" stroke-width="${major ? 0.9 : 0.45}" opacity="${major ? 0.55 : 0.32}"/>`
    );
  }

  for (let index = 0; index < ZODIAC_ORDER.length; index += 1) {
    const mid = polar(index * 30 + 15, (OUTER_R + BAND_INNER_R) / 2);
    parts.push(
      `<text x="${mid.x.toFixed(2)}" y="${mid.y.toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${GLYPH_FONT}" fill="#E9CC92" font-size="20" opacity="0.95">${SIGN_GLYPHS[ZODIAC_ORDER[index]]}</text>`
    );
  }

  if (chart.ascendantLongitude !== null) {
    for (let i = 0; i < 12; i += 1) {
      const start = ascStart + i * 30;
      const p1 = polar(start, HOUSE_R);
      const p2 = polar(start, CORE_R);
      const num = polar(start + 15, CORE_R + 12);
      parts.push(
        `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(2)}" stroke="#C9A96A" stroke-width="0.65" opacity="0.45"/>`,
        `<text x="${num.x.toFixed(2)}" y="${num.y.toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" fill="#C9A96A" font-size="9" opacity="0.7">${i + 1}</text>`
      );
    }
  }

  for (const aspect of chart.aspects) {
    const a = planetById.get(aspect.a);
    const b = planetById.get(aspect.b);
    const ra = planetRadius.get(aspect.a);
    const rb = planetRadius.get(aspect.b);
    if (!a || !b || ra === undefined || rb === undefined) continue;
    const p1 = polar(a.longitude, ra);
    const p2 = polar(b.longitude, rb);
    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(2)}" stroke="${ASPECT_COLORS[aspect.type]}" stroke-width="${aspect.type === "conjunction" || aspect.type === "opposition" ? 1 : 0.75}" opacity="0.5"${aspect.estimated ? ' stroke-dasharray="4 3"' : ""}/>`
    );
  }

  if (chart.ascendantLongitude !== null) {
    const p = polar(chart.ascendantLongitude, OUTER_R);
    const q = polar(chart.ascendantLongitude, CORE_R);
    const label = polar(chart.ascendantLongitude, OUTER_R + 10);
    parts.push(
      `<line x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${q.x.toFixed(2)}" y2="${q.y.toFixed(2)}" stroke="#F3D08A" stroke-width="1.5" opacity="0.9"/>`,
      `<text x="${label.x.toFixed(2)}" y="${label.y.toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" fill="#F3D08A" font-size="9" letter-spacing="1">ASC</text>`
    );
  }
  if (chart.midheavenLongitude !== null) {
    const p = polar(chart.midheavenLongitude, OUTER_R);
    const q = polar(chart.midheavenLongitude, CORE_R);
    const label = polar(chart.midheavenLongitude, OUTER_R + 10);
    parts.push(
      `<line x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${q.x.toFixed(2)}" y2="${q.y.toFixed(2)}" stroke="#C9A96A" stroke-width="0.9" opacity="0.55"/>`,
      `<text x="${label.x.toFixed(2)}" y="${label.y.toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" fill="#C9A96A" font-size="9" letter-spacing="1">MC</text>`
    );
  }

  for (let index = 0; index < sorted.length; index += 1) {
    const planet = sorted[index];
    const radius = radii[index];
    const pos = polar(planet.longitude, radius);
    const isLuminary = planet.id === "Sun" || planet.id === "Moon";
    const p1 = polar(planet.longitude, CORE_R);
    const p2 = polar(planet.longitude, BAND_INNER_R);
    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(2)}" stroke="#C9A96A" stroke-width="0.4" opacity="0.3"/>`,
      `<circle cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${isLuminary ? 13 : 11}" fill="#0B1023" stroke="${isLuminary ? "#F3D08A" : "#C9A96A"}" stroke-width="${isLuminary ? 1.2 : 0.8}" opacity="0.96"/>`,
      `<text x="${pos.x.toFixed(2)}" y="${(pos.y + 0.5).toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${GLYPH_FONT}" fill="${isLuminary ? "#F3D08A" : "#E9CC92"}" font-size="${isLuminary ? 15 : 13}">${planet.glyph || PLANET_GLYPHS[planet.id] || "•"}</text>`,
      `<text x="${pos.x.toFixed(2)}" y="${(pos.y + (isLuminary ? 21 : 19)).toFixed(2)}" text-anchor="middle" font-family="${FONT}" fill="#9AA6C4" font-size="7.5">${digits(planet.degree)}°${digits(planet.minute)}′</text>`
    );
  }

  parts.push(
    `<text x="${CX}" y="${CY - 14}" text-anchor="middle" fill="#F3D08A" font-family="${GLYPH_FONT}" font-size="16">✦</text>`,
    `<text x="${CX}" y="${CY + 4}" text-anchor="middle" fill="#E9CC92" font-family="${FONT}" font-size="10" letter-spacing="2.6">Vorunea</text>`,
    `<text x="${CX}" y="${CY + 20}" text-anchor="middle" fill="#8E9AB8" font-family="${FONT}" font-size="7.5">${chart.timeUnknown
      ? (locale === "zh" ? "时间未知 · 等宫制未启用" : "Time unknown · no houses")
      : (locale === "zh" ? "等宫制 · 12 宫" : "Equal House · 12 houses")}</text>`
  );
  return parts.join("");
}

function cardField(x: number, label: string, value: string, glyph: string): string {
  return [
    `<rect x="${x}" y="1030" width="304" height="140" rx="22" fill="#111831" stroke="#C9A96A" stroke-opacity="0.35"/>`,
    `<text x="${x + 24}" y="1074" font-family="${FONT}" font-size="22" fill="#9AA6C4">${escapeXml(label)}</text>`,
    `<text x="${x + 24}" y="1134" font-family="${GLYPH_FONT}" font-size="34" fill="#F3D08A">${glyph}</text>`,
    `<text x="${x + 74}" y="1134" font-family="${FONT}" font-size="30" font-weight="600" fill="#F5EAD5">${escapeXml(value)}</text>`,
  ].join("");
}

/**
 * Public host shown on the card: loopback/local origins are dropped so a card
 * rendered during local testing still points at the real site. Returns "" for
 * local origins (the caller falls back to "vorunea.com" / the eyebrow label).
 */
function publicHost(siteOrigin?: string): string {
  if (!siteOrigin || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(siteOrigin)) return "";
  return siteOrigin.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
}

/**
 * Where the QR on the card points: the birth-chart page in the card's locale,
 * tagged so scans are attributed to `qr` in /api/events.
 */
export function shareCardQrUrl(locale: Locale, siteOrigin?: string): string {
  return `https://${publicHost(siteOrigin) || "vorunea.com"}/${locale}/birth-chart?utm_source=qr`;
}

export const QR_CARD_SIZE = 259; // 29 modules * 7px + 28px quiet zone on each side
export const QR_CARD_PADDING = 28;

export interface QrGeometry {
  tileX: number;
  tileY: number;
  tileSize: number;
  tileRadius: number;
  originX: number;
  originY: number;
  cell: number;
  count: number;
  /** Row-major module matrix (count * count): true = dark module. */
  modules: boolean[];
}

/**
 * QR layout shared by the SVG card and the canvas compositor: white rounded
 * tile (acts as the quiet zone) + an integer-cell module matrix in dark ink.
 * Integer module sizes keep edges crisp when the SVG is rasterised to PNG.
 */
export function buildQrGeometry(url: string, x: number, y: number, size = QR_CARD_SIZE, padding = QR_CARD_PADDING): QrGeometry {
  const qr = qrcode(0, "L");
  qr.addData(url);
  qr.make();
  const count = qr.getModuleCount();
  const cell = Math.max(1, Math.floor((size - padding * 2) / count));
  const draw = cell * count;
  const modules: boolean[] = new Array(count * count);
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      modules[r * count + c] = qr.isDark(r, c);
    }
  }
  return {
    tileX: x,
    tileY: y,
    tileSize: size,
    tileRadius: 18,
    originX: x + Math.floor((size - draw) / 2),
    originY: y + Math.floor((size - draw) / 2),
    cell,
    count,
    modules,
  };
}

/** Geometry of the QR printed on the birth-chart share card. */
export function buildShareCardQrGeometry(locale: Locale, siteOrigin?: string): QrGeometry {
  return buildQrGeometry(shareCardQrUrl(locale, siteOrigin), 1008 - QR_CARD_SIZE, 1632);
}

/** Render the QR into the SVG as one crisp path of horizontal runs. */
export function buildQrSvg(url: string, x: number, y: number, size = QR_CARD_SIZE, padding = QR_CARD_PADDING): string {
  const g = buildQrGeometry(url, x, y, size, padding);
  const parts: string[] = [];
  for (let r = 0; r < g.count; r += 1) {
    let c = 0;
    while (c < g.count) {
      if (!g.modules[r * g.count + c]) {
        c += 1;
        continue;
      }
      let run = 1;
      while (c + run < g.count && g.modules[r * g.count + c + run]) run += 1;
      parts.push(`M${g.originX + c * g.cell} ${g.originY + r * g.cell}h${run * g.cell}v${g.cell}h-${run * g.cell}z`);
      c += run;
    }
  }
  return [
    `<rect x="${g.tileX}" y="${g.tileY}" width="${g.tileSize}" height="${g.tileSize}" rx="${g.tileRadius}" fill="#FFFFFF"/>`,
    `<path data-qr="chart" d="${parts.join("")}" fill="#0A0E1E"/>`,
  ].join("");
}

export interface ShareCardInput {
  chart: ComputedChart;
  reading: ChartInterpretation;
  locale: Locale;
  /** Optional public site origin; loopback/local addresses are omitted from the card. */
  siteOrigin?: string;
}

export function buildShareCardSvg({ chart, reading, locale, siteOrigin }: ShareCardInput): string {
  const c = COPY[locale];
  const signName = (sign: ZodiacSignId) => SIGN_NAMES[locale][sign];
  const bigThree = [
    cardField(72, c.sun, signName(chart.sunSign) + (chart.sunSignEstimated ? " ≈" : ""), SIGN_GLYPHS[chart.sunSign]),
    cardField(388, c.moon, signName(chart.moonSign) + (chart.timeUnknown ? " ≈" : ""), SIGN_GLYPHS[chart.moonSign]),
    cardField(704, c.rising, chart.risingSign ? signName(chart.risingSign) : c.unknown, chart.risingSign ? SIGN_GLYPHS[chart.risingSign] : "—"),
  ].join("");

  // Units are em widths (1 CJK char ≈ 1em, 1 Latin char ≈ 0.55em):
  // 32em at 28px ≈ 896px, just inside the 936px text column for both locales.
  const summaryLines = wrapShareText(reading.summary, 32, 5);
  const summarySvg = summaryLines.map((line, i) =>
    `<text x="72" y="${1300 + i * 43}" font-family="${FONT}" font-size="28" fill="#E9CC92">${escapeXml(line)}</text>`
  ).join("");

  const elements: Array<keyof typeof c.elements> = ["fire", "earth", "air", "water"];
  const elementSvg = elements.map((element, i) => {
    const x = 72 + i * 238;
    const count = reading.elementBalance[element];
    const barWidth = 206;
    return [
      `<text x="${x}" y="1556" font-family="${FONT}" font-size="22" fill="#9AA6C4">${escapeXml(c.elements[element])} <tspan fill="#E9CC92">${count}/10</tspan></text>`,
      `<rect x="${x}" y="1576" width="${barWidth}" height="10" rx="5" fill="#1D2545"/>`,
      `<rect x="${x}" y="1576" width="${(barWidth * count / 10).toFixed(1)}" height="10" rx="5" fill="${c.elementColors[element]}"/>`,
    ].join("");
  }).join("");

  // Left column next to the QR tile is 648px wide at 17px -> ~36em; 34em keeps a safe margin.
  const disclaimerLines = wrapShareText(reading.disclaimer, 34, 4);
  const disclaimerSvg = disclaimerLines.map((line, i) =>
    `<text x="72" y="${1666 + i * 24}" font-family="${FONT}" font-size="17" fill="#8E9AB8">${escapeXml(line)}</text>`
  ).join("");

  const publicOrigin = publicHost(siteOrigin);
  const qrUrl = shareCardQrUrl(locale, siteOrigin);
  const qrSvg = buildQrSvg(qrUrl, 1008 - QR_CARD_SIZE, 1632);

  const watermarkY = 1000;
  const wheelScale = 1.62;
  const wheelX = (SHARE_CARD_WIDTH - 480 * wheelScale) / 2;
  const wheelY = 188;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" viewBox="0 0 ${SHARE_CARD_WIDTH} ${SHARE_CARD_HEIGHT}">`,
    `<defs>`,
    `<linearGradient id="sc-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0A0E1E"/><stop offset="55%" stop-color="#070B19"/><stop offset="100%" stop-color="#040711"/></linearGradient>`,
    `<radialGradient id="sc-space" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#151C38"/><stop offset="60%" stop-color="#0B1023"/><stop offset="100%" stop-color="#060915"/></radialGradient>`,
    `<radialGradient id="sc-core" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#1D2545"/><stop offset="100%" stop-color="#0B1023"/></radialGradient>`,
    `</defs>`,
    `<rect width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" fill="url(#sc-bg)"/>`,
    `<circle cx="960" cy="140" r="1.6" fill="#E8D5A8" opacity="0.4"/>`,
    `<circle cx="140" cy="900" r="1.4" fill="#E8D5A8" opacity="0.3"/>`,
    `<circle cx="980" cy="1460" r="1.2" fill="#E8D5A8" opacity="0.35"/>`,
    `<text x="72" y="84" font-family="${FONT}" font-size="22" letter-spacing="6" fill="#C9A96A">${escapeXml(c.eyebrow)}</text>`,
    `<text x="72" y="152" font-family="${FONT}" font-size="56" font-weight="600" fill="#F5EAD5">${escapeXml(c.title)}</text>`,
    `<text x="72" y="198" font-family="${FONT}" font-size="26" fill="#9AA6C4">${escapeXml(c.subtitle)}</text>`,
    `<g transform="translate(${wheelX.toFixed(2)},${wheelY}) scale(${wheelScale})">${renderWheel(chart, locale)}</g>`,
    chart.timeUnknown
      ? `<text x="540" y="${watermarkY}" text-anchor="middle" font-family="${FONT}" font-size="22" fill="#E9CC92">${escapeXml(c.estimated)}</text>`
      : "",
    bigThree,
    `<line x1="72" y1="1214" x2="1008" y2="1214" stroke="#C9A96A" stroke-opacity="0.28"/>`,
    `<text x="72" y="1266" font-family="${FONT}" font-size="24" letter-spacing="2" fill="#C9A96A">${escapeXml(c.readingTitle)}</text>`,
    summarySvg,
    `<line x1="72" y1="1480" x2="1008" y2="1480" stroke="#C9A96A" stroke-opacity="0.28"/>`,
    `<text x="72" y="1522" font-family="${FONT}" font-size="24" letter-spacing="2" fill="#C9A96A">${escapeXml(c.elementsTitle)}</text>`,
    elementSvg,
    `<line x1="72" y1="1612" x2="1008" y2="1612" stroke="#C9A96A" stroke-opacity="0.28"/>`,
    disclaimerSvg,
    `<text x="72" y="1786" font-family="${FONT}" font-size="26" letter-spacing="4" fill="#F3D08A">✦ Vorunea</text>`,
    `<text x="72" y="1824" font-family="${FONT}" font-size="21" letter-spacing="1" fill="#C9A96A">${escapeXml(c.scanHint)}</text>`,
    `<text x="72" y="1856" font-family="${FONT}" font-size="16" fill="#8E9AB8">${escapeXml(c.footer)}</text>`,
    `<text x="72" y="1884" font-family="${FONT}" font-size="17" fill="${publicOrigin ? "#C9A96A" : "#8E9AB8"}">${escapeXml(publicOrigin || "vorunea.com")}</text>`,
    qrSvg,
    `</svg>`,
  ].join("");
}
