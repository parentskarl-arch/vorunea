import { getTranslations } from "next-intl/server";
import { CompatibilityForm } from "@/components/astrology/CompatibilityForm";

export default async function CompatibilityPage() {
  const t = await getTranslations("CompatibilityPage");

  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <div className="mb-10 text-center">
        <p className="text-xs tracking-[0.35em] text-[var(--accent)]">ASTRA · LOVE COMPATIBILITY</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          {t("subtitle")}
        </p>
      </div>
      <CompatibilityForm />
    </main>
  );
}
