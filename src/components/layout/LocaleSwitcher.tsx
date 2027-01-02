"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/types";

export function LocaleSwitcher() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const nextLocale: Locale = locale === "en" ? "zh" : "en";

  return (
    <button
      type="button"
      onClick={() => {
        const query = typeof window !== "undefined" ? window.location.search : "";
        router.replace({ pathname, query }, { locale: nextLocale });
      }}
      className="-my-1.5 inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
      aria-label={`${t("languageLabel")}: ${nextLocale === "zh" ? "中文" : "EN"}`}
    >
      {nextLocale === "zh" ? "中文" : "EN"}
    </button>
  );
}
