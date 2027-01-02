/** Shared certainty guard for all LLM prose surfaces. */
export const FORBIDDEN_CERTAINTY = /保证|一定会|注定|必然|百分百|guaranteed|will definitely|certain to|must happen/i;

// Disclaimers legitimately use words like "不是保证" / "not guaranteed".
// Strip explicitly negated phrases before checking for deterministic promises.
const NEGATED_CERTAINTY =
  /(?:不是|并非|并不|不能|不会|不可|无法|绝不|不|没|无|not|never|no|cannot|can't|won't|isn't|aren't)(?:\s*(?:一个|一种|一份|什么|the|a|an))?\s*(?:保证|一定会|注定|必然|百分百|guaranteed|will definitely|certain to|must happen)/gi;

export function hasForbiddenCertainty(text: string): boolean {
  return FORBIDDEN_CERTAINTY.test(text.replace(NEGATED_CERTAINTY, " "));
}
