import { getLocale } from "next-intl/server";
import { BREADCRUMB_LABELS, BREADCRUMB_SIGNS } from "@/lib/seo-copy";
import { breadcrumbStructuredData, serializeJsonLd } from "@/lib/structured-data";

/**
 * Server-rendered BreadcrumbList JSON-LD for a locale path like "/birth-chart"
 * or "/zodiac/aries". `leaf` overrides the label of the last segment (e.g. an
 * article title). Reads the request locale directly so pages need no plumbing.
 */
export async function BreadcrumbJsonLd({
  path,
  leaf,
}: {
  path: string;
  leaf?: string;
}) {
  const locale = await getLocale();
  const lang = locale === "zh" ? "zh" : "en";
  const segments = path.split("/").filter(Boolean);
  const items = [{ name: lang === "zh" ? "首页" : "Home", path: "" }];
  let acc = "";
  segments.forEach((segment, index) => {
    acc += `/${segment}`;
    const label =
      BREADCRUMB_LABELS[segment]?.[lang] ??
      BREADCRUMB_SIGNS[segment]?.[lang] ??
      segment;
    items.push({
      name: index === segments.length - 1 && leaf ? leaf : label,
      path: acc,
    });
  });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbStructuredData(lang, items)) }}
    />
  );
}
