import { NextResponse } from "next/server";
import {
  ZODIAC_ORDER,
} from "@/features/birth-chart/calculator";
import {
  computeDailySky,
  computeSignForecast,
  dateOrdinal,
  isValidDateStr,
  utcToday,
} from "@/features/horoscope/calculator";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_LOOKBACK_DAYS = 30;

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/horoscope");
  if (limit.blocked) return limit.blocked;
  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get("date");
  const today = utcToday();
  const date = dateParam ?? today;

  if (!isValidDateStr(date)) {
    return NextResponse.json(
      { error: "INVALID_DATE", message: "Expected YYYY-MM-DD." },
      { status: 400 }
    );
  }
  const delta = dateOrdinal(today) - dateOrdinal(date);
  if (delta < 0) {
    return NextResponse.json(
      { error: "FUTURE_DATE", message: "Future dates are not available." },
      { status: 400 }
    );
  }
  if (delta > MAX_LOOKBACK_DAYS) {
    return NextResponse.json(
      { error: "DATE_OUT_OF_RANGE", message: "Only the last 30 days are available." },
      { status: 400 }
    );
  }

  const sky = computeDailySky(date);
  const forecasts = ZODIAC_ORDER.map((sign) => computeSignForecast(sky, sign));

  return NextResponse.json({ sky, forecasts }, { headers: limit.headers });
}
