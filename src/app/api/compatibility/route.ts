import { after, NextResponse } from "next/server";
import { computeBirthChart, NonexistentLocalTimeError } from "@/features/birth-chart/calculator";
import { validateBirthInput } from "@/features/birth-chart/validation";
import { computeSynastry } from "@/features/compatibility/calculator";
import { interpretCompatibility, type CompatibilityReading } from "@/features/compatibility/interpretation";
import {
  compatibilityAiKey,
  generateCompatibilityAi,
  type CompatibilityAiContent,
} from "@/features/compatibility/ai-prose";
import { getCachedContent } from "@/lib/reading-cache";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

function applyAi(reading: CompatibilityReading, ai: CompatibilityAiContent): CompatibilityReading {
  return {
    ...reading,
    headline: ai.headline,
    summary: ai.summary,
    strengths: ai.strengths,
    watchOuts: ai.watchOuts,
    advice: ai.advice,
  };
}

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "/api/compatibility");
  if (limit.blocked) return limit.blocked;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const envelope = body as Record<string, unknown>;
  const a = validateBirthInput(envelope?.personA);
  if (!a.ok) {
    return NextResponse.json({ ...a.body, error: "Invalid profile A" }, { status: a.status });
  }
  const b = validateBirthInput(envelope?.personB);
  if (!b.ok) {
    return NextResponse.json({ ...b.body, error: "Invalid profile B" }, { status: b.status });
  }

  try {
    const chartA = computeBirthChart(a.input);
    const chartB = computeBirthChart(b.input);
    const metrics = computeSynastry(chartA, chartB);
    const reading = interpretCompatibility(chartA, chartB, metrics, a.locale);
    const key = compatibilityAiKey(chartA, chartB, metrics, a.locale);
    const cached = await getCachedContent<CompatibilityAiContent>(key);
    if (cached) {
      return NextResponse.json(
        {
          a: { chart: chartA },
          b: { chart: chartB },
          metrics,
          reading: applyAi(reading, cached),
          readingKey: key,
          asyncStatus: "ready",
        },
        { headers: { ...limit.headers, "Cache-Control": "no-store" } }
      );
    }
    after(async () => {
      await generateCompatibilityAi(chartA, chartB, metrics, reading, a.locale);
    });
    return NextResponse.json(
      {
        a: { chart: chartA },
        b: { chart: chartB },
        metrics,
        reading,
        readingKey: key,
        asyncStatus: "pending",
      },
      { headers: { ...limit.headers, "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof NonexistentLocalTimeError) {
      return NextResponse.json(
        { error: "Nonexistent local time", code: "NONEXISTENT_LOCAL_TIME" },
        { status: 400 }
      );
    }
    console.error("[compatibility] calculation failed", error);
    return NextResponse.json({ error: "Unable to calculate compatibility" }, { status: 400 });
  }
}
