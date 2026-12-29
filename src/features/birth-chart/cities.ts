/**
 * Offline global city index built from GeoNames cities15000 (CC BY 4.0).
 * Includes English/local names, Chinese names where available, ISO country code,
 * admin1 region, coordinates, population and IANA timezone.
 * Server-side only — the client consumes /api/cities.
 */
import fs from "node:fs";
import path from "node:path";
import type { Locale } from "../../types";

export interface City {
  id: string; // GeoNames geonameid
  en: string;
  zh: string;
  country: string; // ISO 3166-1 alpha-2
  admin1: string; // state / province code
  lat: number;
  lon: number;
  timezone: string; // IANA
  population: number;
}

type RawCity = [string, string, string, string, string, number, number, string, number, string];

interface FoldedCity {
  en: string;
  zh: string;
  country: string;
  admin1: string;
  aliases: string[];
}

interface CityIndex {
  all: City[];
  byId: Map<string, City>;
  aliases: Record<string, string>;
  folded: Map<string, FoldedCity>;
}

let cache: CityIndex | null = null;

/** Fold diacritics so "São Paulo" matches "Sao Paulo", "Zürich" matches "Zurich", etc. */
export function foldCityText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function loadIndex(): CityIndex {
  if (cache) return cache;
  const dir = path.join(process.cwd(), "src/features/birth-chart/data");
  const raw = JSON.parse(fs.readFileSync(path.join(dir, "cities.json"), "utf8")) as RawCity[];
  const aliases = JSON.parse(
    fs.readFileSync(path.join(dir, "city-aliases.json"), "utf8")
  ) as Record<string, string>;

  const all: City[] = raw.map(([id, en, zh, country, admin1, lat, lon, timezone, population]) => ({
    id,
    en,
    zh,
    country,
    admin1,
    lat,
    lon,
    timezone,
    population,
  }));
  const folded = new Map<string, FoldedCity>();
  for (const [id, en, zh, country, admin1, , , , , aliasStr] of raw) {
    folded.set(id, {
      en: foldCityText(en),
      zh: foldCityText(zh),
      country: foldCityText(country),
      admin1: foldCityText(admin1),
      aliases: aliasStr ? aliasStr.split("|").map(foldCityText) : [],
    });
  }
  const byId = new Map(all.map((city) => [city.id, city]));
  cache = { all, byId, aliases, folded };
  return cache;
}

export function findCityById(id: string): City | undefined {
  const { byId, aliases } = loadIndex();
  const direct = byId.get(id);
  if (direct) return direct;
  if (Object.prototype.hasOwnProperty.call(aliases, id)) {
    return byId.get(aliases[id]);
  }
  return undefined;
}

export function searchCities(query: string, locale: Locale = "en", limit = 12): City[] {
  const { all, folded } = loadIndex();
  const cleaned = foldCityText(query);
  const tokens = cleaned.split(/[\s,，]+/).filter(Boolean);
  if (tokens.length === 0) return all.slice(0, limit);

  const scored: Array<{ city: City; score: number }> = [];
  for (const city of all) {
    const f = folded.get(city.id)!;
    const { en, zh, country, admin1, aliases } = f;
    let score = 0;
    let matchedAll = true;

    for (const token of tokens) {
      let best = 0;
      if (en === token || zh === token) best = 120;
      else if (en.startsWith(token) || zh.startsWith(token)) best = 85;
      else if (aliases.includes(token)) best = 70;
      else if (aliases.some((a) => a.startsWith(token))) best = 50;
      else if (en.includes(token) || zh.includes(token)) best = 30;
      else if (aliases.some((a) => a.includes(token))) best = 20;
      else if (country === token || admin1 === token) best = 15;
      else if (admin1.startsWith(token)) best = 8;
      if (best === 0) {
        matchedAll = false;
        break;
      }
      score += best;
    }
    if (!matchedAll) continue;
    if (en.includes(cleaned) || zh.includes(cleaned)) score += 25;
    if (locale === "zh" && zh !== city.en) score += 5;
    score += Math.log10(city.population + 10) * 2.5;
    scored.push({ city, score });
  }

  scored.sort((a, b) => b.score - a.score || b.city.population - a.city.population);
  return scored.slice(0, limit).map((entry) => entry.city);
}

/**
 * Best guess city for an IANA timezone: the most populous city in the index
 * sharing that timezone. Pure local lookup — no IP processing, no network.
 */
export function suggestCityForTimezone(timezone: string): City | undefined {
  if (!/^[A-Za-z_+/]{1,64}$/.test(timezone)) return undefined;
  const { all } = loadIndex();
  let best: City | undefined;
  for (const city of all) {
    if (city.timezone !== timezone) continue;
    if (!best || city.population > best.population) best = city;
  }
  return best;
}

/** Great-circle distance in km. */
function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** Nearest indexed city to a coordinate — used to label an opt-in precise location. */
export function nearestCity(lat: number, lon: number): City | undefined {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return undefined;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return undefined;
  const { all } = loadIndex();
  let best: City | undefined;
  let bestKm = Number.POSITIVE_INFINITY;
  for (const city of all) {
    const km = haversineKm(lat, lon, city.lat, city.lon);
    if (km < bestKm) {
      bestKm = km;
      best = city;
    }
  }
  return best;
}
