import { BRAND_NAME } from "@/lib/brand";
import type { Locale } from "@/types";

/** Site URL for absolute structured-data URLs, with a local preview fallback. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
}

const COPY = {
  en: {
    description:
      "Bilingual astrology for self-discovery. Compute a real astronomical birth chart with Equal House and Ptolemaic aspects, read daily horoscopes, explore compatibility and keep your birth data on your device.",
    features: [
      "Astronomical birth chart calculation",
      "English and Chinese readings",
      "Daily, weekly and monthly horoscopes grounded in real transits",
      "Synastry compatibility",
      "Privacy-safe share cards",
      "No account required",
    ],
    faqs: [
      {
        q: "Are the planetary positions really calculated?",
        a: "Yes. Planet positions, Moon phase and aspects are computed from astronomical ephemeris data. The chart uses Equal House from the Ascendant and Ptolemaic aspects with fixed orbs; AI only interprets the computed facts, never invents degrees or placements.",
      },
      {
        q: "What if I do not know my birth time?",
        a: "Leave the birth time empty. We do not calculate an Ascendant, Midheaven or houses without a birth time, and we explicitly mark Sun, Moon and planet placements as local-noon 12:00 estimates.",
      },
      {
        q: "Do I need an account or to pay?",
        a: "No. The core experience is free and requires no registration. Saved profiles and Starlight points stay on this device; cross-device sync and paid features are not yet available.",
      },
      {
        q: "Is my birth data uploaded?",
        a: "Birth details are not stored on our servers. Share cards omit your birth date, birthplace and coordinates, and privacy controls let you export or erase all locally saved data.",
      },
    ],
  },
  zh: {
    description:
      "中英双语占星与自我探索工具：基于真实天文历表计算出生星盘（等宫制与托勒密五相位），并提供每日运势、爱情合盘与隐私脱敏分享卡；出生资料仅留在本机。",
    features: [
      "真实天文历表计算出生星盘",
      "中英双语解读",
      "每日、每周与每月运势及真实星象相位",
      "爱情合盘",
      "隐私脱敏分享卡",
      "免注册使用",
    ],
    faqs: [
      {
        q: "行星位置是真实计算的吗？",
        a: "是。行星位置、月相与相位均由天文历表计算得出，宫位采用自上升点起每宫 30° 的等宫制，相位采用托勒密五相位与固定容许度；AI 只解释已计算的事实，不编造度数或落点。",
      },
      {
        q: "不知道出生时间怎么办？",
        a: "出生时间可以留空。没有出生时间时不会计算上升点、中天与宫位，太阳、月亮及行星位置会明确标记为当地正午 12:00 的估算值。",
      },
      {
        q: "需要注册或付费吗？",
        a: "不需要。核心功能免费且免注册；档案与星尘积分只保存在本机，跨设备同步与付费功能尚未上线。",
      },
      {
        q: "出生资料会上传到服务器吗？",
        a: "不会。出生资料不写入我们的服务器；分享卡隐藏出生年月日、出生地与经纬度，隐私控制中可一键导出或清除本机保存的数据。",
      },
    ],
  },
} as const;

/** Returns JSON-LD graph objects; callers serialize with `<` escaping. */
export function homeStructuredData(locale: Locale) {
  const lang = locale === "zh" ? "zh" : "en";
  const copy = COPY[lang];
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${base}/#application`,
        name: BRAND_NAME,
        alternateName: lang === "zh" ? "Vorunea 占星" : `${BRAND_NAME} Astrology`,
        url: `${base}/${lang}`,
        description: copy.description,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: lang,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: copy.features,
        publisher: { "@type": "Organization", name: BRAND_NAME, url: base },
      },
      {
        "@type": "FAQPage",
        "@id": `${base}/${lang}#faq`,
        inLanguage: lang,
        mainEntity: copy.faqs.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };
}

/** FAQPage JSON-LD for a core page; text must match the visible FAQ section. */
export function faqStructuredData(
  locale: Locale,
  path: string,
  faqs: readonly { q: string; a: string }[]
) {
  const lang = locale === "zh" ? "zh" : "en";
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${base}/${lang}${path}#faq`,
    inLanguage: lang,
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/** Site-wide Organization + WebSite graph, rendered once from the layout. */
export function siteStructuredData(locale: Locale) {
  const lang = locale === "zh" ? "zh" : "en";
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${base}/#organization`,
        name: BRAND_NAME,
        url: base,
        logo: {
          "@type": "ImageObject",
          url: `${base}/brand/icon-512.png`,
          width: 512,
          height: 512,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        name: BRAND_NAME,
        url: base,
        inLanguage: ["zh", "en"],
        description:
          lang === "zh"
            ? "中英双语占星与自我探索工具：真实星历星盘、每日运势、合盘与星签。"
            : "Bilingual astrology for self-discovery: real-ephemeris birth charts, daily horoscopes, compatibility and a daily draw.",
        publisher: { "@id": `${base}/#organization` },
      },
    ],
  };
}

/** Article JSON-LD for a Journal entry. */
export function articleStructuredData({
  locale,
  slug,
  title,
  description,
  datePublished,
  section,
}: {
  locale: Locale;
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  section?: string;
}) {
  const lang = locale === "zh" ? "zh" : "en";
  const base = siteUrl();
  const pageUrl = `${base}/${lang}/journal/${slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${pageUrl}#article`,
    headline: title,
    description,
    inLanguage: lang,
    datePublished,
    dateModified: datePublished,
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    image: [`${base}/og/journal-${slug}-${lang}.jpg`],
    articleSection: section,
    author: { "@id": `${base}/#organization` },
    publisher: { "@id": `${base}/#organization` },
  };
}

/** BreadcrumbList JSON-LD; home is prepended automatically. */
export function breadcrumbStructuredData(
  locale: Locale,
  items: { name: string; path: string }[]
) {
  const lang = locale === "zh" ? "zh" : "en";
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${base}/${lang}${item.path}`,
    })),
  };
}

/** Escapes `<` so the JSON-LD payload can never close its script tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
