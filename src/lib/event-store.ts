/**
 * Durable anonymous aggregate event counters.
 *
 * Storage tier (selected automatically at runtime):
 *   1. Vercel Blob (private) when BLOB_READ_WRITE_TOKEN or OIDC store credentials
 *      are configured — survives redeploys and serverless cold starts.
 *   2. Local JSON file (.data/events.json, atomic rename) when the filesystem is
 *      writable — survives process restarts on self-hosted / local Node.
 *   3. In-memory Map as a last-resort fallback so analytics never break a visit.
 *
 * Only whitelisted event names, coarse sources, campaign slugs, UTC day and
 * integer counts are ever stored. No birth details, names, emails, user agents,
 * IP addresses, cookies or cross-site identifiers.
 */

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put, BlobAccessError, BlobPreconditionFailedError } from "@vercel/blob";
import {
  ALLOWED_DETAILS,
  ALLOWED_SOURCES,
  CAMPAIGN_PATTERN,
  EVENT_NAMES,
  NO_CAMPAIGN,
  NO_DETAIL,
  type EventName,
  type EventSource,
} from "./analytics";

export type StorageMode = "blob" | "file" | "memory";

export interface EventBreakdownRow {
  day: string;
  event: string;
  source: string;
  campaign: string;
  detail: string;
  count: number;
}

export interface EventSnapshot {
  day: string;
  from: string;
  to: string;
  total: number;
  byEvent: Record<string, number>;
  bySource: Record<string, number>;
  byCampaign: Record<string, number>;
  /** `${event}|${detail}` -> count; the detail dimension behind per-sign / per-surface funnels. */
  byEventDetail: Record<string, number>;
  /** `${event}|${source}` -> count; conversion per traffic source. */
  byEventSource: Record<string, number>;
  /** `${event}|${campaign}` -> count; entries and conversions per campaign. */
  byEventCampaign: Record<string, number>;
  /** `${day}|${event}` -> count; lets the report join a day against the day before. */
  byDayEvent: Record<string, number>;
  byDay: Record<string, number>;
  breakdown: Array<Omit<EventBreakdownRow, "day">>;
  breakdownTruncated: boolean;
  storage: StorageMode;
  note: string;
}

const BLOB_PATHNAME = "vorunea/events.json";
const RETENTION_DAYS = 90;
const MAX_DAYS_QUERY = 90;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type Counts = Map<string, number>;

interface StoreState {
  mode: StorageMode;
  counts: Counts;
  pending: Counts;
  blobAccess: "private" | "public";
  lock: Promise<unknown>;
}

const globalStore = globalThis as typeof globalThis & {
  __astraEventStoreV2?: StoreState;
};

function state(): StoreState {
  if (!globalStore.__astraEventStoreV2) {
    globalStore.__astraEventStoreV2 = {
      mode: "memory",
      counts: new Map(),
      pending: new Map(),
      blobAccess: "private",
      lock: Promise.resolve(),
    };
  }
  return globalStore.__astraEventStoreV2;
}

function utcDay(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return d.toISOString().slice(0, 10);
}

export function keyFor(
  day: string,
  event: string,
  source: string,
  campaign: string,
  detail: string = NO_DETAIL
): string {
  return `${day}|${event}|${source}|${campaign}|${detail}`;
}

function blobConfigured(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN)
  );
}

function dataFile(): string {
  return process.env.ASTRA_EVENTS_FILE || path.join(process.cwd(), ".data", "events.json");
}

function sanitizeCounts(input: unknown): Counts {
  const out: Counts = new Map();
  if (!input || typeof input !== "object") return out;
  const entries = Array.isArray(input)
    ? (input as Array<[string, unknown]>)
    : Object.entries(input as Record<string, unknown>);
  const earliest = utcDay(-RETENTION_DAYS);
  for (const [key, value] of entries) {
    if (typeof key !== "string" || typeof value !== "number") continue;
    if (!Number.isSafeInteger(value) || value < 1) continue;
    const [day, event, source, campaign, rawDetail] = key.split("|");
    // Legacy keys written before the detail dimension carry four fields.
    const detail = rawDetail ?? NO_DETAIL;
    if (partsInvalid(day, event, source, campaign, detail)) continue;
    if (day < earliest || day > utcDay(1)) continue;
    const normalized = keyFor(day, event, source, campaign, detail);
    out.set(normalized, (out.get(normalized) ?? 0) + value);
  }
  return out;
}

