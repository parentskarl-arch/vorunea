import type { ZodiacSignId } from "@/types";

/**
 * Device-local "my sign" preference for the daily horoscope.
 *
 * Only a public sign id is stored (never birth data), it stays in this browser,
 * and it exists purely to bring that sign's card to the front next time.
 */
export const SIGN_PREF_KEY = "vorunea.sign.v1";

/** Kept in zodiac order; a verification script asserts it matches ZODIAC_ORDER. */
export const KNOWN_SIGNS: readonly ZodiacSignId[] = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
];

export function isKnownSign(value: unknown): value is ZodiacSignId {
  return typeof value === "string" && (KNOWN_SIGNS as readonly string[]).includes(value);
}

export function readStoredSign(): ZodiacSignId | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SIGN_PREF_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const candidate =
      typeof parsed === "string"
        ? parsed
        : parsed && typeof parsed === "object" && "sign" in parsed
          ? (parsed as { sign?: unknown }).sign
          : null;
    return isKnownSign(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function writeStoredSign(sign: ZodiacSignId): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SIGN_PREF_KEY, JSON.stringify({ sign }));
  } catch {
    // Storage may be unavailable (private mode); the page still works per visit.
  }
}

export const SIGN_EVENT = "vorunea:sign-change";

export function notifySignChange(sign: ZodiacSignId | null): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ZodiacSignId | null>(SIGN_EVENT, { detail: sign }));
}

export function onSignChange(handler: (sign: ZodiacSignId | null) => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const listener = (event: Event) => {
    handler((event as CustomEvent<ZodiacSignId | null>).detail ?? null);
  };
  window.addEventListener(SIGN_EVENT, listener);
  return () => window.removeEventListener(SIGN_EVENT, listener);
}

/** Keeps the URL shareable (`?sign=aries`) without a navigation or scroll jump. */
export function replaceSignParam(sign: ZodiacSignId | null): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    if (sign) url.searchParams.set("sign", sign);
    else url.searchParams.delete("sign");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  } catch {
    // History may be unavailable in embedded webviews; selection still works.
  }
}
