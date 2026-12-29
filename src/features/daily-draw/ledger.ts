/**
 * Starlight (✦) — device-local points ledger for the no-account release.
 *
 * Design invariants:
 * - Pure functions only: no clock access, no storage, no randomness. Every action
 *   receives an explicit device-local date (`YYYY-MM-DD`) and ISO timestamp.
 * - No birth details, name, email, coordinates or device fingerprint are stored.
 * - Points are earned once per local date per event and spent on extra daily draws.
 * - The balance is always derivable from `baseBalance + sum(entries.delta)`, so a
 *   corrupted or partially written balance is repaired instead of trusted.
 * - `highWaterDate` rejects writes after the device clock is moved backwards.
 *
 * When accounts + payments launch together, the server becomes the authoritative
 * ledger; this local record is an offline cache and a one-time 1:1 migration seed.
 */

export const POINTS_KEY = "astra.points.v1";
export const LEDGER_SCHEMA_VERSION = 1 as const;
export const WELCOME_BONUS = 20;
export const CHECKIN_REWARD = 10;
export const FIRST_DRAW_REWARD = 5;
export const HOROSCOPE_VISIT_REWARD = 2;
export const EXTRA_DRAW_COST = 10;
export const FREE_DRAWS_PER_DAY = 1;
export const MAX_DRAWS_PER_DAY = 6;
export const MAX_LEDGER_ENTRIES = 500;

export const STREAK_MILESTONES = [
  { days: 3, reward: 10, reason: "streak_3" },
  { days: 7, reward: 25, reason: "streak_7" },
  { days: 14, reward: 50, reason: "streak_14" },
  { days: 30, reward: 100, reason: "streak_30" },
] as const;

export type EarnReason =
  | "checkin"
  | "first_draw"
  | "horoscope_visit"
  | "streak_3"
  | "streak_7"
  | "streak_14"
  | "streak_30";

export type SpendReason = "extra_draw";
export type LedgerReason = EarnReason | SpendReason;

export interface LedgerEntry {
  date: string;
  at: string;
  reason: LedgerReason;
  delta: number;
  balance: number;
}

export interface DailyState {
  date: string;
  checkin: boolean;
  draws: number;
  horoscopeVisit: boolean;
}

export interface PointsLedger {
  schemaVersion: typeof LEDGER_SCHEMA_VERSION;
  balance: number;
  /** Welcome bonus plus deltas folded out of the retained entry window. */
  baseBalance: number;
  baseEntries: number;
  highWaterDate: string;
  streak: number;
  lastCheckinDate: string | null;
  daily: DailyState | null;
  entries: LedgerEntry[];
}

export type LedgerErrorCode =
  | "invalid_date"
  | "clock_backwards"
  | "already_claimed"
  | "free_draw_first"
  | "draw_limit_reached"
  | "insufficient_points";

export interface LedgerResult {
  ok: boolean;
  code?: LedgerErrorCode;
  ledger: PointsLedger;
  delta: number;
  /** Total Starlight awarded on this action (check-in plus any streak milestone). */
  reward: number;
}

const EARN_REASONS = new Set<string>([
  "checkin",
  "first_draw",
  "horoscope_visit",
  "streak_3",
  "streak_7",
  "streak_14",
  "streak_30",
]);

