import { NextRequest, NextResponse } from "next/server";
import { withRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit-log";

const CONVEX_URL =
  process.env.NEXT_PUBLIC_CONVEX_URL ||
  "https://coordinated-kiwi-856.convex.cloud";

async function handler(request: NextRequest) {
  try {
    const cookie = request.cookies.get("session")?.value;
    if (!cookie) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    if (!body.plan || (body.plan !== "free" && body.plan !== "pro")) {
      return NextResponse.json(
        { error: "Invalid plan" },
        { status: 400 }
      );
    }

    // 1. Get current user from token
    const userRes = await fetch(`${CONVEX_URL}/api/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "actions/password:getCurrentUser",
        args: { token: cookie },
      }),
    });

    if (!userRes.ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userData = await userRes.json();
    const user = userData.value;
    if (!user || !user._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Update user plan in Convex database directly
    const mutationRes = await fetch(`${CONVEX_URL}/api/mutation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "users:updatePlan",
        args: { userId: user._id, plan: body.plan },
      }),
    });

    if (!mutationRes.ok) {
      const errBody = await mutationRes.text().catch(() => "");
      console.error("Convex plan update mutation error:", mutationRes.status, errBody);
      return NextResponse.json(
        { error: "Failed to update user plan" },
        { status: mutationRes.status }
      );
    }

    const updatedUserDoc = await mutationRes.json();

    logAudit({
      action: "plan_updated",
      resource: "user",
      userId: user._id,
      status: "success",
      details: { plan: body.plan },
    });

    return NextResponse.json({ user: updatedUserDoc.value || { ...user, plan: body.plan } });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    console.error("update-plan error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const POST = withRateLimit(handler, RATE_LIMITS.general);
