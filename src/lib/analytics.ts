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
  // Traffic attribution + the two remaining actions from the growth checklist.
  "session_entry",
  "site_view",
  "daily_card_start",
  "astrologer_start",
  "career_view",
  // Personal daily panel: chart-driven horoscope for saved profiles.
  "personal_horoscope_view",
  // Anonymous content-quality signal: "did this reading feel accurate?"
  "feedback_up",
  "feedback_down",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

export const ALLOWED_SOURCES = [
  "youtube",
  "yt_shorts",
  "instagram",
  "tiktok",
  "facebook",
  "pinterest",
  "google",
  "bing",
  "search_other",
  "x",
  "reddit",
  "email",
  "referral_other",
  // Internal / automated verification visits only: append ?utm_source=qa so
  // they never land in "direct" and can be excluded from growth judgements.
  "qa",
  "qr",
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
  "career",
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
  // page ids (entry + page-view attribution)
  "home",
  "zodiac",
  "journal",
  "start",
  "cosmic_calendar",
  "other",
  // accuracy feedback surfaces (content-quality judgement, no free text;
  // daily_card above is reused for the daily draw card)
  "astrologer_reading",
  "astrologer_answer",
  "career_view",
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
 * UTM sources are bucketed into a closed list: the social platforms we post on,
 * the search engines that matter, email, other referrals, and direct.
 * `medium` is only used to split YouTube Shorts out of YouTube
 * (`utm_source=youtube&utm_medium=shorts`).
 */
export function normalizeSource(
  raw: string | null | undefined,
  medium?: string | null | undefined
): EventSource {
  const s = (raw ?? "").toLowerCase().trim();
  const m = (medium ?? "").toLowerCase().trim();
  if (!s) return "direct";
  if (
    s.includes("shorts") ||
    s.includes("ytshort") ||
    ((s.includes("youtube") || s === "yt") && m.includes("shorts"))
  ) {
    return "yt_shorts";
  }
  if (s.includes("youtube") || s === "yt") return "youtube";
  if (s.includes("instagram") || s === "ig") return "instagram";
  if (s.includes("tiktok")) return "tiktok";
  if (s.includes("facebook") || s === "fb" || s.includes("meta")) return "facebook";
  if (s.includes("pinterest") || s === "pin") return "pinterest";
  if (s.includes("google")) return "google";
  if (s.includes("bing") || s.includes("msn")) return "bing";
  if (
    s.includes("duckduckgo") ||
    s.includes("yahoo") ||
    s.includes("search") ||
    s === "seo"
  ) {
    return "search_other";
  }
  // Offline/QR entries: the chart share card carries ?utm_source=qr.
  if (s === "qr" || s === "qrcode" || s === "qr_code") return "qr";
  // Our own checks / automated visits (never real acquisition).
  if (s === "qa" || s === "internal" || s === "test" || s === "staging") return "qa";
  if (s === "x" || s === "x.com" || s.includes("twitter")) return "x";
  if (s.includes("reddit")) return "reddit";
  if (s.includes("email") || s.includes("newsletter") || s.includes("mail")) return "email";
  if (s.includes("referral") || s.includes("partner") || s.includes("linkedin")) {
    return "referral_other";
  }
  return "direct";
}

/**
 * Referrer-host fallback for visits that arrive without any UTM tag
 * (principally Google/Bing results and links shared in posts).
 * Returns null for empty, malformed or same-site referrers so the caller can
 * fall back to the tab session / direct.
 */
export function sourceFromReferrer(referrer: string | null | undefined): EventSource | null {
  if (!referrer) return null;
  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (!host) return null;
  if (host === "vorunea.com" || host.endsWith(".vorunea.com")) return null;
  if (host.endsWith("youtube.com") || host === "youtu.be") return "youtube";
  if (host.endsWith("instagram.com")) return "instagram";
  if (host.endsWith("tiktok.com")) return "tiktok";
  if (host.endsWith("facebook.com") || host === "fb.me" || host === "fb.com") return "facebook";
  if (host.endsWith("pinterest.com") || host === "pin.it" || host.endsWith(".pinterest.com")) return "pinterest";
  if (/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2,3})?$/.test(host)) return "google";
  if (host.endsWith("bing.com")) return "bing";
  if (
    host.endsWith("duckduckgo.com") ||
    host.endsWith("search.yahoo.com") ||
    host.endsWith("yahoo.com") ||
    host.endsWith("ecosia.org") ||
    host.endsWith("search.brave.com")
  ) {
    return "search_other";
  }
  if (host === "x.com" || host === "t.co" || host.endsWith(".twitter.com") || host === "twitter.com") return "x";
  if (host.endsWith("reddit.com")) return "reddit";
  if (host.endsWith("mail.google.com") || host.endsWith("outlook.live.com") || host.endsWith("mail.yahoo.com")) {
    return "email";
  }
  return "referral_other";
}

