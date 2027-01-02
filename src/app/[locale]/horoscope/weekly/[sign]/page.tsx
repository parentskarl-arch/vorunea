import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { JourneyVisitTracker } from "@/components/astrology/JourneyVisitTracker";
import { HoroscopeTabs } from "@/components/astrology/HoroscopeTabs";
import { AiHoroscopeProse } from "@/components/astrology/AiHoroscopeProse";
import { NextStepCard } from "@/components/astrology/NextStepCard";
import { TrackedToolLink } from "@/components/astrology/TrackedToolLink";
import {
  ASPECT_GLYPHS,
  ZODIAC_ORDER,
  ZODIAC_ELEMENTS,
  ZODIAC_MODALITIES,
  type AspectType,
} from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import { computeWeeklySignForecast, computeWeeklySky } from "@/features/horoscope/period-reading";
import { utcToday } from "@/features/horoscope/calculator";
import type { Locale, ZodiacSignId } from "@/types";
import { pageMetadata, ogImagePath } from "@/lib/seo";
import { SIGN_HOROSCOPE_COPY, fillSignCopy } from "@/features/horoscope/sign-pages-copy";

const FOCUS_STEPS = [1, 2, 3, 4, 5] as const;

export const instant = false;

function isSign(value: string): value is ZodiacSignId {
  return (ZODIAC_ORDER as string[]).includes(value);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; sign: string }>;
}) {
  const { locale, sign } = await params;
  if (!isSign(sign)) return {};
  await connection();
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const today = utcToday();
  const sky = computeWeeklySky(today);
  const forecast = computeWeeklySignForecast(sky, sign);
  const names = await getTranslations("Zodiac.names");
  const copy = SIGN_HOROSCOPE_COPY[lang];
  return pageMetadata({
    locale,
    path: `/horoscope/weekly/${sign}`,
    title: fillSignCopy(copy.weeklyMetaTitle, { sign: names(sign), start: sky.weekStart, end: sky.weekEnd }),
    description: `${forecast.anchor[lang]} ${forecast.event[lang]}`,
    image: ogImagePath(`horoscope-weekly-${sign}`, lang),
  });
}

