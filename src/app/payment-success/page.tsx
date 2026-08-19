"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "@/lib/auth-context";
import { CheckCircle2, ArrowRight, Loader2, Zap, FileText } from "lucide-react";

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser, setUserPlan } = useAuth();
  const [countdown, setCountdown] = useState(3);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState("");
  const [confirmedUserEmail, setConfirmedUserEmail] = useState("");
  const hasProcessed = useRef(false);

  const paymentStatus = searchParams.get("payment");
  const sessionId = searchParams.get("session_id");

  // Claim guest session or activate Pro plan
  useEffect(() => {
    if (paymentStatus === "success" && !hasProcessed.current) {
      hasProcessed.current = true;

      const claimProAccess = async () => {
        setIsAuthenticating(true);
        setAuthError("");

        try {
          if (sessionId) {
            // Claim guest checkout session from Stripe
            const res = await fetch("/api/stripe/guest-claim", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ sessionId }),
            });

            if (res.ok) {
              const data = await res.json();
              if (data.token) {
                // Set cookie on client document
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
            } else {
              console.warn("Guest claim failed, trying fallback update");
            }
          }

          // If user context exists, ensure plan is set to pro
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
              console.error("Update plan fallback error:", e);
            }
          }
        } catch (err) {
          console.error("Error during Pro access claim:", err);
        } finally {
          setIsAuthenticating(false);
        }
      };

      claimProAccess();
    } else if (paymentStatus !== "success") {
      router.replace("/dashboard");
    }
  }, [paymentStatus, sessionId, user, setUserPlan, refreshUser, router]);

  // Countdown timer only runs AFTER authentication is complete
  useEffect(() => {
    if (paymentStatus !== "success" || isAuthenticating) return;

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
  }, [paymentStatus, isAuthenticating]);

  // Perform clean window redirect to /dashboard once countdown reaches 0
  useEffect(() => {
    if (countdown === 0 && paymentStatus === "success" && !isAuthenticating) {
      window.location.href = "/dashboard";
    }
  }, [countdown, paymentStatus, isAuthenticating]);

  if (paymentStatus !== "success") {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 text-navy animate-spin" />
      </div>
    );
  }

  return (
    <div className="px-4 py-8 max-w-4xl mx-auto">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-5 shadow-xs">
          <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-navy mb-2">
          Welcome to ShortList Pro!
        </h1>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          {isAuthenticating
            ? "Creating your Pro workspace and authenticating your account..."
            : `Your payment was successful and your Pro membership is now active${confirmedUserEmail ? ` for ${confirmedUserEmail}` : ""}!`}
        </p>
      </div>

      {/* Benefits Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-border/60 p-5 text-center shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mx-auto mb-3">
            <Zap className="h-5 w-5 text-amber-500" />
          </div>
          <p className="text-sm font-bold text-navy mb-1">500 AI Analyses</p>
          <p className="text-xs text-muted-foreground">Monthly quota</p>
        </div>
        <div className="bg-white rounded-2xl border border-border/60 p-5 text-center shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-lime/25 flex items-center justify-center mx-auto mb-3">
            <Zap className="h-5 w-5 text-navy" />
          </div>
          <p className="text-sm font-bold text-navy mb-1">500 Cover Letters</p>
          <p className="text-xs text-muted-foreground">Monthly quota</p>
        </div>
        <div className="bg-white rounded-2xl border border-border/60 p-5 text-center shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
            <FileText className="h-5 w-5 text-blue-500" />
          </div>
          <p className="text-sm font-bold text-navy mb-1">6 Anti-AI Tones</p>
          <p className="text-xs text-muted-foreground">Humanized writing</p>
        </div>
        <div className="bg-white rounded-2xl border border-border/60 p-5 text-center shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center mx-auto mb-3">
            <Zap className="h-5 w-5 text-purple-500" />
          </div>
          <p className="text-sm font-bold text-navy mb-1">Interview Radar</p>
          <p className="text-xs text-muted-foreground">Follow-Up generator</p>
        </div>
      </div>

      {/* Redirect Card */}
      <div className="max-w-md mx-auto bg-white rounded-3xl border border-border/80 p-6 text-center shadow-sm">
        {isAuthenticating ? (
          <div className="flex flex-col items-center justify-center py-4 gap-3">
            <Loader2 className="h-8 w-8 text-navy animate-spin" />
            <p className="text-xs font-semibold text-navy">
              Setting up your Pro credentials and workspace...
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs text-navy font-medium mb-4">
              Entering your Pro workspace in{" "}
              <span className="font-bold text-navy bg-lime/40 px-2 py-0.5 rounded-md">
                {countdown}s
              </span>
            </p>
            <button
              onClick={() => {
                window.location.href = "/dashboard";
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-bold h-11 px-6 rounded-xl transition-all duration-200 cursor-pointer shadow-xs"
            >
              Enter Pro Dashboard Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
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
