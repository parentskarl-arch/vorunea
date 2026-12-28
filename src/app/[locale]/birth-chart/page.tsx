import { getTranslations } from "next-intl/server";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default async function BirthChartPage() {
  const t = await getTranslations("Nav");
  return <PlaceholderPage title={t("birthChart")} />;
}
