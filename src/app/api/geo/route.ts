import { NextResponse } from "next/server";

/**
 * Coarse audience signal for share targets: returns the visitor's country
 * from the platform edge header when available (Vercel), null otherwise.
 * No IP address is stored or logged; only the resolved country code is returned.
 */
export function GET(request: Request) {
  const country =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    null;
  return NextResponse.json({ country });
}
