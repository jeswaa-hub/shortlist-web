"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { usePlanLimits } from "@/lib/use-plan-limits";
import { CheckoutModal } from "@/components/checkout-modal";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Briefcase,
  FileText,
  Sparkles,
  ScanSearch,
  Mail,
  ArrowRight,
  Zap,
  Calendar,
  Clock,
  TrendingUp,
  Target,
  Send,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Building2,
  X,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

interface FollowUpModalData {
  company: string;
  jobTitle: string;
  daysAgo: number;
}

function DashboardPageContent() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMemberView = searchParams.get("view") === "member";
  const isAdmin = user?.role === "shortlist-admin";

  const { isPro, usage } = usePlanLimits(user?._id);
  const [showCheckout, setShowCheckout] = useState(false);
  const [followUpModal, setFollowUpModal] = useState<FollowUpModalData | null>(null);
  const [copiedFollowUp, setCopiedFollowUp] = useState(false);

  // Auto-redirect admin to /admin unless explicitly in member preview mode
  useEffect(() => {
    if (!isLoading && isAdmin && !isMemberView) {
      router.replace("/admin");
    }
  }, [isLoading, isAdmin, isMemberView, router]);

  const applications = useQuery(
    api.applications.listByUser,
    user ? { userId: user._id as any } : "skip"
  );

  const resumes = useQuery(
    api.resumes.listByUser,
    user ? { userId: user._id as any } : "skip"
  );

  const isDataLoading =
    isLoading || (user && (applications === undefined || resumes === undefined));

  // Velocity & Insights Calculations
  const insights = useMemo(() => {
    if (!applications || applications.length === 0) {
      return {
        totalApplied: 0,
        interviewCount: 0,
        interviewRate: 0,
        avgAtsScore: 0,
        needsFollowUp: [],
        upcomingInterviews: [],
      };
    }

    const appliedOrBeyond = applications.filter(
      (a) => a.status === "applied" || a.status === "interview" || a.status === "accepted" || a.status === "rejected"
    );
    const interviewCount = applications.filter(
      (a) => a.status === "interview" || a.status === "accepted"
    ).length;

    const interviewRate =
      appliedOrBeyond.length > 0
        ? Math.round((interviewCount / appliedOrBeyond.length) * 100)
        : 0;

    const scores = applications
      .map((a) => a.atsScore)
      .filter((s): s is number => typeof s === "number");

    const avgAtsScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;

    const now = Date.now();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;

    // Follow-up reminders (Applied > 3 days ago)
    const needsFollowUp = applications
      .filter((a) => a.status === "applied" && now - a.createdAt >= threeDaysMs)
      .map((a) => ({
        ...a,
        daysAgo: Math.floor((now - a.createdAt) / (24 * 60 * 60 * 1000)),
      }));

    // Scheduled interviews
    const upcomingInterviews = applications.filter((a) => a.status === "interview");

    return {
      totalApplied: applications.length,
      interviewCount,
      interviewRate,
      avgAtsScore,
      needsFollowUp,
      upcomingInterviews,
    };
  }, [applications]);

  // Dynamic Follow-up email content generator
  const generatedFollowUpEmail = useMemo(() => {
    if (!followUpModal) return "";
    const candidateName = user?.name || "Applicant";
    return `Subject: Following up on Application for ${followUpModal.jobTitle} - ${candidateName}

Dear Hiring Team at ${followUpModal.company},

I hope this message finds you well.

I am writing to politely follow up on my recent application for the ${followUpModal.jobTitle} position submitted ${followUpModal.daysAgo} days ago. 

I remain very interested in the role and in contributing to ${followUpModal.company}'s upcoming milestones. Please let me know if you need any additional information or work samples regarding my background.

Thank you for your time and consideration. I look forward to hearing from you.

Best regards,
${candidateName}`;
  }, [followUpModal, user]);

  if (isDataLoading || (isAdmin && !isMemberView)) {
    return (
      <div className="px-4 py-4 animate-in fade-in duration-200">
        <Skeleton className="h-[100px] rounded-2xl mb-4 bg-white/60" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <Skeleton className="h-[140px] rounded-2xl bg-white/60" />
          <Skeleton className="h-[140px] rounded-2xl bg-white/60" />
          <Skeleton className="h-[140px] rounded-2xl bg-white/60" />
          <Skeleton className="h-[140px] rounded-2xl bg-white/60" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <Skeleton className="h-[220px] rounded-2xl bg-white/60" />
          <Skeleton className="h-[220px] rounded-2xl bg-white/60" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">
          Please sign in to view your dashboard
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-semibold h-10 px-5 rounded-lg transition-colors duration-200 cursor-pointer"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const appCount = applications?.length ?? 0;
  const resumeCount = resumes?.length ?? 0;
  const aiRemaining = isPro ? 500 - usage.analysesCount : 2 - usage.analysesCount;

  const stats = [
    {
      label: "Applications",
      value: appCount,
      icon: Briefcase,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-50",
      trend: `${appCount} active application${appCount === 1 ? "" : "s"}`,
    },
    {
      label: "Saved Resumes",
      value: resumeCount,
      icon: FileText,
      iconColor: "text-violet-500",
      iconBg: "bg-violet-50",
      trend: `${resumeCount} uploaded resume${resumeCount === 1 ? "" : "s"}`,
    },
    {
      label: "Resume Scans Left",
      value: aiRemaining,
      icon: Sparkles,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
      trend: isPro ? `of 500 this month` : `of 2 this month`,
    },
    {
      label: "Cover Letters Left",
      value: isPro ? 500 - usage.coverLettersCount : 1 - usage.coverLettersCount,
      icon: Mail,
      iconColor: "text-emerald-500",
      iconBg: "bg-emerald-50",
      trend: isPro ? `of 500 this month` : `of 1 this month`,
    },
  ];

  const quickActions = [
    {
      href: "/dashboard/ats-scanner",
      title: "Resume Scanner",
      description: "Check how well your resume matches a job post",
      icon: ScanSearch,
      iconColor: "text-white",
      iconBg: "bg-navy",
    },
    {
      href: "/dashboard/cover-letters",
      title: "Cover Letter Generator",
      description: "Create a customized cover letter for your application",
      icon: Mail,
      iconColor: "text-navy",
      iconBg: "bg-lime",
    },
  ];

  const recentApps = applications?.slice(0, 4) ?? [];

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Admin Preview Mode Alert Banner */}
      {isAdmin && isMemberView && (
        <div className="bg-navy text-white px-4 py-2.5 rounded-xl flex items-center justify-between text-xs border border-navy/30 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-lime shrink-0" />
            <span>
              <strong className="text-lime">Admin Mode:</strong> You are previewing the Job Seeker Member Portal.
            </span>
          </div>
          <Link
            href="/admin"
            className="font-bold text-lime hover:underline flex items-center gap-1 shrink-0 ml-2"
          >
            Back to Admin Control Center →
          </Link>
        </div>
      )}
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy via-navy to-[#1a2d4a] rounded-2xl p-6 text-white relative overflow-hidden shadow-xs">
        <div className="absolute top-0 right-0 w-40 h-40 bg-lime/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-28 h-28 bg-lime/5 rounded-full translate-y-1/2 blur-2xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="font-heading text-2xl font-bold">
                {getGreeting()}, {user.name?.split(" ")[0] ?? "there"}!
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  isPro ? "bg-lime text-navy" : "bg-white/10 text-white/80"
                }`}
              >
                {isPro ? <Zap className="h-3 w-3 fill-navy" /> : null}
                {isPro ? "Pro Member" : "Free Plan"}
              </span>
            </div>
            <p className="text-white/70 text-sm">
              Here is an overview of your job applications, match scores, and upcoming interviews.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/dashboard/ats-scanner"
              className="inline-flex items-center gap-1.5 bg-lime text-navy hover:bg-lime/90 font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm cursor-pointer"
            >
              <ScanSearch className="w-3.5 h-3.5" />
              Scan New Job
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-border/50 p-5 hover:shadow-md transition-all duration-200 cursor-default"
          >
            <div
              className={`w-10 h-10 rounded-xl ${stat.iconBg} flex items-center justify-center mb-3`}
            >
              <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
            </div>
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">
              {stat.label}
            </p>
            <p className="text-3xl font-heading font-bold text-navy leading-none">
              {stat.value}
            </p>
            <p className="text-[11px] text-muted-foreground mt-2">
              {stat.trend}
            </p>
          </div>
        ))}
      </div>

      {/* SMART CO-PILOT ROW: Insights + Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Widget: Application Progress & Match Scores */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-border/50 p-5 shadow-xs flex flex-col justify-between h-full space-y-4">
          <div className="flex items-center justify-between border-b border-border/40 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-lime" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-navy">
                  Application Progress & Scores
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Overview of your resume match and interview response rate
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {insights.interviewRate}% Interview Rate
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-cream/50 rounded-xl p-3.5 border border-border/40">
              <span className="text-[11px] font-medium text-muted-foreground block mb-1">
                Average Resume Match
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-heading font-bold text-navy">
                  {insights.avgAtsScore}%
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold">
                  {insights.avgAtsScore >= 75 ? "Great Match" : "Can be improved"}
                </span>
              </div>
              <div className="h-1.5 bg-border/40 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-navy rounded-full"
                  style={{ width: `${insights.avgAtsScore}%` }}
                />
              </div>
            </div>

            <div className="bg-cream/50 rounded-xl p-3.5 border border-border/40">
              <span className="text-[11px] font-medium text-muted-foreground block mb-1">
                Interviews & Offers
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-heading font-bold text-emerald-600">
                  {insights.interviewCount}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  of {insights.totalApplied} applied
                </span>
              </div>
              <div className="h-1.5 bg-border/40 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-lime rounded-full"
                  style={{ width: `${Math.min(insights.interviewRate, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Actionable Strategy Box */}
          <div className="p-3 bg-navy/5 rounded-xl border border-navy/10 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-navy shrink-0 mt-0.5" />
            <p className="text-xs text-navy/85 leading-relaxed">
              {insights.avgAtsScore >= 80
                ? "Your resumes have strong alignment with job posts (>80%). Keep creating tailored cover letters to get faster responses."
                : insights.totalApplied > 0
                ? "Tip: Adding 2-3 missing skills or keywords from the job description can improve your score and get you more interviews."
                : "Get started by scanning your resume against a job post to see how well you match."}
            </p>
          </div>
        </div>

        {/* Right Widget: Upcoming Interviews & Follow-Up Reminders */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-border/50 p-5 shadow-xs flex flex-col justify-between h-full space-y-4">
          <div className="flex items-center justify-between border-b border-border/40 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center">
                <Calendar className="w-4 h-4 text-lime" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-navy">
                  Interviews & Reminders
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Keep track of upcoming interviews and when to follow up
                </p>
              </div>
            </div>
            {insights.needsFollowUp.length > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {insights.needsFollowUp.length} Follow-up due
              </span>
            )}
          </div>

          <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1">
            {/* 1. Scheduled Interviews */}
            {insights.upcomingInterviews.map((app) => (
              <div
                key={app._id}
                className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/70 border border-emerald-200"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-950 truncate">
                      {app.company} · {app.jobTitle}
                    </p>
                    <p className="text-[10px] text-emerald-800 font-medium">
                      Status: Interview Scheduled
                    </p>
                  </div>
                </div>
                <Link
                  href={`/dashboard/ats-scanner?applicationId=${app._id}`}
                  className="px-2.5 py-1 rounded-lg bg-white text-emerald-900 border border-emerald-300 text-[11px] font-bold hover:bg-emerald-100 transition-colors shrink-0"
                >
                  Review Prep →
                </Link>
              </div>
            ))}

            {/* 2. Needs Follow-up */}
            {insights.needsFollowUp.map((app) => (
              <div
                key={app._id}
                className="flex items-center justify-between p-3 rounded-xl bg-amber-50/60 border border-amber-200"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-amber-950 truncate">
                      {app.company} · {app.jobTitle}
                    </p>
                    <p className="text-[10px] text-amber-800">
                      Applied {app.daysAgo} days ago · Follow-up recommended
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFollowUpModal({
                      company: app.company,
                      jobTitle: app.jobTitle,
                      daysAgo: app.daysAgo,
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-white text-amber-900 border border-amber-300 text-[11px] font-bold hover:bg-amber-100 transition-colors shrink-0 cursor-pointer"
                >
                  Draft Follow-up ✉️
                </button>
              </div>
            ))}

            {insights.upcomingInterviews.length === 0 &&
              insights.needsFollowUp.length === 0 && (
                <div className="text-center py-6 border border-dashed border-border/60 rounded-xl bg-cream/30">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1.5 opacity-80" />
                  <p className="text-xs font-semibold text-navy">All Caught Up!</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    No upcoming interviews or pending follow-ups right now.
                  </p>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Quick Actions, Usage & Recent Applications */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Quick Actions */}
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group bg-white rounded-2xl border border-border/50 p-5 flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer col-span-2"
          >
            <div
              className={`w-12 h-12 rounded-xl ${action.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
            >
              <action.icon className={`h-5 w-5 ${action.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-navy mb-0.5">
                {action.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {action.description}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-navy group-hover:translate-x-1 transition-all shrink-0" />
          </Link>
        ))}

        {/* Plan Usage */}
        <div className="bg-white rounded-2xl border border-border/50 p-5 col-span-2 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-navy">Plan Usage</h3>
            {!isPro && (
              <button
                onClick={() => setShowCheckout(true)}
                className="text-[11px] text-lime font-bold hover:underline cursor-pointer bg-navy px-2.5 py-1 rounded-md"
              >
                Upgrade to Pro →
              </button>
            )}
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Resume Scans</span>
                <span className="text-xs font-semibold text-navy">
                  {usage.analysesCount} / {isPro ? 500 : 2}
                </span>
              </div>
              <div className="h-2 bg-border/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-navy rounded-full transition-all duration-500"
                  style={{
                    width: `${(usage.analysesCount / (isPro ? 500 : 2)) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Cover Letters</span>
                <span className="text-xs font-semibold text-navy">
                  {usage.coverLettersCount} / {isPro ? 500 : 1}
                </span>
              </div>
              <div className="h-2 bg-border/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-lime rounded-full transition-all duration-500"
                  style={{
                    width: `${(usage.coverLettersCount / (isPro ? 500 : 1)) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-2xl border border-border/50 p-5 col-span-2 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-navy">Recent Applications</h3>
            <Link
              href="/dashboard/applications"
              className="text-[11px] text-muted-foreground hover:text-navy transition-colors cursor-pointer font-medium"
            >
              View all →
            </Link>
          </div>
          {recentApps.length === 0 ? (
            <div className="flex flex-col items-center text-center py-4">
              <Briefcase className="h-8 w-8 text-muted-foreground/30 mb-2" />
              <p className="text-xs text-muted-foreground">No applications yet</p>
              <Link
                href="/dashboard/applications"
                className="text-xs text-lime font-semibold mt-1 hover:underline"
              >
                Create your first →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentApps.map((app) => (
                <div
                  key={app._id}
                  className="flex items-center gap-3 py-2 border-b border-border/40 last:border-0"
                >
                  <div className="w-2 h-2 rounded-full bg-navy shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-navy truncate">
                      {app.jobTitle}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {app.company}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      app.status === "accepted"
                        ? "bg-emerald-50 text-emerald-600"
                        : app.status === "interview"
                        ? "bg-green-50 text-green-600"
                        : app.status === "applied"
                        ? "bg-amber-50 text-amber-600"
                        : app.status === "rejected"
                        ? "bg-red-50 text-red-600"
                        : "bg-gray-50 text-gray-600"
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Follow-Up Email Generator Modal */}
      {followUpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-border/60 shadow-2xl p-6 relative">
            <button
              onClick={() => {
                setFollowUpModal(null);
                setCopiedFollowUp(false);
              }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-navy transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-lime flex items-center justify-center">
                <Send className="w-4 h-4 text-navy" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-navy">
                  Polite Follow-up Email Template
                </h3>
                <p className="text-xs text-muted-foreground">
                  Ready to send to {followUpModal.company} for {followUpModal.jobTitle}
                </p>
              </div>
            </div>

            <div className="bg-cream/40 rounded-xl p-4 border border-border/50 font-sans text-xs text-navy leading-relaxed whitespace-pre-wrap max-h-[280px] overflow-y-auto mb-4">
              {generatedFollowUpEmail}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-border/40">
              <span className="text-[11px] text-muted-foreground">
                Applied {followUpModal.daysAgo} days ago
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(generatedFollowUpEmail);
                    setCopiedFollowUp(true);
                    setTimeout(() => setCopiedFollowUp(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lime text-navy font-bold text-xs hover:bg-lime/90 transition-all cursor-pointer shadow-xs"
                >
                  {copiedFollowUp ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-navy" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-navy" />
                      Copy Email Template
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CheckoutModal open={showCheckout} onClose={() => setShowCheckout(false)} />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-4 animate-in fade-in duration-200">
          <Skeleton className="h-[100px] rounded-2xl mb-4 bg-white/60" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <Skeleton className="h-[140px] rounded-2xl bg-white/60" />
            <Skeleton className="h-[140px] rounded-2xl bg-white/60" />
            <Skeleton className="h-[140px] rounded-2xl bg-white/60" />
            <Skeleton className="h-[140px] rounded-2xl bg-white/60" />
          </div>
        </div>
      }
    >
      <DashboardPageContent />
    </Suspense>
  );
}
