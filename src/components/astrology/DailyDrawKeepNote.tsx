"use client";

import { useState } from "react";
import { KEEP_NOTE_UI } from "@/features/daily-draw/keep-note";
import { copyText } from "@/lib/web-share";
import type { Locale } from "@/types";

interface DailyDrawKeepNoteProps {
  locale: Locale;
}

export function DailyDrawKeepNote({ locale }: DailyDrawKeepNoteProps) {
  const ui = KEEP_NOTE_UI[locale];
  const [choice, setChoice] = useState<"self" | "friend" | null>(null);
  const [copied, setCopied] = useState(false);

  async function pickFriend() {
    setChoice("friend");
    const url = `https://vorunea.com/${locale}/daily-draw`;
    const ok = await copyText(`${ui.friendInvite}\n${url}`);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3200);
    }
  }

  return (
    <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4">
      <p className="text-xs font-medium text-[var(--accent-soft)]">{ui.title}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setChoice("self")}
          aria-pressed={choice === "self"}
          className={`min-h-11 rounded-full border px-4 py-2 text-xs transition-colors ${
            choice === "self"
              ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-soft)]"
              : "border-[var(--border-subtle)] text-[var(--accent-soft)] hover:border-[var(--accent)]"
          }`}
        >
          {ui.self}
        </button>
        <button
          type="button"
          onClick={pickFriend}
          aria-pressed={choice === "friend"}
          className={`min-h-11 rounded-full border px-4 py-2 text-xs transition-colors ${
            choice === "friend"
              ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-soft)]"
              : "border-[var(--border-subtle)] text-[var(--accent-soft)] hover:border-[var(--accent)]"
          }`}
        >
          {ui.friend}
        </button>
      </div>
      {choice === "self" && (
        <p className="mt-3 text-sm leading-7 text-[var(--foreground)]">{ui.selfReply}</p>
      )}
      {choice === "friend" && (
        <div className="mt-3 space-y-2">
          <p className="text-sm leading-7 text-[var(--foreground)]">「{ui.friendInvite}」</p>
          <p className="text-xs leading-6 text-[var(--muted)]">
            {copied ? ui.copied : ui.friendReply}
          </p>
        </div>
      )}
    </div>
  );
}
