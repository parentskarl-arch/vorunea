"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { ComputedChart } from "@/features/birth-chart/calculator";
import { getCareerView } from "@/features/birth-chart/career";
import type { CareerAiContent } from "@/features/birth-chart/career-ai";
import {
  buildCareerShareCardQrGeometry,
  buildCareerShareCardSvg,
  careerShareCardQrUrl,
} from "@/features/birth-chart/career-share-card";
import {
  detectShareSupport,
  isInAppBrowser,
  isIOSDevice,
  isTouchDevice,
  jpegFileName,
  sharePng,
  svgToPngAsset,
  triggerDataUrlDownload,
  triggerPngDownload,
  type PngAsset,
} from "@/features/birth-chart/share-image";
import { MOBILE_SAVE_COPY } from "@/features/share/mobile-save";
import { trackEvent } from "@/lib/analytics";
import type { Locale } from "@/types";
import { SharePlatformRow, useShareAudience } from "./SharePlatformRow";
import { AccuracyFeedback } from "./AccuracyFeedback";

const careerViewed = new Set<string>();

/**
 * Lightweight career lens on the existing birth-chart result page.
 * No new route, no homepage/nav change: it reuses the computed chart and the
 * existing share-card rasterisation / platform share pipeline.
 */
export function CareerViewPanel({
  chart,
  locale,
  onAsk,
}: {
  chart: ComputedChart;
  locale: Locale;
  onAsk: (question: string) => void;
}) {
  const t = useTranslations("Share");
  const audience = useShareAudience(locale);
  const ruleView = useMemo(() => getCareerView(chart, locale), [chart, locale]);
  const [ai, setAi] = useState<CareerAiContent | null>(null);
  const view = useMemo(
    () =>
      ai
        ? {
            ...ruleView,
            talent: ai.talent,
            traits: ai.traits,
            pillars: ruleView.pillars.map((p, i) => ({ ...p, note: ai.pillarNotes[i] ?? p.note })),
          }
        : ruleView,
    [ruleView, ai]
  );

  useEffect(() => {
    const controller = new AbortController();
    const profile = {
      birthDate: chart.birthDate,
      birthTime: chart.birthTime ?? undefined,
      placeLabel: chart.placeLabel,
      lat: chart.lat,
      lon: chart.lon,
      locale,
      dstChoice: chart.dstChoice ?? undefined,
    };
    fetch("/api/career/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile }),
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ai?: CareerAiContent } | null) => {
        if (data?.ai && !controller.signal.aborted) {
          setAi(data.ai);
          setAsset(null);
          setPreviewUrl(null);
        }
      })
      .catch(() => {
        // Verified rule view stays visible.
      });
    return () => controller.abort();
  }, [chart.birthDate, chart.birthTime, chart.placeLabel, chart.lat, chart.lon, chart.dstChoice, locale]);
  const [asset, setAsset] = useState<PngAsset | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [touch, setTouch] = useState(false);

  const mobileCopy = MOBILE_SAVE_COPY[locale];
  const fileName = locale === "zh" ? "Vorunea-职场分享卡.png" : "Vorunea-Career-Card.png";
  const albumFileName = jpegFileName(fileName);
  const siteOrigin = typeof window !== "undefined" ? window.location.origin : undefined;
  const cardUrl = careerShareCardQrUrl(locale, siteOrigin);

  useEffect(() => {
    // Hydration-safe: touch capability is only known on the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTouch(isTouchDevice());
    const key = `${chart.birthDate}|${chart.placeLabel}|${locale}`;
    if (!careerViewed.has(key)) {
      careerViewed.add(key);
      trackEvent("career_view");
    }
  }, [chart.birthDate, chart.placeLabel, locale]);

  async function ensurePng(): Promise<PngAsset> {
    if (asset) return asset;
    const svg = buildCareerShareCardSvg({ view, locale, siteOrigin: window.location.origin });
    const next = await svgToPngAsset(svg, buildCareerShareCardQrGeometry(locale, window.location.origin));
    setAsset(next);
    return next;
  }

  async function handleGenerate() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const next = await ensurePng();
      setPreviewUrl(next.previewDataUrl);
      trackEvent("share_created", null, null, "career");
    } catch {
      setError(t("error"));
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveToAlbum() {
    if (!asset) return;
    try {
      if (isInAppBrowser()) {
        setNotice(mobileCopy.longPressOnly);
        return;
      }
      if (isIOSDevice()) {
        if (detectShareSupport(fileName).canShareFiles) {
          const result = await sharePng(asset.blob, fileName, view.ui.cardModalTitle, view.shareCaption, window.location.href);
          if (result === "files") {
            setNotice(mobileCopy.shared);
            return;
          }
          if (result === "cancelled") {
            setNotice(t("cancelled"));
            return;
          }
        }
        setNotice(mobileCopy.longPressOnly);
        return;
      }
      triggerDataUrlDownload(asset.previewDataUrl, albumFileName);
      setNotice(mobileCopy.downloadStarted);
    } catch {
      setError(t("error"));
    }
  }

  async function handleShare() {
    if (!asset) return;
    try {
      const result = await sharePng(asset.blob, fileName, view.ui.cardModalTitle, view.shareCaption, window.location.href);
      if (result === "unsupported") {
        setNotice(t("fallback"));
      } else if (result === "cancelled") {
        setNotice(t("cancelled"));
      }
    } catch {
      setError(t("error"));
    }
  }

  return (
    <section
      id="career-view"
      data-career-view
      className="rounded-3xl border border-[var(--accent)]/35 bg-[var(--surface)] p-6 sm:p-8"
    >
      <p className="text-xs tracking-[0.24em] text-[var(--accent)]">{view.eyebrow}</p>
      <h3 className="mt-2 text-xl font-semibold sm:text-2xl">{view.title}</h3>
      <div className="mt-5 rounded-2xl border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-5 py-4">
        <p className="text-2xl font-semibold text-[var(--accent)]">{view.talent}</p>
      </div>

      {view.unknownNote && (
        <p className="mt-4 text-xs leading-6 text-[var(--accent-soft)]">{view.unknownNote}</p>
      )}

      <h4 className="mt-6 text-sm font-semibold text-[var(--accent)]">{view.ui.traitsTitle}</h4>
      <ul className="mt-3 space-y-2">
        {view.traits.map((trait) => (
          <li
            key={trait}
            className="rounded-xl border border-[var(--border-subtle)] px-4 py-3 text-sm leading-6 text-[var(--muted)]"
          >
            {trait}
          </li>
        ))}
      </ul>

      <h4 className="mt-6 text-sm font-semibold text-[var(--accent)]">{view.ui.pillarsTitle}</h4>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {view.pillars.map((pillar) => (
          <div
            key={pillar.label}
            className="rounded-xl border border-[var(--border-subtle)] p-4"
          >
            <p className="text-xs text-[var(--accent-soft)]">{pillar.label}</p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{pillar.value}</p>
            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{pillar.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60"
        >
          <span aria-hidden="true">↗</span>
          {busy ? t("preparing") : view.ui.generateCard}
        </button>
        <button
          type="button"
          onClick={() => onAsk(view.shareCaption.replace(/ →$/, ""))}
          className="rounded-full border border-[var(--accent)]/50 px-5 py-2.5 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
        >
          {view.ui.askAstrologer}
        </button>
      </div>
      {notice && <p className="mt-2 text-xs text-[var(--accent-soft)]" role="status">{notice}</p>}
      {error && <p className="mt-2 text-xs text-rose-300" role="alert">{error}</p>}
      <AccuracyFeedback
        surface="career_view"
        content={`${view.talent}|${view.traits.join("|")}|${view.pillars.map((p) => p.value).join("|")}`}
        locale={locale}
        className="mt-6"
      />
      <p className="mt-4 text-xs leading-6 text-[var(--muted)]">{view.disclaimer}</p>

      {previewUrl && asset && (
        <div
          className="fixed inset-0 z-50 h-[100dvh] overflow-y-auto overscroll-contain bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-label={view.ui.cardModalTitle}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewUrl(null);
          }}
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-3xl border border-[var(--border-subtle)] bg-[#0B1023] p-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--accent-soft)]">{view.ui.cardModalTitle}</p>
                <button
                  type="button"
                  onClick={() => setPreviewUrl(null)}
                  className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  {t("close")}
                </button>
              </div>
              <div className="mt-3 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={view.ui.cardModalTitle}
                  className="share-preview-img w-auto rounded-2xl border border-[var(--border-subtle)]"
                />
              </div>
              {touch ? (
                <p className="mt-3 rounded-2xl bg-[var(--accent)]/10 px-3 py-2 text-center text-xs font-medium leading-5 text-[var(--accent)]">
                  {mobileCopy.hint}
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => triggerPngDownload(asset.blob, fileName)}
                    className="rounded-full border border-[var(--accent)]/60 px-4 py-2 text-xs text-[var(--accent)]"
                  >
                    {t("save")}
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0b0f1e]"
                  >
                    {t("share")}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveToAlbum}
                    className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--foreground)]"
                  >
                    {t("download")}
                  </button>
                </div>
              )}
              <SharePlatformRow
                audience={audience}
                shareText={view.shareCaption}
                url={cardUrl}
                onSaveImage={handleSaveToAlbum}
                detail="career"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
