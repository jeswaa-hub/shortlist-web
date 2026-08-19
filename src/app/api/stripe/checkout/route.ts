import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { logAudit } from "@/lib/audit-log";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia" as any,
});

export async function POST(request: NextRequest) {
  try {
    const { userId, email, successUrl, cancelUrl } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required for checkout" },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "ShortList Pro",
              description: "Monthly access to ShortList Pro features",
              images: [],
            },
            unit_amount: 999, // $9.99 in cents
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: successUrl || `${request.headers.get("origin")}/payment-success?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${request.headers.get("origin")}/#pricing?payment=cancelled`,
      metadata: {
        userId: userId || "",
        email,
        plan: "pro",
      },
    });

    logAudit({
      action: "checkout_session_created",
      resource: "payment",
      userId: userId || undefined,
      status: "success",
      details: { sessionId: session.id, email },
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    logAudit({
      action: "checkout_session_created",
      resource: "payment",
      status: "failure",
      details: { error: message },
    });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
