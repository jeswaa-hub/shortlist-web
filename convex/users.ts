import { query, mutation, internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import bcrypt from "bcryptjs";

export const getByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();
  },
});

export const getById = query({
  args: { id: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const findByEmail = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();
  },
});

export const getByIdInternal = internalQuery({
  args: { id: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const insertUser = internalMutation({
  args: {
    email: v.string(),
    name: v.string(),
    passwordHash: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      passwordHash: args.passwordHash,
      plan: "free",
      role: "shortlist-members",
      createdAt: Date.now(),
    });
  },
});

export const upsertAdminUser = internalMutation({
  args: {
    email: v.string(),
    name: v.string(),
    passwordHash: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        passwordHash: args.passwordHash,
        role: "shortlist-admin",
        plan: "pro",
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      email: args.email.toLowerCase(),
      name: args.name,
      passwordHash: args.passwordHash,
      plan: "pro",
      role: "shortlist-admin",
      createdAt: Date.now(),
    });
  },
});

export const getOrCreateOAuthUser = internalMutation({
  args: {
    email: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      passwordHash: "oauth_google_account",
      plan: "free",
      role: "shortlist-members",
      createdAt: Date.now(),
    });
  },
});

export const getSessionByToken = internalQuery({
  args: { token: v.string() },
  handler: async (_ctx, _args) => {
    return null;
  },
});

export const createUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    password: v.string(),
  },
  handler: async (_ctx, _args) => {
    throw new Error("Use the signup HTTP route instead");
  },
});

export const verifyPassword = mutation({
  args: { email: v.string(), password: v.string() },
  handler: async (_ctx, _args) => {
    throw new Error("Use the signin HTTP route instead");
  },
});

export const getCurrentUser = query({
  args: { token: v.string() },
  handler: async (_ctx, _args) => {
    return null;
  },
});

export const createPasswordResetToken = internalMutation({
  args: {
    userId: v.id("users"),
    tokenHash: v.string(),
    expiresAt: v.number(),
  },
  handler: async (ctx, args) => {
    // Invalidate any existing unused tokens for this user
    const existing = await ctx.db
      .query("passwordResetTokens")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const token of existing) {
      if (!token.used) {
        await ctx.db.delete(token._id);
      }
    }
    return await ctx.db.insert("passwordResetTokens", {
      userId: args.userId,
      tokenHash: args.tokenHash,
      expiresAt: args.expiresAt,
      used: false,
      createdAt: Date.now(),
    });
  },
});

export const getActiveResetTokens = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("passwordResetTokens")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const findValidResetToken = internalQuery({
  args: { userId: v.id("users"), tokenHash: v.string() },
  handler: async (ctx, args) => {
    const tokens = await ctx.db
      .query("passwordResetTokens")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const token of tokens) {
      if (token.used) continue;
      if (token.expiresAt < Date.now()) continue;
      try {
        if (bcrypt.compareSync(args.tokenHash, token.tokenHash)) {
          return { _id: token._id, userId: token.userId };
        }
      } catch {
        continue;
      }
    }
    return null;
  },
});

export const markResetTokenUsed = internalMutation({
  args: { id: v.id("passwordResetTokens") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { used: true });
  },
});

export const updateUserPassword = internalMutation({
  args: { userId: v.id("users"), passwordHash: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, { passwordHash: args.passwordHash });
  },
});

export const getAllUsersForReset = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});

export const updatePlan = mutation({
  args: {
    userId: v.id("users"),
    plan: v.union(v.literal("free"), v.literal("pro")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, { plan: args.plan });
    return await ctx.db.get(args.userId);
  },
});

export const findOrCreateProUserByEmail = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const cleanEmail = args.email.trim().toLowerCase();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", cleanEmail))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { plan: "pro" });
      return existing._id;
    }

    const newUserId = await ctx.db.insert("users", {
      email: cleanEmail,
      name: args.name || cleanEmail.split("@")[0],
      passwordHash: "",
      plan: "pro",
      role: "shortlist-members",
      createdAt: Date.now(),
    });

    return newUserId;
  },
});

export const createOrUpgradeProUserWithPassword = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
    passwordHash: v.string(),
  },
  handler: async (ctx, args) => {
    const cleanEmail = args.email.trim().toLowerCase();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", cleanEmail))
      .unique();

    if (existing) {
      const updates: { plan: "pro"; passwordHash?: string } = { plan: "pro" };
      // If user had no password, save the default password hash
      if (!existing.passwordHash || existing.passwordHash.length === 0) {
        updates.passwordHash = args.passwordHash;
      }
      await ctx.db.patch(existing._id, updates);
      return {
        userId: existing._id,
        isNewUser: false,
        hadExistingPassword: Boolean(existing.passwordHash && existing.passwordHash.length > 0),
      };
    }

    const newUserId = await ctx.db.insert("users", {
      email: cleanEmail,
      name: args.name || cleanEmail.split("@")[0],
      passwordHash: args.passwordHash,
      plan: "pro",
      role: "shortlist-members",
      createdAt: Date.now(),
    });

    return {
      userId: newUserId,
      isNewUser: true,
      hadExistingPassword: false,
    };
  },
});

