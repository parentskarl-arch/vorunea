"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { trackEvent } from "@/lib/analytics";
import { hasConsent, listProfiles, type SavedProfile } from "@/lib/profile-store";
import type { ComputedChart } from "@/features/birth-chart/calculator";
import type { DailySky } from "@/features/horoscope/calculator";
import { buildPersonalDaily, personalAspectLabel } from "@/features/horoscope/personal";
import { PERSONAL_UI } from "@/features/horoscope/personal-ui";
import type { Locale } from "@/types";

/**
 * Chart-driven daily reading. Shown on the horoscope page above the
 * sun-sign content when this browser holds a saved birth profile.
 * Birth details never leave the device except as the one request needed to
 * compute the chart — the same call the birth-chart page makes.
 */

type Status = "idle" | "ready" | "empty" | "error";

interface PersonalState {
  chart: ComputedChart;
  daily: ReturnType<typeof buildPersonalDaily>;
  label: string;
}

function profileToRequest(profile: SavedProfile, locale: Locale): Record<string, unknown> | null {
  const lat = profile.lat ?? profile.city?.lat;
  const lon = profile.lon ?? profile.city?.lon;
  if (typeof lat !== "number" || typeof lon !== "number") return null;
  if (profile.cityId) {
    return {
      birthDate: profile.birthDate,
      birthTime: profile.birthTime,
      cityId: profile.cityId,
      locale,
    };
  }
  return {
    birthDate: profile.birthDate,
    birthTime: profile.birthTime,
    lat,
    lon,
    placeLabel: profile.placeLabel ?? profile.city?.en ?? undefined,
    locale,
  };
}

export function PersonalDailyPanel({ sky }: { sky: DailySky }) {
  const locale = useLocale();
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const ui = PERSONAL_UI[lang];
  const [status, setStatus] = useState<Status>("idle");
  const [data, setData] = useState<PersonalState | null>(null);
  const trackedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!hasConsent()) {
        setStatus("empty");
        return;
      }
      const profile = listProfiles()[0];
      if (!profile) {
        setStatus("empty");
        return;
      }
      const payload = profileToRequest(profile, lang);
      if (!payload) {
        setStatus("empty");
        return;
      }
      try {
        const response = await fetch("/api/birth-chart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("chart request failed");
        const json = (await response.json()) as { chart: ComputedChart };
        if (cancelled || !json?.chart) return;
        setData({
          chart: json.chart,
          daily: buildPersonalDaily(json.chart, sky, lang),
          label: profile.label,
        });
        setStatus("ready");
        if (!trackedRef.current) {
          trackedRef.current = true;
          trackEvent("personal_horoscope_view");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
    // sky only changes with the selected date; rebuild when it does.
  }, [lang, sky]);

  if (status === "empty") {
    return (
      <section
        data-personal-daily="cta"
        className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:p-6"
      >
        <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{ui.eyebrow}</p>
        <h2 className="mt-2 text-lg font-semibold text-[var(--foreground)]">{ui.ctaTitle}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--muted)]">{ui.ctaHint}</p>
        <Link
          href="/birth-chart?utm_source=site&utm_campaign=personal_horoscope"
          className="mt-4 inline-block rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[#0b0f1e]"
        >
          {ui.ctaButton}
        </Link>
      </section>
    );
  }

  if (status !== "ready" || !data) return null;

  const { daily } = data;
  const aspect = daily.natalAspect;

  return (
    <section
      data-personal-daily="ready"
      className="rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <div>
          <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{ui.eyebrow}</p>
          <h2 className="mt-2 text-lg font-semibold text-[var(--foreground)]">{ui.title}</h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-[var(--accent-soft)]">
          <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1">☉ {daily.badges.sunSign}</span>
          <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1">☽ {daily.badges.moonSign}</span>
          {daily.badges.risingSign && (
            <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1">↑ {daily.badges.risingSign}</span>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
        <p className="text-xs font-medium tracking-wide text-[var(--accent)]">{ui.houseLabel}</p>
        <p className="mt-1 text-sm leading-7 text-[var(--foreground)]">{daily.moonHouseLine[lang]}</p>
        <p className="mt-1 text-sm leading-7 text-[var(--muted)]">{daily.houseEvent[lang]}</p>
        <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
          {ui.stepLabel}：{daily.houseAction[lang]}
        </p>
      </div>

      {aspect && (
        <div className="mt-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
          <p className="text-xs font-medium tracking-wide text-[var(--accent)]">{ui.aspectLabel}</p>
          <p className="mt-1 text-sm leading-7 text-[var(--foreground)]">{personalAspectLabel(aspect)[lang]}</p>
          <p className="mt-1 text-sm leading-7 text-[var(--muted)]">{aspect.line[lang]}</p>
        </div>
      )}

      <p className="mt-3 text-[11px] leading-6 text-[var(--muted)]">{daily.lensNote[lang]}</p>
      <p className="mt-1 text-[11px] leading-6 text-[var(--muted)]">{ui.privacyNote}</p>
    </section>
  );
}
