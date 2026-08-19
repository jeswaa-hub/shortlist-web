import { NextRequest, NextResponse } from "next/server";
import {
  checkLoginAttempt,
  recordFailedLogin,
  recordSuccessfulLogin,
} from "@/lib/brute-force";
import { withRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit-log";

const CONVEX_SITE_URL =
  process.env.NEXT_PUBLIC_CONVEX_SITE_URL ||
  process.env.CONVEX_SITE_URL ||
  "https://coordinated-kiwi-856.convex.site";

async function handler(request: NextRequest) {
  try {
    const body = await request.json();
    const email = body.email || "";

    // Check brute force protection
    const identifier = `signin:${email}`;
    const { allowed, remainingAttempts, lockedUntil } =
      checkLoginAttempt(identifier);

    if (!allowed) {
      const retryAfter = lockedUntil
        ? Math.ceil((lockedUntil - Date.now()) / 1000)
        : 900;
      logAudit({
        action: "signin_blocked",
        resource: "auth",
        status: "failure",
        details: { email, reason: "brute_force", remainingAttempts: 0 },
      });
      return NextResponse.json(
        {
          error: `Too many failed attempts. Please try again in ${Math.ceil(retryAfter / 60)} minutes.`,
          retryAfter,
        },
        { status: 429 }
      );
    }

    const res = await fetch(`${CONVEX_SITE_URL}/api/auth/signin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({ error: "Invalid response from server" }));
    const response = NextResponse.json(data, { status: res.status });

    const setCookie = res.headers.get("Set-Cookie");
    if (setCookie) {
      response.headers.set("Set-Cookie", setCookie);
    }

    // Record success or failure
    if (res.ok) {
      recordSuccessfulLogin(identifier);
      logAudit({
        action: "signin",
        resource: "auth",
        status: "success",
        details: { email },
      });
    } else {
      recordFailedLogin(identifier);
      logAudit({
        action: "signin",
        resource: "auth",
        status: "failure",
        details: { email, remainingAttempts: remainingAttempts - 1 },
      });
    }

    return response;
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Signin failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export const POST = withRateLimit(handler, RATE_LIMITS.auth);
