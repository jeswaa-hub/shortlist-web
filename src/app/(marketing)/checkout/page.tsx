"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CreditCard,
  Lock,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  Mail,
  User,
  Calendar,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { AuthModal } from "@/components/auth/AuthModal";
import { ResetPasswordModal } from "@/components/auth/ResetPasswordModal";

const plan = {
  name: "Pro",
  price: 9.99,
  period: "month",
  description: "For active job seekers",
  features: [
    "Unlimited AI resume analyses",
    "Unlimited cover letters",
    "Resume improvement suggestions",
    "Priority AI processing",
  ],
};

type FieldName =
  | "cardName"
  | "cardNumber"
  | "expiry"
  | "cvc"
  | "email"
  | "country"
  | "terms";

type FormValues = Record<FieldName, string>;
type FormErrors = Partial<Record<FieldName, string>>;
type TouchedFields = Partial<Record<FieldName, boolean>>;

function luhnCheck(num: string): boolean {
  const digits = num.replace(/\s/g, "");
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function validateField(
  name: FieldName,
  value: string
): string | undefined {
  const v = value.trim();
  switch (name) {
    case "cardName":
      if (!v) return "Name on card is required";
      if (v.length < 2) return "Please enter your full name";
      return undefined;
    case "cardNumber": {
      const digits = v.replace(/\s/g, "");
      if (!digits) return "Card number is required";
      if (!/^\d+$/.test(digits)) return "Card number must be digits only";
      if (digits.length < 13 || digits.length > 19)
        return "Card number must be 13–19 digits";
      if (!luhnCheck(digits)) return "Invalid card number";
      return undefined;
    }
    case "expiry": {
      if (!v) return "Expiry is required";
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(v))
        return "Use format MM/YY";
      const [mm, yy] = v.split("/");
      const expMonth = parseInt(mm, 10);
      const expYear = 2000 + parseInt(yy, 10);
      const now = new Date();
      const lastDay = new Date(expYear, expMonth, 0);
      if (lastDay < now) return "Card has expired";
      return undefined;
    }
    case "cvc":
      if (!v) return "CVC is required";
      if (!/^\d{3,4}$/.test(v)) return "CVC must be 3 or 4 digits";
      return undefined;
    case "email":
      if (!v) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
        return "Enter a valid email address";
      return undefined;
    case "country":
      if (!v) return "Please select a country";
      return undefined;
    case "terms":
      if (value !== "on") return "You must agree to the terms";
      return undefined;
    default:
      return undefined;
  }
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function CheckoutPage() {
  const [values, setValues] = useState<FormValues>({
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
    email: "",
    country: "US",
    terms: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [billingSameAsAccount, setBillingSameAsAccount] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">(
    "signup"
  );
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const { user, isLoading: authLoading } = useAuth();

  const subtotal = plan.price;
  const total = subtotal;

  const setField = (name: FieldName, raw: string) => {
    let value = raw;
    if (name === "cardNumber") value = formatCardNumber(raw);
    else if (name === "expiry") value = formatExpiry(raw);
    else if (name === "cvc") value = raw.replace(/\D/g, "").slice(0, 4);
    setValues((v) => ({ ...v, [name]: value }));
    if (touched[name]) {
      const err = validateField(name, value);
      setErrors((e) => ({ ...e, [name]: err }));
    }
  };

  const handleBlur = (name: FieldName) => {
    setTouched((t) => ({ ...t, [name]: true }));
    const err = validateField(name, values[name]);
    setErrors((e) => ({ ...e, [name]: err }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setAuthModalMode("signup");
      setAuthModalOpen(true);
      return;
    }

    const allFields: FieldName[] = [
      "cardName",
      "cardNumber",
      "expiry",
      "cvc",
      "email",
      "country",
      "terms",
    ];
    const newErrors: FormErrors = {};
    for (const f of allFields) {
      const err = validateField(f, values[f]);
      if (err) newErrors[f] = err;
    }
    setErrors(newErrors);
    setTouched(
      allFields.reduce((acc, f) => ({ ...acc, [f]: true }), {} as TouchedFields)
    );
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/lemonsqueezy/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?._id || undefined,
          email: values.email || user?.email,
          successUrl: `${window.location.origin}/payment-success?payment=success`,
          cancelUrl: `${window.location.origin}/checkout`,
        }),
      });

      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 1200));
    setIsSubmitting(false);
  };

  const errorBorder = (name: FieldName) =>
    errors[name] && touched[name]
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
      : "border-border focus:border-lime focus:ring-lime/40";

  return (
    <div className="min-h-screen bg-cream">
      {/* Navigation */}
      <nav className="border-b border-border/50 bg-cream/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-start items-center h-16">
            <Link href="/" className="cursor-pointer">
              <img
                src="/shortlist-logo-removebg-preview.png"
                alt="ShortList"
                className="h-10 w-10 transition-all duration-200"
              />
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Back link + page header */}
        <div className="mb-10">
          <Link
            href="/#pricing"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-navy transition-colors duration-200 cursor-pointer mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to pricing
          </Link>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy tracking-tight">
            Complete your subscription
          </h1>
          <p className="text-muted-foreground mt-2 text-base max-w-2xl">
            You&apos;re upgrading to{" "}
            <span className="font-semibold text-navy">
              ShortList {plan.name}
            </span>
            . Cancel anytime.
          </p>
          {!authLoading && user && (
            <div className="mt-4 inline-flex items-center gap-2 bg-lime/15 text-navy px-3 py-1.5 rounded-full text-xs font-medium">
              <ShieldCheck className="h-3.5 w-3.5" />
              Signed in as {user.email}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
            {/* Left — Form */}
            <div className="lg:col-span-3 space-y-6">
              {/* Payment method */}
              <section className="bg-white border border-border/60 rounded-2xl p-6 sm:p-8">
                <div className="flex items-baseline justify-between mb-6">
                  <div className="flex items-baseline gap-3">
                    <span className="font-editorial text-xl text-muted-foreground">
                      §01
                    </span>
                    <h2 className="font-heading text-lg font-semibold text-navy">
                      Card details
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <img
                      src="/card-visa.svg"
                      alt="Visa"
                      className="h-6 w-9 object-contain"
                    />
                    <img
                      src="/card-mastercard.svg"
                      alt="Mastercard"
                      className="h-6 w-9 object-contain"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Cardholder name */}
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="cardName"
                      className="text-navy text-sm font-medium"
                    >
                      Name on card
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="cardName"
                        type="text"
                        placeholder="John Doe"
                        value={values.cardName}
                        onChange={(e) => setField("cardName", e.target.value)}
                        onBlur={() => handleBlur("cardName")}
                        disabled={isSubmitting}
                        aria-invalid={!!(errors.cardName && touched.cardName)}
                        aria-describedby={
                          errors.cardName && touched.cardName
                            ? "cardName-error"
                            : undefined
                        }
                        className={`pl-9 h-11 transition-colors ${errorBorder("cardName")} disabled:opacity-60 disabled:cursor-not-allowed`}
                      />
                    </div>
                    {errors.cardName && touched.cardName && (
                      <p
                        id="cardName-error"
                        className="flex items-center gap-1.5 text-xs text-red-600 mt-1"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {errors.cardName}
                      </p>
                    )}
                  </div>

                  {/* Card number */}
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="cardNumber"
                      className="text-navy text-sm font-medium"
                    >
                      Card number
                    </Label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="cardNumber"
                        type="text"
                        inputMode="numeric"
                        placeholder="1234 5678 9012 3456"
                        value={values.cardNumber}
                        onChange={(e) => setField("cardNumber", e.target.value)}
                        onBlur={() => handleBlur("cardNumber")}
                        disabled={isSubmitting}
                        aria-invalid={!!(errors.cardNumber && touched.cardNumber)}
                        aria-describedby={
                          errors.cardNumber && touched.cardNumber
                            ? "cardNumber-error"
                            : undefined
                        }
                        className={`pl-9 pr-3 h-11 font-mono tracking-wider transition-colors ${errorBorder("cardNumber")} disabled:opacity-60 disabled:cursor-not-allowed`}
                      />
                    </div>
                    {errors.cardNumber && touched.cardNumber && (
                      <p
                        id="cardNumber-error"
                        className="flex items-center gap-1.5 text-xs text-red-600 mt-1"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {errors.cardNumber}
                      </p>
                    )}
                  </div>

                  {/* Expiry + CVC */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="expiry"
                        className="text-navy text-sm font-medium"
                      >
                        Expiry (MM/YY)
                      </Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        <Input
                          id="expiry"
                          type="text"
                          inputMode="numeric"
                          placeholder="MM/YY"
                          value={values.expiry}
                          onChange={(e) => setField("expiry", e.target.value)}
                          onBlur={() => handleBlur("expiry")}
                          disabled={isSubmitting}
                          aria-invalid={!!(errors.expiry && touched.expiry)}
                          aria-describedby={
                            errors.expiry && touched.expiry
                              ? "expiry-error"
                              : undefined
                          }
                          className={`pl-9 h-11 font-mono transition-colors ${errorBorder("expiry")} disabled:opacity-60 disabled:cursor-not-allowed`}
                        />
                      </div>
                      {errors.expiry && touched.expiry && (
                        <p
                          id="expiry-error"
                          className="flex items-center gap-1.5 text-xs text-red-600 mt-1"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {errors.expiry}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="cvc"
                        className="text-navy text-sm font-medium"
                      >
                        CVC
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        <Input
                          id="cvc"
                          type="text"
                          inputMode="numeric"
                          placeholder="123"
                          value={values.cvc}
                          onChange={(e) => setField("cvc", e.target.value)}
                          onBlur={() => handleBlur("cvc")}
                          disabled={isSubmitting}
                          aria-invalid={!!(errors.cvc && touched.cvc)}
                          aria-describedby={
                            errors.cvc && touched.cvc ? "cvc-error" : undefined
                          }
                          className={`pl-9 h-11 font-mono transition-colors ${errorBorder("cvc")} disabled:opacity-60 disabled:cursor-not-allowed`}
                        />
                      </div>
                      {errors.cvc && touched.cvc && (
                        <p
                          id="cvc-error"
                          className="flex items-center gap-1.5 text-xs text-red-600 mt-1"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {errors.cvc}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Account & billing */}
              <section className="bg-white border border-border/60 rounded-2xl p-6 sm:p-8">
                <div className="flex items-baseline gap-3 mb-6">
                  <span className="font-editorial text-xl text-muted-foreground">
                    §02
                  </span>
                  <h2 className="font-heading text-lg font-semibold text-navy">
                    Account &amp; billing
                  </h2>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="email"
                      className="text-navy text-sm font-medium"
                    >
                      Account email
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={values.email}
                        onChange={(e) => setField("email", e.target.value)}
                        onBlur={() => handleBlur("email")}
                        disabled={isSubmitting}
                        aria-invalid={!!(errors.email && touched.email)}
                        aria-describedby={
                          errors.email && touched.email
                            ? "email-error"
                            : "email-hint"
                        }
                        className={`pl-9 h-11 transition-colors ${errorBorder("email")} disabled:opacity-60 disabled:cursor-not-allowed`}
                      />
                    </div>
                    {errors.email && touched.email ? (
                      <p
                        id="email-error"
                        className="flex items-center gap-1.5 text-xs text-red-600 mt-1"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {errors.email}
                      </p>
                    ) : (
                      <p id="email-hint" className="text-xs text-muted-foreground">
                        Receipts and subscription updates will be sent here.
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="country"
                      className="text-navy text-sm font-medium"
                    >
                      Country / region
                    </Label>
                    <select
                      id="country"
                      value={values.country}
                      onChange={(e) => setField("country", e.target.value)}
                      onBlur={() => handleBlur("country")}
                      disabled={isSubmitting}
                      aria-invalid={!!(errors.country && touched.country)}
                      aria-describedby={
                        errors.country && touched.country
                          ? "country-error"
                          : undefined
                      }
                      className={`w-full h-11 rounded-lg border bg-white px-3 text-sm text-navy focus:ring-2 outline-none cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${errorBorder("country")}`}
                    >
                      <option value="US">United States</option>
                      <option value="CA">Canada</option>
                      <option value="GB">United Kingdom</option>
                      <option value="AU">Australia</option>
                      <option value="PH">Philippines</option>
                      <option value="OTHER">Other</option>
                    </select>
                    {errors.country && touched.country && (
                      <p
                        id="country-error"
                        className="flex items-center gap-1.5 text-xs text-red-600 mt-1"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {errors.country}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 space-y-3 border-t border-border/40 mt-2 pt-4">
                    <label className={`flex items-start gap-2.5 ${isSubmitting ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
                      <input
                        type="checkbox"
                        checked={billingSameAsAccount}
                        onChange={(e) => {
                          setBillingSameAsAccount(e.target.checked);
                          setField("country", values.country);
                        }}
                        disabled={isSubmitting}
                        className="mt-0.5 h-4 w-4 rounded border-border cursor-pointer accent-navy disabled:cursor-not-allowed"
                      />
                      <span className="text-sm text-muted-foreground leading-snug">
                        Billing address same as my account email
                      </span>
                    </label>

                    <div>
                      <label className={`flex items-start gap-2.5 ${isSubmitting ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
                        <input
                          type="checkbox"
                          checked={values.terms === "on"}
                          onChange={(e) =>
                            setField("terms", e.target.checked ? "on" : "")
                          }
                          onBlur={() => handleBlur("terms")}
                          disabled={isSubmitting}
                          aria-invalid={!!(errors.terms && touched.terms)}
                          aria-describedby={
                            errors.terms && touched.terms
                              ? "terms-error"
                              : undefined
                          }
                          className="mt-0.5 h-4 w-4 rounded border-border cursor-pointer accent-navy disabled:cursor-not-allowed"
                        />
                        <span className="text-sm text-muted-foreground leading-snug">
                          I agree to the{" "}
                          <Link
                            href="/terms"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-navy font-medium hover:underline cursor-pointer"
                          >
                            Terms of Service
                          </Link>{" "}
                          and{" "}
                          <Link
                            href="/privacy"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-navy font-medium hover:underline cursor-pointer"
                          >
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>
                      {errors.terms && touched.terms && (
                        <p
                          id="terms-error"
                          className="flex items-center gap-1.5 text-xs text-red-600 mt-1.5 ml-6"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {errors.terms}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Submit — mobile only (desktop shows it in the aside) */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="lg:hidden w-full inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-semibold cursor-pointer h-12 rounded-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-wait"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    Securing payment...
                  </>
                ) : (
                  <>
                    Subscribe to {plan.name} — ${total}/{plan.period}
                    <Sparkles className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>

            {/* Right — Order summary */}
            <aside className="lg:col-span-2 lg:sticky lg:top-24 space-y-4">
              <div className="bg-navy text-white rounded-2xl p-6 sm:p-8 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-56 h-56 bg-lime/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative">
                  <div className="flex items-baseline justify-between mb-4">
                    <span className="text-xs font-semibold tracking-wider text-lime">
                      {plan.name.toUpperCase()} PLAN
                    </span>
                    <Sparkles className="h-4 w-4 text-lime" />
                  </div>

                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-5xl font-heading font-bold text-white tabular-nums leading-none">
                      ${total}
                    </span>
                    <span className="text-white/60 text-base">
                      /{plan.period}
                    </span>
                  </div>
                  <p className="text-white/60 text-sm mb-6">
                    {plan.description}
                  </p>

                  <ul className="space-y-2.5 mb-6">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-white/85"
                      >
                        <CheckCircle2 className="h-4 w-4 text-lime shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-white/10 pt-4">
                    <div className="flex justify-between items-baseline pt-2">
                      <span className="text-white/80 font-medium text-sm uppercase tracking-wider">
                        Total
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-heading font-semibold text-white tabular-nums">
                          ${total.toFixed(2)}
                        </span>
                        <span className="text-white/60 text-xs">
                          /{plan.period}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit — desktop sticky */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="hidden lg:flex w-full items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-semibold cursor-pointer h-12 rounded-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-wait"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    Securing payment...
                  </>
                ) : (
                  <>
                    Subscribe — ${total}/{plan.period}
                    <Sparkles className="h-4 w-4" />
                  </>
                )}
              </button>
            </aside>
          </div>
        </form>

        {/* Footer */}
        <footer className="border-t border-border/50 py-6 px-4 sm:px-6 lg:px-8 mt-16">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-xs text-muted-foreground">
              Need help?{" "}
              <Link
                href="#"
                className="text-navy font-medium hover:underline cursor-pointer"
              >
                Contact support
              </Link>
            </p>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-navy transition-colors duration-200 cursor-pointer"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-navy transition-colors duration-200 cursor-pointer"
              >
                Terms
              </Link>
              <Link
                href="#"
                className="hover:text-navy transition-colors duration-200 cursor-pointer"
              >
                Refund Policy
              </Link>
            </div>
          </div>
        </footer>
      </div>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
        returnTo="/checkout"
        onForgotPassword={() => {
          setAuthModalOpen(false);
          setResetPasswordOpen(true);
        }}
      />

      <ResetPasswordModal
        open={resetPasswordOpen}
        onClose={() => setResetPasswordOpen(false)}
      />
    </div>
  );
}