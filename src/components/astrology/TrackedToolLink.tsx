"use client";

import type { ComponentProps, MouseEvent } from "react";
import { Link } from "@/i18n/navigation";
import { trackEvent } from "@/lib/analytics";

const TOOL_PREFIXES = [
  "/birth-chart",
  "/compatibility",
  "/daily-draw",
  "/horoscope",
  "/ai-astrologer",
  "/start",
];

/** Recognizes tool links with or without a locale prefix, without sending the URL. */
export function isToolHref(href: string): boolean {
  const clean = href.replace(/^\/(zh|en)(?=\/)/, "");
  return TOOL_PREFIXES.some((p) => clean === p || clean.startsWith(`${p}/`));
}

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** Content-to-tool CTA that records an anonymous aggregate click, never the article slug. */
export function TrackedToolLink({ href, onClick, children, ...rest }: Props) {
  return (
    <Link
      href={href}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        if (isToolHref(href)) trackEvent("article_to_tool_click");
        onClick?.(event);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
