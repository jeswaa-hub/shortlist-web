"use node";

import { action, internalAction } from "../_generated/server";
import { v } from "convex/values";
import bcrypt from "bcryptjs";
import { internal, api } from "../_generated/api";

const SALT_ROUNDS = 10;

export const hashPassword = internalAction({
  args: { password: v.string() },
  handler: async (_ctx, { password }): Promise<string> => {
    return await bcrypt.hash(password, SALT_ROUNDS);
  },
});

export const verifyPasswordHash = internalAction({
  args: { password: v.string(), hash: v.string() },
  handler: async (_ctx, { password, hash }): Promise<boolean> => {
    return await bcrypt.compare(password, hash);
  },
});

export const createUserHashed = internalAction({
  args: { email: v.string(), name: v.string(), password: v.string() },
  handler: async (
    ctx,
    { email, name, password }
  ): Promise<string> => {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await ctx.runQuery(internal.users.findByEmail, {
      email: normalizedEmail,
    });
    if (existing) {
      throw new Error("An account with this email already exists");
    }
    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    return await ctx.runMutation(internal.users.insertUser, {
      email: normalizedEmail,
      name: name.trim(),
      passwordHash,
    });
  },
});

export const verifyAndGetUser = internalAction({
  args: { email: v.string(), password: v.string() },
  handler: async (
    ctx,
    { email, password }
  ): Promise<
    | {
        _id: string;
        email: string;
        name: string;
        plan: "free" | "pro";
        role: "shortlist-members" | "shortlist-admin";
      }
    | null
  > => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await ctx.runQuery(internal.users.findByEmail, {
      email: normalizedEmail,
    });
    if (!user) return null;
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return null;
    const userRole =
      user.role === "admin" || user.role === "shortlist-admin"
        ? "shortlist-admin"
        : "shortlist-members";

    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      role: userRole,
    };
  },
});

async function fetchUserFromToken(
  ctx: any,
  token: string
): Promise<
  | {
      _id: string;
      email: string;
      name: string;
      plan: "free" | "pro";
      role: "shortlist-members" | "shortlist-admin";
    }
  | null
> {
  const sessions = await ctx.runQuery(
    internal.sessions.getAllSessionsForDelete
  );
  for (const session of sessions) {
    if (session.expiresAt < Date.now()) continue;
    try {
      if (bcrypt.compareSync(token, session.tokenHash)) {
        const user = await ctx.runQuery(internal.users.getByIdInternal, {
          id: session.userId,
        });
        if (!user) return null;
        const userRole =
          user.role === "admin" || user.role === "shortlist-admin"
            ? "shortlist-admin"
            : "shortlist-members";

        return {
          _id: user._id,
          email: user.email,
          name: user.name,
          plan: user.plan,
          role: userRole,
        };
      }
    } catch {
      continue;
    }
  }
  return null;
}

export const getCurrentUser = action({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    return await fetchUserFromToken(ctx, token);
  },
});

export const getCurrentUserFromToken = internalAction({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    return await fetchUserFromToken(ctx, token);
  },
});

export const changePasswordWithVerification = action({
  args: {
    userId: v.id("users"),
    currentPassword: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, { userId, currentPassword, newPassword }): Promise<{ success: boolean }> => {
    const user = await ctx.runQuery(internal.users.getByIdInternal, { id: userId });
    if (!user) throw new Error("User not found");

    // If user has a passwordHash, verify current password
    if (user.passwordHash && user.passwordHash.length > 0) {
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        throw new Error("Current password is incorrect.");
      }
    }

    if (newPassword.length < 8) {
      throw new Error("New password must be at least 8 characters.");
    }

    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await ctx.runMutation(internal.users.updateUserPassword, {
      userId,
      passwordHash: newHash,
    });

    return { success: true };
  },
});

export const handleStripeProUserCreation = action({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { email, name }
  ): Promise<{
    userId: string;
    email: string;
    name: string;
    defaultPassword: string | null;
  }> => {
    // Generate secure default password e.g. ShortList#7k2p9a
    const chars = "abcdefghjkmnpqrstuvwxyz23456789";
    let randomPart = "";
    for (let i = 0; i < 6; i++) {
      randomPart += chars[Math.floor(Math.random() * chars.length)];
    }
    const defaultPassword = `ShortList#${randomPart}`;
    const passwordHash = await bcrypt.hash(defaultPassword, SALT_ROUNDS);

    const result = await ctx.runMutation(api.users.createOrUpgradeProUserWithPassword, {
      email,
      name,
      passwordHash,
    });

    return {
      userId: result.userId,
      email,
      name: name || email.split("@")[0],
      defaultPassword: result.hadExistingPassword ? null : defaultPassword,
    };
  },
});

const RESET_TOKEN_TTL_SECONDS = 60 * 60; // 1 hour

function generateResetToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hashResetToken(token: string): string {
  return bcrypt.hashSync(token, 8);
}

export const createPasswordReset = internalAction({
  args: { email: v.string() },
  handler: async (
    ctx,
    { email }
  ): Promise<{
    ok: boolean;
    devToken?: string;
    devEmail?: string;
  }> => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await ctx.runQuery(internal.users.findByEmail, {
      email: normalizedEmail,
    });

    // User not found — still return ok (no email enumeration)
    if (!user) {
      return { ok: true };
    }

    const token = generateResetToken();
    const tokenHash = hashResetToken(token);
    const expiresAt = Date.now() + RESET_TOKEN_TTL_SECONDS * 1000;

    await ctx.runMutation(internal.users.createPasswordResetToken, {
      userId: user._id,
      tokenHash,
      expiresAt,
    });

    // In production: send email with reset link containing `token`
    // For dev: return token so frontend can use it directly
    return {
      ok: true,
      devToken: token,
      devEmail: user.email,
    };
  },
});

export const resetPasswordWithToken = internalAction({
  args: { token: v.string(), password: v.string() },
  handler: async (
    ctx,
    { token, password }
  ): Promise<{
    _id: string;
    email: string;
    name: string;
    plan: "free" | "pro";
  }> => {
    // Hash the incoming token to compare against stored hashes
    const tokenHash = bcrypt.hashSync(token, 8);

    // We need to find the matching user — iterate all users with active tokens
    // (small scale; for production use a different lookup strategy)
    const users = await ctx.runQuery(internal.users.getAllUsersForReset);
    let validTokenId: any = null;
    let validUserId: any = null;

    for (const user of users) {
      const tokenRecord = await ctx.runQuery(
        internal.users.findValidResetToken,
        { userId: user._id, tokenHash }
      );
      if (tokenRecord) {
        validTokenId = tokenRecord._id;
        validUserId = tokenRecord.userId;
        break;
      }
    }

    if (!validTokenId) {
      throw new Error("This reset link has expired or is invalid. Please request a new one.");
    }

    const newPasswordHash = await bcrypt.hash(password, SALT_ROUNDS);
    await ctx.runMutation(internal.users.updateUserPassword, {
      userId: validUserId,
      passwordHash: newPasswordHash,
    });
    await ctx.runMutation(internal.users.markResetTokenUsed, {
      id: validTokenId,
    });

    const user = await ctx.runQuery(internal.users.getByIdInternal, {
      id: validUserId,
    });
    if (!user) throw new Error("Something went wrong. Please try again.");

    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      plan: user.plan,
    };
  },
});