"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { City } from "@/features/birth-chart/cities";
import type { Locale } from "@/types";

/** Shared birth-detail fieldset for the AI Astrologer and Love Compatibility forms. */

export interface BirthProfileState {
  birthDate: string;
  birthTime: string;
  timeUnknown: boolean;
  cityQuery: string;
  selectedCity: City | null;
  customMode: boolean;
  placeLabel: string;
  lat: string;
  lon: string;
  dstChoice?: "first" | "second";
}

export interface DstOption {
  choice: "first" | "second";
  utc: string;
  offsetMinutes: number;
}

export function emptyBirthProfile(): BirthProfileState {
  return {
    birthDate: "",
    birthTime: "",
    timeUnknown: false,
    cityQuery: "",
    selectedCity: null,
    customMode: false,
    placeLabel: "",
    lat: "",
    lon: "",
  };
}

export function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function buildBirthPayload(
  state: BirthProfileState,
  locale: Locale
): { payload?: Record<string, unknown>; errorKey?: string } {
  if (!state.birthDate) return { errorKey: "dateLabel" };
  if (state.birthDate > localToday()) return { errorKey: "errorFutureDate" };
  if (!state.customMode && !state.selectedCity) return { errorKey: "cityRequired" };

  const payload: Record<string, unknown> = {
    birthDate: state.birthDate,
    birthTime: state.timeUnknown || !state.birthTime ? null : state.birthTime,
    locale,
  };
  if (state.dstChoice) payload.dstChoice = state.dstChoice;

  if (state.customMode) {
    if (state.lat.trim() === "" || state.lon.trim() === "") {
      return { errorKey: "invalidCoordinates" };
    }
    const numLat = Number(state.lat);
    const numLon = Number(state.lon);
    if (
      !Number.isFinite(numLat) || !Number.isFinite(numLon) ||
      numLat < -90 || numLat > 90 || numLon < -180 || numLon > 180
    ) {
      return { errorKey: "invalidCoordinates" };
    }
    payload.lat = numLat;
    payload.lon = numLon;
    payload.placeLabel = state.placeLabel.trim() || undefined;
  } else {
    payload.cityId = state.selectedCity!.id;
  }
  return { payload };
}

const REGION_NAMES: Record<Locale, Intl.DisplayNames> = {
  en: new Intl.DisplayNames(["en"], { type: "region" }),
  zh: new Intl.DisplayNames(["zh-Hans"], { type: "region" }),
};
const CHINA_REGIONS = new Set(["TW", "HK", "MO"]);

function cityName(city: City, locale: Locale): string {
  return locale === "zh" ? city.zh : city.en;
}

function cityMeta(city: City, locale: Locale): string {
  const region = REGION_NAMES[locale].of(city.country) ?? city.country;
  const country = CHINA_REGIONS.has(city.country)
    ? locale === "zh" ? `中国${region}` : `${region}, China`
    : region;
  return city.admin1 ? `${country}, ${city.admin1}` : country;
}

export function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

