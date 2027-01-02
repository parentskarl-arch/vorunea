"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { DeepReading } from "@/features/ai-reading/interpreter";
import { TOPIC_IDS, TOPIC_LABELS, type TopicId } from "@/features/ai-reading/questions";
import {
  astrologerCardQrUrl,
  buildAstrologerCardQrGeometry,
  buildAstrologerShareCardSvg,
} from "@/features/ai-reading/reading-share-card";
import { READING_SHARE_UI } from "@/features/ai-reading/reading-share-ui";
import {
  detectShareSupport,
  isInAppBrowser,
  isIOSDevice,
  isTouchDevice,
  jpegFileName,
  sharePng,
  svgToPngAsset,
  triggerDataUrlDownload,
  triggerPngDownload,
  type PngAsset,
} from "@/features/birth-chart/share-image";
import { MOBILE_SAVE_COPY } from "@/features/share/mobile-save";
import type { Locale } from "@/types";
import { trackEvent } from "@/lib/analytics";
import { markJourneyStep } from "@/lib/journey-store";
import { NextStepCard } from "./NextStepCard";
import { CareerLensLink } from "./CareerLensLink";
import { AccuracyFeedback } from "./AccuracyFeedback";
import { SharePlatformRow, useShareAudience } from "./SharePlatformRow";
import { takePendingQuestion } from "@/lib/pending-question";
import { clearSessionProfile, readSessionProfile, writeSessionProfile } from "@/lib/session-profile";
import { ProfileReuseBar } from "./ProfileReuseBar";
import {
  BirthProfileFields,
  buildBirthPayload,
  emptyBirthProfile,
  type BirthProfileState,
  type DstOption,
} from "./BirthProfileFields";

interface AnswerItem {
  question: string;
  answer: string;
  topic: TopicId;
  outOfScope: boolean;
  mode: "rule" | "ai";
  answerKey: string | null;
  pending: boolean;
}

/** First complete sentence, used for the mobile-first one-line reading summary. */
function firstSentence(body: string): string {
  return (body.match(/^[^。！？.!?]+[。！？.!?]?/)?.[0] ?? body).trim();
}