export function isValidLocalDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function deviceLocalDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftLocalDate(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function createInitialLedger(today: string): PointsLedger {
  return {
    schemaVersion: LEDGER_SCHEMA_VERSION,
    balance: WELCOME_BONUS,
    baseBalance: WELCOME_BONUS,
    baseEntries: 0,
    highWaterDate: today,
    streak: 0,
    lastCheckinDate: null,
    daily: null,
    entries: [],
  };
}

export function dailyFor(ledger: PointsLedger, today: string): DailyState {
  if (ledger.daily && ledger.daily.date === today) return ledger.daily;
  return { date: today, checkin: false, draws: 0, horoscopeVisit: false };
}

/** Recomputes balance from folded base + retained entries; never trusts a stale balance. */
export function reconcileLedger(ledger: PointsLedger): PointsLedger {
  let balance = ledger.baseBalance;
  let highWaterDate = ledger.highWaterDate;
  for (const entry of ledger.entries) {
    if (Number.isInteger(entry.delta)) balance += entry.delta;
    if (entry.date > highWaterDate) highWaterDate = entry.date;
  }
  if (ledger.daily && ledger.daily.date > highWaterDate) highWaterDate = ledger.daily.date;
  return { ...ledger, balance, highWaterDate };
}

/** Parses untrusted JSON from localStorage into a safe, reconciled ledger. */
export function sanitizeLedger(raw: unknown, today: string): PointsLedger {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return createInitialLedger(today);
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== LEDGER_SCHEMA_VERSION) return createInitialLedger(today);

  const entries: LedgerEntry[] = Array.isArray(obj.entries)
    ? obj.entries
        .filter((item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object" && !Array.isArray(item)
        )
        .filter(
          (item) =>
            typeof item.date === "string" &&
            isValidLocalDate(item.date) &&
            typeof item.reason === "string" &&
            (EARN_REASONS.has(item.reason) || item.reason === "extra_draw") &&
            Number.isInteger(item.delta)
        )
        .map((item) => ({
          date: item.date as string,
          at: typeof item.at === "string" ? item.at : "",
          reason: item.reason as LedgerReason,
          delta: item.delta as number,
          balance: typeof item.balance === "number" ? item.balance : 0,
        }))
    : [];

  const baseBalance = Number.isInteger(obj.baseBalance) ? (obj.baseBalance as number) : WELCOME_BONUS;
  const baseEntries = Number.isInteger(obj.baseEntries) ? (obj.baseEntries as number) : 0;
  const highWaterDate =
    typeof obj.highWaterDate === "string" && isValidLocalDate(obj.highWaterDate)
      ? obj.highWaterDate
      : today;
  const streak = Number.isInteger(obj.streak) && (obj.streak as number) >= 0 ? (obj.streak as number) : 0;
  const lastCheckinDate =
    typeof obj.lastCheckinDate === "string" && isValidLocalDate(obj.lastCheckinDate)
      ? obj.lastCheckinDate
      : null;
  const dailyRaw = obj.daily && typeof obj.daily === "object" ? (obj.daily as Record<string, unknown>) : null;
  const daily: DailyState | null =
    dailyRaw &&
    typeof dailyRaw.date === "string" &&
    isValidLocalDate(dailyRaw.date) &&
    typeof dailyRaw.checkin === "boolean" &&
    Number.isInteger(dailyRaw.draws) &&
    typeof dailyRaw.horoscopeVisit === "boolean"
      ? {
          date: dailyRaw.date,
          checkin: dailyRaw.checkin,
          draws: Math.max(0, Math.min(MAX_DRAWS_PER_DAY, dailyRaw.draws as number)),
          horoscopeVisit: dailyRaw.horoscopeVisit,
        }
      : null;

  return reconcileLedger({
    schemaVersion: LEDGER_SCHEMA_VERSION,
    balance: 0,
    baseBalance,
    baseEntries,
    highWaterDate,
    streak,
    lastCheckinDate,
    daily,
    entries,
  });
}

function fail(ledger: PointsLedger, code: LedgerErrorCode): LedgerResult {
  return { ok: false, code, ledger, delta: 0, reward: 0 };
}

function guard(ledger: PointsLedger, today: string): LedgerResult | null {
  if (!isValidLocalDate(today)) return fail(ledger, "invalid_date");
  if (today < ledger.highWaterDate) return fail(ledger, "clock_backwards");
  return null;
}

function appendEntries(
  ledger: PointsLedger,
  today: string,
  at: string,
  additions: Array<{ reason: LedgerReason; delta: number }>
): PointsLedger {
  let balance = ledger.balance;
  const entries = [...ledger.entries];
  let baseBalance = ledger.baseBalance;
  let baseEntries = ledger.baseEntries;

  for (const add of additions) {
    balance += add.delta;
    entries.push({ date: today, at, reason: add.reason, delta: add.delta, balance });
  }

  if (entries.length > MAX_LEDGER_ENTRIES) {
    const overflow = entries.splice(0, entries.length - MAX_LEDGER_ENTRIES);
    for (const old of overflow) baseBalance += old.delta;
    baseEntries += overflow.length;
  }

  return {
    ...ledger,
    balance,
    baseBalance,
    baseEntries,
    highWaterDate: today > ledger.highWaterDate ? today : ledger.highWaterDate,
    entries,
  };
}

function ensureToday(ledger: PointsLedger, today: string): PointsLedger {
  if (ledger.daily && ledger.daily.date === today) return ledger;
  return { ...ledger, daily: dailyFor(ledger, today) };
}

export function applyCheckIn(ledger: PointsLedger, today: string, at: string): LedgerResult {
  const blocked = guard(ledger, today);
  if (blocked) return blocked;
  const current = ensureToday(ledger, today);
  if (current.daily!.checkin || current.lastCheckinDate === today) {
    return fail(current, "already_claimed");
  }

  const streak =
    current.lastCheckinDate === shiftLocalDate(today, -1) ? current.streak + 1 : 1;
  const milestone = STREAK_MILESTONES.find((m) => m.days === streak);
  const additions: Array<{ reason: LedgerReason; delta: number }> = [
    { reason: "checkin", delta: CHECKIN_REWARD },
  ];
  if (milestone) additions.push({ reason: milestone.reason, delta: milestone.reward });

  const next = appendEntries(current, today, at, additions);
  return {
    ok: true,
    ledger: {
      ...next,
      streak,
      lastCheckinDate: today,
      daily: { ...next.daily!, checkin: true },
    },
    delta: CHECKIN_REWARD + (milestone?.reward ?? 0),
    reward: CHECKIN_REWARD + (milestone?.reward ?? 0),
  };
}

export function applyFirstDraw(ledger: PointsLedger, today: string, at: string): LedgerResult {
  const blocked = guard(ledger, today);
  if (blocked) return blocked;
  const current = ensureToday(ledger, today);
  if (current.daily!.draws >= FREE_DRAWS_PER_DAY) return fail(current, "already_claimed");

  const next = appendEntries(current, today, at, [
    { reason: "first_draw", delta: FIRST_DRAW_REWARD },
  ]);
  return {
    ok: true,
    ledger: { ...next, daily: { ...next.daily!, draws: 1 } },
    delta: FIRST_DRAW_REWARD,
    reward: FIRST_DRAW_REWARD,
  };
}

export function applyHoroscopeVisit(ledger: PointsLedger, today: string, at: string): LedgerResult {
  const blocked = guard(ledger, today);
  if (blocked) return blocked;
  const current = ensureToday(ledger, today);
  if (current.daily!.horoscopeVisit) return fail(current, "already_claimed");

  const next = appendEntries(current, today, at, [
    { reason: "horoscope_visit", delta: HOROSCOPE_VISIT_REWARD },
  ]);
  return {
    ok: true,
    ledger: { ...next, daily: { ...next.daily!, horoscopeVisit: true } },
    delta: HOROSCOPE_VISIT_REWARD,
    reward: HOROSCOPE_VISIT_REWARD,
  };
}

export function applyExtraDraw(ledger: PointsLedger, today: string, at: string): LedgerResult {
  const blocked = guard(ledger, today);
  if (blocked) return blocked;
  const current = ensureToday(ledger, today);
  if (current.daily!.draws < FREE_DRAWS_PER_DAY) return fail(current, "free_draw_first");
  if (current.daily!.draws >= MAX_DRAWS_PER_DAY) return fail(current, "draw_limit_reached");
  if (current.balance < EXTRA_DRAW_COST) return fail(current, "insufficient_points");

  const next = appendEntries(current, today, at, [
    { reason: "extra_draw", delta: -EXTRA_DRAW_COST },
  ]);
  return {
    ok: true,
    ledger: { ...next, daily: { ...next.daily!, draws: current.daily!.draws + 1 } },
    delta: -EXTRA_DRAW_COST,
    reward: 0,
  };
}

export function pointsSummary(ledger: PointsLedger, today: string) {
  const day = dailyFor(ledger, today);
  return {
    balance: ledger.balance,
    streak: ledger.streak,
    checkedIn: day.checkin,
    drawsUsed: day.draws,
    freeDrawsLeft: Math.max(0, FREE_DRAWS_PER_DAY - day.draws),
    extraDrawsLeft: Math.max(0, MAX_DRAWS_PER_DAY - Math.max(day.draws, FREE_DRAWS_PER_DAY)),
    nextMilestone: STREAK_MILESTONES.find((m) => m.days > ledger.streak) ?? null,
    clockBackwards: today < ledger.highWaterDate,
  };
}
