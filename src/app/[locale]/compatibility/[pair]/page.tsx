import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { ZODIAC_ELEMENTS, ZODIAC_MODALITIES, ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import {
  PAIR_IDS,
  getPairCopy,
  getPairsForSign,
  isPairId,
  pairFacts,
  pairSigns,
} from "@/features/compatibility/pairs";
import { PAIR_UI } from "@/features/compatibility/pair-ui";
import { routing } from "@/i18n/routing";
import type { Locale, ZodiacSignId } from "@/types";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PAIR_IDS.map((pair) => ({ locale, pair }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; pair: string }>;
}) {
  const { locale, pair } = await params;
  if (!isPairId(pair)) notFound();
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const copy = getPairCopy(pair, lang);
  if (!copy) return {};
  return pageMetadata({
    locale,
    path: `/compatibility/${pair}`,
    title: copy.title,
    description: copy.description,
  });
}

export default async function SignPairPage({
  params,
}: {
  params: Promise<{ locale: string; pair: string }>;
}) {
  const { locale, pair } = await params;
  if (!isPairId(pair)) notFound();

  const signs = pairSigns(pair);
  if (!signs) notFound();
  const [a, b] = signs;

  const lang: Locale = locale === "zh" ? "zh" : "en";
  const copy = getPairCopy(pair, lang);
  if (!copy) notFound();

  const ui = PAIR_UI[lang];
  const names = await getTranslations("Zodiac.names");
  const zp = await getTranslations("ZodiacPage");
  const aName = names(a);
  const bName = names(b);
  const aProfile = ZODIAC_PROFILES[a];
  const bProfile = ZODIAC_PROFILES[b];
  const facts = pairFacts(a, b, lang);
  const leaf = lang === "zh" ? `${aName}与${bName}` : `${aName} & ${bName}`;
  const related = Array.from(new Set([...getPairsForSign(a), ...getPairsForSign(b)]))
    .sort((x, y) => {
      const [x1, x2] = x.split("-");
      const [y1, y2] = y.split("-");
      return ZODIAC_ORDER.indexOf(x1 as ZodiacSignId) - ZODIAC_ORDER.indexOf(y1 as ZodiacSignId) ||
        ZODIAC_ORDER.indexOf(x2 as ZodiacSignId) - ZODIAC_ORDER.indexOf(y2 as ZodiacSignId);
    });

  return (
    <>
      <BreadcrumbJsonLd path={`/compatibility/${pair}`} leaf={leaf} />
      <main className="mx-auto max-w-4xl px-5 pb-14 pt-8">
        <header className="text-center">
          <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{ui.eyebrow}</p>
          <div className="mt-4 flex items-center justify-center gap-3 text-4xl text-[var(--accent)] sm:gap-6 sm:text-5xl">
            <span aria-hidden="true">{aProfile.glyph}</span>
            <span className="text-lg text-[var(--muted)]" aria-hidden="true">×</span>
            <span aria-hidden="true">{bProfile.glyph}</span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">
            {lang === "zh" ? `${aName}与${bName}配对` : `${aName} & ${bName} Compatibility`}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
            {copy.description}
          </p>
          <p className="mx-auto mt-2 max-w-2xl text-xs leading-6 text-[var(--muted)]">
            {ui.lead}
          </p>
        </header>

        <section className="mt-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
          <h2 className="text-base font-semibold text-[var(--accent)]">{ui.factsTitle}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
              <p className="text-[11px] text-[var(--muted)]">{aProfile.dateRange[lang]} · {aProfile.glyph}</p>
              <p className="mt-1 text-base font-medium">{aName}</p>
              <p className="mt-2 text-xs text-[var(--muted)]">
                {zp(`elementNames.${ZODIAC_ELEMENTS[a]}`)} · {zp(`modalityNames.${ZODIAC_MODALITIES[a]}`)} · {zp("rulerLabel")}: {zp(`planetNames.${aProfile.ruler}`)}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
              <p className="text-[11px] text-[var(--muted)]">{bProfile.dateRange[lang]} · {bProfile.glyph}</p>
              <p className="mt-1 text-base font-medium">{bName}</p>
              <p className="mt-2 text-xs text-[var(--muted)]">
                {zp(`elementNames.${ZODIAC_ELEMENTS[b]}`)} · {zp(`modalityNames.${ZODIAC_MODALITIES[b]}`)} · {zp("rulerLabel")}: {zp(`planetNames.${bProfile.ruler}`)}
              </p>
            </div>
          </div>
          <dl className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs leading-6">
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-[var(--accent)]">{ui.elementLabel}:</dt>
              <dd className="text-[var(--muted)]">{facts.relationLabel}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-[var(--accent)]">{ui.modalityLabel}:</dt>
              <dd className="text-[var(--muted)]">{facts.modalityLabel}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-[var(--accent)]">{ui.rulerLabel}:</dt>
              <dd className="text-[var(--muted)]">{facts.rulerLine}</dd>
            </div>
          </dl>
        </section>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--accent)]">{ui.clickTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{copy.click}</p>
          </section>
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--accent)]">{ui.frictionTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{copy.friction}</p>
          </section>
        </div>

        <section className="mt-4 rounded-2xl border border-[var(--accent)]/35 bg-[var(--surface-raised)] p-6">
          <h2 className="text-base font-semibold text-[var(--accent)]">{ui.practiceTitle}</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--foreground)]">{copy.practice}</p>
        </section>

        <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <div className="max-w-xl">
            <h2 className="text-base font-semibold text-[var(--accent)]">{ui.ctaTitle}</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{ui.ctaBody}</p>
          </div>
          <Link
            href="/compatibility"
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {ui.ctaButton}
          </Link>
        </section>

        <div className="mt-6 flex flex-wrap gap-3 text-xs">
          <Link href={`/zodiac/${a}`} className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 text-[var(--accent)] hover:border-[var(--accent)]">
            {aProfile.glyph} {aName} · {ui.profileLink}
          </Link>
          <Link href={`/zodiac/${b}`} className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 text-[var(--accent)] hover:border-[var(--accent)]">
            {bProfile.glyph} {bName} · {ui.profileLink}
          </Link>
          <Link href={`/horoscope/${a}`} className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 text-[var(--accent)] hover:border-[var(--accent)]">
            {aName} · {ui.dailyLink}
          </Link>
          <Link href={`/horoscope/${b}`} className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 text-[var(--accent)] hover:border-[var(--accent)]">
            {bName} · {ui.dailyLink}
          </Link>
        </div>

        <section className="mt-12" aria-labelledby="related-pairs-heading">
          <h2 id="related-pairs-heading" className="text-base font-semibold text-[var(--accent)]">
            {ui.moreTitle}
          </h2>
          <p className="mt-2 text-xs text-[var(--muted)]">{ui.moreBody}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {related.map((id) => {
              const [x, y] = id.split("-");
              return (
                <Link
                  key={id}
                  href={`/compatibility/${id}`}
                  className="card-hover flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-xs"
                >
                  <span className="text-xl text-[var(--accent)]">{ZODIAC_PROFILES[x as ZodiacSignId].glyph}</span>
                  <span className="text-xl text-[var(--accent)]">{ZODIAC_PROFILES[y as ZodiacSignId].glyph}</span>
                  <span className="text-[var(--foreground)]">
                    {lang === "zh" ? `${names(x as ZodiacSignId)}与${names(y as ZodiacSignId)}` : `${names(x as ZodiacSignId)} & ${names(y as ZodiacSignId)}`}
                  </span>
                </Link>
              );
            })}
          </div>
          <Link
            href="/compatibility/pairs"
            className="mt-5 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline"
          >
            → {ui.allPairs}
          </Link>
        </section>

        <p className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-xs leading-6 text-[var(--muted)]">
          {ui.disclaimer}
        </p>
      </main>
    </>
  );
}
