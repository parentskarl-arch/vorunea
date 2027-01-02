import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { ZODIAC_ELEMENTS, ZODIAC_MODALITIES, ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import {
  PLANETS,
  PLANET_META,
  getPlacement,
  getPlacementsForPlanet,
  getPlacementsForSign,
  isPlacementId,
} from "@/features/planets/placements";
import { PLANET_UI } from "@/features/planets/planet-ui";
import { canonicalPairId } from "@/features/compatibility/pairs";
import { routing } from "@/i18n/routing";
import type { Locale, ZodiacSignId } from "@/types";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PLANETS.flatMap((planet) =>
      ZODIAC_ORDER.map((sign) => ({ locale, placement: `${planet}-${sign}` }))
    )
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; placement: string }>;
}) {
  const { locale, placement } = await params;
  if (!isPlacementId(placement)) notFound();
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const entry = getPlacement(placement, lang);
  if (!entry) return {};
  return pageMetadata({
    locale,
    path: `/planets/${placement}`,
    title: entry.copy.title,
    description: entry.copy.description,
  });
}

export default async function PlanetPlacementPage({
  params,
}: {
  params: Promise<{ locale: string; placement: string }>;
}) {
  const { locale, placement } = await params;
  if (!isPlacementId(placement)) notFound();

  const lang: Locale = locale === "zh" ? "zh" : "en";
  const entry = getPlacement(placement, lang);
  if (!entry) notFound();

  const { planet, sign, copy, profile } = entry;
  const meta = PLANET_META[planet];
  const ui = PLANET_UI[lang];
  const names = await getTranslations("Zodiac.names");
  const zp = await getTranslations("ZodiacPage");
  const signName = names(sign);
  const planetName = zp(`planetNames.${meta.key}`);
  const leaf = lang === "zh" ? `${planetName}落${signName}座` : `${planetName} in ${signName}`;
  const samePlanet = getPlacementsForPlanet(planet).filter((id) => id !== placement);
  const sameSign = getPlacementsForSign(sign).filter((id) => id !== placement);
  const nextSign = ZODIAC_ORDER[(ZODIAC_ORDER.indexOf(sign) + 1) % ZODIAC_ORDER.length];
  const pairId = canonicalPairId(sign, nextSign);

  return (
    <>
      <BreadcrumbJsonLd path={`/planets/${placement}`} leaf={leaf} />
      <main className="mx-auto max-w-4xl px-5 pb-14 pt-8">
        <header className="text-center">
          <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{ui.eyebrow}</p>
          <div className="mt-4 flex items-center justify-center gap-3 text-4xl text-[var(--accent)] sm:gap-6 sm:text-5xl">
            <span aria-hidden="true">{meta.glyph}</span>
            <span className="text-lg text-[var(--muted)]" aria-hidden="true">×</span>
            <span aria-hidden="true">{profile.glyph}</span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{leaf}</h1>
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
              <p className="text-[11px] text-[var(--muted)]">{meta.glyph} {planetName}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--foreground)]">{meta[lang].theme}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
              <p className="text-[11px] text-[var(--muted)]">{profile.dateRange[lang]} · {profile.glyph}</p>
              <p className="mt-1 text-base font-medium">{signName}</p>
              <p className="mt-2 text-xs text-[var(--muted)]">
                {zp(`elementNames.${ZODIAC_ELEMENTS[sign]}`)} · {zp(`modalityNames.${ZODIAC_MODALITIES[sign]}`)} · {zp("rulerLabel")}: {zp(`planetNames.${profile.ruler}`)}
              </p>
            </div>
          </div>
          <dl className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs leading-6">
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-[var(--accent)]">{ui.questionLabel}:</dt>
              <dd className="text-[var(--muted)]">{meta[lang].question}</dd>
            </div>
          </dl>
        </section>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--accent)]">{ui.expressionTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{copy.expression}</p>
          </section>
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--accent)]">{ui.shadowTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{copy.shadow}</p>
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
            href="/birth-chart"
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {ui.ctaButton}
          </Link>
        </section>

        <div className="mt-6 flex flex-wrap gap-3 text-xs">
          <Link href={`/zodiac/${sign}`} className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 text-[var(--accent)] hover:border-[var(--accent)]">
            {profile.glyph} {signName} · {ui.profileLink}
          </Link>
          {pairId && (
            <Link href={`/compatibility/${pairId}`} className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-5 text-[var(--accent)] hover:border-[var(--accent)]">
              {signName} · {ui.pairsLink}
            </Link>
          )}
        </div>

        <section className="mt-12" aria-labelledby="same-planet-heading">
          <h2 id="same-planet-heading" className="text-base font-semibold text-[var(--accent)]">
            {ui.moreSignsTitle}
          </h2>
          <p className="mt-2 text-xs text-[var(--muted)]">{ui.moreSignsBody}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {samePlanet.map((id) => {
              const s = id.split("-")[1] as ZodiacSignId;
              return (
                <Link
                  key={id}
                  href={`/planets/${id}`}
                  className="card-hover flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-xs"
                >
                  <span className="text-xl text-[var(--accent)]">{ZODIAC_PROFILES[s].glyph}</span>
                  <span className="text-[var(--foreground)]">
                    {lang === "zh" ? `${planetName}落${names(s)}座` : `${planetName} in ${names(s)}`}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-10" aria-labelledby="same-sign-heading">
          <h2 id="same-sign-heading" className="text-base font-semibold text-[var(--accent)]">
            {ui.morePlanetsTitle}
          </h2>
          <p className="mt-2 text-xs text-[var(--muted)]">{ui.morePlanetsBody}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {sameSign.map((id) => {
              const p = id.split("-")[0] as keyof typeof PLANET_META;
              const pm = PLANET_META[p];
              return (
                <Link
                  key={id}
                  href={`/planets/${id}`}
                  className="card-hover flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-xs"
                >
                  <span className="text-xl text-[var(--accent)]">{pm.glyph}</span>
                  <span className="text-[var(--foreground)]">
                    {lang === "zh" ? `${zp(`planetNames.${pm.key}`)}落${signName}座` : `${zp(`planetNames.${pm.key}`)} in ${signName}`}
                  </span>
                </Link>
              );
            })}
          </div>
          <Link
            href="/planets"
            className="mt-5 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline"
          >
            → {ui.allPlacements}
          </Link>
        </section>

        <p className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-xs leading-6 text-[var(--muted)]">
          {ui.disclaimer}
        </p>
      </main>
    </>
  );
}
