import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import { PLANETS, PLANET_META, getPlacementsForPlanet } from "@/features/planets/placements";
import type { Locale, ZodiacSignId } from "@/types";
import { pageMetadata } from "@/lib/seo";

const HUB_UI = {
  en: {
    eyebrow: "PLANET IN SIGN",
    heading: "Sun, Moon, Venus & Mars Through the 12 Signs",
    intro: "48 plain-language guides to how each of the four most personal planets expresses itself in every zodiac sign. Each page separates the everyday texture from the common blind spot and offers one small thing to try. No predictions — only one layer of a real chart.",
    cta: "Calculate your real birth chart",
    disclaimer: "Editorial astrology content for entertainment and self-exploration only; it is not advice and makes no prediction. A single placement never describes a whole chart.",
  },
  zh: {
    eyebrow: "行星落座",
    heading: "太阳、月亮、金星、火星 × 十二星座",
    intro: "四颗最贴身的行星落在十二个星座里，共 48 篇入门指南。每篇分别写清日常呈现、常见盲点和一件可以试的小事；不做预测，只讲星盘中的一层。",
    cta: "计算我的真实出生星盘",
    disclaimer: "以上为编辑性占星内容，仅供娱乐与自我探索，不构成建议，也不作任何预测。单一落座不等于整张星盘。",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/planets", title: "", description: "" });
}

export default async function PlanetsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const ui = HUB_UI[lang];
  const names = await getTranslations("Zodiac.names");
  const zp = await getTranslations("ZodiacPage");

  return (
    <>
      <BreadcrumbJsonLd path="/planets" />
      <main className="mx-auto max-w-5xl px-5 pb-14 pt-8">
        <header className="text-center">
          <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{ui.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{ui.heading}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">{ui.intro}</p>
          <Link
            href="/birth-chart"
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {ui.cta}
          </Link>
        </header>

        <div className="mt-12 space-y-10">
          {PLANETS.map((planet) => {
            const meta = PLANET_META[planet];
            const planetName = zp(`planetNames.${meta.key}`);
            return (
              <section key={planet} aria-labelledby={`planet-${planet}`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl text-[var(--accent)]" aria-hidden="true">{meta.glyph}</span>
                  <div>
                    <h2 id={`planet-${planet}`} className="text-lg font-semibold">{planetName}</h2>
                    <p className="text-xs text-[var(--muted)]">{meta[lang].theme}</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {getPlacementsForPlanet(planet).map((id) => {
                    const sign = id.split("-")[1] as ZodiacSignId;
                    return (
                      <Link
                        key={id}
                        href={`/planets/${id}`}
                        className="card-hover flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-sm"
                      >
                        <span className="text-2xl text-[var(--accent)]" aria-hidden="true">
                          {ZODIAC_PROFILES[sign].glyph}
                        </span>
                        <span>
                          <span className="block font-medium">
                            {lang === "zh" ? `${planetName}落${names(sign)}座` : `${planetName} in ${names(sign)}`}
                          </span>
                          <span className="block text-[11px] text-[var(--muted)]">
                            {ZODIAC_PROFILES[sign].dateRange[lang]}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <p className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-xs leading-6 text-[var(--muted)]">
          {ui.disclaimer}
        </p>
      </main>
    </>
  );
}
