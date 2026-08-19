import { NextRequest, NextResponse } from "next/server";

const CONVEX_SITE_URL =
  process.env.NEXT_PUBLIC_CONVEX_SITE_URL ||
  process.env.CONVEX_SITE_URL ||
  "https://coordinated-kiwi-856.convex.site";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const res = await fetch(`${CONVEX_SITE_URL}/api/auth/signup`, {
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

    return response;
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Signup failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