export default async function WeeklySignHoroscopePage({
  params,
}: {
  params: Promise<{ locale: string; sign: string }>;
}) {
  await connection();
  const { locale, sign } = await params;
  if (!isSign(sign)) notFound();

  const lang: Locale = locale === "zh" ? "zh" : "en";
  const today = utcToday();
  const sky = computeWeeklySky(today);
  const forecast = computeWeeklySignForecast(sky, sign);
  const profile = ZODIAC_PROFILES[sign];

  const copy = SIGN_HOROSCOPE_COPY[lang];
  const tp = await getTranslations("WeeklyPage");
  const tz = await getTranslations("ZodiacPage");
  const names = await getTranslations("Zodiac.names");
  const planetNames = await getTranslations("ZodiacPage.planetNames");

  const name = names(sign);
  const otherSigns = ZODIAC_ORDER.filter((item) => item !== sign);

  return (
    <>
      <BreadcrumbJsonLd path={`/horoscope/weekly/${sign}`} leaf={fillSignCopy(copy.weeklyHeading, { sign: name })} />
      <main className="mx-auto max-w-4xl px-5 pb-14 pt-8">
        <PageVisitTracker event="horoscope_weekly_visit" detail={sign} />
        <JourneyVisitTracker feature="horoscope" />

        <Link
          href="/horoscope/weekly"
          className="-my-3 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline"
        >
          {copy.backWeekly}
        </Link>

        <header className="mt-4 text-center">
          <p className="text-xs tracking-[0.35em] text-[var(--accent)]">{copy.weeklyEyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{fillSignCopy(copy.weeklyHeading, { sign: name })}</h1>
          <p className="mt-2 text-xs text-[var(--muted)]">
            {fillSignCopy(copy.weeklyRangeLine, { start: sky.weekStart, end: sky.weekEnd })}
          </p>
        </header>

        <div className="mt-6">
          <HoroscopeTabs active="weekly" />
        </div>

        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl text-[var(--accent)]">{profile.glyph}</span>
              <div>
                <p className="text-lg font-semibold">{name}</p>
                <p className="text-[11px] text-[var(--muted)]">{profile.dateRange[lang]}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] tracking-wider text-[var(--muted)]">{tp("focusLabel")}</p>
              <p className="mt-1 text-sm text-[var(--accent)]" aria-label={`${forecast.focus}/5`}>
                {FOCUS_STEPS.map((step) => (
                  <span key={step} aria-hidden="true" className={step <= forecast.focus ? "" : "text-[var(--muted)]/70"}>
                    {step <= forecast.focus ? "✦" : "✧"}
                  </span>
                ))}
                <span className="ml-1.5 text-xs text-[var(--muted)]">{forecast.focus}/5</span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--accent-soft)]">
              {tp(`themeNames.${forecast.theme}`)}
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--muted)]">
              {tp("houseLabel")}: {forecast.primaryHouse}
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--muted)]">
              {tz(`elementNames.${ZODIAC_ELEMENTS[sign]}`)} · {tz(`modalityNames.${ZODIAC_MODALITIES[sign]}`)}
            </span>
          </div>

          <p className="mt-5 text-xs leading-6 text-[var(--accent-soft)]">{forecast.anchor[lang]}</p>
          <AiHoroscopeProse
            period="weekly"
            sign={sign}
            locale={lang}
            dateKey={sky.weekStart}
            tipLabel={tp("tipLabel")}
            event={forecast.event[lang]}
            action={forecast.action[lang]}
          />

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--muted)]">
            <span>
              {tz("luckyColorLabel")}: <strong className="font-medium text-[var(--foreground)]">{profile.lucky.color[lang]}</strong>
            </span>
            <Link href={`/zodiac/${sign}`} className="text-[var(--accent)] hover:underline">
              {fillSignCopy(copy.profileLink, { sign: name })}
            </Link>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="text-lg font-semibold text-[var(--accent)]">{tp("skyTitle")}</h2>
            <span className="text-xs text-[var(--muted)]">
              {sky.weekStart} – {sky.weekEnd} · 12:00 UTC
            </span>
          </div>
          <p className="mt-5 text-sm">
            <span className="text-[var(--muted)]">{tp("moonPathLabel")}: </span>
            {sky.moonSigns.map((s) => names(s)).join(" → ")}
          </p>
          <div className="mt-6">
            <h3 className="text-xs tracking-wider text-[var(--muted)]">{tp("aspectsLabel")}</h3>
            {sky.notableAspects.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--muted)]">{tp("noAspects")}</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {sky.notableAspects.map((aspect) => (
                  <span
                    key={`${aspect.date}-${aspect.a}-${aspect.b}-${aspect.type}`}
                    className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--accent-soft)]"
                  >
                    {ASPECT_GLYPHS[aspect.type as AspectType]} {planetNames(aspect.a)} – {planetNames(aspect.b)} ·{" "}
                    {aspect.date} ({aspect.orb.toFixed(1)}°)
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="mt-6 flex flex-wrap gap-3">
          <TrackedToolLink
            href="/birth-chart"
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {copy.ctaChart}
          </TrackedToolLink>
          <Link
            href={`/horoscope/${sign}`}
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-6 text-sm text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
          >
            {fillSignCopy(copy.switchToDaily, { sign: name })}
          </Link>
          <Link
            href={`/horoscope/monthly/${sign}`}
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-6 text-sm text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
          >
            {fillSignCopy(copy.switchToMonthly, { sign: name })}
          </Link>
        </div>

        <section className="mt-12" aria-labelledby="other-signs-heading">
          <h2 id="other-signs-heading" className="text-base font-semibold text-[var(--accent)]">
            {copy.otherSignsWeekly}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {otherSigns.map((item) => (
              <Link
                key={item}
                href={`/horoscope/weekly/${item}`}
                className="card-hover flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3"
              >
                <span className="text-2xl text-[var(--accent)]">{ZODIAC_PROFILES[item].glyph}</span>
                <span>
                  <span className="block text-sm font-medium text-[var(--foreground)]">{names(item)}</span>
                  <span className="block text-[11px] text-[var(--muted)]">{ZODIAC_PROFILES[item].dateRange[lang]}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <NextStepCard locale={lang} current="weekly" className="mt-10" />

        <section className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <h2 className="text-sm font-semibold text-[var(--accent)]">{tp("methodTitle")}</h2>
          <p className="mt-3 text-xs leading-7 text-[var(--muted)]">{tp("methodText")}</p>
          <p className="mt-3 text-xs leading-6 text-[var(--muted)]">{tp("disclaimer")}</p>
        </section>
      </main>
    </>
  );
}
