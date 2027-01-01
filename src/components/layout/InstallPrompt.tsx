"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { isInAppBrowser } from "@/features/birth-chart/share-image";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Dismissals are honoured for 30 days; a successful install is remembered for a year. */
const DISMISS_KEY = "astra.install-prompt.dismissed.v2";
const DISMISS_MS = 30 * 24 * 60 * 60 * 1000;
const INSTALLED_MS = 365 * 24 * 60 * 60 * 1000;
/** Only interrupt a reader who has actually stayed: 15 s of visible time first. */
const ENGAGE_MS = 15_000;

type PromptMode = "android" | "ios" | null;

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** iOS Safari only: other iOS browsers use different (or no) home-screen menus. */
function isIosSafari(): boolean {
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && window.navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  if (/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|Focus\//i.test(ua)) return false;
  return /Safari\//i.test(ua);
}

function suppressedUntil(): number {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    const until = raw ? Number(raw) : 0;
    return Number.isFinite(until) ? until : 0;
  } catch {
    // Private browsing can block storage; treat as never dismissed for this page view.
    return 0;
  }
}

function rememberSuppression(ms: number) {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now() + ms));
  } catch {
    // Nothing else can be done safely; the banner still closes for this page view.
  }
}

/** Home-screen install hint. Never asks for an account, location or notification permission. */
export function InstallPrompt() {
  const t = useTranslations("Install");
  const [mode, setMode] = useState<PromptMode>(null);
  const deferredRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isStandalone() || suppressedUntil() > Date.now() || isInAppBrowser()) return;

    let visibleMs = 0;
    let shown = false;
    let eligible = false;
    let tick: number | null = null;

    const show = (next: Exclude<PromptMode, null>) => {
      if (shown) return;
      shown = true;
      setMode(next);
    };

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      deferredRef.current = event as BeforeInstallPromptEvent;
      if (eligible) show("android");
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    tick = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      visibleMs += 1000;
      if (visibleMs < ENGAGE_MS) return;
      if (tick !== null) {
        window.clearInterval(tick);
        tick = null;
      }
      eligible = true;
      if (deferredRef.current) show("android");
      else if (isIosSafari()) show("ios");
    }, 1000);

    return () => {
      if (tick !== null) window.clearInterval(tick);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  if (!mode) return null;

  function dismiss() {
    rememberSuppression(DISMISS_MS);
    setMode(null);
  }

  async function install() {
    const prompt = deferredRef.current;
    if (!prompt) return;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      rememberSuppression(choice.outcome === "accepted" ? INSTALLED_MS : DISMISS_MS);
    } finally {
      setMode(null);
    }
  }

  return (
    <aside
      aria-label={t("title")}
      data-install-prompt
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(16px,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[#0B1023]/95 p-4 shadow-2xl backdrop-blur">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-[var(--accent)]">{t("title")}</p>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            {mode === "ios" ? t("iosBody") : t("androidBody")}
          </p>
          {mode === "android" && (
            <button
              type="button"
              onClick={() => void install()}
              className="mt-3 min-h-11 rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
            >
              {t("install")}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("closeLabel")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-base text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          ×
        </button>
      </div>
    </aside>
  );
}
