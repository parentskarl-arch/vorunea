import { Link } from "@/i18n/navigation";
import { CAREER_LENS_CAMPAIGN, CAREER_LENS_COPY, careerLensHref } from "@/features/career/lens-copy";
import type { Locale } from "@/types";

/** One reusable organic link to the career view on the birth-chart result page. */
export function CareerLensLink({
  locale,
  campaign = CAREER_LENS_CAMPAIGN,
  compact = false,
  className = "",
}: {
  locale: Locale;
  campaign?: string;
  compact?: boolean;
  className?: string;
}) {
  const copy = CAREER_LENS_COPY[locale];
  return (
    <Link
      href={careerLensHref(campaign)}
      data-career-lens={campaign}
      className={`card-hover block rounded-2xl border border-[var(--accent)]/35 bg-[var(--surface-raised)] ${
        compact ? "p-5" : "p-6 sm:p-7"
      } ${className}`}
    >
      <p className="text-[10px] tracking-[0.28em] text-[var(--accent)]">{copy.eyebrow}</p>
      <h3 className="mt-2 text-lg font-semibold">{copy.title}</h3>
      {!compact && <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{copy.body}</p>}
      <span className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-[#0b0f1e]">
        {copy.cta}
      </span>
    </Link>
  );
}
