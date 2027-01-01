/**
 * Native zh/en microcopy for the accuracy feedback control.
 * Kept outside messages/*.json so the 517-leaf message-key contract stays intact.
 */

export const FEEDBACK_SURFACES = [
  "astrologer_reading",
  "astrologer_answer",
  "career_view",
  "daily_card",
] as const;
export type FeedbackSurface = (typeof FEEDBACK_SURFACES)[number];

export type FeedbackVote = "up" | "down";

export const FEEDBACK_COPY = {
  zh: {
    prompt: "这说的像你吗？",
    up: "准，说中我了",
    down: "不准，不太像我",
    saved: "已记住你的反馈",
    updated: "已更新反馈",
    cleared: "已撤销反馈",
    undo: "撤销",
    privacy: "只记匿名反馈，不保存你的出生资料",
  },
  en: {
    prompt: "Does this feel like you?",
    up: "Yes, that fits",
    down: "Not really",
    saved: "Feedback saved",
    updated: "Feedback updated",
    cleared: "Feedback removed",
    undo: "Undo",
    privacy: "Anonymous feedback only — no birth details stored",
  },
} as const;
