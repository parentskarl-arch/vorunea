import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { BRAND_NAME } from "@/lib/brand";
import { SEO_COPY } from "@/lib/seo-copy";

/**
 * Routes that ship their own 1200x630 Open Graph card (see
 * scripts/build-og-images.mjs). The card path mirrors the route slug:
 * `/birth-chart` → `/og/birth-chart-zh.jpg`.
 */
const PAGE_OG_SLUGS = new Set([
  "/birth-chart",
  "/horoscope",
  "/horoscope/weekly",
  "/horoscope/monthly",
  "/compatibility",
  "/daily-draw",
  "/ai-astrologer",
  "/zodiac",
  "/journal",
  "/cosmic-calendar",
]);

/** Public path of a generated per-page OG image. */
export function ogImagePath(slug: string, lang: "zh" | "en"): string {
  return `/og/${slug}-${lang}.jpg`;
}

/** Builds locale-accurate canonical, hreflang alternates and social preview tags. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image: imageOverride,
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  /** Optional per-page OG image (e.g. zodiac sign or journal article cards). */
  image?: string;
}): Metadata {
  const lang = locale === "zh" ? "zh" : "en";
  const suffix = path === "" ? "" : path;
  const seo = SEO_COPY[path]?.[lang];
  const finalTitle = seo?.title ?? title;
  const finalDescription = seo?.description ?? description;
  const slug = suffix.slice(1).replace(/\//g, "-");
  const image =
    imageOverride ?? (PAGE_OG_SLUGS.has(suffix) ? ogImagePath(slug, lang) : `/og/og-${lang}.png`);
  return {
    title: finalTitle,
    description: finalDescription,
    alternates: {
      canonical: `/${lang}${suffix}`,
      languages: {
        ...Object.fromEntries(
          routing.locales.map((l) => [l, `/${l}${suffix}`])
        ),
        "x-default": `/en${suffix}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: BRAND_NAME,
      url: `/${lang}${suffix}`,
      title: finalTitle,
      description: finalDescription,
      locale: lang === "zh" ? "zh_CN" : "en_US",
      alternateLocale: [lang === "zh" ? "en_US" : "zh_CN"],
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: finalTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: [image],
    },
  };
}
