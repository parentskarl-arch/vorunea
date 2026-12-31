import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { Link } from "@/i18n/navigation";
import { ZODIAC_ORDER, ZODIAC_ELEMENTS, ZODIAC_MODALITIES } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import { ZODIAC_QUESTIONS, ZODIAC_QUESTION_UI } from "@/features/zodiac/questions";
import type { Locale } from "@/types";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("ZodiacPage");
  return pageMetadata({ locale, path: "/zodiac", title: t("title"), description: t("subtitle") });
}

export default async function ZodiacPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const t = await getTranslations("ZodiacPage");
  const names = await getTranslations("Zodiac.names");

  return (
    <>
      <BreadcrumbJsonLd path="/zodiac" />
      <main className="mx-auto max-w-6xl px-5 py-14">
      <div className="mb-10 text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">Vorunea · ZODIAC</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ZODIAC_ORDER.map((sign) => {
          const profile = ZODIAC_PROFILES[sign];
          const ui = ZODIAC_QUESTION_UI[lang];
          return (
            <Link
              key={sign}
              href={`/zodiac/${sign}`}
              className="card-hover group rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6"
            >
              <div className="flex items-start justify-between">
                <span className="text-4xl text-[var(--accent)]">{profile.glyph}</span>
                <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] tracking-wider text-[var(--muted)]">
                  {t(`elementNames.${ZODIAC_ELEMENTS[sign]}`)} · {t(`modalityNames.${ZODIAC_MODALITIES[sign]}`)}
                </span>
              </div>
              <h2 className="mt-4 text-lg font-semibold group-hover:text-[var(--accent)] transition-colors">
                {names(sign)}
              </h2>
              <p className="mt-1 text-[11px] text-[var(--muted)]">{profile.dateRange[lang]}</p>
              <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
                <p className="text-[10px] tracking-[0.2em] text-[var(--accent)]">{ui.listEyebrow}</p>
                <p className="mt-2 text-sm font-medium leading-6 text-[var(--foreground)]">
                  {ZODIAC_QUESTIONS[sign][lang].listQuestion}
                </p>
              </div>
              <p className="mt-4 text-[11px] text-[var(--muted)]">
                {profile.keywords[lang].join(" · ")}
              </p>
              <p className="mt-4 text-xs text-[var(--accent)]">{ui.listAction}</p>
            </Link>
          );
        })}
      </div>

      <p className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-xs leading-6 text-[var(--muted)]">
        {t("disclaimer")}
      </p>
    </main>
    </>
  );
}
