import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export type HoroscopeTab = "daily" | "weekly" | "monthly";

const TABS: Array<{ id: HoroscopeTab; path: string; labelKey: "tabDaily" | "tabWeekly" | "tabMonthly" }> = [
  { id: "daily", path: "/horoscope", labelKey: "tabDaily" },
  { id: "weekly", path: "/horoscope/weekly", labelKey: "tabWeekly" },
  { id: "monthly", path: "/horoscope/monthly", labelKey: "tabMonthly" },
];

export async function HoroscopeTabs({ active }: { active: HoroscopeTab }) {
  const t = await getTranslations("HoroscopePage");
  return (
    <div className="mx-auto mb-8 flex max-w-md flex-wrap justify-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] p-1.5">
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.path}
            aria-current={isActive ? "page" : undefined}
            className={`min-h-11 rounded-full px-5 py-2 text-xs font-medium transition-colors ${
              isActive
                ? "bg-[var(--accent)] text-[#0b0f1e]"
                : "text-[var(--muted)] hover:text-[var(--accent)]"
            }`}
          >
            {t(tab.labelKey)}
          </Link>
        );
      })}
    </div>
  );
}
