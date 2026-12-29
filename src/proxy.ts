import createMiddleware from "next-intl/middleware";
import { NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  // Expose the original pathname to the root not-found boundary so it can
  // render a localized 404 even for routes outside the [locale] segment.
  const headers = new Headers(request.headers);
  headers.set("x-astra-pathname", request.nextUrl.pathname);
  return intlMiddleware(new NextRequest(request.nextUrl, { method: request.method, headers }));
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
