import { getTranslations } from "next-intl/server";
import { PrivacyControls } from "@/components/astrology/PrivacyControls";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("Privacy");
  return pageMetadata({ locale, path: "/privacy", title: t("title"), description: t("intro") });
}

const SECTIONS = [
  "overview",
  "birthDetails",
  "calculation",
  "aiProcessing",
  "sharing",
  "analytics",
  "rights",
  "points",
  "disclaimer",
] as const;

export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");

  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <p className="text-xs tracking-[0.3em] text-[var(--accent)]">{t("eyebrow")}</p>
      <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{t("intro")}</p>

      <div className="mt-10 space-y-8">
        {SECTIONS.map((key) => (
          <section key={key} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--accent-soft)]">{t(`sections.${key}.title`)}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{t(`sections.${key}.body`)}</p>
          </section>
        ))}

        <PrivacyControls />
      </div>
    </main>
  );
}
