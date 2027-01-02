import type { Locale } from "@/types";
import { PAIR_COPY_1, type PairCopy } from "./pair-copy-1";
import { PAIR_COPY_2 } from "./pair-copy-2";
import { PAIR_COPY_3 } from "./pair-copy-3";

/** All 66 unordered sign pairings, with independent English and Chinese copy. */
export const PAIR_COPY: Record<string, Record<Locale, PairCopy>> = {
  ...PAIR_COPY_1,
  ...PAIR_COPY_2,
  ...PAIR_COPY_3,
};

export type { PairCopy };
