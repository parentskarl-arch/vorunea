/**
 * Device-local memory around the Daily Draw: which cards this browser has seen
 * on which day (for the "same nudge came back" echo), and a one-line evening
 * note per day. Nothing here leaves the device, and no birth details are kept.
 */

export const DRAW_ECHO_KEY = "astra.draw-echo.v1";
export const DRAW_NIGHT_KEY = "astra.draw-night.v1";
const ECHO_LIMIT = 200;
const NIGHT_LIMIT = 30;

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readMap(key: string): Record<string, string> {
  const store = storage();
  if (!store) return {};
  try {
    const raw = store.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string") out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function writeMap(key: string, map: Record<string, string>, limit: number): boolean {
  const store = storage();
  if (!store) return false;
  try {
    const keys = Object.keys(map);
    const trimmed = keys.length > limit ? keys.slice(keys.length - limit) : keys;
    const next: Record<string, string> = {};
    for (const k of trimmed) next[k] = map[k];
    store.setItem(key, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

/** Whole-day distance between two YYYY-MM-DD strings; NaN when unparseable. */
export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
  return Math.round((b - a) / 86400000);
}

/**
 * Record that `cardId` was drawn on `date`. Returns the previous distinct date
 * this card was seen on, or null when it's new (or only seen today).
 */
export function rememberCardEcho(cardId: string, date: string): string | null {
  const map = readMap(DRAW_ECHO_KEY);
  const prev = map[cardId];
  delete map[cardId];
  map[cardId] = date;
  writeMap(DRAW_ECHO_KEY, map, ECHO_LIMIT);
  return prev && prev !== date ? prev : null;
}

export function readNightNote(date: string): string {
  return readMap(DRAW_NIGHT_KEY)[date] ?? "";
}

export function writeNightNote(date: string, text: string): boolean {
  const map = readMap(DRAW_NIGHT_KEY);
  const trimmed = text.slice(0, 500);
  if (trimmed.trim()) map[date] = trimmed;
  else delete map[date];
  return writeMap(DRAW_NIGHT_KEY, map, NIGHT_LIMIT);
}
