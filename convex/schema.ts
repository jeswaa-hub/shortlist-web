import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    name: v.string(),
    passwordHash: v.string(),
    plan: v.union(v.literal("free"), v.literal("pro")),
    role: v.optional(
      v.union(
        v.literal("shortlist-members"),
        v.literal("shortlist-admin"),
        v.literal("user"),
        v.literal("admin")
      )
    ),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  sessions: defineTable({
    userId: v.id("users"),
    tokenHash: v.string(),
    expiresAt: v.number(),
  }).index("by_token", ["tokenHash"])
    .index("by_user", ["userId"]),

  passwordResetTokens: defineTable({
    userId: v.id("users"),
    tokenHash: v.string(),
    expiresAt: v.number(),
    used: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  resumes: defineTable({
    userId: v.id("users"),
    fileId: v.string(),
    fileName: v.string(),
    fileType: v.string(),
    extractedText: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  applications: defineTable({
    userId: v.id("users"),
    resumeId: v.id("resumes"),
    company: v.string(),
    jobTitle: v.string(),
    jobDescription: v.string(),
    notes: v.optional(v.string()),
    status: v.union(
      v.literal("draft"),
      v.literal("analyzed"),
      v.literal("applied"),
      v.literal("interview"),
      v.literal("rejected"),
      v.literal("accepted")
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_resume", ["resumeId"]),

  analyses: defineTable({
    applicationId: v.id("applications"),
    atsScore: v.number(),
    matchedSkills: v.array(v.string()),
    missingSkills: v.array(v.string()),
    experienceMatch: v.number(),
    educationMatch: v.number(),
    recommendations: v.array(v.string()),
    createdAt: v.number(),
  }).index("by_application", ["applicationId"]),

  coverLetters: defineTable({
    applicationId: v.optional(v.id("applications")),
    userId: v.optional(v.id("users")),
    resumeId: v.optional(v.id("resumes")),
    jobTitle: v.optional(v.string()),
    company: v.optional(v.string()),
    template: v.optional(v.string()),
    content: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_application", ["applicationId"])
    .index("by_user", ["userId"]),

  // Monthly usage tracking for free tier limits
  usage: defineTable({
    userId: v.id("users"),
    month: v.string(), // "2026-08" format
    analysesCount: v.number(),
    coverLettersCount: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user_month", ["userId", "month"]),

  // Plan upgrades / purchases
  purchases: defineTable({
    userId: v.id("users"),
    plan: v.union(v.literal("free"), v.literal("pro")),
    amount: v.number(),
    status: v.union(v.literal("pending"), v.literal("completed"), v.literal("failed")),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
