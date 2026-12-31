import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { Link } from "@/i18n/navigation";
import { StartSourceTracker } from "@/components/astrology/StartSourceTracker";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("StartPage");
  return pageMetadata({ locale, path: "/start", title: t("title"), description: t("subtitle") });
}

const STEPS = [1, 2, 3] as const;

export default async function StartPage() {
  const t = await getTranslations("StartPage");

  return (
    <>
      <BreadcrumbJsonLd path="/start" />
      <main className="mx-auto max-w-4xl px-5 py-16">
      <div className="text-center">
        <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{t("eyebrow")}</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">{t("title")}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base">
          {t("subtitle")}
        </p>
        <div className="mt-6">
          <StartSourceTracker />
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/birth-chart"
            className="rounded-full bg-[var(--accent)] px-7 py-3 text-sm font-medium text-[#0B1023] transition-opacity hover:opacity-90"
          >
            {t("ctaPrimary")}
          </Link>
          <Link
            href="/horoscope"
            className="rounded-full border border-[var(--border-subtle)] px-7 py-3 text-sm text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
          >
            {t("ctaSecondary")}
          </Link>
        </div>
      </div>

      <div className="mt-14">
        <h2 className="text-center text-sm font-semibold tracking-wider text-[var(--accent)]">
          {t("stepsTitle")}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent)]/40 text-sm text-[var(--accent)]">
                {String(step).padStart(2, "0")}
              </span>
              <h3 className="mt-5 text-base font-semibold">{t(`step${step}Title`)}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{t(`step${step}Body`)}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-xs leading-6 text-[var(--muted)]">{t("note")}</p>
      </div>
    </main>
    </>
  );
}
