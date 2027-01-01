"use client";

import { useEffect, useState } from "react";
import { FEEDBACK_COPY, type FeedbackSurface, type FeedbackVote } from "@/features/feedback/copy";
import { clearVote, feedbackKey, readVote, saveVote } from "@/lib/feedback-store";
import { trackEvent } from "@/lib/analytics";
import type { Locale } from "@/types";

function ThumbIcon({ down = false }: { down?: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={down ? "rotate-180" : undefined}
    >
      <path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3Z" />
      <path d="M7 10l4.5-7a2 2 0 0 1 3.5 1.9L14 9h5.5a2 2 0 0 1 1.9 2.5l-2 7a2 2 0 0 1-1.9 1.5H7" />
    </svg>
  );
}

/**
 * Compact "did this hit home?" control for interpretation surfaces.
 * Anonymous aggregate counters feed content-quality review; the local vote
 * is remembered so the reader can see and revise their own stance.
 */
export function AccuracyFeedback({
  surface,
  content,
  locale,
  className = "",
}: {
  surface: FeedbackSurface;
  content: string;
  locale: Locale;
  className?: string;
}) {
  const copy = FEEDBACK_COPY[locale];
  const key = feedbackKey(surface, content);
  const [vote, setVote] = useState<FeedbackVote | null>(null);
  const [status, setStatus] = useState<"" | "saved" | "updated" | "cleared">("");

  useEffect(() => {
    // Hydration-safe: local vote is only known on the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVote(readVote(key));
    setStatus("");
  }, [key]);

  function choose(next: FeedbackVote) {
    const previous = vote;
    saveVote(key, next);
    setVote(next);
    setStatus(previous && previous !== next ? "updated" : "saved");
    trackEvent(next === "up" ? "feedback_up" : "feedback_down", null, null, surface);
  }

  function undo() {
    clearVote(key);
    setVote(null);
    setStatus("cleared");
  }

  const buttonBase =
    "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors";
  const activeClass = "border-[var(--accent)] bg-[var(--accent)] text-[#0b0f1e]";
  const idleClass =
    "border-[var(--border-subtle)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]";

  return (
    <div
      data-accuracy-feedback={surface}
      className={`border-t border-[var(--border-subtle)] pt-4 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs text-[var(--muted)]">{copy.prompt}</span>
        <button
          type="button"
          aria-pressed={vote === "up"}
          aria-label={copy.up}
          onClick={() => choose("up")}
          className={`${buttonBase} ${vote === "up" ? activeClass : idleClass}`}
        >
          <ThumbIcon />
          {copy.up}
        </button>
        <button
          type="button"
          aria-pressed={vote === "down"}
          aria-label={copy.down}
          onClick={() => choose("down")}
          className={`${buttonBase} ${vote === "down" ? activeClass : idleClass}`}
        >
          <ThumbIcon down />
          {copy.down}
        </button>
        {vote && (
          <button
            type="button"
            onClick={undo}
            className="min-h-11 rounded-full px-2 text-xs text-[var(--muted)] underline-offset-4 hover:text-[var(--accent)] hover:underline"
          >
            {copy.undo}
          </button>
        )}
      </div>
      {(status === "saved" || status === "updated" || status === "cleared") && (
        <p role="status" className="mt-2 text-[11px] text-[var(--accent-soft)]">
          {status === "saved" ? copy.saved : status === "updated" ? copy.updated : copy.cleared}
          <span className="ml-2 text-[var(--muted)]">· {copy.privacy}</span>
        </p>
      )}
    </div>
  );
}
