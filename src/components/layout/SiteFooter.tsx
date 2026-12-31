import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BRAND_NAME } from "@/lib/brand";
import { JOURNAL_COPY } from "@/features/journal/copy";
import type { Locale } from "@/types";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = useTranslations("Footer");
  const c = JOURNAL_COPY[locale];

  return (
    <footer className="border-t border-[var(--border-subtle)] px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 text-xs text-[var(--muted)] md:flex-row md:items-center md:justify-between">
        <div>
          <p className="tracking-[0.3em] text-[var(--accent-soft)]">{BRAND_NAME}</p>
          <p className="mt-1">{t("tagline")}</p>
        </div>
        <div className="space-y-1 md:text-right">
          <p>{t("disclaimer")}</p>
          <p>{t("rights")}</p>
          <p className="flex flex-wrap gap-4 md:justify-end">
            <Link href="/journal" className="-my-3 inline-flex min-h-11 items-center text-[var(--accent-soft)] hover:text-[var(--accent)]">
              {c.footerJournal}
            </Link>
            <Link href="/cosmic-calendar" className="-my-3 inline-flex min-h-11 items-center text-[var(--accent-soft)] hover:text-[var(--accent)]">
              {c.footerCalendar}
            </Link>
            <Link href="/privacy" className="-my-3 inline-flex min-h-11 items-center text-[var(--accent-soft)] hover:text-[var(--accent)]">
              {t("privacy")}
            </Link>
            <Link href="/terms" className="-my-3 inline-flex min-h-11 items-center text-[var(--accent-soft)] hover:text-[var(--accent)]">
              {t("terms")}
            </Link>
            <Link href="/start" className="-my-3 inline-flex min-h-11 items-center text-[var(--accent-soft)] hover:text-[var(--accent)]">
              {t("start")}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
