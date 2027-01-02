"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  EXTRA_DRAW_COST,
  MAX_DRAWS_PER_DAY,
  applyCheckIn,
  applyExtraDraw,
  applyFirstDraw,
  createInitialLedger,
  deviceLocalDate,
  pointsSummary,
  type LedgerErrorCode,
  type PointsLedger,
} from "@/features/daily-draw/ledger";
import { buildDailyDraw, buildSkySummary, type DailyDrawCard } from "@/features/daily-draw/fortune";
import type { DailyDrawAiContent } from "@/features/daily-draw/ai-prose";
import { SKY_BASIS_NOTE } from "@/features/daily-draw/copy";
import { DRAW_UI } from "@/features/daily-draw/ui";
import {
  buildPersonalReading,
  readNatalContext,
  type NatalContext,
} from "@/features/daily-draw/personal";
import type { DailySky } from "@/features/horoscope/calculator";
import { trackEvent } from "@/lib/analytics";
import { readDrawHistory, writeDrawHistory } from "@/lib/daily-draw-store";
import { daysBetween, readNightNote, rememberCardEcho, writeNightNote } from "@/lib/daily-draw-memory";
import { readPointsLedger, writePointsLedger } from "@/lib/points-store";
import { buildDailyDrawCardSvg } from "@/features/daily-draw/share-card";
import {
  dailyDrawFileName,
  detectShareSupport,
  isInAppBrowser,
  isIOSDevice,
  isTouchDevice,
  jpegFileName,
  svgToPngAsset,
  triggerDataUrlDownload,
  triggerPngDownload,
  sharePng,
  type PngAsset,
} from "@/features/birth-chart/share-image";
import { MOBILE_SAVE_COPY } from "@/features/share/mobile-save";
import { SharePlatformRow, useShareAudience } from "./SharePlatformRow";
import { DailyDrawKeepNote } from "./DailyDrawKeepNote";
import { AccuracyFeedback } from "./AccuracyFeedback";
import { NextStepCard } from "./NextStepCard";
import { markJourneyStep } from "@/lib/journey-store";
import type { Locale } from "@/types";

type Notice = { kind: "reward" | "spent" | "error" | "info"; text: string } | null;

const ERROR_KEYS: Record<LedgerErrorCode, string> = {
  invalid_date: "clockBackwards",
  clock_backwards: "clockBackwards",
  already_claimed: "checkedIn",
  free_draw_first: "drawNow",
  draw_limit_reached: "drawLimit",
  insufficient_points: "insufficient",
};

const REVEAL_MS = 1100;

/**
 * Interactive Daily Draw and Starlight panel.
 *
 * All state lives in this browser: the points ledger and today's revealed card
 * indices. Sky data comes from the same-origin `/api/daily-draw` endpoint for
 * the device-local date. Personalization reads only the visitor's own
 * consented, device-local birth profile. No birth details or permissions are
 * required for the draw itself.
 */
