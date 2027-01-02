import { NextResponse } from "next/server";
import { dateOrdinal, isValidDateStr, utcToday } from "@/features/horoscope/calculator";
import { generateDailyDrawAi } from "@/features/daily-draw/ai-prose";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "/api/daily-draw/ai");
  if (limit.blocked) return limit.blocked;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const envelope = body as Record<string, unknown>;
  const date = typeof envelope?.date === "string" ? envelope.date : "";
  const drawIndex = Number(envelope?.drawIndex);
  const locale = envelope?.locale === "zh" ? "zh" : "en";
  const todayOrdinal = dateOrdinal(utcToday());
  if (!isValidDateStr(date) || dateOrdinal(date) > todayOrdinal + 1) {
    return NextResponse.json({ error: "INVALID_DATE" }, { status: 400, headers: limit.headers });
  }
  if (!Number.isInteger(drawIndex) || drawIndex < 1 || drawIndex > 6) {
    return NextResponse.json({ error: "INVALID_DRAW_INDEX" }, { status: 400, headers: limit.headers });
  }
  const ai = await generateDailyDrawAi(date, drawIndex, locale);
  return NextResponse.json({ ai }, { headers: { ...limit.headers, "Cache-Control": "no-store" } });
}
