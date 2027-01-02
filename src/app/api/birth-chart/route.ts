import { after, NextResponse } from "next/server";
import { computeBirthChart, NonexistentLocalTimeError } from "@/features/birth-chart/calculator";
import { interpretChart } from "@/features/birth-chart/interpretation";
import { validateBirthInput } from "@/features/birth-chart/validation";
import { chartFacts, interpretDeepChart } from "@/features/ai-reading/interpreter";
import {
  chartReadingKey,
  generateChartReadingWithLlm,
  isChartLlmConfigured,
} from "@/features/ai-reading/llm";
import { getCachedAiReading, setCachedAiReading } from "@/lib/reading-cache";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "/api/birth-chart");
  if (limit.blocked) return limit.blocked;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const validated = validateBirthInput(body);
  if (!validated.ok) {
    return NextResponse.json(validated.body, { status: validated.status });
  }

  try {
    const chart = computeBirthChart(validated.input);
    const reading = interpretChart(chart, validated.locale);
    const facts = chartFacts(chart, validated.locale);
    const ruleDeep = interpretDeepChart(chart, validated.locale);
    const key = chartReadingKey(facts, validated.locale, chart);

    const cached = await getCachedAiReading(key);
    if (cached) {
      return NextResponse.json(
        { chart, reading, deep: cached, mode: "ai", facts, readingKey: key, asyncStatus: "ready" },
        { headers: { ...limit.headers, "Cache-Control": "no-store" } }
      );
    }

    if (isChartLlmConfigured()) {
      after(async () => {
        try {
          const ai = await generateChartReadingWithLlm(chart, ruleDeep, facts);
          if (ai.mode === "ai") await setCachedAiReading(key, ai);
          else console.warn("[birth-chart] async AI reading fell back to rules", key);
        } catch (error) {
          console.error("[birth-chart] async AI reading failed", error);
        }
      });
      return NextResponse.json(
        {
          chart,
          reading,
          deep: ruleDeep,
          mode: "rule",
          facts,
          readingKey: key,
          asyncStatus: "pending",
        },
        { headers: { ...limit.headers, "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { chart, reading, deep: ruleDeep, mode: "rule", facts, readingKey: key, asyncStatus: "ready" },
      { headers: { ...limit.headers, "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof NonexistentLocalTimeError) {
      return NextResponse.json(
        { error: "Nonexistent local time", code: "NONEXISTENT_LOCAL_TIME", timezone: chartTimezone(validated) },
        { status: 400 }
      );
    }
    console.error("[birth-chart] calculation failed", error);
    return NextResponse.json({ error: "Unable to calculate chart for this location" }, { status: 400 });
  }
}

function chartTimezone(validated: Extract<ReturnType<typeof validateBirthInput>, { ok: true }>): string {
  return validated.input.timezone ?? "";
}
