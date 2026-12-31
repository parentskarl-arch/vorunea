/**
 * Device-local memory for the feature spine ("今天的入口 → 出生星盘 →
 * AI 占星师 → 合盘 → 周/月运与专题").
 *
 * It remembers only two things per feature — the last local date it was opened
 * (`last`) and the last local date it was actually completed (`done`) — never
 * birth data, names, emails or any identifier. Nothing here is uploaded; it
 * exists so each feature can point at the one thing the visitor has not tried
 * yet, and so a return on a later day can be counted once without cookies.
 */

/** Features that own a step in the spine and can be revisited. */
export type JourneyFeature = "daily_draw" | "horoscope" | "birth_chart" | "astrologer" | "compatibility";

export type JourneyStep = JourneyFeature;

export const JOURNEY_FEATURES: readonly JourneyFeature[] = [
  "daily_draw",
  "horoscope",
  "birth_chart",
  "astrologer",
  "compatibility",
];

export interface JourneyState {
  /** Last local date each feature was opened. */
  last: Partial<Record<JourneyFeature, string>>;
  /** Last local date each feature was completed (drew a card, picked a sign, generated a chart…). */
  done: Partial<Record<JourneyFeature, string>>;
}

export const JOURNEY_KEY = "vorunea.journey.v1";
export const JOURNEY_MIN_DATE = "2024-01-01";
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Local calendar day as YYYY-MM-DD (the visitor's midnight, not UTC's). */
export function deviceLocalDay(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, "0");
  const d = `${now.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Whole-day distance between two YYYY-MM-DD strings; NaN when unparseable. */
export function journeyDayGap(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Number.NaN;
  return Math.round((b - a) / 86400000);
}

function validDate(value: unknown): string | null {
  return typeof value === "string" && DAY_PATTERN.test(value) && value >= JOURNEY_MIN_DATE
    ? value
    : null;
}

function readBucket(input: unknown): Partial<Record<JourneyFeature, string>> {
  const out: Partial<Record<JourneyFeature, string>> = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  for (const feature of JOURNEY_FEATURES) {
    const date = validDate((input as Record<string, unknown>)[feature]);
    if (date) out[feature] = date;
  }
  return out;
}

export function emptyJourney(): JourneyState {
  return { last: {}, done: {} };
}

export function readJourney(): JourneyState {
  const store = storage();
  if (!store) return emptyJourney();
  try {
    const raw = store.getItem(JOURNEY_KEY);
    if (!raw) return emptyJourney();
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return emptyJourney();
    const record = parsed as Record<string, unknown>;
    return { last: readBucket(record.last), done: readBucket(record.done) };
  } catch {
    return emptyJourney();
  }
}

export function writeJourney(state: JourneyState): boolean {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(JOURNEY_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Record that `feature` was opened on `day`. Returns the previous date this
 * feature was seen when it was an earlier day, so the caller can fire one
 * `return_visit` event for the day.
 */
export function markJourneyVisit(
  feature: JourneyFeature,
  day: string = deviceLocalDay()
): { previous: string | null; daysAgo: number | null } {
  const state = readJourney();
  const previous = state.last[feature] ?? null;
  if (previous !== day) {
    state.last[feature] = day;
    writeJourney(state);
  }
  if (!previous || previous >= day) return { previous: null, daysAgo: null };
  const gap = journeyDayGap(previous, day);
  return { previous, daysAgo: Number.isFinite(gap) ? gap : null };
}

/** Mark a step as completed on this device (a draw, a sign pick, a generated reading…). */
export function markJourneyStep(feature: JourneyFeature, day: string = deviceLocalDay()): void {
  const state = readJourney();
  if (state.done[feature] === day) return;
  state.done[feature] = day;
  writeJourney(state);
}

/** True once the visitor has any step recorded (used by the home resume strip). */
export function hasJourneyProgress(state: JourneyState = readJourney()): boolean {
  return (
    Object.keys(state.done).length > 0 || Object.keys(state.last).length > 0
  );
}
