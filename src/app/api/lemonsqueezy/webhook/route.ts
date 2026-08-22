import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { logAudit } from "@/lib/audit-log";
import { sendProWelcomeEmail } from "@/lib/email";

const CONVEX_URL =
  process.env.NEXT_PUBLIC_CONVEX_URL ||
  "https://coordinated-kiwi-856.convex.cloud";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-signature");
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || "shortlist_ls_secret_2026";

    // Verify HMAC-SHA256 signature if secret is provided
    if (signature && secret) {
      const hmac = crypto.createHmac("sha256", secret);
      const digest = Buffer.from(hmac.update(rawBody).digest("hex"), "utf8");
      const sigBuffer = Buffer.from(signature, "utf8");

      if (digest.length !== sigBuffer.length || !crypto.timingSafeEqual(digest, sigBuffer)) {
        console.error("❌ [Lemon Squeezy Webhook] Invalid signature");
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
      }
    }

    const payload = JSON.parse(rawBody);
    const eventName = payload?.meta?.event_name;
    const customData = payload?.meta?.custom_data || {};
    const attributes = payload?.data?.attributes || {};

    const userId = customData.user_id || undefined;
    const userEmail = customData.user_email || attributes.user_email || attributes.customer_email;
    const userName = attributes.user_name || attributes.customer_name || undefined;

    console.log(`🍋 [Lemon Squeezy Event]: ${eventName}`, {
      userId,
      userEmail,
      orderId: payload?.data?.id,
    });

    logAudit({
      action: "payment_completed",
      resource: "payment",
      userId,
      status: "success",
      details: {
        eventName,
        userEmail,
        orderId: payload?.data?.id,
      },
    });

    // Handle order or subscription creation
    if (
      eventName === "order_created" ||
      eventName === "subscription_created" ||
      eventName === "subscription_updated"
    ) {
      if (userId || userEmail) {
        try {
          let res;
          let defaultPassword: string | undefined;

          if (userId) {
            res = await fetch(`${CONVEX_URL}/api/mutation`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                path: "users:updatePlan",
                args: { userId, plan: "pro" },
              }),
            });
          } else if (userEmail) {
            res = await fetch(`${CONVEX_URL}/api/action`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                path: "actions/password:handleStripeProUserCreation",
                args: {
                  email: userEmail,
                  name: userName,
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
            console.error(`Convex upgrade failed: ${errBody}`);
          } else {
            console.log(`✅ [User Upgraded to Pro]: ${userId || userEmail}`);

            // Send confirmation email
            if (userEmail) {
              sendProWelcomeEmail({
                toEmail: userEmail,
                name: userName,
                defaultPassword: defaultPassword ?? null,
                dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL || "https://shortlist-web.vercel.app"}/dashboard`,
              }).catch((err) => console.error("Email send error:", err));
            }
          }
        } catch (dbErr) {
          console.error("Failed to upgrade user in Convex:", dbErr);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