export function normalizeCampaign(raw: string | null | undefined): string {
  const s = (raw ?? "").trim().toLowerCase();
  return CAMPAIGN_PATTERN.test(s) ? s : NO_CAMPAIGN;
}

/**
 * One campaign label per landing: `utm_campaign` is the series/content id and
 * `utm_content` (optional) is the per-video variant. Both are kept when they
 * fit the 40-char slug ("series_video01"); otherwise the campaign wins.
 */
export function resolveCampaign(
  rawCampaign: string | null | undefined,
  rawContent?: string | null | undefined
): string {
  const c = normalizeCampaign(rawCampaign);
  const k = normalizeCampaign(rawContent);
  if (c === NO_CAMPAIGN && k === NO_CAMPAIGN) return NO_CAMPAIGN;
  if (c === NO_CAMPAIGN) return k;
  if (k === NO_CAMPAIGN) return c;
  const joined = `${c}_${k}`;
  return CAMPAIGN_PATTERN.test(joined) ? joined : c;
}

/**
 * Capture where this visit came from and keep it on the tab session so
 * downstream events (draws, charts, questions) stay attributed.
 *
 * Order: UTM parameters (utm_source/utm_medium/utm_campaign/utm_content), then
 * the external referrer host, otherwise nothing (caller falls back to direct).
 */
export function captureUtmFromUrl(): UtmSession | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const rawSource = params.get("utm_source");
  const rawMedium = params.get("utm_medium");
  const rawCampaign = params.get("utm_campaign");
  const rawContent = params.get("utm_content");
  let session: UtmSession | null = null;
  if (rawSource !== null || rawMedium !== null || rawCampaign !== null || rawContent !== null) {
    session = {
      source: normalizeSource(rawSource, rawMedium),
      campaign: resolveCampaign(rawCampaign, rawContent),
    };
  } else {
    const fromReferrer = sourceFromReferrer(document.referrer);
    if (fromReferrer) session = { source: fromReferrer, campaign: NO_CAMPAIGN };
  }
  if (!session) return null;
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

interface QueuedEvent {
  event: EventName;
  source: string | undefined;
  campaign: string;
  detail: string;
}

/**
 * Events wait a few seconds so a visit's burst ships as one batched request
 * (and, server-side, one coalesced store write) instead of one per event.
 */
const BATCH_DELAY_MS = 6000;
const BATCH_MAX_EVENTS = 16;
const batchQueue: QueuedEvent[] = [];
let batchTimer: ReturnType<typeof setTimeout> | null = null;
let batchHooksBound = false;

function sendBatch(events: QueuedEvent[], viaBeacon: boolean): void {
  if (events.length === 0) return;
  const payload = JSON.stringify({ events });
  try {
    if (viaBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/events", blob)) return;
    }
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics must never break a chart calculation.
  }
}

function flushBatch(viaBeacon = false): void {
  if (batchTimer !== null) {
    clearTimeout(batchTimer);
    batchTimer = null;
  }
  if (batchQueue.length === 0) return;
  const batch = batchQueue.splice(0, BATCH_MAX_EVENTS);
  sendBatch(batch, viaBeacon);
  if (batchQueue.length >= BATCH_MAX_EVENTS) flushBatch(viaBeacon);
  else if (batchQueue.length > 0) scheduleBatchFlush();
}

function scheduleBatchFlush(): void {
  if (batchTimer !== null) return;
  batchTimer = setTimeout(() => flushBatch(false), BATCH_DELAY_MS);
}

function bindBatchHooks(): void {
  if (batchHooksBound || typeof window === "undefined") return;
  batchHooksBound = true;
  window.addEventListener("pagehide", () => flushBatch(true));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushBatch(true);
  });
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
    batchQueue.push({
      event: name,
      source: normalizedSource,
      campaign: normalizedCampaign,
      detail: normalizedDetail,
    });
    bindBatchHooks();
    if (batchQueue.length >= BATCH_MAX_EVENTS) flushBatch(false);
    else scheduleBatchFlush();
  } catch {
    // Analytics must never break a chart calculation.
  }
}
