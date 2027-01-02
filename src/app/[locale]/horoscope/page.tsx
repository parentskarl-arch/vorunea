import { connection } from "next/server";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import {
  ASPECT_GLYPHS,
  ZODIAC_ORDER,
  ZODIAC_ELEMENTS,
  ZODIAC_MODALITIES,
  type AspectType,
} from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import {
  computeDailySky,
  computeSignForecast,
  dateOrdinal,
  isValidDateStr,
  utcToday,
} from "@/features/horoscope/calculator";
import { DAILY_UI } from "@/features/horoscope/daily-ui";
import { WeatherContextCard } from "@/components/astrology/WeatherContextCard";
import { HoroscopeTabs } from "@/components/astrology/HoroscopeTabs";
import { PushOptIn } from "@/components/push/PushOptIn";
import { PersonalDailyPanel } from "@/components/astrology/PersonalDailyPanel";
import { HoroscopeDateBar } from "@/components/astrology/HoroscopeDateBar";
import { DailySignPicker } from "@/components/astrology/DailySignPicker";
import { DailySignSection, type DailySignCard } from "@/components/astrology/DailySignSection";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { JourneyVisitTracker } from "@/components/astrology/JourneyVisitTracker";
import { NextStepCard } from "@/components/astrology/NextStepCard";
import { HoroscopePointsGrant } from "@/components/astrology/HoroscopePointsGrant";
import { LocalDateSync } from "@/components/astrology/LocalDateSync";
import { DailyActionPanel } from "@/components/astrology/DailyActionPanel";
import type { Locale, ZodiacSignId } from "@/types";
import { pageMetadata } from "@/lib/seo";

const MAX_LOOKBACK_DAYS = 30;

// Date selection makes this route request-dependent; render it on demand rather than prerendering.
export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("HoroscopePage");
  return pageMetadata({ locale, path: "/horoscope", title: t("title"), description: t("subtitle") });
}

