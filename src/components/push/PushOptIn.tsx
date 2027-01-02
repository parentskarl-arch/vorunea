"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { KNOWN_SIGNS, readStoredSign, writeStoredSign, isKnownSign } from "@/lib/sign-preference";
import type { Locale, ZodiacSignId } from "@/types";

type Phase = "checking" | "idle" | "subscribed" | "ios-install" | "denied" | "unsupported" | "error";

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosSafari(): boolean {
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && window.navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  if (/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|Focus\//i.test(ua)) return false;
  return /Safari\//i.test(ua);
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

/**
 * Daily-horoscope push opt-in. Subscriptions are re-uploaded on every visit
 * (self-healing renew) because the server-side store is file-based and
 * serverless file systems are ephemeral. iOS requires the PWA to be installed
 * to the home screen before web push can be granted.
 */
export function PushOptIn({ locale }: { locale: Locale }) {
  const t = useTranslations("Push");
  const tZodiac = useTranslations("Zodiac.names");
  const [phase, setPhase] = useState<Phase>("checking");
  const [sign, setSign] = useState<ZodiacSignId>("libra");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState(false);

  useEffect(() => {
    const stored = readStoredSign();
    if (stored) setSign(stored);

    let cancelled = false;

    async function init() {
      if (typeof window === "undefined") return;
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        if (!cancelled) setPhase("unsupported");
        return;
      }
      if (isIosSafari() && !isStandalone()) {
        if (!cancelled) setPhase("ios-install");
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setPhase("denied");
        return;
      }

      try {
        // Race against a timeout: in dev the SW is intentionally not registered.
        const registration = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("no-sw")), 6000)),
        ]);
        const existing = await registration.pushManager.getSubscription();
        if (cancelled) return;
        if (existing) {
          // Self-healing renew: re-upload the subscription with current preferences.
          const json = existing.toJSON() as { endpoint?: string; keys?: { p256dh: string; auth: string } };
          if (json.endpoint && json.keys) {
            await fetch("/api/push/subscribe", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                endpoint: json.endpoint,
                keys: json.keys,
                locale,
                sign: readStoredSign(),
                tzOffsetMinutes: new Date().getTimezoneOffset(),
              }),
            }).catch(() => undefined);
          }
          setPhase("subscribed");
        } else {
          setPhase(Notification.permission === "granted" ? "idle" : "idle");
        }
      } catch {
        if (!cancelled) setPhase("unsupported");
      }
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const subscribe = useCallback(async () => {
    setBusy(true);
    setErrorMsg(false);
    try {
      const permission = await Notification.requestPermission();
      if (permission === "denied") {
        setPhase("denied");
        return;
      }
      const keyRes = await fetch("/api/push/vapid");
      if (!keyRes.ok) {
        setPhase("unsupported");
        return;
      }
      const { publicKey } = (await keyRes.json()) as { publicKey: string };
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      const subscription =
        existing ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        }));
      const json = subscription.toJSON() as { endpoint?: string; keys?: { p256dh: string; auth: string } };
      if (!json.endpoint || !json.keys) throw new Error("no-endpoint");

      writeStoredSign(sign);
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
          locale,
          sign,
          tzOffsetMinutes: new Date().getTimezoneOffset(),
        }),
      });
      if (!res.ok) throw new Error("subscribe-failed");
      setPhase("subscribed");
    } catch {
      setErrorMsg(true);
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }, [locale, sign]);

  const unsubscribe = useCallback(async () => {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      if (existing) {
        const json = existing.toJSON() as { endpoint?: string };
        await existing.unsubscribe();
        if (json.endpoint) {
          await fetch(`/api/push/subscribe?endpoint=${encodeURIComponent(json.endpoint)}`, {
            method: "DELETE",
          }).catch(() => undefined);
        }
      }
      setPhase("idle");
    } catch {
      setPhase("error");
      setErrorMsg(true);
    } finally {
      setBusy(false);
    }
  }, []);

  if (phase === "checking" || phase === "unsupported") return null;

  return (
    <section
      data-push-optin
      aria-label={t("title")}
      className="mx-auto mt-10 max-w-3xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6"
    >
      <h2 className="text-base font-semibold text-[var(--accent)]">{t("title")}</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{t("body")}</p>

      {phase === "ios-install" ? (
        <p className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4 text-sm leading-6 text-[var(--muted)]">
          {t("iosHint")}
        </p>
      ) : (
        <>
          <label className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]">
            {t("signLabel")}
            <select
              value={sign}
              onChange={(e) => {
                const next = e.target.value;
                if (isKnownSign(next)) {
                  setSign(next);
                  writeStoredSign(next);
                }
              }}
              className="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--foreground)]"
            >
              {KNOWN_SIGNS.map((id) => (
                <option key={id} value={id}>
                  {tZodiac(id)}
                </option>
              ))}
            </select>
          </label>

          {phase === "subscribed" ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-1 text-xs text-[var(--accent)]">
                {t("subscribedTag")}
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={() => void unsubscribe()}
                className="min-h-11 rounded-full border border-[var(--border-subtle)] px-5 text-xs text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {t("disable")}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => void subscribe()}
              className="mt-4 min-h-11 rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60"
            >
              {busy ? t("working") : t("enable")}
            </button>
          )}

          {phase === "denied" && (
            <p className="mt-3 text-xs leading-5 text-[var(--muted)]">{t("deniedNote")}</p>
          )}
          {(phase === "error" || errorMsg) && (
            <p className="mt-3 text-xs leading-5 text-[var(--status-danger, #e27a7a)]" role="alert">
              {t("errorNote")}
            </p>
          )}
          <p className="mt-3 text-[11px] leading-5 text-[var(--muted)]">{t("privacyNote")}</p>
        </>
      )}
    </section>
  );
}
