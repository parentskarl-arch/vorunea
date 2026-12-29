/**
 * Browser-local persistence for the Starlight ledger.
 *
 * Starlight contains no birth details and no account identifier, so it does not
 * require profile consent. It is covered by `LOCAL_DATA_KEYS` and is removed by
 * the privacy page's one-click erasure.
 */

import {
  POINTS_KEY,
  createInitialLedger,
  deviceLocalDate,
  sanitizeLedger,
  type PointsLedger,
} from "@/features/daily-draw/ledger";

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readPointsLedger(today: string = deviceLocalDate()): PointsLedger {
  const store = storage();
  if (!store) return createInitialLedger(today);
  try {
    const raw = store.getItem(POINTS_KEY);
    if (!raw) return createInitialLedger(today);
    return sanitizeLedger(JSON.parse(raw) as unknown, today);
  } catch {
    return createInitialLedger(today);
  }
}

export function writePointsLedger(ledger: PointsLedger): boolean {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(POINTS_KEY, JSON.stringify(ledger));
    return true;
  } catch {
    return false;
  }
}
