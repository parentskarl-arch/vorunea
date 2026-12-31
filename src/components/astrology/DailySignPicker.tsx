"use client";

import { useEffect, useState } from "react";
import { DAILY_UI } from "@/features/horoscope/daily-ui";
import {
  isKnownSign,
  notifySignChange,
  onSignChange,
  readStoredSign,
  replaceSignParam,
  writeStoredSign,
} from "@/lib/sign-preference";
import type { Locale, ZodiacSignId } from "@/types";
import { trackEvent } from "@/lib/analytics";
import { markJourneyStep } from "@/lib/journey-store";

export interface SignOption {
  id: ZodiacSignId;
  name: string;
  glyph: string;
}

/**
 * One-tap "which sign are you?" strip. Picking a sign remembers it on this
 * device, keeps the URL shareable (`?sign=`), and jumps straight to that
 * sign's reading so nobody has to hunt through twelve cards.
 */
export function DailySignPicker({
  locale,
  initialSign,
  signs,
}: {
  locale: Locale;
  initialSign: ZodiacSignId | null;
  signs: SignOption[];
}) {
  const copy = DAILY_UI[locale];
  const [active, setActive] = useState<ZodiacSignId | null>(initialSign);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!initialSign) {
        const stored = readStoredSign();
        if (stored) setActive(stored);
      }
    });
    const off = onSignChange((next) => {
      if (isKnownSign(next)) setActive(next);
    });
    return () => {
      cancelAnimationFrame(frame);
      off();
    };
  }, [initialSign]);

  function pick(id: ZodiacSignId) {
    setActive(id);
    writeStoredSign(id);
    notifySignChange(id);
    replaceSignParam(id);
    trackEvent("horoscope_sign_selected", null, null, id);
    markJourneyStep("horoscope");
    // The board moves the chosen card to the front in the same update; scroll
    // on the next frame so we land on the reordered card, not the old one.
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <section aria-label={copy.pickerPrompt} className="mx-auto mb-6 max-w-4xl">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-1">
        <p className="text-xs tracking-[0.2em] text-[var(--accent)]">{copy.pickerPrompt}</p>
        <p className="text-[11px] leading-5 text-[var(--muted)]">{copy.pickerHint}</p>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6 sm:gap-2 md:grid-cols-12">
        {signs.map((sign) => {
          const selected = active === sign.id;
          return (
            <button
              key={sign.id}
              type="button"
              data-sign={sign.id}
              onClick={() => pick(sign.id)}
              aria-pressed={selected}
              className={`flex min-h-11 flex-col items-center justify-center rounded-xl border px-1 py-1 text-[11px] leading-4 transition-colors ${
                selected
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]"
                  : "border-[var(--border-subtle)] text-[var(--accent-soft)] hover:border-[var(--accent)]"
              }`}
            >
              <span aria-hidden="true" className="text-base leading-5">
                {sign.glyph}
              </span>
              <span className="whitespace-nowrap">{sign.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
