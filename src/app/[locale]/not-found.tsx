import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function LocaleNotFound() {
  const t = await getTranslations("System");

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <p className="text-3xl text-[var(--accent)]" aria-hidden="true">✧</p>
      <h1 className="mt-5 text-2xl font-semibold sm:text-3xl">{t("notFoundTitle")}</h1>
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{t("notFoundBody")}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
        >
          {t("goHome")}
        </Link>
        <Link
          href="/birth-chart"
          className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-6 text-sm text-[var(--foreground)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          {t("retry")}
        </Link>
      </div>
    </main>
  );
}
