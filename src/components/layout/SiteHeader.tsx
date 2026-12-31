"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { JOURNAL_COPY } from "@/features/journal/copy";
import type { Locale } from "@/types";
import { LocaleSwitcher } from "./LocaleSwitcher";

const NAV_ITEMS = [
  { key: "home", href: "/" },
  { key: "horoscope", href: "/horoscope" },
  { key: "dailyDraw", href: "/daily-draw" },
  { key: "birthChart", href: "/birth-chart" },
  { key: "aiAstrologer", href: "/ai-astrologer" },
  { key: "compatibility", href: "/compatibility" },
  { key: "zodiac", href: "/zodiac" },
  { key: "journal", href: "/journal" },
] as const;

export function SiteHeader() {
  const t = useTranslations("Nav");
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const lang: Locale = locale === "zh" ? "zh" : "en";
  const navLabel = (key: string) => key === "journal" ? JOURNAL_COPY[lang].navJournal : t(key);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile sheet whenever the route changes (adjusted during render
  // per React guidance instead of a setState-in-effect).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (menuOpen) setMenuOpen(false);
  }

  const homeHref = `/${locale}`;
  const isHome = pathname === homeHref || pathname === `/${locale}/`;
  const showBack = !isHome;

  function goBack() {
    setMenuOpen(false);
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(homeHref);
    }
  }

  return (
    <header className="relative z-10 border-b border-[var(--border-subtle)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              type="button"
              onClick={goBack}
              aria-label={t("back")}
              className="-my-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] text-base text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
            >
              ←
            </button>
          )}
          <Link href="/" className="-my-2 flex min-h-11 items-center gap-2.5">
            <Image src="/brand/logo.svg" alt="" width={26} height={26} />
            <span className="text-sm font-semibold tracking-[0.35em] text-[var(--accent-soft)]">
              {t("brand")}
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-6 text-sm text-[var(--muted)] lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link key={item.key} href={item.href} className="hover:text-[var(--accent)] transition-colors">
              {navLabel(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Suspense fallback={<span className="inline-flex min-h-11 items-center text-xs text-[var(--muted)]">EN / 中文</span>}>
            <LocaleSwitcher />
          </Suspense>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t("menu")}
            aria-expanded={menuOpen}
            className="-my-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--muted)] transition-colors hover:text-[var(--accent)] lg:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-[var(--border-subtle)] bg-[var(--surface)] lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col px-5 py-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="-mx-2 flex min-h-11 items-center border-b border-[var(--border-subtle)] px-2 text-sm text-[var(--muted)] last:border-none hover:text-[var(--accent)]"
              >
                {navLabel(item.key)}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
