import type { ZodiacSignId } from "@/types";
import { ZODIAC_PROFILES, type ZodiacSignProfile } from "./data";
import { ZODIAC_AI_COPY } from "./ai-copy.generated";

/** Static sign page profile with LLM-written editorial copy when available. */
export function getZodiacPageProfile(sign: ZodiacSignId): ZodiacSignProfile {
  const base = ZODIAC_PROFILES[sign];
  const ai = ZODIAC_AI_COPY[sign];
  if (!ai) return base;
  return {
    ...base,
    overview: { en: ai.en.overview ?? base.overview.en, zh: ai.zh.overview ?? base.overview.zh },
    strengths: { en: ai.en.strengths ?? base.strengths.en, zh: ai.zh.strengths ?? base.strengths.zh },
    challenges: { en: ai.en.challenges ?? base.challenges.en, zh: ai.zh.challenges ?? base.challenges.zh },
    love: { en: ai.en.love ?? base.love.en, zh: ai.zh.love ?? base.love.zh },
    career: { en: ai.en.career ?? base.career.en, zh: ai.zh.career ?? base.career.zh },
    action: { en: ai.en.action ?? base.action.en, zh: ai.zh.action ?? base.action.zh },
  };
}
