"use client";

import { useEffect } from "react";
import { captureUtmFromUrl, trackEvent, type EventName } from "@/lib/analytics";

/** Anonymous visit counter for horoscope, content and tool-entry pages. */
export function PageVisitTracker({ event }: { event: EventName }) {
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const session = captureUtmFromUrl();
      const utm = new URLSearchParams(window.location.search).get("utm_source");
      trackEvent(event, utm, session?.campaign);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [event]);
  return null;
}