export const updateName = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const cleanName = args.name.trim();
    if (!cleanName) throw new Error("Name cannot be empty");
    await ctx.db.patch(args.userId, { name: cleanName });
    return await ctx.db.get(args.userId);
  },
});

export const deleteUserAccount = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    // 1. Delete sessions
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const s of sessions) {
      await ctx.db.delete(s._id);
    }

    // 2. Delete password reset tokens
    const resetTokens = await ctx.db
      .query("passwordResetTokens")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const t of resetTokens) {
      await ctx.db.delete(t._id);
    }

    // 3. Delete resumes
    const resumes = await ctx.db
      .query("resumes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const r of resumes) {
      await ctx.db.delete(r._id);
    }

    // 4. Delete applications & their ATS analyses
    const apps = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const a of apps) {
      const analyses = await ctx.db
        .query("analyses")
        .withIndex("by_application", (q) => q.eq("applicationId", a._id))
        .collect();
      for (const an of analyses) {
        await ctx.db.delete(an._id);
      }
      await ctx.db.delete(a._id);
    }

    // 5. Delete cover letters
    const letters = await ctx.db
      .query("coverLetters")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const l of letters) {
      await ctx.db.delete(l._id);
    }

    // 6. Delete usage tracking records
    const usageRecords = await ctx.db
      .query("usage")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .collect();
    for (const u of usageRecords) {
      await ctx.db.delete(u._id);
    }

    // 7. Delete purchase records
    const purchases = await ctx.db
      .query("purchases")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const p of purchases) {
      await ctx.db.delete(p._id);
    }

    // 8. Delete user record
    await ctx.db.delete(args.userId);
    return { success: true };
  },
});

export const updatePlanInternal = internalMutation({
  args: {
    userId: v.id("users"),
    plan: v.union(v.literal("free"), v.literal("pro")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, { plan: args.plan });
    return await ctx.db.get(args.userId);
  },
});

// Admin Queries & Mutations
export const getAllUsersAdmin = query({
  args: { requesterId: v.optional(v.id("users")) },
  handler: async (ctx, args) => {
    const users = await ctx.db.query("users").order("desc").collect();
    const resumes = await ctx.db.query("resumes").collect();
    const applications = await ctx.db.query("applications").collect();

    return users.map((u) => {
      const userResumes = resumes.filter((r) => r.userId === u._id).length;
      const userApps = applications.filter((a) => a.userId === u._id).length;
      const normalizedRole =
        u.role === "admin" || u.role === "shortlist-admin"
          ? "shortlist-admin"
          : "shortlist-members";

      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        plan: u.plan,
        role: normalizedRole,
        createdAt: u.createdAt,
        resumesCount: userResumes,
        applicationsCount: userApps,
      };
    });
  },
});

export const getSystemAnalyticsAdmin = query({
  args: { requesterId: v.optional(v.id("users")) },
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    const resumes = await ctx.db.query("resumes").collect();
    const applications = await ctx.db.query("applications").collect();
    const analyses = await ctx.db.query("analyses").collect();
    const coverLetters = await ctx.db.query("coverLetters").collect();

    const totalUsers = users.length;
    const proUsers = users.filter((u) => u.plan === "pro").length;
    const freeUsers = totalUsers - proUsers;
    const adminUsers = users.filter(
      (u) => u.role === "admin" || u.role === "shortlist-admin"
    ).length;
    const conversionRate = totalUsers > 0 ? ((proUsers / totalUsers) * 100).toFixed(1) : "0";
    const estimatedRevenue = proUsers * 9.99;

    return {
      totalUsers,
      proUsers,
      freeUsers,
      adminUsers,
      conversionRate,
      estimatedRevenue,
      totalResumes: resumes.length,
      totalApplications: applications.length,
      totalAnalyses: analyses.length,
      totalCoverLetters: coverLetters.length,
    };
  },
});

export const updateUserRoleAdmin = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("shortlist-members"),
      v.literal("shortlist-admin"),
      v.literal("user"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args) => {
    const canonicalRole =
      args.role === "admin" || args.role === "shortlist-admin"
        ? "shortlist-admin"
        : "shortlist-members";
    await ctx.db.patch(args.userId, { role: canonicalRole });
    return await ctx.db.get(args.userId);
  },
});

export const updateUserPlanAdmin = mutation({
  args: {
    userId: v.id("users"),
    plan: v.union(v.literal("free"), v.literal("pro")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, { plan: args.plan });
    return await ctx.db.get(args.userId);
  },
});

export const deleteUserAdmin = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    // Delete sessions
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const s of sessions) {
      await ctx.db.delete(s._id);
    }

    // Delete resumes
    const resumes = await ctx.db
      .query("resumes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const r of resumes) {
      await ctx.db.delete(r._id);
    }

    // Delete applications
    const apps = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const a of apps) {
      await ctx.db.delete(a._id);
    }

    // Delete cover letters
    const cls = await ctx.db
      .query("coverLetters")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const c of cls) {
      await ctx.db.delete(c._id);
    }

    // Delete user
    await ctx.db.delete(args.userId);
    return { success: true };
  },
});

export const claimFirstAdmin = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, { role: "shortlist-admin" });
    return await ctx.db.get(args.userId);
  },
});