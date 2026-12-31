"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureUtmFromUrl, trackEvent } from "@/lib/analytics";
import { pageIdFromPath } from "@/features/attribution/pages";

const ENTRY_FLAG = "vorunea.session_entry.v1";

/** Module-level so React strict-mode double effects in dev do not double count. */
let lastSentPath: string | null = null;

/**
 * Layout-level attribution tracker — mounted once for every page.
 *
 * 1. Captures the visit origin (UTM first, external referrer second) into the
 *    tab session so every downstream event inherits the same source/campaign.
 * 2. Sends `session_entry` once per tab session (the landing page), which is
 *    what makes source share computable.
 * 3. Sends `site_view` on every route change with a closed page id.
 *
 * Only enum ids leave the browser — no path, query, referrer URL or free text.
 */
export function SiteAttribution() {
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    if (lastSentPath === pathname) return;
    lastSentPath = pathname;
    captureUtmFromUrl();
    const page = pageIdFromPath(pathname);
    let first = false;
    try {
      if (!window.sessionStorage.getItem(ENTRY_FLAG)) {
        window.sessionStorage.setItem(ENTRY_FLAG, "1");
        first = true;
      }
    } catch {
      first = false;
    }
    if (first) trackEvent("session_entry", null, undefined, page);
    trackEvent("site_view", null, undefined, page);
  }, [pathname]);

  return null;
}
