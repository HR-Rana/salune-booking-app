import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PRIVATE_PREFIXES = [
  "/dashboard",
  "/admin",
  "/booking",
  "/payment/success",
  "/payment/cancel",
];

function isPrivatePath(pathname: string) {
  if (PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return true;
  }
  // Salon details page: /services/<id>
  return /^\/services\/[^/]+$/.test(pathname);
}

function safeRedirect(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

/**
 * Optimistic gate only: this checks that a session cookie exists so private
 * pages never flash for signed-out visitors. Real authorisation (role and
 * blocked state) is enforced by the Express API on every request, and the
 * dashboard layouts verify the session again on the client.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie && isPrivatePath(pathname)) {
    const url = new URL("/signin", request.url);
    url.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (
    sessionCookie &&
    (pathname === "/signin" || pathname === "/signup")
  ) {
    const target = safeRedirect(searchParams.get("redirect")) || "/dashboard";
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/services/:path*",
    "/payment/:path*",
    "/booking",
    "/signin",
    "/signup",
  ],
};
