import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("Terms");
  return pageMetadata({ locale, path: "/terms", title: t("title"), description: t("intro") });
}

const SECTIONS = [
  "nature",
  "ownership",
  "yourContent",
  "aiBoundary",
  "thirdParty",
  "trademarks",
  "acceptableUse",
  "changes",
] as const;

export default async function TermsPage() {
  const t = await getTranslations("Terms");
  const footer = await getTranslations("Footer");

  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{t("eyebrow")}</p>
      <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{t("intro")}</p>
      <p className="mt-2 text-xs text-[var(--muted)]">{t("version")}</p>

      <div className="mt-10 space-y-8">
        {SECTIONS.map((key) => (
          <section key={key} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--accent-soft)]">{t(`sections.${key}.title`)}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{t(`sections.${key}.body`)}</p>
          </section>
        ))}

        <p className="text-xs text-[var(--muted)]">
          <Link href="/privacy" className="inline-flex min-h-11 items-center text-[var(--accent-soft)] hover:text-[var(--accent)]">
            {footer("privacy")}
          </Link>
        </p>
      </div>
    </main>
  );
}
