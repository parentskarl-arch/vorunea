"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { City } from "@/features/birth-chart/cities";
import type {
  WeatherContext as WeatherContextData,
  WeatherSensitivity,
} from "@/features/weather/context";
import { readSessionProfile } from "@/lib/session-profile";
import { DAILY_UI } from "@/features/horoscope/daily-ui";
import type { Locale } from "@/types";

interface SelectedPlace {
  lat: number;
  lon: number;
  label: string;
  cityId?: string;
}

/** Device-local persistence for the weather card city (survives tab switches). */
const WEATHER_CITY_KEY = "astra.weather-city.v1";

function readPersistedCity(): SelectedPlace | null {
  if (typeof window === "undefined" || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(WEATHER_CITY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const lat = Number(parsed.lat);
    const lon = Number(parsed.lon);
    const label = typeof parsed.label === "string" ? parsed.label : "";
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !label) return null;
    return {
      lat,
      lon,
      label,
      cityId: typeof parsed.cityId === "string" ? parsed.cityId : undefined,
    };
  } catch {
    return null;
  }
}

function writePersistedCity(place: SelectedPlace): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      WEATHER_CITY_KEY,
      JSON.stringify({ lat: place.lat, lon: place.lon, label: place.label, cityId: place.cityId })
    );
  } catch {
    // Storage may be unavailable (private mode); the card still works per tab.
  }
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
 * picker. Prefills a candidate city from the browser's reported IANA timezone
 * (a pure client-side string — no IP processing). Precise browser
 * geolocation is only requested when the user explicitly taps the locate
 * button, and coordinates are used solely to fetch this weather context.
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
  const [prefilled, setPrefilled] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState(false);
  const prefillTriedRef = useRef(false);
  const requestRef = useRef(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      // Priority: the visitor's persisted weather city > this tab's birth
      // profile draft > (later) timezone prefill. The persisted choice wins
      // because it reflects the visitor's most recent explicit intent here.
      const persisted = readPersistedCity();
      if (persisted) {
        setPlace(persisted);
      } else {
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
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [lang]);

  // Timezone prefill: suggest a candidate city from the browser's IANA
  // timezone once, only when no city was carried over from this tab.
  useEffect(() => {
    if (!hydrated || prefillTriedRef.current) return;
    prefillTriedRef.current = true;
    if (place) return;
    let tz: string | null = null;
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
    } catch {
      tz = null;
    }
    if (!tz) return;
    const controller = new AbortController();
    fetch(`/api/cities?tz=${encodeURIComponent(tz)}&limit=1`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : { cities: [] }))
      .then((data: { cities?: City[] }) => {
        const city = data.cities?.[0];
        if (city) {
          setPlace((current) => {
            if (current) return current; // user already picked one meanwhile
            setPrefilled(true);
            return {
              lat: city.lat,
              lon: city.lon,
              label: lang === "zh" ? city.zh : city.en,
              cityId: city.id,
            };
          });
        }
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [hydrated, place, lang]);

  function usePreciseLocation() {
    if (locating || typeof navigator === "undefined") return;
    if (!("geolocation" in navigator)) {
      setGeoError(true);
      return;
    }
    setGeoError(false);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        fetch(`/api/cities?nearLat=${latitude}&nearLon=${longitude}&limit=1`)
          .then((res) => (res.ok ? res.json() : { cities: [] }))
          .then((data: { cities?: City[] }) => {
            const city = data.cities?.[0];
            const next: SelectedPlace = city
              ? {
                  lat: city.lat,
                  lon: city.lon,
                  label: lang === "zh" ? city.zh : city.en,
                  cityId: city.id,
                }
              : {
                  lat: latitude,
                  lon: longitude,
                  label: lang === "zh" ? "当前定位" : "Current location",
                };
            setPlace(next);
            writePersistedCity(next);
            setPrefilled(false);
            setPicking(false);
            setQuery("");
            setFetchedSuggestions([]);
          })
          .catch(() => setGeoError(true))
          .finally(() => setLocating(false));
      },
      () => {
        setLocating(false);
        setGeoError(true);
      },
      { timeout: 10000, maximumAge: 600000 }
    );
  }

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

  // The folded summary is safe to render on the server (initial state has no
  // city); the persisted city and weather note are filled in after mount.
  if (!isToday) return null;

  function selectCity(city: City) {
    const next: SelectedPlace = {
      lat: city.lat,
      lon: city.lon,
      label: lang === "zh" ? city.zh : city.en,
      cityId: city.id,
    };
    setPlace(next);
    writePersistedCity(next);
    setPrefilled(false);
    setGeoError(false);
    setPicking(false);
    setQuery("");
    setFetchedSuggestions([]);
  }

  const copy = DAILY_UI[lang];

  return (
    <section
      aria-label={t("title")}
      className="mb-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5"
    >
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="block text-[10px] tracking-[0.2em] text-[var(--accent)]">
              {t("eyebrow")}
            </span>
            <span className="mt-0.5 block text-sm font-semibold">{t("title")}</span>
            <span className="mt-0.5 block truncate text-[11px] text-[var(--muted)]">
              {place
                ? `${place.label}${activeWeather ? ` · ${activeWeather.headline}` : ""}`
                : copy.weatherShowHint}
            </span>
          </span>
          <span className="shrink-0 text-[11px] text-[var(--muted)]">
            <span className="group-open:hidden">{copy.weatherShow}</span>
            <span className="hidden group-open:inline">{copy.weatherHide}</span>
          </span>
        </summary>

        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={usePreciseLocation}
              disabled={locating}
              className="min-h-11 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)] disabled:opacity-50"
            >
              {locating ? t("locating") : t("useExactLocation")}
            </button>
            <button
              type="button"
              onClick={() => setPicking((v) => !v)}
              className="min-h-11 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
            >
              {place ? `${place.label} · ${t("changeCity")}` : t("chooseCity")}
            </button>
          </div>

          {picking && (
            <div className="mt-3">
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
            <p className="mt-3 text-xs leading-6 text-[var(--muted)]">{t("noCity")}</p>
          ) : loading ? (
            <p className="mt-3 text-xs text-[var(--muted)]">
              {t("loading")}
              {prefilled ? ` · ${t("timezonePrefill")}` : ""}
            </p>
          ) : activeWeather ? (
            <div className="mt-3">
              <p className="text-sm font-medium text-[var(--accent-soft)]">
                {place.label} · {activeWeather.headline}
                {prefilled ? (
                  <span className="ml-2 text-xs font-normal text-[var(--muted)]">
                    {t("timezonePrefill")}
                  </span>
                ) : null}
              </p>
              <p className="mt-2 text-sm leading-7">{activeWeather.note}</p>
            </div>
          ) : (
            <p className="mt-3 text-xs leading-6 text-[var(--muted)]">{t("unavailable")}</p>
          )}
          {geoError ? (
            <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{t("locationUnavailable")}</p>
          ) : null}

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
        </div>
      </details>
    </section>
  );
}
