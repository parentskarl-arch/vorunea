"use client";

import { useEffect, useState } from "react";
import type { Locale, ZodiacSignId } from "@/types";
import type { HoroscopeAiContent } from "@/features/horoscope/ai-prose";

interface Props {
  period: "daily" | "weekly" | "monthly";
  sign: ZodiacSignId;
  locale: Locale;
  dateKey: string;
  tipLabel: string;
  segmentTitle?: string;
  event: string;
  action: string;
  segments?: Array<{ label: string; anchor: string; note: string }>;
}

/**
 * Renders the deterministic rule baseline immediately, then silently upgrades
 * the prose once the LLM-generated, fact-checked wording arrives. A failed or
 * unconfigured request leaves the verified baseline in place.
 */
export function AiHoroscopeProse({
  period,
  sign,
  locale,
  dateKey,
  tipLabel,
  segmentTitle,
  event,
  action,
  segments,
}: Props) {
  const [ai, setAi] = useState<HoroscopeAiContent | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const path = period === "daily" ? "/api/horoscope" : `/api/horoscope/${period}`;
    const key = period === "monthly" ? "month" : period === "weekly" ? "week" : "date";
    const url = `${path}?${key}=${encodeURIComponent(dateKey)}&sign=${encodeURIComponent(sign)}&locale=${locale}&ai=1`;
    fetch(url, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.ai && typeof data.ai.event === "string") {
          setAi(data.ai as HoroscopeAiContent);
        }
      })
      .catch(() => {
        // Baseline remains visible.
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [period, sign, locale, dateKey]);

  return (
    <>
      <p className="mt-3 text-sm leading-8 text-[var(--foreground)]">{ai?.event ?? event}</p>
      <p className="mt-4 rounded-2xl bg-[var(--surface-raised)] px-4 py-3 text-xs leading-7 text-[var(--muted)]">
        <span className="text-[var(--accent)]">✧ </span>
        {tipLabel}: {ai?.action ?? action}
      </p>
      {segments && (
        <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
          <p className="text-[11px] tracking-wider text-[var(--muted)]">{segmentTitle ?? tipLabel}</p>
          <div className="mt-3 space-y-3">
            {segments.map((segment, index) => (
              <div key={segment.label} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-3">
                <p className="text-[11px] text-[var(--accent-soft)]">{segment.anchor}</p>
                <p className="mt-1.5 text-xs leading-6">{ai?.segments?.[index] ?? segment.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
