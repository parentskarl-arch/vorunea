import { NextResponse } from "next/server";
import { computeBirthChart } from "@/features/birth-chart/calculator";
import { validateBirthInput } from "@/features/birth-chart/validation";
import { chartFacts, interpretDeepChart } from "@/features/ai-reading/interpreter";
import { generateAiReading, polishAnswerWithLlm } from "@/features/ai-reading/llm";
import { interpretTopic, TOPIC_IDS, type TopicId } from "@/features/ai-reading/questions";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_QUESTION_LENGTH = 500;

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "/api/ai-astrologer");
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
  const payload = body as Record<string, unknown>;
  const question = typeof payload.question === "string" ? payload.question.trim() : "";
  if (question.length > MAX_QUESTION_LENGTH) {
    return NextResponse.json({ error: "Question too long" }, { status: 400 });
  }
  const topic: TopicId | undefined =
    typeof payload.topic === "string" && TOPIC_IDS.includes(payload.topic as TopicId)
      ? (payload.topic as TopicId)
      : undefined;

  try {
    const chart = computeBirthChart(validated.input);
    const facts = chartFacts(chart, validated.locale);

    if (question) {
      const rule = interpretTopic(question, chart, validated.locale, topic);
      const answer = rule.outOfScope
        ? rule.answer
        : await polishAnswerWithLlm(chart, rule.answer, facts, validated.locale);
      return NextResponse.json(
        {
          kind: "answer",
          mode: rule.outOfScope ? "rule" : answer === rule.answer ? "rule" : "ai",
          topic: rule.topic,
          outOfScope: rule.outOfScope,
          question,
          answer,
          facts,
          headline: `${chart.sunSign} · ${chart.moonSign}`,
        },
        { headers: { ...limit.headers, "Cache-Control": "no-store" } }
      );
    }

    const ruleReading = interpretDeepChart(chart, validated.locale);
    const reading = await generateAiReading(chart, ruleReading, facts);
    return NextResponse.json(
      { kind: "reading", reading, facts },
      { headers: { ...limit.headers, "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[ai-astrologer] failed", error);
    return NextResponse.json({ error: "Unable to generate reading" }, { status: 400 });
  }
}
