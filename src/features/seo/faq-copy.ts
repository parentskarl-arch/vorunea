import type { Locale } from "@/types";

export type FaqItem = { q: string; a: string };

/**
 * FAQ copy for the three core product pages. Every answer states only what the
 * product actually does: server-side single-shot calculation with fields
 * discarded afterwards, Equal House + Ptolemaic aspects from real ephemeris
 * data, the local-noon estimate policy for unknown birth times, and local-only
 * saved profiles. JSON-LD is generated from the same items, so any edit here
 * must stay consistent with what the page renders (Google FAQ guidelines).
 */

export const BIRTH_CHART_FAQS: Record<Locale, { title: string; items: FaqItem[] }> = {
  en: {
    title: "Birth chart FAQ",
    items: [
      {
        q: "What exactly does this birth chart calculator compute?",
        a: "Your Sun, Moon and every planet's sign and degree, the Ascendant and Midheaven, all twelve houses (Equal House, counted 30° from the Ascendant) and the major aspects between planets — all computed from astronomical ephemeris data, then explained in plain language.",
      },
      {
        q: "Why do you need my birth time and birthplace?",
        a: "The planets' signs come mostly from the date, but the Ascendant, Midheaven and house placements rotate with the Earth, so they need an exact time. The birthplace fixes the correct time zone for that moment. Date alone already gives a real chart; time and place make it yours.",
      },
      {
        q: "What if I don't know my birth time?",
        a: "Leave the time empty — never guess. Without it we skip the Ascendant, Midheaven and houses entirely, and mark Sun, Moon and planet positions as local-noon 12:00 estimates. The Moon can change signs within a single day, so when your birth date is also the Moon's sign-change day, that estimate is flagged.",
      },
      {
        q: "How is a natal chart different from a sun-sign horoscope?",
        a: "A daily horoscope writes one text for everyone of the same sign. A natal chart is computed from your exact date, time and place, so it covers what a horoscope can't: your Moon and Rising, the house each planet falls in, and the aspects that tie them together.",
      },
      {
        q: "Is my birth data stored or shared?",
        a: "Birth details are used only for the calculation you request: the minimum required fields are sent securely to the server and discarded right after the calculation finishes. Saved birth profiles stay in your browser's local storage on your device, and share cards omit your birth date, time and place.",
      },
    ],
  },
  zh: {
    title: "出生星盘常见问题",
    items: [
      {
        q: "这个星盘计算器到底算了什么？",
        a: "太阳、月亮与每颗行星的星座和度数、上升点与中天、十二宫位（自上升点起每宫 30° 的等宫制），以及行星之间的主要相位——全部由天文历表实算得出，再用平实的语言解释。",
      },
      {
        q: "为什么要填出生时间和出生地？",
        a: "行星落座主要由日期决定，但上升点、中天和宫位随地球自转而转，必须有准确时间；出生地用于确定那一刻的时区。只有日期也能算出真实星盘，时间和地点让它变成「你的」。",
      },
      {
        q: "不知道出生时间怎么办？",
        a: "把时间留空就好，不要猜。没有时间就不会计算上升点、中天与宫位，太阳、月亮和行星位置会标记为当地正午 12:00 的估算值；月亮一天内可能换座，如果你出生那天月亮恰好换座，页面会特别提示这层不确定性。",
      },
      {
        q: "本命盘和太阳星座运势有什么不同？",
        a: "每日运势是同一个星座的所有人读同一段文字；本命盘由你确切的日期、时间、地点算出，覆盖运势覆盖不了的部分：月亮与上升、每颗行星落在哪个宫位、以及把行星串起来的相位。",
      },
      {
        q: "我的出生资料会被存储或分享吗？",
        a: "出生资料只用于你发起的那一次计算：必要字段加密发送到服务器，计算完成后立即丢弃。主动保存的出生档案只存在你设备的浏览器本地；分享卡不含出生日期、时间和地点。",
      },
    ],
  },
};

