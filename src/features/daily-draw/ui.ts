import type { Locale } from "@/types";

/**
 * Daily Draw interaction copy that lives outside the i18n leaf-key contract.
 *
 * The message catalogue is frozen at 517 leaf keys by acceptance checks, so new
 * interactive copy is authored here as a typed feature module. Both languages
 * are written natively and carry the same promise: no mind-reading, no
 * prediction, rules visible before the draw.
 */
export interface DrawUiCopy {
  preDraw: (cost: number, max: number) => string;
  confirmAsk: (cost: number, balance: number) => string;
  confirmYes: string;
  confirmNo: string;
  echoTitle: (days: number) => string;
  echoBody: (prevNote: string) => string;
  questionTitle: string;
  nightTitle: string;
  nightPlaceholder: string;
  nightSave: string;
  nightSaved: string;
  nightHint: string;
}

export const DRAW_UI: Record<Locale, DrawUiCopy> = {
  zh: {
    preDraw: (cost, max) => `每天第一签免费；同一天抽到的卡不会重复。再抽一张 −${cost} ✦（每天最多 ${max} 签），星尘只存在本机。`,
    confirmAsk: (cost, balance) => `再抽一张会用掉 ${cost} ✦（当前余额 ${balance} ✦）。就这一次？`,
    confirmYes: "用 10 ✦ 再抽一张",
    confirmNo: "先不抽了",
    echoTitle: (days) => `这张卡和你上次见，隔了 ${days} 天`,
    echoBody: (prevNote) =>
      prevNote
        ? `上次抽到它那晚，你给自己写过一句：「${prevNote}」。同一个提醒又回来了——这次接着做吗？`
        : "同一个提醒转一圈又回来，通常不是它说错了，是它还没被用上。今天只挑一件做就算数。",
    questionTitle: "留给自己一个问题",
    nightTitle: "今晚回来写一句",
    nightPlaceholder: "今天这件小事后来怎样了？一句话就够，不用写得漂亮。",
    nightSave: "记下这一句",
    nightSaved: "已经记下了，只保存在这台设备。",
    nightHint: "不着急回。等今天快结束的时候，再写给自己看。",
  },
  en: {
    preDraw: (cost, max) => `First card each day is free, and a day never repeats a card. Extra draws cost ${cost} ✦ each (up to ${max} per day). Starlight stays on this device.`,
    confirmAsk: (cost, balance) => `That draw uses ${cost} ✦ (balance: ${balance} ✦). Just this once?`,
    confirmYes: "Spend 10 ✦ on another draw",
    confirmNo: "Not now",
    echoTitle: (days) => `This card last showed up ${days} days ago`,
    echoBody: (prevNote) =>
      prevNote
        ? `The night you last drew it, you left yourself one line: "${prevNote}". The same nudge is back — will you act on it this time?`
        : "The same nudge coming back around usually isn't wrong — it just hasn't been used yet. One small move today is enough.",
    questionTitle: "A question to keep",
    nightTitle: "Come back tonight",
    nightPlaceholder: "How did that small thing turn out? One line is enough — no need to make it pretty.",
    nightSave: "Save this line",
    nightSaved: "Saved. It stays on this device only.",
    nightHint: "No rush. Write it at the end of the day, just for yourself.",
  },
};
