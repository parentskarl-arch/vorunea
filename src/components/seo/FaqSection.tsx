import { getLocale } from "next-intl/server";
import { faqStructuredData, serializeJsonLd } from "@/lib/structured-data";
import type { FaqItem } from "@/features/seo/faq-copy";

/**
 * Server-rendered visible FAQ section plus matching FAQPage JSON-LD.
 * Per Google's guidelines the JSON-LD text must equal the visible text,
 * so both are generated from the same source items.
 */
export async function FaqSection({
  title,
  faqs,
}: {
  title: string;
  faqs: FaqItem[];
}) {
  const locale = await getLocale();
  const lang = locale === "zh" ? "zh" : "en";
  const path = lang === "zh" ? "/zh" : "/en";

  return (
    <section className="mx-auto mt-14 max-w-3xl" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-xl font-semibold">
        {title}
      </h2>
      <div className="mt-4 divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]">
        {faqs.map((item) => (
          <details key={item.q} className="group px-5 py-4">
            <summary className="min-h-11 cursor-pointer list-none text-sm font-medium text-[var(--foreground)] marker:hidden [&::-webkit-details-marker]:hidden">
              {item.q}
            </summary>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{item.a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(faqStructuredData(lang, path, faqs)),
        }}
      />
    </section>
  );
}
