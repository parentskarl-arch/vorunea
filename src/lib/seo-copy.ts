/**
 * Keyword-mapped <title> / meta description overrides for search landing pages.
 *
 * Rules:
 * - Every entry is written natively for its locale (not translated from the
 *   other language) and keeps the page's honest promise; no hard-sell words
 *   and no prediction claims.
 * - English titles stay within ~60 characters, Chinese within ~30 full-width
 *   characters; descriptions within ~160 Latin / ~90 Chinese characters.
 * - Pages missing from this table keep the title/description declared on the
 *   page itself.
 */
export interface SeoCopy {
  en: { title: string; description: string };
  zh: { title: string; description: string };
}

export const SEO_COPY: Record<string, SeoCopy> = {
  "": {
    en: {
      title: "Vorunea — Free Birth Chart & Daily Horoscope",
      description:
        "Free birth chart calculator with real ephemeris data, plus daily, weekly and monthly horoscopes and love compatibility — bilingual in English and 中文.",
    },
    zh: {
      title: "Vorunea — 免费出生星盘与每日运势",
      description:
        "基于真实天文历表的免费出生星盘计算，配每日、每周、每月运势与爱情合盘；中英双语，免注册，出生资料只留在本机。",
    },
  },
  "/birth-chart": {
    en: {
      title: "Free Birth Chart & Natal Chart Calculator | Vorunea",
      description:
        "Calculate your free birth chart (natal chart) with real planetary positions: Sun, Moon and Rising signs, Venus and Mars signs, twelve houses and aspects. No signup needed.",
    },
    zh: {
      title: "免费出生星盘计算器 · 本命盘与真实星历 | Vorunea",
      description:
        "用真实天文历表计算出生星盘（本命盘）：太阳、月亮、上升、金星、火星、十二宫与相位，附中英双语解读；免注册，出生资料只留在本机。",
    },
  },
  "/horoscope": {
    en: {
      title: "Daily Horoscope — Today's Real Sky | Vorunea",
      description:
        "Today's horoscope grounded in real astronomy: Moon sign, planetary placements and a close aspect, plus one small thing to try today. Bilingual English and 中文.",
    },
    zh: {
      title: "每日运势 · 按真实天象计算 | Vorunea",
      description:
        "今天的运势依据真实天象计算：月亮星座、行星落点与紧密相位，再给你一件今天就能试的小事。十二星座全有，中英双语。",
    },
  },
  "/horoscope/weekly": {
    en: {
      title: "Weekly Horoscope — Seven Days at a Glance | Vorunea",
      description:
        "A real-transit look at the week ahead for all 12 signs: Monday to Sunday, exact New and Full Moons, sign ingresses, and one thing worth an afternoon.",
    },
    zh: {
      title: "每周运势 · 一次看七天 | Vorunea",
      description:
        "按真实天象计算的本周运势：周一到周日、精确新月满月与换座时间，十二星座各有一件值得专门留个下午的事。",
    },
  },
  "/horoscope/monthly": {
    en: {
      title: "Monthly Horoscope — Plan the Month by Week | Vorunea",
      description:
        "A month of real transits for all 12 signs: week-by-week focus, exact lunar phases and one question worth revisiting at the end of the month.",
    },
    zh: {
      title: "每月运势 · 按周翻这个月 | Vorunea",
      description:
        "把一个月按周展开：十二星座的月度重点、精确月相与值得月底回头再看一眼的问题，全部按真实星历计算。",
    },
  },
  "/compatibility": {
    en: {
      title: "Zodiac Compatibility Calculator — Love & Synastry | Vorunea",
      description:
        "See how two charts get along: real synastry aspects, love compatibility, what clicks, where you clash, and one line you can send. A fun, honest read — not a verdict on love.",
    },
    zh: {
      title: "星座合盘 · 免费星盘配对 | Vorunea",
      description:
        "用真实星盘配对看两个人的相处：哪里自然合拍、哪里容易较劲，生成一张可分享的配对卡，再带走一句能发给对方的话。",
    },
  },
  "/compatibility/pairs": {
    en: {
      title: "Zodiac Sign Pairings — All 66 Sun-Sign Combinations | Vorunea",
      description:
        "Browse all 66 zodiac pairings, from Aries and Taurus to Aquarius and Pisces: what clicks, where pacing differs, and one practical thing to try — grounded in each sign's profile, not predictions.",
    },
    zh: {
      title: "十二星座配对全览 · 66 组组合 | Vorunea",
      description:
        "从白羊与金牛到水瓶与双鱼，66 组星座配对逐一拆解：哪里合拍、节奏差在哪儿、可以一起试什么；基于星座特质，不做关系预测。",
    },
  },
  "/daily-draw": {
    en: {
      title: "Daily Star Card — Your Free Daily Draw | Vorunea",
      description:
        "Draw one free card each day, anchored in a real sky fact: a line that names your day and one small action you can do today. Bilingual, no predictions.",
    },
    zh: {
      title: "每日星签 · 每天第一签免费 | Vorunea",
      description:
        "每天抽一张星签，以当天真实星象为背景：一句说到你心里的话，加一件今天就能做的小事。中英双语，不预言、不读心。",
    },
  },
  "/ai-astrologer": {
    en: {
      title: "AI Astrologer — Ask an Astrologer About Your Chart | Vorunea",
      description:
        "Ask an AI astrologer grounded in your computed chart: personality, love, work and timing. Answers use real placements — never invented degrees.",
    },
    zh: {
      title: "AI 占星师 · 从你的星盘出发 | Vorunea",
      description:
        "向 AI 占星师提问：性格、关系、工作与时机。回答只基于已经计算好的真实星盘，不编造度数，中英双语。",
    },
  },
  "/zodiac": {
    en: {
      title: "12 Zodiac Signs — Dates, Traits & Meaning | Vorunea",
      description:
        "Profiles of all 12 zodiac signs: dates, element, ruling planet, strengths, blind spots, and a daily horoscope for each sign.",
    },
    zh: {
      title: "十二星座 · 日期、性格与守护星 | Vorunea",
      description:
        "十二星座全解：日期范围、元素、守护星、长处与盲点，每个星座配每日运势与性格解读。",
    },
  },
  "/planets": {
    en: {
      title: "Sun, Moon, Venus & Mars in the 12 Signs | Vorunea",
      description:
        "48 plain-language guides to Sun, Moon, Venus and Mars in every zodiac sign: how each placement shows up, its blind spot, and one thing to try.",
    },
    zh: {
      title: "行星落座全览 · 日月金火 × 十二星座 | Vorunea",
      description:
        "太阳、月亮、金星、火星落在十二星座的 48 篇指南：日常呈现、常见盲点与一件可试的小事，不做预测。",
    },
  },
  "/journal": {
    en: {
      title: "Astrology Journal — Signs, Houses & Planets | Vorunea",
      description:
        "Plain-language astrology guides: Sun, Moon and Rising signs, Venus and Mercury signs, the twelve houses, and every New and Full Moon in 2027.",
    },
    zh: {
      title: "占星专栏 · 星座、宫位与星象指南 | Vorunea",
      description:
        "不追热点的占星指南：太阳、月亮与上升，金星与水星，十二宫，以及每一次新月与满月。",
    },
  },
  "/cosmic-calendar": {
    en: {
      title: "Cosmic Calendar 2027 — Moons & Retrogrades | Vorunea",
      description:
        "Every New Moon, Full Moon, sign ingress and retrograde period in 2027, computed from the real ephemeris and shown in your local timezone.",
    },
    zh: {
      title: "宇宙日历 2027 · 新月满月与逆行 | Vorunea",
      description:
        "2027 年每一次新月、满月、换座与逆行，按真实星历计算，按你的本地时区显示。",
    },
  },
};

