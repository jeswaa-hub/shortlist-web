import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const currentUser = await ctx.db.get(args.userId);
    if (!currentUser) return [];

    // Get all user IDs for this email to avoid losing resumes across accounts/re-creations
    const sameEmailUsers = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", currentUser.email))
      .collect();

    const userIds = new Set(sameEmailUsers.map((u) => u._id));

    const allResumes = [];
    for (const uId of userIds) {
      const userResumes = await ctx.db
        .query("resumes")
        .withIndex("by_user", (q) => q.eq("userId", uId))
        .collect();
      allResumes.push(...userResumes);
    }

    const seen = new Set<string>();
    const uniqueResumes = [];
    for (const r of allResumes) {
      if (!seen.has(r._id)) {
        seen.add(r._id);
        uniqueResumes.push(r);
      }
    }
    uniqueResumes.sort((a, b) => b.createdAt - a.createdAt);
    return uniqueResumes;
  },
});

export const create = mutation({
  args: {
    userId: v.id("users"),
    fileId: v.string(),
    fileName: v.string(),
    fileType: v.string(),
    extractedText: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("resumes", {
      userId: args.userId,
      fileId: args.fileId,
      fileName: args.fileName,
      fileType: args.fileType,
      extractedText: args.extractedText,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const get = query({
  args: { id: v.id("resumes") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const remove = mutation({
  args: { id: v.id("resumes") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const update = mutation({
  args: {
    id: v.id("resumes"),
    extractedText: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      extractedText: args.extractedText,
      updatedAt: Date.now(),
    });
  },
});
