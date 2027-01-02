import { SUN_COPY, type PlacementCopy, type PlacementLocaleCopy } from "./planet-sun";
import { MOON_COPY } from "./planet-moon";
import { VENUS_COPY } from "./planet-venus";
import { MARS_COPY } from "./planet-mars";
import type { Locale, ZodiacSignId } from "@/types";

export type { PlacementCopy, PlacementLocaleCopy };

/** All 48 planet-in-sign combinations, each natively written for both locales. */
export const PLACEMENT_COPY: Record<string, PlacementCopy> = {
  ...Object.fromEntries(Object.entries(SUN_COPY).map(([sign, copy]) => [`sun-${sign}`, copy])),
  ...Object.fromEntries(Object.entries(MOON_COPY).map(([sign, copy]) => [`moon-${sign}`, copy])),
  ...Object.fromEntries(Object.entries(VENUS_COPY).map(([sign, copy]) => [`venus-${sign}`, copy])),
  ...Object.fromEntries(Object.entries(MARS_COPY).map(([sign, copy]) => [`mars-${sign}`, copy])),
};

export function getPlacementCopy(id: string, lang: Locale): PlacementLocaleCopy | null {
  return PLACEMENT_COPY[id]?.[lang] ?? null;
}

export function hasPlacementCopy(id: string): boolean {
  return id in PLACEMENT_COPY;
}

export function placementSign(id: string): ZodiacSignId | null {
  const [, sign] = id.split("-");
  return sign as ZodiacSignId | null;
}
