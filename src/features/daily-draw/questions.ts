import type { BilingualText } from "./copy";

/**
 * One closing question per card, shown after the reflection and the action.
 *
 * These are deliberately small and answerable within the same day: the card
 * gives a lens, the question hands the pen back. Both languages are written
 * natively with the same intent, never translated line by line.
 */
export const DRAW_QUESTIONS: Record<string, BilingualText> = {
  tide: {
    zh: "那条没发出去的话，你真正想听对方回什么？",
    en: "What answer were you actually hoping to hear when you deleted that message?",
  },
  show: {
    zh: "如果没人点赞，你还想发吗？如果还想，那说明什么？",
    en: "If nobody liked it, would you still post it? What does the answer tell you?",
  },
  light: {
    zh: "今天那件最小的事做完之后，你打算怎么评价今天的自己？",
    en: "After the one small thing is done, how will you talk to yourself tonight?",
  },
  clear: {
    zh: "那个你不敢选的答案，是哪一个？",
    en: "Which answer did you already have before you asked the sixth person?",
  },
  warmth: {
    zh: "那句没说出口的夸奖，如果别人说给你听，你会记多久？",
    en: "If someone said that compliment to you, how long would you remember it?",
  },
  start: {
    zh: "如果它必须先丑着存在，你最怕谁看见？",
    en: "If it has to exist ugly for a while, whose opinion are you most worried about?",
  },
  frame: {
    zh: "你脑内那三集里，有多少是有证据的？",
    en: "Out of those three episodes in your head, what's actually on tape?",
  },
  boundary: {
    zh: "这次你准备硬吞的事，如果拒绝了，最坏会发生什么？",
    en: "If you said no to the thing you're about to swallow, what's the worst that actually happens?",
  },
  rhythm: {
    zh: "如果明早起来还想做，你会拿什么当它值得做的理由？",
    en: "If you still want it after breakfast, what's your reason?",
  },
  centre: {
    zh: "你今天做的哪件小事，其实只对你自己有意义？",
    en: "Which small thing you did today mattered only to you?",
  },
  blank: {
    zh: "空出来的二十分钟里，你脑子里最先冒出来的待办是什么？",
    en: "In twenty empty minutes, what's the first to-do that pops into your head?",
  },
  simmer: {
    zh: "你不停地刷，是想刷到一个答案，还是在躲开一个答案？",
    en: "Are you refreshing to find an answer, or to avoid one?",
  },
  coin: {
    zh: "那个数字，真的比你想的更糟吗？",
    en: "Is the number actually worse than the story you told about it?",
  },
  quiet: {
    zh: "如果今晚真的不回消息，第二天会发生什么？",
    en: "If you really didn't reply tonight, what would actually break by morning?",
  },
  reach: {
    zh: "这三个月里，你想起 ta 最多次的是哪一天？",
    en: "In the last three months, which day did you think of them most?",
  },
  sweep: {
    zh: "你留着的这些群，有几个是怕错过，有几个是真的用得上？",
    en: "Which of those group chats are you in because you need them, and which because you're afraid to miss out?",
  },
  window: {
    zh: "那五分钟里，你更想要的其实是开口，还是对方的回答？",
    en: "Was the five minutes about asking, or about the answer?",
  },
  orbit: {
    zh: "你收藏的最后一条，今天真的用上了吗？",
    en: "The last thing you saved — did you actually use it today?",
  },
  harvest: {
    zh: "如果现在就发，你最怕被挑出的毛病是什么？它真的会毁掉这件事吗？",
    en: "If you shipped it now, which flaw would you fear people spotting? Would it actually ruin it?",
  },
  anchor: {
    zh: "这个月如果只能成一件事，其他四件你愿意放下吗？",
    en: "If only one thing could get finished this month, are you willing to let the other four drop?",
  },
  kite: {
    zh: "走完这一圈，那个问题还在原地吗？",
    en: "After the walk, is the problem still as loud as it was?",
  },
  ember: {
    zh: "发出去之后，你希望对方回什么，还是其实只想自己先开个头？",
    en: "Do you want a reply, or do you just want to be the one who opened the door?",
  },
  teach: {
    zh: "如果你用三句话讲不清，缺的是例子还是练习？",
    en: "If you can't do it in three sentences, is it the example you're missing or the practice?",
  },
  sails: {
    zh: "如果今天只推进 1%，那 1% 具体长什么样？",
    en: "What does that 1% actually look like by the end of today?",
  },
  seen: {
    zh: "你是没空回，还是不知道回什么？",
    en: "Are you actually too busy, or just not sure what to say?",
  },
  saturday: {
    zh: "你上一次周六什么都没安排，是多久以前？",
    en: "When was the last Saturday you didn't schedule a single thing?",
  },
  small: {
    zh: "今天那条没走过的路，你怕错过什么？",
    en: "On the unfamiliar route today, what are you afraid of missing?",
  },
  compliment: {
    zh: "别人夸你的时候，你回家还会想起那句话吗？",
    en: "When someone compliments you, do you still think about it on the way home?",
  },
  sleep: {
    zh: "你舍不得放下的，到底是手机，还是这一小段自己的时间？",
    en: "What are you really holding on to — the phone, or a slice of time that's yours?",
  },
  stretch: {
    zh: "你的身体喊了多久，你一直当背景音？",
    en: "How long has your body been sending the same signal while you treated it as background noise?",
  },
  receipt: {
    zh: "你多久没看过那张账单的明细了？",
    en: "When did you last actually read that bill line by line?",
  },
  price: {
    zh: "这笔钱你不好意思要，是怕对方怎么想？",
    en: "If you asked for it, what exactly are you afraid they'd think?",
  },
  play: {
    zh: "上一次你完全不为了什么做事，是什么时候？",
    en: "When was the last time you did something for absolutely no reason?",
  },
  celebrate: {
    zh: "那件被你翻过去的小事，如果是朋友做的，你会怎么夸他？",
    en: "If a friend had done that small thing, what would you say to them?",
  },
  home: {
    zh: "上次没回家，你是被什么拦住的？",
    en: "Last time you didn't go home, what actually stopped you?",
  },
  voice: {
    zh: "你在等一个安静的时刻，还是怕听完心里发紧？",
    en: "Are you waiting for a quiet moment, or afraid of what the message will bring up?",
  },
};
