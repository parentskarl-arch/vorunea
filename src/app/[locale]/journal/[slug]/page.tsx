import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { JournalBody } from "@/components/astrology/JournalBody";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { TrackedToolLink } from "@/components/astrology/TrackedToolLink";
import { NextStepCard } from "@/components/astrology/NextStepCard";
import { journalEntryExists, getAllSlugs, getEntryBySlug, getRelatedEntries } from "@/features/journal/content";
import { JOURNAL_COPY } from "@/features/journal/copy";
import type { Locale } from "@/types";
import { pageMetadata, ogImagePath } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { articleStructuredData, serializeJsonLd } from "@/lib/structured-data";

/**
 * All known slugs prerender at build: scheduled articles prerender as 404 and
 * turn themselves on exactly on their publish day — the short-cached journal
 * data layer (cacheLife "minutes") re-runs past the date, revalidating the
 * route, without waiting for a redeploy.
 */
export function generateStaticParams() {
  return getAllSlugs().flatMap((slug) => [
    { locale: "zh", slug },
    { locale: "en", slug },
  ]);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  // Hard 404 for unknown slugs before anything suspends (keeps the status).
  if (!journalEntryExists(slug, lang)) notFound();
  const entry = await getEntryBySlug(slug, lang);
  if (!entry) return {};
  return pageMetadata({
    locale,
    path: `/journal/${slug}`,
    title: `${entry.title} · Vorunea`,
    description: entry.excerpt,
    image: ogImagePath(`journal-${slug}`, lang),
  });
}

export default async function JournalEntryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  // Hard 404 for unknown slugs before anything suspends (keeps the status).
  if (!journalEntryExists(slug, lang)) notFound();
  const entry = await getEntryBySlug(slug, lang);
  if (!entry) notFound();
  const c = JOURNAL_COPY[lang].entry;
  const related = await getRelatedEntries(entry);

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <BreadcrumbJsonLd path={`/journal/${slug}`} leaf={entry.title} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            articleStructuredData({
              locale: lang,
              slug: entry.slug,
              title: entry.title,
              description: entry.excerpt,
              datePublished: entry.date,
              section: entry.cluster,
            })
          ),
        }}
      />
      <PageVisitTracker event="article_view" />
      <Link href="/journal" className="-my-3 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline">
        ← {c.back}
      </Link>

      <article className="mt-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[var(--accent-soft)]">
            {entry.kind === "cosmic-calendar" ? c.calendarBadge : c.articleBadge}
          </span>
          {entry.cluster && <span className="rounded-full bg-[var(--surface-raised)] px-3 py-1 text-[var(--muted)]">{entry.cluster}</span>}
          <span className="text-[var(--muted)]">{c.dateLabel} {entry.date}</span>
        </div>

        <h1 className="mt-5 text-2xl font-semibold leading-9 sm:text-3xl sm:leading-10">{entry.title}</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{entry.excerpt}</p>

        {entry.seo && (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--muted)]">
            <span>{c.seoLabel}：</span>
            {entry.seo.split(/\s+/).filter(Boolean).map((kw) => (
              <span key={kw} className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[var(--accent-soft)]">{kw}</span>
            ))}
          </div>
        )}

        <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
          <JournalBody body={entry.body} />
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <h2 className="text-sm font-semibold text-[var(--accent)]">{c.relatedTitle}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/journal/${r.slug}`} className="text-[var(--accent-soft)] hover:text-[var(--accent)] hover:underline">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
        <p className="text-xs tracking-[0.2em] text-[var(--accent)]">{entry.product || c.featureTitle}</p>
        <h2 className="mt-2 text-base font-semibold">{c.featureTitle}</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{c.featureBody}</p>
        <TrackedToolLink href="/birth-chart" className="-my-2 mt-4 inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-[#0a0e1e]">
          {c.featureButton}
        </TrackedToolLink>
      </section>

      <NextStepCard locale={lang} current="article" className="mt-6" />

      <p className="mt-8 text-xs leading-6 text-[var(--muted)]">{c.disclaimer}</p>
    </main>
  );
}
