"use client";

import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { Lock, ArrowRight, Zap } from "lucide-react";

interface UpgradePromptProps {
  feature: "analysis" | "coverLetter";
  remaining?: number;
}

export function UpgradePrompt({ feature, remaining }: UpgradePromptProps) {
  const [showAuth, setShowAuth] = useState(false);

  return (
    <>
      <div className="bg-white rounded-xl border border-border/50 p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-navy/5 flex items-center justify-center mx-auto mb-4">
          <Lock className="h-6 w-6 text-navy/40" />
        </div>
        <h3 className="font-heading text-lg font-bold text-navy mb-2">
          {remaining === 0
            ? "Monthly limit reached"
            : "Upgrade to Pro"}
        </h3>
        <p className="text-sm text-muted-foreground mb-4 max-w-sm mx-auto">
          {remaining === 0 ? (
            <>
              You&apos;ve used all your free{" "}
              {feature === "analysis" ? "analyses" : "cover letters"} this
              month. Upgrade to Pro for unlimited access.
            </>
          ) : (
            <>
              {feature === "analysis"
                ? "AI resume analysis"
                : "Cover letter generation"}{" "}
              is a Pro feature. Upgrade to unlock unlimited access.
            </>
          )}
        </p>
        <a
          href="/#pricing"
          className="inline-flex items-center gap-2 bg-lime text-navy hover:bg-lime/90 font-semibold h-11 px-6 text-sm rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
        >
          <Zap className="h-4 w-4" />
          Get Pro — $9.99 / month
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </>
  );
}
