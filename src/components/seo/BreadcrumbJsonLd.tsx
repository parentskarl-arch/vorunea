import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BREADCRUMB_LABELS, BREADCRUMB_SIGNS } from "@/lib/seo-copy";
import { breadcrumbStructuredData, serializeJsonLd } from "@/lib/structured-data";

/**
 * Server-rendered visible breadcrumb trail plus matching BreadcrumbList JSON-LD
 * for a locale path like "/birth-chart" or "/compatibility/aries-taurus".
 * `leaf` overrides the label of the last segment (e.g. an article or pair title).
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
    <>
      <nav aria-label="Breadcrumb" className="mb-4 px-5 pt-6">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted)]">
          {items.map((item, index) => (
            <li key={item.path} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === items.length - 1 ? (
                <span aria-current="page" className="text-[var(--accent-soft)]">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.path}
                  className="-my-3 inline-flex min-h-11 items-center hover:text-[var(--accent)] hover:underline"
                >
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbStructuredData(lang, items)) }}
      />
    </>
  );
}