export function DailyDrawPanel() {
  const t = useTranslations("DailyDraw");
  const locale: Locale = useLocale() === "zh" ? "zh" : "en";
  const [today, setToday] = useState<string | null>(null);
  const [sky, setSky] = useState<DailySky | null>(null);
  const [ledger, setLedger] = useState<PointsLedger | null>(null);
  const [indexes, setIndexes] = useState<number[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareAsset, setShareAsset] = useState<PngAsset | null>(null);
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [touch, setTouch] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const checkInRef = useRef(false);
  const drawingRef = useRef(false);
  const [natal, setNatal] = useState<NatalContext | null>(null);
  const [confirmRedraw, setConfirmRedraw] = useState(false);
  const [echo, setEcho] = useState<{ cardId: string; days: number; prevNote: string } | null>(null);
  const [nightText, setNightText] = useState("");
  const [nightSaved, setNightSaved] = useState(false);
  const [aiByCard, setAiByCard] = useState<Record<string, DailyDrawAiContent>>({});
  const audience = useShareAudience(locale);
  const mobileCopy = MOBILE_SAVE_COPY[locale];
  const ui = DRAW_UI[locale];
  const tShare = useTranslations("Share");

  useEffect(() => {
    // Hydration-safe: touch capability is only known on the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTouch(isTouchDevice());
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const date = deviceLocalDate();
      setToday(date);
      setLedger(readPointsLedger(date));
      setIndexes(readDrawHistory(date));
      setNatal(readNatalContext());
      setNightText(readNightNote(date));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!today) return;
    const controller = new AbortController();
    fetch(`/api/daily-draw?date=${today}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { sky?: DailySky } | null) => {
        if (data?.sky) setSky(data.sky);
      })
      .catch(() => {
        // Render stays usable with the points balance even if sky fetch fails.
      });
    return () => controller.abort();
  }, [today]);

  // Static SSR baseline: deterministic, no clock read, so hydration is clean.
  const baselineDate = "2000-01-01";
  const currentLedger = ledger ?? createInitialLedger(baselineDate);
  const currentDate = today ?? baselineDate;
  const ready = Boolean(today && ledger);
  const summary = pointsSummary(currentLedger, currentDate);
  const skySummary = sky ? buildSkySummary(sky, locale) : null;
  const cards: DailyDrawCard[] =
    sky ? indexes.map((index) => buildDailyDraw(currentDate, index, locale, sky)) : [];
  const latest = cards[cards.length - 1] ?? null;
  const aiKey = latest ? `${latest.date}|${latest.drawIndex}|${locale}` : "";
  const latestAi = aiKey ? aiByCard[aiKey] ?? null : null;
  const nextIndex = indexes.length + 1;
  const canDraw = ready && Boolean(sky) && !summary.clockBackwards && nextIndex <= MAX_DRAWS_PER_DAY;
  const canAfford = nextIndex === 1 || summary.balance >= EXTRA_DRAW_COST;
  const personal = sky && natal ? buildPersonalReading(sky, natal, locale) : null;
  const latestDate = latest?.date ?? "";
  const latestDrawIndex = latest?.drawIndex ?? 0;
  useEffect(() => {
    if (!latestDate || !aiKey || aiByCard[aiKey]) return;
    const controller = new AbortController();
    fetch("/api/daily-draw/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: latestDate, drawIndex: latestDrawIndex, locale }),
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ai?: DailyDrawAiContent } | null) => {
        if (data?.ai && !controller.signal.aborted) {
          setAiByCard((prev) => ({ ...prev, [aiKey]: data.ai! }));
        }
      })
      .catch(() => {
        // Verified rule card stays visible.
      });
    return () => controller.abort();
  }, [latestDate, latestDrawIndex, aiKey, locale, aiByCard]);

  function showError(code?: LedgerErrorCode) {
    setNotice({ kind: "error", text: t(ERROR_KEYS[code ?? "clock_backwards"]) });
  }

  function commit(next: PointsLedger) {
    writePointsLedger(next);
    setLedger(next);
  }

  function handleCheckIn() {
    if (!ready || checkInRef.current) return;
    checkInRef.current = true;
    // Re-read synchronously before writing: a rapid double tap must not award twice.
    const result = applyCheckIn(readPointsLedger(currentDate), currentDate, new Date().toISOString());
    checkInRef.current = false;
    if (!result.ok) {
      showError(result.code);
      return;
    }
    commit(result.ledger);
    setNotice({ kind: "reward", text: t("rewardToast", { amount: result.reward }) });
  }

  function handleDraw() {
    if (!sky || !canDraw || drawing || drawingRef.current) return;
    // Intent signal: the first tap on the draw button, before the reveal timer.
    if (nextIndex === 1) trackEvent("daily_card_start");
    // Extra draws spend Starlight: ask once, inline, instead of acting on the first tap.
    if (nextIndex > 1 && !confirmRedraw) {
      setConfirmRedraw(true);
      return;
    }
    setConfirmRedraw(false);
    performDraw();
  }

  function performDraw() {
    if (!sky || !canDraw || drawing || drawingRef.current) return;
    drawingRef.current = true;
    const freshLedger = readPointsLedger(currentDate);
    const freshIndexes = readDrawHistory(currentDate);
    const next = freshIndexes.length + 1;
    if (next > MAX_DRAWS_PER_DAY) {
      drawingRef.current = false;
      return;
    }
    const first = next === 1;
    const result = first
      ? applyFirstDraw(freshLedger, currentDate, new Date().toISOString())
      : applyExtraDraw(freshLedger, currentDate, new Date().toISOString());
    if (!result.ok) {
      drawingRef.current = false;
      showError(result.code);
      return;
    }
    setDrawing(true);
    setNotice(null);
    window.setTimeout(() => {
      const nextIndexes = [...freshIndexes, next];
      writeDrawHistory(currentDate, nextIndexes);
      const revealed = buildDailyDraw(currentDate, next, locale, sky);
      const prevDate = rememberCardEcho(revealed.cardId, currentDate);
      const daysAgo = prevDate ? daysBetween(prevDate, currentDate) : NaN;
      setEcho(
        prevDate && Number.isFinite(daysAgo) && daysAgo >= 1
          ? { cardId: revealed.cardId, days: daysAgo, prevNote: readNightNote(prevDate) }
          : null
      );
      setIndexes(nextIndexes);
      commit(result.ledger);
      setNightText(readNightNote(currentDate));
      setNightSaved(false);
      if (first) {
        trackEvent("daily_card_complete");
        markJourneyStep("daily_draw", currentDate);
      } else {
        trackEvent("daily_card_redraw");
      }
      setDrawing(false);
      drawingRef.current = false;
      if (first) {
        setNotice({ kind: "reward", text: t("rewardToast", { amount: result.reward }) });
      } else {
        setNotice({ kind: "spent", text: t("spentToast") });
      }
    }, REVEAL_MS);
  }

  const shareUrl = `https://vorunea.com/${locale}/daily-draw`;
  const shareText = latest
    ? locale === "zh"
      ? `【Vorunea 今日星签 · ${latest.date}】\n${latest.glyph} ${latest.title}\n${latestAi?.line ?? latest.line}\n今日小动作：${latestAi?.action ?? latest.action}\n今日星象关联：${latest.skyFact}\n来抽你的：${shareUrl}`
      : `Vorunea Daily Draw · ${latest.date}\n${latest.glyph} ${latest.title}\n${latestAi?.line ?? latest.line}\nToday's small step: ${latestAi?.action ?? latest.action}\nToday's sky connection: ${latest.skyFact}\nDraw yours: ${shareUrl}`
    : "";

  /** Open the same platform-aware share dialog used by the birth chart pages. */
  async function handleShare() {
    if (!latest || !today || shareBusy) return;
    setShareBusy(true);
    setShareNotice(null);
    try {
      const asset = await svgToPngAsset(buildDailyDrawCardSvg(latest, locale));
      setShareAsset(asset);
      // JPEG data: URL preview so phones can long-press to save it, and it
      // stays under the ~1 MB base64 image limit of Huawei Browser / ArkWeb.
      setSharePreviewUrl(asset.previewDataUrl);
      setShareOpen(true);
    } catch {
      setNotice({ kind: "error", text: t("shareFailed") });
    } finally {
      setShareBusy(false);
    }
  }

  async function handleNativeShare() {
    if (!shareAsset) return;
    const result = await sharePng(shareAsset.blob, dailyDrawFileName(locale), "Vorunea", shareText, shareUrl);
    if (result === "files" || result === "text") {
      trackEvent("share_created", null, null, "daily_card");
      closeShare();
    } else if (result === "cancelled") {
      setShareNotice(tShare("cancelled"));
    } else {
      setShareNotice(t("shareHint"));
    }
  }

  async function handleSaveToAlbum() {
    if (!shareAsset) return;
    const fileName = dailyDrawFileName(locale);
    if (isInAppBrowser()) {
      // WeChat-style webviews block downloads and have no usable share
      // sheet; the preview is a data: URL, so long-press is the working path.
      setShareNotice(mobileCopy.longPressOnly);
      return;
    }
    if (isIOSDevice()) {
      // iOS share sheet has a built-in "Save Image" action that lands in Photos.
      if (detectShareSupport(fileName).canShareFiles) {
        const result = await sharePng(shareAsset.blob, fileName, "Vorunea", shareText, shareUrl);
        if (result === "files") {
          trackEvent("share_created", null, null, "daily_card");
          closeShare();
          return;
        }
        if (result === "cancelled") {
          setShareNotice(tShare("cancelled"));
          return;
        }
      }
      // data:/blob: downloads never reach the iOS photo library; the preview
      // (JPEG data: URL) is long-press savable in Safari, so point there.
      setShareNotice(mobileCopy.longPressOnly);
      return;
    }
    // Android / HarmonyOS: blob: URL downloads can be dropped by Huawei Browser
    // on HarmonyOS (ArkWeb), so download the compact JPEG straight from its
    // data: URL. The click runs inside the gesture handler.
    triggerDataUrlDownload(shareAsset.previewDataUrl, jpegFileName(fileName));
    setShareNotice(mobileCopy.downloadStarted);
  }

  function closeShare() {
    setShareOpen(false);
    setShareNotice(null);
  }

  const drawButtonText =
    nextIndex === 1
      ? t("drawNow")
      : nextIndex > MAX_DRAWS_PER_DAY
        ? t("drawLimit")
        : t("drawAgain");

  return (
    <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
      <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{t("eyebrow")}</p>
      <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">{t("subtitle")}</p>

      {/* Starlight balance and daily check-in */}
      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--muted)]">{t("balanceLabel")}</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--accent)]">✦ {summary.balance}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">{t("freeNote")}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--muted)]">{t("streakLabel")}</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--foreground)]">{summary.streak}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {summary.nextMilestone
              ? t("nextMilestone", {
                  days: summary.nextMilestone.days - summary.streak,
                  reward: summary.nextMilestone.reward,
                })
              : "✦"}
          </p>
        </div>
        <div className="flex flex-col justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
          <button
            type="button"
            onClick={handleCheckIn}
            disabled={!ready || summary.checkedIn || summary.clockBackwards}
            className="min-h-11 w-full rounded-full border border-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[#0b0f1e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {summary.checkedIn ? t("checkedIn") : t("checkinButton")}
          </button>
        </div>
      </section>

      {/* Real sky of the device-local date */}
      {skySummary && (
        <section className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-3 text-xs text-[var(--muted)]">
          <span>{t("dateLabel")}: {skySummary.date}</span>
          <span>☉ {skySummary.sunSignLabel}</span>
          <span>☽ {skySummary.moonSignLabel}</span>
          <span>{skySummary.moonPhaseLabel} · {skySummary.illumination}%</span>
        </section>
      )}

      {summary.clockBackwards && (
        <p className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
          {t("clockBackwards")}
        </p>
      )}

      {/* Draw action */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleDraw}
          disabled={!canDraw || !canAfford || drawing || confirmRedraw}
          className="min-h-12 rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {drawing ? t("drawing") : drawButtonText}
        </button>
        {nextIndex <= MAX_DRAWS_PER_DAY && !canAfford && (
          <span className="text-xs text-[var(--muted)]">{t("insufficient")}</span>
        )}
        {nextIndex > MAX_DRAWS_PER_DAY && (
          <span className="text-xs text-[var(--muted)]">{t("drawLimit")}</span>
        )}
      </div>
      <p className="mt-2 max-w-2xl text-[11px] leading-5 text-[var(--muted)]">
        {ui.preDraw(EXTRA_DRAW_COST, MAX_DRAWS_PER_DAY)}
      </p>
      {confirmRedraw && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface-raised)] px-4 py-3 text-xs">
          <span className="text-[var(--foreground)]">{ui.confirmAsk(EXTRA_DRAW_COST, summary.balance)}</span>
          <button
            type="button"
            onClick={performDraw}
            className="min-h-11 rounded-full bg-[var(--accent)] px-4 text-xs font-semibold text-[#0b0f1e]"
          >
            {ui.confirmYes}
          </button>
          <button
            type="button"
            onClick={() => setConfirmRedraw(false)}
            className="min-h-11 rounded-full border border-[var(--border-subtle)] px-4 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            {ui.confirmNo}
          </button>
        </div>
      )}

      {notice && (
        <p
          role="status"
          className={`mt-4 text-xs ${notice.kind === "error" ? "text-amber-200" : "text-[var(--accent)]"}`}
        >
          {notice.text}
        </p>
      )}

      {/* Revealed card */}
      <section className="mt-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
        {drawing ? (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <span className="draw-shimmer text-6xl text-[var(--accent)]" aria-hidden="true">✧</span>
            <p className="mt-6 text-sm text-[var(--muted)]">{t("drawingNote")}</p>
          </div>
        ) : latest ? (
          <div className="draw-reveal">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="tracking-[0.2em] text-[var(--accent)]">
                {t("cardEyebrow", { index: latest.drawIndex })}
              </span>
              <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[var(--muted)]">
                {latest.tierLabel} · {latest.isFree ? t("freeTag") : t("paidTag")}
              </span>
            </div>
            <div className="mt-6 flex items-center gap-4">
              <span className="text-4xl text-[var(--accent)]" aria-hidden="true">{latest.glyph}</span>
              <div>
                <p className="text-xs tracking-wider text-[var(--muted)]">{latest.tierLabel}</p>
                <h2 className="mt-1 text-2xl font-semibold">{latest.title}</h2>
              </div>
            </div>
            <p className="mt-6 whitespace-pre-line text-sm leading-7 text-[var(--foreground)]">{latestAi?.line ?? latest.line}</p>
            <AccuracyFeedback
              surface="daily_card"
              content={`${latest.cardId}|${latestAi?.line ?? latest.line}`}
              locale={locale}
              className="mt-5"
            />
            {echo && echo.cardId === latest.cardId && (
              <div className="mt-4 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-4">
                <p className="text-xs font-medium text-[var(--accent-soft)]">{ui.echoTitle(echo.days)}</p>
                <p className="mt-1 text-sm leading-7 text-[var(--foreground)]">{ui.echoBody(echo.prevNote)}</p>
              </div>
            )}
            <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
              <p className="text-xs text-[var(--muted)]">{t("skyBasis")} · {latest.anchorLabel}</p>
              <p className="mt-1 text-sm text-[var(--accent-soft)]">{latest.skyFact}</p>
              <p className="mt-2 text-[11px] leading-5 text-[var(--muted)]">{SKY_BASIS_NOTE[locale]}</p>
            </div>
            {personal && (
              <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
                <p className="text-xs text-[var(--muted)]">{t("personalTitle")}</p>
                <p className="mt-1 text-sm leading-7 text-[var(--foreground)]">{personal.line}</p>
                {personal.estimated && (
                  <p className="mt-2 text-[11px] text-[var(--muted)]">{t("personalEstimatedNote")}</p>
                )}
              </div>
            )}
            {!personal && (
              <p className="mt-4 text-xs leading-6 text-[var(--muted)]">
                {t("personalTeaser")}{" "}
                <Link href="/birth-chart" className="inline-flex min-h-[44px] items-center text-[var(--accent)] underline-offset-2 hover:underline">
                  {t("personalTeaserLink")}
                </Link>
              </p>
            )}
            <div className="mt-4">
              <p className="text-xs text-[var(--muted)]">{t("actionTitle")}</p>
              <p className="mt-1 text-sm text-[var(--foreground)]">{latestAi?.action ?? latest.action}</p>
            </div>
            {(latestAi?.question ?? latest.question) && (
              <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
                <p className="text-xs text-[var(--muted)]">{ui.questionTitle}</p>
                <p className="mt-1 text-sm leading-7 text-[var(--foreground)]">{latestAi?.question ?? latest.question}</p>
              </div>
            )}
            <DailyDrawKeepNote key={latest.cardId + latest.drawIndex} locale={locale} />
            <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <p className="text-xs font-medium text-[var(--accent-soft)]">{ui.nightTitle}</p>
              <textarea
                value={nightText}
                onChange={(e) => {
                  setNightText(e.target.value);
                  setNightSaved(false);
                }}
                maxLength={200}
                rows={2}
                placeholder={ui.nightPlaceholder}
                aria-label={ui.nightTitle}
                className="mt-2 w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-3 text-sm leading-6 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
              />
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (writeNightNote(currentDate, nightText)) setNightSaved(true);
                  }}
                  className="min-h-11 rounded-full border border-[var(--accent)]/60 px-4 text-xs text-[var(--accent)] hover:bg-[var(--accent)]/10"
                >
                  {ui.nightSave}
                </button>
                <span className="text-[11px] leading-5 text-[var(--muted)]">
                  {nightSaved ? ui.nightSaved : ui.nightHint}
                </span>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={handleShare}
                disabled={shareBusy}
                className="min-h-11 rounded-full border border-[var(--accent)] px-5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[#0b0f1e] disabled:opacity-60"
              >
                {shareBusy ? t("sharePreparing") : t("shareButton")}
              </button>
              <span className="text-[11px] text-[var(--muted)]">{t("shareNote")}</span>
            </div>
            <NextStepCard locale={locale} current="daily_draw" className="mt-4" />
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <span className="text-5xl text-[var(--accent)]" aria-hidden="true">✧</span>
            <p className="mt-5 max-w-md text-sm leading-7 text-[var(--muted)]">
              {t("subtitle")}
            </p>
          </div>
        )}
      </section>

      {/* Today's revealed cards */}
      {cards.length > 0 && (
        <section className="mt-10">
          <h2 className="text-base font-semibold text-[var(--accent-soft)]">{t("historyTitle")}</h2>
          <ul className="mt-4 space-y-2">
            {cards.map((card) => (
              <li
                key={card.drawIndex}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-xs"
              >
                <span className="text-[var(--foreground)]">
                  {card.glyph} {t("cardEyebrow", { index: card.drawIndex })} · {card.title}
                </span>
                <span className="text-[var(--muted)]">{card.skyFact}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Rules */}
      <section className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
        <button
          type="button"
          onClick={() => setShowRules((v) => !v)}
          aria-expanded={showRules}
          className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[var(--accent-soft)]"
        >
          <span>{t("rulesTitle")}</span>
          <span className="text-xs text-[var(--muted)]">{showRules ? "−" : "+"}</span>
        </button>
        {showRules && (
          <div className="mt-4 space-y-4 text-xs leading-6 text-[var(--muted)]">
            <p>{t("rulesIntro")}</p>
            <p>{t("freeNote")}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-[var(--foreground)]">{t("earnCheckin")}</p>
                <p className="text-[var(--accent)]">{t("earnCheckinValue")}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-[var(--foreground)]">{t("earnFirst")}</p>
                <p className="text-[var(--accent)]">{t("earnFirstValue")}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-[var(--foreground)]">{t("earnHoroscope")}</p>
                <p className="text-[var(--accent)]">{t("earnHoroscopeValue")}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-[var(--foreground)]">{t("earnStreak")}</p>
                <p className="text-[var(--accent)]">{t("earnStreakValue")}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3">
                <p className="text-[var(--foreground)]">{t("spendExtra")}</p>
                <p className="text-[var(--accent)]">{t("spendExtraValue")}</p>
              </div>
            </div>
            <p>{t("privacyNote")}</p>
            <p>{t("disclaimer")}</p>
          </div>
        )}
      </section>

      {shareOpen && sharePreviewUrl && shareAsset && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-label={t("shareModalTitle")}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeShare();
          }}
        >
          <div
            className="flex min-h-full items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeShare();
            }}
          >
            <div className="w-full max-w-sm rounded-3xl border border-[var(--border-subtle)] bg-[#0B1023] p-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--accent-soft)]">{t("shareModalTitle")}</p>
                <button
                  type="button"
                  onClick={closeShare}
                  className="min-h-9 rounded-full border border-[var(--border-subtle)] px-3 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  {tShare("close")}
                </button>
              </div>
              <div className="mt-3 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sharePreviewUrl}
                  alt={t("shareModalTitle")}
                  className="share-preview-img w-auto rounded-2xl border border-[var(--border-subtle)]"
                />
              </div>
              {touch ? (
                <p
                  data-mobile-save-hint
                  className="mt-3 rounded-2xl bg-[var(--accent)]/10 px-3 py-2 text-center text-xs font-medium leading-5 text-[var(--accent)]"
                >
                  {mobileCopy.hint}
                </p>
              ) : (
                <p className="mt-3 text-center text-[11px] leading-5 text-[var(--muted)]">{t("shareHint")}</p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {touch ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleSaveToAlbum()}
                      className="min-h-11 rounded-full bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#0b0f1e]"
                    >
                      {mobileCopy.album}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerDataUrlDownload(shareAsset.previewDataUrl, jpegFileName(dailyDrawFileName(locale)));
                        setShareNotice(t("shareSaved"));
                      }}
                      className="min-h-11 rounded-full border border-[var(--accent)]/60 px-3 py-2 text-xs text-[var(--accent)] hover:bg-[var(--accent)]/10"
                    >
                      {t("shareSaveImage")}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        triggerPngDownload(shareAsset.blob, dailyDrawFileName(locale));
                        setShareNotice(t("shareSaved"));
                      }}
                      className="min-h-11 rounded-full border border-[var(--accent)]/60 px-3 py-2 text-xs text-[var(--accent)] hover:bg-[var(--accent)]/10"
                    >
                      {t("shareSaveImage")}
                    </button>
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="min-h-11 rounded-full bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#0b0f1e]"
                    >
                      {tShare("share")}
                    </button>
                  </>
                )}
              </div>
              {shareNotice && (
                <p className="mt-2 text-center text-[11px] text-[var(--accent-soft)]" role="status">
                  {shareNotice}
                </p>
              )}
              <SharePlatformRow
                audience={audience}
                shareText={shareText}
                url={shareUrl}
                detail="daily_card"
                onSaveImage={() => {
                  if (touch) void handleSaveToAlbum();
                  else triggerPngDownload(shareAsset.blob, dailyDrawFileName(locale));
                }}
                guideWeChatKey="guideDrawWeChat"
                guideRedbookKey="guideDrawRedbook"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
