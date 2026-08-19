import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { logAudit } from "@/lib/audit-log";
import { sendProWelcomeEmail } from "@/lib/email";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia" as any,
});

// Convex backend URL for mutations
const CONVEX_URL =
  process.env.NEXT_PUBLIC_CONVEX_URL ||
  "https://coordinated-kiwi-856.convex.cloud";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const sig = request.headers.get("stripe-signature");

    if (!sig) {
      return NextResponse.json({ error: "No signature" }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET || ""
      );
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const { userId, email, plan } = session.metadata || {};

        logAudit({
          action: "payment_completed",
          resource: "payment",
          userId,
          status: "success",
          details: {
            sessionId: session.id,
            email,
            plan,
            amount: session.amount_total,
          },
        });

        // Update user plan in database via Convex
        const customerEmail = email || session.customer_details?.email;
        if ((userId || customerEmail) && plan) {
          try {
            let res;
            let defaultPassword: string | undefined;

            if (userId) {
              res = await fetch(`${CONVEX_URL}/api/mutation`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  path: "users:updatePlan",
                  args: { userId, plan },
                }),
              });
            } else if (customerEmail) {
              res = await fetch(`${CONVEX_URL}/api/action`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  path: "actions/password:handleStripeProUserCreation",
                  args: {
                    email: customerEmail,
                    name: session.customer_details?.name || undefined,
                  },
                }),
              });
              if (res.ok) {
                const actionData = await res.json().catch(() => ({}));
                if (actionData.value?.defaultPassword) {
                  defaultPassword = actionData.value.defaultPassword;
                }
              }
            }

            if (res && !res.ok) {
              const errBody = await res.text().catch(() => "");
              throw new Error(`Convex operation failed [${res.status}]: ${errBody}`);
            }

            logAudit({
              action: "plan_updated",
              resource: "user",
              userId: userId || undefined,
              status: "success",
              details: { plan, email: customerEmail },
            });

            // Send Pro Welcome & Credentials Email
            if (customerEmail) {
              try {
                await sendProWelcomeEmail({
                  toEmail: customerEmail,
                  name: session.customer_details?.name || undefined,
                  defaultPassword,
                });
              } catch (e) {
                console.error("[Webhook Email Error]", e);
              }
            }
          } catch (err) {
            console.error("Failed to update plan via Convex:", err);
            logAudit({
              action: "plan_updated",
              resource: "user",
              userId: userId || undefined,
              status: "failure",
              details: { error: String(err), email: customerEmail },
            });
          }
        }

        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        logAudit({
          action: "payment_failed",
          resource: "payment",
          status: "failure",
          details: {
            paymentIntentId: paymentIntent.id,
            error: paymentIntent.last_payment_error?.message,
          },
        });
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("Webhook error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
