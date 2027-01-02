import type { DeepReading } from "@/features/ai-reading/interpreter";

/**
 * Two-tier cache for AI whole-chart readings and astrologer Q&A answers.
 * L1 is a short-lived per-instance map; L2 is the existing anonymous Upstash
 * Redis REST store (same credentials as the event counters). Keys are hashes of
 * canonical computed facts (plus the normalized question for Q&A), never raw
 * birth data, and values contain only the generated interpretation text.
 */
const L1_TTL_MS = 30 * 60 * 1000;
const L1_MAX = 200;
const REDIS_TTL_SECONDS = 7 * 24 * 60 * 60;
const KEY_PATTERN = /^(zh|en):[a-z]{0,2}[0-9a-z]{1,12}$/;

const l1 = new Map<string, { at: number; reading: DeepReading }>();
const answerL1 = new Map<string, { at: number; answer: string }>();
const contentL1 = new Map<string, { at: number; value: unknown }>();

interface RedisConfig {
  url: string;
  token: string;
}

function redisConfig(): RedisConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

export function isValidReadingKey(key: string): boolean {
  return KEY_PATTERN.test(key);
}

async function redisCommand(cfg: RedisConfig, command: unknown[]): Promise<unknown> {
  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([command]),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Upstash REST ${res.status}`);
  const replies = (await res.json()) as Array<{ result?: unknown; error?: string }>;
  if (!Array.isArray(replies) || !replies[0] || replies[0].error) {
    throw new Error("Upstash REST invalid reply");
  }
  return replies[0].result;
}

function readL1(key: string): DeepReading | null {
  const entry = l1.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > L1_TTL_MS) {
    l1.delete(key);
    return null;
  }
  return entry.reading;
}

function writeL1(key: string, reading: DeepReading): void {
  if (l1.size >= L1_MAX) {
    const oldest = l1.keys().next().value;
    if (oldest) l1.delete(oldest);
  }
  l1.set(key, { at: Date.now(), reading });
}

export async function getCachedAiReading(key: string): Promise<DeepReading | null> {
  if (!isValidReadingKey(key)) return null;
  const local = readL1(key);
  if (local) return { ...local, mode: "ai" };
  const cfg = redisConfig();
  if (!cfg) return null;
  try {
    const raw = await redisCommand(cfg, ["GET", `vorunea:deep:${key}`]);
    if (typeof raw !== "string" || !raw) return null;
    const parsed = JSON.parse(raw) as DeepReading;
    if (parsed.mode !== "ai" || parsed.locale !== key.slice(0, 2)) return null;
    writeL1(key, parsed);
    return { ...parsed, mode: "ai" };
  } catch {
    return null;
  }
}

export async function setCachedAiReading(key: string, reading: DeepReading): Promise<void> {
  if (!isValidReadingKey(key) || reading.mode !== "ai") return;
  writeL1(key, reading);
  const cfg = redisConfig();
  if (!cfg) return;
  try {
    await redisCommand(cfg, ["SET", `vorunea:deep:${key}`, JSON.stringify(reading), "EX", String(REDIS_TTL_SECONDS)]);
  } catch {
    // L1 still holds the result for this instance.
  }
}

function readAnswerL1(key: string): string | null {
  const entry = answerL1.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > L1_TTL_MS) {
    answerL1.delete(key);
    return null;
  }
  return entry.answer;
}

function writeAnswerL1(key: string, answer: string): void {
  if (answerL1.size >= L1_MAX) {
    const oldest = answerL1.keys().next().value;
    if (oldest) answerL1.delete(oldest);
  }
  answerL1.set(key, { at: Date.now(), answer });
}

export async function getCachedAiAnswer(key: string): Promise<string | null> {
  if (!isValidReadingKey(key)) return null;
  const local = readAnswerL1(key);
  if (local) return local;
  const cfg = redisConfig();
  if (!cfg) return null;
  try {
    const raw = await redisCommand(cfg, ["GET", `vorunea:answer:${key}`]);
    if (typeof raw !== "string" || !raw) return null;
    writeAnswerL1(key, raw);
    return raw;
  } catch {
    return null;
  }
}

export async function setCachedAiAnswer(key: string, answer: string): Promise<void> {
  if (!isValidReadingKey(key) || !answer) return;
  writeAnswerL1(key, answer);
  const cfg = redisConfig();
  if (!cfg) return;
  try {
    await redisCommand(cfg, ["SET", `vorunea:answer:${key}`, answer, "EX", String(REDIS_TTL_SECONDS)]);
  } catch {
    // L1 still holds the result for this instance.
  }
}

/** Generic module-content cache (horoscopes, daily draw, synastry, career, etc.). */
export async function getCachedContent<T>(key: string): Promise<T | null> {
  if (!isValidReadingKey(key)) return null;
  const local = contentL1.get(key);
  if (local) {
    if (Date.now() - local.at <= L1_TTL_MS) return local.value as T;
    contentL1.delete(key);
  }
  const cfg = redisConfig();
  if (!cfg) return null;
  try {
    const raw = await redisCommand(cfg, ["GET", `vorunea:content:${key}`]);
    if (typeof raw !== "string" || !raw) return null;
    const parsed = JSON.parse(raw) as T;
    if (contentL1.size >= L1_MAX) {
      const oldest = contentL1.keys().next().value;
      if (oldest) contentL1.delete(oldest);
    }
    contentL1.set(key, { at: Date.now(), value: parsed });
    return parsed;
  } catch {
    return null;
  }
}

export async function setCachedContent<T>(key: string, value: T): Promise<void> {
  if (!isValidReadingKey(key) || value === null || value === undefined) return;
  if (contentL1.size >= L1_MAX) {
    const oldest = contentL1.keys().next().value;
    if (oldest) contentL1.delete(oldest);
  }
  contentL1.set(key, { at: Date.now(), value });
  const cfg = redisConfig();
  if (!cfg) return;
  try {
    await redisCommand(cfg, ["SET", `vorunea:content:${key}`, JSON.stringify(value), "EX", String(REDIS_TTL_SECONDS)]);
  } catch {
    // L1 still holds the result for this instance.
  }
}
