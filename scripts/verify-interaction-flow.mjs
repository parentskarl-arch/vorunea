import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = "http://127.0.0.1:3000";
let passed = 0;

async function check(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS ${passed}. ${name}`);
}

const city = {
  id: "1796236",
  en: "Guiyang",
  zh: "贵阳",
  country: "CN",
  admin1: "26",
  lat: 26.647,
  lon: 106.63,
  timezone: "Asia/Shanghai",
  population: 3000000,
};

await check("session-profile: tab-scoped handoff, validation and saved-profile reuse", async () => {
  const script = `
    const sessionStore = new Map();
    const localStore = new Map();
    globalThis.window = {
      sessionStorage: {
        getItem: (k) => sessionStore.has(k) ? sessionStore.get(k) : null,
        setItem: (k, v) => sessionStore.set(k, String(v)),
        removeItem: (k) => sessionStore.delete(k),
      },
      localStorage: {
        getItem: (k) => localStore.has(k) ? localStore.get(k) : null,
        setItem: (k, v) => localStore.set(k, String(v)),
        removeItem: (k) => localStore.delete(k),
      },
    };
    const city = ${JSON.stringify(city)};
    const m = await import(${JSON.stringify("file://" + process.cwd() + "/src/lib/session-profile.ts")});
    const store = await import(${JSON.stringify("file://" + process.cwd() + "/src/lib/profile-store.ts")});

    if (m.readSessionProfile() !== null) throw new Error("empty session must return null");
    const empty = { birthDate: "", birthTime: "", timeUnknown: false, cityQuery: "", selectedCity: null, customMode: false, placeLabel: "", lat: "", lon: "" };
    m.writeSessionProfile(empty);
    if (sessionStore.size !== 0) throw new Error("incomplete profile must not be written");
    m.writeSessionProfile({ ...empty, birthDate: "1994-06-15", cityQuery: "Guiyang" });
    if (sessionStore.size !== 0) throw new Error("city required for non-custom profile");

    const state = {
      birthDate: "1994-06-15", birthTime: "08:30", timeUnknown: false,
      cityQuery: "贵阳", selectedCity: city, customMode: false,
      placeLabel: "", lat: "", lon: "", dstChoice: "second",
    };
    m.writeSessionProfile(state);
    if (sessionStore.size !== 1 || !sessionStore.has(m.SESSION_PROFILE_KEY)) throw new Error("wrong session key");
    const got = m.readSessionProfile();
    if (JSON.stringify(got) !== JSON.stringify(state)) throw new Error("roundtrip mismatch: " + JSON.stringify(got));
    if (localStore.size !== 0) throw new Error("session handoff must never touch localStorage");

    sessionStore.set(m.SESSION_PROFILE_KEY, "{bad json");
    if (m.readSessionProfile() !== null) throw new Error("corrupt session must be ignored");
    sessionStore.set(m.SESSION_PROFILE_KEY, JSON.stringify({ state: { birthDate: "1994-06-15", selectedCity: { id: "x" } } }));
    if (m.readSessionProfile() !== null) throw new Error("invalid city object must be ignored");

    store.grantConsent();
    const saved = m.savedProfileToState({
      id: "1", label: "1994-06-15 · Guiyang", birthDate: "1994-06-15",
      birthTime: null, cityId: city.id, city, placeLabel: "贵阳", createdAt: "2026-12-29T00:00:00Z",
    }, "zh");
    if (!saved.timeUnknown || saved.birthTime !== "" || saved.selectedCity?.id !== city.id || saved.customMode) {
      throw new Error("saved profile conversion failed: " + JSON.stringify(saved));
    }
    const custom = m.savedProfileToState({
      id: "2", label: "1990-01-01 · Custom", birthDate: "1990-01-01",
      birthTime: "12:00", placeLabel: "Custom", lat: 26.65, lon: 106.63, createdAt: "2026-12-29T00:00:00Z",
    }, "en");
    if (!custom.customMode || custom.lat !== "26.65" || custom.lon !== "106.63") {
      throw new Error("custom coordinate conversion failed");
    }

    m.writeSessionProfile(state);
    store.clearAllLocalData();
    if (sessionStore.size !== 0) throw new Error("clearAllLocalData must erase tab session too");
    console.log("session-ok");
  `;
  const loader = join(tmpdir(), "astra-interaction-loader.mjs");
  writeFileSync(loader, `export async function resolve(s,c,n){if(s.startsWith(".")&&!s.endsWith(".ts")&&!s.endsWith(".js"))return n(s+".ts",c);return n(s,c);}\n`);
  const out = execFileSync(process.execPath, ["--experimental-strip-types", "--loader", loader, "--input-type=module", "-e", script], {
    cwd: process.cwd(),
    encoding: "utf8",
  });
  assert.ok(out.includes("session-ok"));
});

await check("forms: all three calculation flows share session profile", async () => {
  const files = {
    birthChart: readFileSync("src/components/astrology/BirthChartForm.tsx", "utf8"),
    astrologer: readFileSync("src/components/astrology/AstrologerPanel.tsx", "utf8"),
    compatibility: readFileSync("src/components/astrology/CompatibilityForm.tsx", "utf8"),
  };
  for (const [name, src] of Object.entries(files)) {
    assert.ok(src.includes("readSessionProfile()"), `${name} must read session profile`);
    assert.ok(src.includes("writeSessionProfile("), `${name} must write session profile`);
    assert.ok(src.includes("ProfileReuseBar"), `${name} must expose reuse controls`);
  }
  assert.ok(files.birthChart.includes("cityId: selectedCity?.id"));
  assert.ok(files.birthChart.includes("city: selectedCity ?? undefined"));
  assert.ok(files.birthChart.includes("open={customMode}"));
  assert.ok(readFileSync("src/components/astrology/BirthProfileFields.tsx", "utf8").includes("open={state.customMode}"));
  assert.ok(files.compatibility.includes("if (!readSessionProfile())"), "compatibility must not hijack an established profile");
  const localeSwitcher = readFileSync("src/components/layout/LocaleSwitcher.tsx", "utf8");
  assert.ok(localeSwitcher.includes("window.location.search"));
  assert.ok(localeSwitcher.includes("router.replace({ pathname, query }"));
});

await check("i18n: ProfileReuse keys identical and rendered in both locales", async () => {
  const en = JSON.parse(readFileSync("messages/en.json", "utf8"));
  const zh = JSON.parse(readFileSync("messages/zh.json", "utf8"));
  assert.deepEqual(Object.keys(en.ProfileReuse).sort(), Object.keys(zh.ProfileReuse).sort());
  assert.ok(en.AstrologerPage.profileHint.includes("carry over automatically"));
  assert.ok(zh.AstrologerPage.profileHint.includes("自动带入"));
  for (const path of ["/en/ai-astrologer", "/zh/ai-astrologer", "/en/birth-chart", "/zh/compatibility"]) {
    const res = await fetch(`${BASE}${path}`);
    assert.equal(res.status, 200, `${path} must be reachable`);
  }
});

console.log(`\n交互闭环验收：${passed}/${passed} 全过`);
