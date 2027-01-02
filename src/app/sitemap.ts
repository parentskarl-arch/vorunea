import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { routing } from "@/i18n/routing";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { getAllSlugs, getCalendarEntries, getEntryBySlug, getJournalEntries } from "@/features/journal/content";
import { PAIR_IDS } from "@/features/compatibility/pairs";
import { PLACEMENT_IDS } from "@/features/planets/placements";
import type { Locale } from "@/types";
import { utcMidnightStamp, utcToday } from "@/lib/site-date";

/** Bump when copy or layout of the evergreen landing pages changes. */
const EVERGREEN_REVISED = "2027-01-02";
/** Stable revision date for the terms page. */
const LEGAL_REVISED = "2026-12-29";
/** Privacy policy was revised when the optional compatibility invite link was documented. */
const PRIVACY_REVISED = "2027-01-01";

/**
 * Content days are UTC calendar days (see src/lib/site-date.ts): readings are
 * computed at 12:00 UTC and visible dates are formatted in UTC. Every lastmod
 * below is therefore stamped as 00:00:00+00:00 of its content day, so
 * crawlers see the page change at the same instant its text changes,
 * regardless of the build server's or visitor's local timezone.
 */

/** Monday of the ISO week containing `date` (YYYY-MM-DD). */
function mondayOf(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const weekday = (d.getUTCDay() + 6) % 7; // Monday = 0
  d.setUTCDate(d.getUTCDate() - weekday);
  return d.toISOString().slice(0, 10);
}

/**
 * Cached with a short revalidation window: the sitemap must only list pages
 * that are actually live right now. Scheduled articles (filtered by the
 * journal content layer until their publish date) join it within minutes of
 * their publish day, without waiting for a redeploy.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("minutes");
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
  const today = utcToday();
  const weekStart = mondayOf(today);
  const monthStart = `${today.slice(0, 7)}-01`;

  async function latestDate(lang: Locale, kind: "article" | "calendar"): Promise<string> {
    const entries = kind === "article" ? await getJournalEntries(lang) : await getCalendarEntries(lang);
    return entries[0]?.date ?? today;
  }

  // Listing pages follow their newest visible entry (scheduled articles are
  // filtered by the journal content layer until their publish day).
  const latest: Record<Locale, { article: string; calendar: string }> = {
    zh: { article: await latestDate("zh", "article"), calendar: await latestDate("zh", "calendar") },
    en: { article: await latestDate("en", "article"), calendar: await latestDate("en", "calendar") },
  };

  const paths: Array<{
    path: string;
    lastModified: string;
    changeFrequency: "daily" | "weekly" | "monthly";
    priority: number;
  }> = [
    { path: "", lastModified: today, changeFrequency: "daily", priority: 1 },
    { path: "/horoscope", lastModified: today, changeFrequency: "daily", priority: 0.8 },
    { path: "/horoscope/weekly", lastModified: weekStart, changeFrequency: "weekly", priority: 0.7 },
    { path: "/horoscope/monthly", lastModified: monthStart, changeFrequency: "monthly", priority: 0.7 },
    // Per-sign daily / weekly / monthly long-tail pages.
    ...ZODIAC_ORDER.map((sign) => ({
      path: `/horoscope/${sign}`,
      lastModified: today,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...ZODIAC_ORDER.map((sign) => ({
      path: `/horoscope/weekly/${sign}`,
      lastModified: weekStart,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...ZODIAC_ORDER.map((sign) => ({
      path: `/horoscope/monthly/${sign}`,
      lastModified: monthStart,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { path: "/daily-draw", lastModified: today, changeFrequency: "daily", priority: 0.8 },
    { path: "/birth-chart", lastModified: EVERGREEN_REVISED, changeFrequency: "weekly", priority: 0.9 },
    { path: "/ai-astrologer", lastModified: EVERGREEN_REVISED, changeFrequency: "weekly", priority: 0.7 },
    { path: "/compatibility", lastModified: EVERGREEN_REVISED, changeFrequency: "weekly", priority: 0.7 },
    { path: "/compatibility/pairs", lastModified: EVERGREEN_REVISED, changeFrequency: "monthly", priority: 0.7 },
    ...PAIR_IDS.map((pair) => ({
      path: `/compatibility/${pair}`,
      lastModified: EVERGREEN_REVISED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { path: "/zodiac", lastModified: EVERGREEN_REVISED, changeFrequency: "weekly", priority: 0.7 },
    ...ZODIAC_ORDER.map((sign) => ({
      path: `/zodiac/${sign}`,
      lastModified: EVERGREEN_REVISED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    { path: "/planets", lastModified: EVERGREEN_REVISED, changeFrequency: "monthly", priority: 0.7 },
    ...PLACEMENT_IDS.map((placement) => ({
      path: `/planets/${placement}`,
      lastModified: EVERGREEN_REVISED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { path: "/journal", lastModified: today, changeFrequency: "weekly", priority: 0.7 },
    { path: "/cosmic-calendar", lastModified: today, changeFrequency: "weekly", priority: 0.7 },
    { path: "/start", lastModified: EVERGREEN_REVISED, changeFrequency: "weekly", priority: 0.5 },
    { path: "/privacy", lastModified: PRIVACY_REVISED, changeFrequency: "monthly", priority: 0.3 },
    { path: "/terms", lastModified: LEGAL_REVISED, changeFrequency: "monthly", priority: 0.3 },
  ];

  const staticEntries: MetadataRoute.Sitemap = routing.locales.flatMap((locale) => {
    const lang: Locale = locale === "zh" ? "zh" : "en";
    return paths.map((entry) => {
      // Home / horoscope / daily-draw change every day; journal and calendar
      // indexes follow the newest entry; everything else keeps its revision date.
      let lastModified = entry.lastModified;
      if (entry.path === "/journal") lastModified = latest[lang].article;
      if (entry.path === "/cosmic-calendar") lastModified = latest[lang].calendar;
      return {
        url: `${base}/${locale}${entry.path}`,
        lastModified: utcMidnightStamp(lastModified),
        changeFrequency: entry.changeFrequency,
        priority: entry.priority,
        alternates: {
          languages: {
            ...Object.fromEntries(
              routing.locales.map((l) => [l, `${base}/${l}${entry.path}`])
            ),
            "x-default": `${base}/en${entry.path}`,
          },
        },
      };
    });
  });

  // Journal articles and monthly sky notes: one entry per locale with that
  // locale's own publish date. Scheduled entries stay out until their day.
  const journalEntries: MetadataRoute.Sitemap = [];
  for (const locale of routing.locales) {
    const lang: Locale = locale === "zh" ? "zh" : "en";
    for (const slug of getAllSlugs()) {
      const entry = await getEntryBySlug(slug, lang);
      if (!entry) continue;
      journalEntries.push({
        url: `${base}/${locale}/journal/${slug}`,
        lastModified: utcMidnightStamp(entry.date),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: {
            ...Object.fromEntries(
              routing.locales.map((l) => [l, `${base}/${l}/journal/${slug}`])
            ),
            "x-default": `${base}/en/journal/${slug}`,
          },
        },
      });
    }
  }

  return [...staticEntries, ...journalEntries];
}
