import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";
import { PAIR_IDS } from "@/features/compatibility/pairs";
import type { Locale, ZodiacSignId } from "@/types";
import { pageMetadata } from "@/lib/seo";

const HUB_UI = {
  en: {
    eyebrow: "SIGN PAIRINGS",
    heading: "All 66 Sun-Sign Pairings",
    intro: "Browse every pairing of the twelve Sun signs. Each page looks at what tends to click, where pacing differs, and one concrete thing to try together — written from the signs' published profiles, never as a forecast.",
    cta: "Compute a real two-chart synastry",
    disclaimer: "Sun-sign pairings are editorial cultural content for entertainment and self-exploration only, not predictions about relationships, marriage or breakups.",
  },
  zh: {
    eyebrow: "星座配对",
    heading: "66 组太阳星座配对全览",
    intro: "十二个太阳星座两两组合，共 66 组。每一页分别写清容易合拍的地方、节奏差异与一件可以一起试的小事；内容来自星座原型特质，不做关系预测。",
    cta: "用两张真实星盘计算合盘",
    disclaimer: "太阳星座配对属于编辑性文化内容，仅供娱乐与自我探索，不预测关系结果、婚姻或分手。",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/compatibility/pairs", title: "", description: "" });
}

export default async function SignPairsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const ui = HUB_UI[lang];
  const names = await getTranslations("Zodiac.names");

  return (
    <>
      <BreadcrumbJsonLd path="/compatibility/pairs" />
      <main className="mx-auto max-w-5xl px-5 pb-14 pt-8">
        <header className="text-center">
          <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{ui.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{ui.heading}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">{ui.intro}</p>
          <Link
            href="/compatibility"
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {ui.cta}
          </Link>
        </header>

        <div className="mt-12 space-y-8">
          {ZODIAC_ORDER.map((sign) => {
            const first = sign as ZodiacSignId;
            const pairs = PAIR_IDS.filter((id) => id.startsWith(`${first}-`));
            return (
              <section key={sign} aria-labelledby={`pairs-${sign}`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl text-[var(--accent)]" aria-hidden="true">
                    {ZODIAC_PROFILES[first].glyph}
                  </span>
                  <h2 id={`pairs-${sign}`} className="text-lg font-semibold">
                    {names(first)}
                  </h2>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {pairs.map((id) => {
                    const [, second] = id.split("-");
                    const other = second as ZodiacSignId;
                    return (
                      <Link
                        key={id}
                        href={`/compatibility/${id}`}
                        className="card-hover flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-sm"
                      >
                        <span className="text-2xl text-[var(--accent)]" aria-hidden="true">
                          {ZODIAC_PROFILES[other].glyph}
                        </span>
                        <span>
                          <span className="block font-medium">
                            {lang === "zh" ? `${names(first)}与${names(other)}` : `${names(first)} & ${names(other)}`}
                          </span>
                          <span className="block text-[11px] text-[var(--muted)]">
                            {ZODIAC_PROFILES[other].dateRange[lang]}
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
