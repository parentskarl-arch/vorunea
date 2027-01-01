import type { Locale } from "@/types";

/**
 * Native bilingual UI copy for the AI reading share card.
 * Kept out of messages/{zh,en}.json so the 517 leaf-key contract stays intact.
 */

export interface ReadingShareUi {
  cardButton: string;
  cardModalTitle: string;
  shareCaption: string;
  fileName: string;
  saveLabel: string;
  shareLabel: string;
  downloadLabel: string;
}

export const READING_SHARE_UI: Record<Locale, ReadingShareUi> = {
  zh: {
    cardButton: "把这句做成分享卡",
    cardModalTitle: "解读分享卡",
    shareCaption: "AI 占星师一句话说中了我的星盘，你也来测测 →",
    fileName: "Vorunea-解读分享卡.png",
    saveLabel: "保存图片",
    shareLabel: "分享",
    downloadLabel: "下载图片",
  },
  en: {
    cardButton: "Turn this into a card",
    cardModalTitle: "Reading share card",
    shareCaption: "One line from my AI astrology reading hit home. Get yours →",
    fileName: "Vorunea-Reading-Card.png",
    saveLabel: "Save image",
    shareLabel: "Share",
    downloadLabel: "Download image",
  },
};
