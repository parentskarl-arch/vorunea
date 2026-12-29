import type { Locale } from "@/types";

/**
 * Optional weather context for the daily horoscope page.
 *
 * This module is strictly independent of the astronomical calculation layer:
 * it consumes real-time meteorological observations from Open-Meteo and turns
 * them into a single contextual note. It never produces a score, never modifies
 * `DailySky` or `SignForecast`, and never claims that weather changes a chart.
 */

export type WeatherSensitivity =
  | "default"
  | "summer-lover"
  | "summer-hater"
  | "rain-hater"
  | "unaffected";

export const WEATHER_SENSITIVITIES: readonly WeatherSensitivity[] = [
  "default",
  "summer-lover",
  "summer-hater",
  "rain-hater",
  "unaffected",
] as const;

export type WeatherCondition = "comfortable" | "cool" | "hot" | "wet" | "overcast";

export interface WeatherSnapshot {
  city: string;
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number; // mm
  humidity: number; // %
  cloudCover: number; // %
  weatherCode: number; // WMO weather interpretation code
  timezone: string;
}

export interface WeatherContext {
  condition: WeatherCondition;
  description: string;
  headline: string;
  note: string;
  source: "Open-Meteo";
  independentFromChart: true;
}

/** WMO weather interpretation codes used by Open-Meteo's daily `weather_code`. */
const WMO_DESCRIPTIONS: Record<number, { zh: string; en: string }> = {
  0: { zh: "晴", en: "Clear sky" },
  1: { zh: "大部晴朗", en: "Mainly clear" },
  2: { zh: "局部多云", en: "Partly cloudy" },
  3: { zh: "阴", en: "Overcast" },
  45: { zh: "有雾", en: "Fog" },
  48: { zh: "雾凇", en: "Depositing rime fog" },
  51: { zh: "轻毛毛雨", en: "Light drizzle" },
  53: { zh: "毛毛雨", en: "Moderate drizzle" },
  55: { zh: "浓毛毛雨", en: "Dense drizzle" },
  56: { zh: "冻毛毛雨", en: "Light freezing drizzle" },
  57: { zh: "浓冻毛毛雨", en: "Dense freezing drizzle" },
  61: { zh: "小雨", en: "Slight rain" },
  63: { zh: "中雨", en: "Moderate rain" },
  65: { zh: "大雨", en: "Heavy rain" },
  66: { zh: "冻雨", en: "Light freezing rain" },
  67: { zh: "强冻雨", en: "Heavy freezing rain" },
  71: { zh: "小雪", en: "Slight snowfall" },
  73: { zh: "中雪", en: "Moderate snowfall" },
  75: { zh: "大雪", en: "Heavy snowfall" },
  77: { zh: "雪粒", en: "Snow grains" },
  80: { zh: "阵雨", en: "Rain showers" },
  81: { zh: "强阵雨", en: "Moderate rain showers" },
  82: { zh: "暴雨", en: "Violent rain showers" },
  85: { zh: "阵雪", en: "Slight snow showers" },
  86: { zh: "强阵雪", en: "Heavy snow showers" },
  95: { zh: "雷阵雨", en: "Thunderstorm" },
  96: { zh: "雷阵雨伴小冰雹", en: "Thunderstorm with slight hail" },
  99: { zh: "雷阵雨伴强冰雹", en: "Thunderstorm with heavy hail" },
};

export function describeWeatherCode(code: number, locale: Locale): string {
  return WMO_DESCRIPTIONS[code]?.[locale] ?? (locale === "zh" ? "天气实况" : "Current conditions");
}

/**
 * Comfort-zone classification (ordered, deterministic):
 *   wet > hot > cool > overcast > comfortable
 * Thresholds follow the published weather–mood comfort zone (~20–30 °C,
 * humidity <= 80%, no precipitation) rather than any astrological input.
 */
export function classifyWeather(s: WeatherSnapshot): WeatherCondition {
  if (s.precipitation >= 1 || s.humidity >= 80) return "wet";
  if (s.tempMax >= 30) return "hot";
  if (s.tempMax <= 15 || s.tempMin <= 5) return "cool";
  if (s.cloudCover >= 80) return "overcast";
  return "comfortable";
}

const NOTES: Record<
  WeatherCondition,
  Record<WeatherSensitivity | "default", { zh: string; en: string }>
