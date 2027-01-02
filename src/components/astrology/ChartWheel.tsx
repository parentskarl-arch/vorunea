import type { Locale } from "@/types";
import {
  ASPECT_GLYPHS,
  SIGN_GLYPHS,
  ZODIAC_ORDER,
  type AspectType,
  type ComputedChart,
} from "@/features/birth-chart/calculator";

const CX = 240;
const CY = 240;
const OUTER_R = 214;
const TICK_INNER_R = 206;
const BAND_INNER_R = 176;
const HOUSE_R = 172;
const CORE_R = 66;
const DEG = Math.PI / 180;

/** Ecliptic longitude 0° (Aries) sits at 9 o'clock; longitude increases counter-clockwise. */
function polar(longitude: number, radius: number) {
  const theta = (180 - longitude) * DEG;
  return {
    x: CX + radius * Math.cos(theta),
    y: CY + radius * Math.sin(theta),
  };
}

const ASPECT_COLORS: Record<AspectType, string> = {
  conjunction: "#F3D08A",
  sextile: "#7EC8E3",
  square: "#E27A7A",
  trine: "#86C8A0",
  opposition: "#D89BC4",
};

const STAR_FIELD = [
  [38, 52, 1.1], [92, 24, 0.8], [428, 36, 1.2], [456, 108, 0.9],
  [24, 184, 0.8], [452, 296, 1.0], [54, 428, 1.1], [402, 452, 0.9],
  [148, 18, 0.7], [312, 22, 0.9], [16, 322, 0.8], [466, 402, 0.7],
];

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
    let radius = 136;
    for (let j = 0; j < index; j += 1) {
      const diff = Math.abs(planet.longitude - sorted[j].longitude);
      const near = Math.min(diff, 360 - diff);
      if (near < 10) radius -= 19;
    }
    return Math.max(84, radius);
  });
  const planetRadius = new Map(sorted.map((planet, index) => [planet.id, radii[index]]));
  const planetById = new Map(chart.planets.map((planet) => [planet.id, planet]));

  return (
    <svg
      viewBox="0 0 480 480"
      className="chart-reveal mx-auto w-full max-w-[460px]"
      role="img"
      aria-label={locale === "zh" ? "出生星盘图" : "Birth chart wheel"}
    >
      <defs>
        <radialGradient id="astra-space" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#151C38" />
          <stop offset="60%" stopColor="#0B1023" />
          <stop offset="100%" stopColor="#060915" />
        </radialGradient>
        <radialGradient id="astra-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1D2545" />
          <stop offset="100%" stopColor="#0B1023" />
        </radialGradient>
        <filter id="astra-gold-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle cx={CX} cy={CY} r={OUTER_R + 20} fill="url(#astra-space)" className="cw-space" />
      <g className="cw-stars">
        {STAR_FIELD.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#E8D5A8" opacity={0.35} />
        ))}
      </g>

      {/* Zodiac band */}
      <g className="cw-band">
        <circle cx={CX} cy={CY} r={OUTER_R} fill="none" stroke="#C9A96A" strokeWidth="1.2" opacity="0.75" />
        <circle cx={CX} cy={CY} r={BAND_INNER_R} fill="none" stroke="#C9A96A" strokeWidth="0.9" opacity="0.55" />
        <circle cx={CX} cy={CY} r={HOUSE_R} fill="none" stroke="#C9A96A" strokeWidth="0.6" opacity="0.35" />
        <circle cx={CX} cy={CY} r={CORE_R} fill="url(#astra-core)" stroke="#C9A96A" strokeWidth="0.9" opacity="0.9" />
      </g>

      <g className="cw-ticks">
      {Array.from({ length: 72 }, (_, i) => {
        const longitude = i * 5;
        const major = i % 6 === 0;
        const p1 = polar(longitude, OUTER_R);
        const p2 = polar(longitude, major ? BAND_INNER_R : TICK_INNER_R);
        return (
          <line
            key={`tick-${i}`}
            x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
            stroke="#C9A96A"
            strokeWidth={major ? 0.9 : 0.45}
            opacity={major ? 0.55 : 0.32}
          />
        );
      })}
      </g>

      <g className="cw-signs">
      {ZODIAC_ORDER.map((sign, index) => {
        const start = index * 30;
        const mid = polar(start + 15, (OUTER_R + BAND_INNER_R) / 2);
        return (
          <text
            key={sign}
            x={mid.x}
            y={mid.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#E9CC92"
            fontSize="20"
            opacity="0.95"
          >
            {SIGN_GLYPHS[sign]}
          </text>
        );
      })}
      </g>

      {/* House divisions and numbers (Equal House from the Ascendant) */}
      {chart.ascendantLongitude !== null && (
      <g className="cw-houses">
      {Array.from({ length: 12 }, (_, i) => {
        const start = ascStart + i * 30;
        const p1 = polar(start, HOUSE_R);
        const p2 = polar(start, CORE_R);
        const num = polar(start + 15, CORE_R + 12);
        return (
          <g key={`house-${i}`}>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#C9A96A" strokeWidth="0.65" opacity="0.45" />
            <text
              x={num.x} y={num.y}
              textAnchor="middle" dominantBaseline="central"
              fill="#C9A96A" fontSize="11" opacity="0.75"
            >
              {i + 1}
            </text>
          </g>
        );
      })}
      </g>
      )}

      {/* Major aspect lines */}
      {chart.aspects.length > 0 && (
      <g className="cw-aspects">
      {chart.aspects.map((aspect, index) => {
        const a = planetById.get(aspect.a);
        const b = planetById.get(aspect.b);
        const ra = planetRadius.get(aspect.a);
        const rb = planetRadius.get(aspect.b);
        if (!a || !b || ra === undefined || rb === undefined) return null;
        const p1 = polar(a.longitude, ra);
        const p2 = polar(b.longitude, rb);
        return (
          <line
            key={`aspect-${index}`}
            x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
            stroke={ASPECT_COLORS[aspect.type]}
            strokeWidth={aspect.type === "conjunction" || aspect.type === "opposition" ? 1 : 0.75}
            opacity={0.5}
          />
        );
      })}
      </g>
      )}

      {/* Ascendant / Midheaven axes */}
      {chart.ascendantLongitude !== null && (() => {
        const p = polar(chart.ascendantLongitude, OUTER_R);
        const q = polar(chart.ascendantLongitude, CORE_R);
        const label = polar(chart.ascendantLongitude, OUTER_R + 10);
        return (
          <g className="cw-axis">
            <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#F3D08A" strokeWidth="1.5" opacity="0.9" />
            <text
              x={label.x} y={label.y}
              textAnchor="middle" dominantBaseline="central"
              fill="#F3D08A" fontSize="11" letterSpacing="1"
            >
              ASC
            </text>
          </g>
        );
      })()}

      {chart.midheavenLongitude !== null && (() => {
        const p = polar(chart.midheavenLongitude, OUTER_R);
        const q = polar(chart.midheavenLongitude, CORE_R);
        const label = polar(chart.midheavenLongitude, OUTER_R + 10);
        return (
          <g className="cw-axis" style={{ animationDelay: "1.1s" }}>
            <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#C9A96A" strokeWidth="0.9" opacity="0.55" />
            <text
              x={label.x} y={label.y}
              textAnchor="middle" dominantBaseline="central"
              fill="#C9A96A" fontSize="11" letterSpacing="1"
            >
              MC
            </text>
          </g>
        );
      })()}

      {/* Planets */}
      {sorted.map((planet, index) => {
        const radius = radii[index];
        const pos = polar(planet.longitude, radius);
        const isLuminary = planet.id === "Sun" || planet.id === "Moon";
        return (
          <g key={planet.id}>
            <line
              x1={polar(planet.longitude, CORE_R).x}
              y1={polar(planet.longitude, CORE_R).y}
              x2={polar(planet.longitude, BAND_INNER_R).x}
              y2={polar(planet.longitude, BAND_INNER_R).y}
              stroke="#C9A96A"
              strokeWidth="0.4"
              opacity="0.3"
              className="cw-planet-line"
              style={{ animationDelay: `${1.25 + index * 0.07}s` }}
            />
            <circle
              cx={pos.x} cy={pos.y}
              r={isLuminary ? 13 : 11}
              fill="#0B1023"
              stroke={isLuminary ? "#F3D08A" : "#C9A96A"}
              strokeWidth={isLuminary ? 1.2 : 0.8}
              opacity="0.96"
              className="cw-planet-orb"
              style={{ animationDelay: `${1.25 + index * 0.07}s` }}
            />
            <text
              x={pos.x} y={pos.y + 0.5}
              textAnchor="middle" dominantBaseline="central"
              fill={isLuminary ? "#F3D08A" : "#E9CC92"}
              fontSize={isLuminary ? 15 : 13}
              filter={isLuminary ? "url(#astra-gold-glow)" : undefined}
              className="cw-planet-glyph"
              style={{ animationDelay: `${1.27 + index * 0.07}s` }}
            >
              {planet.glyph}
            </text>
            <text
              x={pos.x} y={pos.y + (isLuminary ? 21 : 19)}
              textAnchor="middle"
              fill="#9AA6C4"
              fontSize="10.5"
              className="cw-planet-label"
              style={{ animationDelay: `${1.45 + index * 0.07}s` }}
            >
              {digits(planet.degree)}°{digits(planet.minute)}′
            </text>
          </g>
        );
      })}

      {/* Center emblem */}
      <g className="cw-center">
      <text
        x={CX} y={CY - 14}
        textAnchor="middle"
        fill="#F3D08A"
        fontSize="16"
        filter="url(#astra-gold-glow)"
      >
        ✦
      </text>
      <text
        x={CX} y={CY + 4}
        textAnchor="middle"
        fill="#E9CC92"
        fontSize="10"
        letterSpacing="2.6"
      >
        Vorunea
      </text>
      <text x={CX} y={CY + 20} textAnchor="middle" fill="#8E9AB8" fontSize="9.5">
        {chart.timeUnknown
          ? (locale === "zh" ? "时间未知 · 等宫制未启用" : "Time unknown · no houses")
          : (locale === "zh" ? "等宫制 · 12 宫" : "Equal House · 12 houses")}
      </text>
      </g>
    </svg>
  );
}

export { ASPECT_GLYPHS };
