"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SIGN_HOROSCOPE_COPY, fillSignCopy } from "@/features/horoscope/sign-pages-copy";
import { DAILY_UI } from "@/features/horoscope/daily-ui";
import { isKnownSign, onSignChange, readStoredSign } from "@/lib/sign-preference";
import type { Locale, ZodiacSignId } from "@/types";

export interface DailySignCard {
  id: ZodiacSignId;
  name: string;
  glyph: string;
  dateRange: string;
  focus: number;
  themeLabel: string;
  relationName: string;
  anchor: string;
  event: string;
  action: string;
  luckyColor: string;
  luckyNumber: number;
  elementName: string;
  modalityName: string;
}

const FOCUS_STEPS = [1, 2, 3, 4, 5] as const;

/**
 * The twelve sign readings. Every card stays in the HTML for search engines
 * and for readers who want to compare signs; when the visitor has chosen a
 * sign, that card is moved to the front and marked so it is the first thing
 * they see.
 */
export function DailySignSection({
  locale,
  initialSign,
  cards,
}: {
  locale: Locale;
  initialSign: ZodiacSignId | null;
  cards: DailySignCard[];
}) {
  const t = useTranslations("HoroscopePage");
  const signCopy = SIGN_HOROSCOPE_COPY[locale];
  const zodiac = useTranslations("ZodiacPage");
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

  const ordered = active
    ? [...cards.filter((card) => card.id === active), ...cards.filter((card) => card.id !== active)]
    : cards;

  return (
    <section aria-label={t("signsTitle")}>
      <div className="mt-10 mb-5">
        <h2 className="text-2xl font-semibold">{t("signsTitle")}</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{t("signsSubtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map((card) => {
          const mine = active === card.id;
          return (
            <article
              key={card.id}
              id={card.id}
              className={`scroll-mt-24 rounded-2xl border bg-[var(--surface)] p-5 sm:p-6 ${
                mine
                  ? "border-[var(--accent)]/70 ring-1 ring-[var(--accent)]/40"
                  : "border-[var(--border-subtle)]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-2xl text-[var(--accent)]">{card.glyph}</span>
                    <h3 className="text-lg font-semibold">
                      <Link
                        href={`/zodiac/${card.id}`}
                        className="-my-2 inline-flex min-h-11 items-center hover:text-[var(--accent)]"
                      >
                        {card.name}
                      </Link>
                    </h3>
                    {mine ? (
                      <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] text-[var(--accent)]">
                        {copy.yourSignBadge}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">{card.dateRange}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-wider text-[var(--muted)]">{t("focusLabel")}</p>
                  <p className="mt-1 text-sm text-[var(--accent)]" aria-label={`${card.focus}/5`}>
                    {FOCUS_STEPS.map((step) => (
                      <span
                        key={step}
                        aria-hidden="true"
                        className={step <= card.focus ? "" : "text-[var(--muted)]/70"}
                      >
                        {step <= card.focus ? "✦" : "✧"}
                      </span>
                    ))}
                    <span className="ml-1.5 text-xs text-[var(--muted)]">{card.focus}/5</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--accent-soft)]">
                  {card.themeLabel}
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--muted)]">
                  {t("relationLabel")}: {card.relationName}
                </span>
              </div>

              <p className="mt-4 text-[11px] leading-6 text-[var(--accent-soft)]">{card.anchor}</p>
              <p className="mt-3 text-sm leading-7">{card.event}</p>
              <p className="mt-3 text-xs leading-6 text-[var(--muted)]">
                <span className="text-[var(--accent)]">✧ </span>
                {t("tipLabel")}: {card.action}
              </p>
              <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--muted)]">
                <span>
                  {zodiac("luckyColorLabel")}: {card.luckyColor}
                </span>
                <span>
                  {zodiac("luckyNumberLabel")}: {card.luckyNumber}
                </span>
                <span>
                  {zodiac("elementLabel")}: {card.elementName} · {card.modalityName}
                </span>
                <Link
                  href={`/horoscope/${card.id}`}
                  className="text-[var(--accent)] hover:underline"
                >
                  {fillSignCopy(signCopy.switchToDaily, { sign: card.name })} →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
