/**
 * Content-day clock shared by the horoscope pages, their APIs and the sitemap.
 *
 * Vorunea's "today" for daily readings is the UTC calendar day: every reading
 * is computed from the sky at 12:00 UTC of the requested date, and the visible
 * date labels are formatted in UTC. Using one helper keeps the sitemap
 * `lastmod` aligned with the moment a page's content actually changes
 * (00:00 UTC), instead of drifting with the build server's local timezone or a
 * visitor's device date.
 */
export const SITE_CONTENT_TIME_ZONE = "UTC";

/** Current UTC calendar day as YYYY-MM-DD. */
export function utcToday(): string {
  return new Date().toISOString().slice(0, 10);
}

/** RFC 3339 timestamp for 00:00:00 UTC of a YYYY-MM-DD content day. */
export function utcMidnightStamp(date: string): string {
  return `${date}T00:00:00+00:00`;
}
