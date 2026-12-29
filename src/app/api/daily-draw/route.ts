import { NextResponse } from "next/server";
import { computeDailySky, dateOrdinal, isValidDateStr, utcToday } from "@/features/horoscope/calculator";
import { checkRateLimit } from "@/lib/rate-limit";

/**
 * Returns the real sky of a single date for client-side Daily Draw rendering.
 * Accepts no birth details, location or identity; the client uses its own
 * device-local date so the card matches the visitor's calendar day.
 */
export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/daily-draw");
  if (limit.blocked) return limit.blocked;

  const { searchParams } = new URL(request.url);
  const requested = searchParams.get("date") ?? utcToday();
  const todayOrdinal = dateOrdinal(utcToday());
  // Allow one calendar day of drift across time zones, nothing in the future beyond that.
  if (!isValidDateStr(requested) || dateOrdinal(requested) > todayOrdinal + 1) {
    return NextResponse.json(
      { error: "INVALID_DATE", message: "Expected a YYYY-MM-DD date not in the future." },
      { status: 400, headers: limit.headers }
    );
  }

  const sky = computeDailySky(requested);
  return NextResponse.json({ date: requested, sky }, { headers: limit.headers });
}
