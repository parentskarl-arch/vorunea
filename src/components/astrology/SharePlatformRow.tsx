"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { trackEvent } from "@/lib/analytics";
import { copyText } from "@/lib/web-share";

export type ShareAudience = "cn" | "intl";

/**
 * Resolve the share audience: Chinese platforms for visitors in China or the
 * zh locale, international platforms otherwise. Country comes from the edge
 * via /api/geo; until it resolves (or if it fails) the locale decides.
 */
export function useShareAudience(locale: string): ShareAudience {
  const [country, setCountry] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/geo")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && d && typeof d.country === "string") setCountry(d.country);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return locale === "zh" || country === "CN" ? "cn" : "intl";
}

const CHIP =
  "rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--foreground)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]";

/**
 * Platform row inside the share modal. WeChat and Xiaohongshu have no web
 * share endpoints, so their chips save the image locally and show a
 * step-by-step guide; Weibo, X, Facebook, WhatsApp and Telegram use their
 * official web intent URLs.
 */
export function SharePlatformRow({
  audience,
  shareText,
  url,
  onSaveImage,
  guideWeChatKey = "guideWeChat",
  guideRedbookKey = "guideRedbook",
  detail = "platform",
}: {
  audience: ShareAudience;
  shareText: string;
  url: string;
  onSaveImage: () => void;
  guideWeChatKey?: "guideWeChat" | "guideDrawWeChat";
  guideRedbookKey?: "guideRedbook" | "guideDrawRedbook";
  detail?: string;
}) {
  const t = useTranslations("Share");
  const [hint, setHint] = useState<string | null>(null);
  const enc = encodeURIComponent;

  function openIntent(name: string, href: string) {
    trackEvent("share_created", null, null, detail);
    setHint(null);
    window.open(href, "_blank", "noopener,noreferrer");
  }

  function saveAndGuide(key: "guideWeChat" | "guideRedbook" | "guideDrawWeChat" | "guideDrawRedbook") {
    trackEvent("share_created", null, null, detail);
    onSaveImage();
    setHint(t(key));
  }

  async function copyCaption() {
    const ok = await copyText(`${shareText}\n${url}`);
    if (ok) {
      trackEvent("share_created", null, null, detail);
      setHint(t("copied"));
    }
  }

  return (
    <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
      <p className="text-[11px] font-medium text-[var(--muted)]">{t("platformsTitle")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {audience === "cn" ? (
          <>
            <button type="button" className={CHIP} onClick={() => saveAndGuide(guideWeChatKey)}>
              微信
            </button>
            <button type="button" className={CHIP} onClick={() => saveAndGuide(guideRedbookKey)}>
              小红书
            </button>
            <button
              type="button"
              className={CHIP}
              onClick={() =>
                openIntent(
                  "weibo",
                  `https://service.weibo.com/share/share.php?title=${enc(shareText)}&url=${enc(url)}`,
                )
              }
            >
              微博
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={CHIP}
              onClick={() =>
                openIntent("x", `https://twitter.com/intent/tweet?text=${enc(shareText)}&url=${enc(url)}`)
              }
            >
              X
            </button>
            <button
              type="button"
              className={CHIP}
              onClick={() =>
                openIntent("facebook", `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`)
              }
            >
              Facebook
            </button>
            <button
              type="button"
              className={CHIP}
              onClick={() => openIntent("whatsapp", `https://wa.me/?text=${enc(`${shareText} ${url}`)}`)}
            >
              WhatsApp
            </button>
            <button
              type="button"
              className={CHIP}
              onClick={() =>
                openIntent("telegram", `https://t.me/share/url?url=${enc(url)}&text=${enc(shareText)}`)
              }
            >
              Telegram
            </button>
          </>
        )}
        <button type="button" className={CHIP} onClick={copyCaption}>
          {t("copyCaption")}
        </button>
      </div>
      {hint && (
        <p className="mt-2 text-[11px] leading-5 text-[var(--accent-soft)]" role="status">
          {hint}
        </p>
      )}
    </div>
  );
}
