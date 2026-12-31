import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { BRAND_NAME } from "@/lib/brand";
import { SEO_COPY } from "@/lib/seo-copy";

/** Builds locale-accurate canonical, hreflang alternates and social preview tags. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
}): Metadata {
  const lang = locale === "zh" ? "zh" : "en";
  const suffix = path === "" ? "" : path;
  const seo = SEO_COPY[path]?.[lang];
  const finalTitle = seo?.title ?? title;
  const finalDescription = seo?.description ?? description;
  const image = `/og/og-${lang}.png`;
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
