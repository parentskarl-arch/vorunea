import { NextResponse, after } from "next/server";
import { z } from "zod";
import {
  ALLOWED_DETAILS,
  ALLOWED_SOURCES,
  CAMPAIGN_PATTERN,
  EVENT_NAMES,
  NO_CAMPAIGN,
  NO_DETAIL,
} from "@/lib/analytics";
import { flushEvents, incrementEvent, queueEvents, readEventSnapshot } from "@/lib/event-store";
import { checkRateLimit } from "@/lib/rate-limit";

const eventSchema = z
  .object({
    event: z.enum(EVENT_NAMES),
    source: z.enum(ALLOWED_SOURCES).optional(),
    campaign: z.string().regex(CAMPAIGN_PATTERN).optional(),
    detail: z.enum(ALLOWED_DETAILS).optional(),
  })
  .strict();

const batchSchema = z
  .object({
    events: z.array(eventSchema).min(1).max(24),
  })
  .strict();

const MAX_PAYLOAD_BYTES = 4096;

/**
 * Browser clients ship events in batches. One coalesced write per short window
 * keeps the aggregate store to a few pipeline writes per visit instead of one
 * per event (critical on Vercel Blob Hobby's 2,000 advanced operations/month).
 */
const COALESCE_MS = 6000;

function scheduleCoalescedFlush(): void {
  try {
    after(async () => {
      await new Promise((resolve) => setTimeout(resolve, COALESCE_MS));
      await flushEvents();
    });
  } catch {
    // Outside a request scope (should not happen in a route handler): persist now.
    void flushEvents().catch(() => undefined);
  }
}

/**
 * Anonymous aggregate conversion counters. Never accepts or stores birth data,
 * names, emails, user agents or IP-derived identifiers.
 */
export async function POST(request: Request) {
  const limit = checkRateLimit(request, "/api/events");
  if (limit.blocked) return limit.blocked;

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_PAYLOAD_BYTES) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    body = JSON.parse(raw) as unknown;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const headers = { ...limit.headers, "Cache-Control": "no-store" };

  if (body && typeof body === "object" && "events" in body) {
    const parsedBatch = batchSchema.safeParse(body);
    if (!parsedBatch.success) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400, headers });
    }
    const items = parsedBatch.data.events.map((item) => ({
      name: item.event,
      source: item.source ?? ("direct" as const),
      campaign: item.campaign ?? NO_CAMPAIGN,
      detail: item.detail ?? NO_DETAIL,
    }));
    queueEvents(items);
    scheduleCoalescedFlush();
    return NextResponse.json({ ok: true, count: items.length, queued: true }, { headers });
  }

  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400, headers });
  }

  const source = parsed.data.source ?? "direct";
  const campaign = parsed.data.campaign ?? NO_CAMPAIGN;
  const detail = parsed.data.detail ?? NO_DETAIL;
  const outcome = await incrementEvent(parsed.data.event, source, campaign, detail);

  return NextResponse.json(
    {
      ok: true,
      event: parsed.data.event,
      source,
      campaign,
      detail,
      persisted: outcome.persisted,
      ...(outcome.persisted ? {} : { storage: outcome.mode, ...(outcome.error ? { writeError: outcome.error } : {}) }),
    },
    { headers }
  );
}

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/events");
  if (limit.blocked) return limit.blocked;

  const snapshot = await readEventSnapshot(new URL(request.url).searchParams);
  return NextResponse.json(snapshot, {
    headers: { ...limit.headers, "Cache-Control": "no-store" },
  });
}
