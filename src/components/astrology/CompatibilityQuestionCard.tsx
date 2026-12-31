"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { QuestionCardCopy } from "@/features/compatibility/question";
import { buildCompatibilityQuestionCardSvg } from "@/features/compatibility/question-card";
import {
  svgToPngBlob,
  triggerPngDownload,
} from "@/features/birth-chart/share-image";
import { copyText } from "@/lib/web-share";
import { trackEvent } from "@/lib/analytics";
import type { Locale } from "@/types";
import { SharePlatformRow, useShareAudience } from "./SharePlatformRow";

/**
 * A shareable question card with no score and no birth details, plus a one-tap
 * copy action for sending the line straight to the other person.
 */
export function CompatibilityQuestionCard({
  copy,
  locale,
}: {
  copy: QuestionCardCopy;
  locale: Locale;
}) {
  const t = useTranslations("Share");
  const audience = useShareAudience(locale);
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileName = locale === "zh" ? "vorunea-question-card.png" : "vorunea-question-card-en.png";
  const shareText = `${copy.line} ${copy.invite}`;

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  async function handleSave() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const svg = buildCompatibilityQuestionCardSvg({ copy, locale });
      const blob = pngBlob ?? (await svgToPngBlob(svg));
      setPngBlob(blob);
      triggerPngDownload(blob, fileName);
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(blob);
      });
      trackEvent("share_created", null, null, "compatibility");
      setNotice(t("done"));
    } catch {
      setError(t("error"));
    } finally {
      setBusy(false);
    }
  }

  async function handleCopy() {
    setError(null);
    setNotice(null);
    const ok = await copyText(shareText);
    if (ok) {
      trackEvent("share_created", null, null, "compatibility");
      setNotice(copy.copied);
    } else {
      setError(copy.copyFailed);
    }
  }

  return (
    <section className="rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)] p-6 sm:p-8">
      <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{copy.eyebrow}</p>
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{copy.scene}</p>
      <p className="mt-5 text-xl font-semibold leading-9 text-[var(--foreground)] sm:text-2xl">
        {copy.line}
      </p>
      <p className="mt-3 text-sm leading-7 text-[var(--accent-soft)]">{copy.invite}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
        >
          {copy.copy}
        </button>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={busy}
          className="rounded-full border border-[var(--accent)]/60 px-5 py-2.5 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 disabled:opacity-60"
        >
          {busy ? copy.saving : copy.save}
        </button>
      </div>
      {notice && <p className="mt-3 text-xs text-[var(--accent-soft)]" role="status">{notice}</p>}
      {error && <p className="mt-3 text-xs text-rose-300" role="alert">{error}</p>}
      <p className="mt-3 text-[11px] leading-5 text-[var(--muted)]">{copy.previewHint}</p>

      {previewUrl && pngBlob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={copy.save}
          onClick={(e) => { if (e.target === e.currentTarget) setPreviewUrl(null); }}
        >
          <div className="w-full max-w-sm rounded-3xl border border-[var(--border-subtle)] bg-[#0B1023] p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--accent-soft)]">{copy.save}</p>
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
                alt={copy.save}
                className="max-h-[62vh] w-auto rounded-2xl border border-[var(--border-subtle)]"
              />
            </div>
            <p className="mt-3 text-center text-[11px] leading-5 text-[var(--muted)]">{copy.previewHint}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => triggerPngDownload(pngBlob, fileName)}
                className="rounded-full border border-[var(--accent)]/60 px-3 py-2 text-xs text-[var(--accent)] hover:bg-[var(--accent)]/10"
              >
                {t("download")}
              </button>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="rounded-full bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#0b0f1e]"
              >
                {copy.copy}
              </button>
            </div>
            <SharePlatformRow
              detail="compatibility"
              audience={audience}
              shareText={shareText}
              url={typeof window !== "undefined" ? window.location.href : "https://vorunea.com"}
              onSaveImage={() => triggerPngDownload(pngBlob, fileName)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
