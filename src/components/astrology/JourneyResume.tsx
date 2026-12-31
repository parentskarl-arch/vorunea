"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/types";
import { trackEvent } from "@/lib/analytics";
import { readJourney } from "@/lib/journey-store";
import { nextStepHref, pickNextStep, type NextStep } from "@/features/journey/next-step";
import { JOURNEY_UI } from "@/features/journey/copy";

/**
 * Home-page strip that only appears once this device has completed at least
 * one step in the spine. It turns the homepage from a menu into a place that
 * remembers where the visitor stopped and offers the next step.
 */
export function JourneyResume({ locale }: { locale: Locale }) {
  const ui = JOURNEY_UI[locale];
  const [step, setStep] = useState<NextStep | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const journey = readJourney();
      if (Object.keys(journey.done).length === 0) return;
      setStep(pickNextStep("daily_draw", journey));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!step) return null;
  const secondary = step.secondary;

  return (
    <section className="mx-auto max-w-6xl px-5 pt-8">
      <div
        data-journey-resume={step.target}
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5"
      >
        <div>
          <p className="text-[10px] tracking-[0.3em] text-[var(--accent)]">{ui.resume.eyebrow}</p>
          <p className="mt-1.5 text-sm font-semibold">{ui.resume.title}</p>
          <p className="mt-1 text-xs leading-6 text-[var(--muted)]">{ui.resume.body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={nextStepHref(step.target)}
            onClick={() => trackEvent("next_step_click", null, null, step.target)}
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {ui.targets[step.target].cta}
          </Link>
          {secondary && (
            <Link
              href={nextStepHref(secondary)}
              onClick={() => trackEvent("next_step_click", null, null, secondary)}
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-4 text-xs text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
            >
              {ui.short[secondary]}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
