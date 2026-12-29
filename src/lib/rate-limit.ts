import { NextResponse } from "next/server";

/**
 * Lightweight in-memory token bucket for API protection.
 *
 * Lean deployment has no external cache; counters are per server instance and
 * are never linked to birth profiles. A distributed deployment should swap this
 * for an edge/Redis rate limiter with the same response contract.
 */

interface Bucket {
  tokens: number;
  updatedAt: number;
}

interface LimitRule {
  capacity: number;
  windowMs: number;
}

const RULES: Record<string, LimitRule> = {
  "/api/birth-chart": { capacity: 60, windowMs: 60_000 },
  "/api/ai-astrologer": { capacity: 40, windowMs: 60_000 },
  "/api/compatibility": { capacity: 20, windowMs: 60_000 },
  "/api/cities": { capacity: 120, windowMs: 60_000 },
  "/api/horoscope": { capacity: 120, windowMs: 60_000 },
  "/api/weather": { capacity: 60, windowMs: 60_000 },
  "/api/daily-draw": { capacity: 120, windowMs: 60_000 },
  "/api/events": { capacity: 60, windowMs: 60_000 },
};

const globalStore = globalThis as typeof globalThis & {
  __astraRateBuckets?: Map<string, Bucket>;
};

const buckets = (globalStore.__astraRateBuckets ??= new Map<string, Bucket>());

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first && /^[a-zA-Z0-9.:_-]{1,64}$/.test(first)) return first;
  }
  const real = request.headers.get("x-real-ip")?.trim();
  if (real && /^[a-zA-Z0-9.:_-]{1,64}$/.test(real)) return real;
  return "local";
}

function sweep(now: number): void {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (now - bucket.updatedAt > 180_000) buckets.delete(key);
  }
}

export function checkRateLimit(
  request: Request,
  routeKey: string
): { blocked: NextResponse | null; headers: Record<string, string> } {
  const rule = RULES[routeKey];
  if (!rule) return { blocked: null, headers: {} };
  const now = Date.now();
  const key = `${routeKey}:${clientIp(request)}`;
  sweep(now);

  const current = buckets.get(key);
  const refillRate = rule.capacity / rule.windowMs;
  let tokens = current
    ? Math.min(rule.capacity, current.tokens + (now - current.updatedAt) * refillRate)
    : rule.capacity;

  if (tokens < 1) {
    const retryAfter = Math.max(1, Math.ceil((1 - tokens) / refillRate / 1000));
    return {
      blocked: NextResponse.json(
        { error: "Too many requests", code: "RATE_LIMITED" },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
            "X-RateLimit-Limit": String(rule.capacity),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(Math.ceil((now + retryAfter * 1000) / 1000)),
          },
        }
      ),
      headers: {
        "X-RateLimit-Limit": String(rule.capacity),
        "X-RateLimit-Remaining": "0",
      },
    };
  }

  tokens -= 1;
  buckets.set(key, { tokens, updatedAt: now });
  return {
    blocked: null,
    headers: {
      "X-RateLimit-Limit": String(rule.capacity),
      "X-RateLimit-Remaining": String(Math.max(0, Math.floor(tokens))),
    },
  };
}
