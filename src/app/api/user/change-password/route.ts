import { NextRequest, NextResponse } from "next/server";
import { logAudit } from "@/lib/audit-log";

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

export async function POST(request: NextRequest) {
  const token = extractToken(request);
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }

    // 1. Get current user from token
    const userRes = await fetch(`${CONVEX_URL}/api/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "actions/password:getCurrentUser",
        args: { token },
      }),
    });

    if (!userRes.ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userData = await userRes.json();
    const user = userData.value;
    if (!user || !user._id) {
      return NextResponse.json({ error: "User session not found" }, { status: 401 });
    }

    // 2. Change password with verification
    const changeRes = await fetch(`${CONVEX_URL}/api/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "actions/password:changePasswordWithVerification",
        args: {
          userId: user._id,
          currentPassword: currentPassword || "",
          newPassword,
        },
      }),
    });

    if (!changeRes.ok) {
      const errText = await changeRes.text();
      let errorMsg = "Failed to update password.";
      try {
        const errJson = JSON.parse(errText);
        errorMsg = errJson.message || errJson.error || errorMsg;
      } catch {}
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }

    logAudit({
      action: "password_changed",
      resource: "user",
      userId: user._id,
      status: "success",
      details: { email: user.email },
    });

    return NextResponse.json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
