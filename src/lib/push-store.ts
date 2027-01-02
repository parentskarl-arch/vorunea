import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Device-side push subscription store.
 *
 * Same file-based persistence pattern as the events store (see event-store.ts):
 * a single JSON document, atomic tmp+rename writes. Serverless file systems are
 * ephemeral, so the client re-uploads its subscription on every visit
 * (see PushOptIn renew flow) — storage loss self-heals whenever a subscriber
 * returns. When the account system lands, this store migrates to the database.
 */
export interface PushSubscriptionRecord {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  locale: "en" | "zh";
  sign: string | null;
  /** Date#getTimezoneOffset() minutes (UTC+8 => -480). Drives the 8am local send window. */
  tzOffsetMinutes: number;
  createdAt: string;
  updatedAt: string;
}

type SubscriptionMap = Map<string, PushSubscriptionRecord>;

function dataFile(): string {
  return process.env.ASTRA_PUSH_FILE || path.join(process.cwd(), ".data", "push-subscriptions.json");
}

async function loadAll(): Promise<SubscriptionMap> {
  try {
    const raw = await readFile(dataFile(), "utf8");
    const parsed: unknown = JSON.parse(raw);
    const map: SubscriptionMap = new Map();
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (isValidRecord(item)) map.set(item.endpoint, item);
      }
    }
    return map;
  } catch {
    return new Map();
  }
}

async function persistAll(map: SubscriptionMap): Promise<void> {
  const file = dataFile();
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify([...map.values()]), "utf8");
  await rename(tmp, file);
}

function isValidRecord(value: unknown): value is PushSubscriptionRecord {
  if (!value || typeof value !== "object") return false;
  const rec = value as Partial<PushSubscriptionRecord>;
  return (
    typeof rec.endpoint === "string" &&
    rec.endpoint.startsWith("https://") &&
    typeof rec.keys === "object" &&
    rec.keys !== null &&
    typeof rec.keys.p256dh === "string" &&
    typeof rec.keys.auth === "string" &&
    (rec.locale === "en" || rec.locale === "zh") &&
    (rec.sign === null || typeof rec.sign === "string") &&
    typeof rec.tzOffsetMinutes === "number"
  );
}

export async function upsertSubscription(record: PushSubscriptionRecord): Promise<void> {
  const map = await loadAll();
  const existing = map.get(record.endpoint);
  map.set(record.endpoint, { ...record, createdAt: existing?.createdAt ?? record.createdAt });
  await persistAll(map);
}

export async function removeSubscription(endpoint: string): Promise<void> {
  const map = await loadAll();
  if (!map.has(endpoint)) return;
  map.delete(endpoint);
  await persistAll(map);
}

export async function allSubscriptions(): Promise<PushSubscriptionRecord[]> {
  return [...(await loadAll()).values()];
}

/** Local hour of day for a subscription, derived from its stored UTC offset. */
export function localHourOf(record: PushSubscriptionRecord, utcHours: number, utcMinutes: number): number {
  const localMinutes = (utcHours * 60 + utcMinutes - record.tzOffsetMinutes + 1440 * 2) % 1440;
  return Math.floor(localMinutes / 60);
}
