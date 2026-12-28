import { NextResponse } from "next/server";
import { z } from "zod";
import { CITIES } from "@/features/birth-chart/cities";
import { computeBirthChart } from "@/features/birth-chart/calculator";
import { interpretChart } from "@/features/birth-chart/interpretation";

const requestSchema = z
  .object({
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
    birthTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid time format")
      .nullable()
      .optional(),
    cityId: z.string().optional(),
    placeLabel: z.string().trim().max(120).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lon: z.number().min(-180).max(180).optional(),
    locale: z.enum(["en", "zh"]).default("en"),
  })
  .superRefine((data, ctx) => {
    const [y, m, d] = data.birthDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (
      dt.getUTCFullYear() !== y ||
      dt.getUTCMonth() !== m - 1 ||
      dt.getUTCDate() !== d ||
      y < 1900 ||
      y > 2100
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["birthDate"],
        message: "Date out of supported range (1900-2100)",
      });
    }
    if (!data.cityId && (data.lat === undefined || data.lon === undefined)) {
      ctx.addIssue({
        code: "custom",
        path: ["cityId"],
        message: "Select a city or provide coordinates",
      });
    }
  });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const city = data.cityId ? CITIES.find((c) => c.id === data.cityId) : undefined;
  if (data.cityId && !city) {
    return NextResponse.json({ error: "Unknown city" }, { status: 400 });
  }

  const lat = city?.lat ?? data.lat!;
  const lon = city?.lon ?? data.lon!;
  const placeLabel = city
    ? data.locale === "zh"
      ? city.zh
      : city.en
    : (data.placeLabel ?? `${lat.toFixed(2)}, ${lon.toFixed(2)}`);

  try {
    const chart = computeBirthChart({
      birthDate: data.birthDate,
      birthTime: data.birthTime ?? null,
      lat,
      lon,
      placeLabel,
    });
    const reading = interpretChart(chart, data.locale);
    return NextResponse.json(
      { chart, reading },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[birth-chart] calculation failed", error);
    return NextResponse.json(
      { error: "Unable to calculate chart for this location" },
      { status: 400 }
    );
  }
}
