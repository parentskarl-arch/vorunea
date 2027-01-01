import type { JourneyState, JourneyStep } from "@/lib/journey-store";

/**
 * The feature spine: a single ordered path every page can point along.
 *
 *   daily_draw / horoscope → birth_chart → astrologer → compatibility → weekly/monthly
 *
 * `pickNextStep` is pure: given the page the visitor is on and what this
 * device has already completed, it returns the one next step worth offering
 * plus an optional secondary link. Copy lives in ./copy.ts.
 */

export type NextStepTarget =
  | "horoscope"
  | "daily_draw"
  | "birth_chart"
  | "astrologer"
  | "career"
  | "compatibility"
  | "weekly"
  | "monthly";

export type NextStepSource = JourneyStep | "weekly" | "monthly" | "article";

export interface NextStep {
  target: NextStepTarget;
  secondary: NextStepTarget | null;
}

const PATHS: Record<NextStepTarget, string> = {
  horoscope: "/horoscope",
  daily_draw: "/daily-draw",
  birth_chart: "/birth-chart",
  astrologer: "/ai-astrologer",
  career: "/birth-chart",
  compatibility: "/compatibility",
  weekly: "/horoscope/weekly",
  monthly: "/horoscope/monthly",
};

/** Link href for a next-step target, tagged for campaign attribution. */
export function nextStepHref(target: NextStepTarget): string {
  const anchor = target === "career" ? "#career-view" : "";
  return `${PATHS[target]}?utm_campaign=cross_next_${target}${anchor}`;
}

export function nextStepPath(target: NextStepTarget): string {
  return PATHS[target];
}

export function pickNextStep(current: NextStepSource, journey: JourneyState): NextStep {
  const done = journey.done ?? {};
  const chart = Boolean(done.birth_chart);
  const astrologer = Boolean(done.astrologer);
  const compatibility = Boolean(done.compatibility);
  const horoscope = Boolean(done.horoscope);

  /** The spine everyone continues along: chart → astrologer → compatibility. */
  const spine = (secondary: NextStepTarget): NextStep => {
    if (!chart) return { target: "birth_chart", secondary };
    if (!astrologer) return { target: "astrologer", secondary: "compatibility" };
    if (!compatibility) return { target: "compatibility", secondary: "astrologer" };
    return { target: secondary, secondary: null };
  };

  switch (current) {
    case "daily_draw":
      return spine(horoscope ? "weekly" : "horoscope");
    case "horoscope":
      return spine("daily_draw");
    case "birth_chart":
      if (!astrologer) return { target: "astrologer", secondary: "compatibility" };
      if (!compatibility) return { target: "compatibility", secondary: "astrologer" };
      return { target: "career", secondary: "daily_draw" };
    case "astrologer":
      if (!compatibility) return { target: "career", secondary: "compatibility" };
      return { target: "career", secondary: "daily_draw" };
    case "compatibility":
      if (!astrologer) return { target: "astrologer", secondary: "daily_draw" };
      return { target: "career", secondary: "daily_draw" };
    case "weekly":
      if (!chart) return { target: "birth_chart", secondary: "monthly" };
      if (!astrologer) return { target: "astrologer", secondary: "monthly" };
      return { target: "daily_draw", secondary: "career" };
    case "monthly":
      if (!chart) return { target: "birth_chart", secondary: "weekly" };
      if (!astrologer) return { target: "astrologer", secondary: "weekly" };
      return { target: "daily_draw", secondary: "career" };
    case "article":
      if (!chart) return { target: "birth_chart", secondary: "daily_draw" };
      return { target: "daily_draw", secondary: "astrologer" };
    default:
      return { target: "daily_draw", secondary: "horoscope" };
  }
}
