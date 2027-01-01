import { connection } from "next/server";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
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
  computeWeeklySignForecast,
  computeWeeklySky,
  mondayOf,
} from "@/features/horoscope/period-reading";
import { dateOrdinal, isValidDateStr, utcToday } from "@/features/horoscope/calculator";
import { HoroscopeTabs } from "@/components/astrology/HoroscopeTabs";
import { PageVisitTracker } from "@/components/astrology/PageVisitTracker";
import { NextStepCard } from "@/components/astrology/NextStepCard";
import { JourneyVisitTracker } from "@/components/astrology/JourneyVisitTracker";
import type { Locale } from "@/types";
import { pageMetadata } from "@/lib/seo";
import { SIGN_HOROSCOPE_COPY, fillSignCopy } from "@/features/horoscope/sign-pages-copy";

const MAX_LOOKBACK_WEEKS = 12;
const FOCUS_STEPS = [1, 2, 3, 4, 5] as const;

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("WeeklyPage");
  return pageMetadata({ locale, path: "/horoscope/weekly", title: t("title"), description: t("subtitle") });
}

export default async function WeeklyHoroscopePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ week?: string }>;
}) {
  await connection();
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const { week: requestedWeek } = await searchParams;
  const today = utcToday();
  const minDate = new Date((dateOrdinal(mondayOf(today)) - (MAX_LOOKBACK_WEEKS - 1) * 7) * 86400000)
    .toISOString()
    .slice(0, 10);

  const validRequest =
    typeof requestedWeek === "string" &&
    isValidDateStr(requestedWeek) &&
    dateOrdinal(requestedWeek) <= dateOrdinal(today) &&
    dateOrdinal(requestedWeek) >= dateOrdinal(minDate);
  const date = validRequest ? requestedWeek! : today;
  const weekInvalid = Boolean(requestedWeek) && !validRequest;

  const sky = computeWeeklySky(date);
  const t = await getTranslations("WeeklyPage");
  const signCopy = SIGN_HOROSCOPE_COPY[lang];
  const names = await getTranslations("Zodiac.names");
  const zodiac = await getTranslations("ZodiacPage");
  const planetNames = await getTranslations("ZodiacPage.planetNames");

  return (
    <>
      <BreadcrumbJsonLd path="/horoscope/weekly" />
      <main className="mx-auto max-w-6xl px-5 py-14">
      <PageVisitTracker event="horoscope_weekly_visit" />
      <JourneyVisitTracker feature="horoscope" />
      <div className="mb-8 text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">Vorunea · WEEKLY HOROSCOPE</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">{t("subtitle")}</p>
      </div>

      <HoroscopeTabs active="weekly" />

      <form
        method="get"
        className="mx-auto mb-8 flex max-w-md flex-wrap items-center justify-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4"
      >
        <label htmlFor="weekly-date" className="text-xs text-[var(--muted)]">{t("weekLabel")}</label>
        <input
          id="weekly-date"
          name="week"
          type="date"
          defaultValue={date}
          min={minDate}
          max={today}
          className="min-h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-[var(--foreground)]"
        />
        <button
          type="submit"
          className="min-h-11 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
        >
          {t("weekSubmit")}
        </button>
      </form>
      {weekInvalid && (
        <p className="mx-auto mb-6 max-w-md text-center text-xs text-[var(--accent-soft)]">{t("weekInvalid")}</p>
      )}

      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[var(--accent)]">{t("skyTitle")}</h2>
          <span className="text-xs text-[var(--muted)]">
            {sky.weekStart} – {sky.weekEnd} · 12:00 UTC
          </span>
        </div>
        <p className="mt-5 text-sm">
          <span className="text-[var(--muted)]">{t("moonPathLabel")}: </span>
          {sky.moonSigns.map((s) => names(s)).join(" → ")}
        </p>
        <div className="mt-6">
          <h3 className="text-xs tracking-wider text-[var(--muted)]">{t("aspectsLabel")}</h3>
          {sky.notableAspects.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{t("noAspects")}</p>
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

      <div className="mt-10 mb-5">
        <h2 className="text-2xl font-semibold">{t("signsTitle")}</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{t("signsSubtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ZODIAC_ORDER.map((sign) => {
          const forecast = computeWeeklySignForecast(sky, sign);
          const profile = ZODIAC_PROFILES[sign];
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
                      <span
                        key={step}
                        aria-hidden="true"
                        className={step <= forecast.focus ? "" : "text-[var(--muted)]/70"}
                      >
                        {step <= forecast.focus ? "✦" : "✧"}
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
                  {t("houseLabel")}: {forecast.primaryHouse}
                </span>
              </div>

              <p className="mt-4 text-[11px] leading-6 text-[var(--accent-soft)]">{forecast.anchor[lang]}</p>
              <p className="mt-3 text-sm leading-7">{forecast.event[lang]}</p>
              <p className="mt-3 text-xs leading-6 text-[var(--muted)]">
                <span className="text-[var(--accent)]">✧ </span>
                {t("tipLabel")}: {forecast.action[lang]}
              </p>
              <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--muted)]">
                <span>{zodiac("luckyColorLabel")}: {profile.lucky.color[lang]}</span>
                <span>{zodiac("elementLabel")}: {zodiac(`elementNames.${ZODIAC_ELEMENTS[sign]}`)} · {zodiac(`modalityNames.${ZODIAC_MODALITIES[sign]}`)}</span>
                <Link
                  href={`/horoscope/weekly/${sign}`}
                  className="text-[var(--accent)] hover:underline"
                >
                  {fillSignCopy(signCopy.switchToWeekly, { sign: names(sign) })} →
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <NextStepCard locale={lang} current="weekly" className="mt-10" />

      <section className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
        <h2 className="text-sm font-semibold text-[var(--accent)]">{t("methodTitle")}</h2>
        <p className="mt-3 text-xs leading-7 text-[var(--muted)]">{t("methodText")}</p>
        <p className="mt-3 text-xs leading-6 text-[var(--muted)]">{t("disclaimer")}</p>
      </section>
    </main>
    </>
  );
}
