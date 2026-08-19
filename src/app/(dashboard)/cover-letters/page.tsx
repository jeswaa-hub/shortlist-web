"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { usePlanLimits } from "@/lib/use-plan-limits";
import { UpgradeModal } from "@/components/upgrade-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Mail,
  FileText,
  Copy,
  Check,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  FileEdit,
  Loader2,
  ChevronRight,
  Download,
  Save,
  Trash2,
  History,
  Briefcase,
  Layers,
  Target,
  Zap,
  BookOpen,
  Smile,
  BarChart3,
} from "lucide-react";

type TemplateType = "natural" | "technical" | "professional" | "concise" | "modern" | "executive";

const TEMPLATES: {
  id: TemplateType;
  label: string;
  badge: string;
  description: string;
  icon: typeof Sparkles;
}[] = [
  {
    id: "natural",
    label: "Humanized & Natural",
    badge: "Anti-AI Tone",
    description: "Warm, grounded, conversational voice that sounds 100% human and bypasses robotic AI phrasing.",
    icon: Smile,
  },
  {
    id: "technical",
    label: "Metric-Heavy",
    badge: "Data-Driven",
    description: "Quantitative and data-backed, focusing on numbers, percentages, and system architectures.",
    icon: BarChart3,
  },
  {
    id: "professional",
    label: "Professional",
    badge: "Standard",
    description: "Structured corporate tone connecting qualifications directly to requirements.",
    icon: Briefcase,
  },
  {
    id: "concise",
    label: "Direct & Punchy",
    badge: "High Impact",
    description: "3 punchy, fast-scannable paragraphs with zero fluff or generic filler.",
    icon: Zap,
  },
  {
    id: "modern",
    label: "Storyteller",
    badge: "Creative",
    description: "Lively storytelling emphasizing culture fit, mission alignment, and problem-solving.",
    icon: Sparkles,
  },
  {
    id: "executive",
    label: "Executive",
    badge: "Leadership",
    description: "High-level strategic tone focused on ROI, vision, and cross-functional team leadership.",
    icon: Layers,
  },
];

