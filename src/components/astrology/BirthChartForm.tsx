"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CITIES, searchCities, type City } from "@/features/birth-chart/cities";
import {
  ASPECT_GLYPHS,
  SIGN_GLYPHS,
  ZODIAC_ELEMENTS,
  ZODIAC_MODALITIES,
  getHouseNumber,
  type ComputedChart,
} from "@/features/birth-chart/calculator";
import type { ChartInterpretation } from "@/features/birth-chart/interpretation";
import type { Locale, ZodiacSignId } from "@/types";
import { ChartWheel } from "./ChartWheel";

interface BirthChartResult {
  chart: ComputedChart;
  reading: ChartInterpretation;
}

const ELEMENT_COLORS: Record<string, string> = {
  fire: "#E9A178",
  earth: "#A8C38A",
  air: "#9BC7E9",
  water: "#B7A6E8",
};

export function BirthChartForm() {
  const t = useTranslations("BirthChart");
  const tZodiac = useTranslations("Zodiac.names");
  const locale = useLocale() as Locale;

  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [cityId, setCityId] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [placeLabel, setPlaceLabel] = useState("");
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingStep, setLoadingStep] = useState<"resolving" | "calculating" | "rendering" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BirthChartResult | null>(null);

  const signName = (sign: ZodiacSignId) => `${tZodiac(sign)} ${SIGN_GLYPHS[sign]}`;
  const planetNames = t.raw("planetNames") as Record<string, string>;
  const elementLabels = t.raw("elementLabels") as Record<string, string>;
  const modalityLabels = t.raw("modalityLabels") as Record<string, string>;
  const aspectNames = t.raw("aspectNames") as Record<string, string>;
  const dm = (degree: number, minute: number) =>
    `${String(degree).padStart(2, "0")}°${String(minute).padStart(2, "0")}′`;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!customMode && !cityId) {
      setError(t("cityRequired"));
      return;
    }

    const payload: Record<string, unknown> = {
      birthDate,
      birthTime: timeUnknown || !birthTime ? null : birthTime,
      locale,
    };

    if (customMode) {
      payload.lat = Number(lat);
      payload.lon = Number(lon);
      payload.placeLabel = placeLabel.trim() || undefined;
    } else {
      payload.cityId = cityId;
    }

    setBusy(true);
    setLoadingStep("resolving");
    try {
      const response = await fetch("/api/birth-chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setLoadingStep("calculating");
      const data = await response.json();
      if (!response.ok) {
        throw new Error(friendlyError(data.error, locale));
      }
      setLoadingStep("rendering");
      setResult(data as BirthChartResult);
    } catch (err) {
      console.error("[birth-chart] request failed", err);
      setError(err instanceof TypeError ? t("errorNetwork") : (err as Error).message);
    } finally {
      setBusy(false);
      setLoadingStep(null);
    }
  }

  function reset() {
    setResult(null);
    setError(null);
  }

  const inputClass =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--accent)]";
  const labelClass = "block text-xs tracking-wider text-[var(--muted)] mb-2";
  const sectionTitle = "text-sm font-semibold tracking-wider text-[var(--accent)]";
  const panelClass = "rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]";
  const thClass = "px-3 py-2.5 text-left text-[11px] font-medium tracking-wider text-[var(--muted)]";
  const tdClass = "px-3 py-2.5 text-sm text-[var(--foreground)]";

  const selectedCity = CITIES.find((city) => city.id === cityId);
  const cityMatches = searchCities(cityQuery, locale, 12);
  const cityDisplay = cityOpen
    ? cityQuery
    : selectedCity
      ? (locale === "zh" ? selectedCity.zh : selectedCity.en)
      : cityQuery;

  function chooseCity(city: City) {
    setCityId(city.id);
    setCityQuery(locale === "zh" ? city.zh : city.en);
    setCityOpen(false);
    setError(null);
  }

  if (result) {
    const { chart, reading } = result;
    const asc = chart.ascendantLongitude;
    const topAspects = chart.aspects.slice(0, 12);

    return (
      <div className="space-y-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{t("productName")}</p>
            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{t("resultTitle")}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {chart.placeLabel} · {chart.birthDate}
              {chart.birthTime ? ` · ${chart.birthTime}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
          >
            {t("newChart")}
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,460px)_1fr] lg:items-start">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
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
                  { label: t("sun"), value: signName(chart.sunSign) },
                  { label: t("moon"), value: signName(chart.moonSign) },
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
            </div>

            <div>
              <h3 className={sectionTitle}>{t("planetsTitle")}</h3>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]">
                <table className="w-full min-w-[520px] border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)]">
                      <th className={thClass}>{t("tablePlanet")}</th>
                      <th className={thClass}>{t("tableSign")}</th>
                      <th className={thClass}>{t("tablePosition")}</th>
                      <th className={thClass}>{t("tableHouse")}</th>
                      <th className={thClass}>{t("tableElement")}</th>
                      <th className={thClass}>{t("tableModality")}</th>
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
                  <span className="text-[var(--muted)]">{aspect.orb.toFixed(1)}°</span>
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

        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
          <h3 className="text-xl font-semibold">{t("readingTitle")}</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--accent-soft)]">{reading.summary}</p>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {[
              { title: t("personalityTitle"), body: reading.personality },
              { title: t("loveTitle"), body: reading.love },
              { title: t("careerTitle"), body: reading.career },
            ].map((section) => (
              <div key={section.title}>
                <h4 className="text-sm font-semibold text-[var(--accent)]">{section.title}</h4>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{section.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
            <h4 className="text-sm font-semibold text-[var(--accent)]">{t("elementsTitle")}</h4>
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
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-9"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="birthDate" className={labelClass}>{t("dateLabel")}</label>
          <input
            id="birthDate"
            type="date"
            required
            min="1900-01-01"
            max="2100-12-31"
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
          <label className="mt-2 flex items-center gap-2 text-xs text-[var(--muted)]">
            <input
              type="checkbox"
              checked={timeUnknown}
              onChange={(e) => setTimeUnknown(e.target.checked)}
              className="accent-[var(--accent)]"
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
              setCityId("");
              setCityOpen(true);
            }}
            onBlur={() => window.setTimeout(() => setCityOpen(false), 150)}
            className={inputClass}
          />
          {cityOpen && (
            <div className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[#0B1023] shadow-2xl">
              {cityMatches.length === 0 ? (
                <p className="px-4 py-3 text-xs text-[var(--muted)]">{t("noCityFound")}</p>
              ) : (
                cityMatches.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => chooseCity(city)}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--surface-raised)]"
                  >
                    <span>{locale === "zh" ? city.zh : city.en}</span>
                    <span className="text-xs text-[var(--muted)]">
                      {locale === "zh" ? city.en : city.zh}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <details
          className="mt-4 rounded-xl border border-[var(--border-subtle)] px-4 py-3"
          onToggle={(e) => setCustomMode(e.currentTarget.open)}
        >
          <summary className="cursor-pointer text-xs text-[var(--accent)]">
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

      <button
        type="submit"
        disabled={busy}
        className="mt-7 w-full rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60"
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

function friendlyError(message: string | undefined, locale: Locale): string {
  if (!message) return locale === "zh" ? "星盘计算失败，请检查输入信息。" : "Could not calculate your chart.";
  if (message === "Unknown city") {
    return locale === "zh"
      ? "未找到该城市，请从列表中选择或展开高级选项手动输入经纬度。"
      : "City not found. Select a city from the list or enter coordinates manually.";
  }
  if (message === "Validation failed") {
    return locale === "zh"
      ? "出生资料格式有误，请检查日期、时间与城市。"
      : "Invalid birth details. Please check the date, time and place.";
  }
  return message;
}