> = {
  comfortable: {
    default: {
      zh: "温度与湿度都在舒适区，适合把需要专注或出门沟通的事安排在今天。",
      en: "Temperature and humidity are in the comfort zone — a good day for focused work or conversations outside.",
    },
    "summer-lover": {
      zh: "光照与温度合你胃口，想推进的事可以放到户外或靠窗的位置。",
      en: "Light and warmth suit you today; put what you want to move forward near a window or outdoors.",
    },
    "summer-hater": {
      zh: "今天不算闷热，正是把搁置的事拿出来慢慢做的舒服窗口。",
      en: "Not muggy today — a comfortable window for picking up something you have put aside.",
    },
    "rain-hater": {
      zh: "眼下没有降水，出门前看一眼云量就够，不必替天气预留太多心理负担。",
      en: "No rain in sight; a quick glance at the cloud cover is enough before heading out.",
    },
    unaffected: {
      zh: "当地天气平稳，按自己的节奏安排今天即可。",
      en: "Local conditions are steady; follow your own pace today.",
    },
  },
  cool: {
    default: {
      zh: "偏凉，身体会先替你把节奏放慢一点；出门加件外套，把需要体温的事安排在室内。",
      en: "On the cool side: layer up before going out and keep anything that needs steady energy indoors.",
    },
    "summer-lover": {
      zh: "对你来说今天偏冷，容易想缩起来；给自己留一段暖和、不被打扰的时间。",
      en: "Colder than you like today — make room for a warm, uninterrupted stretch before taking on the day.",
    },
    "summer-hater": {
      zh: "凉一些反而合你意，适合清爽地处理积压事务，不必逼自己打起十二分精神。",
      en: "Cooler weather suits you; clear out backlog at an easy pace without forcing high energy.",
    },
    "rain-hater": {
      zh: "气温偏低且体感收敛，出门把保暖做足，计划里少塞一两个约会更从容。",
      en: "Cool and contained: dress warmly and leave one or two fewer errands in the schedule.",
    },
    unaffected: {
      zh: "当地气温偏低，按实际体感添衣即可。",
      en: "Cooler locally; adjust layers to how it actually feels.",
    },
  },
  hot: {
    default: {
      zh: "气温偏高，午后容易浮躁；把要紧的判断放上午，给身体留补水和阴凉的间隙。",
      en: "Warm enough to fray patience by afternoon; put important decisions earlier and build in water and shade.",
    },
    "summer-lover": {
      zh: "热度正合你意，重要安排可以放室外；仍记得补水，别把兴致耗到过曝。",
      en: "This warmth is your kind of weather — outdoor plans can work well; just keep water close.",
    },
    "summer-hater": {
      zh: "今天偏热，对你消耗会更明显；尽量避开正午外出，把节奏压低一档。",
      en: "Hotter than is comfortable for you; avoid midday exposure and drop the pace a notch.",
    },
    "rain-hater": {
      zh: "虽然没下雨，但热度本身就会耗神；安排上留出可随时退回室内的余地。",
      en: "Dry but draining in the heat; keep an easy retreat indoors in your plans.",
    },
    unaffected: {
      zh: "当地气温偏高，注意补水与作息即可。",
      en: "Warm locally; keep hydrated and pace yourself.",
    },
  },
  wet: {
    default: {
      zh: "有降水或湿度偏高，容易发沉犯困；把外出事项往后挪，今天先做能坐着完成的事。",
      en: "Rain or high humidity can make the day feel heavy; postpone outdoor errands and favour work you can do seated.",
    },
    "summer-lover": {
      zh: "潮湿会压住你平时的劲头，别把它当成状态问题；室内留一件能慢慢完成的小事。",
      en: "Dampness may dampen your usual drive — it is the weather, not your mood; keep one gentle indoor task ready.",
    },
    "summer-hater": {
      zh: "湿气重加上不舒服的温度，今天不必硬撑效率；把期待调低，给自己留退路。",
      en: "Humidity and uncomfortable warmth make this a low-ceiling day; lower the bar rather than pushing through.",
    },
    "rain-hater": {
      zh: "降水正好撞上你最敏感的天气，情绪和体力都容易打折扣；今天优先做不需要出门、也不需要立刻表态的事。",
      en: "Rain is the condition you feel most, so give yourself slack: stick to tasks that need neither travel nor an instant answer.",
    },
    unaffected: {
      zh: "当地有降水或湿度偏高，出门记得带伞。",
      en: "Wet or humid locally; take an umbrella if you head out.",
    },
  },
  overcast: {
    default: {
      zh: "云层厚、光照少，容易略微走神；把需要灵感的事放短一点，先完成一件确定的小事。",
      en: "Thick cloud and low light can scatter attention; keep creative work short and land one clear task first.",
    },
    "summer-lover": {
      zh: "少了阳光你会明显提不起劲，今天别把重要决定押在午后；点盏亮一点的灯也有用。",
      en: "Low light tends to flatten your energy; avoid big calls this afternoon and brighten your workspace.",
    },
    "summer-hater": {
      zh: "阴天反而轻松，适合安静整理与复盘，不用急着把日程填满。",
      en: "Overcast skies take the edge off — good for tidy-ups and review without a packed calendar.",
    },
    "rain-hater": {
      zh: "天色发沉但没下雨，先确认预报再决定出门；给计划留个可改期的备份。",
      en: "Grey without rain yet: check the forecast before committing and keep a reschedulable backup.",
    },
    unaffected: {
      zh: "当地云量偏多，按原计划进行即可。",
      en: "Cloudy locally; your plans can proceed as they are.",
    },
  },
};

export function buildWeatherContext(
  s: WeatherSnapshot,
  locale: Locale,
  sensitivity: WeatherSensitivity = "default"
): WeatherContext {
  const condition = classifyWeather(s);
  const description = describeWeatherCode(s.weatherCode, locale);
  const temp = `${Math.round(s.tempMin)}–${Math.round(s.tempMax)}°C`;
  const headline =
    locale === "zh"
      ? `${temp} · ${description} · 湿度 ${Math.round(s.humidity)}%`
      : `${temp} · ${description} · Humidity ${Math.round(s.humidity)}%`;
  const key = WEATHER_SENSITIVITIES.includes(sensitivity) ? sensitivity : "default";
  return {
    condition,
    description,
    headline,
    note: NOTES[condition][key][locale],
    source: "Open-Meteo",
    independentFromChart: true,
  };
}
