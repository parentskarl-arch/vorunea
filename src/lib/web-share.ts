/**
 * Robust text/URL sharing with a full fallback chain.
 *
 * Mobile browsers vary widely: some expose `navigator.share` but fail at
 * call time (Huawei / Xiaomi / WeChat in-app browsers), some block the async
 * Clipboard API without a permission prompt, and some only allow copying via
 * a user-selected text range. Every step must surface a visible outcome —
 * a silently swallowed error reads to the user as "the button does nothing".
 */

export type ShareOutcome =
  | "shared" // native share sheet completed
  | "cancelled" // user closed the share sheet
  | "copied" // text written to clipboard
  | "manual"; // nothing worked; caller must show selectable text

export function canWebShare(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  return typeof navigator.share === "function" && window.isSecureContext === true;
}

/** Clipboard write with a legacy `execCommand` fallback for locked-down browsers. */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to the legacy path
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    const selection = document.getSelection();
    const saved = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    if (saved && selection) {
      selection.removeAllRanges();
      selection.addRange(saved);
    }
    return ok;
  } catch {
    return false;
  }
}

/**
 * Share text (and optionally a URL) with graceful degradation.
 * Never throws: every failure resolves to "copied" or "manual".
 */
export async function shareOrCopy(data: { title?: string; text: string; url?: string }): Promise<ShareOutcome> {
  if (canWebShare()) {
    try {
      await navigator.share(data);
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
      // Huawei/WeChat browsers may throw NotAllowedError/TypeError at call
      // time even though `share` exists — drop through to clipboard.
    }
  }
  const fullText = data.url && !data.text.includes(data.url) ? `${data.text}\n${data.url}` : data.text;
  if (await copyText(fullText)) return "copied";
  return "manual";
}
