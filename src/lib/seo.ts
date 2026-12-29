import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

/** Builds locale-accurate canonical and hreflang alternates for a page path. */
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
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}${suffix}`,
      languages: {
        ...Object.fromEntries(
          routing.locales.map((l) => [l, `/${l}${suffix}`])
        ),
        "x-default": `/en${suffix}`,
      },
    },
    openGraph: { title, description },
  };
}
