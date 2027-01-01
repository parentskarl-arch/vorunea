/**
 * Local memory of anonymous accuracy votes.
 *
 * Stores only a one-way content fingerprint + "up"/"down" in localStorage.
 * No birth details, no reading text, no identity, no cross-site identifier.
 * Failed reads/writes are ignored so feedback never disrupts a reading.
 */

import type { FeedbackSurface, FeedbackVote } from "@/features/feedback/copy";

const STORAGE_KEY = "vorunea.feedback.v1";
const MAX_ENTRIES = 200;

/** Deterministic FNV-1a hash, used only to recognise the same content on a later visit. */
export function shortFingerprint(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function feedbackKey(surface: FeedbackSurface, content: string): string {
  return `${surface}:${shortFingerprint(content)}`;
}

function readAll(): Record<string, FeedbackVote> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, FeedbackVote> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (key.length <= 80 && (value === "up" || value === "down")) out[key] = value;
    }
    return out;
  } catch {
    return {};
  }
}

function writeAll(all: Record<string, FeedbackVote>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Storage disabled or full: feedback still reports to the anonymous aggregate.
  }
}

export function readVote(key: string): FeedbackVote | null {
  return readAll()[key] ?? null;
}

export function saveVote(key: string, vote: FeedbackVote): void {
  const all = readAll();
  all[key] = vote;
  const keys = Object.keys(all);
  if (keys.length > MAX_ENTRIES) {
    for (const stale of keys.slice(0, keys.length - MAX_ENTRIES)) delete all[stale];
  }
  writeAll(all);
}

export function clearVote(key: string): void {
  const all = readAll();
  delete all[key];
  writeAll(all);
}
