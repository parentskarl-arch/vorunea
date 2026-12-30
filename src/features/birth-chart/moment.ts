import type { Locale, ZodiacSignId } from "../../types";
import type { ComputedChart } from "./calculator";

/**
 * Resonance-first moment cards for the birth chart result.
 *
 * The Moon sign chooses the emotional scene; every position still comes from
 * the computed chart. Chinese and English are written independently in their
 * own voice — never translated from each other.
 */

export interface MomentOption {
  label: string;
  reply: string;
  aiQuestion: string;
}

export interface MomentCopy {
  question: string;
  moment: string;
  probe: string;
  options: [MomentOption, MomentOption, MomentOption];
  noneLabel: string;
  nonePlaceholder: string;
  noneAiPrefix: string;
}

export interface MomentUi {
  eyebrow: string;
  estimatedNote: string;
  estimatedTag: string;
  aiAction: string;
  ownSubmit: string;
  expandOpen: string;
  expandClose: string;
  sectionPromptLabel: string;
  momentHint: string;
}

interface SectionPrompts {
  personality: string;
  love: string;
  career: string;
}

export const MOMENT_UI: Record<Locale, MomentUi> = {
  zh: {
    eyebrow: "先说这一句",
    estimatedNote: "记不清几点也能看。月亮星座先按中午估算，上升和宫位等你补了时间再算。",
    estimatedTag: "月亮按中午估算",
    aiAction: "带着这句去问 AI →",
    ownSubmit: "带着这句去问 AI →",
    expandOpen: "想看这张星盘怎么算出来的？",
    expandClose: "收起完整星盘",
    sectionPromptLabel: "想接着问",
    momentHint: "读到这里，如果想多问一句，点一下就行。",
  },
  en: {
    eyebrow: "Start here",
    estimatedNote: "No exact time? That's fine. Your Moon is estimated for noon; Ascendant and houses come once you add a time.",
    estimatedTag: "Moon estimated for noon",
    aiAction: "Take this to the AI →",
    ownSubmit: "Take this to the AI →",
    expandOpen: "Want to see how this chart was built?",
    expandClose: "Hide the full chart",
    sectionPromptLabel: "Ask next",
    momentHint: "If a line lands, tap to go one step deeper.",
  },
};

