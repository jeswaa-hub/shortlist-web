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

export async function GET(request: NextRequest) {
  const token = extractToken(request);
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Get current user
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

    // 2. Fetch user resumes
    const resumesRes = await fetch(`${CONVEX_URL}/api/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "resumes:getByUser",
        args: { userId: user._id },
      }),
    });
    const resumesData = resumesRes.ok ? await resumesRes.json() : { value: [] };

    // 3. Fetch user applications
    const appsRes = await fetch(`${CONVEX_URL}/api/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "applications:getByUser",
        args: { userId: user._id },
      }),
    });
    const appsData = appsRes.ok ? await appsRes.json() : { value: [] };

    // 4. Fetch user cover letters
    const lettersRes = await fetch(`${CONVEX_URL}/api/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "coverLetters:getByUser",
        args: { userId: user._id },
      }),
    });
    const lettersData = lettersRes.ok ? await lettersRes.json() : { value: [] };

    const exportPayload = {
      app: "ShortList AI",
      exportedAt: new Date().toISOString(),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        role: user.role,
      },
      resumes: resumesData.value || [],
      applications: appsData.value || [],
      coverLetters: lettersData.value || [],
    };

    logAudit({
      action: "data_exported",
      resource: "user",
      userId: user._id,
      status: "success",
      details: { email: user.email },
    });

    const filename = `shortlist-export-${new Date().toISOString().slice(0, 10)}.json`;

    return new NextResponse(JSON.stringify(exportPayload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
