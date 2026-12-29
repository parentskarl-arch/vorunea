/**
 * Weather context acceptance checks (independent of astronomical calculation).
 * Run against a live server: node scripts/verify-weather.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  buildWeatherContext,
  classifyWeather,
  WEATHER_SENSITIVITIES,
} from "../src/features/weather/context.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const IP = "198.51.100.77";
let passed = 0;

function check(name, fn) {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "x-forwarded-for": IP },
    signal: AbortSignal.timeout(10000),
  });
  return { status: res.status, headers: res.headers, text: await res.text() };
}

async function getJson(path) {
  const r = await get(path);
  return { ...r, data: JSON.parse(r.text) };
}

const SAMPLE = {
  city: "贵阳",
  date: "2026-12-29",
  tempMax: 22,
  tempMin: 15,
  precipitation: 0,
  humidity: 65,
  cloudCover: 30,
  weatherCode: 1,
  timezone: "Asia/Shanghai",
};

// 1. Comfort-zone classification is deterministic and ordered
check("five weather conditions follow fixed comfort-zone rules", () => {
  assert.equal(classifyWeather(SAMPLE), "comfortable");
  assert.equal(classifyWeather({ ...SAMPLE, tempMax: 10, tempMin: 3 }), "cool");
  assert.equal(classifyWeather({ ...SAMPLE, tempMax: 33, tempMin: 24 }), "hot");
  assert.equal(classifyWeather({ ...SAMPLE, precipitation: 4 }), "wet");
  assert.equal(classifyWeather({ ...SAMPLE, humidity: 85 }), "wet");
  assert.equal(classifyWeather({ ...SAMPLE, cloudCover: 90 }), "overcast");
});

// 2. Bilingual descriptions and sensitivity personalisation
check("context produces distinct bilingual notes across sensitivities", () => {
  const wet = { ...SAMPLE, precipitation: 8, humidity: 88, weatherCode: 63 };
  const zhDefault = buildWeatherContext(wet, "zh", "default");
  const zhRainHater = buildWeatherContext(wet, "zh", "rain-hater");
  const zhUnaffected = buildWeatherContext(wet, "zh", "unaffected");
  const enDefault = buildWeatherContext(wet, "en", "default");
  assert.equal(zhDefault.source, "Open-Meteo");
  assert.equal(zhDefault.independentFromChart, true);
  assert.ok(zhDefault.headline.includes("中雨") && zhDefault.headline.includes("湿度 88%"));
  assert.notEqual(zhDefault.note, zhRainHater.note);
  assert.notEqual(zhDefault.note, zhUnaffected.note);
  assert.match(enDefault.note, /[A-Za-z]{4,}/);
  assert.ok(!/[\u4e00-\u9fff]/.test(enDefault.note));
  for (const s of WEATHER_SENSITIVITIES) {
    for (const loc of ["zh", "en"]) {
      const c = buildWeatherContext(SAMPLE, loc, s);
      assert.ok(c.note.length > 12);
      assert.equal(c.independentFromChart, true);
    }
  }
});

// 3. Live upstream proxy with real coordinates
const GUIYANG = await getJson(
  "/api/weather?lat=26.647&lon=106.63&locale=zh&city=%E8%B4%B5%E9%98%B3"
);
check("live API returns real Open-Meteo data for Guiyang with privacy-safe fields", () => {
  assert.equal(GUIYANG.status, 200);
  assert.equal(GUIYANG.data.available, true);
  assert.equal(GUIYANG.data.context.source, "Open-Meteo");
  assert.equal(GUIYANG.data.context.independentFromChart, true);
  assert.equal(GUIYANG.data.snapshot.timezone, "Asia/Shanghai");
  assert.ok(GUIYANG.data.snapshot.tempMax >= -60 && GUIYANG.data.snapshot.tempMax <= 60);
  assert.ok(!JSON.stringify(GUIYANG.data).includes("birthDate"));
  assert.ok(!JSON.stringify(GUIYANG.data).includes("birthTime"));
  assert.ok(GUIYANG.headers.get("x-ratelimit-limit") === "60");
});

const NEW_YORK = await getJson(
  "/api/weather?lat=40.7143&lon=-74.006&locale=en&sensitivity=rain-hater&city=New%20York"
);
check("live API returns English context and accepts sensitivity", () => {
  assert.equal(NEW_YORK.status, 200);
  assert.equal(NEW_YORK.data.available, true);
  assert.ok(!/[\u4e00-\u9fff]/.test(NEW_YORK.data.context.note));
  assert.ok(NEW_YORK.data.context.headline.includes("Humidity"));
});

// 4. Strict coordinate validation and sensitivity whitelist
{
  for (const q of ["lat=abc&lon=1", "lat=91&lon=1", "lat=1&lon=181", "lat=&lon=106"]) {
    const r = await getJson(`/api/weather?${q}`);
    assert.equal(r.status, 400, q);
    assert.equal(r.data.error, "INVALID_COORDINATES");
  }
  passed += 1;
  console.log("✓ invalid coordinates are rejected with 400");
}

const FALLBACK = await getJson(
  "/api/weather?lat=26.647&lon=106.63&locale=zh&sensitivity=invalid-value"
);
check("unknown sensitivity falls back to default without error", () => {
  assert.equal(FALLBACK.status, 200);
  assert.equal(FALLBACK.data.available, true);
});

// 5. Opt-in geolocation, no birth data in weather module
check("weather geolocation is strictly opt-in and module stays birth-data-free", () => {
  const api = readFileSync("src/app/api/weather/route.ts", "utf8");
  const component = readFileSync("src/components/astrology/WeatherContextCard.tsx", "utf8");
  assert.ok(!api.includes("birthDate") && !api.includes("birthTime"));
  assert.ok(!api.includes("searchParams.get(\"url\")"));
  // Precise location may only be requested from the explicit button handler,
  // never from a mount effect or module top level.
  assert.ok(component.includes("getCurrentPosition"), "locate handler missing");
  assert.ok(
    !component.includes("useEffect(() => {\n    navigator.geolocation"),
    "geolocation must not be requested on mount"
  );
  const effects = component.split("useEffect(").slice(1);
  for (const body of effects) {
    const head = body.slice(0, body.indexOf("}, ["));
    assert.ok(
      !head.includes("getCurrentPosition"),
      "geolocation must not be requested inside a mount effect"
    );
  }
  // Timezone prefill is a pure client-side string lookup.
  assert.ok(component.includes("resolvedOptions().timeZone"));
});

// 6. Bilingual pages render the weather section and CSP blocks geolocation
for (const locale of ["zh", "en"]) {
  const page = await get(`/${locale}/horoscope`);
  const t = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")).WeatherContext;
  check(`/${locale}/horoscope renders weather context copy`, () => {
    assert.equal(page.status, 200);
    assert.ok(page.text.includes(t.title), "missing title");
    assert.ok(page.text.includes(t.sourceNote), "missing independence note");
    assert.ok(page.headers.get("permissions-policy")?.includes("geolocation=(self)"));
    assert.ok(page.headers.get("content-security-policy")?.includes("connect-src 'self'"));
  });
}

// 6b. City suggestion endpoints backing the weather card prefill & locate button
for (const locale of ["zh", "en"]) {
  const tz = await getJson(`/api/cities?tz=Asia/Shanghai&limit=1&locale=${locale}`);
  check(`/api/cities tz suggestion returns the top city for Asia/Shanghai (${locale})`, () => {
    assert.equal(tz.status, 200);
    assert.equal(tz.data.cities.length, 1);
    assert.equal(tz.data.cities[0].en, "Shanghai");
    assert.equal(tz.data.cities[0].timezone, "Asia/Shanghai");
  });
}

const tzBad = await getJson("/api/cities?tz=../../etc/passwd");
check("/api/cities tz rejects malformed timezone values", () => {
  assert.equal(tzBad.status, 200);
  assert.deepEqual(tzBad.data.cities, []);
});

const nearGy = await getJson("/api/cities?nearLat=26.65&nearLon=106.63"); // Guiyang
const nearTk = await getJson("/api/cities?nearLat=35.68&nearLon=139.69"); // central Tokyo
function haversineKm(lat1, lon1, lat2, lon2) {
  const rad = Math.PI / 180;
  const a =
    Math.sin((lat2 - lat1) * rad / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin((lon2 - lon1) * rad / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}
check("/api/cities near labels a precise coordinate with the nearest indexed city", () => {
  assert.equal(nearGy.status, 200);
  assert.equal(nearGy.data.cities.length, 1);
  assert.equal(nearGy.data.cities[0].en, "Guiyang");
  // Returned city must genuinely be the closest match — within 15 km of the query point.
  const tk = nearTk.data.cities[0];
  assert.ok(tk.en === "Tokyo" || haversineKm(35.68, 139.69, tk.lat, tk.lon) < 15, "Tokyo match too far");
});

const nearBad = await getJson("/api/cities?nearLat=999&nearLon=0");
check("/api/cities near rejects out-of-range coordinates", () => {
  assert.equal(nearBad.status, 200);
  assert.deepEqual(nearBad.data.cities, []);
});

// 7. Message key parity
check("bilingual message key sets remain identical", () => {
  const keys = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([k, v]) =>
      typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]
    );
  const en = keys(JSON.parse(readFileSync("messages/en.json", "utf8"))).sort();
  const zh = keys(JSON.parse(readFileSync("messages/zh.json", "utf8"))).sort();
  assert.deepEqual(en, zh);
});

console.log(`\nweather acceptance: ${passed}/${passed} passed`);