export const MOMENT_COPY: Record<ZodiacSignId, Record<Locale, MomentCopy>> = {
  aries: {
    zh: {
      question: "为什么我明明想好好说，一开口却先急了？",
      moment: "你不是脾气差，是话到嘴边比脑子快半秒。等那半秒过去，你往往比谁都先后悔。",
      probe: "急着开口的那一下，你最怕的是什么？",
      options: [
        {
          label: "怕拖着不说，事情更糟",
          reply: "下次可以先发一句：「我现在有点急，十分钟后再好好说。」先给自己那半秒。",
          aiQuestion: "我容易一着急就先把话说冲，其实怕拖着不说会更糟。结合我的星盘，给我一句能先稳住场面的话。",
        },
        {
          label: "怕对方不当回事",
          reply: "「这件事对我挺重要，你先听我说完」——想被认真对待，不一定要提高音量。",
          aiQuestion: "我急着开口，其实是怕对方不把我的话当回事。结合我的星盘，怎么说能让对方认真听，又不用吵起来？",
        },
        {
          label: "其实只是想马上解决",
          reply: "把「立刻解决」换成「先定个解决的时间」，对方会更容易跟上你。",
          aiQuestion: "我急着推进，是因为想马上把问题解决掉。结合我的星盘，怎么让我快、对方也不觉得被推着走？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why do I snap before I've even finished thinking?",
      moment: "Your mouth gets there half a second before your judgment does. Once that half second catches up, you're usually the first one wishing you'd taken it.",
      probe: "In that half second, what were you actually afraid of?",
      options: [
        {
          label: "If I wait, it'll get worse",
          reply: "Try 'I'm wound up right now — give me ten minutes and I'll come back properly.' Buy the half second out loud.",
          aiQuestion: "I react fast because I'm afraid waiting will make things worse. Using my chart, give me a line that buys a few minutes without starting a fight.",
        },
        {
          label: "They'll shrug it off",
          reply: "Being taken seriously doesn't require volume. 'This matters to me — hear me out' lands harder.",
          aiQuestion: "I snap because I'm scared they won't take me seriously. Using my chart, how do I get heard without raising my voice?",
        },
        {
          label: "I just want it solved now",
          reply: "Swap 'right now' for 'let's put a time on it.' People follow you better when there's a clock, not a sprint.",
          aiQuestion: "I push to fix things immediately and it comes across as pressure. Using my chart, how do I keep my momentum without steamrolling them?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  taurus: {
    zh: {
      question: "为什么关系一变快，我就想往回退半步？",
      moment: "你不是冷淡，是刚建立起来的安稳被人挪动了。喜欢是真的，想先确认它不会忽然消失，也是真的。",
      probe: "退那半步的时候，你更想守住什么？",
      options: [
        {
          label: "想确认对方是认真的",
          reply: "「我不太擅长快，但想慢慢来，你愿意吗？」把节奏说出来，比自己绷着轻松。",
          aiQuestion: "关系一快我就想退，其实是想确认对方是认真的。结合我的星盘，怎么把「我想慢一点」说得不让对方误会？",
        },
        {
          label: "怕一投入就收不回来",
          reply: "给自己留一点原来的生活，投入就不必是整件事。",
          aiQuestion: "我怕一旦投入就收不回来，所以会先留一手。结合我的星盘，怎么既能靠近又保住自己的分寸？",
        },
        {
          label: "只是还没适应新安排",
          reply: "「给我两天缓缓，不是不愿意。」多数人听到这句就懂了。",
          aiQuestion: "我只是需要时间适应关系里的新变化，不是不想靠近。结合我的星盘，怎么把这句话讲得让对方安心？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why do I take half a step back the moment things speed up?",
      moment: "You're not cold. Something steady just got moved, and you want to know it isn't going to vanish before you've settled in.",
      probe: "When you step back, what are you trying to keep intact?",
      options: [
        {
          label: "I need to know they're serious",
          reply: "'I'm slower than this, and I'd like to keep going — is that okay?' Saying the pace out loud beats bracing silently.",
          aiQuestion: "I pull back when a relationship moves fast because I need to know they're serious. Using my chart, how do I say I want to go slowly without sounding like a rejection?",
        },
        {
          label: "I'm scared of not being able to let go",
          reply: "Keep one piece of your old routine untouched. Caring doesn't have to be all-or-nothing.",
          aiQuestion: "I hold back because once I'm in, I don't know how to loosen my grip. Using my chart, how do I get close and still keep my own ground?",
        },
        {
          label: "I just need time to adjust",
          reply: "'Give me a couple of days to settle — this isn't a no.' Most people hear that and relax.",
          aiQuestion: "I need a little time to adjust when plans shift, and it gets read as distance. Using my chart, how do I say that clearly?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  gemini: {
    zh: {
      question: "为什么聊得越热闹，我越想先放下手机？",
      moment: "回消息对你从来不只是打字，是要接住语气、接住气氛。热闹很好，可接一整晚，也会累。",
      probe: "想按下暂停的时候，你通常是在躲什么？",
      options: [
        {
          label: "怕接不好下一句",
          reply: "「今天聊得挺开心，我先缓一下，明天接着说。」不用把每个梗都接住。",
          aiQuestion: "我聊得热闹时也会怕接不好下一句，就想先停下。结合我的星盘，怎么说想暂离一下，又不让对方觉得我冷淡？",
        },
        {
          label: "想换个不用说话的陪伴",
          reply: "发一句「陪我待会儿就好」，比硬撑话题更亲近。",
          aiQuestion: "比起一直聊天，我更想有不用说话的陪伴。结合我的星盘，怎么把这个需要讲给对方听？",
        },
        {
          label: "脑子里已经跳到别的事了",
          reply: "「我刚想到个事，等下回来跟你讲」，能让两边都松弛。",
          aiQuestion: "我常常聊到一半脑子就跳走了，不是不在意。结合我的星盘，怎么让对方知道我走神了但还在乎？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why do I want to put my phone down right when the chat is lively?",
      moment: "Replying isn't just typing for you — you're holding the tone, the rhythm, the whole room. Fun, yes. All night, that's a shift.",
      probe: "When you hit pause, what are you really stepping away from?",
      options: [
        {
          label: "I'm scared I'll say the wrong thing next",
          reply: "'Loved this — I'm going to go quiet for a bit, talk tomorrow.' Not every thread needs an answer.",
          aiQuestion: "I go quiet mid-conversation because I'm worried I'll fumble the next line. Using my chart, how do I step away without seeming cold?",
        },
        {
          label: "I'd rather just be near them, not performing",
          reply: "'Sit with me a while, no talking required' is more intimate than keeping the banter going.",
          aiQuestion: "I'd rather have silent company than keep up a running chat. Using my chart, how do I ask for that without it sounding odd?",
        },
        {
          label: "My brain already moved on",
          reply: "'Just had a thought — back in a sec.' It tells them you left, not that you left them.",
          aiQuestion: "My attention jumps mid-chat even when I care. Using my chart, how do I let them know I drifted without hurting them?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  cancer: {
    zh: {
      question: "为什么我总先把别人安顿好，自己的委屈才想起来？",
      moment: "你太擅长读懂屋里的气氛了，谁先不自在，你先补上。等终于安静下来，才轮到自己觉得累。",
      probe: "那句没说出口的「我也有点累」，卡在哪儿？",
      options: [
        {
          label: "怕说了让对方有压力",
          reply: "「我没事，只是今天想被照顾一下。」这不是添麻烦，是给对方一个靠近你的机会。",
          aiQuestion: "我总先照顾别人，怕说自己累会给对方压力。结合我的星盘，给我一句既诚实又不让人负担的话。",
        },
        {
          label: "怕说出来也没人接住",
          reply: "先挑一个最安全的人说半句试试，不用一次讲完整。",
          aiQuestion: "我怕说了委屈也没人接住，就干脆不说。结合我的星盘，怎么慢慢把需要讲出来？",
        },
        {
          label: "我自己也没分清是累还是委屈",
          reply: "今晚不用分清。先睡一觉，明天再决定要不要说。",
          aiQuestion: "我常常分不清自己是累还是委屈，只觉得闷。结合我的星盘，帮我理一下这股情绪从哪来。",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why do I look after everyone else first and remember my own hurt last?",
      moment: "You read the room faster than anyone, and whoever looks uncomfortable gets patched up first. By the time it's quiet, you're the one who's tired.",
      probe: "Where does 'I'm tired too' get stuck?",
      options: [
        {
          label: "I don't want to burden them",
          reply: "'I'm fine — I could just use a little looking after tonight.' That's an invitation, not a complaint.",
          aiQuestion: "I take care of everyone first because I don't want to be a burden. Using my chart, give me a line that's honest without weighing on them.",
        },
        {
          label: "I'm not sure anyone would hold it",
          reply: "Try half a sentence with your safest person. You don't have to unpack the whole thing at once.",
          aiQuestion: "I hold back what hurts because I'm not sure it'd be caught. Using my chart, how do I start letting a little of it out?",
        },
        {
          label: "I can't tell tired from hurt",
          reply: "You don't have to tonight. Sleep first; decide tomorrow whether it's worth saying.",
          aiQuestion: "I often can't tell whether I'm tired or genuinely hurt, just that something aches. Using my chart, help me name it.",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  leo: {
    zh: {
      question: "为什么我最想被夸的，偏偏不是最风光那一下？",
      moment: "掌声你接得住，可真正让你心里一软的，是有人注意到你私下也认真了。要强不是虚荣，是不想让在意的人替你担心。",
      probe: "如果不用一直端着，你最想被谁看见哪一面？",
      options: [
        {
          label: "想被看见努力，不只是结果",
          reply: "「我今天其实练了挺久，夸我一句呗。」要夸并不丢人。",
          aiQuestion: "我更想被看见背后的努力，而不是只被夸结果。结合我的星盘，怎么说才不显得在讨表扬？",
        },
        {
          label: "不想让人看出我也会累",
          reply: "「今天先收工，明天我状态会更好。」把边界说成对自己负责，就不用硬撑。",
          aiQuestion: "我不太愿意让人看出我也会累，总想撑住体面。结合我的星盘，怎么把需要休息说得自然？",
        },
        {
          label: "怕一示弱就不被当回事",
          reply: "先跟最信得过的人试一次，看看世界会不会塌。",
          aiQuestion: "我怕一示弱就被轻看，所以什么都自己扛。结合我的星盘，怎么挑一个安全的人慢慢松开一点？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why is the compliment I want never the one about the applause?",
      moment: "You can take a room's praise easily. What actually softens you is someone noticing the work nobody saw. Wanting to be seen isn't vanity — it's not wanting someone close to worry.",
      probe: "If you didn't have to stay composed, which side of you would you want noticed?",
      options: [
        {
          label: "I want the effort seen, not just the result",
          reply: "'I actually rehearsed that a bunch — tell me I did okay.' Asking for it isn't tacky.",
          aiQuestion: "I want my effort noticed more than my results, but asking feels like fishing. Using my chart, how do I say it with ease?",
        },
        {
          label: "I don't want them to see me tired",
          reply: "'Calling it tonight — I'll be sharper tomorrow.' Rest framed as taking care of the work, not collapsing.",
          aiQuestion: "I hate letting people see when I'm worn out. Using my chart, how do I set that limit without losing face?",
        },
        {
          label: "I'm afraid being soft makes me smaller",
          reply: "Try it once with the person least likely to misuse it. The sky won't fall.",
          aiQuestion: "I worry that showing a softer side makes people take me less seriously. Using my chart, where is it safe to loosen up first?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  virgo: {
    zh: {
      question: "为什么事情明明做完了，我还在心里复盘哪句没说好？",
      moment: "别人早就翻篇了，你还在替那句「本来可以更好」加班。不是跟自己过不去，是你在乎的东西，实在太具体了。",
      probe: "那句反复回放的话，最想改成什么样？",
      options: [
        {
          label: "怕没做到位让人失望",
          reply: "给「做好」划条线：今天这一版，交得出就算过了。",
          aiQuestion: "事情做完了我还是会反复复盘，怕没做到位。结合我的星盘，怎么给自己划一条「可以收工」的线？",
        },
        {
          label: "其实是对自己比对谁都严",
          reply: "把写给自己的那句挑剔，换成给朋友的一句：「已经挺好了」。",
          aiQuestion: "我对自己比对谁都严格，做完也难放过自己。结合我的星盘，怎么对自己松一点又不散掉？",
        },
        {
          label: "想替下次提前避坑",
          reply: "记一条就够，剩下交给明天，不必今晚全想明白。",
          aiQuestion: "我复盘是为了下次不再犯，结果常常想太多。结合我的星盘，怎么把复盘停在有用的一步？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why am I still replaying one line after the whole thing is over?",
      moment: "Everyone else has moved on; you're still editing a sentence from an hour ago. It isn't self-punishment — the details just matter to you at a finer resolution.",
      probe: "What would you rewrite that line into?",
      options: [
        {
          label: "I'm scared I let someone down",
          reply: "Draw a line under 'done': this version went out the door, so it counts.",
          aiQuestion: "I keep replaying things after they're done, worried I didn't do enough. Using my chart, how do I set a clear 'that's finished' line?",
        },
        {
          label: "I'm harder on myself than on anyone",
          reply: "Say to yourself what you'd say to a friend: 'That was already good.'",
          aiQuestion: "I'm far stricter with myself than with anyone else. Using my chart, how do I loosen up without losing my standards?",
        },
        {
          label: "I'm trying to prevent next time",
          reply: "Write down one takeaway. The rest can wait for tomorrow; it doesn't all need solving tonight.",
          aiQuestion: "I replay things to avoid making the same mistake, and it spirals. Using my chart, how do I stop at the useful part?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  libra: {
    zh: {
      question: "为什么我心里明明有想法，嘴上却总先说「都行」？",
      moment: "「都行」最省事，不用掂量谁会不高兴。可选了十次「都行」之后，偶尔也会纳闷：那我自己到底想要什么？",
      probe: "这一次，如果不用照顾任何人，你会选哪个？",
      options: [
        {
          label: "怕提出来显得事多",
          reply: "「我偏向这家，你要是不方便我们再换。」有主见也可以很客气。",
          aiQuestion: "我常有想法却先说「都行」，怕显得事多。结合我的星盘，怎么把偏好说得自然又不让人不舒服？",
        },
        {
          label: "怕选了之后要负责",
          reply: "选错一次不会毁掉关系，反而让对方更知道怎么配合你。",
          aiQuestion: "我犹豫着不选，是怕选错要担责任。结合我的星盘，怎么允许自己先表态？",
        },
        {
          label: "真的还没想好",
          reply: "「给我两分钟挑一下」，比含糊的「随便」更让人安心。",
          aiQuestion: "我有时是真没想好，就说「都行」，反而让对方更难办。结合我的星盘，怎么把「我需要想一下」说清楚？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why do I say 'whatever's fine' when I actually have a preference?",
      moment: "'Whatever's fine' is the cheapest thing to say — nobody's feelings have to be weighed. Then after the tenth time, you wonder when you last got what you actually wanted.",
      probe: "If nobody's comfort were in the room, what would you pick?",
      options: [
        {
          label: "I don't want to seem high-maintenance",
          reply: "'I'd lean toward this one — happy to switch if that's awkward for you.' Having a preference can still be gracious.",
          aiQuestion: "I say 'whatever's fine' because I don't want to seem difficult. Using my chart, how do I state a preference without making it tense?",
        },
        {
          label: "I'm scared of being the one who chose wrong",
          reply: "Picking badly once won't break a bond. It actually gives the other person something to work with.",
          aiQuestion: "I hesitate to choose because I'm afraid of getting it wrong. Using my chart, how do I let myself take the lead sometimes?",
        },
        {
          label: "I genuinely haven't decided",
          reply: "'Give me two minutes to pick' beats a vague 'sure, anything' every time.",
          aiQuestion: "Sometimes I really haven't decided and default to 'whatever,' which makes it harder for them. Using my chart, how do I say 'I need a moment' clearly?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  scorpio: {
    zh: {
      question: "为什么我愿意说的事很多，真正藏起来的却只有一件？",
      moment: "你不是防备所有人，是给信任分了很细的层。能聊到半夜的人不少，能让你把那件事交出去的，只此一个。",
      probe: "那件没说的事，你是在等什么信号？",
      options: [
        {
          label: "想确认对方不会转述",
          reply: "可以先给一个很小的试探，看它停在哪里，再决定要不要往下说。",
          aiQuestion: "我给信任分得很细，总想先确认对方不会转述才肯说。结合我的星盘，怎么慢慢建立这种确认？",
        },
        {
          label: "怕说完就失去了掌控",
          reply: "说不说、说多少，本来一直由你决定，不因为关系近就自动交出去。",
          aiQuestion: "我怕把心事说出去之后就收不回来，像失去了掌控。结合我的星盘，怎么在亲近里守住自己的边界？",
        },
        {
          label: "其实在等对方先坦白",
          reply: "不一定要等对等交换，一句「我想听你说说」也能打开门。",
          aiQuestion: "我总在等对方先坦白，才愿意交出自己的那部分。结合我的星盘，怎么打破这个等待？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why are there a hundred things I'll tell you and exactly one I won't?",
      moment: "You don't distrust people wholesale — you just grade trust in very fine increments. Plenty of people can talk until 2 a.m.; one gets the thing that actually matters.",
      probe: "What signal are you waiting for before you say it?",
      options: [
        {
          label: "I need to know it stays between us",
          reply: "Test the water with something small first, see where it stops, then decide.",
          aiQuestion: "I open up in stages because I need to know something stays private. Using my chart, how do I build that certainty at my own pace?",
        },
        {
          label: "I'm scared of losing my grip once it's out",
          reply: "How much you tell, and when, is still yours — closeness doesn't auto-sign a contract.",
          aiQuestion: "I hold things back because once they're out I can't take them back. Using my chart, how do I keep my sense of control while getting close?",
        },
        {
          label: "I'm waiting for them to go first",
          reply: "It doesn't have to be an even trade. 'I'd like to hear your version' opens the door too.",
          aiQuestion: "I wait for them to be vulnerable first before I am. Using my chart, how do I break that standoff?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  sagittarius: {
    zh: {
      question: "为什么一被问「以后怎么打算」，我就想先岔开话题？",
      moment: "不是不想认真，是「以后」这两个字一落下来，空气就变紧了。你更相信走一段再回头看，而不是现在就把路线钉死。",
      probe: "让你想岔开的，是那个问题，还是被定下来的感觉？",
      options: [
        {
          label: "怕答应了就反悔",
          reply: "「现在我不想定死，但我很想和你一起走一段。」心意给了，期限先不签。",
          aiQuestion: "一聊到以后怎么打算我就想回避，其实是怕承诺了又反悔。结合我的星盘，怎么说既诚实又不让对方不安？",
        },
        {
          label: "怕被安排得没有余地",
          reply: "把「留点余地」直接讲出来，比临时消失好懂得多。",
          aiQuestion: "我需要关系里留余地，怕被安排得太满。结合我的星盘，怎么把这个需要说得让对方放心？",
        },
        {
          label: "我自己也还没想明白",
          reply: "「还没想明白，但不是没把你算进去」，这句话已经够认真了。",
          aiQuestion: "关于以后我自己也还没想清楚，不是不在意对方。结合我的星盘，怎么把这种不确定讲得清楚？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why do I change the subject the second someone asks about the future?",
      moment: "It isn't that you won't take it seriously — the word 'future' just tightens the air. You trust walking a stretch and looking back more than pinning a route down in advance.",
      probe: "Is it the question you're dodging, or the feeling of being pinned down?",
      options: [
        {
          label: "I'm scared I'll promise and then want out",
          reply: "'I don't want to lock a plan today, but I do want to keep walking with you.' That's a real answer without a deadline.",
          aiQuestion: "I dodge future plans because I'm afraid of promising and later wanting out. Using my chart, how do I be honest without scaring them?",
        },
        {
          label: "I hate feeling scheduled",
          reply: "Say 'I need room to breathe' up front. It's far kinder than vanishing when it gets tight.",
          aiQuestion: "I need room in a relationship and resist feeling boxed in. Using my chart, how do I say that so it lands as honesty, not distance?",
        },
        {
          label: "I genuinely haven't figured it out",
          reply: "'I don't know yet — and you're not the part I'm unsure about.' That's already serious.",
          aiQuestion: "I'm genuinely undecided about the long term, and it's not about them. Using my chart, how do I say that clearly?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  capricorn: {
    zh: {
      question: "为什么别人说「交给你我最放心」，我反而更不敢说忙不过来？",
      moment: "被信任当然踏实，可「靠谱」说久了，会变成一张不太好撕的标签。你怕的不是那件事，是让一直指望你的人落空。",
      probe: "如果这次不接，你最担心谁会怎么看你？",
      options: [
        {
          label: "怕让人失望",
          reply: "「我今天接不了，但我可以告诉你从哪儿开始。」拒绝不等于撤出。",
          aiQuestion: "别人说「交给你最放心」时我反而更不敢喊累，怕让人失望。结合我的星盘，给我一句能开口拒绝的话。",
        },
        {
          label: "怕显得不够能扛",
          reply: "「这周排不开，周三能交」，说的是时间，不是能力。",
          aiQuestion: "我怕说忙不过来会显得不够能扛。结合我的星盘，怎么说既能守住边界又不损信任？",
        },
        {
          label: "其实自己也累了，只是没当回事",
          reply: "今晚先把一件不急的事往后挪一天，不用等撑不住才休息。",
          aiQuestion: "我常常把累当成「还没到极限」，一直往后拖。结合我的星盘，怎么更早认出自己的疲惫？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why does 'I trust you with this' make it harder to say I'm overloaded?",
      moment: "Being relied on feels solid, right up until 'reliable' turns into a label you can't peel off. It isn't the task you fear — it's letting someone who counts on you down.",
      probe: "If you said no this time, whose reaction worries you most?",
      options: [
        {
          label: "I don't want to disappoint them",
          reply: "'I can't take this on today, but here's where I'd start.' Declining isn't stepping out.",
          aiQuestion: "When people say 'I trust you with this,' I feel even less able to say I'm at capacity. Using my chart, give me wording that says no without letting them down.",
        },
        {
          label: "I don't want to look less capable",
          reply: "'I can't fit it in this week; Wednesday works' talks about the calendar, not your competence.",
          aiQuestion: "I'm afraid admitting I'm overloaded makes me look less capable. Using my chart, how do I protect my limits and keep their trust?",
        },
        {
          label: "I'm tired and haven't called it tired yet",
          reply: "Push one non-urgent thing back a day tonight. You don't have to wait for a breaking point.",
          aiQuestion: "I tend to treat tiredness as 'not yet at my limit' and keep going. Using my chart, how do I notice it earlier?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  aquarius: {
    zh: {
      question: "为什么我明明很喜欢一个人，有时候却不想回消息？",
      moment: "你可能挺享受两个人聊到半夜的感觉，可一想到以后每天都得聊到半夜，就有点累了。想给自己留一个安静的晚上，和喜欢对方并不冲突。",
      probe: "你不想回消息的时候，通常在想什么？",
      options: [
        {
          label: "我只是想歇一会儿",
          reply: "「我今天有点累，想安静一晚。你刚说的事我还想听，明天我们接着聊，好吗？」把喜欢和想独处分开说，对方就不用自己猜。",
          aiQuestion: "我很喜欢对方，但有时只想安静一晚、不想回消息。结合我的星盘，怎么说能让对方明白这不是冷淡？",
        },
        {
          label: "我怕回了就没完没了",
          reply: "你担心的是聊太久，还是怕先说晚安会让对方失望？把这句原样发给对方，也是个开始。",
          aiQuestion: "我怕一回复就聊得没完没了，索性先不回。结合我的星盘，怎么给这段对话设一个舒服的收尾？",
        },
        {
          label: "我需要先把情绪自己理清楚",
          reply: "「我不是不想聊，是想先安静把这件事想明白，晚点再跟你说。」先给个时间，比消失温柔。",
          aiQuestion: "我更需要先把情绪自己理清楚再开口，常常因此晚回消息。结合我的星盘，怎么把这个节奏讲给对方？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why can I love someone and still not feel like replying tonight?",
      moment: "You might genuinely love talking until midnight with them — and then picture doing it every night, and feel the tank empty. Wanting one quiet evening doesn't cancel out liking them.",
      probe: "When you leave the message unread, what's actually going through your head?",
      options: [
        {
          label: "I just need to recharge",
          reply: "'I'm wiped and want a quiet night. I did want to hear what you said — can we pick it up tomorrow?' Liking them and needing space are two separate facts.",
          aiQuestion: "I really like someone, but sometimes I just want a quiet night instead of replying. Using my chart, how do I say that so it doesn't read as cold?",
        },
        {
          label: "I'm scared once I start, it won't stop",
          reply: "Is it the length of the chat you're worried about, or that saying goodnight first might disappoint them? Either answer is worth sending.",
          aiQuestion: "I avoid replying because once I start, the conversation might run forever. Using my chart, how do I give it a comfortable ending?",
        },
        {
          label: "I need to sort out my feelings alone first",
          reply: "'I'm not ignoring you — I want to think this through quietly and come back to you.' A time clue is kinder than silence.",
          aiQuestion: "I need to sort my feelings out by myself before I talk, so I reply late. Using my chart, how do I explain that rhythm to them?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },

  pisces: {
    zh: {
      question: "为什么别人一不高兴，我第一个先跟着沉下去？",
      moment: "你很容易把屋里的情绪接到自己身上，连对方没说出口的那点失落都替他兜着。心软很珍贵，可它也该有下班时间。",
      probe: "把别人的情绪放下的那一秒，你最想先做什么？",
      options: [
        {
          label: "怕自己不管就没人管",
          reply: "「你想我陪着，还是想自己待会儿？」把要不要接住的选择交还给对方，你就不必一直兜底。",
          aiQuestion: "别人一不高兴我就跟着扛，怕不管就没人管。结合我的星盘，怎么分清哪些情绪不是我的？",
        },
        {
          label: "分不清是对方的还是自己的",
          reply: "先离开那个房间五分钟，问自己：「刚才进门之前，我本来是什么心情？」",
          aiQuestion: "我常分不清自己是真难受，还是接住了别人的情绪。结合我的星盘，怎么把两者分开？",
        },
        {
          label: "想替对方把话说圆",
          reply: "「我在这儿，等你想说的时候听」，比替他解释更让人松口气。",
          aiQuestion: "我总想替对方把尴尬的话圆过去，结果自己很累。结合我的星盘，怎么陪着而不替对方承担？",
        },
      ],
      noneLabel: "都不像，我自己说",
      nonePlaceholder: "那时候我脑子里其实在想……",
      noneAiPrefix: "说中我的那句是：{moment}。当时我脑子里在想：{answer}。结合我的星盘，顺着这个往下聊。",
    },
    en: {
      question: "Why do I sink first whenever someone else is upset?",
      moment: "You pick up the feeling in a room before anyone says a word, and end up carrying a bit of their weather. Softness is a real gift — it just deserves an off-switch.",
      probe: "The moment you set it down, what's the first thing you'd do?",
      options: [
        {
          label: "I'm scared nobody else will",
          reply: "'Do you want me here, or would you rather be alone for a bit?' Handing the choice back means you don't have to hold it all.",
          aiQuestion: "I absorb other people's bad moods because I'm scared no one else will. Using my chart, how do I tell which feelings are actually mine?",
        },
        {
          label: "I can't tell theirs from mine",
          reply: "Step out of the room for five minutes and ask: what was my mood before they walked in?",
          aiQuestion: "I often can't tell if I'm genuinely upset or just holding someone else's mood. Using my chart, how do I separate the two?",
        },
        {
          label: "I want to smooth it over for them",
          reply: "'I'm here whenever you want to talk' goes further than explaining it away for them.",
          aiQuestion: "I smooth over other people's awkwardness and end up drained. Using my chart, how do I stay present without carrying it for them?",
        },
      ],
      noneLabel: "None of these — I'll say it myself",
      nonePlaceholder: "What was actually going through my head was…",
      noneAiPrefix: "The line that landed was: {moment}. What was going through my head: {answer}. Using my chart, take it from there.",
    },
  },
};

/** One fitting, tappable question per reading section, keyed by the Moon's element. */
export const SECTION_PROMPTS: Record<Locale, Record<"fire" | "earth" | "air" | "water", SectionPrompts>> = {
  zh: {
    fire: {
      personality: "为什么我明明很热，却总在别人面前收着？",
      love: "为什么我心动很快，真要靠近反而慢下来？",
      career: "为什么我一被人盯着，反而做不好？",
    },
    earth: {
      personality: "别人夸我靠谱，为什么我反而更不敢说累？",
      love: "我明明想靠近，为什么总先给自己留退路？",
      career: "我该继续把现有这件事磨下去，还是换个方向？",
    },
    air: {
      personality: "为什么群里话最多的人，私下反而最难开口？",
      love: "怎么说想独处，才不会让人觉得我冷淡？",
      career: "同样的活，为什么换个说法结果就差很多？",
    },
    water: {
      personality: "为什么我总先接住别人的情绪，自己的却放最后？",
      love: "为什么我明明在意，却怕先开口显得太用力？",
      career: "为什么一到要表态的场合，我就想再等等？",
    },
  },
  en: {
    fire: {
      personality: "Why do I hold back in a room when I'm actually full of energy?",
      love: "Why do I fall fast and then slow down right when it gets real?",
      career: "Why do I perform worse the moment everyone's watching?",
    },
    earth: {
      personality: "Why does being called 'reliable' make it harder to say I'm stretched?",
      love: "Why do I keep a foot near the door even when I want to stay?",
      career: "Should I keep refining what I've built, or start something new?",
    },
    air: {
      personality: "Why is the loudest person in the group chat the quietest one-on-one?",
      love: "How do I ask for time alone without sounding cold?",
      career: "Why does the same idea land completely differently depending on how I phrase it?",
    },
    water: {
      personality: "Why do I catch everyone else's feelings before my own?",
      love: "Why do I hold back first, when I'm the one who cares more?",
      career: "Why do I want one more minute before I have to say where I stand?",
    },
  },
};

export interface MomentSelection {
  copy: MomentCopy;
  ui: MomentUi;
  estimated: boolean;
  sourceLabel: string;
  sectionPrompts: SectionPrompts;
}

export function getMomentSelection(
  chart: ComputedChart,
  locale: Locale,
  signNames: { sun: string; moon: string }
): MomentSelection {
  const moonElement = (
    {
      aries: "fire", leo: "fire", sagittarius: "fire",
      taurus: "earth", virgo: "earth", capricorn: "earth",
      gemini: "air", libra: "air", aquarius: "air",
      cancer: "water", scorpio: "water", pisces: "water",
    } as const
  )[chart.moonSign];

  return {
    copy: MOMENT_COPY[chart.moonSign][locale],
    ui: MOMENT_UI[locale],
    estimated: chart.timeUnknown,
    sourceLabel: locale === "zh"
      ? `太阳${signNames.sun} · 月亮${signNames.moon}`
      : `${signNames.sun} Sun · ${signNames.moon} Moon`,
    sectionPrompts: SECTION_PROMPTS[locale][moonElement],
  };
}
