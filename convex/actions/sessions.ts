"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 8;

function hashToken(token: string): string {
  return bcrypt.hashSync(token, SALT_ROUNDS);
}

export const createSession = internalAction({
  args: {
    userId: v.string(),
    token: v.string(),
    expiresAt: v.number(),
  },
  handler: async (ctx, { userId, token, expiresAt }): Promise<string> => {
    const tokenHash = hashToken(token);
    return await ctx.runMutation(internal.sessions.insertSession, {
      userId: userId as any,
      tokenHash,
      expiresAt,
    });
  },
});

export const deleteSessionByToken = internalAction({
  args: { token: v.string() },
  handler: async (ctx, { token }): Promise<boolean> => {
    const candidates = await ctx.runQuery(
      internal.sessions.getAllSessionsForDelete
    );
    for (const session of candidates) {
      try {
        if (bcrypt.compareSync(token, session.tokenHash)) {
          await ctx.runMutation(internal.sessions.removeSession, {
            id: session._id,
          });
          return true;
        }
      } catch {
        continue;
      }
    }
    return false;
  },
});