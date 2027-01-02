import { NextResponse } from "next/server";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import {
  computeWeeklySignForecast,
  computeWeeklySky,
  mondayOf,
} from "@/features/horoscope/period-reading";
import { dateOrdinal, isValidDateStr, utcToday } from "@/features/horoscope/calculator";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_LOOKBACK_WEEKS = 12;

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/horoscope/weekly");
  if (limit.blocked) return limit.blocked;
  const { searchParams } = new URL(request.url);
  const weekParam = searchParams.get("week");
  const today = utcToday();
  const date = weekParam ?? today;

  if (!isValidDateStr(date)) {
    return NextResponse.json(
      { error: "INVALID_DATE", message: "Expected YYYY-MM-DD." },
      { status: 400 }
    );
  }
  const weekStart = mondayOf(date);
  const deltaWeeks = Math.floor((dateOrdinal(today) - dateOrdinal(weekStart)) / 7);
  if (dateOrdinal(weekStart) > dateOrdinal(today)) {
    return NextResponse.json(
      { error: "FUTURE_WEEK", message: "Future weeks are not available." },
      { status: 400 }
    );
  }
  // Keep in sync with the page selector: current week + 11 past weeks = 12 weeks.
  if (deltaWeeks >= MAX_LOOKBACK_WEEKS) {
    return NextResponse.json(
      { error: "WEEK_OUT_OF_RANGE", message: "Only the last 12 weeks are available." },
      { status: 400 }
    );
  }

  const sky = computeWeeklySky(weekStart);
  const sign = searchParams.get("sign");
  if (sign && searchParams.get("ai") === "1") {
    if (!(ZODIAC_ORDER as string[]).includes(sign)) {
      return NextResponse.json({ error: "INVALID_SIGN" }, { status: 400, headers: limit.headers });
    }
    const locale = searchParams.get("locale") === "zh" ? "zh" : "en";
    const typedSign = sign as (typeof ZODIAC_ORDER)[number];
    const forecast = computeWeeklySignForecast(sky, typedSign);
    const { generateWeeklyHoroscopeAi } = await import("@/features/horoscope/ai-prose");
    const ai = await generateWeeklyHoroscopeAi(typedSign, locale, forecast, sky);
    return NextResponse.json(
      { sign: typedSign, period: "weekly", ai },
      { headers: { ...limit.headers, "Cache-Control": "no-store" } }
    );
  }
  const forecasts = ZODIAC_ORDER.map((s) => computeWeeklySignForecast(sky, s));
  return NextResponse.json({ sky, forecasts }, { headers: limit.headers });
}
