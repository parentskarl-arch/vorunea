"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CompatibilityMetrics, SynastryAspect } from "@/features/compatibility/calculator";
import type { CompatibilityReading } from "@/features/compatibility/interpretation";
import type { ComputedChart } from "@/features/birth-chart/calculator";
import type { Locale } from "@/types";
import { trackEvent, trackStartOnce } from "@/lib/analytics";
import { markJourneyStep } from "@/lib/journey-store";
import { NextStepCard } from "./NextStepCard";
import { clearSessionProfile, readSessionProfile, writeSessionProfile } from "@/lib/session-profile";
import { ProfileReuseBar } from "./ProfileReuseBar";
import {
  BirthProfileFields,
  buildBirthPayload,
  emptyBirthProfile,
  type BirthProfileState,
  type DstOption,
} from "./BirthProfileFields";
import { ShareCompatibilityButtons } from "./ShareCompatibilityButtons";
import { CompatibilityQuestionCard } from "./CompatibilityQuestionCard";
import { CompatibilityLateGame } from "./CompatibilityLateGame";
import { getLateGame, getQuestionCard, pickQuestionDimension } from "@/features/compatibility/question";

interface CompatibilityResponse {
  a: { chart: ComputedChart };
  b: { chart: ComputedChart };
  metrics: CompatibilityMetrics;
  reading: CompatibilityReading;
}

