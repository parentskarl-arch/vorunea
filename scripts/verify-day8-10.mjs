import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = "http://127.0.0.1:3000";
let passed = 0;
let total = 0;
const failures = [];

async function check(name, fn) {
  total += 1;
  try {
    await fn();
    passed += 1;
    console.log(`✓ ${name}`);
  } catch (err) {
    failures.push(`${name}: ${err.message}`);
    console.error(`✗ ${name}: ${err.message}`);
  }
}

function get(path, headers = {}) {
  return fetch(`${BASE}${path}`, { headers });
}

function post(path, body, headers = {}) {
  return fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

async function text(path) {
  const res = await get(path);
  assert.equal(res.status, 200, `${path} -> ${res.status}`);
  return res.text();
}

// 1. New pages render in both locales
for (const [path, marker] of [
  ["/en/privacy", "Privacy Policy"],
  ["/zh/privacy", "隐私政策"],
  ["/en/start", "Your Moon sign is only the beginning"],
  ["/zh/start", "月亮星座，只是起点"],
]) {
  await check(`${path} renders expected content`, async () => {
    const html = await text(path);
    assert.ok(html.includes(marker), `missing marker: ${marker}`);
  });
}

// 2. Footer links to privacy and start
for (const locale of ["en", "zh"]) {
  await check(`/${locale} footer links privacy & start`, async () => {
    const html = await text(`/${locale}`);
    assert.ok(html.includes(`/${locale}/privacy`));
    assert.ok(html.includes(`/${locale}/start`));
  });
}

// 3. Security headers
await check("security headers present on HTML and API", async () => {
  const res = await get("/en/birth-chart");
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.ok(res.headers.get("referrer-policy")?.includes("strict-origin"));
  const csp = res.headers.get("content-security-policy") ?? "";
  assert.ok(csp.includes("default-src 'self'") && csp.includes("frame-ancestors 'self'"));
  assert.ok(res.headers.get("permissions-policy")?.includes("geolocation=(self)"));
  const api = await get("/api/horoscope");
  assert.equal(api.headers.get("x-content-type-options"), "nosniff");
});

// 4. robots.txt
await check("robots.txt allows pages, blocks /api/ and points to sitemap", async () => {
  const body = await text("/robots.txt");
  assert.ok(/Allow: \//.test(body));
  assert.ok(body.includes("Disallow: /api/"));
  assert.ok(body.includes("sitemap.xml"));
});

// 5. sitemap.xml
await check("sitemap.xml lists both locales, 24 signs, start and privacy with hreflang", async () => {
  const xml = await text("/sitemap.xml");
  for (const loc of ["/en", "/zh", "/en/start", "/zh/privacy", "/en/birth-chart", "/zh/zodiac/aries", "/en/zodiac/pisces"]) {
    assert.ok(xml.includes(`<loc>http://127.0.0.1:3000${loc}</loc>`), `missing ${loc}`);
  }
  assert.equal((xml.match(/\/zodiac\/[a-z]+<\/loc>/g) ?? []).length, 24);
  assert.ok(xml.includes("xhtml:link"));
});

// 6. Canonical and alternates on child pages
for (const [path, locale, other] of [
  ["/en/birth-chart", "en", "zh"],
  ["/zh/compatibility", "zh", "en"],
  ["/en/start", "en", "zh"],
  ["/zh/privacy", "zh", "en"],
]) {
  await check(`${path} has canonical and hreflang alternates`, async () => {
    const html = await text(path);
    assert.ok(html.includes(`rel="canonical" href="http://127.0.0.1:3000${path}"`), "canonical mismatch");
    assert.ok(new RegExp(`hreflang="${other}"`, "i").test(html), "missing alternate locale");
    assert.ok(new RegExp(`hreflang="${locale}"`, "i").test(html), "missing self locale");
  });
}

// 7. Anonymous event API accepts whitelisted events and aggregates
await check("/api/events accepts anonymous event and aggregates counts", async () => {
  const before = await (await get("/api/events")).json();
  const response = await post("/api/events", { event: "share_created", source: "yt_shorts" });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.ok, true);
  assert.equal(data.source, "yt_shorts");
  const after = await (await get("/api/events")).json();
  assert.equal(after.byEvent.share_created, (before.byEvent.share_created ?? 0) + 1);
  assert.equal(after.bySource.yt_shorts, (before.bySource.yt_shorts ?? 0) + 1);
  assert.equal(after.total, before.total + 1);
  assert.equal(after.byCampaign.none, (before.byCampaign.none ?? 0) + 1);
});

await check("/api/events aggregates campaign labels and rejects unsafe labels", async () => {
  const before = await (await get("/api/events")).json();
  const ok = await post("/api/events", {
    event: "chart_generated",
    source: "youtube",
    campaign: "moon_sign",
  });
  assert.equal(ok.status, 200);
  const body = await ok.json();
  assert.equal(body.campaign, "moon_sign");
  const after = await (await get("/api/events")).json();
  assert.equal(after.byCampaign.moon_sign, (before.byCampaign.moon_sign ?? 0) + 1);
  assert.ok(
    after.breakdown.some(
      (row) => row.event === "chart_generated" && row.source === "youtube" && row.campaign === "moon_sign"
    ),
    "missing campaign breakdown row"
  );
  const unsafe = await post("/api/events", {
    event: "chart_generated",
    campaign: "user-1990-01-01@example.com",
  });
  assert.equal(unsafe.status, 400);
});

await check("/api/events accepts a batch of events in one request and rejects bad batches", async () => {
  const before = await (await get("/api/events")).json();
  const batch = await post("/api/events", {
    events: [
      { event: "share_created", source: "direct" },
      { event: "share_created", source: "direct" },
      { event: "chart_generated", source: "direct" },
    ],
  });
  assert.equal(batch.status, 200);
  const body = await batch.json();
  assert.equal(body.ok, true);
  assert.equal(body.count, 3);
  const after = await (await get("/api/events")).json();
  assert.equal(after.byEvent.share_created, (before.byEvent.share_created ?? 0) + 2);
  assert.equal(after.byEvent.chart_generated, (before.byEvent.chart_generated ?? 0) + 1);
  const bad = await post("/api/events", { events: [{ event: "not_a_real_event" }] });
  assert.equal(bad.status, 400);
  const pii = await post("/api/events", { events: [{ event: "share_created", birthDate: "1990-01-01" }] });
  assert.equal(pii.status, 400);
});

// 8. Event API rejects unknown event names, PII fields and oversized payloads
await check("/api/events rejects unknown events, PII and oversized payloads", async () => {
  const badEvent = await post("/api/events", { event: "birth_date_leak" });
  assert.equal(badEvent.status, 400);
  const pii = await post("/api/events", { event: "chart_generated", birthDate: "1990-01-01" });
  assert.equal(pii.status, 400);
  const huge = await fetch(`${BASE}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "chart_generated", pad: "x".repeat(5000) }),
  });
  assert.equal(huge.status, 413);
});

// 9. Rate limiting with Retry-After on /api/compatibility (capacity 20/min)
await check("/api/compatibility rate limits after 20 requests with Retry-After", async () => {
  const ip = "203.0.113.77";
  let blocked = null;
  for (let i = 0; i < 22; i += 1) {
    const res = await post("/api/compatibility", { invalid: true }, { "x-forwarded-for": ip });
    if (res.status === 429) {
      blocked = res;
      break;
    }
  }
  assert.ok(blocked, "expected 429 within 22 requests");
  assert.ok(Number(blocked.headers.get("retry-after")) >= 1);
  assert.equal(blocked.headers.get("x-ratelimit-remaining"), "0");
  const body = await blocked.json();
  assert.equal(body.code, "RATE_LIMITED");
  assert.ok(!JSON.stringify(body).includes("birthDate"));
});

// 10. Rate limit buckets are per client IP
await check("rate limit buckets are isolated per client IP", async () => {
  const cityId = (await (await get("/api/cities?q=Guiyang")).json()).cities[0].id;
  const birth = { birthDate: "1994-06-15", birthTime: "08:30", cityId, locale: "en" };
  const res = await post("/api/compatibility", { personA: birth, personB: birth }, { "x-forwarded-for": "203.0.113.99" });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("x-ratelimit-limit"), "20");
});

// 11. Other API routes expose rate-limit headers on successful responses
await check("其余 API 均带 X-RateLimit-Limit 响应头", async () => {
  const ip = { "x-forwarded-for": "198.51.100.11" };
  const cityRes = await get("/api/cities?q=Guiyang", ip);
  assert.equal(cityRes.headers.get("x-ratelimit-limit"), "120");
  const cityId = (await cityRes.json()).cities[0].id;
  const birth = { birthDate: "1994-06-15", birthTime: "08:30", cityId, locale: "en" };
  for (const [path, body, expected] of [
    ["/api/birth-chart", birth, "60"],
    ["/api/ai-astrologer", birth, "40"],
    ["/api/compatibility", { personA: birth, personB: birth }, "20"],
    ["/api/events", { event: "chart_generated", source: "direct" }, "60"],
  ]) {
    const res = await post(path, body, ip);
    assert.equal(res.status, 200, `${path} -> ${res.status}`);
    assert.equal(res.headers.get("x-ratelimit-limit"), expected, path);
    assert.ok(res.headers.get("x-ratelimit-remaining") !== null, path);
  }
  const horoscope = await get("/api/horoscope", ip);
  assert.equal(horoscope.status, 200);
  assert.equal(horoscope.headers.get("x-ratelimit-limit"), "120");
});

// 12. Profile store unit checks in a simulated browser localStorage
await check("profile-store: opt-in consent, dedupe, export and erase", async () => {
  const loader = join(tmpdir(), "astra-verify-loader.mjs");
  writeFileSync(loader, `export async function resolve(s,c,n){if(s.startsWith(".")&&!s.endsWith(".ts")&&!s.endsWith(".js"))return n(s+".ts",c);return n(s,c);}\n`);
  const script = `
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => store.has(k) ? store.get(k) : null,
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
    };
    const m = await import(${JSON.stringify("file://" + process.cwd() + "/src/lib/profile-store.ts")});
    const draft = { label: "1990-01-01 · Guiyang", birthDate: "1990-01-01", birthTime: "08:30", placeLabel: "Guiyang", lat: 26.65, lon: 106.63 };
    if (m.hasConsent()) throw new Error("consent must default false");
    if (m.saveProfile(draft).ok) throw new Error("save must require consent");
    m.grantConsent();
    const first = m.saveProfile(draft);
    if (!first.ok || first.profiles.length !== 1) throw new Error("first save failed");
    const second = m.saveProfile(draft);
    if (second.profiles.length !== 1) throw new Error("duplicate profile not deduped");
    const exported = JSON.parse(m.exportLocalData());
    if (exported.profiles.length !== 1 || exported.consent !== true) throw new Error("export missing data");
    const deleted = m.deleteProfile(second.profiles[0].id);
    if (deleted.length !== 0) throw new Error("delete failed");
    m.recordLocalEvent("chart_generated");
    if (m.listLocalEvents()[0].count !== 1) throw new Error("event count failed");
    m.clearAllLocalData();
    if (store.size !== 0) throw new Error("clear did not remove all keys");
    console.log("store-ok");
  `;
  const out = execFileSync(process.execPath, ["--experimental-strip-types", "--loader", loader, "--input-type=module", "-e", script], {
    cwd: process.cwd(),
    encoding: "utf8",
  });
  assert.ok(out.includes("store-ok"));
});

// 13. Analytics source normalization
await check("analytics: UTM source normalization whitelist", async () => {
  const loader = join(tmpdir(), "astra-verify-loader.mjs");
  const script = `
    const m = await import(${JSON.stringify("file://" + process.cwd() + "/src/lib/analytics.ts")});
    const cases = [["youtube", "youtube"], ["yt_shorts", "yt_shorts"], ["ytshort", "yt_shorts"], ["instagram", "instagram"], ["ig", "instagram"], ["tiktok", "tiktok"], ["facebook", "facebook"], ["meta", "facebook"], ["pinterest", "pinterest"], ["pin", "pinterest"], ["google", "google"], ["bing", "bing"], ["", "direct"], ["evil<script>", "direct"]];
    for (const [input, expected] of cases) {
      if (m.normalizeSource(input) !== expected) throw new Error(input + " -> " + m.normalizeSource(input));
    }
    console.log("analytics-ok");
  `;
  const out = execFileSync(process.execPath, ["--experimental-strip-types", "--loader", loader, "--input-type=module", "-e", script], {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  assert.ok(out.includes("analytics-ok"));
});

// 14. Privacy policy source has no tracking or cookie access
await check("privacy policy and client code contain no third-party trackers", async () => {
  for (const file of [
    "src/app/[locale]/privacy/page.tsx",
    "src/components/astrology/PrivacyControls.tsx",
    "src/lib/analytics.ts",
  ]) {
    const src = readFileSync(file, "utf8");
    assert.ok(!/document\.cookie|gtag|fbevents|googletagmanager|doubleclick/i.test(src), file);
  }
});

// 15. SaveProfileButton is one-click opt-in (button press itself is the consent)
await check("SaveProfileButton requires explicit consent", async () => {
  const src = readFileSync("src/components/astrology/SaveProfileButton.tsx", "utf8");
  assert.ok(src.includes("handleSave"));
  assert.ok(src.includes("grantConsent()"));
  assert.ok(src.includes('t("saveOneClick")'));
  assert.ok(src.includes('t("saveOneClickNote")'));
  assert.ok(!src.includes("type=\"checkbox\""), "checkbox two-step flow must stay removed");
});

// 16. Supabase schema is RLS-protected and optional
await check("supabase/schema.sql enables RLS on every sensitive table", async () => {
  const sql = readFileSync("supabase/schema.sql", "utf8");
  for (const table of ["birth_profiles", "natal_charts", "ai_readings", "purchases", "subscriptions", "content_events"]) {
    assert.ok(sql.includes(`alter table public.${table} enable row level security;`), table);
  }
  assert.ok(sql.includes("not enabled in lean mode"));
});

// 17. Environment documentation
await check(".env.example documents NEXT_PUBLIC_SITE_URL and keeps AI keys server-only", async () => {
  const env = readFileSync(".env.example", "utf8");
  assert.ok(env.includes("NEXT_PUBLIC_SITE_URL="));
  assert.ok(!env.includes("NEXT_PUBLIC_OPENAI_API_KEY"));
});

// 18. Share cards remain privacy-safe
await check("share card generators do not include birth details", async () => {
  const src = readFileSync("src/features/compatibility/share-card.ts", "utf8");
  assert.ok(!/birthDate|birthTime|placeLabel|utcIso/.test(src));
});

console.log(`\nDay 8–10 checks: ${passed}/${total} passed`);
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
