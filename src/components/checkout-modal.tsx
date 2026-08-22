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
  Mail,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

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

const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
}

export function CheckoutModal({ open, onClose }: CheckoutModalProps) {
  const { user } = useAuth();
  const [guestEmail, setGuestEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [scriptFailed, setScriptFailed] = useState(false);

  const emailToUse = user?.email || guestEmail.trim();

  // Validate email before PayPal proceeds
  const validateEmail = (): boolean => {
    if (user?.email) return true;

    if (!guestEmail.trim()) {
      setError("Please enter your email address first before paying with PayPal.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(guestEmail.trim())) {
      setError("Please enter a valid email address (e.g. name@company.com).");
      return false;
    }

    setError("");
    return true;
  };

  // PayPal Create Order callback
  const handlePayPalCreateOrder = async () => {
    const valid = validateEmail();
    if (!valid) {
      throw new Error("Email validation failed");
    }

    const res = await fetch("/api/paypal/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailToUse }),
    });

    const data = await res.json();

    if (!res.ok || !data.id) {
      const msg = data.error || "Failed to initialize PayPal transaction.";
      setError(msg);
      throw new Error(msg);
    }

    return data.id;
  };

  // PayPal Capture Order callback
  const handlePayPalApprove = async (data: { orderID: string }) => {
    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/paypal/capture-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderID: data.orderID, email: emailToUse }),
      });

      const result = await res.json();

      if (res.ok && result.status === "COMPLETED") {
        if (result.token) {
          document.cookie = `session=${result.token}; path=/; max-age=2592000; SameSite=Lax`;
          try {
            localStorage.setItem("session_token", result.token);
          } catch {}
        }
        window.location.href = `/payment-success?payment=success${
          result.token ? `&token=${result.token}` : ""
        }${emailToUse ? `&email=${encodeURIComponent(emailToUse)}` : ""}`;
      } else {
        setError(result.error || "Payment capture failed. Please try again.");
        setIsSubmitting(false);
      }
    } catch {
      setError("Network error during payment verification.");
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
            ${plan.price}/month · Lifetime Access · Instant Setup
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

        <div className="px-6 pb-6 pt-2">
          {/* Email input for guest or account display */}
          {user ? (
            <div className="mb-3 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-slate-700">
              <Mail className="w-4 h-4 text-navy shrink-0" />
              <span className="truncate">
                Upgrading account: <strong>{user.email}</strong>
              </span>
            </div>
          ) : (
            <div className="mb-3 text-left">
              <label className="text-[11px] font-bold text-navy mb-1.5 block">
                Enter your email address for account receipt & Pro access:
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => {
                    setGuestEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="name@company.com"
                  className={`w-full h-11 pl-9 pr-3 text-xs text-navy border rounded-xl focus:outline-none focus:ring-2 bg-white transition-colors duration-200 ${
                    error
                      ? "border-red-400 focus:ring-red-200"
                      : "border-border/80 focus:ring-lime/40"
                  }`}
                />
              </div>
            </div>
          )}

          {/* Inline Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 mb-3 flex items-start gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="font-semibold">{error}</span>
            </div>
          )}

          {/* PayPal Checkout Section */}
          <div className="min-h-[110px]">
            {scriptFailed ? (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-900 mb-3 space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-950">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>PayPal Script Blocked</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  1. Turn OFF your AdBlocker / Brave Shields for <code>localhost</code>.<br />
                  2. Verify your PayPal <strong>Client ID</strong> in <code>.env.local</code>.
                </p>
              </div>
            ) : PAYPAL_CLIENT_ID ? (
              <PayPalScriptProvider
                options={{
                  clientId: PAYPAL_CLIENT_ID,
                  currency: "USD",
                  intent: "capture",
                }}
              >
                <PayPalButtons
                  style={{
                    layout: "vertical",
                    color: "gold",
                    shape: "rect",
                    label: "pay",
                    height: 44,
                  }}
                  disabled={isSubmitting}
                  onClick={(_data, actions) => {
                    if (!validateEmail()) {
                      return actions.reject();
                    }
                    return actions.resolve();
                  }}
                  createOrder={handlePayPalCreateOrder}
                  onApprove={handlePayPalApprove}
                  onError={(err) => {
                    console.error("PayPal Smart Button Error:", err);
                    if (!error) {
                      setError("PayPal encountered an issue. Check AdBlocker or Client ID.");
                    }
                  }}
                />
              </PayPalScriptProvider>
            ) : (
              <div className="text-xs text-red-600 text-center py-4 bg-red-50 rounded-xl">
                PayPal Client ID missing. Please check <code>.env.local</code>.
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="h-3 w-3" />
            256-bit encrypted PayPal checkout · Cancel anytime
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full text-center text-xs font-semibold text-muted-foreground hover:text-navy mt-3 py-1 transition-colors duration-200 cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
