import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./LocaleSwitcher";

export function SiteHeader() {
  const t = useTranslations("Nav");

  return (
    <header className="relative z-10 border-b border-[var(--border-subtle)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/brand/logo.svg" alt="" width={26} height={26} />
          <span className="text-sm font-semibold tracking-[0.35em] text-[var(--accent-soft)]">
            {t("brand")}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-[var(--muted)] md:flex">
          <Link href="/" className="hover:text-[var(--accent)] transition-colors">{t("home")}</Link>
          <Link href="/horoscope" className="hover:text-[var(--accent)] transition-colors">{t("horoscope")}</Link>
          <Link href="/birth-chart" className="hover:text-[var(--accent)] transition-colors">{t("birthChart")}</Link>
          <Link href="/zodiac" className="hover:text-[var(--accent)] transition-colors">{t("zodiac")}</Link>
        </nav>

        <div className="flex items-center gap-3">
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}
