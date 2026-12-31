import React from "react";
import { Link } from "@/i18n/navigation";
import { TrackedToolLink, isToolHref } from "./TrackedToolLink";

/** Renders the small Markdown subset used by journal drafts without raw HTML. */
function inline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(<strong key={key++} className="font-semibold text-[var(--foreground)]">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      nodes.push(<code key={key++} className="rounded bg-[var(--surface-raised)] px-1.5 py-0.5 text-xs text-[var(--accent-soft)]">{token.slice(1, -1)}</code>);
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link && (link[2].startsWith("/") || link[2].startsWith("#"))) {
        nodes.push(isToolHref(link[2])
          ? <TrackedToolLink key={key++} href={link[2]} className="text-[var(--accent)] hover:underline">{link[1]}</TrackedToolLink>
          : <Link key={key++} href={link[2]} className="text-[var(--accent)] hover:underline">{link[1]}</Link>);
      } else if (link) {
        nodes.push(link[1]);
      }
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function JournalBody({ body }: { body: string }) {
  const lines = body.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(
        <h2 key={key++} className="mt-9 text-lg font-semibold text-[var(--accent)] sm:text-xl">
          {inline(line.slice(3))}
        </h2>
      );
      i++;
      continue;
    }
    if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) quote.push(lines[i++].slice(2));
      blocks.push(
        <blockquote key={key++} className="mt-6 rounded-xl border-l-2 border-[var(--accent)] bg-[var(--surface-raised)] px-4 py-3 text-xs leading-6 text-[var(--muted)]">
          {quote.map((q, idx) => <p key={idx}>{inline(q)}</p>)}
        </blockquote>
      );
      continue;
    }
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) items.push(lines[i++].slice(2));
      blocks.push(
        <ul key={key++} className="mt-4 space-y-2.5 pl-5 text-sm leading-7 text-[var(--muted)] list-disc marker:text-[var(--accent)]">
          {items.map((item, idx) => <li key={idx}>{inline(item)}</li>)}
        </ul>
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !lines[i].startsWith("## ") && !lines[i].startsWith("- ") && !lines[i].startsWith("> ")) {
      para.push(lines[i++]);
    }
    blocks.push(
      <p key={key++} className="mt-4 text-sm leading-8 text-[var(--foreground)]/90">
        {inline(para.join(" "))}
      </p>
    );
  }

  return <div className="mt-2">{blocks}</div>;
}
