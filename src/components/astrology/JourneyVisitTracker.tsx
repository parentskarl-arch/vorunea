"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { deviceLocalDay, markJourneyVisit, type JourneyFeature } from "@/lib/journey-store";

/**
 * Records that this device opened a feature on a new day and, when it had been
 * here before on an earlier day, fires one anonymous `return_visit` event.
 * For the Daily Draw the detail separates a next-day return (`daily_draw_d1`)
 * from a later one (`daily_draw_dn`) so 次日回访率 can be computed exactly.
 */
export function JourneyVisitTracker({ feature }: { feature: JourneyFeature }) {
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const today = deviceLocalDay();
      const { previous, daysAgo } = markJourneyVisit(feature, today);
      if (!previous) return;
      const detail =
        feature === "daily_draw"
          ? daysAgo === 1
            ? "daily_draw_d1"
            : "daily_draw_dn"
          : feature;
      trackEvent("return_visit", null, null, detail);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [feature]);
  return null;
}
