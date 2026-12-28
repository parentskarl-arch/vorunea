import { useTranslations } from "next-intl";
import type { ZodiacSignId } from "@/types";

const SIGNS: Array<{ id: ZodiacSignId; glyph: string; dates: string }> = [
  { id: "aries", glyph: "♈", dates: "03.21 – 04.19" },
  { id: "taurus", glyph: "♉", dates: "04.20 – 05.20" },
  { id: "gemini", glyph: "♊", dates: "05.21 – 06.21" },
  { id: "cancer", glyph: "♋", dates: "06.22 – 07.22" },
  { id: "leo", glyph: "♌", dates: "07.23 – 08.22" },
  { id: "virgo", glyph: "♍", dates: "08.23 – 09.22" },
  { id: "libra", glyph: "♎", dates: "09.23 – 10.23" },
  { id: "scorpio", glyph: "♏", dates: "10.24 – 11.22" },
  { id: "sagittarius", glyph: "♐", dates: "11.23 – 12.21" },
  { id: "capricorn", glyph: "♑", dates: "12.22 – 01.19" },
  { id: "aquarius", glyph: "♒", dates: "01.20 – 02.18" },
  { id: "pisces", glyph: "♓", dates: "02.19 – 03.20" },
];

export function ZodiacStrip() {
  const t = useTranslations("Zodiac.names");

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {SIGNS.map((sign) => (
        <div
          key={sign.id}
          className="card-hover rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-center"
        >
          <div className="text-3xl text-[var(--accent)]">{sign.glyph}</div>
          <p className="mt-2 text-sm font-medium">{t(sign.id)}</p>
          <p className="mt-1 text-[11px] text-[var(--muted)]">{sign.dates}</p>
        </div>
      ))}
    </div>
  );
}