export default async function HoroscopePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ date?: string; sign?: string }>;
}) {
  await connection();
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const { date: requestedDate, sign: requestedSign } = await searchParams;
  const today = utcToday();
  // Visitors east of UTC live their local day up to ~14h ahead of the UTC
  // clock, so the selectable range extends one day past the UTC today.
  const maxDate = new Date((dateOrdinal(today) + 1) * 86400000).toISOString().slice(0, 10);
  const minDate = new Date((dateOrdinal(today) - MAX_LOOKBACK_DAYS) * 86400000)
    .toISOString()
    .slice(0, 10);

  const validRequest =
    typeof requestedDate === "string" &&
    isValidDateStr(requestedDate) &&
    dateOrdinal(requestedDate) <= dateOrdinal(maxDate) &&
    dateOrdinal(requestedDate) >= dateOrdinal(minDate);
  const date = validRequest ? requestedDate! : today;
  const dateInvalid = Boolean(requestedDate) && !validRequest;

  const initialSign: ZodiacSignId | null =
    typeof requestedSign === "string" && (ZODIAC_ORDER as string[]).includes(requestedSign)
      ? (requestedSign as ZodiacSignId)
      : null;

  const sky = computeDailySky(date);
  const t = await getTranslations("HoroscopePage");
  const names = await getTranslations("Zodiac.names");
  const zodiac = await getTranslations("ZodiacPage");
  const planetNames = await getTranslations("ZodiacPage.planetNames");
  const ui = DAILY_UI[lang];

  const moonAspects = sky.aspects.filter((a) => a.a === "Moon" || a.b === "Moon").slice(0, 4);

  const signNames = Object.fromEntries(
    ZODIAC_ORDER.map((sign) => [sign, names(sign)])
  ) as Record<ZodiacSignId, string>;
  const signOptions = ZODIAC_ORDER.map((sign) => ({
    id: sign,
    name: signNames[sign],
    glyph: ZODIAC_PROFILES[sign].glyph,
  }));
  const cards: DailySignCard[] = ZODIAC_ORDER.map((sign) => {
    const forecast = computeSignForecast(sky, sign);
    const profile = ZODIAC_PROFILES[sign];
    return {
      id: sign,
      name: signNames[sign],
      glyph: profile.glyph,
      dateRange: profile.dateRange[lang],
      focus: forecast.focus,
      themeLabel: t(`themeNames.${forecast.theme}`),
      relationName: t(`relationNames.${forecast.moonRelation}`),
      anchor: forecast.reading.anchor[lang],
      event: forecast.reading.event[lang],
      action: forecast.reading.action[lang],
      luckyColor: profile.lucky.color[lang],
      luckyNumber: forecast.luckyNumber,
      elementName: zodiac(`elementNames.${ZODIAC_ELEMENTS[sign]}`),
      modalityName: zodiac(`modalityNames.${ZODIAC_MODALITIES[sign]}`),
    };
  });

  return (
    <>
      <BreadcrumbJsonLd path="/horoscope" />
      <main className="mx-auto max-w-6xl px-5 pb-14 pt-8">
      <Suspense fallback={null}>
        <LocalDateSync renderedDate={date} />
      </Suspense>
      <HoroscopePointsGrant />
      <PageVisitTracker event="horoscope_daily_visit" />
      <JourneyVisitTracker feature="horoscope" />
      {dateOrdinal(date) < dateOrdinal(today) && <PageVisitTracker event="horoscope_history_view" />}
      <div className="mb-6 text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">Vorunea · DAILY HOROSCOPE</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          {t("subtitle")}
        </p>
        <HoroscopeDateBar date={date} minDate={minDate} maxDate={maxDate} invalid={dateInvalid} />
      </div>

      <HoroscopeTabs active="daily" />

      {/* Chart-driven reading for saved profiles; renders the opt-in CTA otherwise. */}
      <div data-personal-daily-slot="1" className="mb-6">
        <PersonalDailyPanel sky={sky} />
      </div>

      <DailySignPicker locale={lang} initialSign={initialSign} signs={signOptions} />

      <PushOptIn locale={lang} />

      <DailyActionPanel
        locale={lang}
        date={date}
        initialSign={initialSign}
        modalities={ZODIAC_MODALITIES}
        signNames={signNames}
      />

      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="text-lg font-semibold text-[var(--accent)]">{t("skyTitle")}</h2>
          <span className="text-xs text-[var(--muted)]">
            {t("skyReference")} · {date} 12:00 UTC
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-3">
            <p className="text-[10px] text-[var(--muted)]">{t("moonSignLabel")}</p>
            <p className="mt-1 text-sm font-medium leading-5">☽ {names(sky.moonSign)}</p>
            <p className="text-[11px] text-[var(--muted)]">
              {zodiac(`elementNames.${ZODIAC_ELEMENTS[sky.moonSign]}`)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-3">
            <p className="text-[10px] text-[var(--muted)]">{t("moonPhaseLabel")}</p>
            <p className="mt-1 text-sm font-medium leading-5">{t(`phaseNames.${sky.moonPhase}`)}</p>
            <p className="text-[11px] text-[var(--muted)]">
              {t("illuminationLabel")} {sky.illumination}%
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-3">
            <p className="text-[10px] text-[var(--muted)]">{t("sunPositionLabel")}</p>
            <p className="mt-1 text-sm font-medium leading-5">☉ {names(sky.sunSign)}</p>
            <p className="text-[11px] text-[var(--muted)]">
              {zodiac(`elementNames.${ZODIAC_ELEMENTS[sky.sunSign]}`)}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-xs tracking-wider text-[var(--muted)]">{t("notableAspectsLabel")}</h3>
          {moonAspects.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{t("noAspects")}</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {moonAspects.map((aspect) => (
                <span
                  key={`${aspect.a}-${aspect.b}-${aspect.type}`}
                  className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--accent-soft)]"
                >
                  {ASPECT_GLYPHS[aspect.type as AspectType]} {planetNames(aspect.a)} –{" "}
                  {planetNames(aspect.b)} · {t(`relationNames.${aspect.type}`)} ({aspect.orb.toFixed(1)}°)
                </span>
              ))}
            </div>
          )}
        </div>

        <details className="group mt-3">
          <summary className="cursor-pointer text-[11px] text-[var(--muted)] transition-colors hover:text-[var(--accent)]">
            {ui.skyNoteToggle}
          </summary>
          <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{t("skyNote")}</p>
        </details>
      </section>

      <DailySignSection locale={lang} initialSign={initialSign} cards={cards} />

      <NextStepCard locale={lang} current="horoscope" className="mt-10" />

      {/* Weather context is deliberately placed after the main horoscope
          content: it is a nice-to-have and must never compete with (or block)
          the primary reading if the upstream provider is slow or unavailable. */}
      <WeatherContextCard isToday={dateOrdinal(date) >= dateOrdinal(today)} />

      <section className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
        <h2 className="text-sm font-semibold text-[var(--accent)]">{t("methodTitle")}</h2>
        <p className="mt-3 text-xs leading-7 text-[var(--muted)]">{t("methodText")}</p>
        <p className="mt-3 text-xs leading-6 text-[var(--muted)]">{t("disclaimer")}</p>
      </section>
    </main>
    </>
  );
}
