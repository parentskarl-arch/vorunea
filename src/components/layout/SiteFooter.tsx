import { useTranslations } from "next-intl";

export function SiteFooter() {
  const t = useTranslations("Footer");

  return (
    <footer className="border-t border-[var(--border-subtle)] px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 text-xs text-[var(--muted)] md:flex-row md:items-center md:justify-between">
        <div>
          <p className="tracking-[0.3em] text-[var(--accent-soft)]">ASTRA</p>
          <p className="mt-1">{t("tagline")}</p>
        </div>
        <div className="space-y-1 md:text-right">
          <p>{t("disclaimer")}</p>
          <p>{t("rights")}</p>
        </div>
      </div>
    </footer>
  );
}