export function BirthProfileFields({
  prefix,
  state,
  onChange,
  locale,
  dstOptions,
  onDstChoice,
}: {
  prefix: string;
  state: BirthProfileState;
  onChange: (next: BirthProfileState) => void;
  locale: Locale;
  dstOptions?: DstOption[] | null;
  onDstChoice?: (choice: "first" | "second") => void;
}) {
  const t = useTranslations("BirthChart");
  const [cityOpen, setCityOpen] = useState(false);
  const [cityMatches, setCityMatches] = useState<City[]>([]);
  const [citySearching, setCitySearching] = useState(false);

  const patch = (partial: Partial<BirthProfileState>) => onChange({ ...state, ...partial });

  useEffect(() => {
    if (!cityOpen) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCitySearching(true);
      try {
        const response = await fetch(
          `/api/cities?q=${encodeURIComponent(state.cityQuery.trim())}&locale=${locale}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          setCityMatches([]);
          return;
        }
        const data = (await response.json()) as { cities?: City[] };
        setCityMatches(data.cities ?? []);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) setCityMatches([]);
      } finally {
        setCitySearching(false);
      }
    }, 140);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cityOpen, state.cityQuery, locale]);

  const inputClass =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--accent)]";
  const labelClass = "block text-xs tracking-wider text-[var(--muted)] mb-2";

  const cityDisplay = cityOpen
    ? state.cityQuery
    : state.selectedCity ? cityName(state.selectedCity, locale) : state.cityQuery;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${prefix}-date`} className={labelClass}>{t("dateLabel")}</label>
          <input
            id={`${prefix}-date`}
            type="date"
            required
            min="1900-01-01"
            value={state.birthDate}
            onChange={(e) => patch({ birthDate: e.target.value, dstChoice: undefined })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-time`} className={labelClass}>{t("timeLabel")}</label>
          <input
            id={`${prefix}-time`}
            type="time"
            disabled={state.timeUnknown}
            value={state.birthTime}
            onChange={(e) => patch({ birthTime: e.target.value, dstChoice: undefined })}
            className={`${inputClass} disabled:opacity-40`}
          />
          <label className="mt-1 flex min-h-11 items-center gap-2.5 text-xs text-[var(--muted)]">
            <input
              type="checkbox"
              checked={state.timeUnknown}
              onChange={(e) => patch({ timeUnknown: e.target.checked, birthTime: "", dstChoice: undefined })}
              className="h-5 w-5 shrink-0 accent-[var(--accent)]"
            />
            {t("timeUnknown")}
          </label>
        </div>
      </div>

      <div>
        <label htmlFor={`${prefix}-city`} className={labelClass}>{t("placeLabel")}</label>
        <div className="relative">
          <input
            id={`${prefix}-city`}
            type="text"
            autoComplete="off"
            required={!state.customMode}
            placeholder={t("searchPlaceholder")}
            value={cityDisplay}
            onFocus={() => setCityOpen(true)}
            onChange={(e) => {
              patch({ cityQuery: e.target.value, selectedCity: null, dstChoice: undefined });
              setCityOpen(true);
            }}
            onBlur={() => window.setTimeout(() => setCityOpen(false), 150)}
            className={inputClass}
          />
          {cityOpen && (
            <div className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[#0B1023] shadow-2xl">
              {citySearching ? (
                <p className="px-4 py-3 text-xs text-[var(--muted)]">{t("citySearching")}</p>
              ) : cityMatches.length === 0 ? (
                <p className="px-4 py-3 text-xs text-[var(--muted)]">{t("noCityFound")}</p>
              ) : (
                cityMatches.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      patch({ selectedCity: city, cityQuery: cityName(city, locale), dstChoice: undefined });
                      setCityOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--surface-raised)]"
                  >
                    <span className="truncate">
                      {cityName(city, locale)}
                      {locale === "zh" && city.zh !== city.en && (
                        <span className="ml-2 text-xs text-[var(--muted)]">{city.en}</span>
                      )}
                    </span>
                    <span className="shrink-0 text-xs text-[var(--muted)]">{cityMeta(city, locale)}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <details
          open={state.customMode}
          className="mt-4 rounded-xl border border-[var(--border-subtle)] px-4 py-3"
          onToggle={(e) => patch({ customMode: e.currentTarget.open, dstChoice: undefined })}
        >
          <summary className="-my-3 inline-flex min-h-11 cursor-pointer items-center text-xs text-[var(--accent)]">
            {t("advancedOptions")}
          </summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <input
                type="text"
                placeholder={t("placeNameLabel")}
                value={state.placeLabel}
                onChange={(e) => patch({ placeLabel: e.target.value })}
                className={inputClass}
              />
            </div>
            <input
              type="number"
              step="any"
              min="-90"
              max="90"
              required={state.customMode}
              placeholder={t("latLabel")}
              value={state.lat}
              onChange={(e) => patch({ lat: e.target.value })}
              className={inputClass}
            />
            <input
              type="number"
              step="any"
              min="-180"
              max="180"
              required={state.customMode}
              placeholder={t("lonLabel")}
              value={state.lon}
              onChange={(e) => patch({ lon: e.target.value })}
              className={inputClass}
            />
          </div>
        </details>
      </div>

      {dstOptions && onDstChoice && (
        <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface-raised)] p-4">
          <p className="text-sm text-[var(--foreground)]">{t("errorAmbiguousTime")}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {dstOptions.map((opt) => (
              <button
                key={opt.choice}
                type="button"
                onClick={() => {
                  patch({ dstChoice: opt.choice });
                  onDstChoice(opt.choice);
                }}
                className="flex min-h-11 items-center rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 text-left text-xs text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
              >
                {t(opt.choice === "first" ? "dstFirst" : "dstSecond", {
                  offset: formatOffset(opt.offsetMinutes),
                })}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
