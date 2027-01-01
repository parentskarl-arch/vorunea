import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.ASTRA_BASE_URL || "http://127.0.0.1:3000";
const PORT = 3011;
const LOCAL_BASE = `http://127.0.0.1:${PORT}`;
const dir = mkdtempSync(join(tmpdir(), "astra-events-"));
const eventsFile = join(dir, "events.json");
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

function get(path, base = BASE) {
  return fetch(`${base}${path}`);
}

function post(path, body, base = BASE) {
  return fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function waitReady(base) {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await get("/api/events", base);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server not ready at ${base}`);
}

function startServer() {
  const child = spawn("npm", ["run", "start", "--", "-p", String(PORT)], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ASTRA_EVENTS_FILE: eventsFile,
      BLOB_READ_WRITE_TOKEN: "",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
      KV_REST_API_URL: "",
      KV_REST_API_TOKEN: "",
    },
    stdio: "ignore",
  });
  return child;
}

async function stopServer(child) {
  if (!child || child.exitCode !== null) return;
  child.kill("SIGTERM");
  await new Promise((resolve) => {
    child.once("exit", resolve);
    setTimeout(resolve, 3000);
  });
}

await check("GET /api/events reports storage, day range and byDay", async () => {
  const res = await get("/api/events");
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(["upstash", "blob", "file", "memory"].includes(data.storage), `unexpected storage: ${data.storage}`);
  assert.match(data.day, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(data.from, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(data.to, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(data.byDay && typeof data.byDay === "object");
  assert.ok(Array.isArray(data.breakdown));
});

await check("GET /api/events supports ?days= and ?from=&to= queries", async () => {
  const one = await (await get("/api/events?days=1")).json();
  const thirty = await (await get("/api/events?days=30")).json();
  assert.equal(one.from, one.to);
  assert.ok(thirty.from <= one.from);
  const range = await (await get(`/api/events?from=${one.from}&to=${one.to}`)).json();
  assert.equal(range.from, one.from);
  assert.equal(range.to, one.to);
  assert.equal(range.total, one.total);
});

await check("anonymous event payload validation still blocks PII and unknown events", async () => {
  const bad = await post("/api/events", { event: "birth_date_leak" });
  assert.equal(bad.status, 400);
  const pii = await post("/api/events", { event: "chart_generated", birthDate: "1990-01-01" });
  assert.equal(pii.status, 400);
});

await check("local JSON file persists counters across a full server restart", async () => {
  let child = startServer();
  try {
    await waitReady(LOCAL_BASE);
    const before = await (await get("/api/events", LOCAL_BASE)).json();
    assert.equal(before.storage, "file", `expected file backend, got ${before.storage}`);
    const campaign = "persist_check_2026";
    const postRes = await post(
      "/api/events",
      { event: "chart_generated", source: "youtube", campaign },
      LOCAL_BASE
    );
    assert.equal(postRes.status, 200);
    const after = await (await get("/api/events", LOCAL_BASE)).json();
    assert.equal(after.byCampaign[campaign], (before.byCampaign[campaign] ?? 0) + 1);
    assert.equal(after.total, before.total + 1);
    assert.ok(existsSync(eventsFile), "events.json was not created");
    const raw = readFileSync(eventsFile, "utf8");
    assert.ok(!raw.includes("birthDate"), "PII leaked to events.json");

    await stopServer(child);
    child = startServer();
    await waitReady(LOCAL_BASE);
    const restarted = await (await get("/api/events", LOCAL_BASE)).json();
    assert.equal(restarted.storage, "file");
    assert.equal(restarted.byCampaign[campaign], after.byCampaign[campaign]);
    assert.equal(restarted.total, after.total);
    assert.equal(restarted.byDay[after.day], after.byDay[after.day]);
  } finally {
    await stopServer(child);
  }
});

await check("POST increments are immediately visible on GET without waiting for a timer", async () => {
  const before = await (await get("/api/events")).json();
  const campaign = `immediate_check_${Date.now().toString(36)}`;
  for (let i = 0; i < 3; i += 1) {
    const res = await post("/api/events", { event: "start_visit", source: "direct", campaign });
    assert.equal(res.status, 200);
  }
  const after = await (await get("/api/events")).json();
  assert.equal(after.byCampaign[campaign], 3, `expected 3 immediate increments, got ${after.byCampaign[campaign]}`);
  assert.equal(after.total, before.total + 3);
});

await check("detail dimension is persisted, aggregated and exposed in the snapshot", async () => {
  const before = await (await get("/api/events")).json();
  const res = await post("/api/events", { event: "horoscope_sign_selected", source: "direct", detail: "scorpio" });
  assert.equal(res.status, 200);
  const bad = await post("/api/events", { event: "horoscope_sign_selected", source: "direct", detail: "not a sign" });
  assert.equal(bad.status, 400);
  const after = await (await get("/api/events")).json();
  assert.equal(
    after.byEventDetail["horoscope_sign_selected|scorpio"],
    (before.byEventDetail["horoscope_sign_selected|scorpio"] ?? 0) + 1
  );
  assert.ok(after.byDayEvent[`${after.day}|horoscope_sign_selected`] >= 1);
  const row = after.breakdown.find((r) => r.event === "horoscope_sign_selected" && r.detail === "scorpio");
  assert.ok(row, "breakdown row should carry the detail dimension");
});

await check("source and campaign dimensions aggregate per event for attribution", async () => {
  const before = await (await get("/api/events")).json();
  const campaign = `attr_check_${Date.now().toString(36)}`;
  const res = await post("/api/events", {
    event: "session_entry",
    source: "yt_shorts",
    campaign,
    detail: "home",
  });
  assert.equal(res.status, 200);
  const after = await (await get("/api/events")).json();
  assert.equal(
    after.byEventSource["session_entry|yt_shorts"],
    (before.byEventSource["session_entry|yt_shorts"] ?? 0) + 1
  );
  assert.equal(
    after.byEventCampaign[`session_entry|${campaign}`],
    (before.byEventCampaign[`session_entry|${campaign}`] ?? 0) + 1
  );
  const untaggedRes = await post("/api/events", { event: "session_entry", source: "direct" });
  assert.equal(untaggedRes.status, 200);
  const afterUntagged = await (await get("/api/events")).json();
  assert.equal(
    afterUntagged.byEventCampaign["session_entry|none"],
    (after.byEventCampaign["session_entry|none"] ?? 0) + 1,
    "untagged entries stay countable"
  );
  const bad = await post("/api/events", { event: "session_entry", source: "myspace", campaign });
  assert.equal(bad.status, 400, "unknown sources must be rejected");
});

console.log(`\n${passed}/${total} passed`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
rmSync(dir, { recursive: true, force: true });
