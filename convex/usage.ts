import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Plan limits
export const FREE_LIMITS = {
  analysesPerMonth: 2,
  coverLettersPerMonth: 1,
} as const;

export const PRO_LIMITS = {
  analysesPerMonth: 500,
  coverLettersPerMonth: 500,
} as const;

// Get current month string (e.g., "2026-08")
function getCurrentMonthString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

// Get or create usage record for current month
export const getOrCreate = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const month = getCurrentMonthString();
    const existing = await ctx.db
      .query("usage")
      .withIndex("by_user_month", (q) =>
        q.eq("userId", args.userId).eq("month", month)
      )
      .first();

    if (existing) return existing;

    const now = Date.now();
    const usageId = await ctx.db.insert("usage", {
      userId: args.userId,
      month,
      analysesCount: 0,
      coverLettersCount: 0,
      createdAt: now,
      updatedAt: now,
    });
    return await ctx.db.get(usageId);
  },
});

// Get current month usage for a user
export const getMonthlyUsage = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const currentUser = await ctx.db.get(args.userId);
    if (!currentUser) return { analysesCount: 0, coverLettersCount: 0 };

    const sameEmailUsers = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", currentUser.email))
      .collect();

    const month = getCurrentMonthString();
    let totalAnalyses = 0;
    let totalCoverLetters = 0;

    for (const u of sameEmailUsers) {
      const usage = await ctx.db
        .query("usage")
        .withIndex("by_user_month", (q) =>
          q.eq("userId", u._id).eq("month", month)
        )
        .first();
      if (usage) {
        totalAnalyses += usage.analysesCount;
        totalCoverLetters += usage.coverLettersCount;
      }
    }

    return {
      analysesCount: totalAnalyses,
      coverLettersCount: totalCoverLetters,
    };
  },
});

// Check if user can perform an action (within plan limits)
export const canPerform = query({
  args: {
    userId: v.id("users"),
    action: v.union(v.literal("analysis"), v.literal("coverLetter")),
  },
  handler: async (ctx, args) => {
    // Check user's plan
    const user = await ctx.db.get(args.userId);
    if (!user) return { allowed: false, reason: "User not found" };

    const limits = user.plan === "pro" ? PRO_LIMITS : FREE_LIMITS;
    const planName = user.plan === "pro" ? "Pro" : "Free";

    // Check monthly limits
    const month = getCurrentMonthString();
    const usage = await ctx.db
      .query("usage")
      .withIndex("by_user_month", (q) =>
        q.eq("userId", args.userId).eq("month", month)
      )
      .first();

    if (args.action === "analysis") {
      const count = usage?.analysesCount ?? 0;
      const remaining = limits.analysesPerMonth - count;
      if (remaining <= 0) {
        return {
          allowed: false,
          reason: `You've used all ${limits.analysesPerMonth} ${planName} analyses this month. ${user.plan === "free" ? "Upgrade to Pro for 500/month." : "Upgrade your plan for more."}`,
          remaining: 0,
        };
      }
      return { allowed: true, remaining };
    }

    if (args.action === "coverLetter") {
      const count = usage?.coverLettersCount ?? 0;
      const remaining = limits.coverLettersPerMonth - count;
      if (remaining <= 0) {
        return {
          allowed: false,
          reason: `You've used your ${FREE_LIMITS.coverLettersPerMonth} free cover letter this month. Upgrade to Pro for unlimited.`,
          remaining: 0,
        };
      }
      return { allowed: true, remaining };
    }

    return { allowed: false, reason: "Unknown action" };
  },
});

// Increment usage count
export const increment = mutation({
  args: {
    userId: v.id("users"),
    action: v.union(v.literal("analysis"), v.literal("coverLetter")),
  },
  handler: async (ctx, args) => {
    const month = getCurrentMonthString();
    const existing = await ctx.db
      .query("usage")
      .withIndex("by_user_month", (q) =>
        q.eq("userId", args.userId).eq("month", month)
      )
      .first();

    if (existing) {
      const updates: Record<string, number> = {};
      if (args.action === "analysis") {
        updates.analysesCount = existing.analysesCount + 1;
      } else {
        updates.coverLettersCount = existing.coverLettersCount + 1;
      }
      await ctx.db.patch(existing._id, { ...updates, updatedAt: Date.now() });
      return await ctx.db.get(existing._id);
    } else {
      const now = Date.now();
      const usageId = await ctx.db.insert("usage", {
        userId: args.userId,
        month,
        analysesCount: args.action === "analysis" ? 1 : 0,
        coverLettersCount: args.action === "coverLetter" ? 1 : 0,
        createdAt: now,
        updatedAt: now,
      });
      return await ctx.db.get(usageId);
    }
  },
});
