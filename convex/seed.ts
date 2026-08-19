"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import bcrypt from "bcryptjs";
import { internal } from "./_generated/api";

const SALT_ROUNDS = 10;

export const seedAdminUser = action({
  args: {
    email: v.optional(v.string()),
    password: v.optional(v.string()),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ success: boolean; email: string; role: string; plan: string }> => {
    const adminEmail = (args.email || process.env.ADMIN_SEED_EMAIL || "admin@shortlist.ai").trim().toLowerCase();
    const adminPassword = args.password || process.env.ADMIN_SEED_PASSWORD || "AdminPassword123!";
    const adminName = args.name || process.env.ADMIN_SEED_NAME || "ShortList Admin";

    console.log(`[Seeder] Seeding admin user: ${adminEmail}...`);

    // Hash password with bcrypt
    const passwordHash = await bcrypt.hash(adminPassword, SALT_ROUNDS);

    // Upsert into users table as admin and pro
    await ctx.runMutation(internal.users.upsertAdminUser, {
      email: adminEmail,
      name: adminName,
      passwordHash,
    });

    console.log(`[Seeder] ✅ Admin user successfully seeded!`);
    console.log(`[Seeder] Email: ${adminEmail}`);
    console.log(`[Seeder] Password: ${adminPassword}`);
    console.log(`[Seeder] Role: shortlist-admin`);
    console.log(`[Seeder] Plan: pro`);

    return {
      success: true,
      email: adminEmail,
      role: "shortlist-admin",
      plan: "pro",
    };
  },
});
