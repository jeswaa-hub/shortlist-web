import { NextRequest, NextResponse } from "next/server";

const CONVEX_SITE_URL =
  process.env.NEXT_PUBLIC_CONVEX_SITE_URL ||
  process.env.CONVEX_SITE_URL ||
  "https://coordinated-kiwi-856.convex.site";

export async function POST(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get("Cookie") || "";

    // Revoke session in Convex in background without blocking
    const convexSignout = fetch(`${CONVEX_SITE_URL}/api/auth/signout`, {
      method: "POST",
      headers: {
        Cookie: cookieHeader,
      },
    }).catch(() => null);

    const response = NextResponse.json({ ok: true });

    // Explicitly invalidate session cookies immediately
    response.cookies.delete("session");
    response.cookies.delete("shortlist_session");
    response.headers.set(
      "Set-Cookie",
      "session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT"
    );

    // Quick race so Convex can receive it if instant, but never block user
    await Promise.race([
      convexSignout,
      new Promise((resolve) => setTimeout(resolve, 200)),
    ]);

    return response;
  } catch {
    const response = NextResponse.json({ ok: true });
    response.cookies.delete("session");
    return response;
  }
}
