import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { ZODIAC_ELEMENTS, ZODIAC_MODALITIES, ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import { getPairsForSign } from "@/features/compatibility/pairs";
import { PLANET_META, getPlacementsForSign } from "@/features/planets/placements";
import { getZodiacPageProfile } from "@/features/zodiac/ai-profile";
import { ZODIAC_QUESTION_UI } from "@/features/zodiac/questions";
import { ZodiacQuestionCard } from "@/components/astrology/ZodiacQuestionCard";
import { routing } from "@/i18n/routing";
import type { Locale, ZodiacSignId } from "@/types";
import { pageMetadata, ogImagePath } from "@/lib/seo";
import { SIGN_HOROSCOPE_COPY, fillSignCopy } from "@/features/horoscope/sign-pages-copy";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    ZODIAC_ORDER.map((sign) => ({ locale, sign }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; sign: string }>;
}) {
  const { locale, sign } = await params;
  if (!(sign in ZODIAC_PROFILES)) return {};
  const names = await getTranslations("Zodiac.names");
  const name = names(sign as ZodiacSignId);
  const lang = locale === "zh" ? "zh" : "en";
  return pageMetadata({
    locale,
    path: `/zodiac/${sign}`,
    title: lang === "zh" ? `${name} · 性格特点与日期 · Vorunea` : `${name} Personality & Traits — Dates & Element | Vorunea`,
    description: getZodiacPageProfile(sign as ZodiacSignId).overview[locale === "zh" ? "zh" : "en"],
    image: ogImagePath(`zodiac-${sign}`, lang),
  });
}

