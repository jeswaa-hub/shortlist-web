import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listByApplication = query({
  args: { applicationId: v.id("applications") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("analyses")
      .withIndex("by_application", (q) =>
        q.eq("applicationId", args.applicationId)
      )
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    applicationId: v.id("applications"),
    atsScore: v.number(),
    matchedSkills: v.array(v.string()),
    missingSkills: v.array(v.string()),
    experienceMatch: v.number(),
    educationMatch: v.number(),
    recommendations: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("analyses", {
      applicationId: args.applicationId,
      atsScore: args.atsScore,
      matchedSkills: args.matchedSkills,
      missingSkills: args.missingSkills,
      experienceMatch: args.experienceMatch,
      educationMatch: args.educationMatch,
      recommendations: args.recommendations,
      createdAt: Date.now(),
    });
  },
});
