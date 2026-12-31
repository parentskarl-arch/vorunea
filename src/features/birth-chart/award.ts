import type { Locale, ZodiacSignId } from "../../types";
import type { ComputedChart } from "./calculator";

/**
 * "A friend would give you an award" — the light, shareable closing moment of the
 * birth chart result. The main award is keyed to the Moon sign; the two runner-ups
 * are the kind of thing a real friend might hand out instead.
 *
 * Chinese and English are written independently in their own voice — never
 * translated from each other. No birth date, time or place appears in any copy.
 */

export interface AwardEntry {
  title: string;
  citation: string;
}

export interface AwardCopy {
  main: AwardEntry;
  alternatives: [AwardEntry, AwardEntry];
  response: string;
  invite: string;
}

export interface AwardUi {
  eyebrow: string;
  prompt: string;
  recommendedTag: string;
  altHint: string;
  citationLabel: string;
  shareTemplate: string;
  shareJoin: string;
  aiQuestionTemplate: string;
  copyButton: string;
  saveButton: string;
  copied: string;
  copyFailed: string;
  saved: string;
  saveFailed: string;
  shareLabel: string;
  askAi: string;
  disclaimer: string;
  shareTitle: string;
}

export const AWARD_UI: Record<Locale, AwardUi> = {
  zh: {
    eyebrow: "朋友给你颁个奖",
    prompt: "如果让认识你的人颁个奖，你觉得会是哪一张？",
    recommendedTag: "按你的星盘",
    altHint: "一张按星盘，另外两张是朋友可能随口颁的",
    citationLabel: "颁奖词",
    shareTemplate: "朋友给我颁了个「{title}」：{citation}",
    shareJoin: "",
    aiQuestionTemplate: "朋友给我颁了个「{title}」：{citation}。顺着这张奖状，结合我的星盘聊聊这个被朋友看重的特点。",
    copyButton: "复制发给朋友",
    saveButton: "保存奖状图",
    copied: "已复制，发给他们看看准不准",
    copyFailed: "复制没成功，长按下面这段也能发",
    saved: "奖状图已保存",
    saveFailed: "图没生成出来，复制文字也能发",
    shareLabel: "把这段发给朋友",
    askAi: "让 AI 顺着这张奖状聊 →",
    disclaimer: "图里不放出生日期、时间或地点",
    shareTitle: "朋友给我颁了个奖",
  },
  en: {
    eyebrow: "Your friend's award for you",
    prompt: "If the people who know you handed out one award, which one would it be?",
    recommendedTag: "From your chart",
    altHint: "One comes from your chart; the other two are what a friend might hand out",
    citationLabel: "The citation",
    shareTemplate: "A friend gave me this award: \"{title}\" — {citation}",
    shareJoin: " ",
    aiQuestionTemplate: "A friend gave me this award: \"{title}\" — {citation}. Using my chart, take that quality they noticed and tell me more about it.",
    copyButton: "Copy to send to a friend",
    saveButton: "Save the award card",
    copied: "Copied — send it and see if they agree",
    copyFailed: "Copy didn't work — long-press the text below instead",
    saved: "Award card saved",
    saveFailed: "Couldn't make the image — the text is still copyable",
    shareLabel: "Send this to a friend",
    askAi: "Let the AI take it from here →",
    disclaimer: "No birth date, time or place on the card",
    shareTitle: "A friend gave me an award",
  },
};

