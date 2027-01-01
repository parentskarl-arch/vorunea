#!/usr/bin/env node
/**
 * Compatibility invite links: codec invariants, malformed-link rejection,
 * client wiring and the privacy disclosure that explains what the link holds.
 *
 * Run without a server for the unit + source checks; set ASTRA_BASE_URL to also
 * assert the privacy pages carry the invite paragraph.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  INVITE_HASH_KEY,
  buildInviteHash,
  buildInviteQuery,
  decodeInvite,
  encodeInvite,
  invitePersonFromPayload,
  inviteToApiPayload,
  parseInviteHash,
} from "../src/features/compatibility/invite.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const BASE = process.env.ASTRA_BASE_URL?.replace(/\/$/, "");

let pass = 0;
const ok = (name, fn) => {
  fn();
  pass++;
  console.log(`ok ${pass} - ${name}`);
};
const check = async (name, fn) => {
  await fn();
  pass++;
  console.log(`ok ${pass} - ${name}`);
};

const personA = { birthDate: "1990-05-12", birthTime: "08:30", cityId: "1796236" };
const personB = { birthDate: "1988-11-02", birthTime: null, lat: 31.2304, lon: 121.4737 };

ok("round-trips a city profile and a coordinate profile", () => {
  const token = encodeInvite(personA, personB);
  assert.ok(token && /^[A-Za-z0-9_-]+$/.test(token), "token must be URL-safe base64url");
  const decoded = decodeInvite(token);
  assert.deepEqual(decoded, {
    a: { birthDate: "1990-05-12", birthTime: "08:30", cityId: "1796236" },
    b: { birthDate: "1988-11-02", birthTime: null, lat: 31.23, lon: 121.474 },
  });
});

ok("optional DST choice survives the round trip", () => {
  const token = encodeInvite(
    { birthDate: "1990-10-28", birthTime: "02:30", cityId: "1796236", dstChoice: "second" },
    personB
  );
  const decoded = decodeInvite(token);
  assert.equal(decoded?.a.dstChoice, "second");
  assert.deepEqual(inviteToApiPayload(decoded.a, "en"), {
    birthDate: "1990-10-28",
    birthTime: "02:30",
    locale: "en",
    dstChoice: "second",
    cityId: "1796236",
  });
});

ok("rejects malformed, truncated, oversized or tampered tokens", () => {
  const token = encodeInvite(personA, personB);
  assert.equal(decodeInvite(""), null);
  assert.equal(decodeInvite("abc"), null);
  assert.equal(decodeInvite("x".repeat(3000)), null);
  assert.equal(decodeInvite(token + "!"), null);
  assert.equal(decodeInvite(token.slice(0, -4)), null);
  assert.equal(encodeInvite({ birthDate: "2027-02-30", birthTime: null, cityId: "1" }, personB), null);
  assert.equal(encodeInvite({ birthDate: "1990-05-12", birthTime: "25:00", cityId: "1" }, personB), null);
  assert.equal(encodeInvite({ birthDate: "1990-05-12", birthTime: null, lat: 999, lon: 0 }, personB), null);
  assert.equal(encodeInvite({ birthDate: "1990-05-12", birthTime: null }, personB), null);
  assert.equal(
    encodeInvite({ birthDate: "1990-05-12", birthTime: null, cityId: "1;drop" }, personB),
    null
  );
});

ok("rejects a payload with the wrong version or extra profile shape", () => {
  const forged = Buffer.from(JSON.stringify({ v: 2, a: { d: "1990-05-12", t: null, c: "1" }, b: { d: "1991-01-01", t: null, c: "2" } }))
    .toString("base64url");
  assert.equal(decodeInvite(forged), null);
  const arrayPayload = Buffer.from(JSON.stringify([1, 2, 3])).toString("base64url");
  assert.equal(decodeInvite(arrayPayload), null);
});

ok("fragment helpers use the #i= key and keep attribution params", () => {
  const token = encodeInvite(personA, personB);
  assert.equal(buildInviteHash(token), `#${INVITE_HASH_KEY}=${token}`);
  assert.equal(parseInviteHash(`#${INVITE_HASH_KEY}=${token}`), token);
  assert.equal(parseInviteHash(`#x=1&${INVITE_HASH_KEY}=${token}&y=2`), token);
  assert.equal(parseInviteHash("#other=1"), null);
  assert.equal(parseInviteHash(""), null);
  const query = buildInviteQuery();
  assert.ok(query.includes("utm_source=referral_other"), "invite traffic needs a source tag");
  assert.ok(query.includes("utm_campaign=compatibility_invite"), "invite traffic needs a campaign tag");
});

ok("converts submitted API payloads into invite profiles", () => {
  const fromCity = invitePersonFromPayload({
    birthDate: "1990-05-12",
    birthTime: "08:30",
    cityId: "1796236",
    locale: "zh",
  });
  assert.deepEqual(fromCity, personA);
  const fromCoords = invitePersonFromPayload({
    birthDate: "1988-11-02",
    birthTime: null,
    lat: 31.2304,
    lon: 121.4737,
    locale: "zh",
  });
  assert.deepEqual(fromCoords, { birthDate: "1988-11-02", birthTime: null, lat: 31.23, lon: 121.474 });
  assert.equal(invitePersonFromPayload({ birthDate: "1990-05-12", birthTime: null }), null);
});

ok("form, invite button and copy are wired to the codec", () => {
  const form = readFileSync(path.join(ROOT, "src/components/astrology/CompatibilityForm.tsx"), "utf8");
  for (const needle of [
    "parseInviteHash",
    "decodeInvite",
    "inviteToApiPayload",
    "CompatibilityInviteButton",
    "data-invite-banner",
    "data-invite-notice",
    "startOwnChart",
  ]) {
    assert.ok(form.includes(needle), `CompatibilityForm missing ${needle}`);
  }
  // Recipient path must not write the invite's birth details to session storage.
  const inviteEffect = form.slice(form.indexOf("Invite links carry both birth profiles"), form.indexOf("function stripInviteHash"));
  assert.ok(inviteEffect.length > 200, "invite effect not found");
  for (const forbidden of ["writeSessionProfile", "markJourneyStep", "trackEvent"]) {
    assert.ok(!inviteEffect.includes(forbidden), `invite effect must not call ${forbidden}`);
  }
  const button = readFileSync(path.join(ROOT, "src/components/astrology/CompatibilityInviteButton.tsx"), "utf8");
  for (const needle of ["encodeInvite", "buildInviteQuery", "buildInviteHash", "data-invite-privacy", "data-invite-url", "copyText"]) {
    assert.ok(button.includes(needle), `invite button missing ${needle}`);
  }
});

ok("privacy policy explains the invite paragraph in both locales and bumped its version", () => {
  const zh = readFileSync(path.join(ROOT, "messages/zh.json"), "utf8");
  const en = readFileSync(path.join(ROOT, "messages/en.json"), "utf8");
  assert.ok(zh.includes("合盘邀请链接") && zh.includes("「#」之后"), "zh privacy paragraph missing");
  assert.ok(en.includes("compatibility invite link") && en.includes("encoded after the"), "en privacy paragraph missing");
  assert.ok(zh.includes("政策版本：2027-01-01"), "zh policy version not bumped");
  assert.ok(en.includes("Policy version: 2027-01-01"), "en policy version not bumped");
  const manifest = JSON.parse(readFileSync(path.join(ROOT, "evidence/content-hashes.json"), "utf8"));
  assert.ok(Array.isArray(manifest.items) && manifest.items.length > 20, "evidence manifest should be rebuilt separately");
});

if (BASE) {
  for (const [locale, needle] of [
    ["zh", "合盘邀请链接"],
    ["en", "compatibility invite link"],
  ]) {
    await check(`/${locale}/privacy renders the invite disclosure`, async () => {
      const res = await fetch(`${BASE}/${locale}/privacy`);
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes(needle), `${locale} privacy page missing invite disclosure`);
    });
  }
}

console.log(`\nCompatibility invite: ${pass}/${pass} checks passed.`);