export const ASTROLOGER_FAQS: Record<Locale, { title: string; items: FaqItem[] }> = {
  en: {
    title: "AI astrologer FAQ",
    items: [
      {
        q: "What can I ask the AI astrologer?",
        a: "Anything that connects a chart to a real question: why you keep meeting the same kind of person, what Venus in the 7th house means for you, how a current transit lands on your chart, or what two charts say about a relationship. Specific questions get far better answers than \"tell me my future\".",
      },
      {
        q: "Does the AI just make things up?",
        a: "No. The facts — signs, degrees, houses and aspects — are computed from astronomical ephemeris data first. The AI only turns those computed facts into plain language; it cannot invent placements or degrees. Without a configured AI key, a transparent rule-based engine writes the interpretation instead.",
      },
      {
        q: "Do I need to enter my birth data first?",
        a: "For personal answers, yes: birth date, optional time and birthplace — the same fields as the birth chart page. General questions about signs or transits work without it. If you already calculated a chart in this tab, the astrologer reuses that draft instead of asking again.",
      },
      {
        q: "What if I don't know my birth time?",
        a: "Leave it empty. The astrologer reasons from the noon-estimate placements and will not pretend to know your Rising sign or houses — the same honesty the birth chart page applies.",
      },
      {
        q: "Are my chat and birth details kept private?",
        a: "Birth details sent for the calculation are discarded right after it finishes. If an AI provider is used for wording refinement, it receives only the computed chart facts and your chosen language — never your name, exact birth timestamp, coordinates or timezone.",
      },
    ],
  },
  zh: {
    title: "AI 占星师常见问题",
    items: [
      {
        q: "可以问 AI 占星师什么？",
        a: "任何把星盘和真实问题连起来的事：为什么总遇到同类的人、金星落第七宫对你意味着什么、当前天象压在你星盘的哪个位置、两张星盘放在一起怎么看关系。问得越具体越好，「算算我的未来」这类宽泛问题反而难有有用的回答。",
      },
      {
        q: "AI 会不会瞎编？",
        a: "不会。星座、度数、宫位与相位这些事实先由天文历表实算，AI 只负责把已算出的事实讲成平实的语言，不能凭空编造落点或度数；未配置 AI 密钥时，改用透明的规则引擎生成解读。",
      },
      {
        q: "需要先填出生资料吗？",
        a: "要个性化的回答就需要：出生日期、可选的时间和出生地，与出生星盘页同一份表单。只问星座或天象的通用问题可以不填。如果你在本标签页已经算过星盘，占星师会直接复用那份草稿。",
      },
      {
        q: "不知道出生时间怎么办？",
        a: "留空即可。占星师会基于正午估算的位置来解释，不会假装知道你的上升星座或宫位——与出生星盘页同样的诚实原则。",
      },
      {
        q: "聊天内容和出生资料保密吗？",
        a: "发送到服务器参与计算的出生资料，计算完成即丢弃。若使用 AI 服务润色措辞，对方只收到已算出的星盘事实和语言选项，不含姓名、精确出生时刻、经纬度或时区。",
      },
    ],
  },
};

export const COMPATIBILITY_FAQS: Record<Locale, { title: string; items: FaqItem[] }> = {
  en: {
    title: "Compatibility FAQ",
    items: [
      {
        q: "Is this more than matching two sun signs?",
        a: "Yes. Instead of a one-line verdict from two signs, it runs a small synastry: each person's Sun, Moon, Venus and Mars are computed, and the aspects between the two charts show where you click and where friction shows up.",
      },
      {
        q: "What do we need to enter?",
        a: "Both people's birth date, an optional birth time and a birthplace each. No accounts and no names — only the data the calculation actually needs.",
      },
      {
        q: "What does the result include?",
        a: "Each person's computed placements, the key cross-chart aspects, what those mean in everyday relationship terms, and one small thing to try together. Calculated facts are kept separate from interpretation.",
      },
      {
        q: "What if one of us doesn't know the birth time?",
        a: "That person's side still works: Sun, Moon and planet signs are computed as local-noon estimates and marked as such, with no Rising sign or houses. If the Moon changed signs on that birth date, the estimate is flagged.",
      },
      {
        q: "Are our birth details stored?",
        a: "No. The pair of charts is one calculation: the minimum fields are sent securely to the server and discarded right after it finishes. A compatibility invite link encodes the data after the \"#\" — that part never reaches any server.",
      },
    ],
  },
  zh: {
    title: "合盘常见问题",
    items: [
      {
        q: "这不只是看两个太阳星座合不合？",
        a: "对。它做的是一次小型合盘：双方的太阳、月亮、金星、火星分别实算，再用两张星盘之间的相位看哪里合拍、哪里容易摩擦，而不是只给两句话的配对判决。",
      },
      {
        q: "需要填什么？",
        a: "两个人的出生日期、各自可选的出生时间和出生地。不需要注册，也不需要姓名，只要计算真正需要的资料。",
      },
      {
        q: "结果里有什么？",
        a: "双方各自算出的落座、关键的跨盘相位、这些相位在日常相处中的含义，以及一件可以一起试的小事；计算事实与解读分开呈现。",
      },
      {
        q: "有一个人不知道出生时间怎么办？",
        a: "照常可算：那一位的太阳、月亮与行星按当地正午估算并明确标记，不算上升与宫位；如果那天月亮恰好换座，页面会提示这层不确定性。",
      },
      {
        q: "两个人的资料会被保存吗？",
        a: "不会。合盘只是一次计算：必要字段加密发送到服务器，算完即丢弃。若生成合盘邀请链接，资料编码在「#」之后的部分，永远不会发送到任何服务器。",
      },
    ],
  },
};
