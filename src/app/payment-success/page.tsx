"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  CheckCircle2,
  ArrowRight,
  Loader2,
  Zap,
  FileText,
  Sparkles,
  Copy,
  Check,
  Target,
  ShieldCheck,
  RotateCw,
  Sliders,
} from "lucide-react";

// Anti-AI Tone Demo Data for Interactive Tester
const PRO_TONES = [
  {
    id: "executive",
    name: "Executive Direct",
    badge: "Bypass AI 99%",
    sample:
      "As a Senior Product Lead, I spearheaded a 42% increase in ARR by streamlining cross-functional engineering pods and prioritizing high-impact feature roadmaps.",
  },
  {
    id: "humanized",
    name: "Humanized Natural",
    badge: "100% Natural Flow",
    sample:
      "What drives my work in product design is building tools people actually love using. In my last role, I worked closely with customers to rebuild our core workspace.",
  },
  {
    id: "bold",
    name: "Bold High-Impact",
    badge: "Standout Persona",
    sample:
      "I don't just optimize code—I transform software delivery pipelines. I engineered a zero-downtime microservices system that scaled to 2M active daily sessions.",
  },
  {
    id: "technical",
    name: "Tech Specialist",
    badge: "Deep Expertise",
    sample:
      "Architected distributed Next.js 15 SSR apps integrated with Convex serverless backends, optimizing P99 API latencies down to 45ms across global edge caches.",
  },
];

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser, setUserPlan } = useAuth();
  const [countdown, setCountdown] = useState(8);
  const [isPaused, setIsPaused] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [confirmedUserEmail, setConfirmedUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<"features" | "launchpad" | "tester">("tester");
  const [selectedTone, setSelectedTone] = useState(PRO_TONES[0]);
  const [isHoloActive, setIsHoloActive] = useState(false);

  const hasProcessed = useRef(false);
  const confettiFired = useRef(false);

  const paymentStatus = searchParams.get("payment");
  const sessionId = searchParams.get("session_id");
  const emailParam = searchParams.get("email");
  const tokenParam = searchParams.get("token");

  const displayEmail = user?.email || confirmedUserEmail || emailParam || "Pro Member";

  // Trigger HTML5 Canvas Confetti Burst
  const triggerConfetti = () => {
    confettiFired.current = true;

    const canvas = document.getElementById("confetti-canvas") as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#B7F34A", "#14213D", "#3B82F6", "#EC4899", "#F59E0B", "#10B981", "#8B5CF6"];
    const particles = Array.from({ length: 150 }).map(() => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 160,
      y: canvas.height * 0.35 + (Math.random() - 0.5) * 80,
      size: Math.random() * 10 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 20,
      vy: (Math.random() - 0.85) * 20,
      rotation: Math.random() * 360,
      vr: (Math.random() - 0.5) * 14,
      opacity: 1,
    }));

    const startTime = Date.now();
    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const elapsed = Date.now() - startTime;

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.3; // gravity
        p.rotation += p.vr;
        p.opacity = Math.max(0, 1 - elapsed / 4500);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      if (elapsed < 4500) {
        requestAnimationFrame(animate);
      }
    }

    animate();
  };

  // Claim guest session or activate Pro plan
  useEffect(() => {
    if (paymentStatus === "success" && !hasProcessed.current) {
      hasProcessed.current = true;

      const claimProAccess = async () => {
        setIsAuthenticating(true);

        try {
          if (tokenParam) {
            document.cookie = `session=${tokenParam}; path=/; max-age=2592000; SameSite=Lax`;
            try {
              localStorage.setItem("session_token", tokenParam);
            } catch {}

            try {
              await fetch("/api/user/update-plan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ plan: "pro" }),
              });
            } catch {}

            setUserPlan("pro");
            await refreshUser();
          } else if (emailParam) {
            const res = await fetch("/api/lemonsqueezy/claim", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ email: emailParam }),
            });

            if (res.ok) {
              const data = await res.json();
              if (data.token) {
                document.cookie = `session=${data.token}; path=/; max-age=2592000; SameSite=Lax`;
                try {
                  localStorage.setItem("session_token", data.token);
                } catch {}
              }

              if (data.user) {
                setConfirmedUserEmail(data.user.email);
                if (data.user._id) {
                  localStorage.setItem(`pro_plan_${data.user._id}`, "true");
                }
                setUserPlan("pro");
                await refreshUser();
              }
            }
          } else if (sessionId) {
            const res = await fetch("/api/stripe/guest-claim", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ sessionId }),
            });

            if (res.ok) {
              const data = await res.json();
              if (data.token) {
                document.cookie = `session=${data.token}; path=/; max-age=2592000; SameSite=Lax`;
                try {
                  localStorage.setItem("session_token", data.token);
                } catch {}
              }

              if (data.user) {
                setConfirmedUserEmail(data.user.email);
                if (data.user._id) {
                  localStorage.setItem(`pro_plan_${data.user._id}`, "true");
                }
                setUserPlan("pro");
                await refreshUser();
              }
            }
          }

          if (user) {
            const cacheKey = `pro_plan_${user._id}`;
            localStorage.setItem(cacheKey, "true");
            setUserPlan("pro");
            setConfirmedUserEmail(user.email);

            try {
              await fetch("/api/user/update-plan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ plan: "pro" }),
              });
              await refreshUser();
            } catch (e) {
              console.error("Update plan error:", e);
            }
          }
        } catch (err) {
          console.error("Error during Pro access claim:", err);
        } finally {
          setIsAuthenticating(false);
          setTimeout(() => triggerConfetti(), 150);
        }
      };

      claimProAccess();
    } else if (paymentStatus !== "success") {
      router.replace("/dashboard");
    }
  }, [paymentStatus, sessionId, user, setUserPlan, refreshUser, router, emailParam, tokenParam]);

  // Auto-redirect timer
  useEffect(() => {
    if (paymentStatus !== "success" || isAuthenticating || isPaused) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [paymentStatus, isAuthenticating, isPaused]);

  useEffect(() => {
    if (countdown === 0 && paymentStatus === "success" && !isAuthenticating && !isPaused) {
      window.location.href = "/dashboard";
    }
  }, [countdown, paymentStatus, isAuthenticating, isPaused]);

  if (paymentStatus !== "success") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 text-navy animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-cream/60 py-10 px-4 sm:px-6 lg:px-8 overflow-hidden font-sans select-none">
      {/* Canvas Confetti Layer */}
      <canvas
        id="confetti-canvas"
        className="pointer-events-none fixed inset-0 z-50 w-full h-full"
      />

      <div className="max-w-4xl mx-auto space-y-6 relative z-10">
        {/* Header Badge & Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-navy text-lime text-xs font-bold uppercase tracking-wider shadow-md">
            <Sparkles className="w-4 h-4 text-lime" />
            <span>Official VIP Pro Pass Activated</span>
          </div>

          <h1 className="font-heading text-4xl sm:text-5xl font-black text-navy tracking-tight">
            Welcome to <span className="text-lime bg-navy px-3 py-1 rounded-2xl inline-block shadow-sm">ShortList Pro</span>
          </h1>

          <p className="text-navy/70 text-sm sm:text-base max-w-xl mx-auto font-medium">
            {isAuthenticating ? (
              <span className="flex items-center justify-center gap-2 text-navy">
                <Loader2 className="w-4 h-4 animate-spin text-navy" />
                Setting up your Pro workspace & initializing quotas...
              </span>
            ) : (
              <span>
                Your payment was successful! Your 500 monthly AI credits & cover letters have been provisioned for{" "}
                <strong className="text-navy underline decoration-lime decoration-2 underline-offset-4">
                  {displayEmail}
                </strong>
              </span>
            )}
          </p>
        </div>

        {/* 3D Interactive VIP Membership Pass Card */}
        <div
          onClick={() => setIsHoloActive(!isHoloActive)}
          className={`relative group bg-navy text-white rounded-3xl p-6 sm:p-8 shadow-2xl border transition-all duration-300 cursor-pointer overflow-hidden transform hover:scale-[1.01] ${
            isHoloActive
              ? "border-lime shadow-lime/20 ring-2 ring-lime/50"
              : "border-navy/20 hover:border-lime/40"
          }`}
        >
          {/* Holographic Particle Effects */}
          <div
            className={`absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 rounded-full blur-3xl transition-all duration-500 ${
              isHoloActive ? "bg-lime/40 animate-pulse" : "bg-lime/20 group-hover:bg-lime/30"
            }`}
          />
          <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl" />

          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-lime text-xs font-bold uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Pro Lifetime Member</span>
                {isHoloActive && (
                  <span className="text-[10px] bg-lime text-navy px-2 py-0.5 rounded-full font-black animate-in fade-in">
                    SHINE MODE ✨
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-bold font-heading text-white tracking-wide flex items-center gap-2">
                ShortList AI Pro Suite
              </h2>
            </div>

            <div className="flex flex-col sm:items-end gap-2 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 w-full sm:w-auto">
              <span className="text-[11px] font-semibold text-white/80 uppercase tracking-wider">
                Monthly AI Quota
              </span>
              <span className="text-2xl font-black text-lime">500 / 500 Credits</span>
              <span className="text-[10px] text-emerald-300 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Auto-refreshes monthly
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/60">
            <span>💡 Click card to toggle Holographic Mode</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerConfetti();
              }}
              className="inline-flex items-center gap-1 text-lime font-bold hover:underline cursor-pointer"
            >
              <RotateCw className="w-3 h-3" /> Replay Confetti
            </button>
          </div>
        </div>

        {/* Interactive Content Navigation Tabs */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-1.5 border border-border/80 shadow-xs flex items-center justify-center gap-2 max-w-md mx-auto">
          <button
            onClick={() => setActiveTab("tester")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              activeTab === "tester"
                ? "bg-navy text-lime shadow-sm"
                : "text-navy/70 hover:text-navy hover:bg-slate-100"
            }`}
          >
            🔥 Anti-AI Tone Tester
          </button>
          <button
            onClick={() => setActiveTab("features")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              activeTab === "features"
                ? "bg-navy text-lime shadow-sm"
                : "text-navy/70 hover:text-navy hover:bg-slate-100"
            }`}
          >
            Unlocked Benefits
          </button>
          <button
            onClick={() => setActiveTab("launchpad")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              activeTab === "launchpad"
                ? "bg-navy text-lime shadow-sm"
                : "text-navy/70 hover:text-navy hover:bg-slate-100"
            }`}
          >
            Quick Launchpad
          </button>
        </div>

        {/* Tab 1: Interactive Anti-AI Tone Tester Widget */}
        {activeTab === "tester" && (
          <div className="bg-white rounded-3xl border border-border/80 p-6 sm:p-8 shadow-md space-y-5 animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-navy bg-lime/40 px-2.5 py-1 rounded-full">
                  Interactive Pro Feature Tester
                </span>
                <h3 className="text-xl font-bold text-navy mt-1.5 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-navy" />
                  Test Your Unlocked Anti-AI Tones
                </h3>
              </div>
              <span className="text-xs text-muted-foreground">
                Click any tone below to morph sample AI output live:
              </span>
            </div>

            {/* Tone Selector Chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRO_TONES.map((tone) => (
                <button
                  key={tone.id}
                  onClick={() => setSelectedTone(tone)}
                  className={`p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                    selectedTone.id === tone.id
                      ? "bg-navy text-white border-navy shadow-md ring-2 ring-lime/50 scale-[1.02]"
                      : "bg-slate-50 text-navy border-slate-200 hover:border-navy/40 hover:bg-slate-100"
                  }`}
                >
                  <div className="text-xs font-bold">{tone.name}</div>
                  <div
                    className={`text-[10px] mt-1 font-semibold ${
                      selectedTone.id === tone.id ? "text-lime" : "text-emerald-600"
                    }`}
                  >
                    {tone.badge}
                  </div>
                </button>
              ))}
            </div>

            {/* Live Morphing Output Preview Box */}
            <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 relative overflow-hidden group">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 font-mono">
                <span>PREVIEW MODE: {selectedTone.name.toUpperCase()}</span>
                <span className="text-lime font-bold">{selectedTone.badge}</span>
              </div>
              <p className="text-sm font-serif leading-relaxed text-slate-200 animate-in fade-in duration-300">
                &ldquo;{selectedTone.sample}&rdquo;
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Bento Grid Unlocked Benefits */}
        {activeTab === "features" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-white rounded-3xl border border-border/80 p-5 text-left shadow-sm hover:shadow-md hover:scale-[1.02] hover:border-lime/60 transition-all duration-200 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="h-6 w-6 text-amber-500" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                500 Credits/mo
              </span>
              <p className="text-base font-bold text-navy mt-2 mb-1">AI Resume Analyses</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Instant ATS match scoring, missing keyword detection & live breakdown.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-border/80 p-5 text-left shadow-sm hover:shadow-md hover:scale-[1.02] hover:border-lime/60 transition-all duration-200 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-lime/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <FileText className="h-6 w-6 text-navy" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-navy bg-lime/40 px-2 py-0.5 rounded-full">
                500 Generations/mo
              </span>
              <p className="text-base font-bold text-navy mt-2 mb-1">Tailored Cover Letters</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Job-specific cover letters tailored perfectly to employer requirements.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-border/80 p-5 text-left shadow-sm hover:shadow-md hover:scale-[1.02] hover:border-lime/60 transition-all duration-200 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Sparkles className="h-6 w-6 text-blue-500" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                All 6 Tones
              </span>
              <p className="text-base font-bold text-navy mt-2 mb-1">Anti-AI & Humanized</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Humanized tones designed to bypass AI detectors and sound natural.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-border/80 p-5 text-left shadow-sm hover:shadow-md hover:scale-[1.02] hover:border-lime/60 transition-all duration-200 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Target className="h-6 w-6 text-purple-500" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                Interview Radar
              </span>
              <p className="text-base font-bold text-navy mt-2 mb-1">1-Click Follow-Up</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Automated follow-up emails to recruiters to boost interview callbacks.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Quick Launchpad */}
        {activeTab === "launchpad" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => (window.location.href = "/dashboard/ats-scanner")}
              className="bg-white rounded-3xl border border-border/80 p-6 text-left hover:border-navy hover:scale-[1.02] hover:shadow-lg transition-all duration-200 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-navy text-lime flex items-center justify-center mb-4 font-bold">
                  1
                </div>
                <h3 className="text-lg font-bold text-navy group-hover:text-blue-600 transition-colors">
                  ATS Resume Matcher
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Upload your resume & target job description to get instant optimization scores.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-navy group-hover:gap-2 transition-all">
                <span>Start ATS Scan</span>
                <ArrowRight className="w-4 h-4 text-lime" />
              </div>
            </button>

            <button
              onClick={() => (window.location.href = "/dashboard/cover-letters")}
              className="bg-white rounded-3xl border border-border/80 p-6 text-left hover:border-navy hover:scale-[1.02] hover:shadow-lg transition-all duration-200 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-navy text-lime flex items-center justify-center mb-4 font-bold">
                  2
                </div>
                <h3 className="text-lg font-bold text-navy group-hover:text-blue-600 transition-colors">
                  AI Cover Letter Studio
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Generate humanized, anti-AI cover letters tailored to your target company.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-navy group-hover:gap-2 transition-all">
                <span>Generate Cover Letter</span>
                <ArrowRight className="w-4 h-4 text-lime" />
              </div>
            </button>

            <button
              onClick={() => (window.location.href = "/dashboard/applications")}
              className="bg-white rounded-3xl border border-border/80 p-6 text-left hover:border-navy hover:scale-[1.02] hover:shadow-lg transition-all duration-200 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-navy text-lime flex items-center justify-center mb-4 font-bold">
                  3
                </div>
                <h3 className="text-lg font-bold text-navy group-hover:text-blue-600 transition-colors">
                  Interview Follow-Up Radar
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Track your job applications and auto-generate follow-up emails to recruiters.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-navy group-hover:gap-2 transition-all">
                <span>Track Applications</span>
                <ArrowRight className="w-4 h-4 text-lime" />
              </div>
            </button>
          </div>
        )}

        {/* Workspace Redirection Control Card */}
        <div className="bg-white rounded-3xl border border-border/80 p-6 sm:p-8 text-center shadow-lg relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-lime via-navy to-lime" />

          {isAuthenticating ? (
            <div className="flex flex-col items-center justify-center py-6 gap-3">
              <Loader2 className="h-8 w-8 text-navy animate-spin" />
              <p className="text-xs font-semibold text-navy">
                Activating your Pro membership and workspace...
              </p>
            </div>
          ) : user ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3 text-xs text-navy font-medium">
                <span>
                  Auto-redirecting to dashboard in{" "}
                  <span className="font-extrabold text-navy bg-lime px-2.5 py-1 rounded-lg">
                    {countdown}s
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsPaused(!isPaused)}
                  className="text-[11px] underline text-muted-foreground hover:text-navy cursor-pointer font-semibold transition-colors duration-200"
                >
                  {isPaused ? "Resume auto-redirect" : "Pause timer"}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = "/dashboard";
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-bold h-12 px-6 rounded-2xl transition-all duration-200 cursor-pointer shadow-md text-sm hover:scale-[1.02]"
                >
                  Enter Pro Dashboard Now
                  <ArrowRight className="h-4 w-4 text-navy" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-navy font-medium">
                Click below to sign in and access all your unlocked Pro features:
              </p>
              <button
                type="button"
                onClick={() => {
                  window.location.href = "/?signin=true&returnTo=/dashboard";
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-bold h-12 px-8 rounded-2xl transition-all duration-200 cursor-pointer shadow-md text-sm hover:scale-[1.02]"
              >
                Sign In to Pro Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 text-navy animate-spin" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
