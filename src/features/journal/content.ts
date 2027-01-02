import { JOURNAL_ENTRIES, type JournalEntry } from "./entries.generated";
import { JOURNAL_AI_OVERRIDES } from "./ai-entries.generated";
import type { Locale } from "@/types";
import { cacheLife } from "next/cache";
import { utcToday } from "@/lib/site-date";

export type { JournalEntry };

/**
 * An entry is public only from its content day onward (UTC). Scheduled
 * articles must stay invisible everywhere (listing pages, article routes,
 * related-reads and the sitemap) until their publish date arrives.
 *
 * The getters below read the current UTC day, an unstable value under
 * `cacheComponents`, so each is a short-lived cached function: pages stay
 * prerenderable, and a scheduled entry joins the site within about a minute
 * of its publish day without waiting for a redeploy.
 */
function isPublished(entry: JournalEntry): boolean {
  return entry.date <= utcToday();
}

function withAiCopy(entry: JournalEntry): JournalEntry {
  const ai = JOURNAL_AI_OVERRIDES[`${entry.locale}|${entry.slug}`];
  return ai ? { ...entry, excerpt: ai.excerpt, body: ai.body } : entry;
}

export async function getJournalEntries(locale: Locale): Promise<JournalEntry[]> {
  "use cache";
  cacheLife("minutes");
  return JOURNAL_ENTRIES.filter((e) => e.locale === locale && e.kind === "article" && isPublished(e))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(withAiCopy);
}

export async function getCalendarEntries(locale: Locale): Promise<JournalEntry[]> {
  "use cache";
  cacheLife("minutes");
  return JOURNAL_ENTRIES.filter((e) => e.locale === locale && e.kind === "cosmic-calendar" && isPublished(e))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(withAiCopy);
}

/** A single entry, or `undefined` before its publish day. */
export async function getEntryBySlug(slug: string, locale: Locale): Promise<JournalEntry | undefined> {
  "use cache";
  cacheLife("minutes");
  const entry = JOURNAL_ENTRIES.find((e) => e.slug === slug && e.locale === locale);
  return entry && isPublished(entry) ? withAiCopy(entry) : undefined;
}

/**
 * Synchronous, prerender-safe existence check (no current-time read). Used
 * to reject unknown slugs with a real 404 before the page awaits anything.
 */
export function journalEntryExists(slug: string, locale: Locale): boolean {
  return JOURNAL_ENTRIES.some((e) => e.slug === slug && e.locale === locale);
}

export function getAllSlugs(): string[] {
  return [...new Set(JOURNAL_ENTRIES.map((e) => e.slug))];
}

export async function getRelatedEntries(entry: JournalEntry): Promise<JournalEntry[]> {
  "use cache";
  cacheLife("minutes");
  const section = entry.body.split(/^##\s+/m).find((s) => s.startsWith("相关文章") || s.startsWith("Related Reads"));
  if (!section) return [];
  const titles = [...section.matchAll(/^-\s+(?:《([^》]+)》|"([^"]+)")/gm)].map((m) => (m[1] || m[2]).trim());
  return titles
    .map((title) => JOURNAL_ENTRIES.find((e) => e.locale === entry.locale && e.title === title))
    .filter((e): e is JournalEntry => e !== undefined && isPublished(e))
    .map(withAiCopy);
}

export interface CalendarSkyItem {
  date: string;
  text: string;
  priority: "high" | "normal";
}

/** Parses the "- **YYYY-MM-DD｜Event**：note" lines from a cosmic calendar entry. */
export function parseCalendarSkyDates(entry: JournalEntry): CalendarSkyItem[] {
  const out: CalendarSkyItem[] = [];
  for (const line of entry.body.split("\n")) {
    const m = line.match(/^-\s+\*\*(\d{4}-\d{2}-\d{2})\s*[｜|]\s*([^*]+)\*\*\s*[：:]\s*(.+)$/);
    if (!m) continue;
    const text = `${m[2].trim()}：${m[3].trim()}`;
    const priority = /新月|满月|食|逆行|New Moon|Full Moon|Eclipse|retrograde/i.test(m[2]) ? "high" : "normal";
    out.push({ date: m[1], text, priority });
  }
  return out;
}
