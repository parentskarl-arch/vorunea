/**
 * Device-local record of which Daily Draw cards were revealed today.
 *
 * Cards are deterministic from the real sky of the date and their draw index,
 * so only the date and the indices need to be stored. No birth details are kept.
 */

import { MAX_DRAWS_PER_DAY } from "../features/daily-draw/ledger";

export const DRAW_HISTORY_KEY = "astra.daily-draw.v1";

export interface DrawHistory {
  date: string;
  indexes: number[];
}

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readDrawHistory(today: string): number[] {
  const store = storage();
  if (!store) return [];
  try {
    const raw = store.getItem(DRAW_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
    const obj = parsed as Record<string, unknown>;
    if (obj.date !== today || !Array.isArray(obj.indexes)) return [];
    return obj.indexes
      .filter((n): n is number =>
        Number.isInteger(n) && n >= 1 && n <= MAX_DRAWS_PER_DAY
      )
      .slice(0, MAX_DRAWS_PER_DAY);
  } catch {
    return [];
  }
}

export function writeDrawHistory(today: string, indexes: number[]): boolean {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(DRAW_HISTORY_KEY, JSON.stringify({ date: today, indexes: indexes.slice(0, MAX_DRAWS_PER_DAY) }));
    return true;
  } catch {
    return false;
  }
}
