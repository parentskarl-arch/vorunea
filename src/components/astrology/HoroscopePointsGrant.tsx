"use client";

import { useEffect } from "react";
import { applyHoroscopeVisit, deviceLocalDate } from "@/features/daily-draw/ledger";
import { readPointsLedger, writePointsLedger } from "@/lib/points-store";

/** Awards the once-per-local-day Starlight bonus for opening the horoscope. */
export function HoroscopePointsGrant() {
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const today = deviceLocalDate();
      const result = applyHoroscopeVisit(readPointsLedger(today), today, new Date().toISOString());
      if (result.ok) writePointsLedger(result.ledger);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
