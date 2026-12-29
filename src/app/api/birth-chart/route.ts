import { NextResponse } from "next/server";
import { computeBirthChart, NonexistentLocalTimeError } from "@/features/birth-chart/calculator";
import { interpretChart } from "@/features/birth-chart/interpretation";
import { validateBirthInput } from "@/features/birth-chart/validation";
import { checkRateLimit } from "@/lib/rate-limit";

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
    return NextResponse.json(
      { chart, reading },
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
