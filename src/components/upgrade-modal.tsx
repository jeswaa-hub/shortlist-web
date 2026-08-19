"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Lock, CheckCircle2, Zap, ArrowRight } from "lucide-react";
import { CheckoutModal } from "@/components/checkout-modal";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  feature: "analysis" | "coverLetter";
  used: number;
  limit: number;
}

const PRO_FEATURES = [
  "500 AI resume analyses per month",
  "500 cover letter generations per month",
  "Resume improvement suggestions",
  "Priority AI processing",
];

export function UpgradeModal({
  open,
  onClose,
  feature,
  used,
  limit,
}: UpgradeModalProps) {
  const [showCheckout, setShowCheckout] = useState(false);

  return (
    <>
      <Dialog open={open && !showCheckout} onOpenChange={onClose}>
        <DialogContent className="bg-white sm:max-w-sm p-0 gap-0 overflow-hidden">
          <div className="px-6 pt-6 pb-2 text-center">
            {/* Icon */}
            <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-navy/5 flex items-center justify-center">
              <Lock className="h-6 w-6 text-navy/60" />
            </div>

            <DialogTitle className="font-heading text-lg font-bold text-navy text-center">
              Monthly Limit Reached
            </DialogTitle>

            <DialogDescription className="text-muted-foreground text-center text-sm mt-1">
              You&apos;ve used all{" "}
              <span className="font-semibold text-navy">{used}</span> free{" "}
              {feature === "analysis" ? "analyses" : "cover letters"} this month.
              Upgrade to Pro for unlimited access.
            </DialogDescription>
          </div>

          {/* Pro Features */}
          <div className="mx-6 bg-cream rounded-xl p-4 mb-4">
            <p className="text-xs font-semibold text-navy mb-2.5 uppercase tracking-wide">
              What you get with Pro
            </p>
            <ul className="space-y-2">
              {PRO_FEATURES.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-lime shrink-0 mt-0.5" />
                  <span className="text-sm text-navy/80">{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA */}
          <div className="px-6 pb-6 pt-2">
            <button
              onClick={() => setShowCheckout(true)}
              className="w-full flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-semibold h-11 rounded-lg transition-colors duration-200 cursor-pointer"
            >
              <Zap className="h-4 w-4" />
              Get Pro — $9.99/month
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full text-center text-sm text-muted-foreground hover:text-navy mt-3 py-2 transition-colors cursor-pointer"
            >
              Not now
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Checkout Modal */}
      <CheckoutModal
        open={showCheckout}
        onClose={() => {
          setShowCheckout(false);
          onClose();
        }}
      />
    </>
  );
}
