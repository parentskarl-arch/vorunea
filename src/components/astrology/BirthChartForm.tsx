"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import type { City } from "@/features/birth-chart/cities";
import {
  ASPECT_GLYPHS,
  SIGN_GLYPHS,
  ZODIAC_ELEMENTS,
  ZODIAC_MODALITIES,
  getHouseNumber,
  type ComputedChart,
} from "@/features/birth-chart/calculator";
import type { ChartInterpretation } from "@/features/birth-chart/interpretation";
import { DEEP_READING_UI } from "@/features/birth-chart/reading-ui";
import type { DeepReading } from "@/features/ai-reading/interpreter";
import { getAwardSelection } from "@/features/birth-chart/award";
import { getMomentSelection } from "@/features/birth-chart/moment";
import type { Locale, ZodiacSignId } from "@/types";
import { queuePendingQuestion } from "@/lib/pending-question";
import { CareerViewPanel } from "./CareerViewPanel";
import { ChartAwardCard } from "./ChartAwardCard";
import { ChartMomentCard } from "./ChartMomentCard";
import { ChartWheel } from "./ChartWheel";
import { ShareChartButtons } from "./ShareChartButtons";
import { SaveProfileButton } from "./SaveProfileButton";
import { ProfileReuseBar } from "./ProfileReuseBar";
import { buildBirthPayload, type BirthProfileState } from "./BirthProfileFields";
import {
  clearSessionProfile,
  readSessionProfile,
  savedProfileToState,
  writeSessionProfile,
} from "@/lib/session-profile";
import { findSavedProfile, hasConsent, listProfiles } from "@/lib/profile-store";
import { trackEvent, trackStartOnce } from "@/lib/analytics";
import { markJourneyStep } from "@/lib/journey-store";
import { isKnownSign, writeStoredSign } from "@/lib/sign-preference";
import { NextStepCard } from "./NextStepCard";

interface BirthChartResult {
  chart: ComputedChart;
  reading: ChartInterpretation;
  deep?: DeepReading;
  mode?: "rule" | "ai";
  readingKey?: string;
  asyncStatus?: "pending" | "ready";
}

interface DstOption {
  choice: "first" | "second";
  utc: string;
  offsetMinutes: number;
}

const ELEMENT_COLORS: Record<string, string> = {
  fire: "#E9A178",
  earth: "#A8C38A",
  air: "#9BC7E9",
  water: "#B7A6E8",
};

const REGION_NAMES: Record<Locale, Intl.DisplayNames> = {
  en: new Intl.DisplayNames(["en"], { type: "region" }),
  zh: new Intl.DisplayNames(["zh-Hans"], { type: "region" }),
};
const CHINA_REGIONS = new Set(["TW", "HK", "MO"]);

function cityName(city: City, locale: Locale): string {
  return locale === "zh" ? city.zh : city.en;
}

function cityMeta(city: City, locale: Locale): string {
  const region = REGION_NAMES[locale].of(city.country) ?? city.country;
  const country = CHINA_REGIONS.has(city.country)
    ? locale === "zh" ? `中国${region}` : `${region}, China`
    : region;
  return city.admin1 ? `${country}, ${city.admin1}` : country;
}

