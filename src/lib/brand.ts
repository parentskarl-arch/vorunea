/**
 * Single source of truth for the public brand name.
 *
 * Rename consistently across source, bilingual messages, PWA manifest and docs:
 *   node scripts/rename-brand.mjs <NewName> [--dry-run]
 *
 * The script reads BRAND_NAME as the current name, replaces standalone word
 * occurrences (\\bASTRA\\b) and updates this constant. Environment variable
 * keys such as ASTRA_AI_API_KEY and ASTRA_BASE_URL are intentionally untouched.
 */
export const BRAND_NAME = "Vorunea" as const;
export const BRAND_TAGLINE = "Your Cosmic Guide" as const;