export const AWARD_COPY: Record<ZodiacSignId, Record<Locale, AwardCopy>> = {
  aries: {
    zh: {
      main: {
        title: "最快把气氛救回来奖",
        citation: "场子一僵，你总是第一个开口的人。不一定说得最漂亮，但至少没人得继续干坐着，这下场很帮得上忙。",
      },
      alternatives: [
        {
          title: "嘴上急、手上没停奖",
          citation: "你一边嘟囔一边已经把事办完了，脾气来得快，靠谱也来得快。",
        },
        {
          title: "说到做到不拖稿奖",
          citation: "答应了就是答应了，别人还在犹豫，你已经把回信发出去了。",
        },
      ],
      response: "领奖的时候别急着反驳，先收下吧。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "The Fastest Room Rescue",
        citation: "The second the room freezes, you're the first to speak. It may not be polished, but nobody has to sit there awkwardly any longer — that counts for a lot.",
      },
      alternatives: [
        {
          title: "All Mouth, All Follow-Through",
          citation: "You grumble the whole way through and still get it done before anyone else starts.",
        },
        {
          title: "Said It, Sent It",
          citation: "When you say you'll do something, it's already out the door while everyone else is still deciding.",
        },
      ],
      response: "Take the trophy before you argue with it.",
      invite: "Your turn — what award would you give me?",
    },
  },

  taurus: {
    zh: {
      main: {
        title: "全场最稳的那把椅子奖",
        citation: "别人还在改主意，你已经把水、座位和回程路线都安排好了。跟你待着不太需要动脑子，这种安稳不是谁都给得出来的。",
      },
      alternatives: [
        {
          title: "慢热但从来没走奖",
          citation: "你不急着靠近，可真留下了就一直都在，这份笃定让人很安心。",
        },
        {
          title: "记得你爱喝什么奖",
          citation: "不用开口提醒，你早就把这些小事记在心里了，被记着的感觉很好。",
        },
      ],
      response: "这张奖状大概会一直搁在玄关，不挪窝。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "The Most Reliable Chair in the Room",
        citation: "Everyone else is still changing their minds and you've already sorted the water, the seats and the way home. Being around you requires zero guesswork, and that's a rare gift.",
      },
      alternatives: [
        {
          title: "Slow to Warm, Never Left",
          citation: "You don't rush in, but once you're there you stay. That steadiness is worth a lot.",
        },
        {
          title: "Remembers Your Order",
          citation: "You remember the little things before anyone asks. Being remembered like that feels good.",
        },
      ],
      response: "This one's going on the hallway table and staying put.",
      invite: "Your turn — what award would you give me?",
    },
  },

  gemini: {
    zh: {
      main: {
        title: "群聊气氛组终身成就奖",
        citation: "最冷场的局你也能接出三句话来，还顺手留意到谁一直没说话。脑子转得快不算稀奇，难得的是转得快还不忘带上别人。",
      },
      alternatives: [
        {
          title: "一条语音讲完三件事奖",
          citation: "信息密度高得离谱，听一遍居然全都记住了，效率这块你是真有天赋。",
        },
        {
          title: "换个说法就通了奖",
          citation: "同一件事你换一种讲法，原本僵住的人就都点头了，这手挺厉害。",
        },
      ],
      response: "获奖感言略长，分两条语音发给你。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "Lifetime Achievement in Group Chat Energy",
        citation: "You can revive the deadest thread in three lines and still notice who hasn't said a word. Quick wit is common; quick wit that brings everyone with it isn't.",
      },
      alternatives: [
        {
          title: "Three Topics, One Voice Note",
          citation: "An absurd amount of information in a single message, and somehow it all sticks.",
        },
        {
          title: "Says It Differently, Fixes Everything",
          citation: "Same idea, new phrasing, and suddenly everyone's on board. That's a real skill.",
        },
      ],
      response: "My acceptance speech is long — sending it as two voice notes.",
      invite: "Your turn — what award would you give me?",
    },
  },

  cancer: {
    zh: {
      main: {
        title: "先替大家安顿好奖",
        citation: "屋子里谁有点不自在，你比当事人先发现，顺手就把台阶递过去了。你做得太自然，反倒容易忘了自己也该被照顾一下。",
      },
      alternatives: [
        {
          title: "还记得上次那句话奖",
          citation: "隔了那么久你还记得我随口提过的事，那一刻真的会觉得被放在心上。",
        },
        {
          title: "把没事说成有事奖",
          citation: "嘴上说没事，行动上已经默默照顾了一圈，大家其实都看得到。",
        },
      ],
      response: "谢谢，这张我收好了，也顺便替自己请个假。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "First to Make Everyone Else Comfortable",
        citation: "You spot the person who's uneasy before they do and quietly hand them a way out. You make it look so effortless that it's easy to forget you deserve looking after too.",
      },
      alternatives: [
        {
          title: "Still Remembers That One Remark",
          citation: "Weeks later you brought up something I said in passing. That kind of remembering stays with a person.",
        },
        {
          title: "Says 'I'm Fine', Does Everything",
          citation: "The words say no big deal, the actions say you took care of the whole room. We notice.",
        },
      ],
      response: "Thank you — accepting this award, and also taking the rest of the evening off.",
      invite: "Your turn — what award would you give me?",
    },
  },

  leo: {
    zh: {
      main: {
        title: "私下也很认真奖",
        citation: "风光的时候大家都会鼓掌，可真正让人服气的，是没人在看的那几遍你也肯好好做完。要强不是摆谱，是不想让在意的人替你悬着心。",
      },
      alternatives: [
        {
          title: "把场子稳稳撑住奖",
          citation: "越是关键时候你越不慌，往那儿一站，大家心里就有底了。",
        },
        {
          title: "夸人夸到点子上奖",
          citation: "你夸得具体又大方，被你夸完，真会觉得今天没白来。",
        },
      ],
      response: "这张得摆在最亮的地方，但不写获奖感言。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "Just as Serious When Nobody's Watching",
        citation: "Anyone can clap at the big moment. What actually earns respect is the extra takes you gave it when the room was empty. Being proud isn't performance — it's not wanting someone close to worry.",
      },
      alternatives: [
        {
          title: "Holds the Room Together",
          citation: "The higher the stakes, the calmer you get. People relax the moment you're in it.",
        },
        {
          title: "Praise That Actually Lands",
          citation: "Specific, generous, and somehow exactly what someone needed to hear.",
        },
      ],
      response: "This one goes where the light hits it best. No speech required.",
      invite: "Your turn — what award would you give me?",
    },
  },

  virgo: {
    zh: {
      main: {
        title: "交给你就不用复查奖",
        citation: "你交出来的东西，别人翻两遍都挑不出毛病。对细节那点较真有时候累着自己，可跟你合作的人是真的省心。",
      },
      alternatives: [
        {
          title: "一句复盘顶十页奖",
          citation: "别人还在绕，你一句话就把问题点到了，听得人豁然开朗。",
        },
        {
          title: "默默把坑先填了奖",
          citation: "还没人发现的地方你已经补好了，也不特意提，稳得让人安心。",
        },
      ],
      response: "已签收。复查一遍，确认这张奖状没有错别字。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "No Second Check Needed",
        citation: "Whatever you hand over survives a second and third read without a single snag. The care you take can wear you out, but everyone working with you gets to relax.",
      },
      alternatives: [
        {
          title: "One Line Beats Ten Pages",
          citation: "While everyone's still circling, you name the actual problem in a single sentence.",
        },
        {
          title: "Filled the Hole Before Anyone Noticed",
          citation: "You fixed the thing nobody had spotted yet and never brought it up. Solid.",
        },
      ],
      response: "Received. Reviewed once — no typos on this certificate.",
      invite: "Your turn — what award would you give me?",
    },
  },

  libra: {
    zh: {
      main: {
        title: "把都行变成都舒服奖",
        citation: "你总能在两种意见中间找出一个谁都不用让步的方案。看着像没主见，其实是把每个人的体面都稳稳托住了。",
      },
      alternatives: [
        {
          title: "挑礼物一眼就中奖",
          citation: "你挑的东西总像早就知道对方想要什么，收的人会偷偷开心好几天。",
        },
        {
          title: "吵架没升级奖",
          citation: "明明可以越说越冲，你偏偏把话往回带了一步，这一下救了整晚。",
        },
      ],
      response: "领奖了。这次我偏向把奖状留着，不「都行」。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "Turns 'Either Is Fine' Into Everyone's Fine",
        citation: "You find the option where nobody has to lose face. It looks like indecision from outside, but really you're holding the room with remarkable care.",
      },
      alternatives: [
        {
          title: "Gift-Picking Instinct",
          citation: "Whatever you pick feels like you already knew what they wanted. It stays with people for days.",
        },
        {
          title: "Kept It From Escalating",
          citation: "Things could have gone sideways, and you took one step back instead. Saved the whole evening.",
        },
      ],
      response: "Accepted. And for the record, I'd like to keep this one — not 'either way'.",
      invite: "Your turn — what award would you give me?",
    },
  },

  scorpio: {
    zh: {
      main: {
        title: "只对你才交底奖",
        citation: "话不算多，可真交到你手上的事，一件是一件。你把信任看得很重，所以被你选中的人，其实都挺幸运的。",
      },
      alternatives: [
        {
          title: "一眼看穿但没拆穿奖",
          citation: "你早就看明白了，却替人留着余地，这份分寸比什么都体面。",
        },
        {
          title: "不传闲话奖",
          citation: "跟你说过的话就停在你这儿，跟你相处不用先做心理准备。",
        },
      ],
      response: "收下了。这张不用发群里，我们俩知道就行。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "Trust Given Only to You",
        citation: "You don't hand out much, but what you do hand over is real. You take trust seriously, which makes the few people you choose very lucky.",
      },
      alternatives: [
        {
          title: "Saw It, Let It Slide",
          citation: "You worked it out ages ago and still left someone their dignity. That restraint is class.",
        },
        {
          title: "It Stops With You",
          citation: "What's said to you stays with you. Talking to you never requires bracing first.",
        },
      ],
      response: "Accepted. Not posting this one — between us is enough.",
      invite: "Your turn — what award would you give me?",
    },
  },

  sagittarius: {
    zh: {
      main: {
        title: "最容易把人带出门奖",
        citation: "好多计划死在群里，你的不会。你说走就走，还顺手把犹豫的人也拉上了车，这种把念头落地的能力，很带劲。",
      },
      alternatives: [
        {
          title: "随口一问就当真奖",
          citation: "你问了那句之后，真的记着，真的安排了，让人觉得被认真对待。",
        },
        {
          title: "冷场自动退散奖",
          citation: "话题快掉地上的时候，你总能随手拎起一个新方向，还带点好玩的。",
        },
      ],
      response: "领奖兼预约下一次出门，时间你定，我肯定到。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "Most Likely to Actually Get Everyone Out the Door",
        citation: "Most plans die in the group chat. Yours don't. You go, and you bring the hesitant ones along for the ride — ideas turning into real afternoons is a gift.",
      },
      alternatives: [
        {
          title: "Asked Casually, Followed Through",
          citation: "You asked, remembered, and actually made it happen. That feels like being taken seriously.",
        },
        {
          title: "Silence Doesn't Stand a Chance",
          citation: "Right before the conversation hits the floor, you pick it up and aim it somewhere fun.",
        },
      ],
      response: "Accepting this award and immediately booking the next outing. You pick the time.",
      invite: "Your turn — what award would you give me?",
    },
  },

  capricorn: {
    zh: {
      main: {
        title: "交给你我就放心奖",
        citation: "答应过的事，不用谁催你也会有个交代。靠谱这两个字听着不花哨，可真能一直做到的人，往往一个团队里就那么一两个。",
      },
      alternatives: [
        {
          title: "不声不响办完奖",
          citation: "没怎么提，事情已经妥帖收尾了，这种安静的实力特别让人踏实。",
        },
        {
          title: "把不说得让人服气奖",
          citation: "拒绝得清楚又不伤人，听完反而更愿意下次再找你商量。",
        },
      ],
      response: "谢谢。这张奖状我会归档，顺便把今天剩下的事排完。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "I Can Hand This To You",
        citation: "If you said you'd do it, there will be an answer without anyone chasing you. 'Reliable' isn't flashy, but people who actually pull it off every time are rare.",
      },
      alternatives: [
        {
          title: "Quietly Got It Done",
          citation: "No announcement, just a finished job waiting for you. That kind of calm competence is grounding.",
        },
        {
          title: "A No You Can Respect",
          citation: "Clear, kind, and somehow makes you more likely to ask them again next time.",
        },
      ],
      response: "Thank you — filing this award, then finishing the rest of today's list.",
      invite: "Your turn — what award would you give me?",
    },
  },

  aquarius: {
    zh: {
      main: {
        title: "给彼此留个安静晚上奖",
        citation: "你不太把亲近绑成每时每刻在线，可真到要紧时候你从没缺席。能让人自在地做自己，是你身上最舒服的那部分。",
      },
      alternatives: [
        {
          title: "突然发来一首冷门好歌奖",
          citation: "没头没尾地丢来一首歌，结果成了那天最好的礼物，你挑东西的眼光很妙。",
        },
        {
          title: "不追问但有回应奖",
          citation: "不逼人解释，也没消失，就稳稳接了一句，这种分寸很难得。",
        },
      ],
      response: "收下了，今晚先安静地高兴一会儿，明天再聊。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "The Quiet Evening Award",
        citation: "You don't turn closeness into being online every second, yet you never miss the moment that matters. Letting people be themselves around you is the most comfortable thing about you.",
      },
      alternatives: [
        {
          title: "Random Obscure Song, Perfect Timing",
          citation: "Out of nowhere comes a track that turns into the best part of the day. You have good instincts.",
        },
        {
          title: "No Grilling, Still There",
          citation: "No demand for an explanation, no vanishing act — just one steady reply. Rare and lovely.",
        },
      ],
      response: "Accepted. Quietly celebrating tonight, talking tomorrow.",
      invite: "Your turn — what award would you give me?",
    },
  },

  pisces: {
    zh: {
      main: {
        title: "情绪天气预报奖",
        citation: "还没人开口，你已经察觉屋里的温度变了。你替别人兜住的那点微妙，很多时候没人说谢谢，但大家都感觉得到。",
      },
      alternatives: [
        {
          title: "一句话把尴尬化开奖",
          citation: "气氛卡住的那一秒，你轻轻一句就让人都松了口气，这手真不是谁都有。",
        },
        {
          title: "记得你当时心情奖",
          citation: "过后再提起，你说的是那天的感受，不是那天的流程，被这样记着很暖。",
        },
      ],
      response: "领奖了，今天也记得给自己留一点不被谁牵动的安静。",
      invite: "轮到你颁了，会给我写一张什么奖？",
    },
    en: {
      main: {
        title: "The Mood Forecast",
        citation: "Before anyone says a word, you've already felt the temperature of the room shift. The small things you catch for other people often go unthanked, but everybody feels them.",
      },
      alternatives: [
        {
          title: "Dissolves Awkwardness in One Line",
          citation: "The instant things seize up, one gentle sentence lets everyone exhale. Not many people can do that.",
        },
        {
          title: "Remembers How It Felt",
          citation: "Later you bring up how the day felt, not just what happened. Being remembered that way is warm.",
        },
      ],
      response: "Accepted — and today I'm saving a little quiet that belongs to nobody else.",
      invite: "Your turn — what award would you give me?",
    },
  },
};

export interface AwardSelection {
  copy: AwardCopy;
  ui: AwardUi;
  entries: [AwardEntry, AwardEntry, AwardEntry];
}

export function getAwardSelection(chart: ComputedChart, locale: Locale): AwardSelection {
  const copy = AWARD_COPY[chart.moonSign][locale];
  return {
    copy,
    ui: AWARD_UI[locale],
    entries: [copy.main, ...copy.alternatives],
  };
}

/** Build a shareable line for whichever award was picked. Includes no birth data. */
export function buildAwardShare(
  selection: AwardSelection,
  entry: AwardEntry
): string {
  const line = selection.ui.shareTemplate
    .replace("{title}", entry.title)
    .replace("{citation}", entry.citation);
  return `${line}${selection.ui.shareJoin}${selection.copy.invite}`;
}

/** Build a handoff question for the AI astrologer from the picked award. */
export function buildAwardAiQuestion(
  selection: AwardSelection,
  entry: AwardEntry
): string {
  return selection.ui.aiQuestionTemplate
    .replace("{title}", entry.title)
    .replace("{citation}", entry.citation);
}
