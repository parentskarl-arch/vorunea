/**
 * Durable anonymous aggregate event counters.
 *
 * Storage tier (selected automatically at runtime):
 *   1. Upstash Redis (REST) when UPSTASH_REDIS_REST_URL / KV_REST_API_URL and the
 *      matching token are configured — atomic counters, no per-write Blob ops.
 *   2. Vercel Blob (private) when BLOB_READ_WRITE_TOKEN or OIDC store credentials
 *      are configured — survives redeploys and serverless cold starts.
 *   3. Local JSON file (.data/events.json, atomic rename) when the filesystem is
 *      writable — survives process restarts on self-hosted / local Node.
 *   4. In-memory Map as a last-resort fallback so analytics never break a visit.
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

export type StorageMode = "upstash" | "blob" | "file" | "memory";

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
const REDIS_KEY = "vorunea:events";
const REDIS_TTL_SECONDS = 90 * 86_400;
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

interface RedisConfig {
  url: string;
  token: string;
}

function redisConfig(): RedisConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

type RedisReply = { result?: unknown; error?: string };

/** One HTTP round-trip for a whole pipeline; Upstash free tier allows 500k commands/month. */
async function redisPipeline(cfg: RedisConfig, commands: unknown[][]): Promise<RedisReply[]> {
  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash REST ${res.status}`);
  const replies = (await res.json()) as RedisReply[];
  if (!Array.isArray(replies)) throw new Error("Upstash REST invalid pipeline reply");
  const failed = replies.find((r) => typeof r?.error === "string");
  if (failed) throw new Error(failed.error);
  return replies;
}

async function readRedisRaw(cfg: RedisConfig): Promise<Counts> {
  const [reply] = await redisPipeline(cfg, [["HGETALL", REDIS_KEY]]);
  const raw = reply?.result;
  const out: Record<string, number> = {};
  // Upstash /pipeline returns HGETALL as a flat [field, value, ...] array;
  // handle the object form too so both REST variants work.
  if (Array.isArray(raw)) {
    for (let i = 0; i + 1 < raw.length; i += 2) {
      const key = raw[i];
      const n = typeof raw[i + 1] === "number" ? raw[i + 1] : Number(raw[i + 1]);
      if (typeof key === "string" && Number.isSafeInteger(n) && n >= 1) out[key] = n;
    }
  } else if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
      const n = typeof value === "number" ? value : Number(value);
      if (Number.isSafeInteger(n) && n >= 1) out[key] = n;
    }
  }
  return sanitizeCounts(out);
}

/** Migrate existing Blob counters once when Redis is first connected. */
async function migrateBlobToRedis(cfg: RedisConfig, st: StoreState): Promise<void> {
  if (!blobConfigured()) return;
  let counts: Counts;
  try {
    counts = (await readBlobRaw(st)).counts;
  } catch {
    return;
  }
  if (counts.size === 0) return;
  const entries = [...counts.entries()].filter(([key, n]) => !partsInvalid(...splitKey(key)) && n >= 1);
  for (let i = 0; i < entries.length; i += 80) {
    const chunk = entries.slice(i, i + 80);
    await redisPipeline(cfg, [
      ["HSET", REDIS_KEY, ...chunk.flatMap(([key, n]) => [key, String(n)])],
      ["EXPIRE", REDIS_KEY, REDIS_TTL_SECONDS],
    ]);
  }
}

function splitKey(key: string): [string, string, string, string, string] {
  const [day, event, source, campaign, rawDetail] = key.split("|");
  return [day, event, source, campaign, rawDetail ?? NO_DETAIL];
}

async function writeRedisSafely(
  st: StoreState,
  cfg: RedisConfig,
  delta: Counts
): Promise<{ persisted: boolean; error?: string }> {
  const commands: unknown[][] = [];
  for (const [key, n] of delta) {
    const [day, event, source, campaign, detail] = splitKey(key);
    if (partsInvalid(day, event, source, campaign, detail)) continue;
    if (day < utcDay(-RETENTION_DAYS) || day > utcDay(1)) continue;
    commands.push(["HINCRBY", REDIS_KEY, key, n]);
  }
  if (commands.length === 0) return { persisted: true };
  commands.push(["EXPIRE", REDIS_KEY, REDIS_TTL_SECONDS]);
  try {
    await redisPipeline(cfg, commands);
    // Keep a warm copy so a transient Redis outage never blanks the snapshot.
    for (const [key, n] of delta) {
      const [day, event, source, campaign, detail] = splitKey(key);
      if (partsInvalid(day, event, source, campaign, detail)) continue;
      st.counts.set(key, (st.counts.get(key) ?? 0) + n);
    }
    return { persisted: true };
  } catch (error) {
    // Leave the increments pending so the next flush retries them.
    return { persisted: false, error: errorCode(error) };
  }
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
  // Older deployments may have fallen back to a public Blob file; retry the
  // alternate access mode so historical counters can still be migrated.
  let res: Awaited<ReturnType<typeof get>> | null = null;
  try {
    res = await get(BLOB_PATHNAME, { access: st.blobAccess, useCache: false });
  } catch {
    res = null;
  }
  // get() returns null on 404 instead of throwing, so also retry when missing.
  if (!res) {
    const alt = st.blobAccess === "private" ? "public" : "private";
    res = await get(BLOB_PATHNAME, { access: alt, useCache: false });
  }
  if (!res || !res.stream) return { counts: new Map() };
  const text = await new Response(res.stream).text();
  try {
    const parsed = JSON.parse(text) as { counts?: unknown };
    return { counts: sanitizeCounts(parsed.counts ?? parsed), etag: res.blob.etag };
  } catch {
    return { counts: new Map(), etag: res.blob.etag };
  }
}

async function putBlob(st: StoreState, counts: Counts, etag: string | undefined): Promise<void> {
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

function errorCode(error: unknown): string {
  if (!error || typeof error !== "object") return "unknown";
  const name = "name" in error && typeof error.name === "string" ? error.name : "Error";
  const code = "code" in error && typeof error.code === "string" ? `:${error.code}` : "";
  return `${name}${code}`;
}

/**
 * Conditional writes use the ETag from get(). Some Blob deployments return a
 * quoted ETag that the write endpoint rejects, and a lost conditional write
 * must never mean a lost event: retry with the unquoted ETag, then fall back
 * to a plain read-merge-overwrite. Returns what actually happened so the API
 * can report it instead of claiming success blindly.
 */
async function writeBlobSafely(
  st: StoreState,
  delta: Counts
): Promise<{ persisted: boolean; error?: string }> {
  let lastError: unknown = null;
  const merge = (base: Counts): Counts => {
    const next = new Map(base);
    for (const [key, n] of delta) next.set(key, (next.get(key) ?? 0) + n);
    prune(next);
    return next;
  };

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { counts, etag } = await readBlobRaw(st);
    const next = merge(counts);
    try {
      await putBlob(st, next, etag);
      st.counts = next;
      return { persisted: true };
    } catch (error) {
      lastError = error;
      if (error instanceof BlobPreconditionFailedError) continue;
      break;
    }
  }

  const { etag: latestEtag } = await readBlobRaw(st);
  const bareEtag = latestEtag?.replace(/^W\//, "").replace(/^"|"$/g, "");
  if (bareEtag && bareEtag !== latestEtag) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const { counts, etag } = await readBlobRaw(st);
      const next = merge(counts);
      try {
        await putBlob(st, next, etag ? etag.replace(/^W\//, "").replace(/^"|"$/g, "") : undefined);
        st.counts = next;
        return { persisted: true };
      } catch (error) {
        lastError = error;
        if (error instanceof BlobPreconditionFailedError) continue;
        break;
      }
    }
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { counts } = await readBlobRaw(st);
    const next = merge(counts);
    try {
      await putBlob(st, next, undefined);
      st.counts = next;
      return { persisted: true };
    } catch (error) {
      lastError = error;
    }
  }

  // Keep the increments on this warm instance so reads still include them.
  for (const [key, n] of delta) st.counts.set(key, (st.counts.get(key) ?? 0) + n);
  return { persisted: false, error: errorCode(lastError) };
}

async function readFileRaw(): Promise<Counts> {
  try {
    // Local JSON fallback is a runtime data path; it must not be traced at build time.
    const text = await readFile(/* turbopackIgnore: true */ dataFile(), "utf8");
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
  const cfg = redisConfig();
  if (cfg) {
    try {
      let counts = await readRedisRaw(cfg);
      if (counts.size === 0) {
        await migrateBlobToRedis(cfg, st);
        counts = await readRedisRaw(cfg);
      }
      st.counts = counts;
      st.mode = "upstash";
      return;
    } catch {
      // Redis unreachable: fall through to Blob / file / memory.
    }
  }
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

export interface FlushOutcome {
  persisted: boolean;
  mode: StorageMode;
  error?: string;
}

/** Flush pending in-memory increments into the durable backend. */
export async function flushEvents(): Promise<FlushOutcome> {
  const st = state();
  if (st.pending.size === 0) return { persisted: true, mode: st.mode };
  return runLocked(st, async (): Promise<FlushOutcome> => {
    if (st.pending.size === 0) return { persisted: true, mode: st.mode };
    const delta = new Map(st.pending);
    st.pending.clear();
    await ensureLoaded(st);
    if (st.mode === "upstash") {
      const cfg = redisConfig();
      if (cfg) {
        const outcome = await writeRedisSafely(st, cfg, delta);
        if (!outcome.persisted) {
          // Re-queue so the next request retries instead of losing the counts.
          for (const [key, n] of delta) st.pending.set(key, (st.pending.get(key) ?? 0) + n);
        }
        return { ...outcome, mode: "upstash" };
      }
    }
    if (st.mode === "blob") {
      const outcome = await writeBlobSafely(st, delta);
      return { ...outcome, mode: "blob" };
    }
    for (const [key, n] of delta) st.counts.set(key, (st.counts.get(key) ?? 0) + n);
    if (st.mode === "file") {
      prune(st.counts);
      try {
        await writeFileRaw(st.counts);
        return { persisted: true, mode: "file" };
      } catch (error) {
        st.mode = "memory";
        return { persisted: false, mode: "memory", error: errorCode(error) };
      }
    }
    return { persisted: false, mode: "memory" };
  });
}

export interface EventIncrement {
  name: EventName;
  source: EventSource;
  campaign: string;
  detail?: string;
}

function enqueuePending(st: StoreState, item: EventIncrement): void {
  const key = keyFor(utcDay(), item.name, item.source, item.campaign, item.detail ?? NO_DETAIL);
  st.pending.set(key, (st.pending.get(key) ?? 0) + 1);
}

/**
 * Buffers increments without writing yet. The caller chooses when to flush:
 * browser batches are coalesced into a single Blob write per short window, so
 * one visit costs a handful of advanced operations instead of one per event.
 */
export function queueEvents(items: EventIncrement[]): number {
  const st = state();
  for (const item of items) enqueuePending(st, item);
  return items.length;
}

export async function incrementEvent(
  name: EventName,
  source: EventSource,
  campaign: string,
  detail: string = NO_DETAIL
): Promise<FlushOutcome> {
  const st = state();
  const key = keyFor(utcDay(), name, source, campaign, detail);
  st.pending.set(key, (st.pending.get(key) ?? 0) + 1);
  // Serverless instances can freeze immediately after the response, so always
  // await the durable write instead of relying on a delayed timer.
  return flushEvents();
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
  let counts: Counts;
  let storeReadFailed = false;
  const cfg = redisConfig();
  if ((st.mode === "upstash" && cfg) || st.mode === "blob") {
    try {
      counts = st.mode === "upstash" && cfg
        ? await readRedisRaw(cfg)
        : (await readBlobRaw(st)).counts;
    } catch {
      // A blocked or unreachable store must not turn the snapshot into a 500.
      counts = st.counts;
      storeReadFailed = true;
    }
  } else {
    counts = st.counts;
  }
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
  const note = storeReadFailed
    ? "Durable event store unreachable right now; showing this warm instance's in-memory counters only."
    : st.mode === "upstash"
      ? "Durable anonymous aggregate counters in Upstash Redis; retained for 90 days."
      : st.mode === "blob"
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
