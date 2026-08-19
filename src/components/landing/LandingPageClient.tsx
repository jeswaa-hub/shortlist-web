"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AuthModal } from "@/components/auth/AuthModal";
import { ResetPasswordModal } from "@/components/auth/ResetPasswordModal";
import { CheckoutModal } from "@/components/checkout-modal";
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  FileText,
  BarChart3,
  Sparkles,
  Zap,
  Shield,
  Target,
  XCircle,
  ChevronDown,
  Building2,
  Clock,
  Check,
  Download,
  FolderOpen,
  Briefcase,
  Layers,
  ArrowUpRight,
} from "lucide-react";

const interactiveDemos = [
  {
    role: "Frontend Engineer",
    company: "Tech Startup",
    score: 94,
    matchedKeywords: ["React 19", "TypeScript", "Next.js", "Tailwind CSS", "Web Vitals", "State Management"],
    missingKeywords: ["CI/CD Pipeline", "Edge Functions"],
    letterSnippet: "Having built and maintained production React and Next.js web applications, I was excited to see this opening...",
  },
  {
    role: "Product Manager",
    company: "SaaS Company",
    score: 91,
    matchedKeywords: ["Product Strategy", "SQL Analytics", "User Research", "Sprint Planning", "Cross-Functional Collaboration"],
    missingKeywords: ["A/B Testing", "Monetization Roadmaps"],
    letterSnippet: "Collaborating closely with engineering and design teams to launch core product features helped drive user retention...",
  },
  {
    role: "Full-Stack Developer",
    company: "Digital Agency",
    score: 92,
    matchedKeywords: ["Node.js", "TypeScript", "PostgreSQL", "REST APIs", "Microservices", "Docker"],
    missingKeywords: ["Redis Caching", "Automated Testing"],
    letterSnippet: "With practical experience developing full-stack Node.js and PostgreSQL systems, I am excited about the opportunity...",
  },
];

const faqs = [
  {
    q: "How does the ShortList ATS Scanner work?",
    a: "ShortList analyzes your uploaded resume against the specific requirements and keywords in a job description. It calculates a compatibility score (0-100) and gives you practical suggestions to improve your resume before you submit.",
  },
  {
    q: "How does the AI Cover Letter generator work?",
    a: "ShortList reads your resume history and pairs it with the key responsibilities from the job description. It drafts a customized, structured cover letter that highlights your relevant experience, which you can edit and download as a clean PDF.",
  },
  {
    q: "What is included in the Free plan vs Pro?",
    a: "The Free plan includes 2 AI resume analyses per month, 1 cover letter generation per month, unlimited resume storage in your vault, and full access to the Applications Tracker. The Pro plan ($9.99/month) provides unlimited analyses and cover letters with the flexibility to cancel anytime.",
  },
  {
    q: "Are my uploaded resumes and private data secure?",
    a: "Yes. Your files and data are encrypted in transit and at rest. We never sell your personal information or use your resumes to train public AI models.",
  },
  {
    q: "Can I manage and track my job applications here?",
    a: "Yes. ShortList includes an integrated Application Tracker. You can organize your job search by status (Draft, Analyzed, Applied, Interview, Offer, Archived) so you always know where each application stands.",
  },
];

