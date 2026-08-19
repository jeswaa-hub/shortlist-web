import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api, internal } from "./_generated/api";

const http = httpRouter();

function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

const COOKIE_NAME = "session";
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

function setSessionCookie(token: string): string {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}`;
}

function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

http.route({
  path: "/api/auth/signup",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json().catch(() => null);
    if (!body) {
      return new Response(JSON.stringify({ error: "Something went wrong. Please try again." }), {
        status: 400,
      });
    }
    const { email, name, password } = body;

    if (!email || !password || !name) {
      return new Response(
        JSON.stringify({ error: "Please fill in all required fields." }),
        { status: 400 }
      );
    }

    let userId;
    try {
      userId = await ctx.runAction(internal.actions.password.createUserHashed, {
        email,
        name,
        password,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong. Please try again.";
      const status = msg.includes("already exists") ? 409 : 400;
      return new Response(JSON.stringify({ error: msg }), { status });
    }

    const token = generateToken();
    const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
    await ctx.runAction(internal.actions.sessions.createSession, {
      userId,
      token,
      expiresAt,
    });

    return new Response(
      JSON.stringify({
        user: {
          _id: userId,
          email,
          name,
          plan: "free",
          role: "user",
        },
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": setSessionCookie(token),
        },
      }
    );
  }),
});

http.route({
  path: "/api/auth/signin",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json().catch(() => null);
    if (!body) {
      return new Response(JSON.stringify({ error: "Something went wrong. Please try again." }), {
        status: 400,
      });
    }
    const { email, password } = body;

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Please fill in all required fields." }),
        { status: 400 }
      );
    }

    const user = await ctx.runAction(
      internal.actions.password.verifyAndGetUser,
      { email, password }
    );
    if (!user) {
      return new Response(
        JSON.stringify({ error: "Email or password is incorrect." }),
        { status: 401 }
      );
    }

    const token = generateToken();
    const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
    await ctx.runAction(internal.actions.sessions.createSession, {
      userId: user._id,
      token,
      expiresAt,
    });

    return new Response(
      JSON.stringify({ user }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": setSessionCookie(token),
        },
      }
    );
  }),
});

http.route({
  path: "/api/auth/oauth-signin",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json().catch(() => null);
    if (!body || !body.email) {
      return new Response(JSON.stringify({ error: "Missing email." }), {
        status: 400,
      });
    }
    const { email, name } = body;

    const userId = await ctx.runMutation(internal.users.getOrCreateOAuthUser, {
      email,
      name: name || email.split("@")[0],
    });

    const user = await ctx.runQuery(internal.users.getByIdInternal, {
      id: userId,
    });

    const token = generateToken();
    const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
    await ctx.runAction(internal.actions.sessions.createSession, {
      userId,
      token,
      expiresAt,
    });

    return new Response(
      JSON.stringify({
        user: {
          _id: userId,
          email: user?.email || email,
          name: user?.name || name,
          plan: user?.plan || "free",
          role: user?.role || "user",
        },
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": setSessionCookie(token),
        },
      }
    );
  }),
});

http.route({
  path: "/api/auth/signout",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const cookie = request.headers.get("Cookie") || "";
    const match = cookie.match(/session=([^;]+)/);
    if (match) {
      await ctx.runAction(internal.actions.sessions.deleteSessionByToken, {
        token: match[1],
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        "Set-Cookie": clearSessionCookie(),
      },
    });
  }),
});

http.route({
  path: "/api/auth/forgot-password",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json().catch(() => null);
    if (!body) {
      return new Response(JSON.stringify({ error: "Something went wrong. Please try again." }), {
        status: 400,
      });
    }
    const { email } = body;

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Please enter your email address." }),
        { status: 400 }
      );
    }

    // Always return success to prevent email enumeration
    // In production, this would email the user a reset link
    const result = await ctx.runAction(
      internal.actions.password.createPasswordReset,
      { email }
    );

    return new Response(
      JSON.stringify({
        ok: true,
        // DEV ONLY: return the token so users can test the flow
        // Remove this in production — should be emailed instead
        ...(result.devToken
          ? { devToken: result.devToken, devEmail: result.devEmail }
          : {}),
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  }),
});

http.route({
  path: "/api/auth/reset-password",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json().catch(() => null);
    if (!body) {
      return new Response(JSON.stringify({ error: "Something went wrong. Please try again." }), {
        status: 400,
      });
    }
    const { token, password } = body;

    if (!token || !password) {
      return new Response(
        JSON.stringify({
          error: "Something went wrong. Please try again.",
        }),
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return new Response(
        JSON.stringify({
          error: "Password must be at least 8 characters.",
        }),
        { status: 400 }
      );
    }

    try {
      const user = await ctx.runAction(
        internal.actions.password.resetPasswordWithToken,
        { token, password }
      );
      return new Response(
        JSON.stringify({ ok: true, user: { _id: user._id, email: user.email, name: user.name, plan: user.plan } }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong. Please try again.";
      const status =
        msg.includes("expired") || msg.includes("invalid")
          ? 400
          : 500;
      return new Response(JSON.stringify({ error: msg }), { status });
    }
  }),
});

// Update user plan (for Stripe payments)
http.route({
  path: "/api/user/update-plan",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const cookie = request.headers.get("Cookie") || "";
    const match = cookie.match(/session=([^;]+)/);
    const token = match ? match[1] : null;

    if (!token) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || !body.plan) {
      return new Response(
        JSON.stringify({ error: "Plan is required" }),
        { status: 400 }
      );
    }

    if (body.plan !== "free" && body.plan !== "pro") {
      return new Response(
        JSON.stringify({ error: "Invalid plan" }),
        { status: 400 }
      );
    }

    try {
      // Get the current user from the session token
      const user = await ctx.runAction(
        internal.actions.password.getCurrentUserFromToken,
        { token }
      );

      if (!user) {
        return new Response(
          JSON.stringify({ error: "Unauthorized" }),
          { status: 401 }
        );
      }

      // Update the user's plan directly
      await ctx.runMutation(internal.users.updatePlanInternal, {
        userId: user._id as any,
        plan: body.plan,
      });

      // Return the updated user
      const updatedUser = await ctx.runAction(
        internal.actions.password.getCurrentUserFromToken,
        { token }
      );

      return new Response(
        JSON.stringify({ user: updatedUser }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong. Please try again.";
      return new Response(JSON.stringify({ error: msg }), { status: 500 });
    }
  }),
});

// Auto-signin and session creation for successful Stripe checkouts
http.route({
  path: "/api/auth/stripe-auto-signin",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json().catch(() => null);
    if (!body || !body.email) {
      return new Response(JSON.stringify({ error: "Email is required" }), { status: 400 });
    }
    const { email, name } = body;

    // Find or create user with Pro plan and secure default password
    const userResult = await ctx.runAction(api.actions.password.handleStripeProUserCreation, {
      email,
      name,
    });

    const token = generateToken();
    const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
    await ctx.runAction(internal.actions.sessions.createSession, {
      userId: userResult.userId as any,
      token,
      expiresAt,
    });

    return new Response(
      JSON.stringify({
        ok: true,
        token,
        defaultPassword: userResult.defaultPassword,
        user: {
          _id: userResult.userId,
          email: userResult.email,
          name: userResult.name,
          plan: "pro",
          role: "shortlist-members",
        },
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": setSessionCookie(token),
        },
      }
    );
  }),
});

export default http;