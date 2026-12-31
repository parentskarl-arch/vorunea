/**
 * Feature funnel metrics computed from the anonymous event snapshot.
 *
 * Pure functions only — no I/O, no Next.js imports — so the same numbers can be
 * produced by scripts/metrics-report.mjs and asserted in tests.
 *
 * Counting rules (口径) are explicit on every row: each rate is
 * numerator / denominator over the selected range, with denominators defined
 * by the funnel step before it, never by a made-up target. Events carry no
 * identifiers, so "人" here means counted events/visits on this device-deduped
 * scale (回访 is device-local and reported once per day).
 */

export interface MetricsSnapshot {
  from: string;
  to: string;
  total: number;
  byEvent: Record<string, number>;
  byEventDetail: Record<string, number>;
  byDayEvent?: Record<string, number>;
  bySource?: Record<string, number>;
  byEventSource?: Record<string, number>;
  byEventCampaign?: Record<string, number>;
}

export interface Bilingual {
  zh: string;
  en: string;
}

export interface MetricRow {
  key: string;
  label: Bilingual;
  value: number;
  /** Denominator used for the rate; null for plain counts. */
  base: number | null;
  /** 0..1 or null when the denominator is 0. */
  rate: number | null;
  /** How the number is counted, stated in one line. */
  rule: Bilingual;
}

export interface FeatureMetrics {
  id: "daily_draw" | "horoscope" | "birth_chart" | "compatibility" | "astrologer";
  label: Bilingual;
  rows: MetricRow[];
}

export interface SignShare {
  sign: string;
  count: number;
  share: number | null;
}

export interface FeatureMetricsResult {
  from: string;
  to: string;
  total: number;
  features: FeatureMetrics[];
  signDistribution: SignShare[];
  nextStepClicks: Array<{ target: string; count: number }>;
  ranking: Array<{ id: string; label: Bilingual; visits: number; completions: number; shares: number; returns: number }>;
}

export const ZODIAC_SIGNS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

function count(s: MetricsSnapshot, event: string): number {
  return s.byEvent[event] ?? 0;
}

function detailCount(s: MetricsSnapshot, event: string, detail: string): number {
  return s.byEventDetail[`${event}|${detail}`] ?? 0;
}

function sumDetails(s: MetricsSnapshot, event: string, details: readonly string[]): number {
  return details.reduce((total, d) => total + detailCount(s, event, d), 0);
}

function ratio(numerator: number, denominator: number): number | null {
  return denominator > 0 ? numerator / denominator : null;
}

function rateRow(
  key: string,
  label: Bilingual,
  numerator: number,
  denominator: number,
  rule: Bilingual
): MetricRow {
  return { key, label, value: numerator, base: denominator, rate: ratio(numerator, denominator), rule };
}

function countRow(key: string, label: Bilingual, value: number, rule: Bilingual): MetricRow {
  return { key, label, value, base: null, rate: null, rule };
}

function shiftDay(day: string, delta: number): string {
  const t = Date.parse(`${day}T00:00:00Z`);
  if (!Number.isFinite(t)) return day;
  return new Date(t + delta * 86400000).toISOString().slice(0, 10);
}

function daysInRange(from: string, to: string): string[] {
  const out: string[] = [];
  let cursor = from;
  const end = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(end)) return out;
  // Guard against malformed ranges.
  for (let i = 0; i < 400; i += 1) {
    out.push(cursor);
    if (cursor === to) break;
    cursor = shiftDay(cursor, 1);
    if (Date.parse(`${cursor}T00:00:00Z`) > end) break;
  }
  return out;
}

/** Sum of `event` on the day before each day in [from, to]; the base for 次日回访率. */
function previousDaySum(s: MetricsSnapshot, event: string, from: string, to: string): number {
  const byDay = s.byDayEvent ?? {};
  let total = 0;
  for (const day of daysInRange(from, to)) {
    total += byDay[`${shiftDay(day, -1)}|${event}`] ?? 0;
  }
  return total;
}

const SHARE_DETAILS = {
  daily_draw: ["daily_card"] as const,
  chart: ["chart", "chart_award"] as const,
  compatibility: ["compatibility"] as const,
};

