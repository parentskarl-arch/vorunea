"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { DAILY_UI } from "@/features/horoscope/daily-ui";
import type { Locale } from "@/types";

function formatDay(date: string, locale: Locale): string {
  const instant = new Date(`${date}T12:00:00Z`);
  if (locale === "zh") {
    const [year, month, day] = date.split("-").map(Number);
    const weekday = new Intl.DateTimeFormat("zh-CN", { timeZone: "UTC", weekday: "long" }).format(instant);
    return `${year}年${month}月${day}日 ${weekday}`;
  }
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(instant);
}

function deviceLocalDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

/**
 * Shows the date the reading is based on and keeps the "look up another day"
 * picker folded away until asked for. Changing days navigates without losing
 * the visitor's scroll position, and `?local` is dropped so an explicit date
 * stays put while an automatic one keeps following the device calendar.
 */
export function HoroscopeDateBar({
  date,
  minDate,
  maxDate,
  invalid,
}: {
  date: string;
  minDate: string;
  maxDate: string;
  invalid: boolean;
}) {
  const locale = useLocale() as Locale;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const copy = DAILY_UI[lang];
  const t = useTranslations("HoroscopePage");
  const router = useRouter();
  const [deviceToday, setDeviceToday] = useState<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setDeviceToday(deviceLocalDate()));
    return () => cancelAnimationFrame(frame);
  }, []);

  function go(nextDate: string | null) {
    const url = new URL(window.location.href);
    if (nextDate) {
      url.searchParams.set("date", nextDate);
      url.searchParams.delete("local");
    } else {
      url.searchParams.delete("date");
      url.searchParams.delete("local");
    }
    const qs = url.searchParams.toString();
    router.push(qs ? `${url.pathname}?${qs}` : url.pathname, { scroll: false });
  }

  const isToday = deviceToday !== null && deviceToday === date;

  return (
    <div className="mt-3">
      <p className="text-xs text-[var(--muted)]">
        <time dateTime={date}>{formatDay(date, lang)}</time>
        {isToday ? (
          <span className="ml-2 rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] text-[var(--accent-soft)]">
            {copy.todayTag}
          </span>
        ) : null}
      </p>

      <details key={date} className="group mt-2">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-[11px] text-[var(--accent-soft)] transition-colors hover:text-[var(--accent)] [&::-webkit-details-marker]:hidden">
          <span>{copy.dateToggle}</span>
          <span aria-hidden="true" className="transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const picked = String(new FormData(event.currentTarget).get("date") ?? "");
            if (picked) go(picked);
          }}
          className="mx-auto mt-3 flex max-w-md flex-wrap items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
        >
          <label htmlFor="horoscope-date" className="text-xs text-[var(--muted)]">
            {t("dateLabel")}
          </label>
          <input
            id="horoscope-date"
            name="date"
            type="date"
            defaultValue={date}
            min={minDate}
            max={maxDate}
            className="min-h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-[var(--foreground)]"
          />
          <button
            type="submit"
            className="min-h-11 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {t("dateSubmit")}
          </button>
          {deviceToday && !isToday ? (
            <button
              type="button"
              onClick={() => go(null)}
              className="min-h-11 rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
            >
              {copy.backToToday}
            </button>
          ) : null}
          <p className="w-full text-center text-[11px] text-[var(--muted)]">{copy.dateRangeHint}</p>
        </form>
      </details>

      {invalid ? (
        <p className="mt-2 text-xs text-[var(--accent-soft)]">{t("dateInvalid")}</p>
      ) : null}
    </div>
  );
}