function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function BirthChartForm() {
  const t = useTranslations("BirthChart");
  const tZodiac = useTranslations("Zodiac.names");
  const tHooks = useTranslations("CrossHooks");
  const locale = useLocale() as Locale;
  const router = useRouter();

  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [cityMatches, setCityMatches] = useState<City[]>([]);
  const [citySearching, setCitySearching] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [customMode, setCustomMode] = useState(false);
  const [placeLabel, setPlaceLabel] = useState("");
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingStep, setLoadingStep] = useState<"resolving" | "calculating" | "rendering" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dstOptions, setDstOptions] = useState<DstOption[] | null>(null);
  const [pendingPayload, setPendingPayload] = useState<Record<string, unknown> | null>(null);
  const [result, setResult] = useState<BirthChartResult | null>(null);
  const [inherited, setInherited] = useState(false);
  const [chartExpanded, setChartExpanded] = useState(true);
  const pollTimer = useRef<number | null>(null);

  function stopPolling() {
    if (pollTimer.current !== null) {
      window.clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
  }

  useEffect(() => stopPolling, []);

  function startPolling(key: string) {
    stopPolling();
    let attempts = 0;
    pollTimer.current = window.setInterval(async () => {
      attempts += 1;
      if (attempts > 20) {
        stopPolling();
        return;
      }
      try {
        const response = await fetch(`/api/birth-chart/reading?key=${encodeURIComponent(key)}`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as { status?: string; deep?: DeepReading };
        if (data.status === "ready" && data.deep?.mode === "ai") {
          setResult((prev) =>
            prev && prev.readingKey === key
              ? { ...prev, deep: data.deep, mode: "ai", asyncStatus: "ready" }
              : prev
          );
          stopPolling();
        }
      } catch {
        // Rule-based reading stays on screen; retry on the next tick.
      }
    }, 3000);
  }

  const signName = (sign: ZodiacSignId) => `${tZodiac(sign)} ${SIGN_GLYPHS[sign]}`;
  const planetNames = t.raw("planetNames") as Record<string, string>;
  const elementLabels = t.raw("elementLabels") as Record<string, string>;
  const modalityLabels = t.raw("modalityLabels") as Record<string, string>;
  const aspectNames = t.raw("aspectNames") as Record<string, string>;
  const dm = (degree: number, minute: number) =>
    `${String(degree).padStart(2, "0")}°${String(minute).padStart(2, "0")}′`;

  useEffect(() => {
    if (!cityOpen) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCitySearching(true);
      try {
        const q = cityQuery.trim();
        const response = await fetch(
          `/api/cities?q=${encodeURIComponent(q)}&locale=${locale}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          setCityMatches([]);
          return;
        }
        const data = (await response.json()) as { cities?: City[] };
        setCityMatches(data.cities ?? []);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setCityMatches([]);
        }
      } finally {
        setCitySearching(false);
      }
    }, 140);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cityOpen, cityQuery, locale]);

  function profileIdentityOf(state: BirthProfileState) {
    return {
      birthDate: state.birthDate,
      birthTime: state.timeUnknown || !state.birthTime ? null : state.birthTime,
      cityId: state.selectedCity?.id,
      lat: state.customMode ? Number(state.lat) : undefined,
      lon: state.customMode ? Number(state.lon) : undefined,
    };
  }

  /** Reopen a chart whose birth details were saved on this device (with consent). */
  function restoreSaved(state: BirthProfileState) {
    applyProfile(state);
    writeSessionProfile(state);
    const { payload } = buildBirthPayload(state, locale);
    if (payload) void submit(payload, undefined, { silent: true });
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const session = readSessionProfile();
      if (session) {
        applyProfile(session);
        setInherited(true);
        // Coming back to a saved profile shows the chart directly, no re-typing.
        if (hasConsent() && findSavedProfile(profileIdentityOf(session))) {
          restoreSaved(session);
        }
        return;
      }
      // First visit in this tab (or a new browser session): reuse the latest
      // saved profile so the visitor lands on their chart instead of a blank form.
      if (!hasConsent()) return;
      const stored = listProfiles()[0];
      if (!stored) return;
      restoreSaved(savedProfileToState(stored, locale));
    });
    return () => window.cancelAnimationFrame(frame);
    // Mount-only restore: reads this browser's own archive once on entry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyProfile(state: BirthProfileState) {
    setBirthDate(state.birthDate);
    setBirthTime(state.birthTime);
    setTimeUnknown(state.timeUnknown);
    setCityQuery(state.cityQuery);
    setSelectedCity(state.selectedCity);
    setCustomMode(state.customMode);
    setPlaceLabel(state.placeLabel);
    setLat(state.lat);
    setLon(state.lon);
    setError(null);
    setDstOptions(null);
    setPendingPayload(null);
  }

  function currentProfile(dstChoice?: "first" | "second"): BirthProfileState {
    return {
      birthDate,
      birthTime,
      timeUnknown,
      cityQuery,
      selectedCity,
      customMode,
      placeLabel,
      lat,
      lon,
      dstChoice,
    };
  }

  async function submit(
    payload: Record<string, unknown>,
    dstChoice?: "first" | "second",
    options?: { silent?: boolean }
  ) {
    setBusy(true);
    setLoadingStep("resolving");
    setError(null);
    try {
      const response = await fetch("/api/birth-chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dstChoice ? { ...payload, dstChoice } : payload),
      });
      setLoadingStep("calculating");
      const data = await response.json();
      if (!response.ok) {
        if (data.code === "AMBIGUOUS_LOCAL_TIME" && Array.isArray(data.options)) {
          setPendingPayload(payload);
          setDstOptions(data.options as DstOption[]);
          return;
        }
        throw new Error(friendlyError(data.error, data.code, t));
      }
      setLoadingStep("rendering");
      setDstOptions(null);
      setPendingPayload(null);
      const chartResult = data as BirthChartResult;
      stopPolling();
      setResult(chartResult);
      if (chartResult.asyncStatus === "pending" && chartResult.readingKey) {
        startPolling(chartResult.readingKey);
      }
      window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
      // Career-lens deep links arrive before the result exists; land on the career card once rendered.
      if (window.location.hash === "#career-view") {
        window.requestAnimationFrame(() => {
          document.getElementById("career-view")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
      writeSessionProfile(currentProfile(dstChoice));
      // Hand the Sun sign to the horoscope so the daily page opens on "their" card.
      if (isKnownSign(chartResult.chart.sunSign)) writeStoredSign(chartResult.chart.sunSign);
      if (!options?.silent) trackEvent("chart_generated");
      markJourneyStep("birth_chart");
    } catch (err) {
      console.error("[birth-chart] request failed", err);
      setError(err instanceof TypeError ? t("errorNetwork") : (err as Error).message);
    } finally {
      setBusy(false);
      setLoadingStep(null);
    }
  }

  function markStart() {
    trackStartOnce("birth_chart_start");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    markStart();
    setError(null);
    setDstOptions(null);

    if (!customMode && !selectedCity) {
      setError(t("cityRequired"));
      return;
    }
    if (birthDate > localToday()) {
      setError(t("errorFutureDate"));
      return;
    }

    const payload: Record<string, unknown> = {
      birthDate,
      birthTime: timeUnknown || !birthTime ? null : birthTime,
      locale,
    };

    if (customMode) {
      if (lat.trim() === "" || lon.trim() === "") {
        setError(t("invalidCoordinates"));
        return;
      }
      const numLat = Number(lat);
      const numLon = Number(lon);
      if (
        !Number.isFinite(numLat) ||
        !Number.isFinite(numLon) ||
        numLat < -90 ||
        numLat > 90 ||
        numLon < -180 ||
        numLon > 180
      ) {
        setError(t("invalidCoordinates"));
        return;
      }
      payload.lat = numLat;
      payload.lon = numLon;
      payload.placeLabel = placeLabel.trim() || undefined;
    } else {
      payload.cityId = selectedCity!.id;
    }

    await submit(payload);
  }

  function clearForm() {
    clearSessionProfile();
    applyProfile({
      birthDate: "",
      birthTime: "",
      timeUnknown: false,
      cityQuery: "",
      selectedCity: null,
      customMode: false,
      placeLabel: "",
      lat: "",
      lon: "",
    });
    setInherited(false);
  }

  function reset() {
    stopPolling();
    clearForm();
    setResult(null);
  }

  const inputClass =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--accent)]";
  const labelClass = "block text-xs tracking-wider text-[var(--muted)] mb-2";
  const sectionTitle = "text-sm font-semibold tracking-wider text-[var(--accent)]";
  const panelClass = "rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]";
  const thClass = "px-3 py-2.5 text-left text-[11px] font-medium tracking-wider text-[var(--muted)]";
  const tdClass = "px-3 py-2.5 text-sm text-[var(--foreground)]";

  const cityDisplay = cityOpen
    ? cityQuery
    : selectedCity
      ? cityName(selectedCity, locale)
      : cityQuery;

  function chooseCity(city: City) {
    setSelectedCity(city);
    setCityQuery(cityName(city, locale));
    setCityOpen(false);
    setError(null);
  }

  if (result) {
    const { chart, reading, deep, mode, asyncStatus } = result;
    const deepUi = DEEP_READING_UI[locale];
    const asc = chart.ascendantLongitude;
    const topAspects = chart.aspects.slice(0, 12);
    const moment = getMomentSelection(chart, locale, {
      sun: tZodiac(chart.sunSign),
      moon: tZodiac(chart.moonSign),
    });
    const award = getAwardSelection(chart, locale);

    function askFromChart(question: string) {
      trackEvent("chart_to_astrologer", null, null, "question");
      queuePendingQuestion(question);
      router.push("/ai-astrologer");
    }

    return (
      <div className="chart-reveal space-y-8">
        <div className="reveal-item flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{t("productName")}</p>
            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{t("resultTitle")}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {chart.placeLabel} · {chart.birthDate}
              {chart.birthTime ? ` · ${chart.birthTime}` : ""}
            </p>
            {chart.dstChoice && (
              <p className="mt-1 text-xs text-[var(--accent-soft)]">
                {t("dstUsingChoice", {
                  choice: t(chart.dstChoice === "first" ? "dstFirstShort" : "dstSecondShort"),
                })}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
          >
            {t("newChart")}
          </button>
        </div>

        <div className="reveal-item" style={{ animationDelay: "0.15s" }}>
          <ChartMomentCard selection={moment} onAsk={askFromChart} />
        </div>

        <div className="reveal-item" style={{ animationDelay: "0.25s" }}>
          <CareerViewPanel chart={chart} locale={locale} onAsk={askFromChart} />
        </div>

        <div className="reveal-item flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between" style={{ animationDelay: "0.35s" }}>
          <ShareChartButtons chart={chart} reading={reading} locale={locale} />
          <SaveProfileButton
            profile={{
              label: `${chart.birthDate} · ${chart.placeLabel}`,
              birthDate: chart.birthDate,
              birthTime: chart.birthTime,
              placeLabel: chart.placeLabel,
              lat: chart.lat,
              lon: chart.lon,
              cityId: selectedCity?.id,
              city: selectedCity ?? undefined,
            }}
          />
        </div>

        <details
          open={chartExpanded}
          onToggle={(e) => setChartExpanded(e.currentTarget.open)}
          className="reveal-item min-w-0 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)]/40 p-3 sm:p-5"
          style={{ animationDelay: "0.45s" }}
        >
          <summary className="cursor-pointer px-2 py-2 text-sm font-medium text-[var(--accent)]">
            {chartExpanded ? moment.ui.expandClose : moment.ui.expandOpen}
          </summary>
          <div className="mt-6 space-y-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 -mx-2 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-2 sm:mx-0 sm:p-4">
            <ChartWheel chart={chart} locale={locale} />
            <p className="mt-2 text-center text-[11px] text-[var(--muted)]">
              {t("timezoneNote", {
                timezone: chart.timezone,
                utc: `${chart.utcIso.slice(0, 10)} ${chart.utcIso.slice(11, 16)} UTC`,
              })}
            </p>
            {asc !== null && (
              <p className="mt-1 text-center text-[11px] text-[var(--muted)]">
                {t("houseSystemNote")}
              </p>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h3 className={sectionTitle}>{t("coreTitle")}</h3>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {[
                  {
                    label: t("sun"),
                    value: signName(chart.sunSign) + (chart.sunSignEstimated ? " ≈" : ""),
                  },
                  {
                    label: t("moon"),
                    value: signName(chart.moonSign) + (chart.timeUnknown ? " ≈" : ""),
                  },
                  {
                    label: t("rising"),
                    value: chart.risingSign ? signName(chart.risingSign) : t("unknown"),
                  },
                ].map((item) => (
                  <div key={item.label} className={panelClass + " p-4"}>
                    <p className="text-[11px] text-[var(--muted)]">{item.label}</p>
                    <p className="mt-1 text-sm font-medium text-[var(--accent-soft)]">{item.value}</p>
                  </div>
                ))}
              </div>
              {chart.timeUnknown && (
                <p className="mt-3 text-xs text-[var(--muted)]">{t("noRisingNote")}</p>
              )}
              {chart.sunSignEstimated && (
                <p className="mt-2 text-xs text-[var(--accent-soft)]">{t("sunCuspNote")}</p>
              )}
            </div>

            <div>
              <h3 className={sectionTitle}>{t("planetsTitle")}</h3>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]">
                <table className="w-full min-w-[600px] border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)]">
                      <th className={thClass}>{t("tablePlanet")}</th>
                      <th className={thClass}>{t("tableSign")}</th>
                      <th className={thClass}>{t("tablePosition")}</th>
                      <th className={thClass}>{t("tableHouse")}</th>
                      <th className={thClass}>{t("tableElement")}</th>
                      <th className={thClass}>{t("tableModality")}</th>
                      <th className={thClass}>{t("tableMotion")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chart.planets.map((planet) => {
                      const element = ZODIAC_ELEMENTS[planet.sign];
                      const modality = ZODIAC_MODALITIES[planet.sign];
                      const house = asc === null ? "—" : getHouseNumber(planet.longitude, asc);
                      return (
                        <tr key={planet.id} className="border-b border-[var(--border-subtle)] last:border-0">
                          <td className={tdClass + " whitespace-nowrap"}>
                            <span className="mr-2 text-base text-[var(--accent)]">{planet.glyph}</span>
                            {planetNames[planet.id] ?? planet.id}
                          </td>
                          <td className={tdClass + " whitespace-nowrap"}>{signName(planet.sign)}</td>
                          <td className={tdClass + " whitespace-nowrap text-[var(--muted)]"}>
                            {dm(planet.degree, planet.minute)}
                          </td>
                          <td className={tdClass}>{house}</td>
                          <td className={tdClass} style={{ color: ELEMENT_COLORS[element] }}>
                            {elementLabels[element]}
                          </td>
                          <td className={tdClass + " text-[var(--muted)]"}>{modalityLabels[modality]}</td>
                          <td className={tdClass + " whitespace-nowrap"}>
                            {planet.retrograde ? (
                              <span className="text-[var(--accent)]">{t("retrograde")}</span>
                            ) : (
                              <span className="text-[var(--muted)]">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className={panelClass + " p-6"}>
            <h3 className={sectionTitle}>{t("aspectsTitle")}</h3>
            {chart.aspectsEstimated && (
              <p className="mt-2 text-xs leading-5 text-[var(--accent-soft)]">
                ≈ {t("aspectsEstimatedNote")}
              </p>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {topAspects.map((aspect, index) => (
                <div
                  key={`${aspect.a}-${aspect.b}-${aspect.type}-${index}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-1.5 text-[var(--foreground)]">
                    <span className="text-sm text-[var(--accent)]">
                      {planetByIdGlyph(chart, aspect.a)}
                    </span>
                    <span className="text-[var(--accent-soft)]">{ASPECT_GLYPHS[aspect.type]}</span>
                    <span className="text-sm text-[var(--accent)]">
                      {planetByIdGlyph(chart, aspect.b)}
                    </span>
                    <span className="ml-1 text-[var(--muted)]">{aspectNames[aspect.type]}</span>
                  </span>
                  <span className="text-[var(--muted)]">
                    {aspect.estimated && <span className="mr-1 text-[var(--accent)]">≈</span>}
                    {aspect.orb.toFixed(1)}°
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={panelClass + " p-6"}>
            <h3 className={sectionTitle}>{t("housesTitle")}</h3>
            {chart.houses.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">{t("noRisingNote")}</p>
            ) : (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {chart.houses.map((house) => (
                  <div
                    key={house.house}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                  >
                    <span className="text-[var(--muted)]">
                      {String(house.house).padStart(2, "0")}
                    </span>
                    <span className="text-[var(--foreground)]">{signName(house.sign)}</span>
                    <span className="text-[var(--muted)]">{dm(house.degree, house.minute)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
          </div>
        </details>

        <div className="reveal-item rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8" style={{ animationDelay: "0.55s" }}>
          <h3 className="text-xl font-semibold">{t("readingTitle")}</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--accent-soft)]">{reading.summary}</p>
          <Link
            href="/horoscope?utm_campaign=cross_summary"
            className="mt-3 inline-block text-xs text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {tHooks("summary")}
          </Link>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {[
              { title: t("personalityTitle"), body: reading.personality, hook: "personality" as const, href: "/horoscope/weekly?utm_campaign=cross_personality", prompt: moment.sectionPrompts.personality },
              { title: t("loveTitle"), body: reading.love, hook: "love" as const, href: "/compatibility?utm_campaign=cross_love", prompt: moment.sectionPrompts.love },
              { title: t("careerTitle"), body: reading.career, hook: "career" as const, href: "/horoscope/monthly?utm_campaign=cross_career", prompt: moment.sectionPrompts.career },
            ].map((section) => (
              <div key={section.title}>
                <h4 className="text-sm font-semibold text-[var(--accent)]">{section.title}</h4>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{section.body}</p>
                <div className="mt-3">
                  <p className="text-[11px] text-[var(--muted)]">{moment.ui.sectionPromptLabel}</p>
                  <button
                    type="button"
                    onClick={() => askFromChart(section.prompt)}
                    className="mt-1.5 rounded-full border border-[var(--accent)]/40 px-4 py-2 text-left text-xs leading-5 text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
                  >
                    {section.prompt}
                  </button>
                </div>
                <Link
                  href={section.href}
                  className="mt-3 inline-block text-xs text-[var(--accent)] underline-offset-4 hover:underline"
                >
                  {tHooks(section.hook)}
                </Link>
              </div>
            ))}
          </div>

          {deep && (
            <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-semibold text-[var(--accent)]">{deepUi.title}</h4>
                <span className="rounded-full border border-[var(--accent)]/40 px-3 py-1 text-[11px] text-[var(--accent-soft)]">
                  {mode === "ai" ? deepUi.aiBadge : deepUi.ruleBadge}
                </span>
              </div>
              <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{deepUi.subtitle}</p>
              <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                {mode === "ai" ? deepUi.aiNote : deepUi.ruleNote}
              </p>
              {asyncStatus === "pending" && (
                <p className="mt-1 text-xs leading-6 text-[var(--accent-soft)]">{deepUi.pendingNote}</p>
              )}
              {chart.timeUnknown && (
                <p className="mt-2 text-xs leading-6 text-[var(--accent-soft)]">{deepUi.estimatedNote}</p>
              )}
              <p className="mt-5 text-lg font-medium leading-8 text-[var(--foreground)]">
                {deep.headline}
              </p>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {deep.sections.map((section, index) => (
                  <details
                    key={section.id}
                    open={index === 0}
                    className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)]/40 p-4"
                  >
                    <summary className="flex min-h-6 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-[var(--accent)] [&::-webkit-details-marker]:hidden">
                      {section.title}
                      <span
                        aria-hidden
                        className="shrink-0 text-xs text-[var(--muted)] transition-transform group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{section.body}</p>
                  </details>
                ))}
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div>
                  <h5 className="text-xs font-semibold text-[var(--accent)]">{deepUi.strengthsTitle}</h5>
                  <ul className="mt-2 space-y-1.5 text-xs leading-6 text-[var(--muted)]">
                    {deep.strengths.map((item, i) => <li key={i}>· {item}</li>)}
                  </ul>
                </div>
                <div>
                  <h5 className="text-xs font-semibold text-[var(--accent)]">{deepUi.blindSpotsTitle}</h5>
                  <ul className="mt-2 space-y-1.5 text-xs leading-6 text-[var(--muted)]">
                    {deep.blindSpots.map((item, i) => <li key={i}>· {item}</li>)}
                  </ul>
                </div>
                <div>
                  <h5 className="text-xs font-semibold text-[var(--accent)]">{deepUi.growthTitle}</h5>
                  <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{deep.growth}</p>
                </div>
              </div>
              {deep.keyAspects.length > 0 && (
                <div className="mt-5">
                  <h5 className="text-xs font-semibold text-[var(--accent)]">{deepUi.aspectsTitle}</h5>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {deep.keyAspects.map((aspect, i) => (
                      <div
                        key={`${aspect.label}-${i}`}
                        className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[var(--foreground)]">{aspect.label}</span>
                        <span className="ml-2 text-[var(--muted)]">{aspect.orb}</span>
                        <p className="mt-1 leading-6 text-[var(--muted)]">{aspect.interpretation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-[var(--accent)]">{t("elementsTitle")}</h4>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--muted)]">
                <span>{t("elementCountNote")}</span>
                {chart.timeUnknown && (
                  <span>{t("elementEstimatedNote")}</span>
                )}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(Object.keys(reading.elementBalance) as Array<keyof typeof reading.elementBalance>).map(
                (element) => (
                  <div key={element}>
                    <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                      <span>{elementLabels[element]}</span>
                      <span>{reading.elementBalance[element]}/10</span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-[var(--surface-raised)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${reading.elementBalance[element] * 10}%`,
                          backgroundColor: ELEMENT_COLORS[element],
                        }}
                      />
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          <p className="mt-7 text-xs leading-6 text-[var(--muted)]">{reading.disclaimer}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/ai-astrologer"
              onClick={() => trackEvent("chart_to_astrologer", null, null, "cta")}
              className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
            >
              {t("continueAstrologer")}
            </Link>
            <Link
              href="/compatibility"
              className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
            >
              {t("continueCompatibility")}
            </Link>
          </div>
        </div>

        <div className="reveal-item" style={{ animationDelay: "0.65s" }}>
          <ChartAwardCard selection={award} locale={locale} onAsk={askFromChart} />
        </div>

        <div className="reveal-item" style={{ animationDelay: "0.75s" }}>
          <NextStepCard locale={locale} current="birth_chart" />
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={markStart}
      className="mx-auto max-w-2xl space-y-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-9"
    >
      <ProfileReuseBar
        inherited={inherited}
        onClear={clearForm}
        onPickSaved={(state) => {
          applyProfile(state);
          setInherited(false);
          writeSessionProfile(state);
        }}
        locale={locale}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="birthDate" className={labelClass}>{t("dateLabel")}</label>
          <input
            id="birthDate"
            type="date"
            required
            min="1900-01-01"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="birthTime" className={labelClass}>{t("timeLabel")}</label>
          <input
            id="birthTime"
            type="time"
            disabled={timeUnknown}
            value={birthTime}
            onChange={(e) => setBirthTime(e.target.value)}
            className={`${inputClass} disabled:opacity-40`}
          />
          <label className="mt-1 flex min-h-11 items-center gap-2.5 text-xs text-[var(--muted)]">
            <input
              type="checkbox"
              checked={timeUnknown}
              onChange={(e) => setTimeUnknown(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-[var(--accent)]"
            />
            {t("timeUnknown")}
          </label>
          <p className="mt-2 text-[11px] leading-5 text-[var(--muted)]">{t("timeHint")}</p>
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="city" className={labelClass}>{t("placeLabel")}</label>
        <div className="relative">
          <input
            id="city"
            type="text"
            autoComplete="off"
            required={!customMode}
            placeholder={t("searchPlaceholder")}
            value={cityDisplay}
            onFocus={() => setCityOpen(true)}
            onChange={(e) => {
              setCityQuery(e.target.value);
              setSelectedCity(null);
              setCityOpen(true);
            }}
            onBlur={() => window.setTimeout(() => setCityOpen(false), 150)}
            className={inputClass}
          />
          {cityOpen && (
            <div className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[#0B1023] shadow-2xl">
              {citySearching ? (
                <p className="px-4 py-3 text-xs text-[var(--muted)]">{t("citySearching")}</p>
              ) : cityMatches.length === 0 ? (
                <p className="px-4 py-3 text-xs text-[var(--muted)]">{t("noCityFound")}</p>
              ) : (
                cityMatches.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => chooseCity(city)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--surface-raised)]"
                  >
                    <span className="truncate">
                      {cityName(city, locale)}
                      {locale === "zh" && city.zh !== city.en && (
                        <span className="ml-2 text-xs text-[var(--muted)]">{city.en}</span>
                      )}
                    </span>
                    <span className="shrink-0 text-xs text-[var(--muted)]">
                      {cityMeta(city, locale)}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <details
          open={customMode}
          className="mt-4 rounded-xl border border-[var(--border-subtle)] px-4 py-3"
          onToggle={(e) => {
            setCustomMode(e.currentTarget.open);
            setError(null);
            setDstOptions(null);
          }}
        >
          <summary className="-my-3 inline-flex min-h-11 cursor-pointer items-center text-xs text-[var(--accent)]">
            {t("advancedOptions")}
          </summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <input
                type="text"
                placeholder={t("placeNameLabel")}
                value={placeLabel}
                onChange={(e) => setPlaceLabel(e.target.value)}
                className={inputClass}
              />
            </div>
            <input
              type="number"
              step="any"
              min="-90"
              max="90"
              required={customMode}
              placeholder={t("latLabel")}
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className={inputClass}
            />
            <input
              type="number"
              step="any"
              min="-180"
              max="180"
              required={customMode}
              placeholder={t("lonLabel")}
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              className={inputClass}
            />
          </div>
        </details>
      </div>

      {error && (
        <p className="mt-4 text-sm text-rose-300" role="alert">{error}</p>
      )}

      {dstOptions && pendingPayload && (
        <div className="mt-4 rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface-raised)] p-4">
          <p className="text-sm text-[var(--foreground)]">{t("errorAmbiguousTime")}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {dstOptions.map((opt) => (
              <button
                key={opt.choice}
                type="button"
                disabled={busy}
                onClick={() => submit(pendingPayload, opt.choice)}
                className="flex min-h-11 items-center rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 text-left text-xs text-[var(--accent-soft)] transition-colors hover:border-[var(--accent)] disabled:opacity-60"
              >
                {t(opt.choice === "first" ? "dstFirst" : "dstSecond", {
                  offset: formatOffset(opt.offsetMinutes),
                })}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className={`mt-7 w-full rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60 ${busy ? "cw-waiting" : ""}`}
      >
        {busy
          ? loadingStep === "resolving"
            ? t("loadingResolving")
            : loadingStep === "calculating"
              ? t("loadingCalculating")
              : t("loadingRendering")
          : t("submit")}
      </button>

      {busy && (
        <p className="mt-3 text-center text-xs text-[var(--accent-soft)]" role="status">
          {loadingStep === "resolving"
            ? t("loadingResolving")
            : loadingStep === "calculating"
              ? t("loadingCalculating")
              : t("loadingRendering")}
        </p>
      )}

      <div className="mt-5 space-y-2 text-center text-[11px] leading-5 text-[var(--muted)]">
        <p>{t("privacyNote")}</p>
        <p>{t("disclaimer")}</p>
      </div>
    </form>
  );
}

function planetByIdGlyph(chart: ComputedChart, id: string): string {
  return chart.planets.find((planet) => planet.id === id)?.glyph ?? "•";
}

function friendlyError(
  message: string | undefined,
  code: string | undefined,
  t: (key: string) => string
): string {
  if (code === "FUTURE_BIRTH_DATE") return t("errorFutureDate");
  if (code === "NONEXISTENT_LOCAL_TIME") return t("errorNonexistentTime");
  if (code === "AMBIGUOUS_LOCAL_TIME") return t("errorAmbiguousTime");
  if (code === "RATE_LIMITED") return t("errorRateLimited");
  if (!message) return t("errorGeneric");
  if (message === "Unknown city") return t("noCityFound");
  if (message === "Validation failed") return t("errorValidation");
  return message;
}
