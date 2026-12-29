/**
 * Privacy-preserving conversion counters.
 *
 * Records only an event name and optional campaign source — never birth dates,
 * times, coordinates, names, IP addresses or cookies. Local counters live in
 * localStorage; aggregate counters can be posted to /api/events for product
 * analytics, with no cross-site tracking.
 */

import { recordLocalEvent } from "./profile-store";

export const EVENT_NAMES = [
  "start_visit",
  "horoscope_daily_visit",
  "horoscope_weekly_visit",
  "horoscope_monthly_visit",
  "chart_generated",
  "reading_generated",
  "compatibility_generated",
  "share_created",
  "profile_saved",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

export const ALLOWED_SOURCES = ["youtube", "shorts", "facebook", "organic", "direct", "referral"] as const;
export type EventSource = (typeof ALLOWED_SOURCES)[number];

export function normalizeSource(raw: string | null | undefined): EventSource {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("shorts") || s.includes("ytshort")) return "shorts";
  if (s.includes("youtube") || s === "yt") return "youtube";
  if (s.includes("facebook") || s === "fb" || s.includes("meta")) return "facebook";
  if (s.includes("google") || s.includes("search") || s.includes("seo")) return "organic";
  if (s.includes("ref")) return "referral";
  return "direct";
}

export function trackEvent(name: EventName, source?: string | null): void {
  recordLocalEvent(name);
  const normalized = source ? normalizeSource(source) : undefined;
  try {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: name, source: normalized }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics must never break a chart calculation.
  }
}
