import {
  ASPECT_GLYPHS,
  type AspectType,
  type ComputedChart,
  type Element,
} from "../birth-chart/calculator";
import { ZODIAC_ELEMENTS } from "../birth-chart/calculator";

/**
 * Synastry calculation layer (pure geometry on two computed charts).
 * All longitudes come from `ComputedChart`; no compatibility score is an AI guess.
 */

export const SYNASTRY_BODIES = ["Sun", "Moon", "Mercury", "Venus", "Mars"] as const;
export type SynastryBodyId = (typeof SYNASTRY_BODIES)[number] | "Ascendant";

export interface SynastryAspect {
  aPlanet: SynastryBodyId;
  bPlanet: SynastryBodyId;
  type: AspectType;
  glyph: string;
  angle: number;
  orb: number;
  harmony: "supportive" | "tension" | "intense";
  estimated: boolean;
}

export type DimensionId = "emotional" | "attraction" | "communication" | "rhythm";

export interface CompatibilityDimension {
  id: DimensionId;
  score: number;
  basis: string[]; // computed aspect keys supporting this dimension
}

export interface CompatibilityMetrics {
  score: number;
  dimensions: CompatibilityDimension[];
  elements: { a: Element; b: Element; relation: "same" | "complementary" | "contrast" };
  aspects: SynastryAspect[];
  estimated: boolean;
}

const SYNASTRY_DEFS: Array<{ type: AspectType; angle: number; orb: number }> = [
  { type: "conjunction", angle: 0, orb: 7 },
  { type: "sextile", angle: 60, orb: 5 },
  { type: "square", angle: 90, orb: 6 },
  { type: "trine", angle: 120, orb: 6 },
  { type: "opposition", angle: 180, orb: 7 },
];

const HARMONY: Record<AspectType, SynastryAspect["harmony"]> = {
  conjunction: "intense",
  sextile: "supportive",
  trine: "supportive",
  square: "tension",
  opposition: "tension",
};

const WEIGHT: Record<SynastryBodyId, number> = {
  Sun: 1.0,
  Moon: 1.2,
  Mercury: 0.9,
  Venus: 1.2,
  Mars: 1.1,
  Ascendant: 0.8,
};

function crossLongitudes(chart: ComputedChart): Array<{ id: SynastryBodyId; lon: number }> {
  const out: Array<{ id: SynastryBodyId; lon: number }> = SYNASTRY_BODIES.map((id) => ({
    id,
    lon: chart.planets.find((p) => p.id === id)!.longitude,
  }));
  if (chart.ascendantLongitude !== null) {
    out.push({ id: "Ascendant", lon: chart.ascendantLongitude });
  }
  return out;
}

function circularSeparation(a: number, b: number): number {
  const diff = Math.abs(a - b);
  return Math.min(diff, 360 - diff);
}

export function computeSynastry(a: ComputedChart, b: ComputedChart): CompatibilityMetrics {
  const bodiesA = crossLongitudes(a);
  const bodiesB = crossLongitudes(b);
  const estimated = a.timeUnknown || b.timeUnknown;
  const aspects: SynastryAspect[] = [];

  for (const pa of bodiesA) {
    for (const pb of bodiesB) {
      const sep = circularSeparation(pa.lon, pb.lon);
      let best: SynastryAspect | null = null;
      for (const def of SYNASTRY_DEFS) {
        const orb = Math.abs(sep - def.angle);
        if (orb <= def.orb && (!best || orb < best.orb)) {
          best = {
            aPlanet: pa.id,
            bPlanet: pb.id,
            type: def.type,
            glyph: ASPECT_GLYPHS[def.type],
            angle: def.angle,
            orb: Number(orb.toFixed(2)),
            harmony: HARMONY[def.type],
            estimated,
          };
        }
      }
      if (best) aspects.push(best);
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  const elementA = ZODIAC_ELEMENTS[a.sunSign];
  const elementB = ZODIAC_ELEMENTS[b.sunSign];
  const complementary: Record<Element, Element> = {
    fire: "air", air: "fire", earth: "water", water: "earth",
  };
  const relation: CompatibilityMetrics["elements"]["relation"] =
    elementA === elementB ? "same" : complementary[elementA] === elementB ? "complementary" : "contrast";

  const aspectKey = (x: SynastryAspect) => `${x.aPlanet}-${x.bPlanet}-${x.type}`;
  const support = aspects.filter((x) => x.harmony === "supportive");
  const tension = aspects.filter((x) => x.harmony === "tension");
  const intense = aspects.filter((x) => x.harmony === "intense");

  const contribution = (x: SynastryAspect, def: { orb: number }) =>
    WEIGHT[x.aPlanet] * WEIGHT[x.bPlanet] * (1 - x.orb / def.orb);
  const defFor = (type: AspectType) => SYNASTRY_DEFS.find((d) => d.type === type)!;

  const supportSum = support.reduce((acc, x) => acc + contribution(x, defFor(x.type)), 0);
  const tensionSum = tension.reduce((acc, x) => acc + contribution(x, defFor(x.type)), 0);
  const intenseSum = intense.reduce((acc, x) => acc + contribution(x, defFor(x.type)), 0);
  const elementAdj = relation === "contrast" ? -3 : 5;

  const raw = 50 + supportSum * 4.5 - tensionSum * 3.8 + intenseSum * 1.2 + elementAdj;
  const score = Math.max(30, Math.min(95, Math.round(raw)));

  const inDimension = (dim: DimensionId, x: SynastryAspect) => {
    const pair = `${x.aPlanet}-${x.bPlanet}`;
    const reverse = `${x.bPlanet}-${x.aPlanet}`;
    const has = (...ids: string[]) => ids.some((id) => pair === id || reverse === id);
    switch (dim) {
      case "emotional": return has("Moon-Moon", "Moon-Venus", "Moon-Sun", "Moon-Ascendant");
      case "attraction": return has("Venus-Mars", "Venus-Venus", "Mars-Mars", "Venus-Sun", "Mars-Venus");
      case "communication": return has("Mercury-Mercury", "Mercury-Moon", "Mercury-Venus", "Mercury-Sun");
      case "rhythm": return has("Sun-Sun", "Sun-Moon", "Sun-Ascendant", "Moon-Ascendant", "Mars-Mars");
    }
  };

  const dimensions: CompatibilityDimension[] = (["emotional", "attraction", "communication", "rhythm"] as DimensionId[]).map((dim) => {
    const group = aspects.filter((x) => inDimension(dim, x));
    let delta = relation === "contrast" ? -2 : 2;
    for (const x of group) {
      const c = contribution(x, defFor(x.type));
      delta += x.harmony === "supportive" ? c * 6 : x.harmony === "tension" ? -c * 5 : c * 1.5;
    }
    return {
      id: dim,
      score: Math.max(20, Math.min(95, Math.round(50 + delta))),
      basis: group.map(aspectKey),
    };
  });

  return {
    score,
    dimensions,
    elements: { a: elementA, b: elementB, relation },
    aspects,
    estimated,
  };
}
