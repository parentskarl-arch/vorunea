import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { getAllSlugs } from "@/features/journal/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
  const paths = [
    "",
    "/horoscope",
    "/horoscope/weekly",
    "/horoscope/monthly",
    "/daily-draw",
    "/birth-chart",
    "/ai-astrologer",
    "/compatibility",
    "/zodiac",
    "/journal",
    "/cosmic-calendar",
    ...getAllSlugs().map((slug) => `/journal/${slug}`),
    "/start",
    "/privacy",
    "/terms",
    ...ZODIAC_ORDER.map((sign) => `/zodiac/${sign}`),
  ];
  const now = new Date();
  return routing.locales.flatMap((locale) =>
    paths.map((path) => ({
      url: `${base}/${locale}${path}`,
      lastModified: now,
      changeFrequency: path === "" || path === "/horoscope" ? "daily" : "weekly",
      priority: path === "" ? 1 : path === "/birth-chart" ? 0.9 : 0.7,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, `${base}/${l}${path}`])
        ),
      },
    }))
  );
}
