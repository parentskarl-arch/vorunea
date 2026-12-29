import { Suspense } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./LocaleSwitcher";

export function SiteHeader() {
  const t = useTranslations("Nav");

  return (
    <header className="relative z-10 border-b border-[var(--border-subtle)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="-my-2 flex min-h-11 items-center gap-2.5">
          <Image src="/brand/logo.svg" alt="" width={26} height={26} />
          <span className="text-sm font-semibold tracking-[0.35em] text-[var(--accent-soft)]">
            {t("brand")}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-[var(--muted)] lg:flex">
          <Link href="/" className="hover:text-[var(--accent)] transition-colors">{t("home")}</Link>
          <Link href="/horoscope" className="hover:text-[var(--accent)] transition-colors">{t("horoscope")}</Link>
          <Link href="/daily-draw" className="hover:text-[var(--accent)] transition-colors">{t("dailyDraw")}</Link>
          <Link href="/birth-chart" className="hover:text-[var(--accent)] transition-colors">{t("birthChart")}</Link>
          <Link href="/ai-astrologer" className="hover:text-[var(--accent)] transition-colors">{t("aiAstrologer")}</Link>
          <Link href="/compatibility" className="hover:text-[var(--accent)] transition-colors">{t("compatibility")}</Link>
          <Link href="/zodiac" className="hover:text-[var(--accent)] transition-colors">{t("zodiac")}</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Suspense fallback={<span className="inline-flex min-h-11 items-center text-xs text-[var(--muted)]">EN / 中文</span>}>
            <LocaleSwitcher />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