export function buildFeatureMetrics(s: MetricsSnapshot): FeatureMetricsResult {
  const dailyView = count(s, "daily_card_view");
  const dailyStart = count(s, "daily_card_start");
  const dailyComplete = count(s, "daily_card_complete");
  const dailyRedraw = count(s, "daily_card_redraw");
  const dailyShare = sumDetails(s, "share_created", SHARE_DETAILS.daily_draw);
  const dailyReturnD1 = detailCount(s, "return_visit", "daily_draw_d1");
  const dailyReturnDn = detailCount(s, "return_visit", "daily_draw_dn");
  const dailyPrevComplete = previousDaySum(s, "daily_card_complete", s.from, s.to);

  const hView = count(s, "horoscope_daily_visit");
  const hSign = count(s, "horoscope_sign_selected");
  const hClick = count(s, "horoscope_interaction_click");
  const hHistory = count(s, "horoscope_history_view");

  const cView = count(s, "birth_chart_view");
  const cStart = count(s, "birth_chart_start");
  const cGen = count(s, "chart_generated");
  const cToAstro = count(s, "chart_to_astrologer");

  const kView = count(s, "compatibility_view");
  const kStart = count(s, "compatibility_start");
  const kGen = count(s, "compatibility_generated");
  const kShare = sumDetails(s, "share_created", SHARE_DETAILS.compatibility);

  const aView = count(s, "astrologer_view");
  const aStart = count(s, "astrologer_start");
  const aReading = count(s, "reading_generated");
  const aQuestion = count(s, "astrologer_question");
  const aReturn = detailCount(s, "return_visit", "astrologer");

  const features: FeatureMetrics[] = [
    {
      id: "daily_draw",
      label: { zh: "每日星签", en: "Daily Draw" },
      rows: [
        countRow("view", { zh: "访问", en: "Visits" }, dailyView, {
          zh: "daily_card_view 次数（进入星签页）",
          en: "daily_card_view events (opened the draw page)",
        }),
        rateRow("start_rate", { zh: "开始抽签率", en: "Draw-start rate" }, dailyStart, dailyView, {
          zh: "daily_card_start（首次点击抽签按钮）/ daily_card_view",
          en: "daily_card_start (first tap on the draw button) / daily_card_view",
        }),
        rateRow("first_rate", { zh: "首签率", en: "First-draw rate" }, dailyComplete, dailyView, {
          zh: "daily_card_complete / daily_card_view（当天第一张完成 / 访问）",
          en: "daily_card_complete / daily_card_view",
        }),
        rateRow("redraw_rate", { zh: "二次抽签率", en: "Redraw rate" }, dailyRedraw, dailyComplete, {
          zh: "daily_card_redraw / daily_card_complete（花星尘再抽 / 首签完成）",
          en: "daily_card_redraw / daily_card_complete",
        }),
        rateRow("share_rate", { zh: "分享率", en: "Share rate" }, dailyShare, dailyComplete, {
          zh: "share_created(daily_card) / daily_card_complete",
          en: "share_created(daily_card) / daily_card_complete",
        }),
        rateRow(
          "next_day_return_rate",
          { zh: "次日回访率", en: "Next-day return rate" },
          dailyReturnD1,
          dailyPrevComplete,
          {
            zh: "return_visit(daily_draw_d1) / 前一日 daily_card_complete 之和（本机按日去重）",
            en: "return_visit(daily_draw_d1) / previous-day daily_card_complete (device-deduped per day)",
          }
        ),
        countRow("return_later", { zh: "隔日回访（次日后）", en: "Returned after a longer gap" }, dailyReturnDn, {
          zh: "return_visit(daily_draw_dn)，隔 2 天及以上再次打开",
          en: "return_visit(daily_draw_dn): reopened 2+ days later",
        }),
      ],
    },
    {
      id: "horoscope",
      label: { zh: "每日运势", en: "Daily Horoscope" },
      rows: [
        countRow("view", { zh: "访问", en: "Visits" }, hView, {
          zh: "horoscope_daily_visit 次数",
          en: "horoscope_daily_visit events",
        }),
        rateRow("sign_rate", { zh: "十二星座选择率", en: "Sign-selection rate" }, hSign, hView, {
          zh: "horoscope_sign_selected / horoscope_daily_visit",
          en: "horoscope_sign_selected / horoscope_daily_visit",
        }),
        rateRow("interaction_rate", { zh: "互动点击率", en: "Interaction rate" }, hClick, hView, {
          zh: "horoscope_interaction_click（晚间自评选项）/ horoscope_daily_visit",
          en: "horoscope_interaction_click (evening check-in) / horoscope_daily_visit",
        }),
        rateRow("history_rate", { zh: "历史回看率", en: "Past-date view rate" }, hHistory, hView, {
          zh: "horoscope_history_view（打开非今天的日期）/ horoscope_daily_visit",
          en: "horoscope_history_view (opened a past date) / horoscope_daily_visit",
        }),
        countRow(
          "weekly_monthly",
          { zh: "周运 / 月运访问", en: "Weekly / Monthly visits" },
          count(s, "horoscope_weekly_visit") + count(s, "horoscope_monthly_visit"),
          {
            zh: "horoscope_weekly_visit + horoscope_monthly_visit",
            en: "horoscope_weekly_visit + horoscope_monthly_visit",
          }
        ),
      ],
    },
    {
      id: "birth_chart",
      label: { zh: "出生星盘", en: "Birth Chart" },
      rows: [
        countRow("view", { zh: "访问", en: "Visits" }, cView, {
          zh: "birth_chart_view 次数",
          en: "birth_chart_view events",
        }),
        rateRow("start_rate", { zh: "开始填写率", en: "Form-start rate" }, cStart, cView, {
          zh: "birth_chart_start / birth_chart_view",
          en: "birth_chart_start / birth_chart_view",
        }),
        rateRow("success_rate", { zh: "成功计算率", en: "Calculation-success rate" }, cGen, cStart, {
          zh: "chart_generated / birth_chart_start",
          en: "chart_generated / birth_chart_start",
        }),
        rateRow("to_astrologer_rate", { zh: "进入 AI 占星师比例", en: "Hand-off to AI astrologer" }, cToAstro, cGen, {
          zh: "chart_to_astrologer（点击入口或「问 AI」）/ chart_generated",
          en: "chart_to_astrologer (CTA or ask-AI) / chart_generated",
        }),
      ],
    },
    {
      id: "compatibility",
      label: { zh: "爱情合盘", en: "Compatibility" },
      rows: [
        countRow("view", { zh: "访问", en: "Visits" }, kView, {
          zh: "compatibility_view 次数",
          en: "compatibility_view events",
        }),
        rateRow("start_rate", { zh: "开始填写率", en: "Form-start rate" }, kStart, kView, {
          zh: "compatibility_start / compatibility_view",
          en: "compatibility_start / compatibility_view",
        }),
        rateRow("success_rate", { zh: "成功计算率", en: "Calculation-success rate" }, kGen, kStart, {
          zh: "compatibility_generated / compatibility_start",
          en: "compatibility_generated / compatibility_start",
        }),
        rateRow("share_rate", { zh: "分享率", en: "Share rate" }, kShare, kGen, {
          zh: "share_created(compatibility) / compatibility_generated",
          en: "share_created(compatibility) / compatibility_generated",
        }),
      ],
    },
    {
      id: "astrologer",
      label: { zh: "AI 占星师", en: "AI Astrologer" },
      rows: [
        countRow("view", { zh: "访问", en: "Visits" }, aView, {
          zh: "astrologer_view 次数",
          en: "astrologer_view events",
        }),
        rateRow("start_rate", { zh: "开始对话率", en: "Chat-start rate" }, aStart, aView, {
          zh: "astrologer_start（提交出生资料、请求首次解读）/ astrologer_view",
          en: "astrologer_start (submitted profile for the first reading) / astrologer_view",
        }),
        rateRow("reading_rate", { zh: "首次解读完成率", en: "First-reading completion" }, aReading, aView, {
          zh: "reading_generated / astrologer_view",
          en: "reading_generated / astrologer_view",
        }),
        rateRow("question_rate", { zh: "后续提问率", en: "Follow-up question rate" }, aQuestion, aReading, {
          zh: "astrologer_question / reading_generated",
          en: "astrologer_question / reading_generated",
        }),
        rateRow("return_rate", { zh: "回访率", en: "Return rate" }, aReturn, aView, {
          zh: "return_visit(astrologer) / astrologer_view（同期近似，本机按日去重）",
          en: "return_visit(astrologer) / astrologer_view (same-period proxy, device-deduped)",
        }),
      ],
    },
  ];

  const totalSigns = ZODIAC_SIGNS.reduce((sum, sign) => sum + detailCount(s, "horoscope_sign_selected", sign), 0);
  const signDistribution: SignShare[] = ZODIAC_SIGNS.map((sign) => {
    const countForSign = detailCount(s, "horoscope_sign_selected", sign);
    return { sign, count: countForSign, share: ratio(countForSign, totalSigns) };
  });

  const nextStepClicks = Object.entries(s.byEventDetail)
    .filter(([key]) => key.startsWith("next_step_click|"))
    .map(([key, n]) => ({ target: key.split("|")[1], count: n }))
    .sort((a, b) => b.count - a.count || a.target.localeCompare(b.target));

  const ranking = [
    { id: "daily_draw", label: features[0].label, visits: dailyView, completions: dailyComplete, shares: dailyShare, returns: dailyReturnD1 + dailyReturnDn },
    { id: "horoscope", label: features[1].label, visits: hView, completions: hSign, shares: 0, returns: detailCount(s, "return_visit", "horoscope") },
    { id: "birth_chart", label: features[2].label, visits: cView, completions: cGen, shares: sumDetails(s, "share_created", SHARE_DETAILS.chart), returns: detailCount(s, "return_visit", "birth_chart") },
    { id: "compatibility", label: features[3].label, visits: kView, completions: kGen, shares: kShare, returns: detailCount(s, "return_visit", "compatibility") },
    { id: "astrologer", label: features[4].label, visits: aView, completions: aReading, shares: 0, returns: aReturn },
  ].sort((a, b) => b.completions - a.completions || b.visits - a.visits || a.id.localeCompare(b.id));

  return { from: s.from, to: s.to, total: s.total, features, signDistribution, nextStepClicks, ranking };
}

/** Short percentage for console/report output; "—" when there is no base yet. */
export function formatRate(rate: number | null): string {
  if (rate === null) return "—";
  return `${(rate * 100).toFixed(1)}%`;
}
