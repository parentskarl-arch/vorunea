"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Aligns the daily horoscope's "today" with the visitor's device-local date.
 *
 * The page is server-rendered with a UTC baseline; visitors east of UTC
 * (e.g. Asia/Shanghai) spend the first hours of their local day seeing
 * yesterday. When the visitor has not explicitly chosen a date (no `?date`,
 * or a `?date` that we wrote ourselves and marked `local=1`), this component
 * replaces the URL with the device-local date and keeps following it on later
 * days. An explicitly chosen date (no `local=1`) is always respected.
 */
export function LocalDateSync({ renderedDate }: { renderedDate: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const dateParam = searchParams.get("date");
    const followsDevice = !dateParam || searchParams.get("local") === "1";
    if (!followsDevice) return;
    const now = new Date();
    const local = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    if (local !== renderedDate) {
      // Read the live URL (not the router snapshot) so a sign chosen via
      // history.replaceState is not dropped by the date correction.
      const params = new URLSearchParams(window.location.search);
      params.set("date", local);
      params.set("local", "1");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
  }, [renderedDate, pathname, router, searchParams]);

  return null;
}
