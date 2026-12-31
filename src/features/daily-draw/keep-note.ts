import type { Locale } from "@/types";

/** Post-draw "who are you keeping this card for?" moment, written natively in both languages. */
export const KEEP_NOTE_UI: Record<
  Locale,
  {
    title: string;
    self: string;
    selfReply: string;
    friend: string;
    friendInvite: string;
    friendReply: string;
    copied: string;
  }
> = {
  zh: {
    title: "这张签，你想留给谁？",
    self: "给自己",
    selfReply: "今晚睡前再读一遍，看看先跳出来的还是不是同一句。",
    friend: "给朋友",
    friendInvite: "有一行特别像你，猜猜我说的是哪行？",
    friendReply: "把这句发给对方，不用解释为什么想到 ta。",
    copied: "已复制，发出去让对方猜猜",
  },
  en: {
    title: "Who are you keeping this card for?",
    self: "Myself",
    selfReply: "Read it once more before bed. See if the same line is the one that catches you.",
    friend: "A friend",
    friendInvite: "One line in here sounds exactly like you. Guess which one.",
    friendReply: "Send them that line — no need to explain why you thought of them.",
    copied: "Copied — send it and let them guess",
  },
};
