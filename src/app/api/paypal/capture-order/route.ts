import { NextRequest, NextResponse } from "next/server";
import { logAudit } from "@/lib/audit-log";
import { sendProWelcomeEmail } from "@/lib/email";

const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET;
const PAYPAL_MODE = process.env.PAYPAL_MODE || "sandbox";

const PAYPAL_BASE_URL =
  PAYPAL_MODE === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

const CONVEX_SITE_URL =
  process.env.NEXT_PUBLIC_CONVEX_SITE_URL ||
  process.env.CONVEX_SITE_URL ||
  "https://coordinated-kiwi-856.convex.site";

async function getPayPalAccessToken(): Promise<string> {
  if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
    throw new Error("PayPal API credentials are not configured in .env.local");
  }

  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString("base64");

  const response = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error_description || "Failed to authenticate with PayPal");
  }

  return data.access_token;
}

export async function POST(request: NextRequest) {
  try {
    const { orderID, email } = await request.json();

    if (!orderID) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    const accessToken = await getPayPalAccessToken();

    // Capture payment for order
    const captureResponse = await fetch(
      `${PAYPAL_BASE_URL}/v2/checkout/orders/${orderID}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    const captureData = await captureResponse.json();

    if (!captureResponse.ok || captureData.status !== "COMPLETED") {
      console.error("PayPal Capture Order Error:", captureData);
      return NextResponse.json(
        {
          error:
            captureData?.details?.[0]?.description ||
            captureData?.message ||
            "Failed to capture PayPal payment",
        },
        { status: captureResponse.status || 400 }
      );
    }

    // Determine payer email
    const payerEmail =
      email ||
      captureData.payer?.email_address ||
      captureData.purchase_units?.[0]?.custom_id;

    let sessionToken: string | undefined;
    let userDoc: any = null;

    if (payerEmail) {
      const customerName = payerEmail.split("@")[0] || "Pro Member";

      try {
        const authRes = await fetch(`${CONVEX_SITE_URL}/api/auth/stripe-auto-signin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: payerEmail, name: customerName }),
        });

        if (authRes.ok) {
          const authData = await authRes.json();
          sessionToken = authData.token;
          userDoc = authData.user;

          // Dispatch welcome email
          sendProWelcomeEmail({
            toEmail: payerEmail,
            name: customerName,
            defaultPassword: authData.defaultPassword || undefined,
            dashboardUrl: `${request.nextUrl.origin}/dashboard`,
          }).catch((err) => console.error("PayPal welcome email error:", err));
        }
      } catch (authErr) {
        console.error("PayPal user auth creation error:", authErr);
      }
    }

    logAudit({
      action: "paypal_payment_completed",
      resource: "payment",
      status: "success",
      details: { orderID, email: payerEmail, amount: "9.99" },
    });

    const response = NextResponse.json({
      status: "COMPLETED",
      orderID,
      token: sessionToken,
      user: userDoc,
    });

    if (sessionToken) {
      response.cookies.set("session", sessionToken, {
        path: "/",
        httpOnly: false,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60,
      });
    }

    return response;
  } catch (error) {
    console.error("PayPal Capture Order Endpoint Error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
