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
      ? `今天的月亮走进你的月亮星座（${signNames[natal.moonSign]}）——老朋友登门。情绪比平时好读，适合听听心里那句一直没说出口的话。`
      : `Today's Moon walks through your Moon sign (${signNames[natal.moonSign]}) — an old friend at the door. Feelings read easier than usual; listen for the sentence you haven't said out loud.`;
  } else if (moonToday === natal.sunSign) {
    line = zh
      ? `今天的月亮和你的太阳同座（${signNames[natal.sunSign]}）——今天容易找回「这才是我」的状态。趁这股劲儿，把一直拖着的那件事办了。`
      : `Today's Moon sits with your Sun (${signNames[natal.sunSign]}) — an "actually feels like me" kind of day. Ride that energy and clear the thing you keep postponing.`;
  } else if (elementOf(moonToday) === elementOf(natal.sunSign)) {
    line = zh
      ? `今天的月亮在${signNames[moonToday]}，和你的太阳（${signNames[natal.sunSign]}）同属一个元素——节拍对上了。顺着来，比硬扛省力得多。`
      : `Today's Moon is in ${signNames[moonToday]}, the same element as your Sun (${signNames[natal.sunSign]}) — the rhythm matches. Going with it beats grinding against it.`;
  } else if (elementOf(moonToday) === elementOf(natal.moonSign)) {
    line = zh
      ? `今天的月亮在${signNames[moonToday]}，和你的月亮（${signNames[natal.moonSign]}）同一个元素——这种感觉很熟。这张卡说的，可能正是你最近的心情。`
      : `Today's Moon is in ${signNames[moonToday]}, the same element as your Moon (${signNames[natal.moonSign]}) — a familiar feeling. This card may be describing your recent mood.`;
  } else {
    line = zh
      ? `今天的月亮在${signNames[moonToday]}，和你的太阳（${signNames[natal.sunSign]}）、月亮（${signNames[natal.moonSign]}）都不同拍——有点陌生也没关系，正好换个角度照照自己。`
      : `Today's Moon is in ${signNames[moonToday]} — out of phase with both your Sun (${signNames[natal.sunSign]}) and Moon (${signNames[natal.moonSign]}). A little unfamiliar is fine; it's an angle you rarely check, and that's the point.`;
  }

  return { line, estimated: natal.timeUnknown };
}