/** Short labels for breadcrumb chevrons, keyed by path segment. */
export const BREADCRUMB_LABELS: Record<string, { en: string; zh: string }> = {
  horoscope: { en: "Daily Horoscope", zh: "每日运势" },
  weekly: { en: "Weekly Horoscope", zh: "每周运势" },
  monthly: { en: "Monthly Horoscope", zh: "每月运势" },
  "birth-chart": { en: "Birth Chart", zh: "出生星盘" },
  compatibility: { en: "Compatibility", zh: "星座合盘" },
  pairs: { en: "Sign Pairings", zh: "星座配对" },
  "daily-draw": { en: "Daily Star Card", zh: "每日星签" },
  "ai-astrologer": { en: "AI Astrologer", zh: "AI 占星师" },
  zodiac: { en: "Zodiac Signs", zh: "十二星座" },
  planets: { en: "Planets in Signs", zh: "行星落座" },
  journal: { en: "Journal", zh: "占星专栏" },
  "cosmic-calendar": { en: "Cosmic Calendar", zh: "宇宙日历" },
  start: { en: "Start Here", zh: "从这里开始" },
};

/** Sign ids -> display names for /zodiac/<sign> breadcrumbs. */
export const BREADCRUMB_SIGNS: Record<string, { en: string; zh: string }> = {
  aries: { en: "Aries", zh: "白羊座" },
  taurus: { en: "Taurus", zh: "金牛座" },
  gemini: { en: "Gemini", zh: "双子座" },
  cancer: { en: "Cancer", zh: "巨蟹座" },
  leo: { en: "Leo", zh: "狮子座" },
  virgo: { en: "Virgo", zh: "处女座" },
  libra: { en: "Libra", zh: "天秤座" },
  scorpio: { en: "Scorpio", zh: "天蝎座" },
  sagittarius: { en: "Sagittarius", zh: "射手座" },
  capricorn: { en: "Capricorn", zh: "摩羯座" },
  aquarius: { en: "Aquarius", zh: "水瓶座" },
  pisces: { en: "Pisces", zh: "双鱼座" },
};
