/**
 * Shareable love-compatibility invite links.
 *
 * The sender's two birth profiles (date, optional time, city id or rounded
 * coordinates, optional DST choice) are packed into the URL *fragment*:
 *
 *   /zh/compatibility?utm_source=referral_other&utm_campaign=compatibility_invite#i=<token>
 *
 * Browsers never send fragments to the server, so the invite data stays
 * between the two people; it is only decoded locally by the recipient's
 * browser and then re-submitted to /api/compatibility exactly like a form
 * submission (the server still discards it after the calculation). The
 * recipient's browser does not save it to session/profile storage.
 *
 * The sender explicitly chooses to create the link, and the UI states what
 * the link contains. Tokens are versioned and strictly re-validated on decode
 * so a damaged or hand-edited link degrades to the normal form.
 */

import type { Locale } from "@/types";

export const INVITE_HASH_KEY = "i";
export const INVITE_VERSION = 1;
const MAX_TOKEN_LENGTH = 2048;

export interface InvitePerson {
  birthDate: string;
  birthTime: string | null;
  cityId?: string;
  lat?: number;
  lon?: number;
  dstChoice?: "first" | "second";
}

export interface InvitePair {
  a: InvitePerson;
  b: InvitePerson;
}

interface CompactPerson {
  d: string;
  t: string | null;
  c?: string;
  la?: number;
  lo?: number;
  s?: "first" | "second";
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const CITY_RE = /^\d{1,10}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]+$/;

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(token: string): string | null {
  try {
    const padded = token.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (token.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

function compact(person: InvitePerson): CompactPerson {
  const out: CompactPerson = { d: person.birthDate, t: person.birthTime };
  if (person.cityId) out.c = person.cityId;
  else {
    if (typeof person.lat === "number") out.la = Math.round(person.lat * 1000) / 1000;
    if (typeof person.lon === "number") out.lo = Math.round(person.lon * 1000) / 1000;
  }
  if (person.dstChoice) out.s = person.dstChoice;
  return out;
}

function expand(value: unknown): InvitePerson | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.d !== "string" || !DATE_RE.test(raw.d)) return null;
  const [y, m, d] = raw.d.split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (
    probe.getUTCFullYear() !== y ||
    probe.getUTCMonth() !== m - 1 ||
    probe.getUTCDate() !== d ||
    y < 1900 ||
    y > 2100
  ) {
    return null;
  }
  const person: InvitePerson = { birthDate: raw.d, birthTime: null };
  if (typeof raw.t === "string") {
    if (!TIME_RE.test(raw.t)) return null;
    person.birthTime = raw.t;
  } else if (raw.t !== null && raw.t !== undefined) {
    return null;
  }
  if (typeof raw.c === "string") {
    if (!CITY_RE.test(raw.c)) return null;
    person.cityId = raw.c;
  } else {
    const lat = raw.la;
    const lon = raw.lo;
    if (
      typeof lat !== "number" ||
      typeof lon !== "number" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return null;
    }
    person.lat = lat;
    person.lon = lon;
  }
  if (raw.s === "first" || raw.s === "second") person.dstChoice = raw.s;
  else if (raw.s !== undefined && raw.s !== null) return null;
  return person;
}

/** Convert a submitted /api/compatibility person payload into the invite shape. */
export function invitePersonFromPayload(payload: Record<string, unknown>): InvitePerson | null {
  const birthDate = typeof payload.birthDate === "string" ? payload.birthDate : "";
  const birthTime = typeof payload.birthTime === "string" ? payload.birthTime : null;
  const person: InvitePerson = { birthDate, birthTime };
  if (typeof payload.cityId === "string") {
    person.cityId = payload.cityId;
  } else if (typeof payload.lat === "number" && typeof payload.lon === "number") {
    person.lat = payload.lat;
    person.lon = payload.lon;
  } else {
    return null;
  }
  if (payload.dstChoice === "first" || payload.dstChoice === "second") {
    person.dstChoice = payload.dstChoice;
  }
  // Round-trip through the same validator used for incoming links.
  return expand(compact(person));
}

/** Encode both profiles into a URL-safe token. Returns null if a profile is invalid. */
export function encodeInvite(personA: InvitePerson, personB: InvitePerson): string | null {
  const a = expand(compact(personA));
  const b = expand(compact(personB));
  if (!a || !b) return null;
  const packed = { v: INVITE_VERSION, a: compact(a), b: compact(b) };
  const token = toBase64Url(JSON.stringify(packed));
  return token.length <= MAX_TOKEN_LENGTH ? token : null;
}

/** Decode and validate an invite token; returns null on any malformed input. */
export function decodeInvite(token: string): InvitePair | null {
  if (typeof token !== "string" || token.length < 12 || token.length > MAX_TOKEN_LENGTH) return null;
  if (!TOKEN_RE.test(token)) return null;
  const json = fromBase64Url(token);
  if (!json) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const raw = parsed as Record<string, unknown>;
  if (raw.v !== INVITE_VERSION) return null;
  const a = expand(raw.a);
  const b = expand(raw.b);
  if (!a || !b) return null;
  return { a, b };
}

/** Build the `?…` + `#i=…` suffix appended to the compatibility page URL. */
export function buildInviteQuery(): string {
  // Attribution follows the closed source enum; "referral_other" + a campaign
  // slug lets analytics separate invite visits from video or QR traffic.
  return "?utm_source=referral_other&utm_campaign=compatibility_invite";
}

export function buildInviteHash(token: string): string {
  return `#${INVITE_HASH_KEY}=${token}`;
}

/** Extract the invite token from a location.hash string, if present. */
export function parseInviteHash(hash: string): string | null {
  if (!hash) return null;
  const body = hash.startsWith("#") ? hash.slice(1) : hash;
  for (const part of body.split("&")) {
    const [key, ...rest] = part.split("=");
    if (key === INVITE_HASH_KEY) return rest.join("=") || null;
  }
  return null;
}

/** Build the request payload for /api/compatibility from a decoded invite. */
export function inviteToApiPayload(person: InvitePerson, locale: Locale): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    birthDate: person.birthDate,
    birthTime: person.birthTime,
    locale,
  };
  if (person.dstChoice) payload.dstChoice = person.dstChoice;
  if (person.cityId) payload.cityId = person.cityId;
  else {
    payload.lat = person.lat;
    payload.lon = person.lon;
  }
  return payload;
}
