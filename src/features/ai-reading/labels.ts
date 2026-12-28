import type { ZodiacSignId } from "../../types";
import type { Locale } from "../../types";

/** Bilingual labels for the interpretation and synastry layers (no React/i18n dependency). */

export const SIGN_NAMES: Record<Locale, Record<ZodiacSignId, string>> = {
  en: {
    aries: "Aries", taurus: "Taurus", gemini: "Gemini", cancer: "Cancer",
    leo: "Leo", virgo: "Virgo", libra: "Libra", scorpio: "Scorpio",
    sagittarius: "Sagittarius", capricorn: "Capricorn", aquarius: "Aquarius", pisces: "Pisces",
  },
  zh: {
    aries: "白羊座", taurus: "金牛座", gemini: "双子座", cancer: "巨蟹座",
    leo: "狮子座", virgo: "处女座", libra: "天秤座", scorpio: "天蝎座",
    sagittarius: "射手座", capricorn: "摩羯座", aquarius: "水瓶座", pisces: "双鱼座",
  },
};

export const PLANET_NAMES: Record<Locale, Record<string, string>> = {
  en: {
    Sun: "Sun", Moon: "Moon", Mercury: "Mercury", Venus: "Venus", Mars: "Mars",
    Jupiter: "Jupiter", Saturn: "Saturn", Uranus: "Uranus", Neptune: "Neptune", Pluto: "Pluto",
  },
  zh: {
    Sun: "太阳", Moon: "月亮", Mercury: "水星", Venus: "金星", Mars: "火星",
    Jupiter: "木星", Saturn: "土星", Uranus: "天王星", Neptune: "海王星", Pluto: "冥王星",
  },
};
