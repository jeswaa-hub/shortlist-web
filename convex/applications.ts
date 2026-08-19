import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const currentUser = await ctx.db.get(args.userId);
    if (!currentUser) return [];

    // Get all user IDs for this email to avoid losing applications across accounts
    const sameEmailUsers = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", currentUser.email))
      .collect();

    const userIds = new Set(sameEmailUsers.map((u) => u._id));

    const apps = [];
    for (const uId of userIds) {
      const userApps = await ctx.db
        .query("applications")
        .withIndex("by_user", (q) => q.eq("userId", uId))
        .collect();
      apps.push(...userApps);
    }

    const seen = new Set<string>();
    const uniqueApps = [];
    for (const a of apps) {
      if (!seen.has(a._id)) {
        seen.add(a._id);
        uniqueApps.push(a);
      }
    }
    uniqueApps.sort((a, b) => b.createdAt - a.createdAt);

    // Fetch resume names and latest analysis for each app
    const enriched = await Promise.all(
      uniqueApps.map(async (app) => {
        const resume = await ctx.db.get(app.resumeId);
        const analyses = await ctx.db
          .query("analyses")
          .withIndex("by_application", (q) => q.eq("applicationId", app._id))
          .order("desc")
          .collect();
        const coverLetters = await ctx.db
          .query("coverLetters")
          .withIndex("by_application", (q) => q.eq("applicationId", app._id))
          .order("desc")
          .collect();
        const latestAnalysis = analyses[0] || null;

        return {
          ...app,
          resumeFileName: resume?.fileName || "Deleted resume",
          atsScore: latestAnalysis?.atsScore ?? null,
          matchedSkills: latestAnalysis?.matchedSkills ?? [],
          missingSkills: latestAnalysis?.missingSkills ?? [],
          hasCoverLetter: coverLetters.length > 0,
          latestCoverLetterId: coverLetters[0]?._id ?? null,
        };
      })
    );

    return enriched;
  },
});

export const create = mutation({
  args: {
    userId: v.id("users"),
    resumeId: v.id("resumes"),
    company: v.string(),
    jobTitle: v.string(),
    jobDescription: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("applications", {
      userId: args.userId,
      resumeId: args.resumeId,
      company: args.company,
      jobTitle: args.jobTitle,
      jobDescription: args.jobDescription,
      notes: args.notes,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const findOrCreateOrUpdate = mutation({
  args: {
    userId: v.id("users"),
    resumeId: v.id("resumes"),
    company: v.string(),
    jobTitle: v.string(),
    jobDescription: v.string(),
    status: v.optional(
      v.union(
        v.literal("draft"),
        v.literal("analyzed"),
        v.literal("applied"),
        v.literal("interview"),
        v.literal("rejected"),
        v.literal("accepted")
      )
    ),
  },
  handler: async (ctx, args) => {
    const cleanCompany = (args.company || "Target Company").trim();
    const cleanJobTitle = (args.jobTitle || "Target Role").trim();
    const now = Date.now();

    const currentUser = await ctx.db.get(args.userId);
    if (!currentUser) throw new Error("User not found");

    const sameEmailUsers = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", currentUser.email))
      .collect();
    const userIds = sameEmailUsers.map((u) => u._id);

    let matchedApp: any = null;
    for (const uId of userIds) {
      const userApps = await ctx.db
        .query("applications")
        .withIndex("by_user", (q) => q.eq("userId", uId))
        .collect();

      const found = userApps.find(
        (app) =>
          app.company.trim().toLowerCase() === cleanCompany.toLowerCase() &&
          app.jobTitle.trim().toLowerCase() === cleanJobTitle.toLowerCase()
      );
      if (found) {
        matchedApp = found;
        break;
      }
    }

    if (matchedApp) {
      const newStatus = args.status
        ? args.status
        : matchedApp.status === "draft"
        ? "analyzed"
        : matchedApp.status;

      await ctx.db.patch(matchedApp._id, {
        resumeId: args.resumeId,
        jobDescription: args.jobDescription || matchedApp.jobDescription,
        status: newStatus,
        updatedAt: now,
      });
      return matchedApp._id;
    } else {
      return await ctx.db.insert("applications", {
        userId: args.userId,
        resumeId: args.resumeId,
        company: cleanCompany,
        jobTitle: cleanJobTitle,
        jobDescription: args.jobDescription,
        status: args.status || "draft",
        createdAt: now,
        updatedAt: now,
      });
    }
  },
});

export const get = query({
  args: { id: v.id("applications") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("applications"),
    status: v.union(
      v.literal("draft"),
      v.literal("analyzed"),
      v.literal("applied"),
      v.literal("interview"),
      v.literal("rejected"),
      v.literal("accepted")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

export const updateNotes = mutation({
  args: {
    id: v.id("applications"),
    notes: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      notes: args.notes,
      updatedAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("applications"),
    company: v.optional(v.string()),
    jobTitle: v.optional(v.string()),
    jobDescription: v.optional(v.string()),
    notes: v.optional(v.string()),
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
  args: { id: v.id("applications") },
  handler: async (ctx, args) => {
    // Delete related analyses and cover letters first
    const analyses = await ctx.db
      .query("analyses")
      .withIndex("by_application", (q) => q.eq("applicationId", args.id))
      .collect();
    for (const a of analyses) await ctx.db.delete(a._id);

    const coverLetters = await ctx.db
      .query("coverLetters")
      .withIndex("by_application", (q) => q.eq("applicationId", args.id))
      .collect();
    for (const cl of coverLetters) await ctx.db.delete(cl._id);

    await ctx.db.delete(args.id);
  },
});

export const getWithDetails = query({
  args: { id: v.id("applications") },
  handler: async (ctx, args) => {
    const app = await ctx.db.get(args.id);
    if (!app) return null;

    const resume = await ctx.db.get(app.resumeId);
    const analyses = await ctx.db
      .query("analyses")
      .withIndex("by_application", (q) => q.eq("applicationId", app._id))
      .order("desc")
      .collect();
    const coverLetters = await ctx.db
      .query("coverLetters")
      .withIndex("by_application", (q) => q.eq("applicationId", app._id))
      .order("desc")
      .collect();

    return {
      ...app,
      resumeFileName: resume?.fileName || "Deleted resume",
      resumeExtractedText: resume?.extractedText || "",
      latestAnalysis: analyses[0] || null,
      latestCoverLetter: coverLetters[0] || null,
    };
  },
});
