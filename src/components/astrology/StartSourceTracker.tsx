"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { captureUtmFromUrl, normalizeSource, trackEvent } from "@/lib/analytics";

const SOURCE_LABELS: Record<string, string> = {
  youtube: "YouTube",
  shorts: "YouTube Shorts",
  facebook: "Facebook",
  organic: "Search",
  direct: "Direct",
  referral: "Referral",
};

/** Reads UTM campaign source on the client and records an anonymous visit event. */
export function StartSourceTracker() {
  const t = useTranslations("StartPage");
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const session = captureUtmFromUrl();
      const utm = new URLSearchParams(window.location.search).get("utm_source");
      setSource(normalizeSource(utm));
      trackEvent("start_visit", utm, session?.campaign);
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