function CoverLettersContent() {
  const { user, isLoading } = useAuth();
  const searchParams = useSearchParams();
  const preselectedResumeId = searchParams.get("resumeId");
  const preselectedApplicationId = searchParams.get("applicationId");

  const { isPro, limits, canCoverLetter, isLoading: planLoading } = usePlanLimits(user?._id);

  // Queries
  const resumes = useQuery(
    api.resumes.listByUser,
    user ? { userId: user._id as any } : "skip"
  );

  const application = useQuery(
    api.applications.getWithDetails,
    preselectedApplicationId ? { id: preselectedApplicationId as any } : "skip"
  );

  const savedCoverLetters = useQuery(
    api.coverLetters.listByUser,
    user ? { userId: user._id as any } : "skip"
  );

  // Mutations
  const incrementUsage = useMutation(api.usage.increment);
  const saveCoverLetter = useMutation(api.coverLetters.create);
  const updateCoverLetter = useMutation(api.coverLetters.update);
  const deleteCoverLetter = useMutation(api.coverLetters.remove);
  const findOrCreateApp = useMutation(api.applications.findOrCreateOrUpdate);

  // State
  const [selectedResumeId, setSelectedResumeId] = useState(preselectedResumeId || "");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>("natural");
  const [isGenerating, setIsGenerating] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [activeCoverLetterId, setActiveCoverLetterId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [step, setStep] = useState<"input" | "result">("input");
  const [showFallback, setShowFallback] = useState(false);

  // Delete modal state
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fallback timer for loading resumes
  useEffect(() => {
    if (resumes === undefined && user) {
      const timer = setTimeout(() => setShowFallback(true), 5000);
      return () => clearTimeout(timer);
    } else {
      setShowFallback(false);
    }
  }, [resumes, user]);

  // Autofill from application if available
  useEffect(() => {
    if (application) {
      if (!jobTitle) setJobTitle(application.jobTitle);
      if (!company) setCompany(application.company);
      if (!jobDescription) setJobDescription(application.jobDescription);
      if (!selectedResumeId) setSelectedResumeId(application.resumeId);
      if (application.latestCoverLetter && !coverLetter) {
        setCoverLetter(application.latestCoverLetter.content);
        setActiveCoverLetterId(application.latestCoverLetter._id);
        setIsSaved(true);
      }
    }
  }, [application]);

  // Set default resume if only one exists
  useEffect(() => {
    if (resumes && resumes.length === 1 && !selectedResumeId) {
      setSelectedResumeId(resumes[0]._id);
    }
  }, [resumes, selectedResumeId]);

  const selectedResume = resumes?.find((r) => r._id === selectedResumeId);

  // Stats
  const letterStats = useMemo(() => {
    const words = coverLetter.split(/\s+/).filter(Boolean).length;
    const chars = coverLetter.length;
    return { words, chars };
  }, [coverLetter]);

  if (isLoading) {
    return (
      <div className="px-4 py-4">
        <div className="mb-4">
          <Skeleton className="h-6 w-36 mb-1" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="grid lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3 space-y-4">
            <Skeleton className="h-[200px] rounded-xl" />
            <Skeleton className="h-[250px] rounded-xl" />
          </div>
          <div className="lg:col-span-2">
            <Skeleton className="h-[350px] rounded-xl" />
          </div>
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

  const handleGenerate = async () => {
    if (!selectedResume || !jobDescription || !user) return;

    if (!canCoverLetter.allowed) {
      setShowUpgradeModal(true);
      return;
    }

    setIsGenerating(true);
    setError("");

    try {
      const res = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: selectedResume.extractedText,
          jobDescription,
          jobTitle: jobTitle.trim() || undefined,
          company: company.trim() || undefined,
          userName: user.name,
          template: selectedTemplate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate cover letter");
      }

      setCoverLetter(data.coverLetter);
      setStep("result");

      // Auto-save to Convex DB and link to Applications tracker
      try {
        const appId = preselectedApplicationId
          ? (preselectedApplicationId as any)
          : await findOrCreateApp({
              userId: user._id as any,
              resumeId: selectedResume._id as any,
              company: company.trim() || "Target Company",
              jobTitle: jobTitle.trim() || "Target Role",
              jobDescription,
            });

        const letterId = await saveCoverLetter({
          userId: user._id as any,
          applicationId: appId,
          resumeId: selectedResume._id as any,
          jobTitle: jobTitle.trim() || "Target Role",
          company: company.trim() || "Target Company",
          template: selectedTemplate,
          content: data.coverLetter,
        });
        setActiveCoverLetterId(letterId);
        setIsSaved(true);
      } catch (saveErr) {
        console.error("Auto-save failed:", saveErr);
      }

      // Record monthly usage
      await incrementUsage({
        userId: user._id as any,
        action: "coverLetter",
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleManualSave = async () => {
    if (!coverLetter.trim() || !user) return;
    setIsSaving(true);
    try {
      if (activeCoverLetterId) {
        await updateCoverLetter({
          id: activeCoverLetterId as any,
          content: coverLetter,
          jobTitle: jobTitle.trim() || undefined,
          company: company.trim() || undefined,
          template: selectedTemplate,
        });
      } else {
        const letterId = await saveCoverLetter({
          userId: user._id as any,
          applicationId: preselectedApplicationId ? (preselectedApplicationId as any) : undefined,
          resumeId: selectedResume?._id as any,
          jobTitle: jobTitle.trim() || "Application",
          company: company.trim() || "Company",
          template: selectedTemplate,
          content: coverLetter,
        });
        setActiveCoverLetterId(letterId);
      }
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (saveErr) {
      console.error("Save failed:", saveErr);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([coverLetter], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cover_Letter_${company || "Job"}_${jobTitle || "Application"}.txt`.replace(/\s+/g, "_");
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async () => {
    if (!coverLetter.trim() || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: coverLetter,
          name: user?.name || "",
          email: user?.email || "",
          company: company.trim(),
          jobTitle: jobTitle.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("PDF generation failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const cleanCompany = (company || "Company").replace(/[^a-zA-Z0-9_\-]/g, "_");
      const cleanTitle = (jobTitle || "Job").replace(/[^a-zA-Z0-9_\-]/g, "_");
      const a = document.createElement("a");
      a.href = url;
      a.download = `Cover_Letter_${cleanCompany}_${cleanTitle}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      console.error("PDF download failed:", err);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleDeleteSaved = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      await deleteCoverLetter({ id: deleteTargetId as any });
      if (activeCoverLetterId === deleteTargetId) {
        setActiveCoverLetterId(null);
      }
      setDeleteTargetId(null);
    } catch (delErr) {
      console.error("Delete failed:", delErr);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenSaved = (item: any) => {
    setCoverLetter(item.content);
    setActiveCoverLetterId(item._id);
    if (item.jobTitle) setJobTitle(item.jobTitle);
    if (item.company) setCompany(item.company);
    if (item.template) setSelectedTemplate(item.template as TemplateType);
    if (item.resumeId) setSelectedResumeId(item.resumeId);
    setStep("result");
    setIsSaved(true);
  };

  return (
    <div className="px-4 py-4">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center">
            <Mail className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-navy">Cover Letters</h1>
            <p className="text-sm text-muted-foreground">
              Generate tailored cover letters matching your resume to job requirements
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
        <div
          className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-300 ${
            step === "input" ? "bg-navy text-white" : "bg-emerald-50 text-emerald-700 border border-emerald-200"
          }`}
        >
          {step === "result" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          ) : (
            <span className="w-4 h-4 rounded-full bg-current flex items-center justify-center text-[10px] font-bold text-white">
              1
            </span>
          )}
          Input
        </div>
        <div className={`w-8 h-px transition-colors duration-300 ${step === "result" ? "bg-emerald-300" : "bg-border"}`} />
        <div
          className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-300 ${
            step === "result" ? "bg-navy text-white" : "bg-cream text-muted-foreground"
          }`}
        >
          {step === "result" ? (
            <CheckCircle2 className="h-4 w-4 text-white animate-bounce-in" />
          ) : (
            <span className="w-4 h-4 rounded-full bg-current flex items-center justify-center text-[10px] font-bold text-white">
              2
            </span>
          )}
          Result
        </div>
      </div>

      {/* Main Content */}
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
              ) : resumes === undefined || resumes.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No resumes yet"
                  description="Upload your resume first to start generating personalized cover letters."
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
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            selectedResumeId === r._id ? "bg-lime" : "bg-cream"
                          }`}
                        >
                          <FileText
                            className={`h-4 w-4 ${
                              selectedResumeId === r._id ? "text-navy" : "text-muted-foreground"
                            }`}
                          />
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
                      placeholder="e.g. Google"
                      className="w-full h-10 px-3 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 transition-shadow"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-navy mb-1.5 block">Job Title</label>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g. Frontend Developer"
                      className="w-full h-10 px-3 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 transition-shadow"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-navy mb-1.5 block">
                    Job Description <span className="text-red-500">*</span>
                  </label>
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

            {/* Step 3: Choose Template Style */}
            <div className="bg-white rounded-xl border border-border/50 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-md bg-cream flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-navy" />
                </div>
                <h3 className="text-sm font-semibold text-navy">Tone & Template</h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {TEMPLATES.map((t) => {
                  const Icon = t.icon;
                  const isSelected = selectedTemplate === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTemplate(t.id)}
                      className={`text-left p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "border-lime bg-lime/5 shadow-sm"
                          : "border-border/30 hover:border-border hover:bg-cream/50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${isSelected ? "text-navy" : "text-muted-foreground"}`} />
                          <span className="text-xs font-bold text-navy">{t.label}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground bg-cream px-1.5 py-0.5 rounded">
                          {t.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-snug">
                        {t.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Usage Display */}
            {!isPro && (
              <div className="flex items-center justify-between text-xs bg-cream rounded-lg px-3 py-2">
                <span className="text-muted-foreground">Generations this month</span>
                <span className="font-semibold text-navy">
                  {canCoverLetter.remaining} remaining
                </span>
              </div>
            )}

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={!jobDescription || !selectedResumeId || isGenerating}
              className="w-full h-12 bg-navy text-white hover:bg-navy/90 font-semibold rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-navy/20 hover:shadow-navy/30"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating with AI...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Cover Letter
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

          {/* Right: How it works & Saved History */}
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
                  { icon: FileText, text: "Select your target resume" },
                  { icon: Target, text: "Paste the job description" },
                  { icon: Sparkles, text: "AI extracts skills & writes letter" },
                  { icon: FileEdit, text: "Edit & export to PDF or TXT" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-cream flex items-center justify-center shrink-0">
                      <item.icon className="h-3.5 w-3.5 text-navy" />
                    </div>
                    <span className="text-xs text-navy/80">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Saved Cover Letters Sidebar */}
            <div className="bg-white rounded-xl border border-border/50 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-cream flex items-center justify-center">
                    <History className="h-3.5 w-3.5 text-navy" />
                  </div>
                  <h3 className="text-sm font-semibold text-navy">Saved Letters</h3>
                </div>
                <span className="text-xs font-bold text-navy bg-cream px-2 py-0.5 rounded-full">
                  {savedCoverLetters?.length || 0}
                </span>
              </div>

              {savedCoverLetters && savedCoverLetters.length > 0 ? (
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {savedCoverLetters.map((item) => (
                    <div
                      key={item._id}
                      className="p-2.5 rounded-lg border border-border/40 hover:border-lime/60 bg-cream/30 transition-all flex items-center justify-between"
                    >
                      <div
                        onClick={() => handleOpenSaved(item)}
                        className="min-w-0 flex-1 cursor-pointer"
                      >
                        <p className="text-xs font-bold text-navy truncate">
                          {item.jobTitle || "Cover Letter"}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {item.company || "Company"} • {new Date(item.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <button
                          onClick={() => handleOpenSaved(item)}
                          className="p-1 rounded text-muted-foreground hover:text-navy hover:bg-cream cursor-pointer"
                          title="Open letter"
                        >
                          <FileEdit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(item._id)}
                          className="p-1 rounded text-muted-foreground hover:text-red-500 hover:bg-red-50 cursor-pointer"
                          title="Delete letter"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Your generated letters will be automatically saved here.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Result & Live Editor Step */
        <div className="space-y-4">
          {/* Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setStep("input")}
                className="flex items-center gap-1.5 text-xs font-semibold text-navy bg-cream hover:bg-cream/80 px-3 py-1.5 rounded-lg border border-border/40 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                Change Job / Resume
              </button>

              <span className="text-xs text-muted-foreground font-medium bg-cream/70 px-2.5 py-1 rounded-md border border-border/30">
                {letterStats.words} words • {letterStats.chars} chars
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Save to DB */}
              <button
                onClick={handleManualSave}
                disabled={isSaving}
                className="flex items-center gap-1.5 bg-navy text-white hover:bg-navy/90 font-medium h-8 px-3 text-xs rounded-lg transition-colors cursor-pointer"
              >
                {isSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isSaved ? (
                  <Check className="h-3.5 w-3.5 text-lime" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {isSaved ? "Saved" : "Save"}
              </button>

              {/* Copy */}
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 bg-cream hover:bg-cream/80 text-navy font-semibold h-8 px-3 text-xs rounded-lg border border-border/40 transition-colors cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>

              {/* Download PDF */}
              <button
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className="flex items-center gap-1.5 bg-lime text-navy hover:bg-lime/90 font-bold h-8 px-3.5 text-xs rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isDownloadingPdf ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {isDownloadingPdf ? "Generating..." : "Download PDF"}
              </button>

              {/* Download TXT */}
              <button
                onClick={handleDownloadTxt}
                className="flex items-center gap-1.5 bg-cream hover:bg-cream/80 text-navy font-semibold h-8 px-3 text-xs rounded-lg border border-border/40 transition-colors cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                TXT
              </button>

              {/* Regenerate */}
              <button
                onClick={() => {
                  setStep("input");
                  setTimeout(() => handleGenerate(), 100);
                }}
                className="p-2 rounded-lg text-muted-foreground hover:text-navy hover:bg-cream transition-colors cursor-pointer"
                title="Regenerate cover letter"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Formatted Document Container & Live Editor */}
          <div className="grid lg:grid-cols-12 gap-4 items-start">
            {/* Left Column: Metadata & Overview */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-xl border border-border/50 p-5 space-y-3">
                <div className="flex items-center gap-2 border-b border-border/30 pb-3">
                  <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center">
                    <Mail className="h-3.5 w-3.5 text-lime" />
                  </div>
                  <h3 className="text-sm font-semibold text-navy">Letter Details</h3>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Role & Company</span>
                    <p className="font-bold text-navy mt-0.5">
                      {jobTitle || "Job Application"} {company ? `• ${company}` : ""}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Resume Used</span>
                    <p className="font-medium text-navy mt-0.5">
                      {selectedResume?.fileName || "Uploaded Resume"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Tone Style</span>
                    <span className="inline-block mt-0.5 font-semibold text-navy bg-cream px-2 py-0.5 rounded border border-border/30 text-[11px]">
                      {TEMPLATES.find((t) => t.id === selectedTemplate)?.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tips Card */}
              <div className="bg-white rounded-xl border border-border/50 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-md bg-cream flex items-center justify-center">
                    <BookOpen className="h-3.5 w-3.5 text-navy" />
                  </div>
                  <h4 className="text-xs font-bold text-navy">Editor Tips</h4>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
                  <li>• Click directly in the document on the right to edit paragraphs.</li>
                  <li>• Use <strong>Save</strong> to preserve your custom tweaks in the database.</li>
                  <li>• Export to PDF for a clean print-ready letter format.</li>
                </ul>
              </div>
            </div>

            {/* Right Column: Live Document Sheet */}
            <div className="lg:col-span-8 bg-white rounded-xl border border-border/50 p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-border/30 pb-3">
                <span className="text-xs font-bold text-navy uppercase tracking-wider">
                  Document Editor
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Editable Text Area
                </span>
              </div>

              <textarea
                value={coverLetter}
                onChange={(e) => {
                  setCoverLetter(e.target.value);
                  setIsSaved(false);
                }}
                rows={18}
                className="w-full bg-[#FAFAF8] p-5 rounded-xl border border-border/40 font-sans text-xs leading-relaxed text-navy focus:outline-none focus:ring-2 focus:ring-lime/40 resize-y selection:bg-lime selection:text-navy shadow-inner"
              />
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Modal */}
      <UpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        feature="coverLetter"
        used={limits.coverLettersPerMonth - (canCoverLetter.remaining ?? 0)}
        limit={limits.coverLettersPerMonth}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDeleteSaved}
        title="Delete Saved Cover Letter"
        description="Are you sure you want to remove this cover letter from your saved library?"
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}

export default function CoverLettersPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-4">
          <Skeleton className="h-6 w-36 mb-1" />
          <Skeleton className="h-4 w-48 mb-4" />
          <Skeleton className="h-[400px] rounded-xl" />
        </div>
      }
    >
      <CoverLettersContent />
    </Suspense>
  );
}
