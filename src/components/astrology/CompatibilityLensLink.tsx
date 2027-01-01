import { Link } from "@/i18n/navigation";
import {
  COMPATIBILITY_LENS_CAMPAIGN,
  COMPATIBILITY_LENS_COPY,
  compatibilityLensHref,
} from "@/features/compatibility/lens-copy";
import type { Locale } from "@/types";

/** One reusable organic link to the two-person compatibility tool. */
export function CompatibilityLensLink({
  locale,
  campaign = COMPATIBILITY_LENS_CAMPAIGN,
  compact = false,
  className = "",
}: {
  locale: Locale;
  campaign?: string;
  compact?: boolean;
  className?: string;
}) {
  const copy = COMPATIBILITY_LENS_COPY[locale];
  return (
    <Link
      href={compatibilityLensHref(campaign)}
      data-compatibility-lens={campaign}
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