export function LandingPageClient() {
  const searchParams = useSearchParams();
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: "signin" | "signup";
    returnTo?: string;
  }>({
    open: false,
    mode: "signin",
  });
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [selectedDemoIndex, setSelectedDemoIndex] = useState(0);

  useEffect(() => {
    if (searchParams.get("signin") === "true") {
      const returnTo = searchParams.get("returnTo") ?? undefined;
      setAuthModal({ open: true, mode: "signin", returnTo });
    }
  }, [searchParams]);

  const activeDemo = interactiveDemos[selectedDemoIndex];
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setTilt({ x: y * -4, y: x * 4 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <>
      <div className="min-h-screen bg-cream selection:bg-lime selection:text-navy">
        {/* Top Product Announcement Bar */}
        <div className="bg-navy text-white text-xs font-medium py-2.5 px-4 text-center border-b border-navy/20 relative z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 bg-lime text-navy text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              ShortList Early Access
            </span>
            <span>Upload your resume and get instant ATS keyword feedback for any job posting.</span>
            <button
              onClick={() => setAuthModal({ open: true, mode: "signup" })}
              className="text-lime hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              Try free scan →
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="border-b border-border/50 bg-cream/80 backdrop-blur-xl sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="flex items-center gap-2.5 cursor-pointer group">
                <img
                  src="/shortlist-logo-removebg-preview.png"
                  alt="ShortList"
                  className="h-10 w-10 transition-transform duration-200 group-hover:scale-105"
                />
                <span className="font-heading text-xl font-bold text-navy tracking-tight">
                  ShortList
                </span>
              </Link>

              <div className="hidden sm:flex items-center gap-1">
                <a
                  href="#scanner-demo"
                  className="text-sm text-muted-foreground hover:text-navy px-3 py-2 rounded-lg hover:bg-navy/5 transition-all duration-200 cursor-pointer font-medium"
                >
                  Interactive Demo
                </a>
                <a
                  href="#modules"
                  className="text-sm text-muted-foreground hover:text-navy px-3 py-2 rounded-lg hover:bg-navy/5 transition-all duration-200 cursor-pointer font-medium"
                >
                  Features
                </a>
                <a
                  href="#how-it-works"
                  className="text-sm text-muted-foreground hover:text-navy px-3 py-2 rounded-lg hover:bg-navy/5 transition-all duration-200 cursor-pointer font-medium"
                >
                  How it Works
                </a>
                <a
                  href="#faq"
                  className="text-sm text-muted-foreground hover:text-navy px-3 py-2 rounded-lg hover:bg-navy/5 transition-all duration-200 cursor-pointer font-medium"
                >
                  FAQ
                </a>
                <a
                  href="#pricing"
                  className="text-sm text-muted-foreground hover:text-navy px-3 py-2 rounded-lg hover:bg-navy/5 transition-all duration-200 cursor-pointer font-medium"
                >
                  Pricing
                </a>

                <div className="w-px h-6 bg-border mx-2" />

                <button
                  className="text-sm font-medium text-navy hover:bg-navy/5 px-3.5 py-2 rounded-xl transition-all duration-200 cursor-pointer"
                  onClick={() => setAuthModal({ open: true, mode: "signin" })}
                >
                  Log in
                </button>
                <button
                  className="text-sm font-semibold bg-lime text-navy hover:bg-lime/90 px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md active:scale-95"
                  onClick={() => setAuthModal({ open: true, mode: "signup" })}
                >
                  Get Started Free
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative overflow-hidden pt-6 sm:pt-10">
          {/* Ambient aurora background blobs */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute -top-32 -left-32 w-[550px] h-[550px] rounded-full bg-lime/20 blur-3xl animate-aurora" />
            <div
              className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-navy/10 blur-3xl animate-aurora"
              style={{ animationDelay: "-4s" }}
            />
            <div
              className="absolute -bottom-40 left-1/3 w-[450px] h-[450px] rounded-full bg-lime/15 blur-3xl animate-aurora"
              style={{ animationDelay: "-8s" }}
            />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-16 sm:pb-24">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-12 items-center">
              {/* Left Column: Authentic & Grounded Copy */}
              <div className="lg:col-span-7">
                {/* Product Badge */}
                <div className="inline-flex items-center gap-2 bg-white/90 border border-border/80 rounded-full px-3.5 py-1.5 shadow-2xs mb-6 backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-navy">
                    AI Resume Optimizer & ATS Scanner
                  </span>
                </div>

                {/* Main Headline */}
                <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-navy leading-[1.1] mb-6 tracking-tight">
                  Optimize your resume for the{" "}
                  <span className="relative inline-block">
                    <span className="relative z-10 font-editorial italic font-normal">
                      job you actually want
                    </span>
                    <span className="absolute bottom-1.5 left-0 right-0 h-3.5 bg-lime -z-0 rounded-xs" />
                  </span>
                  .
                </h1>

                {/* Subheadline */}
                <p className="text-base sm:text-lg text-slate-700 mb-8 leading-relaxed max-w-2xl">
                  Compare your resume against any job description in seconds. Find missing keywords, get a 0-100 ATS compatibility score, and generate tailored cover letters.
                </p>

                {/* CTA Group */}
                <div className="flex flex-col sm:flex-row gap-3.5 mb-6">
                  <button
                    className="group inline-flex items-center justify-center gap-2.5 bg-lime text-navy hover:bg-lime/90 font-bold cursor-pointer shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] h-12 px-7 rounded-xl transition-all duration-200 text-base"
                    onClick={() => setAuthModal({ open: true, mode: "signup" })}
                  >
                    <span>Analyze My Resume Free</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                  <a
                    href="#scanner-demo"
                    className="inline-flex items-center justify-center gap-2 border border-border/80 bg-white/80 backdrop-blur-sm text-navy hover:bg-white hover:border-navy/40 font-semibold h-12 px-6 rounded-xl transition-all duration-200 cursor-pointer shadow-2xs"
                  >
                    View Interactive Demo
                  </a>
                </div>

                {/* Value Trust Bullets */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
                  <span className="flex items-center gap-1.5 text-navy font-semibold">
                    <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                    2 Free Monthly Scans
                  </span>
                  <span className="flex items-center gap-1.5 text-navy font-semibold">
                    <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                    Resume Storage Vault
                  </span>
                  <span className="flex items-center gap-1.5 text-navy font-semibold">
                    <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                    No Credit Card Required
                  </span>
                </div>
              </div>

              {/* Right Column: Live Interactive ATS Simulator */}
              <div
                id="scanner-demo"
                className="lg:col-span-5 relative scroll-mt-28"
                style={{ perspective: "1000px" }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                {/* Floating dynamic badge */}
                <div
                  className="absolute -top-3 -right-2 sm:-right-4 z-20 bg-navy text-lime border border-lime/30 rounded-xl px-3 py-1.5 shadow-lg flex items-center gap-1.5 animate-float"
                  style={{ animationDelay: "-1.5s" }}
                >
                  <Sparkles className="h-3.5 w-3.5 fill-lime" />
                  <span className="text-xs font-bold">{activeDemo.score}% ATS Match</span>
                </div>

                <div
                  ref={cardRef}
                  className="relative bg-white/95 backdrop-blur-md border border-border/80 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-navy/10 transition-transform duration-200 ease-out will-change-transform mt-4 lg:mt-0"
                  style={{
                    transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                  }}
                >
                  {/* Card Top Title Bar */}
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/60">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[11px] font-bold text-navy uppercase tracking-wider">
                        Sample Analysis Preview
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cream text-navy border border-border/80">
                      Interactive Example
                    </span>
                  </div>

                  {/* Demo Role Selector Tabs */}
                  <div className="flex items-center justify-between gap-1 mb-4 p-1 rounded-xl bg-cream border border-border/60">
                    {interactiveDemos.map((demo, idx) => (
                      <button
                        key={demo.role}
                        onClick={() => setSelectedDemoIndex(idx)}
                        className={`flex-1 text-[11px] font-bold py-1.5 px-2 rounded-lg transition-all cursor-pointer truncate ${
                          selectedDemoIndex === idx
                            ? "bg-navy text-lime shadow-xs"
                            : "text-muted-foreground hover:text-navy"
                        }`}
                      >
                        {demo.role}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/60">
                    <div>
                      <p className="text-xs font-bold text-navy">{activeDemo.role} · {activeDemo.company}</p>
                      <p className="text-[10px] text-muted-foreground">Compatibility Breakdown</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime text-navy">
                      Strong Match
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-5xl font-heading font-bold text-navy tabular-nums tracking-tight">
                      {activeDemo.score}
                    </span>
                    <span className="text-xl text-muted-foreground font-medium">/100</span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2.5 mb-5 overflow-hidden p-0.5">
                    <div
                      style={{ width: `${activeDemo.score}%` }}
                      className="bg-gradient-to-r from-lime via-emerald-400 to-lime h-full rounded-full transition-all duration-500"
                    />
                  </div>

                  {/* Matched Keywords */}
                  <div className="space-y-1.5 mb-3.5">
                    <div className="text-[11px] font-bold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{activeDemo.matchedKeywords.length} Matched Skills & Keywords:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {activeDemo.matchedKeywords.map((kw) => (
                        <span key={kw} className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-medium">
                          ✓ {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Missing Keywords */}
                  <div className="space-y-1.5 mb-5">
                    <div className="text-[11px] font-bold text-amber-700 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{activeDemo.missingKeywords.length} Suggested Skill Additions:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {activeDemo.missingKeywords.map((kw) => (
                        <span key={kw} className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-medium">
                          + {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 1-Click Action */}
                  <button
                    onClick={() => setAuthModal({ open: true, mode: "signup" })}
                    className="w-full bg-navy text-lime hover:bg-navy/90 font-bold text-xs py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.99]"
                  >
                    <Sparkles className="w-3.5 h-3.5 fill-lime" />
                    <span>Scan Your Resume Free →</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ShortList Value Pillars Strip */}
        <section className="py-7 bg-white border-y border-border/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-left">
              <div className="flex items-center gap-3 justify-center md:justify-start">
                <div className="w-10 h-10 rounded-xl bg-lime/20 text-navy flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-navy">Instant AI Scan</h4>
                  <p className="text-[11px] text-muted-foreground">PDF & DOCX parsing</p>
                </div>
              </div>

              <div className="flex items-center gap-3 justify-center md:justify-start">
                <div className="w-10 h-10 rounded-xl bg-lime/20 text-navy flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-navy">0-100 ATS Score</h4>
                  <p className="text-[11px] text-muted-foreground">Keyword gap detection</p>
                </div>
              </div>

              <div className="flex items-center gap-3 justify-center md:justify-start">
                <div className="w-10 h-10 rounded-xl bg-lime/20 text-navy flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 fill-navy" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-navy">Tailored Cover Letters</h4>
                  <p className="text-[11px] text-muted-foreground">Clean PDF download</p>
                </div>
              </div>

              <div className="flex items-center gap-3 justify-center md:justify-start">
                <div className="w-10 h-10 rounded-xl bg-lime/20 text-navy flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-navy">Application Pipeline</h4>
                  <p className="text-[11px] text-muted-foreground">Track Draft to Offer</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* The Realistic Contrast: Before & After */}
        <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-navy bg-lime px-3 py-1 rounded-full">
              Why ShortList
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-navy mt-4 mb-4 tracking-tight">
              Applying blindly vs. applying with{" "}
              <span className="font-editorial italic font-normal">clarity</span>.
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Small adjustments in keywords and structure can make a meaningful difference when submitting job applications.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* The Manual Way */}
            <div className="bg-white border-2 border-border/80 rounded-3xl p-8 shadow-xs relative overflow-hidden">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/60">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold">
                  <XCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-navy">
                    Manual Job Applications
                  </h3>
                  <p className="text-xs text-muted-foreground">Time-consuming · Hard to tailor</p>
                </div>
              </div>

              <ul className="space-y-4 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  <span>Sending the same generic resume to multiple roles without specific tailoring.</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  <span>Unsure which important skills or keywords from the job posting are missing.</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  <span>Spending hours manually drafting cover letters from scratch for each position.</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  <span>Tracking job applications and notes across scattered files and spreadsheets.</span>
                </li>
              </ul>
            </div>

            {/* The ShortList Way */}
            <div className="bg-navy text-white rounded-3xl p-8 shadow-xl relative overflow-hidden border border-slate-800">
              <div className="absolute top-0 right-0 bg-lime text-navy text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                With ShortList
              </div>

              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <div className="w-10 h-10 rounded-2xl bg-lime text-navy flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-white">
                    Structured Application Workflow
                  </h3>
                  <p className="text-xs text-slate-400">Clear feedback · Fast tailoring</p>
                </div>
              </div>

              <ul className="space-y-4 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-lime shrink-0 mt-0.5" />
                  <span>Instant ATS compatibility scoring with specific keyword suggestions to add.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-lime shrink-0 mt-0.5" />
                  <span>Clear alignment analysis highlighting your strongest relevant experiences.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-lime shrink-0 mt-0.5" />
                  <span>Tailored cover letters generated from your real background in seconds.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-lime shrink-0 mt-0.5" />
                  <span>Organized pipeline to track your applications from Draft to Offer in one dashboard.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ShortList Core Tool Suite (Connected Modules) */}
        <section id="modules" className="py-20 sm:py-28 bg-white border-y border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-navy bg-lime px-3 py-1 rounded-full">
                Integrated Suite
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-navy mt-4 mb-4 tracking-tight">
                Everything in One Workspace
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground">
                All the tools you need to optimize and manage your job applications.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Module 1: ATS Scanner */}
              <div className="bg-white border border-border/70 rounded-3xl p-6 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 hover:border-navy/30 transition-all duration-300 group">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-navy text-lime flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                      <Zap className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-navy bg-lime/30 px-2.5 py-1 rounded-full border border-lime/50">
                      0-100 Score
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-navy mb-2">
                    ATS Resume Scanner
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                    Paste any job description to view an instant ATS score, keyword density breakdown, and matched vs missing skill highlights.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModal({ open: true, mode: "signup", returnTo: "/dashboard/ats-scanner" })}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-cream/70 hover:bg-lime/25 text-navy text-xs font-bold transition-all flex items-center justify-between group/btn cursor-pointer border border-border/40"
                >
                  <span>Explore ATS Scanner</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform text-navy" />
                </button>
              </div>

              {/* Module 2: Resume Vault */}
              <div className="bg-white border border-border/70 rounded-3xl p-6 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 hover:border-navy/30 transition-all duration-300 group">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-navy text-lime flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                      <FolderOpen className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-navy bg-lime/30 px-2.5 py-1 rounded-full border border-lime/50">
                      1-Page PDF
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-navy mb-2">
                    My Resumes Vault
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                    Store PDF & DOCX resumes with client-side text extraction, interactive section viewer, and clean 1-page PDF export.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModal({ open: true, mode: "signup", returnTo: "/dashboard/resumes" })}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-cream/70 hover:bg-lime/25 text-navy text-xs font-bold transition-all flex items-center justify-between group/btn cursor-pointer border border-border/40"
                >
                  <span>Manage Resumes</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform text-navy" />
                </button>
              </div>

              {/* Module 3: AI Cover Letter Suite */}
              <div className="bg-white border border-border/70 rounded-3xl p-6 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 hover:border-navy/30 transition-all duration-300 group">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-navy text-lime flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                      <Sparkles className="w-6 h-6 fill-lime" />
                    </div>
                    <span className="text-[10px] font-bold text-navy bg-lime/30 px-2.5 py-1 rounded-full border border-lime/50">
                      Anti-AI Tones
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-navy mb-2">
                    AI Cover Letters
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                    Generate role-tailored cover letters with 6 customizable tones (Humanized Natural, Metric-Heavy, Executive) and clean PDF export.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModal({ open: true, mode: "signup", returnTo: "/dashboard/cover-letters" })}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-cream/70 hover:bg-lime/25 text-navy text-xs font-bold transition-all flex items-center justify-between group/btn cursor-pointer border border-border/40"
                >
                  <span>Craft Cover Letter</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform text-navy" />
                </button>
              </div>

              {/* Module 4: Applications Tracker */}
              <div className="bg-white border border-border/70 rounded-3xl p-6 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 hover:border-navy/30 transition-all duration-300 group">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-navy text-lime flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-navy bg-lime/30 px-2.5 py-1 rounded-full border border-lime/50">
                      Follow-up Radar
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-navy mb-2">
                    Application Tracker
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                    Track your pipeline from Applied to Offer, monitor callback velocity, and generate 1-click polite follow-up emails.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModal({ open: true, mode: "signup", returnTo: "/dashboard/applications" })}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-cream/70 hover:bg-lime/25 text-navy text-xs font-bold transition-all flex items-center justify-between group/btn cursor-pointer border border-border/40"
                >
                  <span>Track Pipeline</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform text-navy" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-navy mb-3 tracking-tight">
              How It Works
            </h2>
            <p className="text-muted-foreground text-base">
              Three simple steps to prepare and optimize your application.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                icon: FileText,
                title: "1. Upload Your Resume",
                desc: "Drop your PDF or DOCX resume. ShortList extracts your experience and skills automatically.",
                step: "01",
              },
              {
                icon: BarChart3,
                title: "2. Paste the Target Job",
                desc: "Paste any job posting text. Our tool analyzes keyword alignment and section requirements.",
                step: "02",
              },
              {
                icon: Sparkles,
                title: "3. Review & Apply",
                desc: "Check your compatibility score, fill in missing skills, generate a cover letter, and apply.",
                step: "03",
              },
            ].map((item) => (
              <div key={item.step} className="text-center group bg-white p-7 rounded-3xl border border-border/60 hover:border-navy/30 transition-all shadow-2xs">
                <div className="relative inline-flex mb-6">
                  <div className="w-16 h-16 bg-navy text-lime rounded-2xl flex items-center justify-center group-hover:scale-105 transition-all duration-300 shadow-sm">
                    <item.icon className="h-7 w-7" />
                  </div>
                  <span className="absolute -top-2 -right-2 text-xs font-bold text-navy bg-lime w-6 h-6 rounded-full flex items-center justify-center shadow-xs">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-navy text-lg mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-16">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-navy bg-lime px-3 py-1 rounded-full">
              Simple Pricing
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-navy mt-4 mb-3 tracking-tight">
              Start Free, Upgrade When You Need More
            </h2>
            <p className="text-muted-foreground text-base">
              Transparent monthly pricing for active job hunters. Cancel anytime in 1 click.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
            {/* Free Plan */}
            <div className="bg-white border-2 border-border/80 rounded-3xl p-8 flex flex-col justify-between shadow-2xs hover:border-navy/30 transition-all">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading text-xl font-bold text-navy">
                    Free Plan
                  </h3>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    Forever Free
                  </span>
                </div>
                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-4xl font-heading font-bold text-navy">$0</span>
                  <span className="text-xs text-muted-foreground">/ month</span>
                </div>
                <p className="text-xs text-muted-foreground mb-6">
                  Great for getting started and running your first resume scans.
                </p>

                <div className="border-t border-border/60 pt-6 space-y-3 mb-8">
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>2 AI resume analyses</strong> per month</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>1 tailored cover letter</strong> per month</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Instant 0-100 ATS compatibility scoring</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Matched & missing keyword breakdown</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Unlimited resume vault storage (PDF & DOCX)</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Application pipeline tracker & custom notes</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setAuthModal({ open: true, mode: "signup" })}
                className="w-full py-3 px-4 rounded-xl border border-border bg-cream hover:bg-cream/80 text-navy font-bold text-xs transition-all duration-200 cursor-pointer text-center"
              >
                Get Started Free
              </button>
            </div>

            {/* Pro Plan */}
            <div className="bg-navy text-white rounded-3xl p-8 flex flex-col justify-between shadow-xl relative overflow-hidden border border-slate-800">
              <div className="absolute top-0 right-0 bg-lime text-navy text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                Most Popular
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading text-xl font-bold text-white">
                    Pro Plan
                  </h3>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-lime text-navy">
                    Monthly Plan
                  </span>
                </div>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-heading font-bold text-white">$9.99</span>
                  <span className="text-xs text-slate-300">/ month</span>
                </div>
                <p className="text-[11px] text-slate-400 mb-4">
                  Billed monthly · Cancel anytime
                </p>
                <p className="text-xs text-slate-300 mb-6">
                  For active job seekers who need continuous AI analyses, cover letters, and follow-up tools.
                </p>

                <div className="border-t border-white/10 pt-6 space-y-3 mb-8">
                  <div className="flex items-start gap-2.5 text-xs text-slate-100">
                    <Check className="w-4 h-4 text-lime shrink-0 mt-0.5" />
                    <span><strong>500 AI resume analyses</strong> per month</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-100">
                    <Check className="w-4 h-4 text-lime shrink-0 mt-0.5" />
                    <span><strong>500 tailored cover letters</strong> per month</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-100">
                    <Check className="w-4 h-4 text-lime shrink-0 mt-0.5" />
                    <span><strong>All 6 Anti-AI & Humanized Tones</strong> (Natural, Metric-Heavy, etc.)</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-100">
                    <Check className="w-4 h-4 text-lime shrink-0 mt-0.5" />
                    <span><strong>Application Velocity Telemetry & Interview Radar</strong></span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-100">
                    <Check className="w-4 h-4 text-lime shrink-0 mt-0.5" />
                    <span><strong>1-Click Polite Follow-Up Email Generator</strong></span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-100">
                    <Check className="w-4 h-4 text-lime shrink-0 mt-0.5" />
                    <span>Priority multi-tier AI processing (Ultra-low latency)</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setCheckoutModalOpen(true)}
                className="w-full py-3 px-4 rounded-xl bg-lime hover:bg-lime/90 text-navy font-bold text-xs transition-all duration-200 cursor-pointer text-center shadow-md active:scale-[0.99]"
              >
                Upgrade to Pro ($9.99/mo) →
              </button>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-20 sm:py-28 bg-white border-y border-border/60">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-navy bg-lime px-3 py-1 rounded-full">
                Got Questions?
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-navy mt-4 mb-2 tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-muted-foreground text-sm">
                Common questions about ShortList and how our tools work.
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={faq.q}
                    className="border border-border/80 rounded-2xl p-5 hover:border-navy/40 transition-all bg-cream/30"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqIndex(isOpen ? null : index)
                      }
                      className="w-full flex items-center justify-between text-left gap-4 cursor-pointer"
                    >
                      <span className="font-heading text-base font-bold text-navy">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-navy transition-transform duration-200 shrink-0 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-3 leading-relaxed border-t border-border/50 pt-3">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="py-20 sm:py-24 bg-navy text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-lime/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <span className="text-xs font-bold uppercase tracking-wider text-lime bg-white/10 px-3 py-1 rounded-full">
              Get Started Today
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold mt-4 mb-4 tracking-tight">
              Ready to Optimize Your Applications?
            </h2>
            <p className="text-white/70 text-base max-w-xl mx-auto mb-8 leading-relaxed">
              Scan your resume in seconds, boost your ATS score, and send tailored applications with confidence.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setAuthModal({ open: true, mode: "signup" })}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-bold h-12 px-8 rounded-xl transition-all duration-200 cursor-pointer shadow-lg active:scale-95"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCheckoutModalOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold h-12 px-8 rounded-xl transition-all duration-200 cursor-pointer border border-white/20"
              >
                Get Pro ($9.99/mo)
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/60 py-12 bg-cream text-xs text-muted-foreground">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img
                src="/shortlist-logo-removebg-preview.png"
                alt="ShortList"
                className="h-8 w-8"
              />
              <span className="font-heading font-bold text-navy text-sm">ShortList</span>
              <span className="text-[11px] text-muted-foreground">
                © {new Date().getFullYear()} ShortList AI. All rights reserved.
              </span>
            </div>
            <div className="flex items-center gap-6">
              <a href="#how-it-works" className="hover:text-navy transition-colors duration-200 cursor-pointer">
                How It Works
              </a>
              <a href="#pricing" className="hover:text-navy transition-colors duration-200 cursor-pointer">
                Pricing
              </a>
              <a href="#faq" className="hover:text-navy transition-colors duration-200 cursor-pointer">
                FAQ
              </a>
              <Link href="/terms" className="hover:text-navy transition-colors duration-200 cursor-pointer">
                Terms
              </Link>
              <Link href="/privacy" className="hover:text-navy transition-colors duration-200 cursor-pointer">
                Privacy
              </Link>
            </div>
          </div>
        </footer>
      </div>

      <AuthModal
        open={authModal.open}
        onClose={() => setAuthModal({ ...authModal, open: false })}
        initialMode={authModal.mode}
        returnTo={authModal.returnTo}
        onForgotPassword={() => {
          setAuthModal({ ...authModal, open: false });
          setResetPasswordOpen(true);
        }}
      />

      <ResetPasswordModal
        open={resetPasswordOpen}
        onClose={() => setResetPasswordOpen(false)}
      />

      <CheckoutModal
        open={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
      />
    </>
  );
}
