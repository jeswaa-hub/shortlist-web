import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PREFIXES = [
  "/",
  "/pricing",
  "/checkout",
  "/payment-success",
  "/api/auth",
  "/api/ai",
  "/_next",
  "/favicon",
  "/shortlist-logo",
  "/card-visa",
  "/card-mastercard",
];

function isPublic(pathname: string): boolean {
  if (pathname === "/") return true;
  for (const prefix of PUBLIC_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) return true;
  }
  if (/\.(svg|png|jpg|jpeg|webp|gif|ico|css|js|map|woff2?|ttf)$/i.test(pathname))
    return true;
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();

  // CSRF Origin validation for mutative API requests
  if (
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/stripe/webhook") &&
    !pathname.startsWith("/api/lemonsqueezy/webhook") &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(method)
  ) {
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");
    const host = request.headers.get("host") || request.headers.get("x-forwarded-host");

    if (host) {
      if (origin) {
        try {
          const originHost = new URL(origin).host;
          if (originHost !== host) {
            return NextResponse.json(
              { error: "Forbidden: CSRF protection triggered" },
              { status: 403 }
            );
          }
        } catch {
          return NextResponse.json(
            { error: "Forbidden: Invalid origin" },
            { status: 403 }
          );
        }
      } else if (referer) {
        try {
          const refererHost = new URL(referer).host;
          if (refererHost !== host) {
            return NextResponse.json(
              { error: "Forbidden: CSRF protection triggered" },
              { status: 403 }
            );
          }
        } catch {
          return NextResponse.json(
            { error: "Forbidden: Invalid referer" },
            { status: 403 }
          );
        }
      }
    }
  }

  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  const session = request.cookies.get("session")?.value;
  if (!session) {
    const url = request.nextUrl.clone();
    const isDashboard = pathname.startsWith("/dashboard");
    if (isDashboard) {
      url.pathname = "/";
      url.searchParams.set("signin", "true");
      url.searchParams.set("returnTo", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|shortlist-logo|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|map|woff2?|ttf)).*)",
  ],
};