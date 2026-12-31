import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ALLOWED_DETAILS,
  ALLOWED_SOURCES,
  CAMPAIGN_PATTERN,
  EVENT_NAMES,
  NO_CAMPAIGN,
  NO_DETAIL,
} from "@/lib/analytics";
import { incrementEvent, readEventSnapshot } from "@/lib/event-store";
import { checkRateLimit } from "@/lib/rate-limit";

const eventSchema = z
  .object({
    event: z.enum(EVENT_NAMES),
    source: z.enum(ALLOWED_SOURCES).optional(),
    campaign: z.string().regex(CAMPAIGN_PATTERN).optional(),
    detail: z.enum(ALLOWED_DETAILS).optional(),
  })
  .strict();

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
    { headers: { ...limit.headers, "Cache-Control": "no-store" } }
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
