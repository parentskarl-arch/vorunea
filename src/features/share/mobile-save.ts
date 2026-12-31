import type { Locale } from "@/types";

/**
 * Copy for the mobile save flow. A download link on a phone lands in
 * Files/Downloads rather than the photo library, so on touch devices we show
 * the preview first and explain the two ways that actually reach the album:
 * long-press the image, or hand the PNG to the native share sheet.
 */
export interface MobileSaveCopy {
  /** Prominent instruction shown above the preview on touch devices. */
  hint: string;
  /** Label for the share-sheet button (iOS shows “Save Image” inside it). */
  album: string;
  /** Notice after the native share sheet opened/completed. */
  shared: string;
  /** Notice when the browser cannot share files and only long-press works. */
  longPressOnly: string;
}

export const MOBILE_SAVE_COPY: Record<Locale, MobileSaveCopy> = {
  zh: {
    hint: "长按上方图片 → 选择「存储图像」或「保存图片」，即可存入相册。",
    album: "存入相册",
    shared: "已打开系统分享：选择「存储图像」即可存入相册，或直接发给好友。",
    longPressOnly: "长按上方图片 → 选择「存储图像」或「保存图片」，即可存入相册。",
  },
  en: {
    hint: "Press and hold the image → choose “Save Image” (or “Download image”) to add it to your album.",
    album: "Save to album",
    shared: "Share sheet opened — choose “Save Image” to add it to your photos, or send it directly.",
    longPressOnly: "Press and hold the image → choose “Save Image” to add it to your album.",
  },
};
