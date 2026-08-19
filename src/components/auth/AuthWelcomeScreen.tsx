"use client";

import { useEffect, useState } from "react";
import { Sparkles, Check, ArrowRight } from "lucide-react";

interface AuthWelcomeScreenProps {
  userName?: string;
  isNewUser?: boolean;
  onComplete?: () => void;
  message?: string;
}

export function AuthWelcomeScreen({
  userName = "Friend",
  isNewUser = false,
  onComplete,
  message,
}: AuthWelcomeScreenProps) {
  const [progressWidth, setProgressWidth] = useState(0);
  const [displayPercent, setDisplayPercent] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  const firstName = userName ? userName.trim().split(" ")[0] : "Friend";

  const phases = [
    { title: "Opening your workspace", subtitle: "Connecting to your profile" },
    { title: "Loading ATS scan history", subtitle: "Organizing your tailored resumes" },
    { title: "Ready to launch", subtitle: "Your applications are synced" },
  ];

  useEffect(() => {
    // 1. Trigger single smooth CSS transition to 100%
    const startTick = setTimeout(() => {
      setProgressWidth(100);
    }, 40);

    // 2. Smooth numeric counter from 0 to 100%
    const duration = 1600; // ms
    const startTime = performance.now();
    let animFrame: number;

    const updateCounter = (now: number) => {
      const elapsed = now - startTime;
      const progressRatio = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progressRatio, 3);
      const currentVal = Math.round(eased * 100);
      setDisplayPercent(currentVal);

      if (currentVal >= 35 && currentVal < 75) {
        setActiveStep(1);
      } else if (currentVal >= 75) {
        setActiveStep(2);
      }

      if (progressRatio < 1) {
        animFrame = requestAnimationFrame(updateCounter);
      }
    };

    animFrame = requestAnimationFrame(updateCounter);

    // 3. Complete handler after animation finishes
    const finishTimer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 1800);

    return () => {
      clearTimeout(startTick);
      clearTimeout(finishTimer);
      cancelAnimationFrame(animFrame);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[9999] bg-[#F7F6F2] flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden select-none animate-in fade-in duration-300">
      {/* Subtle organic background gradients */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-lime/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-amber-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/60 rounded-full blur-2xl pointer-events-none" />

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-lg mx-auto flex flex-col items-center text-center">
        
        {/* Bespoke Editorial Illustration: Resume & ATS Matching */}
        <div className="relative w-64 h-56 mb-5 flex items-center justify-center">
          {/* Ambient shadow underneath */}
          <div className="absolute bottom-2 w-48 h-6 bg-navy/5 rounded-full blur-md" />

          {/* Background Card (Job Description Blueprint) */}
          <div className="absolute -left-2 top-6 w-44 h-48 bg-white border border-border/80 rounded-2xl shadow-sm rotate-[-8deg] p-3 transition-transform duration-700">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-2.5 h-2.5 rounded-full bg-navy/20" />
              <div className="w-12 h-2 rounded-full bg-navy/10" />
            </div>
            <div className="space-y-1.5 opacity-40">
              <div className="w-full h-1.5 rounded-full bg-navy/20" />
              <div className="w-5/6 h-1.5 rounded-full bg-navy/20" />
              <div className="w-4/6 h-1.5 rounded-full bg-navy/20" />
              <div className="w-full h-1.5 rounded-full bg-navy/20" />
            </div>
          </div>

          {/* Foreground Card (Optimized Resume) */}
          <div className="relative z-10 w-48 h-52 bg-white border border-navy/10 rounded-2xl shadow-xl rotate-[3deg] p-4 flex flex-col justify-between overflow-hidden">
            {/* Animated Laser Scanning Beam */}
            <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-lime to-transparent shadow-[0_0_10px_#B7F34A] animate-[scan_2s_ease-in-out_infinite]" />

            {/* Resume Header */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-navy text-lime font-heading font-bold text-xs flex items-center justify-center">
                    {firstName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="w-14 h-2 rounded-full bg-navy" />
                    <div className="w-8 h-1.5 rounded-full bg-navy/30 mt-1" />
                  </div>
                </div>
                <div className="w-4 h-4 rounded-full bg-lime/30 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-navy stroke-[3]" />
                </div>
              </div>

              {/* Resume Body Lines */}
              <div className="space-y-2 mt-3">
                <div className="w-full h-1.5 rounded-full bg-navy/15" />
                <div className="w-11/12 h-1.5 rounded-full bg-navy/15" />
                <div className="w-4/5 h-1.5 rounded-full bg-navy/15" />
              </div>
            </div>

            {/* Resume Bottom Mini Pills */}
            <div className="flex items-center gap-1.5 pt-2 border-t border-border/50">
              <span className="px-2 py-0.5 rounded-md bg-cream text-[9px] font-semibold text-navy">
                ATS Ready
              </span>
              <span className="px-2 py-0.5 rounded-md bg-lime/30 text-[9px] font-bold text-navy">
                98% Match
              </span>
            </div>
          </div>

          {/* Floating Badge 1: Top Right Score */}
          <div className="absolute -top-1 -right-3 z-20 bg-navy text-white px-3 py-1.5 rounded-xl shadow-lg border border-white/20 flex items-center gap-1.5 animate-bounce duration-[2500ms]">
            <Sparkles className="w-3.5 h-3.5 text-lime" />
            <span className="text-xs font-heading font-bold text-lime">98% Match</span>
          </div>

          {/* Floating Badge 2: Bottom Left Keyword Badge */}
          <div className="absolute -bottom-2 -left-3 z-20 bg-white border border-border/80 px-2.5 py-1 rounded-lg shadow-md flex items-center gap-1 text-[11px] font-medium text-navy">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Shortlisted ✨</span>
          </div>
        </div>

        {/* Editorial Greeting */}
        <div className="space-y-2 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-border/60 text-navy shadow-xs">
            <span className="w-2 h-2 rounded-full bg-lime border border-navy/20" />
            {isNewUser ? "Welcome to ShortList" : "ShortList Workspace"}
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy tracking-tight">
            {isNewUser ? (
              <>
                Let&apos;s get you hired,{" "}
                <span className="font-editorial font-normal italic text-navy/90">
                  {firstName}
                </span>
                !
              </>
            ) : (
              <>
                Welcome back,{" "}
                <span className="font-editorial font-normal italic text-navy/90">
                  {firstName}
                </span>
                !
              </>
            )}
          </h1>

          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            {message || phases[activeStep]?.subtitle || "Setting up your applications & ATS optimizer..."}
          </p>
        </div>

        {/* Refined Progress Bar */}
        <div className="w-full max-w-xs space-y-2 bg-white p-3 rounded-2xl border border-border/60 shadow-sm">
          <div className="flex justify-between items-center text-xs font-medium text-navy/80 px-1">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-lime animate-ping" />
              {phases[activeStep]?.title}
            </span>
            <span className="font-mono text-xs font-bold text-navy">{displayPercent}%</span>
          </div>

          <div className="w-full h-2 bg-cream rounded-full overflow-hidden p-0.5 border border-border/50">
            <div
              className="h-full bg-lime rounded-full transition-[width] duration-[1600ms] ease-out shadow-xs"
              style={{ width: `${progressWidth}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
