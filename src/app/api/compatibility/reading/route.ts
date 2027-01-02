import { NextResponse } from "next/server";
import type { CompatibilityAiContent } from "@/features/compatibility/ai-prose";
import { getCachedContent, isValidReadingKey } from "@/lib/reading-cache";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/compatibility/reading");
  if (limit.blocked) return limit.blocked;
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!isValidReadingKey(key) || !/^(zh|en):c[0-9a-z]{1,12}$/.test(key)) {
    return NextResponse.json({ error: "INVALID_KEY" }, { status: 400, headers: limit.headers });
  }
  const ai = await getCachedContent<CompatibilityAiContent>(key);
  return NextResponse.json(
    { status: ai ? "ready" : "pending", ai },
    { headers: { ...limit.headers, "Cache-Control": "no-store" } }
  );
}
