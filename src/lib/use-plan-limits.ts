"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useAuth } from "@/lib/auth-context";

// Must match convex/usage.ts limits
const FREE_LIMITS = { analysesPerMonth: 2, coverLettersPerMonth: 1 };
const PRO_LIMITS = { analysesPerMonth: 500, coverLettersPerMonth: 500 };

export function usePlanLimits(userId: string | undefined) {
  const { user: authUser } = useAuth();
  const dbUser = useQuery(
    api.users.getById,
    userId ? { id: userId as any } : "skip"
  );

  const usage = useQuery(
    api.usage.getMonthlyUsage,
    userId ? { userId: userId as any } : "skip"
  );

  const canAnalysis = useQuery(
    api.usage.canPerform,
    userId ? { userId: userId as any, action: "analysis" } : "skip"
  );

  const canCoverLetter = useQuery(
    api.usage.canPerform,
    userId ? { userId: userId as any, action: "coverLetter" } : "skip"
  );

  const isPro = dbUser?.plan === "pro" || authUser?.plan === "pro";
  const limits = isPro ? PRO_LIMITS : FREE_LIMITS;

  return {
    isPro,
    limits,
    usage: usage ?? { analysesCount: 0, coverLettersCount: 0 },
    canAnalysis: canAnalysis ?? { allowed: true, remaining: limits.analysesPerMonth },
    canCoverLetter: canCoverLetter ?? { allowed: true, remaining: limits.coverLettersPerMonth },
    isLoading: (dbUser === undefined && !authUser) || usage === undefined,
  };
}
