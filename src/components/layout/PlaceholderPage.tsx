import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function PlaceholderPage({ title }: { title: string }) {
  const t = await getTranslations("PlaceholderPage");

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-5 text-center">
      <p className="text-xs tracking-[0.35em] text-[var(--accent)]">Vorunea</p>
      <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mt-4 text-sm text-[var(--muted)]">{t("comingSoon")}</p>
      <Link
        href="/"
        className="mt-8 rounded-full border border-[var(--border-subtle)] px-6 py-3 text-sm text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
      >
        {t("backHome")}
      </Link>
    </main>
  );
}
