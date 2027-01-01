import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ZodiacStrip } from "@/components/astrology/ZodiacStrip";
import { JourneyResume } from "@/components/astrology/JourneyResume";
import { CareerLensLink } from "@/components/astrology/CareerLensLink";
import { CompatibilityLensLink } from "@/components/astrology/CompatibilityLensLink";
import { pageMetadata } from "@/lib/seo";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";
import { homeStructuredData, serializeJsonLd } from "@/lib/structured-data";
import type { Locale } from "@/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("HomePage");
  return pageMetadata({
    locale,
    path: "",
    title: `${BRAND_NAME} — ${BRAND_TAGLINE}`,
    description: t("description"),
  });
}

const FEATURES = [
  { key: "daily", glyph: "✦", href: "/horoscope" },
  { key: "chart", glyph: "☉", href: "/birth-chart" },
  { key: "love", glyph: "♡", href: "/compatibility" },
  { key: "ai", glyph: "✧", href: "/ai-astrologer" },
] as const;

export default async function HomePage() {
  const t = await getTranslations("HomePage");
  const locale = await getLocale();
  const lang: Locale = locale === "zh" ? "zh" : "en";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeStructuredData(lang)) }}
      />
    <main>
      <section className="relative mx-auto flex max-w-6xl flex-col items-center gap-12 px-5 pb-20 pt-16 md:flex-row md:gap-16 md:pt-24">
        <div className="flex-1 text-center md:text-left">
          <p className="text-xs tracking-[0.35em] text-[var(--accent)]">
            {t("eyebrow")}
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-tight sm:text-5xl md:text-6xl">
            {t("headline")}
            <span className="block text-[var(--accent-soft)]">
              {t("headlineAccent")}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[var(--muted)] md:mx-0 md:text-base">
            {t("description")}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <Link
              href="/birth-chart"
              className="rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
            >
              {t("primaryCta")}
            </Link>
            <Link
              href="/horoscope"
              className="rounded-full border border-[var(--border-subtle)] px-7 py-3.5 text-sm text-[var(--foreground)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {t("secondaryCta")}
            </Link>
          </div>
          <p className="mt-6 text-xs text-[var(--muted)]">{t("betaNote")}</p>
        </div>

        <div className="flex shrink-0 items-center justify-center">
          <div className="celestial-aura">
            <span className="celestial-ring" aria-hidden="true" />
          </div>
        </div>
      </section>

      <JourneyResume locale={lang} />

      <section className="mx-auto max-w-6xl px-5">
        <Link
          href="/daily-draw"
          className="card-hover flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{t("drawBannerEyebrow")}</p>
            <h2 className="mt-2 text-xl font-semibold">{t("drawBannerTitle")}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">{t("drawBannerBody")}</p>
          </div>
          <span className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] px-6 text-xs font-semibold text-[#0b0f1e]">
            {t("drawBannerCta")}
          </span>
        </Link>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-14">
        <div className="grid gap-4 sm:grid-cols-2">
          <CareerLensLink locale={lang} campaign="career_home" />
          <CompatibilityLensLink locale={lang} campaign="compatibility_home" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">{t("featuresTitle")}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{t("featuresSubtitle")}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <Link
              key={feature.key}
              href={feature.href}
              className="card-hover rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl text-[var(--accent)]">{feature.glyph}</span>
                <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] tracking-wider text-[var(--muted)]">
                  {t(`features.${feature.key}.badge`)}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold">
                {t(`features.${feature.key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {t(`features.${feature.key}.description`)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">{t("zodiacTitle")}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{t("zodiacSubtitle")}</p>
        </div>
        <ZodiacStrip />
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-xs leading-6 text-[var(--muted)]">
          {t("disclaimer")}
        </p>
      </section>
    </main>
    </>
  );
}
