import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale, ZodiacSignId } from "@/types";
import { ZODIAC_ORDER } from "@/features/birth-chart/calculator";
import { ZODIAC_PROFILES } from "@/features/zodiac/data";

export async function ZodiacStrip() {
  const t = await getTranslations("Zodiac.names");
  const locale = (await getLocale()) as Locale;
  const lang: Locale = locale === "zh" ? "zh" : "en";

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {ZODIAC_ORDER.map((sign: ZodiacSignId) => {
        const profile = ZODIAC_PROFILES[sign];
        return (
          <Link
            key={sign}
            href={`/zodiac/${sign}`}
            className="card-hover rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-center"
          >
            <div className="text-3xl text-[var(--accent)]">{profile.glyph}</div>
            <p className="mt-2 text-sm font-medium">{t(sign)}</p>
            <p className="mt-1 text-[11px] text-[var(--muted)]">{profile.dateRange[lang]}</p>
          </Link>
        );
      })}
    </div>
  );
}
