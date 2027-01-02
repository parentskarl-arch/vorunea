import { NextResponse } from "next/server";
import { getCachedAiReading, isValidReadingKey } from "@/lib/reading-cache";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/birth-chart");
  if (limit.blocked) return limit.blocked;
  const key = new URL(request.url).searchParams.get("key")?.trim() ?? "";
  if (!isValidReadingKey(key)) {
    return NextResponse.json({ error: "Invalid reading key" }, { status: 400 });
  }
  const deep = await getCachedAiReading(key);
  return NextResponse.json(
    { status: deep ? "ready" : "pending", deep },
    { headers: { ...limit.headers, "Cache-Control": "no-store" } }
  );
}
