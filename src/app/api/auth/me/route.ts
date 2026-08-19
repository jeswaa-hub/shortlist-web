import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "session";
const CONVEX_URL =
  process.env.NEXT_PUBLIC_CONVEX_URL ||
  "https://coordinated-kiwi-856.convex.cloud";

function extractToken(request: NextRequest): string | null {
  const cookie = request.cookies.get(COOKIE_NAME)?.value;
  if (cookie) return cookie;
  const raw = request.headers.get("Cookie") || "";
  const match = raw.match(/session=([^;]+)/);
  return match ? match[1] : null;
}

export async function GET(request: NextRequest) {
  const token = extractToken(request);
  if (!token) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  try {
    const url = `${CONVEX_URL}/api/action`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "actions/password:getCurrentUser",
        args: { token },
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const data = await res.json();
    if (!data.value) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user: data.value });
  } catch {
    return NextResponse.json({ user: null }, { status: 401 });
  }
}