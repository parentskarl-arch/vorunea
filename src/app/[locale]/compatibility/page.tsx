import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { FaqSection } from "@/components/seo/FaqSection";
import { COMPATIBILITY_FAQS } from "@/features/seo/faq-copy";
import { CompatibilityForm } from "@/components/astrology/CompatibilityForm";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { JourneyVisitTracker } from "@/components/astrology/JourneyVisitTracker";
import { PAIR_IDS, getPairCopy } from "@/features/compatibility/pairs";
import type { Locale } from "@/types";
import { pageMetadata } from "@/lib/seo";

const PAIR_ENTRY_UI = {
  en: {
    eyebrow: "EXPLORE BY SUN SIGN",
    title: "Browse sign-by-sign pairings",
    body: "Curious about two signs before entering birth data? Read all 66 Sun-sign combinations, from what clicks to one thing to try together.",
    all: "See all 66 pairings",
  },
  zh: {
    eyebrow: "按太阳星座浏览",
    title: "先看 66 组星座配对",
    body: "还没填出生资料，也可以先翻翻两个星座的相处画像：哪里合拍、哪里容易磨擦，以及一件可以一起试的小事。",
    all: "查看全部 66 组配对",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("CompatibilityPage");
  return pageMetadata({ locale, path: "/compatibility", title: t("title"), description: t("subtitle") });
}

export default async function CompatibilityPage() {
  const t = await getTranslations("CompatibilityPage");
  const names = await getTranslations("Zodiac.names");
  const locale = await getLocale();
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const ui = PAIR_ENTRY_UI[lang];

  return (
    <>
      <BreadcrumbJsonLd path="/compatibility" />
      <main className="mx-auto max-w-6xl px-5 py-14">
      <PageVisitTracker event="compatibility_view" />
      <JourneyVisitTracker feature="compatibility" />
      <div className="mb-10 text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">Vorunea · LOVE COMPATIBILITY</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          {t("subtitle")}
        </p>
      </div>
      <CompatibilityForm />

      <section className="mt-14" aria-labelledby="pair-gallery-heading">
        <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{ui.eyebrow}</p>
        <h2 id="pair-gallery-heading" className="mt-2 text-xl font-semibold">{ui.title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--muted)]">{ui.body}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {PAIR_IDS.slice(0, 12).map((id) => {
            const [a, b] = id.split("-");
            return (
              <Link
                key={id}
                href={`/compatibility/${id}`}
                className="card-hover rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-xs leading-6 text-[var(--muted)]"
              >
                <span className="block text-sm font-medium text-[var(--foreground)]">
                  {lang === "zh" ? `${names(a)}与${names(b)}` : `${names(a)} & ${names(b)}`}
                </span>
                <span className="line-clamp-2">{getPairCopy(id, lang)?.description}</span>
              </Link>
            );
          })}
        </div>
        <Link
          href="/compatibility/pairs"
          className="mt-5 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline"
        >
        → {ui.all}
      </Link>
      </section>
      <FaqSection
        title={COMPATIBILITY_FAQS[lang].title}
        faqs={[...COMPATIBILITY_FAQS[lang].items]}
      />
    </main>
    </>
  );
}