export function AstrologerPanel() {
  const t = useTranslations("AstrologerPage");
  const tBirth = useTranslations("BirthChart");
  const locale = useLocale() as Locale;
  const planetNames = tBirth.raw("planetNames") as Record<string, string>;

  const [profile, setProfile] = useState<BirthProfileState>(emptyBirthProfile);
  const [inherited, setInherited] = useState(false);
  const [dstOptions, setDstOptions] = useState<DstOption[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<DeepReading | null>(null);
  const [facts, setFacts] = useState<string[]>([]);
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState<AnswerItem[]>([]);
  const [pendingReadingKey, setPendingReadingKey] = useState<string | null>(null);
  const autoAsked = useRef(false);
  const startedRef = useRef(false);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // Reading share card state — mirrors the career card pipeline (PngAsset +
  // JPEG preview + data: download on Android/HarmonyOS, system share on iOS).
  const tShare = useTranslations("Share");
  const shareAudience = useShareAudience(locale);
  const shareUi = READING_SHARE_UI[locale];
  const mobileSaveCopy = MOBILE_SAVE_COPY[locale];
  const [cardAsset, setCardAsset] = useState<PngAsset | null>(null);
  const [cardPreview, setCardPreview] = useState<string | null>(null);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardNotice, setCardNotice] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);
  const [touchDevice, setTouchDevice] = useState(false);

  useEffect(() => {
    // Hydration-safe: touch capability is only known on the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTouchDevice(isTouchDevice());
  }, []);

  function resetCardState() {
    setCardAsset(null);
    setCardPreview(null);
    setCardNotice(null);
    setCardError(null);
  }

  async function ensureCardPng(current: DeepReading): Promise<PngAsset> {
    const svg = buildAstrologerShareCardSvg({
      reading: current,
      locale,
      siteOrigin: window.location.origin,
    });
    const next = await svgToPngAsset(svg, buildAstrologerCardQrGeometry(locale, window.location.origin));
    setCardAsset(next);
    return next;
  }

  async function handleGenerateCard() {
    if (!reading) return;
    setCardBusy(true);
    setCardError(null);
    setCardNotice(null);
    try {
      const next = await ensureCardPng(reading);
      setCardPreview(next.previewDataUrl);
      trackEvent("share_created", null, null, "astrologer");
    } catch {
      setCardError(tShare("error"));
    } finally {
      setCardBusy(false);
    }
  }

  async function handleCardSaveToAlbum() {
    if (!cardAsset) return;
    try {
      if (isInAppBrowser()) {
        setCardNotice(mobileSaveCopy.longPressOnly);
        return;
      }
      if (isIOSDevice()) {
        if (detectShareSupport(shareUi.fileName).canShareFiles) {
          const result = await sharePng(
            cardAsset.blob,
            shareUi.fileName,
            shareUi.cardModalTitle,
            shareUi.shareCaption,
            window.location.href
          );
          if (result === "files") {
            setCardNotice(mobileSaveCopy.shared);
            return;
          }
          if (result === "cancelled") {
            setCardNotice(tShare("cancelled"));
            return;
          }
        }
        setCardNotice(mobileSaveCopy.longPressOnly);
        return;
      }
      triggerDataUrlDownload(cardAsset.previewDataUrl, jpegFileName(shareUi.fileName));
      setCardNotice(mobileSaveCopy.downloadStarted);
    } catch {
      setCardError(tShare("error"));
    }
  }

  async function handleCardShare() {
    if (!cardAsset) return;
    try {
      const result = await sharePng(
        cardAsset.blob,
        shareUi.fileName,
        shareUi.cardModalTitle,
        shareUi.shareCaption,
        window.location.href
      );
      if (result === "unsupported") setCardNotice(tShare("fallback"));
      else if (result === "cancelled") setCardNotice(tShare("cancelled"));
    } catch {
      setCardError(tShare("error"));
    }
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const saved = readSessionProfile();
      if (saved) {
        setProfile(saved);
        setInherited(true);
      }
      const pending = takePendingQuestion();
      if (pending && !autoAsked.current) {
        autoAsked.current = true;
        void run({ question: pending }, undefined, saved ?? undefined);
      }
    });
    return () => window.cancelAnimationFrame(frame);
    // Mount-only handoff: session profile and pending question are read once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Background AI reading replaces the instant rule-based reading in place.
  useEffect(() => {
    if (!pendingReadingKey) return;
    let cancelled = false;
    let attempts = 0;
    const timer = window.setInterval(async () => {
      attempts += 1;
      if (cancelled || attempts > 14) {
        window.clearInterval(timer);
        if (!cancelled) setPendingReadingKey(null);
        return;
      }
      try {
        const res = await fetch(
          `/api/birth-chart/reading?key=${encodeURIComponent(pendingReadingKey)}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { status?: string; deep?: DeepReading };
        if (data.status === "ready" && data.deep?.mode === "ai") {
          setReading(data.deep);
          setPendingReadingKey(null);
        }
      } catch {
        // Rule-based reading stays on screen; retry on the next tick.
      }
    }, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [pendingReadingKey]);

  // Background AI answers replace their instant rule-based answers in place.
  const pendingAnswerKeyList = answers
    .filter((item) => item.pending && item.answerKey)
    .map((item) => item.answerKey as string)
    .join(",");

  useEffect(() => {
    if (!pendingAnswerKeyList) return;
    const keys = pendingAnswerKeyList.split(",");
    let cancelled = false;
    let attempts = 0;
    const timer = window.setInterval(async () => {
      attempts += 1;
      if (cancelled || attempts > 14) {
        window.clearInterval(timer);
        if (!cancelled) {
          const done = new Set(keys);
          setAnswers((prev) =>
            prev.map((item) =>
              item.answerKey && done.has(item.answerKey) ? { ...item, pending: false } : item
            )
          );
        }
        return;
      }
      for (const key of keys) {
        try {
          const res = await fetch(
            `/api/ai-astrologer/answer?key=${encodeURIComponent(key)}`,
            { cache: "no-store" }
          );
          if (!res.ok) continue;
          const data = (await res.json()) as { status?: string; answer?: string };
          if (data.status === "ready" && typeof data.answer === "string") {
            setAnswers((prev) =>
              prev.map((item) =>
                item.answerKey === key
                  ? { ...item, answer: data.answer as string, mode: "ai", pending: false }
                  : item
              )
            );
          }
        } catch {
          // Rule-based answer stays on screen; retry on the next tick.
        }
      }
    }, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [pendingAnswerKeyList]);

  function clearProfile() {
    clearSessionProfile();
    setProfile(emptyBirthProfile());
    setInherited(false);
    setDstOptions(null);
    setError(null);
  }

  async function run(
    extra: Record<string, unknown> = {},
    choice?: "first" | "second",
    profileOverride?: BirthProfileState
  ) {
    const base = profileOverride ?? profile;
    const effective = choice ? { ...base, dstChoice: choice } : base;
    const { payload, errorKey } = buildBirthPayload(effective, locale);
    if (!payload) {
      setError(errorKey ? tBirth(errorKey as never) : tBirth("errorValidation"));
      return;
    }
    // Intent signal: the user asked for their first reading (not a follow-up question).
    if (!startedRef.current && reading === null && extra.question === undefined && extra.topic === undefined) {
      startedRef.current = true;
      trackEvent("astrologer_start");
    }
    setBusy(true);
    setError(null);
    setPendingReadingKey(null);
    try {
      const response = await fetch("/api/ai-astrologer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, ...extra }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.code === "AMBIGUOUS_LOCAL_TIME" && Array.isArray(data.options)) {
          setDstOptions(data.options as DstOption[]);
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
      setDstOptions(null);
      writeSessionProfile(effective);
      if (data.kind === "reading") {
        trackEvent("reading_generated");
        markJourneyStep("astrologer");
        setReading(data.reading as DeepReading);
        setPendingReadingKey(data.asyncStatus === "pending" && typeof data.readingKey === "string"
          ? data.readingKey
          : null);
        setFacts(Array.isArray(data.facts) ? data.facts : []);
        setAnswers([]);
        resetCardState();
        window.requestAnimationFrame(() => {
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      } else {
        trackEvent("astrologer_question");
        setFacts(Array.isArray(data.facts) ? data.facts : []);
        setAnswers((prev) => [
          {
            question: (data.question as string) || "",
            answer: data.answer as string,
            topic: data.topic as TopicId,
            outOfScope: Boolean(data.outOfScope),
            mode: data.mode === "ai" ? "ai" : "rule",
            answerKey: typeof data.answerKey === "string" ? data.answerKey : null,
            pending: data.asyncStatus === "pending",
          },
          ...prev,
        ]);
      }
    } catch (err) {
      setError(err instanceof TypeError ? tBirth("errorNetwork") : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function askTopic(topic: TopicId) {
    void run({ topic, question: TOPIC_LABELS[locale][topic] });
  }

  function askQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = question.trim();
    if (!q) return;
    void run({ question: q });
    setQuestion("");
  }

  const panelClass = "rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]";
  const titleClass = "text-sm font-semibold tracking-wider text-[var(--accent)]";

  // Once a reading exists, keep it first on screen and tuck the birth-details
  // form into a collapsible section. Handoffs from the chart/question cards
  // auto-generate a reading, so a prominent "generate" button above the result
  // would otherwise invite a second, unnecessary submission.
  const profileSection = (
    <>
      <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{t("profileHint")}</p>
      <ProfileReuseBar
        inherited={inherited}
        onClear={clearProfile}
        onPickSaved={(state) => {
          setProfile(state);
          setInherited(false);
          setDstOptions(null);
          setError(null);
          writeSessionProfile(state);
        }}
        locale={locale}
        className="mt-5"
      />
      <div className="mt-5">
        <BirthProfileFields
          prefix="astrologer"
          state={profile}
          onChange={(next) => { setProfile(next); setDstOptions(null); }}
          locale={locale}
          dstOptions={dstOptions}
          onDstChoice={(choice) => void run({}, choice)}
        />
      </div>
      {error && <p className="mt-4 text-sm text-rose-300" role="alert">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        onClick={() => void run()}
        className="mt-7 w-full rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60"
      >
        {busy ? t("loading") : reading ? t("refreshReading") : t("generateReading")}
      </button>
      <p className="mt-4 text-center text-[11px] leading-5 text-[var(--muted)]">
        {tBirth("privacyNote")} {tBirth("disclaimer")}
      </p>
    </>
  );

  // Focus the page on one reading and one follow-up action. Charts, aspects,
  // raw facts and cross-tool links remain available in a collapsed drawer so
  // the reading never competes with data tables or promotional cards.
  const hasResult = Boolean(reading || answers.length > 0);

  return (
    <div className="flex flex-col gap-8">
      {hasResult && (
        <div className="order-1 space-y-6" ref={resultRef}>
          {reading && (
            <div className="mx-auto flex max-w-2xl justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={() => void run()}
                className="rounded-full border border-[var(--accent)]/50 px-5 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:border-[var(--accent)] disabled:opacity-60"
              >
                {busy ? t("loading") : t("refreshReading")}
              </button>
            </div>
          )}

          {reading && (
            <article className="mx-auto max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs tracking-[0.25em] text-[var(--accent)]">
                    {t("readingEyebrow")}
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{reading.headline}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-[var(--accent)]/40 px-3 py-1 text-[11px] text-[var(--accent-soft)]">
                    {reading.mode === "ai" ? t("modeAi") : t("modeRule")}
                  </span>
                  {pendingReadingKey && (
                    <span className="text-[11px] text-[var(--accent-soft)]" role="status">
                      {t("loading")}
                    </span>
                  )}
                </div>
              </div>

              {/* Mobile-first summary: one sentence, one focus note, three small steps. */}
              <p className="mt-6 text-sm leading-7 text-[var(--foreground)]">
                {firstSentence(reading.sections[0]?.body ?? "")}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-astrologer-share-card
                  disabled={cardBusy}
                  onClick={() => void handleGenerateCard()}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/50 px-4 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:border-[var(--accent)] disabled:opacity-60"
                >
                  <span aria-hidden="true">↗</span>
                  {cardBusy ? t("loading") : shareUi.cardButton}
                </button>
                {cardNotice && <span className="text-xs text-[var(--accent-soft)]" role="status">{cardNotice}</span>}
                {cardError && <span className="text-xs text-rose-300" role="alert">{cardError}</span>}
              </div>

              <div className="mt-5 border-t border-[var(--border-subtle)] pt-5">
                <h3 className={titleClass}>{t("growthTitle")}</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--accent-soft)]">{reading.growth}</p>
              </div>

              {reading.actions?.length ? (
                <div className="mt-5">
                  <h3 className={titleClass}>{t("actionsTitle")}</h3>
                  <ol className="mt-2 space-y-1.5 text-sm leading-7 text-[var(--muted)]">
                    {reading.actions.map((item, i) => (
                      <li key={i}>
                        <span className="mr-2 text-[var(--accent)]">{i + 1}.</span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              {/* Full reading stays intact but opens one chapter at a time on demand. */}
              <div className="mt-6 space-y-2 border-t border-[var(--border-subtle)] pt-5">
                {reading.sections.map((section) => (
                  <details
                    key={section.id}
                    data-reading-section={section.id}
                    className="rounded-2xl border border-[var(--border-subtle)] px-4 py-3"
                  >
                    <summary className="cursor-pointer text-sm font-semibold text-[var(--accent)]">
                      {section.title}
                    </summary>
                    <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{section.body}</p>
                    <AccuracyFeedback
                      surface="astrologer_reading"
                      content={section.body}
                      locale={locale}
                      className="mt-4"
                    />
                  </details>
                ))}
                <details className="rounded-2xl border border-[var(--border-subtle)] px-4 py-3">
                  <summary className="cursor-pointer text-sm font-semibold text-[var(--accent)]">
                    {t("strengthsTitle")} · {t("blindSpotsTitle")}
                  </summary>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <ul className="space-y-1.5 text-sm leading-6 text-[var(--muted)]">
                      {reading.strengths.map((item, i) => <li key={i}>✦ {item}</li>)}
                    </ul>
                    <ul className="space-y-1.5 text-sm leading-6 text-[var(--muted)]">
                      {reading.blindSpots.map((item, i) => <li key={i}>✧ {item}</li>)}
                    </ul>
                  </div>
                </details>
              </div>

              <p className="mt-6 text-xs leading-6 text-[var(--muted)]">{reading.disclaimer}</p>
            </article>
          )}

          {reading && cardPreview && cardAsset && (
            <div
              className="fixed inset-0 z-50 h-[100dvh] overflow-y-auto overscroll-contain bg-black/80"
              role="dialog"
              aria-modal="true"
              aria-label={shareUi.cardModalTitle}
              onClick={(e) => {
                if (e.target === e.currentTarget) setCardPreview(null);
              }}
            >
              <div className="flex min-h-full items-center justify-center p-4">
                <div className="w-full max-w-sm rounded-3xl border border-[var(--border-subtle)] bg-[#0B1023] p-4 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[var(--accent-soft)]">{shareUi.cardModalTitle}</p>
                    <button
                      type="button"
                      onClick={() => setCardPreview(null)}
                      className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
                    >
                      {tShare("close")}
                    </button>
                  </div>
                  <div className="mt-3 flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cardPreview}
                      alt={shareUi.cardModalTitle}
                      className="share-preview-img w-auto rounded-2xl border border-[var(--border-subtle)]"
                    />
                  </div>
                  {touchDevice ? (
                    <p className="mt-3 rounded-2xl bg-[var(--accent)]/10 px-3 py-2 text-center text-xs font-medium leading-5 text-[var(--accent)]">
                      {mobileSaveCopy.hint}
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => triggerPngDownload(cardAsset.blob, shareUi.fileName)}
                        className="rounded-full border border-[var(--accent)]/60 px-4 py-2 text-xs text-[var(--accent)]"
                      >
                        {shareUi.saveLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCardShare()}
                        className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0b0f1e]"
                      >
                        {shareUi.shareLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCardSaveToAlbum()}
                        className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--foreground)]"
                      >
                        {shareUi.downloadLabel}
                      </button>
                    </div>
                  )}
                  <SharePlatformRow
                    audience={shareAudience}
                    shareText={shareUi.shareCaption}
                    url={astrologerCardQrUrl(locale, typeof window !== "undefined" ? window.location.origin : undefined)}
                    onSaveImage={() => void handleCardSaveToAlbum()}
                    detail="astrologer"
                  />
                </div>
              </div>
            </div>
          )}

          {reading && (
            <CareerLensLink
              locale={locale}
              campaign="career_from_astrologer"
              compact
              className="mx-auto max-w-2xl"
            />
          )}

          {answers.length > 0 && (
            <div className="mx-auto max-w-2xl space-y-4" data-astrologer-answers="first">
              {answers.map((item, i) => (
                <div key={i} className={panelClass + " p-5"}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--accent-soft)]">
                      {item.question || TOPIC_LABELS[locale][item.topic]}
                    </p>
                    <span className="text-[11px] text-[var(--muted)]">
                      {item.outOfScope ? t("scopeBadge") : item.mode === "ai" ? t("modeAi") : t("modeRule")}
                      {item.pending && (
                        <span className="ml-2 text-[var(--accent-soft)]" role="status">
                          {t("loading")}
                        </span>
                      )}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{item.answer}</p>
                  <AccuracyFeedback
                    surface="astrologer_answer"
                    content={item.answer}
                    locale={locale}
                    className="mt-4"
                  />
                </div>
              ))}
            </div>
          )}

          {!reading && answers.some((item) => item.topic === "career") && (
            <CareerLensLink
              locale={locale}
              campaign="career_from_astrologer"
              compact
              className="mx-auto max-w-2xl"
            />
          )}

          <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-[var(--accent-soft)]">{t("chatTitle")}</h3>
            <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{t("chatHint")}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {TOPIC_IDS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={busy}
                  onClick={() => askTopic(topic)}
                  className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)] disabled:opacity-50"
                >
                  {TOPIC_LABELS[locale][topic]}
                </button>
              ))}
            </div>
            <form onSubmit={askQuestion} className="mt-5 flex flex-wrap gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={500}
                placeholder={t("questionPlaceholder")}
                className="min-w-[220px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                disabled={busy || !question.trim()}
                className="rounded-full bg-[var(--accent)] px-6 py-3 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-50"
              >
                {t("ask")}
              </button>
            </form>
          </div>

          <details
            data-astrologer-chart-data="collapsed"
            className="mx-auto max-w-2xl rounded-2xl border border-[var(--border-subtle)] px-5 py-4"
          >
            <summary className="cursor-pointer text-xs text-[var(--accent)]">{t("factsTitle")}</summary>
            <div className="mt-5 space-y-5">
              {reading && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <h4 className={titleClass}>{t("placementsTitle")}</h4>
                    <div className="mt-3 space-y-2">
                      {reading.keyPlacements.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                        >
                          <span className="text-[var(--foreground)]">
                            <span className="mr-2 text-sm text-[var(--accent)]">{p.glyph}</span>
                            {planetNames[p.id] ?? p.planet} · {p.sign}
                          </span>
                          <span className="shrink-0 text-[var(--muted)]">
                            {p.estimated && <span className="mr-1 text-[var(--accent)]">≈</span>}
                            {p.position}{p.house !== null ? ` · H${p.house}` : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className={titleClass}>{t("aspectsTitle")}</h4>
                    {reading.keyAspects.length === 0 ? (
                      <p className="mt-3 text-sm text-[var(--muted)]">{t("noAspects")}</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {reading.keyAspects.map((a, i) => (
                          <div
                            key={`${a.label}-${i}`}
                            className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[var(--accent-soft)]">{a.label}</span>
                              <span className="text-[var(--muted)]">
                                {a.estimated && <span className="mr-1 text-[var(--accent)]">≈</span>}
                                {a.orb}
                              </span>
                            </div>
                            <p className="mt-1 text-[var(--muted)]">{a.interpretation}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <ul className="grid gap-1 text-xs text-[var(--muted)] sm:grid-cols-2">
                {facts.map((fact) => <li key={fact}>{fact}</li>)}
              </ul>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/compatibility"
                  className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
                >
                  {t("goCompatibility")}
                </Link>
                <Link
                  href="/birth-chart"
                  className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
                >
                  {t("goChart")}
                </Link>
              </div>

              <NextStepCard locale={locale} current="astrologer" />
            </div>
          </details>
        </div>
      )}

      {hasResult ? (
        <details
          data-astrologer-profile="collapsed"
          className="order-2 mx-auto w-full max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)]"
        >
          <summary className="cursor-pointer px-6 py-5 text-lg font-semibold text-[var(--accent-soft)] sm:px-9">
            {t("profileTitle")}
          </summary>
          <div className="px-6 pb-6 sm:px-9">{profileSection}</div>
        </details>
      ) : (
        <div className="order-1 mx-auto w-full max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-9">
          <h2 className="text-lg font-semibold text-[var(--accent-soft)]">{t("profileTitle")}</h2>
          {profileSection}
        </div>
      )}
    </div>
  );
}
