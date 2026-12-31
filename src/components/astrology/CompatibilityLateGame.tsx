"use client";

import { useState } from "react";
import type { LateGameCopy } from "@/features/compatibility/question";
import { copyText } from "@/lib/web-share";
import { trackEvent } from "@/lib/analytics";

/** A light "guess each other's answer" moment that gives a reason to send the prompt. */
export function CompatibilityLateGame({ copy }: { copy: LateGameCopy }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [guessing, setGuessing] = useState(false);
  const [guessed, setGuessed] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCopy() {
    setNotice(null);
    setError(null);
    const ok = await copyText(copy.share);
    if (ok) {
      trackEvent("share_created", null, null, "compatibility");
      setNotice(copy.copied);
    } else {
      setError(copy.copyFailed);
    }
  }

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
      <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{copy.eyebrow}</p>
      <p className="mt-4 text-sm leading-7 text-[var(--foreground)]">{copy.scene}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {copy.options.map((option, index) => (
          <button
            key={option.label}
            type="button"
            onClick={() => {
              setPicked(index);
              setGuessing(false);
              setGuessed(null);
              setNotice(null);
              setError(null);
            }}
            aria-pressed={picked === index}
            className={`min-h-11 rounded-full border px-4 py-2 text-xs transition-colors ${
              picked === index
                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-soft)]"
                : "border-[var(--border-subtle)] text-[var(--accent-soft)] hover:border-[var(--accent)]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {picked !== null && (
        <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
          <p className="text-sm leading-7 text-[var(--foreground)]">{copy.options[picked].reply}</p>
          {!guessing && guessed === null && (
            <button
              type="button"
              onClick={() => setGuessing(true)}
              className="mt-3 text-xs font-medium text-[var(--accent)] underline-offset-4 hover:underline"
            >
              {copy.next} →
            </button>
          )}
        </div>
      )}

      {guessing && picked !== null && (
        <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
          <p className="text-xs leading-6 text-[var(--muted)]">{copy.next}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {copy.options.map((option, index) => (
              <button
                key={`guess-${option.label}`}
                type="button"
                onClick={() => {
                  setGuessed(index);
                  setGuessing(false);
                }}
                className="min-h-11 rounded-full border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {guessed !== null && picked !== null && (
        <div className="mt-4 rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface-raised)] p-4">
          <p className="text-xs leading-6 text-[var(--accent-soft)]">
            {copy.guessPrompt}
          </p>
          <p className="mt-3 select-text text-sm leading-7 text-[var(--foreground)]">{copy.share}</p>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="mt-3 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {copy.shareButton}
          </button>
          {notice && <p className="mt-2 text-xs text-[var(--accent-soft)]" role="status">{notice}</p>}
          {error && <p className="mt-2 text-xs text-rose-300" role="alert">{error}</p>}
        </div>
      )}
    </section>
  );
}
