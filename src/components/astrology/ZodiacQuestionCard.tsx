"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { ZODIAC_QUESTIONS, ZODIAC_QUESTION_UI } from "@/features/zodiac/questions";
import { queuePendingQuestion } from "@/lib/pending-question";
import { copyText } from "@/lib/web-share";
import type { Locale, ZodiacSignId } from "@/types";

interface ZodiacQuestionCardProps {
  sign: ZodiacSignId;
  locale: Locale;
  signName: string;
}

export function ZodiacQuestionCard({ sign, locale, signName }: ZodiacQuestionCardProps) {
  const q = ZODIAC_QUESTIONS[sign][locale];
  const ui = ZODIAC_QUESTION_UI[locale];
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `https://vorunea.com/${locale}/zodiac`;
    const ok = await copyText(`${ui.shareLine}\n${url}`);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3200);
    } else {
      setCopied(false);
    }
  }

  return (
    <section className="rounded-3xl border border-[var(--accent)]/35 bg-[var(--surface)] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs tracking-[0.25em] text-[var(--accent)]">{ui.detailEyebrow}</p>
        <p className="text-[11px] text-[var(--muted)]">{signName}</p>
      </div>

      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{q.listQuestion}</p>
      <p className="mt-4 text-xl font-semibold leading-9 text-[var(--foreground)] sm:text-2xl">
        {q.firstLine}
      </p>
      <p className="mt-3 text-xs leading-6 text-[var(--muted)]">{ui.detailHint}</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href="/ai-astrologer"
          onClick={() => queuePendingQuestion(q.aiQuestion)}
          className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[#0b0f1e] transition-colors hover:bg-[var(--accent-soft)]"
        >
          {ui.aiAction}
        </Link>
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-11 rounded-full border border-[var(--border-subtle)] px-5 py-2 text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
        >
          {copied ? ui.shareCopied : ui.copyShare}
        </button>
      </div>
    </section>
  );
}