function partsInvalid(
  day: string | undefined,
  event: string | undefined,
  source: string | undefined,
  campaign: string | undefined,
  detail: string | undefined = NO_DETAIL
): boolean {
  return (
    !day ||
    !DAY_PATTERN.test(day) ||
    !event ||
    !(EVENT_NAMES as readonly string[]).includes(event) ||
    !source ||
    !(ALLOWED_SOURCES as readonly string[]).includes(source) ||
    !campaign ||
    (campaign !== NO_CAMPAIGN && !CAMPAIGN_PATTERN.test(campaign)) ||
    !detail ||
    !(ALLOWED_DETAILS as readonly string[]).includes(detail)
  );
}

function serialize(counts: Counts): string {
  return JSON.stringify({ version: 2, counts: Object.fromEntries(counts) });
}

function prune(counts: Counts): void {
  const earliest = utcDay(-RETENTION_DAYS);
  for (const key of counts.keys()) {
    if (key.slice(0, 10) < earliest) counts.delete(key);
  }
}

async function readBlobRaw(st: StoreState): Promise<{ counts: Counts; etag?: string }> {
  const res = await get(BLOB_PATHNAME, {
    access: st.blobAccess,
    useCache: false,
  });
  if (!res || !res.stream) return { counts: new Map() };
  const text = await new Response(res.stream).text();
  try {
    const parsed = JSON.parse(text) as { counts?: unknown };
    return { counts: sanitizeCounts(parsed.counts ?? parsed), etag: res.blob.etag };
  } catch {
    return { counts: new Map(), etag: res.blob.etag };
  }
}

async function writeBlobRaw(
  st: StoreState,
  counts: Counts,
  etag: string | undefined
): Promise<void> {
  const options = {
    access: st.blobAccess,
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
    contentType: "application/json",
    ...(etag ? { ifMatch: etag } : {}),
  } as const;
  try {
    await put(BLOB_PATHNAME, serialize(counts), options);
  } catch (error) {
    if (error instanceof BlobAccessError && st.blobAccess === "private") {
      st.blobAccess = "public";
      await put(BLOB_PATHNAME, serialize(counts), {
        ...options,
        access: "public",
      });
      return;
    }
    throw error;
  }
}

async function readFileRaw(): Promise<Counts> {
  try {
    const text = await readFile(dataFile(), "utf8");
    const parsed = JSON.parse(text) as { counts?: unknown };
    return sanitizeCounts(parsed.counts ?? parsed);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Map();
    throw error;
  }
}

async function writeFileRaw(counts: Counts): Promise<void> {
  const file = dataFile();
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, serialize(counts), "utf8");
  await rename(tmp, file);
}

function runLocked<T>(st: StoreState, fn: () => Promise<T>): Promise<T> {
  const job = st.lock.then(fn, fn);
  st.lock = job.then(
    () => undefined,
    () => undefined
  );
  return job;
}

/** Ensure the active storage backend is known and its existing counts are loaded. */
async function ensureLoaded(st: StoreState): Promise<void> {
  if (st.mode !== "memory") return;
  if (blobConfigured()) {
    try {
      const { counts } = await readBlobRaw(st);
      st.counts = counts;
      st.mode = "blob";
      return;
    } catch {
      // Store not connected yet: fall through to file / memory.
    }
  }
  try {
    const counts = await readFileRaw();
    // Probe writability now so a read-only serverless FS falls back to memory.
    await writeFileRaw(counts);
    st.counts = counts;
    st.mode = "file";
  } catch {
    st.mode = "memory";
  }
}

/** Flush pending in-memory increments into the durable backend. */
export async function flushEvents(): Promise<void> {
  const st = state();
  if (st.pending.size === 0) return;
  await runLocked(st, async () => {
    if (st.pending.size === 0) return;
    const delta = new Map(st.pending);
    st.pending.clear();
    await ensureLoaded(st);
    if (st.mode === "blob") {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const { counts, etag } = await readBlobRaw(st);
        for (const [key, n] of delta) counts.set(key, (counts.get(key) ?? 0) + n);
        prune(counts);
        try {
          await writeBlobRaw(st, counts, etag);
          st.counts = counts;
          return;
        } catch (error) {
          if (error instanceof BlobPreconditionFailedError) continue;
          // If the backend degraded, keep counts locally so nothing is lost.
          for (const [key, n] of delta) st.counts.set(key, (st.counts.get(key) ?? 0) + n);
          throw error;
        }
      }
      for (const [key, n] of delta) st.counts.set(key, (st.counts.get(key) ?? 0) + n);
      return;
    }
    if (st.mode === "file") {
      for (const [key, n] of delta) st.counts.set(key, (st.counts.get(key) ?? 0) + n);
      prune(st.counts);
      await writeFileRaw(st.counts);
      return;
    }
    for (const [key, n] of delta) st.counts.set(key, (st.counts.get(key) ?? 0) + n);
  });
}

