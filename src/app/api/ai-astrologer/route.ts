import { after, NextResponse } from "next/server";
import { computeBirthChart } from "@/features/birth-chart/calculator";
import { validateBirthInput } from "@/features/birth-chart/validation";
import { chartFacts, interpretDeepChart } from "@/features/ai-reading/interpreter";
import {
  astrologerAnswerKey,
  chartReadingKey,
  generateAstrologerAnswerWithLlm,
  generateChartReadingWithLlm,
  isLlmConfigured,
} from "@/features/ai-reading/llm";
import { interpretTopic, TOPIC_IDS, type TopicId } from "@/features/ai-reading/questions";
import {
  getCachedAiAnswer,
  getCachedAiReading,
  setCachedAiAnswer,
  setCachedAiReading,
} from "@/lib/reading-cache";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;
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
      if (rule.outOfScope) {
        return NextResponse.json(
          {
            kind: "answer",
            mode: "rule",
            topic: rule.topic,
            outOfScope: true,
            question,
            answer: rule.answer,
            facts,
            headline: `${chart.sunSign} · ${chart.moonSign}`,
            asyncStatus: "ready",
          },
          { headers: { ...limit.headers, "Cache-Control": "no-store" } }
        );
      }
      const answerKey = astrologerAnswerKey(facts, validated.locale, question);
      const cached = await getCachedAiAnswer(answerKey);
      if (cached) {
        return NextResponse.json(
          {
            kind: "answer",
            mode: "ai",
            topic: rule.topic,
            outOfScope: false,
            question,
            answer: cached,
            facts,
            headline: `${chart.sunSign} · ${chart.moonSign}`,
            answerKey,
            asyncStatus: "ready",
          },
          { headers: { ...limit.headers, "Cache-Control": "no-store" } }
        );
      }
      if (isLlmConfigured()) {
        after(async () => {
          try {
            const ai = await generateAstrologerAnswerWithLlm(
              chart,
              question,
              rule.answer,
              facts,
              validated.locale
            );
            if (ai) await setCachedAiAnswer(answerKey, ai);
            else console.warn("[ai-astrologer] async AI answer fell back to rules", answerKey);
          } catch (error) {
            console.error("[ai-astrologer] async AI answer failed", error);
          }
        });
      }
      return NextResponse.json(
        {
          kind: "answer",
          mode: "rule",
          topic: rule.topic,
          outOfScope: false,
          question,
          answer: rule.answer,
          facts,
          headline: `${chart.sunSign} · ${chart.moonSign}`,
          answerKey,
          asyncStatus: isLlmConfigured() ? "pending" : "ready",
        },
        { headers: { ...limit.headers, "Cache-Control": "no-store" } }
      );
    }

    const ruleReading = interpretDeepChart(chart, validated.locale);
    // Same key as /api/birth-chart: one chart produces one cached AI reading.
    const readingKey = chartReadingKey(facts, validated.locale, chart);
    const cachedReading = await getCachedAiReading(readingKey);
    if (cachedReading) {
      return NextResponse.json(
        { kind: "reading", reading: cachedReading, facts, mode: "ai", readingKey, asyncStatus: "ready" },
        { headers: { ...limit.headers, "Cache-Control": "no-store" } }
      );
    }
    if (isLlmConfigured()) {
      after(async () => {
        try {
          const ai = await generateChartReadingWithLlm(chart, ruleReading, facts);
          if (ai.mode === "ai") await setCachedAiReading(readingKey, ai);
          else console.warn("[ai-astrologer] async AI reading fell back to rules", readingKey);
        } catch (error) {
          console.error("[ai-astrologer] async AI reading failed", error);
        }
      });
    }
    return NextResponse.json(
      {
        kind: "reading",
        reading: ruleReading,
        facts,
        mode: "rule",
        readingKey,
        asyncStatus: isLlmConfigured() ? "pending" : "ready",
      },
      { headers: { ...limit.headers, "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[ai-astrologer] failed", error);
    return NextResponse.json({ error: "Unable to generate reading" }, { status: 400 });
  }
}
