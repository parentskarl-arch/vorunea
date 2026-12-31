/**
 * Privacy-preserving conversion counters.
 *
 * Records only an event name, coarse campaign source, an optional enum-like
 * detail label (a zodiac id, a share surface, a next-step target…) — never
 * birth dates, times, coordinates, names, free text, IP addresses or cookies.
 * Local counters live in localStorage; aggregate counters can be posted to
 * /api/events for product analytics, with no cross-site tracking.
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
  "birth_chart_start",
  "compatibility_start",
  "article_view",
  "article_to_tool_click",
  "daily_card_view",
  "daily_card_complete",
  // Journey + funnel events (see src/features/metrics/funnels.ts for the口径).
  "daily_card_redraw",
  "horoscope_sign_selected",
  "horoscope_interaction_click",
  "horoscope_history_view",
  "birth_chart_view",
  "chart_to_astrologer",
  "compatibility_view",
  "astrologer_view",
  "astrologer_question",
  "next_step_click",
  "return_visit",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

export const ALLOWED_SOURCES = [
  "youtube",
  "yt_shorts",
  "instagram",
  "tiktok",
  "facebook",
  "pinterest",
  "direct",
] as const;
export type EventSource = (typeof ALLOWED_SOURCES)[number];

/** Only lowercase ASCII slugs are accepted as campaign labels, preventing PII in URLs. */
export const CAMPAIGN_PATTERN = /^[a-z0-9_]{1,40}$/;
export const NO_CAMPAIGN = "none";

/**
 * Detail is a closed enum attached to an event: which sign was picked, which
 * share surface was used, which next step was clicked, which feature was
 * revisited. Anything outside this list collapses to "none", so no free text
 * (and no PII) can ever travel in this field.
 */
export const ALLOWED_DETAILS = [
  "none",
  // share surfaces
  "daily_card",
  "chart",
  "chart_award",
  "compatibility",
  "platform",
  // horoscope interaction (evening check-in index)
  "evening_0",
  "evening_1",
  "evening_2",
  // return visits
  "daily_draw",
  "daily_draw_d1",
  "daily_draw_dn",
  "horoscope",
  "birth_chart",
  "astrologer",
  "compatibility",
  // next-step targets and chart → astrologer hand-off
  "weekly",
  "monthly",
  "cta",
  "question",
  "award",
  // zodiac sign ids
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;
export type EventDetail = (typeof ALLOWED_DETAILS)[number];
export const NO_DETAIL = "none";

export function normalizeDetail(raw: string | null | undefined): string {
  const s = (raw ?? "").trim().toLowerCase();
  return (ALLOWED_DETAILS as readonly string[]).includes(s) ? s : NO_DETAIL;
}

const UTM_SESSION_KEY = "vorunea.utm.v1";

export interface UtmSession {
  source: EventSource;
  campaign: string;
}

/**
 * Five social origins (YouTube Shorts split out) plus direct.
 * Everything else — search engines, referrals, malformed values — is "direct".
 */
export function normalizeSource(raw: string | null | undefined): EventSource {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("shorts") || s.includes("ytshort")) return "yt_shorts";
  if (s.includes("youtube") || s === "yt") return "youtube";
  if (s.includes("instagram") || s === "ig") return "instagram";
  if (s.includes("tiktok")) return "tiktok";
  if (s.includes("facebook") || s === "fb" || s.includes("meta")) return "facebook";
  if (s.includes("pinterest") || s === "pin") return "pinterest";
  return "direct";
}

export function normalizeCampaign(raw: string | null | undefined): string {
  const s = (raw ?? "").trim().toLowerCase();
  return CAMPAIGN_PATTERN.test(s) ? s : NO_CAMPAIGN;
}

/** Capture UTM parameters into the tab session so downstream events stay attributed. */
export function captureUtmFromUrl(): UtmSession | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const rawSource = params.get("utm_source");
  const rawCampaign = params.get("utm_campaign");
  if (rawSource === null && rawCampaign === null) return null;
  const session: UtmSession = {
    source: normalizeSource(rawSource),
    campaign: normalizeCampaign(rawCampaign),
  };
  try {
    window.sessionStorage.setItem(UTM_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Session storage must never break a visit.
  }
  return session;
}

export function readUtmSession(): UtmSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(UTM_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { source?: unknown; campaign?: unknown };
    if (typeof parsed.source !== "string" || typeof parsed.campaign !== "string") return null;
    if (!ALLOWED_SOURCES.includes(parsed.source as EventSource)) return null;
    if (parsed.campaign !== NO_CAMPAIGN && !CAMPAIGN_PATTERN.test(parsed.campaign)) return null;
    return { source: parsed.source as EventSource, campaign: parsed.campaign };
  } catch {
    return null;
  }
}

const startedInTab = new Set<string>();

/**
 * Fires a start-of-flow event at most once per open tab session, so the first
 * form interaction is counted once even if the user keeps typing.
 */
export function trackStartOnce(name: EventName): void {
  if (typeof window === "undefined") return;
  if (startedInTab.has(name)) return;
  startedInTab.add(name);
  trackEvent(name);
}

export function trackEvent(
  name: EventName,
  source?: string | null,
  campaign?: string | null,
  detail?: string | null
): void {
  recordLocalEvent(name);
  const session = readUtmSession();
  const normalizedSource = source ? normalizeSource(source) : session?.source;
  const normalizedCampaign =
    campaign !== undefined ? normalizeCampaign(campaign) : (session?.campaign ?? NO_CAMPAIGN);
  const normalizedDetail = normalizeDetail(detail);
  try {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: name,
        source: normalizedSource,
        campaign: normalizedCampaign,
        detail: normalizedDetail,
      }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics must never break a chart calculation.
  }
}
