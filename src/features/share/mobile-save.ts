import type { Locale } from "@/types";

/**
 * Copy for the mobile save flow. A download link on a phone lands in
 * Files/Downloads rather than the photo library, so on touch devices we show
 * the preview first and explain the ways that actually reach the album:
 * - iOS: the native share sheet (it has a built-in “Save Image” action)
 * - Android: a normal image download, which the gallery picks up
 * - In-app webviews (WeChat…): long-press the preview (a data: URL, so it works)
 */
export interface MobileSaveCopy {
  /** Prominent instruction shown above the preview on touch devices. */
  hint: string;
  /** Label for the primary album button (share sheet on iOS, download elsewhere). */
  album: string;
  /** Notice after the native share sheet opened/completed. */
  shared: string;
  /** Notice after a direct download was triggered on Android / fallback. */
  downloadStarted: string;
  /** Notice when only long-press saving works (in-app webviews, errors). */
  longPressOnly: string;
}

export const MOBILE_SAVE_COPY: Record<Locale, MobileSaveCopy> = {
  zh: {
    hint: "长按上方图片 → 选择「存储图像」或「保存图片」，即可存入相册。",
    album: "存入相册",
    shared: "已打开系统分享：选择「存储图像」即可存入相册，或直接发给好友。",
    downloadStarted: "已开始保存图片：会在「图库」或「下载」目录里出现（华为 / 安卓手机在「图库」查看）；若没找到，长按上方图片 → 保存图片。",
    longPressOnly: "长按上方图片 → 选择「存储图像」或「保存图片」，即可存入相册。",
  },
  en: {
    hint: "Press and hold the image → choose “Save Image” (or “Download image”) to add it to your album.",
    album: "Save to album",
    shared: "Share sheet opened — choose “Save Image” to add it to your photos, or send it directly.",
    downloadStarted: "Saving the image now — it lands in Gallery/Photos or your Downloads folder. If it doesn't appear, press and hold the image → Save Image.",
    longPressOnly: "Press and hold the image → choose “Save Image” to add it to your album.",
  },
};
