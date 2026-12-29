"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Aligns the daily horoscope's "today" with the visitor's device-local date.
 *
 * The page is server-rendered with a UTC baseline; visitors east of UTC
 * (e.g. Asia/Shanghai) spend the first hours of their local day seeing
 * yesterday. When the visitor has not explicitly chosen a date (no `?date`
 * in the URL), this component replaces the URL with the device-local date
 * once after hydration. An explicit ?date is always respected.
 */
export function LocalDateSync({ renderedDate }: { renderedDate: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("date")) return;
    const now = new Date();
    const local = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    if (local !== renderedDate) {
      router.replace(`${pathname}?date=${local}`, { scroll: false });
    }
  }, [renderedDate, pathname, router, searchParams]);

  return null;
}
