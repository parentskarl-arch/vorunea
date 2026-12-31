"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { findSavedProfile, grantConsent, hasConsent, saveProfile, type SavedProfile } from "@/lib/profile-store";
import { trackEvent } from "@/lib/analytics";

type ProfileDraft = Omit<SavedProfile, "id" | "createdAt">;

/**
 * One-click "remember me" banner shown right after a chart is generated.
 * Pressing the button IS the explicit consent: the label states the profile
 * stays in this browser's local storage only, with the privacy policy one
 * tap away. Nothing is uploaded.
 *
 * If these birth details are already saved on this device (consent given earlier),
 * the banner starts in the saved state instead of asking again.
 */
export function SaveProfileButton({ profile }: { profile: ProfileDraft }) {
  const t = useTranslations("Privacy");
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (hasConsent() && findSavedProfile(profile)) setSaved(true);
    // Mount-only: the banner should not flip while the visitor edits the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSave() {
    grantConsent();
    const result = saveProfile(profile);
    setSaved(result.ok);
    setFailed(!result.ok);
    if (result.ok) trackEvent("profile_saved");
  }

  if (saved) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
        <p className="text-sm text-[var(--accent-soft)]">✓ {t("saved")}</p>
        <p className="mt-1 text-xs text-[var(--muted)]">{t("savedNote")}</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--accent-soft)] bg-[var(--surface)] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
      <div>
        <p className="text-sm font-medium">{t("saveOneClickTitle")}</p>
        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
          {t("saveOneClickNote")}{" "}
          <Link href="/privacy" className="text-[var(--accent)] underline underline-offset-2">
            {t("privacyLink")}
          </Link>
        </p>
        {failed && <p className="mt-1 text-xs text-[var(--muted)]">{t("saveFailed")}</p>}
      </div>
      <button
        type="button"
        onClick={handleSave}
        className="mt-3 w-full rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-medium text-[#0A0E1E] transition-opacity hover:opacity-90 sm:mt-0 sm:w-auto"
      >
        {t("saveOneClick")}
      </button>
    </div>
  );
}
