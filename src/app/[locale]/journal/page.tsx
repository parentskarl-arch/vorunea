import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { Link } from "@/i18n/navigation";
import { getCalendarEntries, getJournalEntries } from "@/features/journal/content";
import { JOURNAL_COPY } from "@/features/journal/copy";
import type { Locale } from "@/types";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const c = JOURNAL_COPY[lang].journal;
  return pageMetadata({ locale, path: "/journal", title: `${c.title} · Vorunea`, description: c.subtitle });
}

export default async function JournalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const c = JOURNAL_COPY[lang];
  const t = await getTranslations({ locale, namespace: "Nav" });
  const articles = await getJournalEntries(lang);
  const calendars = await getCalendarEntries(lang);

  return (
    <>
      <BreadcrumbJsonLd path="/journal" />
      <main className="mx-auto max-w-5xl px-5 py-12">
      <div className="text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">{c.journal.eyebrow}</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{c.journal.title}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">{c.journal.subtitle}</p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/cosmic-calendar" className="-my-2 inline-flex min-h-11 items-center rounded-full border border-[var(--accent)] px-5 text-xs text-[var(--accent)] hover:bg-[var(--surface-raised)] transition-colors">
          {c.journal.calendarCta}
        </Link>
        <Link href="/birth-chart" className="-my-2 inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 text-xs text-[var(--accent-soft)] hover:bg-[var(--surface-raised)] transition-colors">
          {c.journal.chartCtaButton}
        </Link>
      </div>

      {calendars.length > 0 && (
        <section className="mt-12">
          <h2 className="text-sm tracking-[0.2em] text-[var(--accent)]">{c.journal.calendarsTitle}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {calendars.map((entry) => (
              <Link key={entry.slug} href={`/journal/${entry.slug}`} className="card-hover block rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
                <p className="text-[11px] text-[var(--muted)]">{entry.date}</p>
                <h3 className="mt-2 text-lg font-semibold text-[var(--foreground)]">{entry.title}</h3>
                <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--muted)]">{entry.excerpt}</p>
                <p className="mt-4 text-xs text-[var(--accent)]">{c.journal.readMore} →</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-sm tracking-[0.2em] text-[var(--accent)]">{c.journal.articlesTitle}</h2>
        {articles.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-sm leading-7 text-[var(--muted)]">
            {c.journal.empty}
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {articles.map((entry) => (
              <Link key={entry.slug} href={`/journal/${entry.slug}`} className="card-hover flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
                  <span>{entry.date}</span>
                  <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[var(--accent-soft)]">{entry.cluster}</span>
                </div>
                <h3 className="mt-3 text-base font-semibold leading-7 text-[var(--foreground)]">{entry.title}</h3>
                <p className="mt-2 line-clamp-3 text-xs leading-6 text-[var(--muted)]">{entry.excerpt}</p>
                <p className="mt-auto pt-4 text-xs text-[var(--accent)]">{c.journal.readMore} →</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
        <p className="text-xs tracking-[0.2em] text-[var(--accent)]">{t("birthChart")}</p>
        <h2 className="mt-2 text-lg font-semibold">{c.journal.chartCtaTitle}</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{c.journal.chartCtaBody}</p>
        <Link href="/birth-chart" className="-my-2 mt-4 inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-[#0a0e1e]">
          {c.journal.chartCtaButton}
        </Link>
      </section>

      <p className="mt-10 text-xs leading-6 text-[var(--muted)]">{c.journal.disclaimer}</p>
    </main>
    </>
  );
}
