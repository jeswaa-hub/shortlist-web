"use client";

import { useAuth } from "@/lib/auth-context";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import Link from "next/link";
import {
  BarChart3,
  TrendingUp,
  CreditCard,
  Users,
  FileText,
  ScanSearch,
  Mail,
  Sparkles,
  ArrowLeft,
  Lock,
  DollarSign,
  PieChart,
  Target,
} from "lucide-react";

export default function AdminAnalyticsPage() {
  const { user, isLoading } = useAuth();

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
          You do not have administrator permissions to view platform analytics.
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

  const totalUsers = analytics?.totalUsers ?? 0;
  const proUsers = analytics?.proUsers ?? 0;
  const freeUsers = analytics?.freeUsers ?? 0;
  const proPercent = totalUsers > 0 ? ((proUsers / totalUsers) * 100).toFixed(1) : "0";
  const freePercent = totalUsers > 0 ? ((freeUsers / totalUsers) * 100).toFixed(1) : "0";

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-border/60 p-6 rounded-3xl shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-navy text-lime flex items-center justify-center shadow-sm">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-2xl font-bold text-navy">
                Platform Analytics & Revenue
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime text-navy uppercase tracking-wider">
                Live Metrics
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Deep-dive monetization metrics, conversion funnels, and feature usage analytics.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-cream hover:bg-cream/80 text-navy text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Control Center</span>
          </Link>
        </div>
      </div>

      {/* High-Level Monetization & Conversion Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Estimated Revenue */}
        <div className="bg-white border border-border/60 p-5 rounded-3xl shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-semibold">Total Revenue (Est.)</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading text-3xl font-bold text-navy">
            ${analytics ? analytics.estimatedRevenue.toFixed(2) : "0.00"}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            From <strong className="text-navy">{proUsers}</strong> Pro $9.99/mo subscriptions
          </p>
        </div>

        {/* Pro Conversion Rate */}
        <div className="bg-white border border-border/60 p-5 rounded-3xl shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-semibold">Pro Conversion Rate</span>
            <div className="w-8 h-8 rounded-xl bg-lime/20 text-navy flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading text-3xl font-bold text-navy">
            {proPercent}%
          </p>
          <p className="text-xs text-emerald-600 font-medium mt-2">
            {proUsers} out of {totalUsers} total members
          </p>
        </div>

        {/* Total ATS Analyses Run */}
        <div className="bg-white border border-border/60 p-5 rounded-3xl shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-semibold">ATS Analyses Run</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ScanSearch className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading text-3xl font-bold text-navy">
            {analytics?.totalAnalyses ?? 0}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Across {analytics?.totalApplications ?? 0} tracked applications
          </p>
        </div>

        {/* Total Cover Letters */}
        <div className="bg-white border border-border/60 p-5 rounded-3xl shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-semibold">Cover Letters Created</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading text-3xl font-bold text-navy">
            {analytics?.totalCoverLetters ?? 0}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Tailored AI cover letters generated
          </p>
        </div>
      </div>

      {/* Two Column Layout: Plan Distribution & Feature Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Membership Tier Funnel */}
        <div className="bg-white border border-border/60 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-5 h-5 text-navy" />
            <h2 className="font-heading text-base font-bold text-navy">
              Membership Plan Distribution
            </h2>
          </div>

          <div className="space-y-4">
            {/* Visual Bar */}
            <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                style={{ width: `${proPercent}%` }}
                className="bg-lime h-full transition-all duration-500"
                title={`Pro Members: ${proPercent}%`}
              />
              <div
                style={{ width: `${freePercent}%` }}
                className="bg-navy h-full transition-all duration-500"
                title={`Free Members: ${freePercent}%`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-cream border border-border/60">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-3 h-3 rounded-full bg-lime border border-navy/20" />
                  <span className="text-xs font-bold text-navy">PRO Plan ({proPercent}%)</span>
                </div>
                <p className="text-2xl font-heading font-bold text-navy mt-2">{proUsers}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Unlimited scans & AI letters</p>
              </div>

              <div className="p-4 rounded-2xl bg-cream border border-border/60">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-3 h-3 rounded-full bg-navy" />
                  <span className="text-xs font-bold text-navy">Free Plan ({freePercent}%)</span>
                </div>
                <p className="text-2xl font-heading font-bold text-navy mt-2">{freeUsers}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">2 scans/mo · 1 letter/mo</p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Usage Overview */}
        <div className="bg-white border border-border/60 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-navy" />
            <h2 className="font-heading text-base font-bold text-navy">
              Feature Engagement Breakdown
            </h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cream/60 border border-border/60">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-navy text-lime flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">Resumes Uploaded</p>
                  <p className="text-[11px] text-muted-foreground">PDF & DOCX extractions</p>
                </div>
              </div>
              <span className="font-heading text-lg font-bold text-navy">{analytics?.totalResumes ?? 0}</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cream/60 border border-border/60">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-navy text-lime flex items-center justify-center">
                  <ScanSearch className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">ATS Scan & Job Matches</p>
                  <p className="text-[11px] text-muted-foreground">AI compatibility score calculations</p>
                </div>
              </div>
              <span className="font-heading text-lg font-bold text-navy">{analytics?.totalAnalyses ?? 0}</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cream/60 border border-border/60">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-navy text-lime flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">Cover Letters Tailored</p>
                  <p className="text-[11px] text-muted-foreground">Dynamic job-specific generations</p>
                </div>
              </div>
              <span className="font-heading text-lg font-bold text-navy">{analytics?.totalCoverLetters ?? 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
