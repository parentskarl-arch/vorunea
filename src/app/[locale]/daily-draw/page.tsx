import { getTranslations } from "next-intl/server";
import { DailyDrawPanel } from "@/components/astrology/DailyDrawPanel";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("DailyDraw");
  return pageMetadata({
    locale,
    path: "/daily-draw",
    title: t("title"),
    description: t("subtitle"),
  });
}

export default function DailyDrawPage() {
  return (
    <>
      <PageVisitTracker event="daily_card_view" />
      <DailyDrawPanel />
    </>
  );
}
