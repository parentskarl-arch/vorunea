/**
 * Tab-scoped birth profile handoff.
 *
 * Vorunea asks for birth details once and reuses them across My Birth Chart,
 * AI Astrologer and Love Compatibility within the same browser tab. The draft
 * lives only in sessionStorage, never in localStorage, URLs or server requests:
 * closing the tab erases it, and nothing is persisted without explicit consent.
 */

import type { City } from "../features/birth-chart/cities";
import type { BirthProfileState } from "../components/astrology/BirthProfileFields";
import type { SavedProfile } from "./profile-store";
import type { Locale } from "../types";

export const SESSION_PROFILE_KEY = "astra.session-profile.v1";

function session(): Storage | null {
  if (typeof window === "undefined" || !window.sessionStorage) return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isCity(value: unknown): value is City {
  if (!value || typeof value !== "object") return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.id === "string" &&
    typeof c.en === "string" &&
    typeof c.zh === "string" &&
    typeof c.country === "string" &&
    typeof c.admin1 === "string" &&
    typeof c.timezone === "string" &&
    typeof c.lat === "number" &&
    Number.isFinite(c.lat) &&
    typeof c.lon === "number" &&
    Number.isFinite(c.lon) &&
    typeof c.population === "number"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function isNonEmptyBirthProfile(state: BirthProfileState): boolean {
  if (!state.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(state.birthDate)) return false;
  if (state.customMode) {
    return (
      state.lat.trim() !== "" &&
      state.lon.trim() !== "" &&
      Number.isFinite(Number(state.lat)) &&
      Number.isFinite(Number(state.lon))
    );
  }
  return state.selectedCity !== null;
}

export function readSessionProfile(): BirthProfileState | null {
  const store = session();
  if (!store) return null;
  try {
    const raw = store.getItem(SESSION_PROFILE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed.state)) return null;
    const s = parsed.state;
    const state: BirthProfileState = {
      birthDate: typeof s.birthDate === "string" ? s.birthDate : "",
      birthTime: typeof s.birthTime === "string" ? s.birthTime : "",
      timeUnknown: s.timeUnknown === true,
      cityQuery: typeof s.cityQuery === "string" ? s.cityQuery : "",
      selectedCity: isCity(s.selectedCity) ? s.selectedCity : null,
      customMode: s.customMode === true,
      placeLabel: typeof s.placeLabel === "string" ? s.placeLabel : "",
      lat: typeof s.lat === "string" ? s.lat : "",
      lon: typeof s.lon === "string" ? s.lon : "",
      dstChoice: s.dstChoice === "first" || s.dstChoice === "second" ? s.dstChoice : undefined,
    };
    return isNonEmptyBirthProfile(state) ? state : null;
  } catch {
    return null;
  }
}

export function writeSessionProfile(state: BirthProfileState): void {
  if (!isNonEmptyBirthProfile(state)) return;
  const store = session();
  if (!store) return;
  try {
    store.setItem(SESSION_PROFILE_KEY, JSON.stringify({ state, updatedAt: new Date().toISOString() }));
  } catch {
    // Session storage may be unavailable (private mode / full quota); forms still work.
  }
}

export function clearSessionProfile(): void {
  const store = session();
  if (!store) return;
  try {
    store.removeItem(SESSION_PROFILE_KEY);
  } catch {
    // Nothing else can be done safely.
  }
}

export function savedProfileToState(profile: SavedProfile, locale: Locale): BirthProfileState {
  const city = profile.city ?? null;
  const placeLabel = profile.placeLabel ?? "";
  return {
    birthDate: profile.birthDate,
    birthTime: profile.birthTime ?? "",
    timeUnknown: profile.birthTime === null,
    cityQuery: city ? (locale === "zh" ? city.zh : city.en) : placeLabel,
    selectedCity: city,
    customMode: !city,
    placeLabel,
    lat: profile.lat !== undefined && profile.lat !== null ? String(profile.lat) : "",
    lon: profile.lon !== undefined && profile.lon !== null ? String(profile.lon) : "",
  };
}