export default async function ZodiacSignPage({
  params,
}: {
  params: Promise<{ locale: string; sign: string }>;
}) {
  const { locale, sign } = await params;
  if (!(sign in ZODIAC_PROFILES)) {
    notFound();
  }

  const id = sign as ZodiacSignId;
  const profile = getZodiacPageProfile(id);
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const t = await getTranslations("ZodiacPage");
  const signCopy = SIGN_HOROSCOPE_COPY[lang];
  const names = await getTranslations("Zodiac.names");
  const ui = ZODIAC_QUESTION_UI[lang];

  return (
    <>
      <BreadcrumbJsonLd path={`/zodiac/${sign}`} />
      <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/zodiac" className="-my-3 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline">
        ← {ui.backToZodiac}
      </Link>

      <div className="mt-6">
        <ZodiacQuestionCard sign={id} locale={lang} signName={names(id)} />
      </div>

      <section className="mt-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-7 sm:p-10">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)] text-5xl text-[var(--accent)]">
            {profile.glyph}
          </div>
          <div>
            <p className="text-xs tracking-[0.3em] text-[var(--accent)]">
              {profile.dateRange[lang]}
            </p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{names(id)}</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t("symbolLabel")}: {profile.symbol[lang]}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--accent-soft)]">
                {t(`elementNames.${ZODIAC_ELEMENTS[id]}`)}
              </span>
              <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--accent-soft)]">
                {t(`modalityNames.${ZODIAC_MODALITIES[id]}`)}
              </span>
              <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--accent-soft)]">
                {t("rulerLabel")}: {t(`planetNames.${profile.ruler}`)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2 sm:justify-start">
          {profile.keywords[lang].map((keyword) => (
            <span
              key={keyword}
              className="rounded-full bg-[var(--surface-raised)] px-3 py-1 text-xs text-[var(--muted)]"
            >
              {keyword}
            </span>
          ))}
        </div>

        <p className="mt-7 text-sm leading-8 text-[var(--foreground)]">{profile.overview[lang]}</p>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--accent)]">{t("strengthsTitle")}</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{profile.strengths[lang]}</p>
        </section>
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--accent)]">{t("challengesTitle")}</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{profile.challenges[lang]}</p>
        </section>
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--accent)]">{t("loveTitle")}</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{profile.love[lang]}</p>
        </section>
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--accent)]">{t("careerTitle")}</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{profile.career[lang]}</p>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
        <h2 className="text-base font-semibold text-[var(--accent)]">{t("luckyTitle")}</h2>
        <div className="mt-4 flex flex-wrap gap-6 text-sm">
          <span className="text-[var(--muted)]">
            {t("luckyColorLabel")}: <strong className="font-medium text-[var(--foreground)]">{profile.lucky.color[lang]}</strong>
          </span>
          <span className="text-[var(--muted)]">
            {t("luckyNumberLabel")}: <strong className="font-medium text-[var(--foreground)]">{profile.lucky.number}</strong>
          </span>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/horoscope/${id}`}
          className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
        >
          {ui.dailyLink}
        </Link>
        <Link
          href={`/horoscope/weekly/${id}`}
          className="rounded-full border border-[var(--border-subtle)] px-6 py-3 text-sm text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
        >
          {fillSignCopy(signCopy.switchToWeekly, { sign: names(id) })}
        </Link>
        <Link
          href={`/horoscope/monthly/${id}`}
          className="rounded-full border border-[var(--border-subtle)] px-6 py-3 text-sm text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
        >
          {fillSignCopy(signCopy.switchToMonthly, { sign: names(id) })}
        </Link>
        <Link
          href="/birth-chart"
          className="rounded-full border border-[var(--border-subtle)] px-6 py-3 text-sm text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
        >
          {ui.chartLink}
        </Link>
      </div>

      <section className="mt-12" aria-labelledby="all-signs-heading">
        <h2 id="all-signs-heading" className="text-base font-semibold text-[var(--accent)]">
          {t("title")}
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ZODIAC_ORDER.filter((item) => item !== id).map((item) => (
            <Link
              key={item}
              href={`/zodiac/${item}`}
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

      <section className="mt-12" aria-labelledby="pairings-heading">
        <h2 id="pairings-heading" className="text-base font-semibold text-[var(--accent)]">
          {lang === "zh" ? `${names(id)}与其他星座的配对` : `${names(id)} paired with the other signs`}
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {getPairsForSign(id).map((pairId) => {
            const other = (pairId.startsWith(`${id}-`) ? pairId.slice(id.length + 1) : pairId.slice(0, -id.length - 1)) as ZodiacSignId;
            return (
              <Link
                key={pairId}
                href={`/compatibility/${pairId}`}
                className="card-hover flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-sm"
              >
                <span className="text-2xl text-[var(--accent)]" aria-hidden="true">
                  {ZODIAC_PROFILES[other].glyph}
                </span>
                <span>
                  <span className="block font-medium">
                    {lang === "zh" ? `${names(id)}与${names(other)}` : `${names(id)} & ${names(other)}`}
                  </span>
                  <span className="block text-[11px] text-[var(--muted)]">
                    {ZODIAC_PROFILES[other].dateRange[lang]}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
        <Link
          href="/compatibility/pairs"
          className="mt-4 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline"
        >
          {lang === "zh" ? "→ 查看全部 66 组配对" : "→ Browse all 66 sign pairings"}
        </Link>
      </section>

      <section className="mt-12" aria-labelledby="placements-heading">
        <h2 id="placements-heading" className="text-base font-semibold text-[var(--accent)]">
          {lang === "zh" ? `太阳、月亮、金星、火星落${names(id)}座` : `Sun, Moon, Venus & Mars in ${names(id)}`}
        </h2>
        <p className="mt-2 text-xs text-[var(--muted)]">
          {lang === "zh" ? "同一星座下四颗行星各自不同的主题，只是星盘的一层。" : "Four different planetary themes sharing one sign — each only one layer of a chart."}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {getPlacementsForSign(id).map((placementId) => {
            const planet = placementId.split("-")[0] as keyof typeof PLANET_META;
            const pm = PLANET_META[planet];
            return (
              <Link
                key={placementId}
                href={`/planets/${placementId}`}
                className="card-hover flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-xs"
              >
                <span className="text-xl text-[var(--accent)]" aria-hidden="true">{pm.glyph}</span>
                <span className="text-[var(--foreground)]">
                  {lang === "zh" ? `${t(`planetNames.${pm.key}`)}落${names(id)}座` : `${t(`planetNames.${pm.key}`)} in ${names(id)}`}
                </span>
              </Link>
            );
          })}
        </div>
        <Link
          href="/planets"
          className="mt-4 inline-flex min-h-11 items-center text-xs text-[var(--accent)] hover:underline"
        >
          {lang === "zh" ? "→ 查看全部 48 篇行星落座指南" : "→ Browse all 48 planet-in-sign guides"}
        </Link>
      </section>

      <p className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-xs leading-6 text-[var(--muted)]">
        {t("disclaimer")}
      </p>
    </main>
    </>
  );
}
