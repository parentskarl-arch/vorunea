"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { captureUtmFromUrl, normalizeSource, readUtmSession, trackEvent } from "@/lib/analytics";

const SOURCE_LABELS: Record<string, string> = {
  youtube: "YouTube",
  yt_shorts: "YouTube Shorts",
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  pinterest: "Pinterest",
  google: "Google",
  bing: "Bing",
  search_other: "Search",
  x: "X",
  reddit: "Reddit",
  email: "Email",
  referral_other: "Referral",
  qr: "QR code",
  qa: "Internal QA",
  direct: "Direct",
};

/** Reads UTM campaign source on the client and records an anonymous visit event. */
export function StartSourceTracker() {
  const t = useTranslations("StartPage");
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      captureUtmFromUrl();
      const session = readUtmSession();
      setSource(normalizeSource(session?.source ?? "direct"));
      trackEvent("start_visit", null, undefined);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!source) return null;
  return (
    <p className="text-xs tracking-wider text-[var(--accent-soft)]">
      {t("sourceLabel")}: {t("sourceDetected", { source: SOURCE_LABELS[source] ?? source })}
    </p>
  );
}
