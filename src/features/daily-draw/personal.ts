import {
  computeBirthChart,
  ZODIAC_ELEMENTS,
} from "@/features/birth-chart/calculator";
import { hasConsent, listProfiles } from "@/lib/profile-store";
import type { DailySky } from "@/features/horoscope/calculator";
import { SIGN_NAMES } from "@/features/birth-chart/share-card";
import type { Locale, ZodiacSignId } from "@/types";

/**
 * Optional personalization for the Daily Draw.
 *
 * Reads the visitor's own consented, device-local birth profile (never a
 * server-side profile) and relates today's real Moon to their natal Sun and
 * Moon signs. Deterministic, private, and entirely optional: without a saved
 * profile the draw simply stays non-personal.
 */

export interface NatalContext {
  sunSign: ZodiacSignId;
  moonSign: ZodiacSignId;
  timeUnknown: boolean;
}

export function readNatalContext(): NatalContext | null {
  if (!hasConsent()) return null;
  const profile = listProfiles()[0];
  if (!profile?.birthDate) return null;
  const lat = profile.lat ?? profile.city?.lat;
  const lon = profile.lon ?? profile.city?.lon;
  if (lat === undefined || lon === undefined) return null;
  try {
    const chart = computeBirthChart({
      birthDate: profile.birthDate,
      birthTime: profile.birthTime,
      lat,
      lon,
      placeLabel: profile.placeLabel ?? "",
      dstChoice: undefined,
    });
    const sun = chart.planets.find((p) => p.id === "Sun");
    const moon = chart.planets.find((p) => p.id === "Moon");
    if (!sun || !moon) return null;
    return { sunSign: sun.sign, moonSign: moon.sign, timeUnknown: chart.timeUnknown };
  } catch {
    return null;
  }
}

export interface PersonalReading {
  line: string;
  estimated: boolean;
}

function elementOf(sign: ZodiacSignId): string {
  return ZODIAC_ELEMENTS[sign];
}

export function buildPersonalReading(
  sky: DailySky,
  natal: NatalContext,
  locale: Locale
): PersonalReading {
  const signNames = SIGN_NAMES[locale];
  const moonToday = sky.moonSign;
  const zh = locale === "zh";
  let line: string;

  if (moonToday === natal.moonSign) {
    line = zh
      ? `今天的月亮走进你的月亮星座（${signNames[natal.moonSign]}）——老朋友来了，情绪比平时更好读，适合听听自己心里那句没说出口的话。`
      : `Today's Moon walks through your Moon sign (${signNames[natal.moonSign]}) — an old friend. Feelings read easier than usual; listen for the sentence you have not said out loud.`;
  } else if (moonToday === natal.sunSign) {
    line = zh
      ? `今天的月亮和你的太阳同座（${signNames[natal.sunSign]}）——状态容易归位，趁这股劲儿做那件你一直想做的事。`
      : `Today's Moon sits with your Sun (${signNames[natal.sunSign]}) — you tend to feel like yourself again. Use that momentum on the thing you keep postponing.`;
  } else if (elementOf(moonToday) === elementOf(natal.sunSign)) {
    line = zh
      ? `今天的月亮在${signNames[moonToday]}，和你的太阳（${signNames[natal.sunSign]}）同属一个元素——节拍相近，顺着来比硬扛省力。`
      : `Today's Moon is in ${signNames[moonToday]}, the same element as your Sun (${signNames[natal.sunSign]}) — the rhythm matches; go with it rather than against it.`;
  } else if (elementOf(moonToday) === elementOf(natal.moonSign)) {
    line = zh
      ? `今天的月亮在${signNames[moonToday]}，和你的月亮（${signNames[natal.moonSign]}）同一个元素——感觉是熟的，这张卡说的可能正是你最近的心情。`
      : `Today's Moon is in ${signNames[moonToday]}, the same element as your Moon (${signNames[natal.moonSign]}) — the feeling is familiar; this card may be describing your recent mood.`;
  } else {
    line = zh
      ? `今天的月亮在${signNames[moonToday]}，和你的太阳（${signNames[natal.sunSign]}）、月亮（${signNames[natal.moonSign]}）都不同拍——陌生一点也没关系，恰好换个角度照自己。`
      : `Today's Moon is in ${signNames[moonToday]} — out of phase with both your Sun (${signNames[natal.sunSign]}) and Moon (${signNames[natal.moonSign]}). A little unfamiliar is fine; it is exactly the angle you rarely check.`;
  }

  return { line, estimated: natal.timeUnknown };
}
