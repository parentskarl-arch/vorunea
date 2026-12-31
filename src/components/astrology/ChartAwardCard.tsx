"use client";

import { useState } from "react";
import {
  buildAwardAiQuestion,
  buildAwardShare,
  type AwardSelection,
} from "@/features/birth-chart/award";
import { buildAwardCardSvg } from "@/features/birth-chart/award-card";
import {
  chartAwardFileName,
  svgToPngBlob,
  triggerPngDownload,
} from "@/features/birth-chart/share-image";
import type { Locale } from "@/types";
import { copyText } from "@/lib/web-share";
import { trackEvent } from "@/lib/analytics";

interface ChartAwardCardProps {
  selection: AwardSelection;
  locale: Locale;
  onAsk: (question: string) => void;
}

export function ChartAwardCard({ selection, locale, onAsk }: ChartAwardCardProps) {
  const { ui, copy, entries } = selection;
  const [picked, setPicked] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const chosen = picked !== null ? entries[picked] : null;
  const shareText = chosen ? buildAwardShare(selection, chosen) : "";

  async function handleCopy() {
    if (!chosen) return;
    setNotice(null);
    setError(null);
    const ok = await copyText(shareText);
    if (ok) {
      trackEvent("share_created", null, null, "chart_award");
      setNotice(ui.copied);
    } else {
      setError(ui.copyFailed);
    }
  }

  async function handleSave() {
    if (!chosen) return;
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const svg = buildAwardCardSvg({ selection, entry: chosen, locale });
      const blob = await svgToPngBlob(svg);
      triggerPngDownload(blob, chartAwardFileName(locale));
      trackEvent("share_created", null, null, "chart_award");
      setNotice(ui.saved);
    } catch {
      setError(ui.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border border-[var(--accent)]/35 bg-[var(--surface)] p-6 sm:p-8">
      <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{ui.eyebrow}</p>
      <h3 className="mt-4 text-xl font-semibold leading-8 text-[var(--foreground)] sm:text-2xl">
        {ui.prompt}
      </h3>

      <p className="mt-3 text-[11px] leading-5 text-[var(--muted)]">{ui.altHint}</p>

      <div className="mt-4 space-y-2">
        {entries.map((entry, index) => (
          <button
            key={entry.title}
            type="button"
            disabled={busy}
            onClick={() => {
              setPicked(index);
              setNotice(null);
              setError(null);
            }}
            aria-pressed={picked === index}
            className={`flex w-full min-h-12 flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm leading-6 transition-colors disabled:opacity-60 ${
              picked === index
                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-soft)]"
                : "border-[var(--border-subtle)] text-[var(--foreground)] hover:border-[var(--accent)]"
            }`}
          >
            <span>{entry.title}</span>
            {index === 0 && (
              <span className="shrink-0 rounded-full border border-[var(--accent)]/40 px-2.5 py-0.5 text-[10px] text-[var(--accent)]">
                {ui.recommendedTag}
              </span>
            )}
          </button>
        ))}
      </div>

      {chosen && (
        <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4 sm:p-5">
          <p className="text-[11px] tracking-[0.18em] text-[var(--accent)]">{ui.citationLabel}</p>
          <p className="mt-2 text-sm leading-7 text-[var(--foreground)]">{chosen.citation}</p>
          <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{copy.response}</p>

          <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
            <p className="text-[11px] text-[var(--muted)]">{ui.shareLabel}</p>
            <p className="mt-2 select-text text-sm leading-7 text-[var(--accent-soft)]">{shareText}</p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
            >
              {ui.copyButton}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSave()}
              className="rounded-full border border-[var(--accent)]/60 px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/10 disabled:opacity-60"
            >
              {ui.saveButton}
            </button>
            <button
              type="button"
              onClick={() => {
                trackEvent("chart_to_astrologer", null, null, "award");
                onAsk(buildAwardAiQuestion(selection, chosen));
              }}
              className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
            >
              {ui.askAi}
            </button>
          </div>

          {notice && <p className="mt-3 text-xs text-[var(--accent-soft)]" role="status">{notice}</p>}
          {error && <p className="mt-3 text-xs text-rose-300" role="alert">{error}</p>}
          <p className="mt-3 text-[11px] text-[var(--muted)]">{ui.disclaimer}</p>
        </div>
      )}
    </section>
  );
}
