"use client";

import { useState } from "react";
import { ACTION_PROMPTS } from "@/features/horoscope/action-prompts";
import { dateOrdinal } from "@/features/horoscope/calculator";
import type { Locale } from "@/types";

interface DailyActionPanelProps {
  locale: Locale;
  date: string;
}

export function DailyActionPanel({ locale, date }: DailyActionPanelProps) {
  const ui = ACTION_PROMPTS[locale];
  const lead = ((dateOrdinal(date) % 3) + 3) % 3;
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <section className="mb-8 rounded-3xl border border-[var(--accent)]/35 bg-[var(--surface)] p-6 sm:p-8">
      <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{ui.eyebrow}</p>
      <h2 className="mt-3 text-xl font-semibold leading-8 text-[var(--foreground)] sm:text-2xl">
        {ui.title}
      </h2>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {ui.challenges.map((challenge, index) => (
          <div
            key={challenge.title}
            className={`rounded-2xl border p-4 ${
              lead === index
                ? "border-[var(--accent)]/60 bg-[var(--surface-raised)]"
                : "border-[var(--border-subtle)] bg-[var(--surface-raised)]/60"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] tracking-wider text-[var(--accent)]">{challenge.topic}</p>
              {lead === index && (
                <span className="rounded-full border border-[var(--accent)]/40 px-2 py-0.5 text-[10px] text-[var(--accent-soft)]">
                  {locale === "zh" ? "今日推荐" : "Today's pick"}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm font-medium leading-6 text-[var(--foreground)]">
              {challenge.title}
            </p>
            <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{challenge.action}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-6 text-[var(--muted)]">{ui.colorPlay}</p>

      <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
        <p className="text-sm font-medium text-[var(--accent-soft)]">{ui.eveningQuestion}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ui.eveningOptions.map((option, index) => (
            <button
              key={option.label}
              type="button"
              onClick={() => setPicked(index)}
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
        {picked !== null ? (
          <p className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4 text-sm leading-7 text-[var(--foreground)]">
            {ui.eveningOptions[picked].reply}
          </p>
        ) : (
          <p className="mt-3 text-[11px] text-[var(--muted)]">{ui.noRecordHint}</p>
        )}
      </div>
    </section>
  );
}
