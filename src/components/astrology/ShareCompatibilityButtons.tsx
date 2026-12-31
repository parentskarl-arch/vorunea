"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { CompatibilityMetrics } from "@/features/compatibility/calculator";
import type { CompatibilityReading } from "@/features/compatibility/interpretation";
import { buildCompatibilityShareCardSvg } from "@/features/compatibility/share-card";
import {
  compatibilityFileName,
  isTouchDevice,
  sharePng,
  svgToPngBlob,
  triggerPngDownload,
} from "@/features/birth-chart/share-image";
import { MOBILE_SAVE_COPY } from "@/features/share/mobile-save";
import type { Locale } from "@/types";
import { trackEvent } from "@/lib/analytics";
import { SharePlatformRow, useShareAudience } from "./SharePlatformRow";

/** Privacy-safe download/share for compatibility results: no birth dates, times or places. */
export function ShareCompatibilityButtons({
  metrics,
  reading,
  locale,
}: {
  metrics: CompatibilityMetrics;
  reading: CompatibilityReading;
  locale: Locale;
}) {
  const t = useTranslations("Share");
  const audience = useShareAudience(locale);
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "share" | null>(null);
  const [touch, setTouch] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mobileCopy = MOBILE_SAVE_COPY[locale];
  const fileName = compatibilityFileName(locale);
  const shareText = locale === "zh"
    ? `我的 Vorunea 爱情合盘：${reading.headline}，共振指数 ${metrics.score}/100（规则指标，不预测关系结果）。${metrics.estimated ? "含当地中午 12:00 估算。" : ""}`
    : `My Vorunea synastry: ${reading.headline}, resonance index ${metrics.score}/100 (rule index, not a relationship forecast).${metrics.estimated ? " Includes local noon (12:00) estimates." : ""}`;

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  useEffect(() => { setTouch(isTouchDevice()); }, []);

  async function ensurePng(): Promise<Blob> {
    if (pngBlob) return pngBlob;
    const svg = buildCompatibilityShareCardSvg({ metrics, reading, locale });
    const blob = await svgToPngBlob(svg);
    setPngBlob(blob);
    return blob;
  }

  function openPreview(blob: Blob) {
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(blob);
    });
  }

  async function handleSave() {
    setBusy("save");
    setError(null);
    setNotice(null);
    try {
      const blob = await ensurePng();
      openPreview(blob);
      if (touch) {
        // Phones save downloads to Files/Downloads, not Photos.
        setNotice(mobileCopy.longPressOnly);
      } else {
        triggerPngDownload(blob, fileName);
        setNotice(t("done"));
      }
      trackEvent("share_created", null, null, "compatibility");
    } catch {
      setError(t("error"));
    } finally {
      setBusy(null);
    }
  }

  async function handleSaveToAlbum() {
    if (!pngBlob) return;
    setBusy("share");
    setError(null);
    setNotice(null);
    try {
      const result = await sharePng(pngBlob, fileName, t("title"), shareText, window.location.href);
      if (result === "files") setNotice(mobileCopy.shared);
      else if (result === "cancelled") setNotice(t("cancelled"));
      else setNotice(mobileCopy.longPressOnly);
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
      const blob = await ensurePng();
      const result = await sharePng(
        blob,
        fileName,
        t("title"),
        shareText,
        typeof window !== "undefined" ? window.location.href : ""
      );
      if (result === "cancelled") setNotice(t("cancelled"));
      else if (result === "unsupported") setNotice(t("fallback"));
      else setNotice(t("done"));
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

      {previewUrl && pngBlob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t("title")}
          onClick={(e) => { if (e.target === e.currentTarget) setPreviewUrl(null); }}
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
                className="max-h-[62vh] w-auto rounded-2xl border border-[var(--border-subtle)]"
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
              <p className="mt-3 text-center text-[11px] leading-5 text-[var(--muted)]">{t("previewHint")}</p>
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
                    onClick={() => triggerPngDownload(pngBlob, fileName)}
                    className="rounded-full border border-[var(--accent)]/60 px-3 py-2 text-xs text-[var(--accent)] hover:bg-[var(--accent)]/10"
                  >
                    {t("download")}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => triggerPngDownload(pngBlob, fileName)}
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
              detail="compatibility"
              audience={audience}
              shareText={shareText}
              url={typeof window !== "undefined" ? window.location.href : "https://vorunea.com"}
              onSaveImage={() => {
                if (touch) void handleSaveToAlbum();
                else triggerPngDownload(pngBlob, fileName);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
