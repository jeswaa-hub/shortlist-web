import { NextRequest, NextResponse } from "next/server";
import { logAudit } from "@/lib/audit-log";
import { sendProWelcomeEmail } from "@/lib/email";

const CONVEX_SITE_URL =
  process.env.NEXT_PUBLIC_CONVEX_SITE_URL ||
  process.env.CONVEX_SITE_URL ||
  "https://coordinated-kiwi-856.convex.site";

export async function POST(request: NextRequest) {
  try {
    const { userId, email, successUrl, cancelUrl } = await request.json();

    const apiKey = process.env.LEMONSQUEEZY_API_KEY;
    const storeId = process.env.LEMONSQUEEZY_STORE_ID || "455602";
    const variantId = process.env.LEMONSQUEEZY_VARIANT_ID || "2035962";

    if (!apiKey) {
      return NextResponse.json(
        { error: "Lemon Squeezy API key is not configured" },
        { status: 500 }
      );
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      request.nextUrl.origin ||
      "http://localhost:3000";

    // Pre-authenticate user & generate credentials before redirecting
    let sessionToken: string | undefined;
    let customerName = email?.split("@")[0] || "Pro Member";

    if (email) {
      try {
        const authRes = await fetch(`${CONVEX_SITE_URL}/api/auth/stripe-auto-signin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, name: customerName }),
        });

        if (authRes.ok) {
          const authData = await authRes.json();
          sessionToken = authData.token;

          // Dispatch Welcome & Credentials Email right away
          sendProWelcomeEmail({
            toEmail: email,
            name: customerName,
            defaultPassword: authData.defaultPassword || undefined,
            dashboardUrl: `${appUrl}/dashboard`,
          }).catch((err) => console.error("Email dispatch failed:", err));
        }
      } catch (authErr) {
        console.error("Pre-auth creation error:", authErr);
      }
    }

    const targetSuccessUrl = sessionToken
      ? `${appUrl}/payment-success?payment=success&token=${sessionToken}&email=${encodeURIComponent(email)}`
      : `${appUrl}/payment-success?payment=success`;

    const customFields: Record<string, string> = {};
    if (userId) {
      customFields.user_id = String(userId);
    }
    if (email) {
      customFields.user_email = String(email);
    }

    const response = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
      method: "POST",
      headers: {
        Accept: "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        data: {
          type: "checkouts",
          attributes: {
            checkout_data: {
              email: email || undefined,
              custom: Object.keys(customFields).length > 0 ? customFields : undefined,
            },
            product_options: {
              redirect_url: targetSuccessUrl,
            },
          },
          relationships: {
            store: {
              data: {
                type: "stores",
                id: String(storeId),
              },
            },
            variant: {
              data: {
                type: "variants",
                id: String(variantId),
              },
            },
          },
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Lemon Squeezy Checkout Error:", data);
      const errorMsg =
        data?.errors?.[0]?.detail ||
        data?.errors?.[0]?.title ||
        "Failed to create checkout session";
      return NextResponse.json({ error: errorMsg }, { status: response.status });
    }

    const checkoutUrl = data?.data?.attributes?.url;

    if (!checkoutUrl) {
      return NextResponse.json(
        { error: "No checkout URL returned from Lemon Squeezy" },
        { status: 500 }
      );
    }

    const nextResponse = NextResponse.json({
      url: checkoutUrl,
      token: sessionToken,
    });

    // Set persistent session cookie so the browser is already logged in upon return
    if (sessionToken) {
      nextResponse.cookies.set("session", sessionToken, {
        path: "/",
        httpOnly: false,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60,
      });
      nextResponse.headers.append(
        "Set-Cookie",
        `session=${sessionToken}; Path=/; SameSite=Lax; Max-Age=2592000`
      );
    }

    return nextResponse;
  } catch (error) {
    console.error("Lemon Squeezy API error:", error);
    const msg = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
