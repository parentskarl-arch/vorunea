"use client";

import { useEffect } from "react";
import { trackEvent, type EventName } from "@/lib/analytics";

/** Anonymous visit counter for daily / weekly / monthly horoscope pages. */
export function HoroscopeVisitTracker({ event }: { event: EventName }) {
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const utm = new URLSearchParams(window.location.search).get("utm_source");
      trackEvent(event, utm);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [event]);
  return null;
}
