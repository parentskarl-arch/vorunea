import { NextResponse } from "next/server";
import { getCachedAiAnswer, isValidReadingKey } from "@/lib/reading-cache";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/ai-astrologer");
  if (limit.blocked) return limit.blocked;
  const key = new URL(request.url).searchParams.get("key")?.trim() ?? "";
  if (!isValidReadingKey(key)) {
    return NextResponse.json({ error: "Invalid answer key" }, { status: 400 });
  }
  const answer = await getCachedAiAnswer(key);
  return NextResponse.json(
    { status: answer ? "ready" : "pending", answer },
    { headers: { ...limit.headers, "Cache-Control": "no-store" } }
  );
}
