"use client";

import { useState, useEffect, Suspense } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { usePlanLimits } from "@/lib/use-plan-limits";
import { ResumeUpload } from "@/components/resume/ResumeUpload";
import { ResumeKeywordHighlighter } from "@/components/resume/ResumeKeywordHighlighter";
import { HistoricalScanComparison } from "@/components/ats/HistoricalScanComparison";
import { UpgradePrompt } from "@/components/upgrade-prompt";
import { UpgradeModal } from "@/components/upgrade-modal";
import { EmptyState } from "@/components/ui/empty-state";
import {
  ScanSearch,
  FileText,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  FileEdit,
  RotateCcw,
  Loader2,
  Sparkles,
  Target,
  TrendingUp,
  ChevronRight,
  Zap,
  BookOpen,
  Copy,
  Check,
  Layers,
} from "lucide-react";

interface AnalysisResult {
  atsScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  experienceMatch: number;
  educationMatch: number;
  recommendations: string[];
}

function ATSScannerContent() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedResumeId = searchParams.get("resumeId");
  const preselectedApplicationId = searchParams.get("applicationId");

  const { isPro, limits, canAnalysis, isLoading: planLoading } = usePlanLimits(user?._id);

  const resumes = useQuery(
    api.resumes.listByUser,
    user ? { userId: user._id as any } : "skip"
  );

  const application = useQuery(
    api.applications.get,
    preselectedApplicationId ? { id: preselectedApplicationId as any } : "skip"
  );

  // Fallback: if query is still loading after 5 seconds, show empty state
  const [showFallback, setShowFallback] = useState(false);
  useEffect(() => {
    if (resumes === undefined && user) {
      const timer = setTimeout(() => setShowFallback(true), 5000);
      return () => clearTimeout(timer);
    } else {
      setShowFallback(false);
    }
  }, [resumes, user]);

  const saveAnalysis = useMutation(api.analyses.create);
  const updateAppStatus = useMutation(api.applications.updateStatus);
  const findOrCreateApp = useMutation(api.applications.findOrCreateOrUpdate);
  const incrementUsage = useMutation(api.usage.increment);

  const [selectedResumeId, setSelectedResumeId] = useState(preselectedResumeId || "");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [savedAnalysisId, setSavedAnalysisId] = useState<string | null>(null);
  const [animateScore, setAnimateScore] = useState(0);
  const [step, setStep] = useState<"input" | "results">("input");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [activeSkillFilter, setActiveSkillFilter] = useState<string | null>(null);
  const [copiedSkill, setCopiedSkill] = useState<string | null>(null);

  useEffect(() => {
    if (application) {
      if (!jobTitle) setJobTitle(application.jobTitle);
      if (!company) setCompany(application.company);
      if (!jobDescription) setJobDescription(application.jobDescription);
      if (!selectedResumeId) setSelectedResumeId(application.resumeId);
    }
  }, [application]);

  // Animate score on result
  useEffect(() => {
    if (analysisResult) {
      setAnimateScore(0);
      const target = analysisResult.atsScore;
      const duration = 1200;
      const startTime = Date.now();
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        setAnimateScore(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
  }, [analysisResult]);

  const selectedResume = resumes?.find((r) => r._id === selectedResumeId);

  if (isLoading) {
    return (
      <div className="px-4 py-4">
        <div className="mb-4">
          <Skeleton className="h-6 w-28 mb-1" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-3">
            <Skeleton className="h-[300px] rounded-xl" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
          <Skeleton className="h-[380px] rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">Please sign in</p>
        <Link href="/">
          <button className="bg-lime text-navy hover:bg-lime/90 font-semibold h-10 px-6 rounded-lg transition-colors cursor-pointer">
            Sign In
          </button>
        </Link>
      </div>
    );
  }

  const handleAnalyze = async () => {
    if (!jobDescription || !selectedResumeId || !user) return;

    // Check plan limits
    if (!canAnalysis.allowed) {
      setShowUpgradeModal(true);
      return;
    }

    setIsAnalyzing(true);
    setError("");
    setAnalysisResult(null);
    setSavedAnalysisId(null);

    try {
      const res = await fetch("/api/ats-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: selectedResume!.extractedText,
          jobDescription,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Analysis failed. Please try again.");
        return;
      }

      setAnalysisResult(data);
      setStep("results");

      // Increment usage after successful analysis
      try {
        await incrementUsage({ userId: user._id as any, action: "analysis" });
      } catch (err) {
        console.error("Failed to increment usage:", err);
      }

      // Automatically link or create the application in Applications tracker
      try {
        const appId = preselectedApplicationId
          ? (preselectedApplicationId as any)
          : await findOrCreateApp({
              userId: user._id as any,
              resumeId: selectedResumeId as any,
              company: company.trim() || "Target Company",
              jobTitle: jobTitle.trim() || "Target Role",
              jobDescription,
              status: "analyzed",
            });

        const analysisId = await saveAnalysis({
          applicationId: appId,
          atsScore: data.atsScore,
          matchedSkills: data.matchedSkills,
          missingSkills: data.missingSkills,
          experienceMatch: data.experienceMatch || 0,
          educationMatch: data.educationMatch || 0,
          recommendations: data.recommendations,
        });
        setSavedAnalysisId(analysisId as string);
        await updateAppStatus({
          id: appId,
          status: "analyzed",
        });
      } catch (err) {
        console.error("Failed to save and link analysis to application:", err);
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return { text: "text-emerald-600", ring: "stroke-emerald-500", bg: "bg-emerald-50", border: "border-emerald-200" };
    if (score >= 60) return { text: "text-amber-600", ring: "stroke-amber-500", bg: "bg-amber-50", border: "border-amber-200" };
    return { text: "text-red-600", ring: "stroke-red-500", bg: "bg-red-50", border: "border-red-200" };
  };

  const scoreColors = analysisResult ? getScoreColor(analysisResult.atsScore) : null;

  return (
    <div className="px-4 py-4">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center">
            <ScanSearch className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-navy">ATS Scanner</h1>
            <p className="text-sm text-muted-foreground">
              Analyze your resume against a job description
            </p>
          </div>
        </div>
        {application && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs font-medium text-navy bg-cream px-2.5 py-1 rounded-full border border-border/30">
              {application.company} — {application.jobTitle}
            </span>
            <Link
              href="/dashboard/applications"
              className="text-xs text-muted-foreground hover:text-navy transition-colors flex items-center gap-1"
            >
              <ChevronRight className="h-3 w-3 rotate-180" />
              Back to Applications
            </Link>
          </div>
        )}
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-4">
        <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-300 ${
          step === "input" ? "bg-navy text-white" : "bg-emerald-50 text-emerald-700 border border-emerald-200"
        }`}>
          {step === "results" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          ) : (
            <span className="w-4 h-4 rounded-full bg-current flex items-center justify-center text-[10px] font-bold text-white">
              1
            </span>
          )}
          Input
        </div>
        <div className={`w-8 h-px transition-colors duration-300 ${step === "results" ? "bg-emerald-300" : "bg-border"}`} />
        <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-300 ${
          step === "results" ? "bg-navy text-white" : "bg-cream text-muted-foreground"
        }`}>
          {step === "results" ? (
            <CheckCircle2 className="h-4 w-4 text-white animate-bounce-in" />
          ) : (
            <span className="w-4 h-4 rounded-full bg-current flex items-center justify-center text-[10px] font-bold text-white">
              2
            </span>
          )}
          Results
        </div>
      </div>

      {/* Main content */}
      {step === "input" ? (
        <div className="grid lg:grid-cols-5 gap-4">
          {/* Left: Form */}
          <div className="lg:col-span-3 space-y-4">
            {/* Step 1: Select Resume */}
            <div className="bg-white rounded-xl border border-border/50 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-md bg-cream flex items-center justify-center">
                  <FileText className="h-3.5 w-3.5 text-navy" />
                </div>
                <h3 className="text-sm font-semibold text-navy">Select Resume</h3>
              </div>
              {resumes === undefined && !showFallback ? (
                <Skeleton className="h-12 w-full" />
              ) : (resumes === undefined || resumes.length === 0) ? (
                <EmptyState
                  icon={FileText}
                  title="No resumes yet"
                  description="Upload your resume first to start analyzing it against job descriptions."
                  actionLabel="Upload Resume"
                  actionHref="/dashboard/resumes"
                />
              ) : (
                <div className="grid gap-2">
                  {resumes.map((r) => (
                    <button
                      key={r._id}
                      onClick={() => setSelectedResumeId(r._id)}
                      className={`w-full text-left p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                        selectedResumeId === r._id
                          ? "border-lime bg-lime/5 shadow-sm"
                          : "border-border/30 hover:border-border hover:bg-cream/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          selectedResumeId === r._id ? "bg-lime" : "bg-cream"
                        }`}>
                          <FileText className={`h-4 w-4 ${selectedResumeId === r._id ? "text-navy" : "text-muted-foreground"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-navy truncate">{r.fileName}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {Math.round(r.extractedText.length / 1000)}k characters
                          </p>
                        </div>
                        {selectedResumeId === r._id && (
                          <CheckCircle2 className="h-5 w-5 text-lime shrink-0" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Step 2: Job Details */}
            <div className="bg-white rounded-xl border border-border/50 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-md bg-cream flex items-center justify-center">
                  <Target className="h-3.5 w-3.5 text-navy" />
                </div>
                <h3 className="text-sm font-semibold text-navy">Job Details</h3>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-navy mb-1.5 block">Company</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Google"
                      className="w-full h-10 px-3 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 transition-shadow"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-navy mb-1.5 block">Job Title</label>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Frontend Developer"
                      className="w-full h-10 px-3 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 transition-shadow"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-navy mb-1.5 block">Job Description</label>
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job description here..."
                    rows={6}
                    className="w-full px-3 py-2.5 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 resize-y transition-shadow"
                  />
                  {jobDescription && (
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {jobDescription.split(/\s+/).filter(Boolean).length} words
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Usage Display */}
            {!isPro && (
              <div className="flex items-center justify-between text-xs bg-cream rounded-lg px-3 py-2">
                <span className="text-muted-foreground">Analyses this month</span>
                <span className="font-semibold text-navy">
                  {canAnalysis.remaining} remaining
                </span>
              </div>
            )}

            {/* Analyze Button */}
            <button
              onClick={handleAnalyze}
              disabled={!jobDescription || !selectedResumeId || isAnalyzing}
              className="w-full h-12 bg-navy text-white hover:bg-navy/90 font-semibold rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-navy/20 hover:shadow-navy/30"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Resume
                </>
              )}
            </button>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
          </div>

          {/* Right: Tips / Preview */}
          <div className="lg:col-span-2 space-y-4">
            {/* How it works */}
            <div className="bg-white rounded-xl border border-border/50 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-md bg-cream flex items-center justify-center">
                  <Zap className="h-3.5 w-3.5 text-navy" />
                </div>
                <h3 className="text-sm font-semibold text-navy">How it works</h3>
              </div>
              <div className="space-y-3">
                {[
                  { icon: FileText, text: "Select your uploaded resume" },
                  { icon: Target, text: "Paste the job description" },
                  { icon: Sparkles, text: "AI analyzes compatibility" },
                  { icon: TrendingUp, text: "Get score & recommendations" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-cream flex items-center justify-center shrink-0">
                      <item.icon className="h-3.5 w-3.5 text-navy" />
                    </div>
                    <p className="text-sm text-navy/80">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="bg-navy rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-4 w-4 text-lime" />
                <h3 className="text-sm font-semibold text-white">Pro Tips</h3>
              </div>
              <ul className="space-y-2">
                {[
                  "Include keywords from the job description in your resume",
                  "Use measurable achievements (e.g., 'increased sales by 30%')",
                  "Match your resume format to the job's industry standards",
                  "Tailor your summary to the specific role",
                ].map((tip, i) => (
                  <li key={i} className="flex gap-2 text-xs text-white/80">
                    <span className="text-lime mt-0.5">&#8226;</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Selected resume preview */}
            {selectedResume && (
              <div className="bg-white rounded-xl border border-border/50 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-md bg-cream flex items-center justify-center">
                    <BookOpen className="h-3.5 w-3.5 text-navy" />
                  </div>
                  <h3 className="text-sm font-semibold text-navy">Resume Preview</h3>
                </div>
                <div className="bg-cream rounded-lg p-3 max-h-40 overflow-y-auto">
                  <p className="text-xs text-navy/70 leading-relaxed whitespace-pre-wrap line-clamp-8">
                    {selectedResume.extractedText.slice(0, 600)}...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Results */
        <div className="space-y-5">
          {/* Top Bar Navigation & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setStep("input")}
                className="flex items-center gap-1.5 text-xs font-semibold text-navy bg-cream hover:bg-cream/80 px-3 py-1.5 rounded-lg border border-border/40 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                Change Job / Resume
              </button>

              {savedAnalysisId && (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Saved to history
                </span>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <Link
                href={`/dashboard/cover-letters?resumeId=${selectedResumeId}${preselectedApplicationId ? `&applicationId=${preselectedApplicationId}` : ""}`}
                className="flex items-center gap-1.5 bg-lime text-navy hover:bg-lime/90 font-semibold h-8 px-3.5 text-xs rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                <FileEdit className="h-3.5 w-3.5" />
                Generate Cover Letter
              </Link>
              <button
                onClick={() => {
                  setStep("input");
                  setTimeout(() => handleAnalyze(), 100);
                }}
                className="flex items-center gap-1.5 bg-navy text-white hover:bg-navy/90 font-medium h-8 px-3.5 text-xs rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Re-scan
              </button>
            </div>
          </div>

          {/* Hero Score Card */}
          <div className="bg-white rounded-2xl border border-border/50 p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              {/* Animated Score Ring */}
              <div className="flex items-center gap-5 shrink-0">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                  <svg className="w-24 h-24 sm:w-28 sm:h-28 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#f3f4f6" strokeWidth="8" />
                    <circle
                      cx="50" cy="50" r="42"
                      fill="none"
                      strokeWidth="8"
                      strokeLinecap="round"
                      className={scoreColors?.ring}
                      strokeDasharray={`${(animateScore / 100) * 263.9} 263.9`}
                      style={{ transition: "stroke-dasharray 0.05s linear" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-2xl sm:text-3xl font-heading font-bold ${scoreColors?.text}`}>
                      {animateScore}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-medium">/ 100</span>
                  </div>
                </div>

                <div className="md:hidden">
                  <h2 className="font-heading text-lg font-bold text-navy">
                    {analysisResult!.atsScore >= 80
                      ? "Great Match!"
                      : analysisResult!.atsScore >= 60
                        ? "Good Match"
                        : "Needs Improvement"}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {analysisResult!.atsScore >= 80
                      ? "Strong resume alignment."
                      : analysisResult!.atsScore >= 60
                        ? "Decent match, few tweaks needed."
                        : "Updates required for ATS compliance."}
                  </p>
                </div>
              </div>

              {/* Match Details & Progress Bars */}
              <div className="flex-1 space-y-3">
                <div className="hidden md:block">
                  <h2 className="font-heading text-xl font-bold text-navy">
                    {analysisResult!.atsScore >= 80
                      ? "Great Match!"
                      : analysisResult!.atsScore >= 60
                        ? "Good Match"
                        : "Needs Improvement"}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {analysisResult!.atsScore >= 80
                      ? "Your resume aligns very well with this job description. You are a competitive candidate!"
                      : analysisResult!.atsScore >= 60
                        ? "Your resume is a decent match. Address the missing skills and recommendations to boost your score."
                        : "Your resume needs some updates to pass applicant tracking systems for this role. See suggestions below."}
                  </p>
                </div>

                {/* Progress bars */}
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="bg-cream/40 p-3 rounded-xl border border-border/30">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-medium text-muted-foreground">Experience Match</span>
                      <span className="text-xs font-bold text-navy">{analysisResult!.experienceMatch || 0}%</span>
                    </div>
                    <div className="h-2 bg-border/50 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-navy rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${analysisResult!.experienceMatch || 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-cream/40 p-3 rounded-xl border border-border/30">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-medium text-muted-foreground">Education Match</span>
                      <span className="text-xs font-bold text-navy">{analysisResult!.educationMatch || 0}%</span>
                    </div>
                    <div className="h-2 bg-border/50 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-navy rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${analysisResult!.educationMatch || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Scan Comparison */}
          {preselectedApplicationId && (
            <HistoricalScanComparison
              applicationId={preselectedApplicationId}
              currentAnalysisId={savedAnalysisId}
              currentScore={analysisResult!.atsScore}
            />
          )}

          {/* 2-Column Split: Left = Insights & Actions | Right = Resume Inspector */}
          <div className="grid lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Skills Breakdown & Recommendations */}
            <div className="lg:col-span-5 space-y-4">
              {/* Unified Skills Card */}
              <div className="bg-white rounded-2xl border border-border/50 p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-border/30 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center">
                      <Layers className="h-3.5 w-3.5 text-lime" />
                    </div>
                    <h3 className="text-sm font-semibold text-navy">
                      Skills Breakdown
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="text-emerald-700 bg-emerald-50 font-bold px-2 py-0.5 rounded-md border border-emerald-200">
                      {analysisResult!.matchedSkills.length} Matched
                    </span>
                    <span className="text-amber-700 bg-amber-50 font-bold px-2 py-0.5 rounded-md border border-amber-200">
                      {analysisResult!.missingSkills.length} Missing
                    </span>
                  </div>
                </div>

                {/* Matched Skills */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Matching Keywords
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Click to highlight in text
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult!.matchedSkills.length > 0 ? (
                      analysisResult!.matchedSkills.map((s) => {
                        const isSelected = activeSkillFilter === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() =>
                              setActiveSkillFilter((prev) => (prev === s ? null : s))
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              isSelected
                                ? "bg-emerald-700 text-white font-semibold shadow-xs"
                                : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100/50"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            {s}
                          </button>
                        );
                      })
                    ) : (
                      <p className="text-xs text-muted-foreground">No matching keywords found.</p>
                    )}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="pt-2 border-t border-border/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                      Missing Skills
                    </span>
                    <span className="text-[10px] text-amber-700">
                      Click to copy
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult!.missingSkills.length > 0 ? (
                      analysisResult!.missingSkills.map((s) => {
                        const isCopied = copiedSkill === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(s);
                              setCopiedSkill(s);
                              setTimeout(() => setCopiedSkill(null), 2000);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 hover:border-amber-400 hover:bg-amber-100/60 transition-all cursor-pointer group"
                            title="Copy keyword"
                          >
                            {isCopied ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3 text-amber-600 group-hover:scale-110 transition-transform" />
                            )}
                            {s}
                          </button>
                        );
                      })
                    ) : (
                      <p className="text-xs text-emerald-700 font-medium">
                        All job keywords found in your resume!
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Recommendations Card */}
              <div className="bg-white rounded-2xl border border-border/50 p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-3 border-b border-border/30 pb-3">
                  <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center">
                    <Lightbulb className="h-3.5 w-3.5 text-lime" />
                  </div>
                  <h3 className="text-sm font-semibold text-navy">
                    AI Improvement Steps
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {analysisResult!.recommendations.map((r, i) => (
                    <div
                      key={i}
                      className="flex gap-3 p-3 rounded-xl bg-cream/40 border border-border/30 hover:border-lime/60 transition-colors"
                    >
                      <div className="w-5 h-5 rounded-full bg-navy text-lime flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold">
                        {i + 1}
                      </div>
                      <p className="text-xs text-navy/85 leading-relaxed font-sans">{r}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Live Resume Keyword Inspector */}
            <div className="lg:col-span-7 sticky top-4 self-start">
              {selectedResume ? (
                <ResumeKeywordHighlighter
                  resumeText={selectedResume.extractedText}
                  matchedSkills={analysisResult!.matchedSkills}
                  fileName={selectedResume.fileName}
                  resumeId={selectedResume._id}
                  activeSkillFilter={activeSkillFilter}
                  onClearFilter={() => setActiveSkillFilter(null)}
                />
              ) : (
                <div className="bg-white rounded-xl border border-border/50 p-8 text-center text-sm text-muted-foreground">
                  Resume preview unavailable
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Modal */}
      <UpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        feature="analysis"
        used={limits.analysesPerMonth - (canAnalysis.remaining ?? 0)}
        limit={limits.analysesPerMonth}
      />
    </div>
  );
}

export default function ATSScannerPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-4">
          <Skeleton className="h-6 w-28 mb-1" />
          <Skeleton className="h-4 w-64 mb-4" />
          <div className="grid lg:grid-cols-2 gap-4">
            <Skeleton className="h-[300px] rounded-xl" />
            <Skeleton className="h-[380px] rounded-xl" />
          </div>
        </div>
      }
    >
      <ATSScannerContent />
    </Suspense>
  );
}
