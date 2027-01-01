#!/usr/bin/env node
/**
 * Home-screen install hint: it must wait for real engagement, stay quiet for
 * 30 days after a dismissal, ignore in-app webviews and only give iOS
 * instructions inside iOS Safari.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const source = readFileSync(path.join(ROOT, "src/components/layout/InstallPrompt.tsx"), "utf8");

let pass = 0;
const ok = (name, fn) => {
  fn();
  pass++;
  console.log(`ok ${pass} - ${name}`);
};

ok("waits for 15 s of visible time before showing", () => {
  assert.ok(source.includes("ENGAGE_MS = 15_000"), "missing engagement threshold");
  assert.ok(source.includes('document.visibilityState !== "visible"'), "hidden tabs must not accumulate dwell time");
  assert.ok(source.includes("visibleMs += 1000"), "dwell counter missing");
});

ok("dismissals persist for 30 days in localStorage (not sessionStorage)", () => {
  assert.ok(source.includes('DISMISS_KEY = "astra.install-prompt.dismissed.v2"'));
  assert.ok(source.includes("30 * 24 * 60 * 60 * 1000"), "missing 30-day cooldown");
  assert.ok(source.includes("window.localStorage.getItem(DISMISS_KEY)"), "dismissal must survive sessions");
  assert.ok(source.includes("window.localStorage.setItem(DISMISS_KEY"), "dismissal must be written to localStorage");
  assert.ok(!source.includes("sessionStorage"), "sessionStorage would re-prompt every visit");
});

ok("records a successful install for a year so it never nags again", () => {
  assert.ok(source.includes("INSTALLED_MS = 365 * 24 * 60 * 60 * 1000"));
  assert.ok(source.includes("choice.outcome === \"accepted\" ? INSTALLED_MS : DISMISS_MS"));
});

ok("never shows inside in-app webviews or when already installed", () => {
  assert.ok(source.includes("isInAppBrowser"), "in-app browsers cannot install PWAs");
  assert.ok(source.includes("isStandalone()"), "standalone display mode must suppress the hint");
});

ok("iOS guidance is limited to iOS Safari", () => {
  assert.ok(source.includes("function isIosSafari"));
  for (const excluded of ["CriOS", "FxiOS", "EdgiOS", "OPiOS"]) {
    assert.ok(source.includes(excluded), `iOS third-party browser not excluded: ${excluded}`);
  }
  assert.ok(source.includes("Safari\\/"), "Safari UA check missing");
});

ok("keeps the Android install flow wired to beforeinstallprompt", () => {
  assert.ok(source.includes('window.addEventListener("beforeinstallprompt"'));
  assert.ok(source.includes("event.preventDefault()"));
  assert.ok(source.includes("await prompt.prompt()"), "install must call the deferred prompt");
  assert.ok(source.includes("data-install-prompt"));
});

console.log(`\nInstall prompt: ${pass}/${pass} checks passed.`);
