/**
 * Device-local birth profile store.
 *
 * Vorunea runs without an account. Birth details are personal information, so they
 * stay in the visitor's browser localStorage and are only written after explicit
 * opt-in consent. Nothing here is transmitted to the server or to third parties.
 */

import type { City } from "../features/birth-chart/cities";
import { POINTS_KEY } from "../features/daily-draw/ledger";
import { DRAW_HISTORY_KEY } from "./daily-draw-store";
import { clearSessionProfile } from "./session-profile";

export const PROFILES_KEY = "astra.profiles.v1";
export const CONSENT_KEY = "astra.profile-consent.v1";
export const EVENTS_KEY = "astra.events.v1";
export const LOCAL_DATA_KEYS = [
  PROFILES_KEY,
  CONSENT_KEY,
  EVENTS_KEY,
  POINTS_KEY,
  DRAW_HISTORY_KEY,
] as const;

export interface SavedProfile {
  id: string;
  label: string;
  birthDate: string;
  birthTime: string | null;
  cityId?: string;
  city?: City;
  placeLabel?: string;
  lat?: number;
  lon?: number;
  createdAt: string;
}

export interface LocalEventSummary {
  name: string;
  count: number;
  lastAt: string;
}

const MAX_PROFILES = 10;
const MAX_EVENTS = 40;

/** The birth details that identify a profile, independent of label/localisation. */
export interface ProfileIdentity {
  birthDate: string;
  birthTime: string | null;
  cityId?: string;
  placeLabel?: string;
  lat?: number;
  lon?: number;
}

/**
 * Two entries with the same fingerprint are the same birth details. City id
 * wins over lat/lon so switching UI language (which changes placeLabel) does
 * not turn a saved profile into a “new” one.
 */
export function profileFingerprint(profile: ProfileIdentity): string {
  const birthTime = profile.birthTime ?? null;
  if (profile.cityId) {
    return JSON.stringify({ birthDate: profile.birthDate, birthTime, cityId: profile.cityId });
  }
  return JSON.stringify({
    birthDate: profile.birthDate,
    birthTime,
    lat: profile.lat ?? null,
    lon: profile.lon ?? null,
  });
}

/** Returns the already-saved profile matching these birth details, if any. */
export function findSavedProfile(profile: ProfileIdentity): SavedProfile | undefined {
  const fingerprint = profileFingerprint(profile);
  return listProfiles().find((item) => profileFingerprint(item) === fingerprint);
}

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(key: string, fallback: T): T {
  const store = storage();
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    return (parsed ?? fallback) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function hasConsent(): boolean {
  return readJson<boolean>(CONSENT_KEY, false) === true;
}

export function grantConsent(): void {
  writeJson(CONSENT_KEY, true);
}

export function listProfiles(): SavedProfile[] {
  const data = readJson<unknown>(PROFILES_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.filter((item): item is SavedProfile =>
    Boolean(item) &&
    typeof item === "object" &&
    typeof (item as SavedProfile).id === "string" &&
    typeof (item as SavedProfile).birthDate === "string"
  );
}

export function saveProfile(profile: Omit<SavedProfile, "id" | "createdAt">): {
  ok: boolean;
  profiles: SavedProfile[];
} {
  const store = storage();
  if (!store || !hasConsent()) return { ok: false, profiles: listProfiles() };
  const existing = listProfiles();
  const fingerprint = profileFingerprint(profile);
  const deduped = existing.filter((item) => profileFingerprint(item) !== fingerprint);
  const record: SavedProfile = {
    ...profile,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  const next = [record, ...deduped].slice(0, MAX_PROFILES);
  return { ok: writeJson(PROFILES_KEY, next), profiles: listProfiles() };
}

export function deleteProfile(id: string): SavedProfile[] {
  const next = listProfiles().filter((p) => p.id !== id);
  writeJson(PROFILES_KEY, next);
  return next;
}

export function listLocalEvents(): LocalEventSummary[] {
  const data = readJson<unknown>(EVENTS_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.filter((item): item is LocalEventSummary =>
    Boolean(item) &&
    typeof item === "object" &&
    typeof (item as LocalEventSummary).name === "string" &&
    typeof (item as LocalEventSummary).count === "number"
  );
}

export function recordLocalEvent(name: string): void {
  const events = listLocalEvents();
  const now = new Date().toISOString();
  const found = events.find((e) => e.name === name);
  if (found) {
    found.count += 1;
    found.lastAt = now;
  } else {
    events.push({ name, count: 1, lastAt: now });
  }
  writeJson(EVENTS_KEY, events.slice(-MAX_EVENTS));
}

function readPointsRaw(): unknown {
  try {
    const raw = storage()?.getItem(POINTS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function exportLocalData(): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      consent: hasConsent(),
      profiles: listProfiles(),
      events: listLocalEvents(),
      starlight: readPointsRaw(),
      dailyDraw: readJson<unknown>(DRAW_HISTORY_KEY, null),
    },
    null,
    2
  );
}

/** Irreversibly removes every Vorunea browser key, including consent and counters. */
export function clearAllLocalData(): void {
  clearSessionProfile();
  const store = storage();
  if (!store) return;
  for (const key of LOCAL_DATA_KEYS) {
    try {
      store.removeItem(key);
    } catch {
      // Ignore storage access errors; nothing else can be done safely.
    }
  }
}