export async function incrementEvent(
  name: EventName,
  source: EventSource,
  campaign: string,
  detail: string = NO_DETAIL
): Promise<void> {
  const st = state();
  const key = keyFor(utcDay(), name, source, campaign, detail);
  st.pending.set(key, (st.pending.get(key) ?? 0) + 1);
  // Serverless instances can freeze immediately after the response, so always
  // await the durable write instead of relying on a delayed timer.
  await flushEvents();
}

function dayRange(params: URLSearchParams): { from: string; to: string } {
  const today = utcDay();
  const fromParam = params.get("from");
  const toParam = params.get("to");
  if (fromParam && DAY_PATTERN.test(fromParam) && toParam && DAY_PATTERN.test(toParam)) {
    const from = fromParam <= toParam ? fromParam : toParam;
    const to = fromParam <= toParam ? toParam : fromParam;
    return { from: from < utcDay(-RETENTION_DAYS) ? utcDay(-RETENTION_DAYS) : from, to: to > today ? today : to };
  }
  const requested = Number(params.get("days") ?? 30);
  const days = Number.isFinite(requested) ? Math.min(MAX_DAYS_QUERY, Math.max(1, Math.floor(requested))) : 30;
  return { from: utcDay(-(days - 1)), to: today };
}

export async function readEventSnapshot(params: URLSearchParams): Promise<EventSnapshot> {
  const st = state();
  if (st.mode === "memory") {
    await runLocked(st, () => ensureLoaded(st));
  }
  await flushEvents();
  const counts = st.mode === "blob" ? (await readBlobRaw(st)).counts : st.counts;
  const { from, to } = dayRange(params);
  const byEvent: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  const byCampaign: Record<string, number> = {};
  const byEventDetail: Record<string, number> = {};
  const byEventSource: Record<string, number> = {};
  const byEventCampaign: Record<string, number> = {};
  const byDayEvent: Record<string, number> = {};
  const byDay: Record<string, number> = {};
  const rows: EventBreakdownRow[] = [];
  let total = 0;
  for (const [key, count] of counts) {
    const [day, event, source, campaign, rawDetail] = key.split("|");
    const detail = rawDetail ?? NO_DETAIL;
    if (partsInvalid(day, event, source, campaign, detail)) continue;
    if (day < from || day > to) continue;
    byEvent[event] = (byEvent[event] ?? 0) + count;
    bySource[source] = (bySource[source] ?? 0) + count;
    byCampaign[campaign] = (byCampaign[campaign] ?? 0) + count;
    byEventDetail[`${event}|${detail}`] = (byEventDetail[`${event}|${detail}`] ?? 0) + count;
    byEventSource[`${event}|${source}`] = (byEventSource[`${event}|${source}`] ?? 0) + count;
    byEventCampaign[`${event}|${campaign}`] = (byEventCampaign[`${event}|${campaign}`] ?? 0) + count;
    byDayEvent[`${day}|${event}`] = (byDayEvent[`${day}|${event}`] ?? 0) + count;
    byDay[day] = (byDay[day] ?? 0) + count;
    rows.push({ day, event, source, campaign, detail, count });
    total += count;
  }
  const note =
    st.mode === "blob"
      ? "Durable anonymous aggregate counters in a private Vercel Blob file; retained for 90 days."
      : st.mode === "file"
        ? "Durable anonymous aggregate counters in a local JSON file; retained for 90 days."
        : "In-memory anonymous aggregate counters; reset on server restart (no durable store configured).";
  return {
    day: utcDay(),
    from,
    to,
    total,
    byEvent,
    bySource,
    byCampaign,
    byEventDetail,
    byEventSource,
    byEventCampaign,
    byDayEvent,
    byDay,
    breakdown: rows
      .sort(
        (a, b) =>
          b.count - a.count ||
          b.day.localeCompare(a.day) ||
          a.event.localeCompare(b.event) ||
          a.campaign.localeCompare(b.campaign) ||
          a.detail.localeCompare(b.detail)
      )
      .slice(0, 100)
      .map(({ day: _day, ...rest }) => rest),
    breakdownTruncated: rows.length > 100,
    storage: st.mode,
    note,
  };
}
