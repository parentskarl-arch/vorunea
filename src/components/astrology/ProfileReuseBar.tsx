"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { hasConsent, listProfiles, type SavedProfile } from "@/lib/profile-store";
import { savedProfileToState } from "@/lib/session-profile";
import type { BirthProfileState } from "./BirthProfileFields";
import type { Locale } from "@/types";

/**
 * Makes cross-page profile handoff transparent and reversible, and lets visitors
 * who opted in to local saves reuse a saved profile instead of retyping it.
 */
export function ProfileReuseBar({
  inherited = false,
  onClear,
  onPickSaved,
  locale,
  className = "",
}: {
  inherited?: boolean;
  onClear?: () => void;
  onPickSaved?: (state: BirthProfileState) => void;
  locale: Locale;
  className?: string;
}) {
  const t = useTranslations("ProfileReuse");
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProfiles(hasConsent() ? listProfiles() : []);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!inherited && profiles.length === 0) return null;

  return (
    <div className={`space-y-3 ${className}`}>
      {inherited && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--surface-raised)] px-4 py-3">
          <div className="text-xs leading-5">
            <p className="text-[var(--accent-soft)]">✦ {t("inheritedBanner")}</p>
            <p className="mt-0.5 text-[var(--muted)]">{t("sessionNote")}</p>
          </div>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="shrink-0 rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
            >
              {t("clearButton")}
            </button>
          )}
        </div>
      )}

      {profiles.length > 0 && onPickSaved && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-3">
          <p className="text-xs tracking-wider text-[var(--muted)]">{t("savedTitle")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {profiles.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onPickSaved(savedProfileToState(p, locale))}
                className="rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
              >
                {p.label || `${p.birthDate} · ${p.placeLabel ?? ""}`} · {t("savedUse")}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
