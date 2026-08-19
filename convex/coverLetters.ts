import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const currentUser = await ctx.db.get(args.userId);
    if (!currentUser) return [];

    // Get all user IDs for this email
    const sameEmailUsers = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", currentUser.email))
      .collect();

    const userIds = new Set(sameEmailUsers.map((u) => u._id));

    const allLetters = [];
    for (const uId of userIds) {
      const userLetters = await ctx.db
        .query("coverLetters")
        .withIndex("by_user", (q) => q.eq("userId", uId))
        .collect();
      allLetters.push(...userLetters);
    }

    // Also get letters linked via applications belonging to user
    for (const uId of userIds) {
      const userApps = await ctx.db
        .query("applications")
        .withIndex("by_user", (q) => q.eq("userId", uId))
        .collect();

      for (const app of userApps) {
        const appLetters = await ctx.db
          .query("coverLetters")
          .withIndex("by_application", (q) => q.eq("applicationId", app._id))
          .collect();
        allLetters.push(...appLetters);
      }
    }

    // Deduplicate by ID
    const seen = new Set<string>();
    const unique = [];
    for (const l of allLetters) {
      if (!seen.has(l._id)) {
        seen.add(l._id);
        unique.push(l);
      }
    }

    unique.sort((a, b) => b.updatedAt - a.updatedAt);

    // Enrich with resume info if available
    const enriched = await Promise.all(
      unique.map(async (letter) => {
        let resumeFileName = "General Resume";
        if (letter.resumeId) {
          const resume = await ctx.db.get(letter.resumeId);
          if (resume) resumeFileName = resume.fileName;
        } else if (letter.applicationId) {
          const app = await ctx.db.get(letter.applicationId);
          if (app) {
            const resume = await ctx.db.get(app.resumeId);
            if (resume) resumeFileName = resume.fileName;
          }
        }

        return {
          ...letter,
          resumeFileName,
        };
      })
    );

    return enriched;
  },
});

export const listByApplication = query({
  args: { applicationId: v.id("applications") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("coverLetters")
      .withIndex("by_application", (q) =>
        q.eq("applicationId", args.applicationId)
      )
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    userId: v.optional(v.id("users")),
    applicationId: v.optional(v.id("applications")),
    resumeId: v.optional(v.id("resumes")),
    jobTitle: v.optional(v.string()),
    company: v.optional(v.string()),
    template: v.optional(v.string()),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("coverLetters", {
      userId: args.userId,
      applicationId: args.applicationId,
      resumeId: args.resumeId,
      jobTitle: args.jobTitle,
      company: args.company,
      template: args.template || "professional",
      content: args.content,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("coverLetters"),
    content: v.string(),
    jobTitle: v.optional(v.string()),
    company: v.optional(v.string()),
    template: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("coverLetters") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
