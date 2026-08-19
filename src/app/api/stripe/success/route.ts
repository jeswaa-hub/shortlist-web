import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { logAudit } from "@/lib/audit-log";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia" as any,
});

const CONVEX_SITE_URL =
  process.env.NEXT_PUBLIC_CONVEX_SITE_URL ||
  process.env.CONVEX_SITE_URL ||
  "https://coordinated-kiwi-856.convex.site";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");
  const baseUrl = request.nextUrl.origin;

  if (!sessionId) {
    return NextResponse.redirect(`${baseUrl}/dashboard`);
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    const email =
      session.customer_email ||
      session.customer_details?.email ||
      session.metadata?.email;
    const name =
      session.customer_details?.name ||
      email?.split("@")[0] ||
      "Pro Member";

    if (!email) {
      return NextResponse.redirect(`${baseUrl}/dashboard`);
    }

    // Call Convex backend to create/upgrade user and create session
    const authRes = await fetch(`${CONVEX_SITE_URL}/api/auth/stripe-auto-signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name }),
    });

    const targetUrl = `${baseUrl}/payment-success?payment=success`;
    const response = NextResponse.redirect(targetUrl);

    if (authRes.ok) {
      const data = await authRes.json().catch(() => ({}));
      if (data.token) {
        response.cookies.set("session", data.token, {
          path: "/",
          httpOnly: true,
          sameSite: "lax",
          maxAge: 30 * 24 * 60 * 60,
        });
      }
      const setCookie = authRes.headers.get("Set-Cookie");
      if (setCookie) {
        const match = setCookie.match(/session=([^;]+)/);
        if (match) {
          response.cookies.set("session", match[1], {
            path: "/",
            httpOnly: true,
            sameSite: "lax",
            maxAge: 30 * 24 * 60 * 60,
          });
        }
      }
    }

    logAudit({
      action: "stripe_auto_login_success",
      resource: "auth",
      status: "success",
      details: { email, sessionId },
    });

    return response;
  } catch (err) {
    console.error("[Stripe Success Redirect Error]", err);
    return NextResponse.redirect(`${baseUrl}/dashboard`);
  }
}
