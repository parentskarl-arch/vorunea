"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/types";
import { trackEvent } from "@/lib/analytics";
import { emptyJourney, readJourney } from "@/lib/journey-store";
import {
  nextStepHref,
  pickNextStep,
  type NextStep,
  type NextStepSource,
} from "@/features/journey/next-step";
import { JOURNEY_UI } from "@/features/journey/copy";

/**
 * One shared "what next" card so each feature hands off along the spine:
 * draw / horoscope → birth chart → AI astrologer → compatibility → weekly & monthly.
 * The suggestion adapts to what this device has already completed; the first
 * render uses the generic entry step so there is no layout jump.
 */
export function NextStepCard({
  locale,
  current,
  className = "",
}: {
  locale: Locale;
  current: NextStepSource;
  className?: string;
}) {
  const ui = JOURNEY_UI[locale];
  const [step, setStep] = useState<NextStep>(() => pickNextStep(current, emptyJourney()));

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setStep(pickNextStep(current, readJourney()));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [current]);

  const copy = ui.targets[step.target];
  const secondary = step.secondary;

  return (
    <aside
      data-journey-next={step.target}
      className={`rounded-3xl border border-[var(--accent)]/35 bg-[var(--surface-raised)] p-5 sm:p-6 ${className}`}
    >
      <p className="text-[10px] tracking-[0.3em] text-[var(--accent)]">{ui.eyebrow}</p>
      <h3 className="mt-2 text-lg font-semibold leading-7">{copy.title}</h3>
      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{copy.body}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link
          href={nextStepHref(step.target)}
          onClick={() => trackEvent("next_step_click", null, null, step.target)}
          className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
        >
          {copy.cta}
        </Link>
        {secondary && (
          <span className="text-xs text-[var(--muted)]">
            {ui.secondaryJoin}{" "}
            <Link
              href={nextStepHref(secondary)}
              onClick={() => trackEvent("next_step_click", null, null, secondary)}
              className="text-[var(--accent)] underline-offset-4 hover:underline"
            >
              {ui.short[secondary]}
            </Link>
          </span>
        )}
      </div>
    </aside>
  );
}
