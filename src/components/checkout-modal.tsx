"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth-context";
import {
  Lock,
  CheckCircle2,
  Zap,
  ArrowRight,
  Loader2,
  CreditCard,
  Mail,
} from "lucide-react";

const plan = {
  name: "Pro",
  price: 9.99,
  period: "month",
  features: [
    "500 AI analyses per month",
    "500 tailored cover letters per month",
    "All 6 Anti-AI & Humanized Tones",
    "Application Velocity & Interview Radar",
    "1-Click Follow-Up Email Generator",
    "Priority AI processing (Ultra-low latency)",
  ],
};

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
}

export function CheckoutModal({ open, onClose }: CheckoutModalProps) {
  const { user } = useAuth();
  const [guestEmail, setGuestEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const emailToUse = user?.email || guestEmail.trim();

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!emailToUse) {
      setError("Please enter your email to proceed to checkout.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?._id || undefined,
          email: emailToUse,
          successUrl: `${window.location.origin}/payment-success?payment=success&session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${window.location.origin}/#pricing?payment=cancelled`,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create checkout session");
        setIsSubmitting(false);
        return;
      }

      // Redirect directly to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setError("Network error. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={isSubmitting ? undefined : onClose}>
      <DialogContent className="bg-white sm:max-w-md p-0 gap-0 overflow-hidden rounded-3xl border border-border/80 shadow-2xl">
        <div className="px-6 pt-6 pb-2 text-center">
          {/* Icon */}
          <div className="mx-auto mb-3 w-12 h-12 rounded-2xl bg-lime flex items-center justify-center shadow-xs">
            <Zap className="h-6 w-6 text-navy" />
          </div>

          <DialogTitle className="font-heading text-xl font-bold text-navy text-center">
            Upgrade to ShortList Pro
          </DialogTitle>

          <DialogDescription className="text-muted-foreground text-center text-xs mt-1">
            ${plan.price}/month · Cancel anytime with 1 click
          </DialogDescription>
        </div>

        {/* Feature Highlights Pills */}
        <div className="mx-6 bg-cream/70 rounded-2xl p-3.5 my-2 border border-border/50">
          <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-navy/85">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-lime shrink-0" />
              <span>500 AI Analyses/mo</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-lime shrink-0" />
              <span>500 Cover Letters/mo</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-lime shrink-0" />
              <span>6 Anti-AI Tones</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-lime shrink-0" />
              <span>Interview Radar</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleCheckout} className="px-6 pb-6 pt-2">
          {/* Email input for guest or account display */}
          {user ? (
            <div className="mb-4 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-slate-700">
              <Mail className="w-4 h-4 text-navy shrink-0" />
              <span className="truncate">
                Upgrading account: <strong>{user.email}</strong>
              </span>
            </div>
          ) : (
            <div className="mb-4 text-left">
              <label className="text-[11px] font-bold text-navy mb-1.5 block">
                Enter your email address for account receipt & Pro access:
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full h-11 pl-9 pr-3 text-xs text-navy border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-lime/40 bg-white"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs text-red-700 mb-4">
              {error}
            </div>
          )}

          {/* CTA Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-bold h-11 rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-70 shadow-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-navy" />
                Connecting to Stripe Checkout...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4 text-navy" />
                Continue to Stripe Checkout (${plan.price}/mo)
                <ArrowRight className="h-4 w-4 text-navy" />
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="h-3 w-3" />
            256-bit encrypted checkout powered by Stripe
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full text-center text-xs font-semibold text-muted-foreground hover:text-navy mt-3 py-1 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
