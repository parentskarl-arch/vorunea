import { NextResponse } from "next/server";
import { searchCities } from "@/features/birth-chart/cities";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const rate = checkRateLimit(request, "/api/cities");
  if (rate.blocked) return rate.blocked;
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").slice(0, 80);
  const locale = url.searchParams.get("locale") === "zh" ? "zh" : "en";
  const requested = Number(url.searchParams.get("limit") ?? 12);
  const limit = Number.isFinite(requested)
    ? Math.min(Math.max(Math.trunc(requested), 1), 25)
    : 12;

  const cities = searchCities(q, locale, limit);
  return NextResponse.json(
    { cities },
    { headers: { ...rate.headers, "Cache-Control": "public, max-age=3600" } }
  );
}
