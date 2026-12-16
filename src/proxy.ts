import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/candidate", "/org", "/admin"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // `ih_csrf` is issued on path `/` alongside the HttpOnly `ih_refresh` cookie
  // and cleared on logout. Client-side `RequireAuth` remains the authoritative
  // role and session verifier.
  const hasSessionCookie = Boolean(request.cookies.get("ih_csrf")?.value);
  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/candidate/:path*", "/org/:path*", "/admin/:path*"],
};
