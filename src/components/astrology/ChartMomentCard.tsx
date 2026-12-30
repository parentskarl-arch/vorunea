"use client";

import { useState } from "react";
import type { MomentSelection } from "@/features/birth-chart/moment";

interface ChartMomentCardProps {
  selection: MomentSelection;
  onAsk: (question: string) => void;
}

export function ChartMomentCard({ selection, onAsk }: ChartMomentCardProps) {
  const { copy, ui, estimated, sourceLabel } = selection;
  const [picked, setPicked] = useState<number | null>(null);
  const [ownOpen, setOwnOpen] = useState(false);
  const [ownText, setOwnText] = useState("");

  const chosen = picked !== null ? copy.options[picked] : null;

  function submitOwn() {
    const answer = ownText.trim();
    if (!answer) return;
    const question = copy.noneAiPrefix
      .replace("{moment}", copy.moment)
      .replace("{answer}", answer);
    onAsk(question);
  }

  return (
    <section className="rounded-3xl border border-[var(--accent)]/35 bg-[var(--surface)] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{ui.eyebrow}</p>
        <p className="text-[11px] text-[var(--muted)]">
          {sourceLabel}
          {estimated && <span className="ml-1.5 text-[var(--accent-soft)]">≈ {ui.estimatedTag}</span>}
        </p>
      </div>

      <h3 className="mt-4 text-xl font-semibold leading-8 text-[var(--foreground)] sm:text-2xl">
        {copy.question}
      </h3>
      <p className="mt-4 text-sm leading-7 text-[var(--accent-soft)] sm:text-base sm:leading-8">
        {copy.moment}
      </p>

      {estimated && (
        <p className="mt-4 text-xs leading-6 text-[var(--muted)]">{ui.estimatedNote}</p>
      )}

      <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
        <p className="text-sm font-medium text-[var(--foreground)]">{copy.probe}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {copy.options.map((option, index) => (
            <button
              key={option.label}
              type="button"
              onClick={() => {
                setPicked(index);
                setOwnOpen(false);
              }}
              aria-pressed={picked === index}
              className={`min-h-11 rounded-full border px-4 py-2 text-left text-xs leading-5 transition-colors ${
                picked === index
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-soft)]"
                  : "border-[var(--border-subtle)] text-[var(--accent-soft)] hover:border-[var(--accent)]"
              }`}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setOwnOpen((open) => !open);
              setPicked(null);
            }}
            aria-pressed={ownOpen}
            className={`min-h-11 rounded-full border px-4 py-2 text-xs transition-colors ${
              ownOpen
                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-soft)]"
                : "border-[var(--border-subtle)] text-[var(--muted)] hover:border-[var(--accent)]"
            }`}
          >
            {copy.noneLabel}
          </button>
        </div>

        {chosen && (
          <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
            <p className="text-sm leading-7 text-[var(--foreground)]">{chosen.reply}</p>
            <button
              type="button"
              onClick={() => onAsk(chosen.aiQuestion)}
              className="mt-3 text-xs text-[var(--accent)] underline-offset-4 hover:underline"
            >
              {ui.aiAction}
            </button>
          </div>
        )}

        {ownOpen && (
          <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
            <textarea
              value={ownText}
              onChange={(e) => setOwnText(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder={copy.nonePlaceholder}
              className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              disabled={!ownText.trim()}
              onClick={submitOwn}
              className="mt-3 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-50"
            >
              {ui.ownSubmit}
            </button>
          </div>
        )}

        {!chosen && !ownOpen && (
          <p className="mt-4 text-[11px] text-[var(--muted)]">{ui.momentHint}</p>
        )}
      </div>
    </section>
  );
}
