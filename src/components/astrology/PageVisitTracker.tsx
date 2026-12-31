"use client";

import { useEffect } from "react";
import { captureUtmFromUrl, trackEvent, type EventName } from "@/lib/analytics";

/**
 * Anonymous visit counter for horoscope, content and tool-entry pages.
 * `detail` is an optional enum-like label (e.g. "first_draw") kept on the
 * same whitelist as campaign labels.
 */
export function PageVisitTracker({ event, detail }: { event: EventName; detail?: string }) {
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      // Capture (UTM or referrer) first, then let trackEvent read the session so
      // utm_medium=shorts and referrer-derived sources stay consistent everywhere.
      captureUtmFromUrl();
      trackEvent(event, null, undefined, detail);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [event, detail]);
  return null;
}
