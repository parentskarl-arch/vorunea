import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH, type QrGeometry } from "./share-card";

export interface PngAsset {
  blob: Blob;
  /** Base64 PNG (1080x1920, lossless). Kept for File/share-sheet use on phones. */
  dataUrl: string;
  /**
   * Compressed JPEG (1080x1920) shown as the on-screen preview and used for
   * data: URL downloads. Deliberately far smaller than the PNG data URL
   * (~350K vs ~1.2M chars) because some mobile browsers (Huawei Browser on
   * HarmonyOS) silently refuse to save a base64 image once its data URL
   * crosses ~1 MB, and huge data: URLs break anchor downloads on ArkWeb.
   */
  previewDataUrl: string;
}

const PREVIEW_JPEG_QUALITY = 0.93;

/**
 * Composite the share-card QR straight onto the canvas. The card SVG carries
 * the same QR as one long path, but some mobile WebViews drop long SVG paths
 * when rasterising, so the modules are drawn again at integer pixel
 * coordinates: the QR is then guaranteed to exist in the PNG on every engine.
 */
function paintQr(ctx: CanvasRenderingContext2D, g: QrGeometry): void {
  ctx.save();
  const { tileX: x, tileY: y, tileSize: s, tileRadius: r } = g;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + s - r, y);
  ctx.quadraticCurveTo(x + s, y, x + s, y + r);
  ctx.lineTo(x + s, y + s - r);
  ctx.quadraticCurveTo(x + s, y + s, x + s - r, y + s);
  ctx.lineTo(x + r, y + s);
  ctx.quadraticCurveTo(x, y + s, x, y + s - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0A0E1E";
  for (let row = 0; row < g.count; row += 1) {
    for (let col = 0; col < g.count; col += 1) {
      if (g.modules[row * g.count + col]) {
        ctx.fillRect(g.originX + col * g.cell, g.originY + row * g.cell, g.cell, g.cell);
      }
    }
  }
  ctx.restore();
}

/** Rasterize a self-contained SVG string to a 1080x1920 PNG blob + PNG data URL + compact JPEG preview. */
export async function svgToPngAsset(svg: string, qr?: QrGeometry): Promise<PngAsset> {
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.decoding = "sync";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("SVG image failed to load"));
      img.src = svgUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = SHARE_CARD_WIDTH;
    canvas.height = SHARE_CARD_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.drawImage(img, 0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);
    if (qr) paintQr(ctx, qr);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (!blob) throw new Error("PNG encoding failed");
    const dataUrl = canvas.toDataURL("image/png");
    if (!dataUrl.startsWith("data:image/png")) throw new Error("PNG data URL unavailable");
    const previewDataUrl = canvas.toDataURL("image/jpeg", PREVIEW_JPEG_QUALITY);
    if (!previewDataUrl.startsWith("data:image/jpeg")) throw new Error("JPEG preview unavailable");
    return { blob, dataUrl, previewDataUrl };
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

/** Rasterize a self-contained SVG string to a 1080x1920 PNG Blob in the browser. */
export async function svgToPngBlob(svg: string): Promise<Blob> {
  const { blob } = await svgToPngAsset(svg);
  return blob;
}

/** Privacy-safe filename: never includes birth date, time or place. */
export function shareFileName(locale: "en" | "zh"): string {
  return locale === "zh" ? "Vorunea-出生星盘.png" : "Vorunea-birth-chart.png";
}

export function compatibilityFileName(locale: "en" | "zh"): string {
  return locale === "zh" ? "Vorunea-爱情合盘.png" : "Vorunea-compatibility.png";
}

export function dailyDrawFileName(locale: "en" | "zh"): string {
  return locale === "zh" ? "Vorunea-今日星签.png" : "Vorunea-daily-draw.png";
}

export function chartAwardFileName(locale: "en" | "zh"): string {
  return locale === "zh" ? "Vorunea-朋友颁的奖.png" : "Vorunea-friend-award.png";
}

/** Same base name with a .jpg extension, for the compact JPEG preview asset. */
export function jpegFileName(pngName: string): string {
  return pngName.replace(/\.png$/i, ".jpg");
}

export function triggerPngDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Keep the object URL alive long enough for iOS Safari / WeChat to start the save.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Download straight from a data: URL. Used on touch devices (Android /
 * HarmonyOS) where blob: downloads are silently ignored by some browsers,
 * notably Huawei Browser on HarmonyOS (ArkWeb). Must be called inside the
 * click handler (no awaits before it) so the user gesture is still active.
 */
export function triggerDataUrlDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Phones and tablets (including iPadOS, which reports a Macintosh UA) cannot
 * put a downloaded file into the photo library: it lands in Files/Downloads.
 * They need the long-press preview or the native share sheet instead.
 */
export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod|Android|HarmonyOS|OpenHarmony|ArkWeb|HuaweiBrowser/i.test(ua)) return true;
  if (/Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1) return true;
  return typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
}

/** iPhone / iPad (iPadOS reports a Macintosh UA with touch points). */
export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1;
}

/**
 * In-app webviews (WeChat, QQ, Weibo…) often expose a fake or no-op share
 * sheet and block blob downloads, so the only reliable way to reach the album
 * is a long-press on the image itself.
 */
export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /MicroMessenger|QQ\/|Weibo|AlipayClient|DingTalk|FBAN|FBAV|Instagram/i.test(ua);
}

export interface ShareSupport {
  canShareFiles: boolean;
  canShareText: boolean;
}

export function detectShareSupport(fileName: string): ShareSupport {
  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean };
  if (typeof nav.share !== "function") return { canShareFiles: false, canShareText: false };
  try {
    const file = new File([new Uint8Array([0])], fileName, { type: "image/png" });
    const canShareFiles = typeof nav.canShare === "function" && nav.canShare({ files: [file] });
    return { canShareFiles, canShareText: true };
  } catch {
    return { canShareFiles: false, canShareText: true };
  }
}

/** Share the PNG via Web Share API when supported; otherwise fall back to text/URL or false. */
export async function sharePng(
  blob: Blob,
  fileName: string,
  title: string,
  text: string,
  url: string
): Promise<"files" | "text" | "unsupported" | "cancelled"> {
  const support = detectShareSupport(fileName);
  if (!support.canShareText) return "unsupported";
  try {
    if (support.canShareFiles) {
      const file = new File([blob], fileName, { type: "image/png" });
      try {
        await navigator.share({ files: [file], title, text });
        return "files";
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
        // Some iOS builds reject a payload that mixes files with text/title;
        // retry with the file alone before giving up.
        await navigator.share({ files: [file] });
        return "files";
      }
    }
    await navigator.share({ title, text, url });
    return "text";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
    return "unsupported";
  }
}
