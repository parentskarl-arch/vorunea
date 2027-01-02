import { NextResponse } from "next/server";
import { computeBirthChart, NonexistentLocalTimeError } from "@/features/birth-chart/calculator";
import { validateBirthInput } from "@/features/birth-chart/validation";
import { getCareerView } from "@/features/birth-chart/career";
import { generateCareerAi } from "@/features/birth-chart/career-ai";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "/api/career/ai");
  if (limit.blocked) return limit.blocked;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const envelope = body as Record<string, unknown>;
  const validated = validateBirthInput(envelope?.profile ?? envelope);
  if (!validated.ok) {
    return NextResponse.json({ ...validated.body, error: "Invalid profile" }, { status: validated.status, headers: limit.headers });
  }
  try {
    const chart = computeBirthChart(validated.input);
    const view = getCareerView(chart, validated.locale);
    const ai = await generateCareerAi(chart, view, validated.locale);
    return NextResponse.json({ ai }, { headers: { ...limit.headers, "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof NonexistentLocalTimeError) {
      return NextResponse.json({ error: "Nonexistent local time" }, { status: 400, headers: limit.headers });
    }
    return NextResponse.json({ error: "Unable to generate career view" }, { status: 400, headers: limit.headers });
  }
}
