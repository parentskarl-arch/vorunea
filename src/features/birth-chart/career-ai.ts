import type { Locale } from "@/types";
import { generateModuleContent, safeContentProse } from "../ai-reading/content-llm";
import { chartFacts } from "../ai-reading/interpreter";
import type { ComputedChart } from "./calculator";
import type { CareerView } from "./career";

/** AI wording layer for the career lens, grounded in the computed birth chart. */

export interface CareerAiContent {
  talent: string;
  traits: string[];
  pillarNotes: string[];
}

export async function generateCareerAi(
  chart: ComputedChart,
  view: CareerView,
  locale: Locale
): Promise<CareerAiContent | null> {
  const facts = chartFacts(chart, locale);
  const zh = locale === "zh";
  const guard = { minLength: 24, maxLength: 420 };
  return generateModuleContent<CareerAiContent>({
    prefix: "v",
    locale,
    facts,
    system: zh
      ? "基于真实计算出的出生星盘写职场视角文案。只使用事实表中的星象，不承诺职业结果、收入或职位。"
      : "Write a career-lens reading from the computed birth chart. Refer only to the fact sheet; never promise jobs, income or status.",
    user: [
      `Language: ${zh ? "Simplified Chinese" : "English"}`,
      `Birth time known: ${!chart.timeUnknown}`,
      `Canonical computed facts (the ONLY chart facts you may refer to):`,
      ...facts,
      `Rule baseline (structure only, do not copy its sentences):`,
      JSON.stringify({ talent: view.talent, traits: view.traits, pillars: view.pillars.map((p) => ({ label: p.label, value: p.value, note: p.note })) }),
      zh
        ? "用简体中文原生写作，不翻译英文。talent 是一个 4–12 字的角色标签；traits 为 3 条、每条 35–75 字，分别对应方向、工作节奏与长期成长；pillarNotes 为 3 条、每条 30–65 字，顺序与基线 pillars 一致。不要照抄基线，不要虚构上升、中天或宫位。"
        : "Write natively in English, never translate Chinese. talent is a 3–7 word role label; traits has 3 items of 20–45 words each for direction, work rhythm and long-game growth; pillarNotes has 3 items of 18–40 words in the same order as the baseline pillars. Do not copy the baseline or invent an Ascendant, Midheaven or house.",
      `Return JSON only with keys: talent (string), traits (array of 3 strings), pillarNotes (array of 3 strings).`,
    ].join("\n"),
    validate: (value) =>
      Boolean(
        value &&
        typeof value.talent === "string" &&
        value.talent.trim().length >= 3 &&
        value.talent.trim().length <= 45 &&
        Array.isArray(value.traits) &&
        value.traits.length === 3 &&
        value.traits.every((s) => typeof s === "string" && safeContentProse(s, facts, locale, guard)) &&
        Array.isArray(value.pillarNotes) &&
        value.pillarNotes.length === 3 &&
        value.pillarNotes.every((s) => typeof s === "string" && safeContentProse(s, facts, locale, { ...guard, minLength: 20 }))
      ),
  });
}
