"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { ComputedChart } from "@/features/birth-chart/calculator";
import type { ChartInterpretation } from "@/features/birth-chart/interpretation";
import { buildShareCardQrGeometry, buildShareCardSvg } from "@/features/birth-chart/share-card";
import {
  detectShareSupport,
  isInAppBrowser,
  isIOSDevice,
  isTouchDevice,
  jpegFileName,
  shareFileName,
  sharePng,
  svgToPngAsset,
  triggerDataUrlDownload,
  triggerPngDownload,
  type PngAsset,
} from "@/features/birth-chart/share-image";
import { MOBILE_SAVE_COPY } from "@/features/share/mobile-save";
import type { Locale } from "@/types";
import { trackEvent } from "@/lib/analytics";
import { SharePlatformRow, useShareAudience } from "./SharePlatformRow";

export function ShareChartButtons({
  chart,
  reading,
  locale,
}: {
  chart: ComputedChart;
  reading: ChartInterpretation;
  locale: Locale;
}) {
  const t = useTranslations("Share");
  const tZodiac = useTranslations("Zodiac.names");
  const audience = useShareAudience(locale);
  const [asset, setAsset] = useState<PngAsset | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "share" | null>(null);
  const [touch, setTouch] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mobileCopy = MOBILE_SAVE_COPY[locale];
  const fileName = shareFileName(locale);
  const albumFileName = jpegFileName(fileName);
  const sunText = `${tZodiac(chart.sunSign)}${chart.sunSignEstimated ? " ≈" : ""}`;
  const moonText = `${tZodiac(chart.moonSign)}${chart.timeUnknown ? " ≈" : ""}`;
  const shareText = locale === "zh"
    ? `我的 Vorunea 出生星盘：太阳${sunText} · 月亮${moonText}${chart.risingSign ? ` · 上升${tZodiac(chart.risingSign)}` : ""}。${reading.summary}`
    : `My Vorunea birth chart: Sun in ${sunText} · Moon in ${moonText}${chart.risingSign ? ` · Ascendant in ${tZodiac(chart.risingSign)}` : ""}. ${reading.summary}`;

  useEffect(() => {
    setTouch(isTouchDevice());
  }, []);

  async function ensurePng(): Promise<PngAsset> {
    if (asset) return asset;
    const siteOrigin = typeof window !== "undefined" ? window.location.origin : undefined;
    const svg = buildShareCardSvg({
      chart,
      reading,
      locale,
      siteOrigin,
    });
    // The QR is composited onto the PNG canvas too, so it survives WebViews
    // that fail to rasterise long paths from the SVG.
    const next = await svgToPngAsset(svg, buildShareCardQrGeometry(locale, siteOrigin));
    setAsset(next);
    return next;
  }

  async function handleSave() {
    setBusy("save");
    setError(null);
    setNotice(null);
    try {
      const next = await ensurePng();
      // The preview is a compact JPEG data: URL so phones can long-press to
      // save it (blob: URLs are not long-press savable, and a PNG data: URL
      // crosses the ~1 MB base64 limit Huawei Browser enforces).
      setPreviewUrl(next.previewDataUrl);
      if (touch) {
        // A download link on a phone goes to Files/Downloads, not Photos:
        // keep the preview up and explain long-press / share sheet instead.
        setNotice(mobileCopy.longPressOnly);
      } else {
        triggerPngDownload(next.blob, fileName);
        setNotice(t("done"));
      }
      trackEvent("share_created", null, null, "chart");
    } catch {
      setError(t("error"));
    } finally {
      setBusy(null);
    }
  }

  async function handleSaveToAlbum() {
    if (!asset) return;
    setBusy("share");
    setError(null);
    setNotice(null);
    try {
      if (isInAppBrowser()) {
        // WeChat-style webviews block downloads and have no usable share
        // sheet; the preview is a data: URL, so long-press is the working path.
        setNotice(mobileCopy.longPressOnly);
        return;
      }
      if (isIOSDevice()) {
        // iOS share sheet has a built-in “Save Image” action that lands in Photos.
        if (detectShareSupport(fileName).canShareFiles) {
          const result = await sharePng(asset.blob, fileName, t("title"), shareText, window.location.href);
          if (result === "files") {
            setNotice(mobileCopy.shared);
            return;
          }
          if (result === "cancelled") {
            setNotice(t("cancelled"));
            return;
          }
        }
        // data:/blob: downloads never reach the iOS photo library; the preview
        // (JPEG data: URL) is long-press savable in Safari, so point there.
        setNotice(mobileCopy.longPressOnly);
        return;
      }
      // Android / HarmonyOS browsers: blob: URL downloads are silently dropped
      // by Huawei Browser on HarmonyOS (ArkWeb), so download the compact JPEG
      // straight from its data: URL instead. Synchronous click inside the
      // handler keeps the user gesture active.
      triggerDataUrlDownload(asset.previewDataUrl, albumFileName);
      setNotice(mobileCopy.downloadStarted);
    } catch {
      setError(t("error"));
    } finally {
      setBusy(null);
    }
  }

  async function handleShare() {
    setBusy("share");
    setError(null);
    setNotice(null);
    try {
      const next = await ensurePng();
      const result = await sharePng(next.blob, fileName, t("title"), shareText, window.location.href);
      if (result === "unsupported") {
        setPreviewUrl(next.previewDataUrl);
        setNotice(t("fallback"));
      } else if (result === "cancelled") {
        setNotice(t("cancelled"));
      }
    } catch {
      setError(t("error"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={busy !== null}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/60 px-4 py-2 text-xs font-medium text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 disabled:opacity-60"
        >
          <span aria-hidden="true">↓</span>
          {busy === "save" ? t("preparing") : t("save")}
        </button>
        <button
          type="button"
          onClick={handleShare}
          disabled={busy !== null}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60"
        >
          <span aria-hidden="true">↗</span>
          {busy === "share" ? t("preparing") : t("share")}
        </button>
      </div>

      {notice && <p className="mt-2 text-xs text-[var(--accent-soft)]" role="status">{notice}</p>}
      {error && <p className="mt-2 text-xs text-rose-300" role="alert">{error}</p>}

      {previewUrl && asset && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-label={t("title")}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewUrl(null);
          }}
        >
          <div
            className="flex min-h-full items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewUrl(null);
            }}
          >
            <div className="w-full max-w-sm rounded-3xl border border-[var(--border-subtle)] bg-[#0B1023] p-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--accent-soft)]">{t("title")}</p>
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
                  alt={t("title")}
                  className="share-preview-img w-auto rounded-2xl border border-[var(--border-subtle)]"
                />
              </div>
              {touch ? (
                <p
                  data-mobile-save-hint
                  className="mt-3 rounded-2xl bg-[var(--accent)]/10 px-3 py-2 text-center text-xs font-medium leading-5 text-[var(--accent)]"
                >
                  {mobileCopy.hint}
                </p>
              ) : (
                <p className="mt-3 text-center text-[11px] leading-5 text-[var(--muted)]">
                  {t("previewHint")}
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {touch ? (
                  <>
                    <button
                      type="button"
                      onClick={handleSaveToAlbum}
                      disabled={busy !== null}
                      className="rounded-full bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#0b0f1e] disabled:opacity-60"
                    >
                      {mobileCopy.album}
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerDataUrlDownload(asset.previewDataUrl, albumFileName)}
                      className="rounded-full border border-[var(--accent)]/60 px-3 py-2 text-xs text-[var(--accent)] hover:bg-[var(--accent)]/10"
                    >
                      {t("download")}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => triggerPngDownload(asset.blob, fileName)}
                      className="rounded-full border border-[var(--accent)]/60 px-3 py-2 text-xs text-[var(--accent)] hover:bg-[var(--accent)]/10"
                    >
                      {t("download")}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      disabled={busy !== null}
                      className="rounded-full bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#0b0f1e] disabled:opacity-60"
                    >
                      {t("shareNative")}
                    </button>
                  </>
                )}
              </div>
              <SharePlatformRow
                detail="chart"
                audience={audience}
                shareText={shareText}
                url={typeof window !== "undefined" ? window.location.href : "https://vorunea.com"}
                onSaveImage={() => {
                  if (touch) void handleSaveToAlbum();
                  else triggerPngDownload(asset.blob, fileName);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
