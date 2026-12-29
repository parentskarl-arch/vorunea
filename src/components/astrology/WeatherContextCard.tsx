"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { City } from "@/features/birth-chart/cities";
import type {
  WeatherContext as WeatherContextData,
  WeatherSensitivity,
} from "@/features/weather/context";
import { readSessionProfile } from "@/lib/session-profile";
import type { Locale } from "@/types";

interface SelectedPlace {
  lat: number;
  lon: number;
  label: string;
  cityId?: string;
}

interface WeatherResponse {
  available: boolean;
  context?: WeatherContextData;
}

const SENSITIVITIES: readonly WeatherSensitivity[] = [
  "default",
  "summer-lover",
  "summer-hater",
  "rain-hater",
  "unaffected",
];

/**
 * Optional weather context card for today's horoscope.
 * Uses the city already chosen in this tab (session draft) or an inline city
 * picker. Never requests browser geolocation and never sends birth details.
 */
export function WeatherContextCard({ isToday }: { isToday: boolean }) {
  const t = useTranslations("WeatherContext");
  const locale = useLocale();
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const [place, setPlace] = useState<SelectedPlace | null>(null);
  const [sensitivity, setSensitivity] = useState<WeatherSensitivity>("default");
  const [weather, setWeather] = useState<{
    key: string;
    context: WeatherContextData | null;
  } | null>(null);
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");
  const [fetchedSuggestions, setFetchedSuggestions] = useState<City[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const requestRef = useRef(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const draft = readSessionProfile();
      if (draft?.selectedCity) {
        const c = draft.selectedCity;
        setPlace({
          lat: c.lat,
          lon: c.lon,
          label: lang === "zh" ? c.zh : c.en,
          cityId: c.id,
        });
      } else if (draft?.customMode) {
        const lat = Number(draft.lat);
        const lon = Number(draft.lon);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          setPlace({ lat, lon, label: draft.placeLabel || (lang === "zh" ? "手动坐标" : "Custom coordinates") });
        }
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [lang]);

  const weatherKey = place
    ? `${place.lat},${place.lon},${sensitivity},${lang}`
    : "";

  useEffect(() => {
    if (!isToday || !place) return;
    const seq = ++requestRef.current;
    const controller = new AbortController();
    const key = `${place.lat},${place.lon},${sensitivity},${lang}`;
    const params = new URLSearchParams({
      lat: String(place.lat),
      lon: String(place.lon),
      locale: lang,
      sensitivity,
    });
    if (place.label) params.set("city", place.label);

    fetch(`/api/weather?${params.toString()}`, { signal: controller.signal })
      .then((res): Promise<WeatherResponse> =>
        res.ok ? (res.json() as Promise<WeatherResponse>) : Promise.resolve({ available: false })
      )
      .then((data) => {
        if (seq !== requestRef.current) return;
        setWeather({ key, context: data.available && data.context ? data.context : null });
      })
      .catch(() => {
        if (seq === requestRef.current) setWeather({ key, context: null });
      });
    return () => controller.abort();
  }, [isToday, place, sensitivity, lang]);

  useEffect(() => {
    if (!picking || query.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(
        `/api/cities?q=${encodeURIComponent(query.trim())}&locale=${lang}&limit=5`,
        { signal: controller.signal }
      )
        .then((res) => (res.ok ? res.json() : { cities: [] }))
        .then((data: { cities?: City[] }) => {
          if (!controller.signal.aborted) setFetchedSuggestions(data.cities ?? []);
        })
        .catch(() => {
          if (!controller.signal.aborted) setFetchedSuggestions([]);
        });
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [picking, query, lang]);

  const suggestions = picking && query.trim().length >= 2 ? fetchedSuggestions : [];
  const activeWeather = weather && weather.key === weatherKey ? weather.context : null;
  const loading = Boolean(place && weather?.key !== weatherKey);

  if (!isToday || !hydrated) return null;

  function selectCity(city: City) {
    setPlace({
      lat: city.lat,
      lon: city.lon,
      label: lang === "zh" ? city.zh : city.en,
      cityId: city.id,
    });
    setPicking(false);
    setQuery("");
    setFetchedSuggestions([]);
  }

  return (
    <section
      aria-label={t("title")}
      className="mb-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.2em] text-[var(--accent)]">{t("eyebrow")}</p>
          <h2 className="mt-1 text-base font-semibold">{t("title")}</h2>
        </div>
        <button
          type="button"
          onClick={() => setPicking((v) => !v)}
          className="rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
        >
          {place ? `${place.label} · ${t("changeCity")}` : t("chooseCity")}
        </button>
      </div>

      {picking && (
        <div className="mt-4">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("cityPlaceholder")}
            aria-label={t("cityPlaceholder")}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-[var(--foreground)]"
          />
          {suggestions.length > 0 && (
            <ul className="mt-2 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)]">
              {suggestions.map((city) => (
                <li key={city.id}>
                  <button
                    type="button"
                    onClick={() => selectCity(city)}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:text-[var(--accent)]"
                  >
                    <span>{lang === "zh" ? city.zh : city.en}</span>
                    <span className="text-xs text-[var(--muted)]">{city.country}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {!place ? (
        <p className="mt-4 text-xs leading-6 text-[var(--muted)]">{t("noCity")}</p>
      ) : loading ? (
        <p className="mt-4 text-xs text-[var(--muted)]">{t("loading")}</p>
      ) : activeWeather ? (
        <div className="mt-4">
          <p className="text-sm font-medium text-[var(--accent-soft)]">
            {place.label} · {activeWeather.headline}
          </p>
          <p className="mt-2 text-sm leading-7">{activeWeather.note}</p>
        </div>
      ) : (
        <p className="mt-4 text-xs leading-6 text-[var(--muted)]">{t("unavailable")}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-3">
        <label htmlFor="weather-sensitivity" className="text-xs text-[var(--muted)]">
          {t("sensitivityLabel")}
        </label>
        <select
          id="weather-sensitivity"
          value={sensitivity}
          onChange={(e) => setSensitivity(e.target.value as WeatherSensitivity)}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-2.5 py-1.5 text-xs text-[var(--foreground)]"
        >
          {SENSITIVITIES.map((key) => (
            <option key={key} value={key}>
              {t(`sensitivity.${key}`)}
            </option>
          ))}
        </select>
        <span className="text-[11px] text-[var(--muted)]">{t("sourceNote")}</span>
      </div>
    </section>
  );
}
