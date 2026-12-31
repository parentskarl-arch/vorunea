import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { CompatibilityForm } from "@/components/astrology/CompatibilityForm";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { JourneyVisitTracker } from "@/components/astrology/JourneyVisitTracker";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("CompatibilityPage");
  return pageMetadata({ locale, path: "/compatibility", title: t("title"), description: t("subtitle") });
}

export default async function CompatibilityPage() {
  const t = await getTranslations("CompatibilityPage");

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
    </main>
    </>
  );
}
