"use client";

import { useEffect, useState } from "react";
import { ACTION_PROMPTS } from "@/features/horoscope/action-prompts";
import { DAILY_UI } from "@/features/horoscope/daily-ui";
import { dateOrdinal } from "@/features/horoscope/calculator";
import { onSignChange, readStoredSign } from "@/lib/sign-preference";
import type { Locale, ZodiacSignId } from "@/types";
import { trackEvent } from "@/lib/analytics";

type Modality = "cardinal" | "fixed" | "mutable";

/**
 * Each sign gets one of the three small challenges through its modality:
 * mutable (adaptable) → splitting the load; cardinal (initiating) → making a
 * move; fixed (steady) → breaking the stall. Without a chosen sign the
 * "today's pick" still rotates deterministically by date.
 */
const MODALITY_CHALLENGE: Record<Modality, number> = { mutable: 0, cardinal: 1, fixed: 2 };

/** Evening check-ins are remembered per day on this device only. */
const STORAGE_KEY = "vorunea.daily-action.v1";

interface DayMemory {
  evening?: number;
}

type MemoryMap = Record<string, DayMemory>;

function readMemory(): MemoryMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: MemoryMap = {};
    for (const [day, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== "object") continue;
      const evening = (value as { evening?: unknown }).evening;
      if (typeof evening === "number" && Number.isInteger(evening) && evening >= 0 && evening < 3) {
        out[day] = { evening };
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeMemory(map: MemoryMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Storage may be unavailable (private mode); the reply still shows for this visit.
  }
}

interface DailyActionPanelProps {
  locale: Locale;
  date: string;
  initialSign?: ZodiacSignId | null;
  modalities?: Record<ZodiacSignId, Modality>;
  signNames?: Record<ZodiacSignId, string>;
}

export function DailyActionPanel({
  locale,
  date,
  initialSign = null,
  modalities,
  signNames,
}: DailyActionPanelProps) {
  const ui = ACTION_PROMPTS[locale];
  const copy = DAILY_UI[locale];
  const [sign, setSign] = useState<ZodiacSignId | null>(initialSign);
  const [evening, setEvening] = useState<number | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!initialSign) {
        const stored = readStoredSign();
        if (stored) setSign(stored);
      }
      const saved = readMemory()[date]?.evening;
      setEvening(typeof saved === "number" ? saved : null);
    });
    const off = onSignChange(setSign);
    return () => {
      cancelAnimationFrame(frame);
      off();
    };
  }, [date, initialSign]);

  const dateLead = ((dateOrdinal(date) % 3) + 3) % 3;
  const signLead = sign && modalities ? MODALITY_CHALLENGE[modalities[sign]] : null;
  const lead = signLead ?? dateLead;
  const leadChallenge = ui.challenges[lead];
  const others = ui.challenges.filter((_, index) => index !== lead);
  const signName = sign && signNames ? signNames[sign] : null;

  function pickEvening(index: number) {
    setEvening(index);
    trackEvent("horoscope_interaction_click", null, null, `evening_${index}`);
    const map = readMemory();
    map[date] = { ...(map[date] ?? {}), evening: index };
    writeMemory(map);
  }

  return (
    <section
      aria-label={ui.title}
      className="mb-6 rounded-3xl border border-[var(--accent)]/35 bg-[var(--surface)] p-5 sm:p-7"
    >
      <h2 className="sr-only">{ui.title}</h2>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{ui.eyebrow}</p>
        <span className="rounded-full border border-[var(--accent)]/40 px-2.5 py-0.5 text-[10px] text-[var(--accent-soft)]">
          {signName ? copy.signPickLabel(signName) : copy.todayPick}
        </span>
      </div>

      <div className="mt-3 rounded-2xl border border-[var(--accent)]/50 bg-[var(--surface-raised)] p-4">
        <p className="text-[10px] tracking-wider text-[var(--accent)]">{leadChallenge.topic}</p>
        <p className="mt-1.5 text-base font-medium leading-6 text-[var(--foreground)] sm:text-lg">
          {leadChallenge.title}
        </p>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{leadChallenge.action}</p>
      </div>

      <details className="group mt-3">
        <summary className="cursor-pointer text-xs text-[var(--accent-soft)] transition-colors hover:text-[var(--accent)]">
          {copy.otherChallenges}
          <span className="ml-2 text-[var(--muted)]">
            {others.map((challenge) => challenge.topic).join(" / ")}
          </span>
        </summary>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {others.map((challenge) => (
            <div
              key={challenge.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)]/60 p-3"
            >
              <p className="text-[10px] tracking-wider text-[var(--accent)]">{challenge.topic}</p>
              <p className="mt-1 text-sm font-medium leading-6 text-[var(--foreground)]">
                {challenge.title}
              </p>
              <p className="mt-1 text-xs leading-6 text-[var(--muted)]">{challenge.action}</p>
            </div>
          ))}
        </div>
      </details>

      <p className="mt-3 text-xs leading-6 text-[var(--muted)]">{ui.colorPlay}</p>

      <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
        <p className="text-sm font-medium text-[var(--accent-soft)]">{ui.eveningQuestion}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ui.eveningOptions.map((option, index) => (
            <button
              key={option.label}
              type="button"
              onClick={() => pickEvening(index)}
              aria-pressed={evening === index}
              className={`min-h-11 rounded-full border px-4 py-2 text-xs transition-colors ${
                evening === index
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-soft)]"
                  : "border-[var(--border-subtle)] text-[var(--accent-soft)] hover:border-[var(--accent)]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        {evening !== null ? (
          <>
            <p className="mt-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-3 text-sm leading-7 text-[var(--foreground)]">
              {ui.eveningOptions[evening].reply}
            </p>
            <p className="mt-2 text-[11px] text-[var(--muted)]">{copy.eveningSaved}</p>
          </>
        ) : (
          <p className="mt-2 text-[11px] text-[var(--muted)]">{ui.noRecordHint}</p>
        )}
      </div>
    </section>
  );
}
