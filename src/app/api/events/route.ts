import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ALLOWED_SOURCES,
  CAMPAIGN_PATTERN,
  EVENT_NAMES,
  NO_CAMPAIGN,
} from "@/lib/analytics";
import { checkRateLimit } from "@/lib/rate-limit";

const eventSchema = z
  .object({
    event: z.enum(EVENT_NAMES),
    source: z.enum(ALLOWED_SOURCES).optional(),
    campaign: z.string().regex(CAMPAIGN_PATTERN).optional(),
  })
  .strict();

const globalStore = globalThis as typeof globalThis & {
  __astraEventCounts?: Map<string, number>;
};
const counts = (globalStore.__astraEventCounts ??= new Map<string, number>());

function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

function keyFor(day: string, event: string, source: string, campaign: string): string {
  return `${day}|${event}|${source}|${campaign}`;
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
  const campaign = parsed.data.campaign ?? NO_CAMPAIGN;
  const key = keyFor(day, parsed.data.event, source, campaign);
  counts.set(key, (counts.get(key) ?? 0) + 1);

  return NextResponse.json(
    { ok: true, event: parsed.data.event, source, campaign },
    { headers: { ...limit.headers, "Cache-Control": "no-store" } }
  );
}

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/events");
  if (limit.blocked) return limit.blocked;

  const day = utcDay();
  const byEvent: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  const byCampaign: Record<string, number> = {};
  const breakdown: Array<{ event: string; source: string; campaign: string; count: number }> = [];
  let total = 0;
  for (const [key, count] of counts) {
    const parts = key.split("|");
    if (parts.length !== 4) continue;
    const [entryDay, event, source, campaign] = parts;
    if (entryDay !== day) continue;
    byEvent[event] = (byEvent[event] ?? 0) + count;
    bySource[source] = (bySource[source] ?? 0) + count;
    byCampaign[campaign] = (byCampaign[campaign] ?? 0) + count;
    breakdown.push({ event, source, campaign, count });
    total += count;
  }
  breakdown.sort(
    (a, b) => b.count - a.count || a.event.localeCompare(b.event) || a.campaign.localeCompare(b.campaign)
  );

  return NextResponse.json(
    {
      day,
      total,
      byEvent,
      bySource,
      byCampaign,
      breakdown: breakdown.slice(0, 100),
      breakdownTruncated: breakdown.length > 100,
      note: "In-memory anonymous aggregate counters; reset on server restart.",
    },
    { headers: { ...limit.headers, "Cache-Control": "no-store" } }
  );
}
