/**
 * Page ids used by the entry / page-view attribution events.
 *
 * Closed list: every route collapses to one of these ids so the event store
 * never sees a real path, article slug or query string. Kept pure so the
 * mapping can be asserted without a browser.
 */

export const PAGE_IDS = [
  "home",
  "daily_draw",
  "horoscope",
  "weekly",
  "monthly",
  "birth_chart",
  "compatibility",
  "astrologer",
  "zodiac",
  "journal",
  "start",
  "cosmic_calendar",
  "other",
] as const;

export type PageId = (typeof PAGE_IDS)[number];

/** Map a locale-prefixed pathname ("/en/horoscope/weekly") to a page id. */
export function pageIdFromPath(pathname: string | null | undefined): PageId {
  const raw = (pathname ?? "/").split("?")[0].split("#")[0];
  const parts = raw.split("/").filter(Boolean);
  const rest = parts[0] === "zh" || parts[0] === "en" ? parts.slice(1) : parts;
  const [first, second] = rest;
  if (!first) return "home";
  switch (first) {
    case "daily-draw":
      return "daily_draw";
    case "horoscope":
      if (second === "weekly") return "weekly";
      if (second === "monthly") return "monthly";
      return "horoscope";
    case "birth-chart":
      return "birth_chart";
    case "compatibility":
      return "compatibility";
    case "ai-astrologer":
      return "astrologer";
    case "zodiac":
      return "zodiac";
    case "journal":
      return "journal";
    case "start":
      return "start";
    case "cosmic-calendar":
      return "cosmic_calendar";
    default:
      return "other";
  }
}
