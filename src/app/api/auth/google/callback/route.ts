import { NextRequest, NextResponse } from "next/server";

const CONVEX_SITE_URL =
  process.env.NEXT_PUBLIC_CONVEX_SITE_URL ||
  process.env.CONVEX_SITE_URL ||
  "https://coordinated-kiwi-856.convex.site";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state") || "/dashboard";
  const error = searchParams.get("error");

  const baseUrl = request.nextUrl.origin;

  if (error || !code) {
    console.error("[Google OAuth Error]", error);
    return NextResponse.redirect(`${baseUrl}/?auth_error=${encodeURIComponent(error || "Access denied")}`);
  }

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${baseUrl}/?auth_error=${encodeURIComponent("Google OAuth client secret not configured on server")}`
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/auth/google/callback`;

    // 1. Exchange authorization code for tokens
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      const err = await tokenRes.text();
      console.error("[Google Token Exchange Failed]", err);
      return NextResponse.redirect(`${baseUrl}/?auth_error=Failed to exchange Google token`);
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    // 2. Fetch user profile from Google
    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(`${baseUrl}/?auth_error=Failed to fetch Google profile`);
    }

    const profile = await userRes.json();
    const email = profile.email;
    const name = profile.name || profile.given_name || email.split("@")[0];

    // 3. Register or sign in via Convex backend HTTP route
    const authRes = await fetch(`${CONVEX_SITE_URL}/api/auth/oauth-signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        name,
        provider: "google",
      }),
    });

    const targetUrl = state.startsWith("/") ? state : "/dashboard";
    const welcomeUrl = `/welcome?name=${encodeURIComponent(name || "")}&returnTo=${encodeURIComponent(targetUrl)}`;
    let redirectResponse = NextResponse.redirect(`${baseUrl}${welcomeUrl}`);

    if (authRes.ok) {
      const setCookie = authRes.headers.get("Set-Cookie");
      if (setCookie) {
        redirectResponse.headers.set("Set-Cookie", setCookie);
      }
    }

    return redirectResponse;
  } catch (err) {
    console.error("[Google OAuth Callback Error]", err);
    return NextResponse.redirect(`${baseUrl}/?auth_error=Authentication failed`);
  }
}
