import type { Locale } from "@/types";

/**
 * Copy for the shareable compatibility invite link. Kept out of messages/*.json
 * on purpose: the message catalog is frozen at its current leaf-key contract.
 */
export const INVITE_COPY: Record<
  Locale,
  {
    button: string;
    panelTitle: string;
    privacy: string;
    linkLabel: string;
    copy: string;
    copied: string;
    copyFailed: string;
    send: string;
    close: string;
    inviteTitle: string;
    inviteNote: string;
    invalid: string;
    ownData: string;
    preparing: string;
  }
> = {
  zh: {
    button: "发邀请链接",
    panelTitle: "把这份合盘发给对方",
    privacy:
      "链接的 # 后面会带上你们两人的出生日期、时间与出生地（或经纬度）。# 后的内容不会发送到服务器，但打开链接的人能看到这些资料——只发给你愿意分享的人。",
    linkLabel: "邀请链接",
    copy: "复制链接",
    copied: "已复制，发给对方就能打开",
    copyFailed: "复制失败，请长按上面的链接手动复制",
    send: "发送给对方",
    close: "关闭",
    inviteTitle: "你打开的是一份分享来的合盘邀请",
    inviteNote:
      "下面的结果由链接里的两份出生资料算出，不会保存到你的设备。想算自己的，点「用自己的资料重算」。",
    invalid: "这个邀请链接不完整或已损坏，请让对方重新生成一次。",
    ownData: "用自己的资料重算",
    preparing: "正在生成…",
  },
  en: {
    button: "Invite link",
    panelTitle: "Send this synastry to the other person",
    privacy:
      "After the # the link carries both of your birth dates, times and birthplaces (or coordinates). Anything after # is never sent to a server, but anyone who opens the link can see it — only send it to someone you are comfortable sharing this with.",
    linkLabel: "Invite link",
    copy: "Copy link",
    copied: "Copied — send it and they can open it",
    copyFailed: "Copy failed — long-press the link above to copy it manually",
    send: "Send it",
    close: "Close",
    inviteTitle: "You opened a shared synastry invite",
    inviteNote:
      "The result below was calculated from the two birth profiles inside the link, and it is not saved on your device. To run your own, tap “Recalculate with my details”.",
    invalid: "This invite link is incomplete or damaged. Ask the sender to create it again.",
    ownData: "Recalculate with my details",
    preparing: "Preparing…",
  },
};
