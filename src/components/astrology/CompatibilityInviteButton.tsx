"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/types";
import { INVITE_COPY } from "@/features/compatibility/invite-copy";
import {
  buildInviteHash,
  buildInviteQuery,
  encodeInvite,
  type InvitePerson,
} from "@/features/compatibility/invite";
import { canWebShare, copyText, shareOrCopy } from "@/lib/web-share";
import { trackEvent } from "@/lib/analytics";

/**
 * "Invite link" control for a finished synastry.
 *
 * Only rendered when the browser already holds both profiles (i.e. for the
 * person who just ran the chart). The link carries the two profiles in its
 * URL fragment; the panel spells that out before the link is shared.
 */
export function CompatibilityInviteButton({
  personA,
  personB,
  locale,
}: {
  personA: InvitePerson;
  personB: InvitePerson;
  locale: Locale;
}) {
  const copy = INVITE_COPY[locale];
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setCanShare(canWebShare()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function openPanel() {
    const token = encodeInvite(personA, personB);
    if (!token) {
      setUrl(null);
      setFailed(true);
      setOpen(true);
      return;
    }
    const base = `${window.location.origin}/${locale}/compatibility`;
    setUrl(`${base}${buildInviteQuery()}${buildInviteHash(token)}`);
    setFailed(false);
    setNotice(null);
    setOpen(true);
    trackEvent("share_created", null, null, "compatibility");
  }

  async function handleCopy() {
    if (!url) return;
    const ok = await copyText(url);
    setNotice(ok ? copy.copied : copy.copyFailed);
  }

  async function handleSend() {
    if (!url) return;
    const text =
      locale === "zh"
        ? "我用 Vorunea 算了一份合盘，点开就能看到："
        : "I ran a synastry on Vorunea — open this link to see it:";
    const outcome = await shareOrCopy({ title: "Vorunea", text, url });
    if (outcome === "shared") {
      setOpen(false);
      return;
    }
    if (outcome === "cancelled") return;
    setNotice(outcome === "copied" ? copy.copied : copy.copyFailed);
  }

  return (
    <>
      <button
        type="button"
        onClick={openPanel}
        data-compat-invite
        className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/60 px-4 py-2 text-xs font-medium text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/10"
      >
        <span aria-hidden="true">✉</span>
        {copy.button}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-label={copy.panelTitle}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            className="flex min-h-full items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div className="w-full max-w-sm rounded-3xl border border-[var(--border-subtle)] bg-[#0B1023] p-4 text-left shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--accent-soft)]">{copy.panelTitle}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  {copy.close}
                </button>
              </div>

              {failed || !url ? (
                <p className="mt-3 text-xs leading-6 text-rose-300" role="alert">
                  {copy.invalid}
                </p>
              ) : (
                <>
                  <p className="mt-3 text-[11px] leading-5 text-[var(--muted)]" data-invite-privacy>
                    {copy.privacy}
                  </p>
                  <p className="mt-3 text-[11px] font-medium tracking-wider text-[var(--accent)]">
                    {copy.linkLabel}
                  </p>
                  <code
                    data-invite-url
                    className="mt-1 block max-h-24 select-all break-all rounded-2xl border border-[var(--border-subtle)] bg-[#080B18] p-3 text-[11px] leading-5 text-[var(--accent-soft)]"
                  >
                    {url}
                  </code>
                  <div className={canShare ? "mt-4 grid grid-cols-2 gap-2" : "mt-4 grid grid-cols-1 gap-2"}>
                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      className="min-h-11 rounded-full bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#0b0f1e]"
                    >
                      {copy.copy}
                    </button>
                    {canShare && (
                      <button
                        type="button"
                        onClick={() => void handleSend()}
                        className="min-h-11 rounded-full border border-[var(--accent)]/60 px-3 py-2 text-xs text-[var(--accent)] hover:bg-[var(--accent)]/10"
                      >
                        {copy.send}
                      </button>
                    )}
                  </div>
                  {notice && (
                    <p className="mt-2 text-center text-[11px] text-[var(--accent-soft)]" role="status">
                      {notice}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
