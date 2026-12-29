"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  clearAllLocalData,
  deleteProfile,
  exportLocalData,
  listLocalEvents,
  listProfiles,
  type LocalEventSummary,
  type SavedProfile,
} from "@/lib/profile-store";

export function PrivacyControls() {
  const t = useTranslations("Privacy");
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [events, setEvents] = useState<LocalEventSummary[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProfiles(listProfiles());
      setEvents(listLocalEvents());
      setLoaded(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function handleExport() {
    const blob = new Blob([exportLocalData()], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Vorunea-my-local-data.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleClear() {
    clearAllLocalData();
    setProfiles([]);
    setEvents([]);
    setConfirmClear(false);
    setCleared(true);
  }

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
      <h2 className="text-lg font-semibold text-[var(--foreground)]">{t("controlsTitle")}</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{t("controlsIntro")}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-subtle)] px-4 py-3">
          <p className="text-xs tracking-wider text-[var(--muted)]">{t("savedProfiles")}</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--accent)]">{profiles.length}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] px-4 py-3">
          <p className="text-xs tracking-wider text-[var(--muted)]">{t("localEventKinds")}</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--accent)]">{events.length}</p>
        </div>
      </div>

      {loaded && profiles.length > 0 && (
        <ul className="mt-6 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
          {profiles.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="truncate text-[var(--foreground)]">
                {p.label || `${p.birthDate} · ${p.placeLabel ?? ""}`}
              </span>
              <button
                type="button"
                onClick={() => setProfiles(deleteProfile(p.id))}
                className="-my-3 inline-flex min-h-11 shrink-0 items-center text-xs text-[var(--accent)] hover:underline"
              >
                {t("deleteOne")}
              </button>
            </li>
          ))}
        </ul>
      )}

      {loaded && events.length > 0 && (
        <div className="mt-6">
          <p className="text-xs tracking-wider text-[var(--muted)]">{t("localEventsTitle")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {events.map((e) => (
              <span
                key={e.name}
                className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--muted)]"
              >
                {e.name}: {e.count}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
        >
          {t("exportButton")}
        </button>
        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--muted)] transition-colors hover:border-[var(--accent-soft)] hover:text-[var(--accent)]"
          >
            {t("clearButton")}
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--muted)]">{t("clearConfirm")}</span>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--accent)] px-4 py-2 text-xs text-[var(--accent)]"
            >
              {t("clearConfirmYes")}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--muted)]"
            >
              {t("clearConfirmNo")}
            </button>
          </div>
        )}
      </div>
      {cleared && <p className="mt-3 text-xs text-[var(--accent-soft)]">{t("cleared")}</p>}
    </div>
  );
}
