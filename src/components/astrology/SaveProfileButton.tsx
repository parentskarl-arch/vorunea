"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { grantConsent, saveProfile, type SavedProfile } from "@/lib/profile-store";
import { trackEvent } from "@/lib/analytics";

type ProfileDraft = Omit<SavedProfile, "id" | "createdAt">;

export function SaveProfileButton({ profile }: { profile: ProfileDraft }) {
  const t = useTranslations("Privacy");
  const [agreed, setAgreed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);

  function handleSave() {
    if (!agreed) return;
    grantConsent();
    const result = saveProfile(profile);
    setSaved(result.ok);
    setFailed(!result.ok);
    if (result.ok) trackEvent("profile_saved");
  }

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
      <label className="flex items-start gap-2.5 text-xs leading-5 text-[var(--muted)]">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => {
            setAgreed(e.target.checked);
            setSaved(false);
            setFailed(false);
          }}
          className="mt-0.5 accent-[var(--accent)]"
        />
        <span>
          {t("saveConsent")}{" "}
          <Link href="/privacy" className="text-[var(--accent)] underline underline-offset-2">
            {t("privacyLink")}
          </Link>
        </span>
      </label>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          disabled={!agreed || saved}
          onClick={handleSave}
          className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saved ? t("saved") : t("saveButton")}
        </button>
        {failed && <span className="text-xs text-[var(--muted)]">{t("saveFailed")}</span>}
      </div>
    </div>
  );
}
