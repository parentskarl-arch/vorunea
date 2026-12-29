import { NextResponse } from "next/server";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { utcToday } from "@/features/horoscope/calculator";
import {
  computeMonthlySignForecast,
  computeMonthlySky,
  isValidMonthStr,
} from "@/features/horoscope/period-reading";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_LOOKBACK_MONTHS = 12;

function monthOrdinal(monthStr: string): number {
  const [y, m] = monthStr.split("-").map(Number);
  return y * 12 + (m - 1);
}

export async function GET(request: Request) {
  const limit = checkRateLimit(request, "/api/horoscope/monthly");
  if (limit.blocked) return limit.blocked;
  const { searchParams } = new URL(request.url);
  const currentMonth = utcToday().slice(0, 7);
  const month = searchParams.get("month") ?? currentMonth;

  if (!isValidMonthStr(month)) {
    return NextResponse.json(
      { error: "INVALID_MONTH", message: "Expected YYYY-MM." },
      { status: 400 }
    );
  }
  const delta = monthOrdinal(currentMonth) - monthOrdinal(month);
  if (delta < 0) {
    return NextResponse.json(
      { error: "FUTURE_MONTH", message: "Future months are not available." },
      { status: 400 }
    );
  }
  // Keep in sync with the page selector: current month + 11 past months = 12 months.
  if (delta >= MAX_LOOKBACK_MONTHS) {
    return NextResponse.json(
      { error: "MONTH_OUT_OF_RANGE", message: "Only the last 12 months are available." },
      { status: 400 }
    );
  }

  const sky = computeMonthlySky(month);
  const forecasts = ZODIAC_ORDER.map((sign) => computeMonthlySignForecast(sky, sign));
  return NextResponse.json({ sky, forecasts }, { headers: limit.headers });
}
