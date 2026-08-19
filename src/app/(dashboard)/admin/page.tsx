"use client";

import { useAuth } from "@/lib/auth-context";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  CreditCard,
  FileText,
  ScanSearch,
  Mail,
  Sparkles,
  Zap,
  Activity,
  ArrowRight,
  Lock,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

export default function AdminControlCenterPage() {
  const { user, isLoading } = useAuth();

  // Queries
  const usersList = useQuery(
    api.users.getAllUsersAdmin,
    user ? { requesterId: user._id as Id<"users"> } : "skip"
  );

  const analytics = useQuery(
    api.users.getSystemAnalyticsAdmin,
    user ? { requesterId: user._id as Id<"users"> } : "skip"
  );

  const isAdmin = user?.role === "shortlist-admin";

  // Unauthorized Guard
  if (!isLoading && (!user || !isAdmin)) {
    return (
      <div className="max-w-2xl mx-auto my-12 bg-white border border-border/80 rounded-3xl p-8 shadow-sm text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-navy mb-2">
          Admin Access Required
        </h1>
        <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
          You are currently signed in as{" "}
          <strong className="text-navy">{user?.email || "Guest"}</strong>. You do
          not have administrator permissions to view this control center.
        </p>

        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-semibold text-sm px-6 py-2.5 rounded-xl transition-colors duration-200 cursor-pointer"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const recentUsers = usersList ? usersList.slice(0, 5) : [];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-border/60 p-6 rounded-3xl shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-navy text-lime flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-2xl font-bold text-navy">
                Admin Control Center
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime text-navy uppercase tracking-wider">
                Live Admin
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Executive overview of users, system performance, AI rotation, and platform revenue.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Convex Real-Time Connected</span>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Total Users */}
        <div className="bg-white border border-border/60 p-4 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Total Users</span>
            <Users className="w-4 h-4 text-navy" />
          </div>
          <p className="font-heading text-2xl font-bold text-navy">
            {analytics?.totalUsers ?? "..."}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {analytics?.freeUsers ?? 0} free · {analytics?.proUsers ?? 0} pro
          </p>
        </div>

        {/* Pro Subscribers */}
        <div className="bg-white border border-border/60 p-4 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Pro Users</span>
            <Sparkles className="w-4 h-4 text-lime fill-lime" />
          </div>
          <p className="font-heading text-2xl font-bold text-navy">
            {analytics?.proUsers ?? "..."}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            {analytics?.conversionRate ?? "0"}% conversion
          </p>
        </div>

        {/* Estimated Revenue */}
        <div className="bg-white border border-border/60 p-4 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Est. Revenue</span>
            <CreditCard className="w-4 h-4 text-navy" />
          </div>
          <p className="font-heading text-2xl font-bold text-navy">
            ${analytics ? analytics.estimatedRevenue.toFixed(2) : "..."}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            @ $9.99/mo
          </p>
        </div>

        {/* Resumes Stored */}
        <div className="bg-white border border-border/60 p-4 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Resumes</span>
            <FileText className="w-4 h-4 text-navy" />
          </div>
          <p className="font-heading text-2xl font-bold text-navy">
            {analytics?.totalResumes ?? "..."}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            Extracted & parsed
          </p>
        </div>

        {/* Applications Tracked */}
        <div className="bg-white border border-border/60 p-4 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Applications</span>
            <ScanSearch className="w-4 h-4 text-navy" />
          </div>
          <p className="font-heading text-2xl font-bold text-navy">
            {analytics?.totalApplications ?? "..."}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {analytics?.totalAnalyses ?? 0} scans
          </p>
        </div>

        {/* Cover Letters */}
        <div className="bg-white border border-border/60 p-4 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Cover Letters</span>
            <Mail className="w-4 h-4 text-navy" />
          </div>
          <p className="font-heading text-2xl font-bold text-navy">
            {analytics?.totalCoverLetters ?? "..."}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            AI generated
          </p>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* User Management Quick Card */}
        <Link
          href="/admin/users"
          className="group bg-white border border-border/60 hover:border-navy/40 p-5 rounded-3xl shadow-xs transition-all duration-200 cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-navy/5 text-navy flex items-center justify-center mb-3 group-hover:bg-navy group-hover:text-lime transition-colors">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base font-bold text-navy mb-1 flex items-center justify-between">
              <span>User Management</span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-navy transition-all" />
            </h3>
            <p className="text-xs text-muted-foreground">
              Manage {analytics?.totalUsers ?? 0} registered accounts, assign roles, and toggle membership plans.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px] font-semibold text-navy">
            <span>{analytics?.adminUsers ?? 0} Admins · {analytics?.freeUsers ?? 0} Members</span>
            <span className="text-navy group-hover:underline">Open Directory →</span>
          </div>
        </Link>

        {/* AI Key Pools Quick Card */}
        <Link
          href="/admin/ai-pools"
          className="group bg-white border border-border/60 hover:border-navy/40 p-5 rounded-3xl shadow-xs transition-all duration-200 cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-lime/20 text-navy flex items-center justify-center mb-3 group-hover:bg-navy group-hover:text-lime transition-colors">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base font-bold text-navy mb-1 flex items-center justify-between">
              <span>AI Key Pools</span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-navy transition-all" />
            </h3>
            <p className="text-xs text-muted-foreground">
              Monitor multi-key failover rotation across OpenRouter, Google Gemini, and Groq.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px] font-semibold text-emerald-600">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              All 3 Pools Operational
            </span>
            <span className="text-navy group-hover:underline">View Status →</span>
          </div>
        </Link>

        {/* Platform Analytics Quick Card */}
        <Link
          href="/admin/analytics"
          className="group bg-white border border-border/60 hover:border-navy/40 p-5 rounded-3xl shadow-xs transition-all duration-200 cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-navy group-hover:text-lime transition-colors">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base font-bold text-navy mb-1 flex items-center justify-between">
              <span>Platform Analytics</span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-navy transition-all" />
            </h3>
            <p className="text-xs text-muted-foreground">
              Deep-dive metrics for ATS scans, cover letter generation volume, and conversion rates.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px] font-semibold text-navy">
            <span>{analytics?.conversionRate ?? 0}% Pro Rate</span>
            <span className="text-navy group-hover:underline">View Analytics →</span>
          </div>
        </Link>
      </div>

      {/* Two Column Layout: Recent Users & AI Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Users Widget */}
        <div className="lg:col-span-2 bg-white border border-border/60 rounded-3xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-heading text-base font-bold text-navy">
                Recent ShortList Users
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest signups and active members across the platform.
              </p>
            </div>
            <Link
              href="/admin/users"
              className="text-xs font-semibold text-navy hover:underline flex items-center gap-1 cursor-pointer"
            >
              View All ({usersList?.length ?? 0})
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-border/60">
            {recentUsers.map((u) => {
              const isUserAdmin = u.role === "shortlist-admin" || u.role === "admin";
              return (
                <div
                  key={u._id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-cream/30 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-navy text-lime flex items-center justify-center font-bold text-xs shrink-0">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-navy truncate">
                        {u.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isUserAdmin ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy text-lime">
                        Admin
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                        Member
                      </span>
                    )}

                    {u.plan === "pro" ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime text-navy">
                        PRO
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                        Free
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Key Pools Summary Widget */}
        <div className="bg-navy text-white rounded-3xl p-5 shadow-sm border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-lime" />
                <h3 className="font-heading text-sm font-bold text-white">
                  AI Rotation Pipeline
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Healthy
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-4">
              Real-time multi-provider rotation ensures zero downtime during rate limits.
            </p>

            <div className="space-y-2.5">
              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-white">1. OpenRouter</p>
                  <p className="text-[10px] text-slate-400">nemotron-3 / gemma-4</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400">PRIMARY</span>
              </div>

              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-white">2. Google Gemini</p>
                  <p className="text-[10px] text-slate-400">gemini-2.5-flash</p>
                </div>
                <span className="text-[10px] font-bold text-lime">FALLBACK 1</span>
              </div>

              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-white">3. Groq Cloud</p>
                  <p className="text-[10px] text-slate-400">llama-3.3-70b</p>
                </div>
                <span className="text-[10px] font-bold text-blue-400">FALLBACK 2</span>
              </div>
            </div>
          </div>

          <Link
            href="/admin/ai-pools"
            className="mt-5 w-full bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs py-2.5 rounded-xl transition-colors text-center flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Manage AI Pools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
