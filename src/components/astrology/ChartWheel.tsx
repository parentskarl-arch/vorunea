import type { Locale } from "@/types";
import {
  SIGN_GLYPHS,
  ZODIAC_ORDER,
  type ComputedChart,
} from "@/features/birth-chart/calculator";

const CX = 200;
const CY = 200;
const OUTER_R = 180;
const BAND_INNER_R = 146;
const HOUSE_R = 142;
const DEG = Math.PI / 180;

/** Ecliptic longitude 0° (Aries) sits at 9 o'clock; longitude increases counter-clockwise. */
function polar(longitude: number, radius: number) {
  const theta = (180 - longitude) * DEG;
  return {
    x: CX + radius * Math.cos(theta),
    y: CY + radius * Math.sin(theta),
  };
}

export function ChartWheel({
  chart,
  locale,
}: {
  chart: ComputedChart;
  locale: Locale;
}) {
  const digits = (value: number) => String(value).padStart(2, "0");
  const ascStart = chart.ascendantLongitude ?? 0;

  // Spread planets that are close in longitude across concentric rings.
  const sorted = [...chart.planets].sort((a, b) => a.longitude - b.longitude);
  const radii = sorted.map((planet, index) => {
    let radius = 116;
    for (let j = 0; j < index; j += 1) {
      const diff = Math.abs(planet.longitude - sorted[j].longitude);
      const near = Math.min(diff, 360 - diff);
      if (near < 11) radius -= 20;
    }
    return Math.max(66, radius);
  });

  return (
    <svg
      viewBox="0 0 400 400"
      className="mx-auto w-full max-w-[420px]"
      role="img"
      aria-label={locale === "zh" ? "出生星盘图" : "Birth chart wheel"}
    >
      <circle cx={CX} cy={CY} r={OUTER_R} fill="none" stroke="var(--border-subtle)" strokeWidth="1.5" />
      <circle cx={CX} cy={CY} r={BAND_INNER_R} fill="none" stroke="var(--border-subtle)" strokeWidth="1" />
      <circle cx={CX} cy={CY} r={HOUSE_R} fill="none" stroke="var(--border-subtle)" strokeWidth="0.75" />
      <circle cx={CX} cy={CY} r={58} fill="none" stroke="var(--border-subtle)" strokeWidth="0.75" />

      {ZODIAC_ORDER.map((sign, index) => {
        const start = index * 30;
        const p1 = polar(start, OUTER_R);
        const p2 = polar(start, BAND_INNER_R);
        const mid = polar(start + 15, (OUTER_R + BAND_INNER_R) / 2);
        return (
          <g key={sign}>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="var(--border-subtle)" strokeWidth="0.8" />
            <text
              x={mid.x}
              y={mid.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--accent)"
              fontSize="18"
            >
              {SIGN_GLYPHS[sign]}
            </text>
          </g>
        );
      })}

      {Array.from({ length: 12 }, (_, i) => {
        const start = ascStart + i * 30;
        const p1 = polar(start, HOUSE_R);
        const p2 = polar(start, 58);
        return (
          <line
            key={`house-${i}`}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="var(--border-subtle)"
            strokeWidth="0.6"
            opacity="0.65"
          />
        );
      })}

      {chart.ascendantLongitude !== null && (() => {
        const p = polar(chart.ascendantLongitude, OUTER_R);
        const q = polar(chart.ascendantLongitude, 58);
        return (
          <g>
            <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="var(--accent-soft)" strokeWidth="1.4" />
            <text
              x={polar(chart.ascendantLongitude, OUTER_R + 12).x}
              y={polar(chart.ascendantLongitude, OUTER_R + 12).y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--accent-soft)"
              fontSize="9"
            >
              ASC
            </text>
          </g>
        );
      })()}

      {chart.midheavenLongitude !== null && (() => {
        const p = polar(chart.midheavenLongitude, OUTER_R + 12);
        return (
          <text
            x={p.x}
            y={p.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--muted)"
            fontSize="9"
          >
            MC
          </text>
        );
      })()}

      {sorted.map((planet, index) => {
        const radius = radii[index];
        const pos = polar(planet.longitude, radius);
        const isLuminary = planet.id === "Sun" || planet.id === "Moon";
        return (
          <g key={planet.id}>
            <line
              x1={polar(planet.longitude, 58).x}
              y1={polar(planet.longitude, 58).y}
              x2={polar(planet.longitude, BAND_INNER_R).x}
              y2={polar(planet.longitude, BAND_INNER_R).y}
              stroke="var(--border-subtle)"
              strokeWidth="0.45"
            />
            <circle
              cx={pos.x}
              cy={pos.y}
              r={isLuminary ? 13 : 10}
              fill="var(--surface)"
              stroke={isLuminary ? "var(--accent)" : "var(--border-subtle)"}
              strokeWidth={isLuminary ? "1.2" : "0.8"}
            />
            <text
              x={pos.x}
              y={pos.y + 0.5}
              textAnchor="middle"
              dominantBaseline="central"
              fill={isLuminary ? "var(--accent-soft)" : "var(--foreground)"}
              fontSize={isLuminary ? "14" : "12"}
            >
              {planet.glyph}
            </text>
            <text
              x={pos.x}
              y={pos.y + (isLuminary ? 21 : 18)}
              textAnchor="middle"
              fill="var(--muted)"
              fontSize="7.5"
            >
              {digits(planet.degree)}°
            </text>
          </g>
        );
      })}

      <text
        x={CX}
        y={CY - 6}
        textAnchor="middle"
        fill="var(--accent-soft)"
        fontSize="11"
        letterSpacing="2"
      >
        ASTRA
      </text>
      <text x={CX} y={CY + 12} textAnchor="middle" fill="var(--muted)" fontSize="8">
        {chart.birthDate}
      </text>
    </svg>
  );
}
