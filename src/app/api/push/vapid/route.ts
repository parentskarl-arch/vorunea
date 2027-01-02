import { NextResponse } from "next/server";

/** Public VAPID application server key for pushManager.subscribe(). */
export async function GET() {
  const publicKey = process.env.VAPID_PUBLIC_KEY ?? null;
  if (!publicKey) {
    return NextResponse.json({ error: "push_not_configured" }, { status: 503 });
  }
  return NextResponse.json({ publicKey });
}
