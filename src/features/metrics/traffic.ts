/**
 * Traffic-source metrics computed from the anonymous event snapshot.
 *
 * Pure functions only, so scripts/metrics-report.mjs and the acceptance tests
 * derive exactly the same numbers.
 *
 * Counting rules:
 *  - entries = `session_entry` events (one per tab session, on the landing
 *    page). Source order of resolution at capture time: UTM parameters → external
 *    referrer host → direct.
 *  - pageViews = `site_view` events (one per route change).
 *  - conversions = sum of the five key completion events
 *    (daily_card_complete, chart_generated, compatibility_generated,
 *    reading_generated, share_created) attributed to the same source/campaign
 *    through the tab session.
 *  - Campaign labels keep `utm_campaign` and append `utm_content` when both are
 *    present ("series_video01"), so every video gets its own row.
 */

import type { Bilingual, MetricsSnapshot } from "./funnels";

export const SOURCE_LABELS: Record<string, Bilingual> = {
  youtube: { zh: "YouTube 频道/长视频", en: "YouTube" },
  yt_shorts: { zh: "YouTube Shorts", en: "YouTube Shorts" },
  instagram: { zh: "Instagram Reels", en: "Instagram" },
  tiktok: { zh: "TikTok", en: "TikTok" },
  facebook: { zh: "Facebook", en: "Facebook" },
  pinterest: { zh: "Pinterest", en: "Pinterest" },
  google: { zh: "Google 搜索", en: "Google Search" },
  bing: { zh: "Bing 搜索", en: "Bing Search" },
  search_other: { zh: "其他搜索引擎", en: "Other search engines" },
  x: { zh: "X (Twitter)", en: "X (Twitter)" },
  reddit: { zh: "Reddit", en: "Reddit" },
  email: { zh: "邮件 / Newsletter", en: "Email / Newsletter" },
  referral_other: { zh: "其他网站推荐", en: "Other referrals" },
  qr: { zh: "二维码扫码", en: "QR code scan" },
  qa: { zh: "内部验证 / 自动化（不计入增长）", en: "Internal / QA (excluded from growth)" },
  direct: { zh: "直接访问 / 未标记", en: "Direct / untagged" },
};

export const CONVERSION_EVENTS = [
  "daily_card_complete",
  "chart_generated",
  "compatibility_generated",
  "reading_generated",
  "share_created",
] as const;

export const CONVERSION_LABEL: Bilingual = {
  zh: "关键完成事件数（首签+星盘+合盘+AI解读+分享）",
  en: "Key completion events (first draw + chart + compatibility + reading + share)",
};

export interface TrafficSourceRow {
  source: string;
  label: Bilingual;
  entries: number;
  share: number | null;
  pageViews: number;
  conversions: number;
}

export interface TrafficCampaignRow {
  campaign: string;
  entries: number;
  pageViews: number;
  conversions: number;
}

export interface TrafficMetrics {
  hasEntryData: boolean;
  entries: number;
  sources: TrafficSourceRow[];
  campaigns: TrafficCampaignRow[];
  untaggedEntries: number;
  untaggedShare: number | null;
  /** Raw all-event counts by source — the only thing available before session_entry shipped. */
  legacyBySource: Record<string, number>;
}

export function sourceLabel(source: string): Bilingual {
  return SOURCE_LABELS[source] ?? { zh: source, en: source };
}

export function buildTrafficMetrics(s: MetricsSnapshot): TrafficMetrics {
  const es = s.byEventSource ?? {};
  const ec = s.byEventCampaign ?? {};
  const entries = s.byEvent["session_entry"] ?? 0;
  const hasEntryData = entries > 0;

  const sourceNames = new Set<string>();
  for (const key of Object.keys(es)) {
    const source = key.split("|")[1];
    if (source) sourceNames.add(source);
  }
  if (!hasEntryData) {
    for (const source of Object.keys(s.bySource ?? {})) sourceNames.add(source);
  }

  const conversionsForSource = (source: string) =>
    CONVERSION_EVENTS.reduce((sum, event) => sum + (es[`${event}|${source}`] ?? 0), 0);

  const sources: TrafficSourceRow[] = [...sourceNames]
    .map((source) => {
      const entryCount = hasEntryData ? (es[`session_entry|${source}`] ?? 0) : 0;
      return {
        source,
        label: sourceLabel(source),
        entries: entryCount,
        share: hasEntryData && entries > 0 ? entryCount / entries : null,
        pageViews: es[`site_view|${source}`] ?? 0,
        conversions: conversionsForSource(source),
      };
    })
    .filter((row) => row.entries > 0 || row.pageViews > 0 || row.conversions > 0)
    .sort(
      (a, b) =>
        b.entries - a.entries ||
        b.pageViews - a.pageViews ||
        b.conversions - a.conversions ||
        a.source.localeCompare(b.source)
    );

  const campaignNames = new Set<string>();
  for (const key of Object.keys(ec)) {
    const campaign = key.split("|")[1];
    // "none" is reported separately as untagged entries, not as a campaign.
    if (campaign && campaign !== "none") campaignNames.add(campaign);
  }
  const campaigns: TrafficCampaignRow[] = [...campaignNames]
    .map((campaign) => ({
      campaign,
      entries: ec[`session_entry|${campaign}`] ?? 0,
      pageViews: ec[`site_view|${campaign}`] ?? 0,
      conversions: CONVERSION_EVENTS.reduce(
        (sum, event) => sum + (ec[`${event}|${campaign}`] ?? 0),
        0
      ),
    }))
    .filter((row) => row.entries > 0 || row.pageViews > 0 || row.conversions > 0)
    .sort(
      (a, b) =>
        b.entries - a.entries ||
        b.pageViews - a.pageViews ||
        b.conversions - a.conversions ||
        a.campaign.localeCompare(b.campaign)
    );

  const untaggedEntries = hasEntryData ? (ec["session_entry|none"] ?? 0) : 0;

  return {
    hasEntryData,
    entries,
    sources,
    campaigns,
    untaggedEntries,
    untaggedShare: hasEntryData && entries > 0 ? untaggedEntries / entries : null,
    legacyBySource: s.bySource ?? {},
  };
}