export function CompatibilityForm() {
  const t = useTranslations("CompatibilityPage");
  const tBirth = useTranslations("BirthChart");
  const locale = useLocale() as Locale;

  const [a, setA] = useState<BirthProfileState>(emptyBirthProfile);
  const [b, setB] = useState<BirthProfileState>(emptyBirthProfile);
  const [inheritedA, setInheritedA] = useState(false);
  const [dstA, setDstA] = useState<DstOption[] | null>(null);
  const [dstB, setDstB] = useState<DstOption[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompatibilityResponse | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const saved = readSessionProfile();
      if (!saved) return;
      setA(saved);
      setInheritedA(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function clearA() {
    clearSessionProfile();
    setA(emptyBirthProfile());
    setInheritedA(false);
    setDstA(null);
    setError(null);
  }

  function markStart() {
    trackStartOnce("compatibility_start");
  }

  async function submit(choice?: "first" | "second", person?: "a" | "b") {
    markStart();
    const pa = buildBirthPayload(choice && person === "a" ? { ...a, dstChoice: choice } : a, locale);
    const pb = buildBirthPayload(choice && person === "b" ? { ...b, dstChoice: choice } : b, locale);
    if (!pa.payload || !pb.payload) {
      setError(pa.errorKey ? tBirth(pa.errorKey as never) : tBirth(pb.errorKey as never));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/compatibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personA: pa.payload, personB: pb.payload }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.code === "AMBIGUOUS_LOCAL_TIME" && Array.isArray(data.options)) {
          if (data.error === "Invalid profile B") setDstB(data.options as DstOption[]);
          else setDstA(data.options as DstOption[]);
          return;
        }
        if (data.code === "NONEXISTENT_LOCAL_TIME") {
          setError(tBirth("errorNonexistentTime"));
          return;
        }
        if (response.status === 429 || data.code === "RATE_LIMITED") {
          setError(tBirth("errorRateLimited"));
          return;
        }
        throw new Error(data.error === "Validation failed" ? tBirth("errorValidation") : t("errorGeneric"));
      }
      setDstA(null);
      setDstB(null);
      if (!readSessionProfile()) {
        writeSessionProfile(choice && person === "a" ? { ...a, dstChoice: choice } : a);
      }
      setResult(data as CompatibilityResponse);
      window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
      trackEvent("compatibility_generated");
      markJourneyStep("compatibility");
    } catch (err) {
      setError(err instanceof TypeError ? tBirth("errorNetwork") : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const panelClass = "rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]";
  const titleClass = "text-sm font-semibold tracking-wider text-[var(--accent)]";
  const clean = () => { setResult(null); setError(null); setDstA(null); setDstB(null); };

  if (result) {
    const { metrics, reading } = result;
    const questionDimension = pickQuestionDimension(metrics);
    const questionCopy = getQuestionCard(locale, questionDimension);
    const lateGame = getLateGame(locale);
    const harmonyLabel = (x: SynastryAspect["harmony"]) =>
      x === "supportive" ? t("harmonySupportive") : x === "tension" ? t("harmonyTension") : t("harmonyIntense");

    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{t("resultEyebrow")}</p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{reading.headline}</h2>
              <p className="mt-2 text-xs text-[var(--muted)]">{reading.scoreLabel}</p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[10px] tracking-wider text-[var(--muted)]">{t("scoreLabel")}</p>
                  <p className="text-3xl font-semibold text-[var(--accent)]">{metrics.score}<span className="text-sm text-[var(--muted)]">/100</span></p>
                </div>
                <button
                  type="button"
                  onClick={clean}
                  className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
                >
                  {tBirth("newChart")}
                </button>
              </div>
              <ShareCompatibilityButtons metrics={metrics} reading={reading} locale={locale} />
            </div>
          </div>
          <p className="mt-5 text-sm leading-7 text-[var(--accent-soft)]">{reading.summary}</p>

          <div className="mt-6">
            <CompatibilityQuestionCard copy={questionCopy} locale={locale} />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.dimensions.map((dim) => (
              <div key={dim.id} className={panelClass + " p-4"}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--muted)]">{reading.dimensionLabels[dim.id]}</span>
                  <span className="text-[var(--accent)]">{dim.score}</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-[var(--surface-raised)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${dim.score}%` }}
                  />
                </div>
                <p className="mt-3 text-xs leading-6 text-[var(--muted)]">
                  {getQuestionCard(locale, dim.id).line}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className={panelClass + " p-6"}>
            <h3 className={titleClass}>{t("strengthsTitle")}</h3>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-[var(--muted)]">
              {reading.strengths.map((s, i) => <li key={i}>✦ {s}</li>)}
            </ul>
          </div>
          <div className={panelClass + " p-6"}>
            <h3 className={titleClass}>{t("watchOutsTitle")}</h3>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-[var(--muted)]">
              {reading.watchOuts.map((s, i) => <li key={i}>✧ {s}</li>)}
            </ul>
          </div>
        </div>

        <div className={panelClass + " p-6"}>
          <h3 className={titleClass}>{t("adviceTitle")}</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--accent-soft)]">{reading.advice}</p>
        </div>

        <CompatibilityLateGame copy={lateGame} />

        <div className={panelClass + " p-6"}>
          <h3 className={titleClass}>{t("aspectsTitle")}</h3>
          {metrics.estimated && (
            <p className="mt-2 text-xs text-[var(--accent-soft)]">≈ {t("estimatedNote")}</p>
          )}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {reading.topAspects.map((aspect, i) => (
              <div
                key={`${aspect.label}-${i}`}
                className="rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--accent-soft)]">
                    {aspect.label} <span className="text-[var(--accent)]">{aspect.glyph}</span>
                  </span>
                  <span className="text-[var(--muted)]">
                    {aspect.estimated && <span className="mr-1 text-[var(--accent)]">≈</span>}
                    {aspect.orb}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-[var(--muted)]">
                  <span>{harmonyLabel(aspect.harmony)}</span>
                  <span>{aspect.interpretation}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <h3 className={titleClass}>{t("methodTitle")}</h3>
          <p className="mt-3 text-xs leading-7 text-[var(--muted)]">{reading.method}</p>
          <p className="mt-3 text-xs leading-6 text-[var(--muted)]">{reading.disclaimer}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/ai-astrologer"
              className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
            >
              {t("goAstrologer")}
            </Link>
          </div>
        </div>

        <NextStepCard locale={locale} current="compatibility" />
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); void submit(); }}
      onChange={markStart}
      className="mx-auto max-w-4xl space-y-6"
    >
      <div className="grid gap-6 md:grid-cols-2">
        {(["a", "b"] as const).map((key) => (
          <div key={key} className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
            <h2 className="text-lg font-semibold text-[var(--accent-soft)]">
              {key === "a" ? t("personA") : t("personB")}
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">{t("personHint")}</p>
            {key === "a" && (
              <ProfileReuseBar
                inherited={inheritedA}
                onClear={clearA}
                onPickSaved={(state) => {
                  setA(state);
                  setInheritedA(false);
                  setDstA(null);
                  setError(null);
                  writeSessionProfile(state);
                }}
                locale={locale}
                className="mt-4"
              />
            )}
            <div className="mt-5">
              <BirthProfileFields
                prefix={`compat-${key}`}
                state={key === "a" ? a : b}
                onChange={(next) => {
                  if (key === "a") { setA(next); setDstA(null); } else { setB(next); setDstB(null); }
                }}
                locale={locale}
                dstOptions={key === "a" ? dstA : dstB}
                onDstChoice={(choice) => void submit(choice, key)}
              />
            </div>
          </div>
        ))}
      </div>

      {error && <p className="text-center text-sm text-rose-300" role="alert">{error}</p>}

      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-center">
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60"
        >
          {busy ? t("loading") : t("submit")}
        </button>
        <p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">
          {tBirth("privacyNote")} {t("disclaimer")}
        </p>
      </div>
    </form>
  );
}
