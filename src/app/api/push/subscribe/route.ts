import { NextResponse } from "next/server";
import { removeSubscription, upsertSubscription } from "@/lib/push-store";
import { isKnownSign } from "@/lib/sign-preference";

interface SubscribeBody {
  endpoint?: unknown;
  keys?: unknown;
  locale?: unknown;
  sign?: unknown;
  tzOffsetMinutes?: unknown;
}

/** Upsert a push subscription. Called on explicit opt-in and on every visit renew. */
export async function POST(request: Request) {
  let body: SubscribeBody;
  try {
    body = (await request.json()) as SubscribeBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { endpoint, keys, locale, sign, tzOffsetMinutes } = body;
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
    return NextResponse.json({ error: "invalid_endpoint" }, { status: 400 });
  }
  const keysRecord = keys as { p256dh?: unknown; auth?: unknown } | undefined;
  if (
    !keysRecord ||
    typeof keysRecord.p256dh !== "string" ||
    typeof keysRecord.auth !== "string" ||
    !keysRecord.p256dh ||
    !keysRecord.auth
  ) {
    return NextResponse.json({ error: "invalid_keys" }, { status: 400 });
  }
  if (locale !== "en" && locale !== "zh") {
    return NextResponse.json({ error: "invalid_locale" }, { status: 400 });
  }
  if (typeof tzOffsetMinutes !== "number" || !Number.isFinite(tzOffsetMinutes) || Math.abs(tzOffsetMinutes) > 840) {
    return NextResponse.json({ error: "invalid_timezone" }, { status: 400 });
  }
  const storedSign = sign === null || sign === undefined ? null : isKnownSign(sign) ? sign : null;

  const now = new Date().toISOString();
  await upsertSubscription({
    endpoint,
    keys: { p256dh: keysRecord.p256dh, auth: keysRecord.auth },
    locale,
    sign: storedSign,
    tzOffsetMinutes: Math.round(tzOffsetMinutes),
    createdAt: now,
    updatedAt: now,
  });

  return NextResponse.json({ ok: true });
}

/** Remove a subscription (user opted out, or the browser dropped it). */
export async function DELETE(request: Request) {
  const endpoint = new URL(request.url).searchParams.get("endpoint");
  if (!endpoint) {
    return NextResponse.json({ error: "missing_endpoint" }, { status: 400 });
  }
  await removeSubscription(endpoint);
  return NextResponse.json({ ok: true });
}
