"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED_KEY = "astra.install-prompt.dismissed.v1";

type PromptMode = "android" | "ios" | null;

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosBrowser(): boolean {
  const ua = window.navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (ua.includes("Macintosh") && window.navigator.maxTouchPoints > 1)
  );
}

function wasDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    window.sessionStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    // Private browsing can block storage; the banner remains dismissible for this render.
  }
}

/** Home-screen install hint. Never asks for an account, location or notification permission. */
export function InstallPrompt() {
  const t = useTranslations("Install");
  const [mode, setMode] = useState<PromptMode>(null);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isStandalone() || wasDismissed()) return;

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      if (isStandalone() || wasDismissed()) return;
      setDeferred(event as BeforeInstallPromptEvent);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    const timer = window.setTimeout(() => {
      if (deferred || isStandalone() || wasDismissed()) return;
      if (isIosBrowser()) setMode("ios");
    }, 900);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, [deferred]);

  if (!mode) return null;

  function dismiss() {
    rememberDismissal();
    setMode(null);
    setDeferred(null);
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    dismiss();
  }

  return (
    <aside
      aria-label={t("title")}
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(16px,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[#0B1023]/95 p-4 shadow-2xl backdrop-blur">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-[var(--accent)]">{t("title")}</p>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            {mode === "ios" ? t("iosBody") : t("androidBody")}
          </p>
          {mode === "android" && deferred && (
            <button
              type="button"
              onClick={install}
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
