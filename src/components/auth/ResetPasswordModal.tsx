"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/ui/toast";

interface ResetPasswordModalProps {
  open: boolean;
  onClose: () => void;
}

type Step = "request" | "sent" | "reset" | "done";

function passwordStrength(pw: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  color: string;
} {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const map = {
    0: { label: "Too short", color: "bg-red-500" },
    1: { label: "Weak", color: "bg-red-500" },
    2: { label: "Fair", color: "bg-amber-500" },
    3: { label: "Good", color: "bg-lime" },
    4: { label: "Strong", color: "bg-lime" },
  };
  return { score: score as 0 | 1 | 2 | 3 | 4, ...map[score as 0 | 1 | 2 | 3 | 4] };
}

export function ResetPasswordModal({ open, onClose }: ResetPasswordModalProps) {
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [resetEmail, setResetEmail] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { requestPasswordReset, resetPassword } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setStep("request");
      setEmail("");
      setPassword("");
      setResetToken(null);
      setResetEmail(null);
      setEmailError(null);
      setPasswordError(null);
      setShowPassword(false);
      setIsSubmitting(false);
    }
  }, [open]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const v = email.trim();
    if (!v) {
      setEmailError("Email is required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      setEmailError("Enter a valid email address");
      return;
    }
    setEmailError(null);

    setIsSubmitting(true);
    try {
      const result = await requestPasswordReset(v);
      setResetEmail(result.devEmail ?? v);
      if (result.devToken) {
        setResetToken(result.devToken);
      }
      setStep("sent");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong. Please try again.";
      toast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password) {
      setPasswordError("Password is required");
      return;
    }
    if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    setPasswordError(null);

    const token = resetToken;
    if (!token) {
      toast(
        "Reset link is missing or expired. Please request a new one.",
        "error"
      );
      setStep("request");
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPassword(token, password);
      setStep("done");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to reset password. Please try again.";
      toast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const pwStrength = passwordStrength(password);
  const showPwStrength = password.length > 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="bg-white sm:max-w-md p-0 gap-0 overflow-hidden"
        showCloseButton={true}
      >
        <div className="px-6 pt-6 pb-2">
          <DialogTitle className="font-heading text-xl text-navy text-left">
            {step === "request"
              ? "Reset your password"
              : step === "sent"
                ? "Check your email"
                : step === "reset"
                  ? "Set a new password"
                  : "Password updated"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-left text-sm mt-1">
            {step === "request"
              ? "Enter the email tied to your account and we'll send a reset link"
              : step === "sent"
                ? `If an account exists for ${resetEmail ?? "that email"}, we've sent a reset link.`
                : step === "reset"
                  ? "Choose a strong password to secure your account"
                  : "You're all set. Sign in with your new password."}
          </DialogDescription>
        </div>

        {/* Step 1: Email request */}
        {step === "request" && (
          <form onSubmit={handleEmailSubmit} noValidate>
            <div className="px-6 py-5 space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="reset-email"
                  className="text-navy text-sm font-medium"
                >
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    onBlur={() => {
                      const v = email.trim();
                      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
                        setEmailError("Enter a valid email address");
                      }
                    }}
                    disabled={isSubmitting}
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? "reset-email-error" : undefined}
                    className={`pl-9 h-11 transition-colors ${
                      emailError
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                        : "border-border focus:border-lime focus:ring-lime/40"
                    } disabled:opacity-60 disabled:cursor-not-allowed`}
                  />
                </div>
                {emailError && (
                  <p
                    id="reset-email-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs text-red-600"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {emailError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 w-full bg-lime text-navy hover:bg-lime/90 cursor-pointer font-semibold h-11 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-70 disabled:cursor-wait"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    Sending link...
                  </>
                ) : (
                  <>
                    Send reset link
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Email sent confirmation */}
        {step === "sent" && (
          <div className="px-6 py-5 space-y-4">
            <div className="bg-lime/10 border border-lime/30 rounded-xl p-5 text-center">
              <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-lime/30 flex items-center justify-center">
                <Mail className="h-6 w-6 text-navy" />
              </div>
              <p className="text-sm text-navy font-medium">Check your inbox</p>
              <p className="text-xs text-muted-foreground mt-1">
                We sent a password reset link to{" "}
                <span className="font-medium text-navy">{resetEmail}</span>
              </p>
            </div>

            {/* DEV ONLY: show reset token for testing */}
            {resetToken && (
              <button
                type="button"
                onClick={() => setStep("reset")}
                className="w-full text-xs font-mono text-navy bg-navy/5 hover:bg-navy/10 border border-dashed border-navy/20 px-3 py-2 rounded-lg cursor-pointer transition-colors duration-200"
              >
                <KeyRound className="inline h-3 w-3 mr-1" />
                DEV: Click to use reset token{" "}
                <span className="text-lime-foreground bg-lime px-1 rounded ml-1">
                  {resetToken.slice(0, 16)}…
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setStep("request");
                setResetToken(null);
                setResetEmail(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 w-full text-sm font-medium text-muted-foreground hover:text-navy cursor-pointer transition-colors duration-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Use a different email
            </button>
          </div>
        )}

        {/* Step 3: Reset password form */}
        {step === "reset" && (
          <form onSubmit={handlePasswordSubmit} noValidate>
            <div className="px-6 py-5 space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="reset-new-password"
                  className="text-navy text-sm font-medium"
                >
                  New password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="reset-new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    onBlur={() => {
                      if (password && password.length < 8) {
                        setPasswordError("Password must be at least 8 characters");
                      }
                    }}
                    disabled={isSubmitting}
                    aria-invalid={!!passwordError}
                    aria-describedby={
                      passwordError
                        ? "reset-pw-error"
                        : showPwStrength
                          ? "reset-pw-strength"
                          : undefined
                    }
                    className={`pl-9 pr-10 h-11 transition-colors ${
                      passwordError
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                        : "border-border focus:border-lime focus:ring-lime/40"
                    } disabled:opacity-60 disabled:cursor-not-allowed`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    disabled={isSubmitting}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy cursor-pointer transition-colors duration-200 disabled:cursor-not-allowed"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordError ? (
                  <p
                    id="reset-pw-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs text-red-600"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {passwordError}
                  </p>
                ) : showPwStrength ? (
                  <div id="reset-pw-strength" className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                            i <= pwStrength.score
                              ? pwStrength.color
                              : "bg-border"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center justify-between">
                      <span>Password strength</span>
                      <span
                        className={
                          pwStrength.score >= 3
                            ? "text-navy font-medium"
                            : pwStrength.score >= 2
                              ? "text-amber-600 font-medium"
                              : "text-red-600 font-medium"
                        }
                      >
                        {pwStrength.label}
                      </span>
                    </p>
                  </div>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 w-full bg-lime text-navy hover:bg-lime/90 cursor-pointer font-semibold h-11 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-70 disabled:cursor-wait"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    Updating password...
                  </>
                ) : (
                  <>
                    Update password
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 4: Done */}
        {step === "done" && (
          <div className="px-6 py-5 space-y-4">
            <div className="bg-lime/10 border border-lime/30 rounded-xl p-5 text-center">
              <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-lime/30 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-navy" />
              </div>
              <p className="text-sm text-navy font-medium">
                Your password has been updated
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                You can now sign in with your new password.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 w-full bg-lime text-navy hover:bg-lime/90 cursor-pointer font-semibold h-11 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Go to sign in
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
