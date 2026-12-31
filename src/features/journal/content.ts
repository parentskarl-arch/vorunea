import { JOURNAL_ENTRIES, type JournalEntry } from "./entries.generated";
import type { Locale } from "@/types";

export type { JournalEntry };

export function getJournalEntries(locale: Locale): JournalEntry[] {
  return JOURNAL_ENTRIES.filter((e) => e.locale === locale && e.kind === "article").sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}

export function getCalendarEntries(locale: Locale): JournalEntry[] {
  return JOURNAL_ENTRIES.filter((e) => e.locale === locale && e.kind === "cosmic-calendar").sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}

export function getEntryBySlug(slug: string, locale: Locale): JournalEntry | undefined {
  return JOURNAL_ENTRIES.find((e) => e.slug === slug && e.locale === locale);
}

export function getAllSlugs(): string[] {
  return [...new Set(JOURNAL_ENTRIES.map((e) => e.slug))];
}

export function getRelatedEntries(entry: JournalEntry): JournalEntry[] {
  const section = entry.body.split(/^##\s+/m).find((s) => s.startsWith("相关文章") || s.startsWith("Related Reads"));
  if (!section) return [];
  const titles = [...section.matchAll(/^-\s+(?:《([^》]+)》|"([^"]+)")/gm)].map((m) => (m[1] || m[2]).trim());
  return titles
    .map((title) => JOURNAL_ENTRIES.find((e) => e.locale === entry.locale && e.title === title))
    .filter((e): e is JournalEntry => Boolean(e));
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
