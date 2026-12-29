import { NextResponse } from "next/server";
import { z } from "zod";
import { ALLOWED_SOURCES, EVENT_NAMES } from "@/lib/analytics";
import { checkRateLimit } from "@/lib/rate-limit";

const eventSchema = z
  .object({
    event: z.enum(EVENT_NAMES),
    source: z.enum(ALLOWED_SOURCES).optional(),
  })
  .strict();

const globalStore = globalThis as typeof globalThis & {
  __astraEventCounts?: Map<string, number>;
};
const counts = (globalStore.__astraEventCounts ??= new Map<string, number>());

function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

function keyFor(day: string, event: string, source: string): string {
  return `${day}|${event}|${source}`;
}

/**
 * Anonymous aggregate conversion counters. Never accepts or stores birth data,
 * names, emails, user agents or IP-derived identifiers.
 */
export async function POST(request: Request) {
  const limit = checkRateLimit(request, "/api/events");
  if (limit.blocked) return limit.blocked;

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 1024) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 1024) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    body = JSON.parse(raw) as unknown;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const day = utcDay();
  const source = parsed.data.source ?? "direct";
  const key = keyFor(day, parsed.data.event, source);
  counts.set(key, (counts.get(key) ?? 0) + 1);

  return NextResponse.json(
    { ok: true, event: parsed.data.event, source },
    { headers: { ...limit.headers, "Cache-Control": "no-store" } }
  );
}

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/events");
  if (limit.blocked) return limit.blocked;

  const day = utcDay();
  const byEvent: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  let total = 0;
  for (const [key, count] of counts) {
    const [entryDay, event, source] = key.split("|");
    if (entryDay !== day) continue;
    byEvent[event] = (byEvent[event] ?? 0) + count;
    bySource[source] = (bySource[source] ?? 0) + count;
    total += count;
  }
  return NextResponse.json(
    { day, total, byEvent, bySource, note: "In-memory anonymous aggregate counters; reset on server restart." },
    { headers: { ...limit.headers, "Cache-Control": "no-store" } }
  );
}
