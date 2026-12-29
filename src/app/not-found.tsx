import { Suspense } from "react";
import { headers } from "next/headers";
import en from "../../messages/en.json";
import zh from "../../messages/zh.json";

function NotFoundView({ lang }: { lang: "en" | "zh" }) {
  const t = (lang === "zh" ? zh : en).System;
  const home = `/${lang}`;

  return (
    <main className="cosmic-sky mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 py-16 text-center text-[var(--foreground)]">
      <p className="text-3xl text-[var(--accent)]" aria-hidden="true">✧</p>
      <h1 className="mt-5 text-2xl font-semibold sm:text-3xl">{t.notFoundTitle}</h1>
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{t.notFoundBody}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a
          href={home}
          className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[#0b0f1e]"
        >
          {t.goHome}
        </a>
        <a
          href={`${home}/birth-chart`}
          className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-6 text-sm"
        >
          {lang === "zh" ? "出生星盘" : "Birth chart"}
        </a>
      </div>
    </main>
  );
}

async function LocalizedNotFound() {
  const h = await headers();
  const pathname = h.get("x-astra-pathname") ?? "";
  const lang = pathname === "/zh" || pathname.startsWith("/zh/") ? "zh" : "en";
  return <NotFoundView lang={lang} />;
}

/** Localized 404 for unmatched routes outside [locale], keyed by proxy pathname header. */
export default function RootNotFound() {
  return (
    <Suspense
      fallback={
        <main className="cosmic-sky flex min-h-screen items-center justify-center text-3xl text-[var(--accent)]">
          ✧
        </main>
      }
    >
      <LocalizedNotFound />
    </Suspense>
  );
}
