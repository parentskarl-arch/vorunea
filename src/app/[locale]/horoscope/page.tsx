import { connection } from "next/server";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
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
import { WeatherContextCard } from "@/components/astrology/WeatherContextCard";
import { HoroscopeTabs } from "@/components/astrology/HoroscopeTabs";
import { HoroscopeVisitTracker } from "@/components/astrology/HoroscopeVisitTracker";
import { HoroscopePointsGrant } from "@/components/astrology/HoroscopePointsGrant";
import { LocalDateSync } from "@/components/astrology/LocalDateSync";
import { DailyActionPanel } from "@/components/astrology/DailyActionPanel";
import type { Locale } from "@/types";
import { pageMetadata } from "@/lib/seo";

const MAX_LOOKBACK_DAYS = 30;
const FOCUS_STEPS = [1, 2, 3, 4, 5] as const;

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
  searchParams: Promise<{ date?: string }>;
}) {
  await connection();
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const { date: requestedDate } = await searchParams;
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

  const sky = computeDailySky(date);
  const t = await getTranslations("HoroscopePage");
  const names = await getTranslations("Zodiac.names");
  const zodiac = await getTranslations("ZodiacPage");
  const planetNames = await getTranslations("ZodiacPage.planetNames");

  const moonAspects = sky.aspects.filter((a) => a.a === "Moon" || a.b === "Moon").slice(0, 4);

  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <Suspense fallback={null}>
        <LocalDateSync renderedDate={date} />
      </Suspense>
      <HoroscopePointsGrant />
      <HoroscopeVisitTracker event="horoscope_daily_visit" />
      <div className="mb-8 text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">Vorunea · DAILY HOROSCOPE</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          {t("subtitle")}
        </p>
      </div>

      <HoroscopeTabs active="daily" />

      <DailyActionPanel locale={lang} date={date} />

      <form
        method="get"
        className="mx-auto mb-8 flex max-w-md flex-wrap items-center justify-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4"
      >
        <label htmlFor="horoscope-date" className="text-xs text-[var(--muted)]">
          {t("dateLabel")}
        </label>
        <input
          id="horoscope-date"
          name="date"
          type="date"
          defaultValue={date}
          min={minDate}
          max={maxDate}
          className="min-h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-[var(--foreground)]"
        />
        <button
          type="submit"
          className="min-h-11 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
        >
          {t("dateSubmit")}
        </button>
      </form>
      {dateInvalid && (
        <p className="mx-auto mb-6 max-w-md text-center text-xs text-[var(--accent-soft)]">
          {t("dateInvalid")}
        </p>
      )}

      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[var(--accent)]">{t("skyTitle")}</h2>
          <span className="text-xs text-[var(--muted)]">
            {t("skyReference")} · {date} 12:00 UTC
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{t("skyNote")}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
            <p className="text-xs text-[var(--muted)]">{t("moonSignLabel")}</p>
            <p className="mt-2 text-lg font-medium">
              ☽ {names(sky.moonSign)} · {zodiac(`elementNames.${ZODIAC_ELEMENTS[sky.moonSign]}`)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
            <p className="text-xs text-[var(--muted)]">{t("moonPhaseLabel")}</p>
            <p className="mt-2 text-lg font-medium">{t(`phaseNames.${sky.moonPhase}`)}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {t("illuminationLabel")}: {sky.illumination}%
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
            <p className="text-xs text-[var(--muted)]">{t("sunPositionLabel")}</p>
            <p className="mt-2 text-lg font-medium">
              ☉ {names(sky.sunSign)} · {zodiac(`elementNames.${ZODIAC_ELEMENTS[sky.sunSign]}`)}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-xs tracking-wider text-[var(--muted)]">{t("notableAspectsLabel")}</h3>
          {moonAspects.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{t("noAspects")}</p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {moonAspects.map((aspect) => (
                <span
                  key={`${aspect.a}-${aspect.b}-${aspect.type}`}
                  className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--accent-soft)]"
                >
                  {ASPECT_GLYPHS[aspect.type as AspectType]} {planetNames(aspect.a)} – {planetNames(aspect.b)} ·{" "}
                  {t(`relationNames.${aspect.type}`)} ({aspect.orb.toFixed(1)}°)
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="mt-10 mb-5">
        <h2 className="text-2xl font-semibold">{t("signsTitle")}</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{t("signsSubtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ZODIAC_ORDER.map((sign) => {
          const forecast = computeSignForecast(sky, sign);
          const profile = ZODIAC_PROFILES[sign];
          const reading = forecast.reading;

          return (
            <article
              key={sign}
              id={sign}
              className="scroll-mt-24 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl text-[var(--accent)]">{profile.glyph}</span>
                    <h3 className="text-lg font-semibold">
                      <Link href={`/zodiac/${sign}`} className="-my-2 inline-flex min-h-11 items-center hover:text-[var(--accent)]">
                        {names(sign)}
                      </Link>
                    </h3>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">{profile.dateRange[lang]}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-wider text-[var(--muted)]">{t("focusLabel")}</p>
                  <p className="mt-1 text-sm text-[var(--accent)]" aria-label={`${forecast.focus}/5`}>
                    {FOCUS_STEPS.map((step) => (
                      <span key={step} className={step <= forecast.focus ? "" : "opacity-25"}>
                        ✦
                      </span>
                    ))}
                    <span className="ml-1.5 text-xs text-[var(--muted)]">{forecast.focus}/5</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--accent-soft)]">
                  {t(`themeNames.${forecast.theme}`)}
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--muted)]">
                  {t("relationLabel")}: {t(`relationNames.${forecast.moonRelation}`)}
                </span>
              </div>

              <p className="mt-4 text-[11px] leading-6 text-[var(--accent-soft)]">
                {reading.anchor[lang]}
              </p>
              <p className="mt-3 text-sm leading-7">{reading.event[lang]}</p>
              <p className="mt-3 text-xs leading-6 text-[var(--muted)]">
                <span className="text-[var(--accent)]">✧ </span>
                {t("tipLabel")}: {reading.action[lang]}
              </p>
              <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--muted)]">
                <span>
                  {zodiac("luckyColorLabel")}: {profile.lucky.color[lang]}
                </span>
                <span>
                  {zodiac("luckyNumberLabel")}: {forecast.luckyNumber}
                </span>
                <span>
                  {zodiac("elementLabel")}: {zodiac(`elementNames.${ZODIAC_ELEMENTS[sign]}`)} ·{" "}
                  {zodiac(`modalityNames.${ZODIAC_MODALITIES[sign]}`)}
                </span>
              </div>
            </article>
          );
        })}
      </div>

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
  );
}
