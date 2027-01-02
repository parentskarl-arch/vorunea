import { getLocale, getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { FaqSection } from "@/components/seo/FaqSection";
import { ASTROLOGER_FAQS } from "@/features/seo/faq-copy";
import { AstrologerPanel } from "@/components/astrology/AstrologerPanel";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { JourneyVisitTracker } from "@/components/astrology/JourneyVisitTracker";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("AstrologerPage");
  return pageMetadata({ locale, path: "/ai-astrologer", title: t("title"), description: t("subtitle") });
}

export default async function AstrologerPage() {
  const t = await getTranslations("AstrologerPage");
  const locale = await getLocale();
  const lang = locale === "zh" ? "zh" : "en";
  const faq = ASTROLOGER_FAQS[lang];

  return (
    <>
      <BreadcrumbJsonLd path="/ai-astrologer" />
      <main className="mx-auto max-w-6xl px-5 py-14">
      <PageVisitTracker event="astrologer_view" />
      <JourneyVisitTracker feature="astrologer" />
      <div className="mb-10 text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">Vorunea · AI ASTROLOGER</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          {t("subtitle")}
        </p>
      </div>
      <AstrologerPanel />
      <FaqSection title={faq.title} faqs={[...faq.items]} />
    </main>
    </>
  );
}
