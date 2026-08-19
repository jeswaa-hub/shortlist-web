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

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment was not completed" },
        { status: 400 }
      );
    }

    const email =
      session.customer_email ||
      session.customer_details?.email ||
      session.metadata?.email;
    const name =
      session.customer_details?.name ||
      email?.split("@")[0] ||
      "Pro Member";

    if (!email) {
      return NextResponse.json(
        { error: "No customer email found in checkout session" },
        { status: 400 }
      );
    }

    // Call Convex backend to create/upgrade user and create session
    const res = await fetch(`${CONVEX_SITE_URL}/api/auth/stripe-auto-signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name }),
    });

    const data = await res.json().catch(() => ({}));
    const response = NextResponse.json(data, { status: res.status });

    if (data.token) {
      response.cookies.set("session", data.token, {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60,
      });
    } else {
      const setCookie = res.headers.get("Set-Cookie");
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
      action: "stripe_auto_login",
      resource: "auth",
      status: "success",
      details: { email, sessionId },
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
