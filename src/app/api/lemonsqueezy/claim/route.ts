import { NextRequest, NextResponse } from "next/server";
import { logAudit } from "@/lib/audit-log";
import { sendProWelcomeEmail } from "@/lib/email";

const CONVEX_SITE_URL =
  process.env.NEXT_PUBLIC_CONVEX_SITE_URL ||
  process.env.CONVEX_SITE_URL ||
  "https://coordinated-kiwi-856.convex.site";

export async function POST(request: NextRequest) {
  try {
    const { email, name } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required to claim Pro membership" },
        { status: 400 }
      );
    }

    const customerName = name || email.split("@")[0] || "Pro Member";

    // Call Convex backend to create/upgrade user and create session
    const res = await fetch(`${CONVEX_SITE_URL}/api/auth/stripe-auto-signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name: customerName }),
    });

    const data = await res.json().catch(() => ({}));
    const response = NextResponse.json(data, { status: res.status });

    if (data.token) {
      response.cookies.set("session", data.token, {
        path: "/",
        httpOnly: false,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60,
      });
    }

    logAudit({
      action: "lemonsqueezy_claim",
      resource: "auth",
      status: "success",
      details: { email },
    });

    // Send Welcome & Credentials Email via Resend
    try {
      await sendProWelcomeEmail({
        toEmail: email,
        name: customerName,
        defaultPassword: data.defaultPassword || undefined,
        dashboardUrl: `${request.nextUrl.origin}/dashboard`,
      });
    } catch (emailErr) {
      console.error("[Email Notification Failed]", emailErr);
    }

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
