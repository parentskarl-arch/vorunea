import { Link } from "@/i18n/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { getCalendarEntries, parseCalendarSkyDates } from "@/features/journal/content";
import { JOURNAL_COPY } from "@/features/journal/copy";
import { YEAR_SKY_COPY, yearSky, type YearSkyItem } from "@/features/journal/year-sky";
import { TrackedToolLink } from "@/components/astrology/TrackedToolLink";
import type { Locale } from "@/types";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const c = JOURNAL_COPY[lang].calendar;
  return pageMetadata({ locale, path: "/cosmic-calendar", title: `${c.title} · Vorunea`, description: c.subtitle });
}

export default async function CosmicCalendarPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const c = JOURNAL_COPY[lang].calendar;
  const issues = await getCalendarEntries(lang);
  const current = issues[0];
  const sky = current ? parseCalendarSkyDates(current) : [];
  const Y = YEAR_SKY_COPY[lang];
  const yearNum = Number((current?.date ?? "2027-01-01").slice(0, 4)) || 2027;
  const yearItems = yearSky(yearNum);
  const labelOf = (item: YearSkyItem) =>
    item.kind === "fullMoon"
      ? Y.fullMoon
      : item.kind === "mercuryRetro"
        ? Y.mercuryRetro
        : item.kind === "lunarEclipse"
          ? Y.lunarEclipse
          : Y.solarEclipse;

  return (
    <>
      <BreadcrumbJsonLd path="/cosmic-calendar" />
      <main className="mx-auto max-w-4xl px-5 py-12">
      <div className="text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">{c.eyebrow}</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{c.title}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">{c.subtitle}</p>
      </div>

      {!current ? (
        <p className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-sm leading-7 text-[var(--muted)]">
          {c.empty}
        </p>
      ) : (
        <>
          <section className="mt-10 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[var(--accent)]">{c.currentTitle} · {current.title}</h2>
              <Link href={`/journal/${current.slug}`} className="-my-2 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline">
                {c.viewIssue} →
              </Link>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {sky.map((item) => (
                <div
                  key={item.date}
                  className={`rounded-2xl border p-4 ${item.priority === "high" ? "border-[var(--accent)]/45 bg-[var(--surface-raised)]" : "border-[var(--border-subtle)] bg-[var(--surface-raised)]/60"}`}
                >
                  <p className="text-xs font-semibold tracking-wider text-[var(--accent)]">{item.date}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{item.text}</p>
                </div>
              ))}
            </div>
          </section>

          {issues.length > 1 && (
            <section className="mt-8">
              <h2 className="text-sm tracking-[0.2em] text-[var(--accent)]">{c.allIssues}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {issues.slice(1).map((entry) => (
                  <Link key={entry.slug} href={`/journal/${entry.slug}`} className="card-hover rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
                    <p className="text-[11px] text-[var(--muted)]">{entry.date}</p>
                    <p className="mt-2 text-sm font-semibold">{entry.title}</p>
                    <p className="mt-3 text-xs text-[var(--accent)]">{c.viewIssue} →</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
        <h2 className="text-base font-semibold">{c.chartTitle}</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{c.chartBody}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <TrackedToolLink href="/birth-chart" className="-my-2 inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-[#0a0e1e]">
            {c.chartButton}
          </TrackedToolLink>
          <TrackedToolLink href="/horoscope/monthly" className="-my-2 inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 text-xs text-[var(--accent-soft)]">
            {c.monthlyHoroscopeButton}
          </TrackedToolLink>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
        <h2 className="text-base font-semibold">{Y.title}</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{Y.subtitle}</p>
        <div className="mt-4 overflow-hidden rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-raised)] text-[var(--muted)]">
              <tr>
                <th className="px-3 py-2 font-medium">{lang === "zh" ? "日期" : "Date"}</th>
                <th className="px-3 py-2 font-medium">{lang === "zh" ? "天象" : "Event"}</th>
                <th className="px-3 py-2 font-medium">{lang === "zh" ? "星座 / 时间" : "Sign / Time"}</th>
              </tr>
            </thead>
            <tbody>
              {yearItems.map((item, i) => (
                <tr key={`${item.kind}-${item.date}-${i}`} className="border-t border-[var(--border-subtle)]">
                  <td className="whitespace-nowrap px-3 py-2 text-[var(--foreground)]">
                    {item.kind === "mercuryRetro" && item.endDate
                      ? Y.retroRange(item.date, item.endDate)
                      : item.date}
                  </td>
                  <td className="px-3 py-2 text-[var(--accent-soft)]">{labelOf(item)}</td>
                  <td className="px-3 py-2 text-[var(--muted)]">
                    {[item.sign ? Y.inSign(item.sign[lang]) : "", item.time ?? ""].filter(Boolean).join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-[var(--muted)]">{Y.note}</p>
      </section>

      <p className="mt-8 text-xs leading-6 text-[var(--muted)]">{c.disclaimer}</p>
    </main>
    </>
  );
}
