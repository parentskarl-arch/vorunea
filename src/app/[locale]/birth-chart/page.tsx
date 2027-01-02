import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { FaqSection } from "@/components/seo/FaqSection";
import { BIRTH_CHART_FAQS } from "@/features/seo/faq-copy";
import { BirthChartForm } from "@/components/astrology/BirthChartForm";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { JourneyVisitTracker } from "@/components/astrology/JourneyVisitTracker";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("BirthChart");
  return pageMetadata({ locale, path: "/birth-chart", title: t("title"), description: t("subtitle") });
}

export default async function BirthChartPage() {
  const t = await getTranslations("BirthChart");
  const locale = await getLocale();
  const zh = locale === "zh";

  return (
    <>
      <BreadcrumbJsonLd path="/birth-chart" />
      <main className="mx-auto max-w-6xl px-5 py-14">
      <PageVisitTracker event="birth_chart_view" />
      <JourneyVisitTracker feature="birth_chart" />
      <div className="mb-10 text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">Vorunea · BIRTH CHART</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          {t("subtitle")}
        </p>
      </div>
      <BirthChartForm />
      <FaqSection
        title={BIRTH_CHART_FAQS[zh ? "zh" : "en"].title}
        faqs={[...BIRTH_CHART_FAQS[zh ? "zh" : "en"].items]}
      />
      <section className="mx-auto mt-14 max-w-3xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-center">
        <h2 className="text-base font-semibold text-[var(--accent)]">
          {zh ? "先看懂本命盘里的单颗行星落座" : "Read your natal chart one planet at a time"}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-[var(--muted)]">
          {zh
            ? "太阳、月亮、金星、火星落在十二星座各写一篇：日常怎么表现、容易走偏在哪儿，以及一件能试的小事。算盘之前也可以先翻翻。"
            : "48 plain-language guides to the Sun, Moon, Venus and Mars in each sign of your natal chart: how they show up, where they get distorted, and one small thing to try. Worth reading even before you calculate."}
        </p>
        <Link
          href="/planets"
          className="mt-4 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline"
        >
          {zh ? "→ 浏览全部 48 篇行星落座指南" : "→ Browse all 48 planet-in-sign guides"}
        </Link>
      </section>
    </main>
    </>
  );
}
