"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  User,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/ui/toast";
import { AuthWelcomeScreen } from "./AuthWelcomeScreen";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: "signin" | "signup";
  returnTo?: string;
  onForgotPassword?: () => void;
}

type Mode = "signin" | "signup";
type FieldName = "firstName" | "lastName" | "email" | "password" | "terms";
type FormValues = Partial<Record<FieldName, string>>;
type FormErrors = Partial<Record<FieldName, string>>;
type Touched = Partial<Record<FieldName, boolean>>;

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

function validateField(
  name: FieldName,
  value: string,
  mode: Mode
): string | undefined {
  const v = (value ?? "").trim();
  switch (name) {
    case "firstName":
      if (mode === "signup" && !v) return "First name is required";
      return undefined;
    case "lastName":
      if (mode === "signup" && !v) return "Last name is required";
      return undefined;
    case "email":
      if (!v) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
        return "Enter a valid email address";
      return undefined;
    case "password":
      if (!v) return "Password is required";
      if (mode === "signup" && v.length < 8)
        return "Password must be at least 8 characters";
      return undefined;
    case "terms":
      if (mode === "signup" && value !== "on")
        return "You must agree to the terms";
      return undefined;
  }
}

export function AuthModal({
  open,
  onClose,
  initialMode = "signin",
  returnTo,
  onForgotPassword,
}: AuthModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [values, setValues] = useState<FormValues>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    terms: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Touched>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastAuthUser, setLastAuthUser] = useState<{ name: string; email: string } | null>(null);
  const [welcomeData, setWelcomeData] = useState<{ userName: string; isNewUser: boolean } | null>(null);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setValues({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        terms: "",
      });
      setErrors({});
      setTouched({});
      setShowPassword(false);
      setIsSubmitting(false);
      setWelcomeData(null);
      try {
        const stored = localStorage.getItem("last_auth_user");
        if (stored) {
          setLastAuthUser(JSON.parse(stored));
        }
      } catch {}
    }
  }, [open, initialMode]);

  const handleGoogleSignIn = () => {
    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (googleClientId) {
      const redirectUri = `${window.location.origin}/api/auth/google/callback`;
      const scope = encodeURIComponent("openid email profile");
      const state = encodeURIComponent(returnTo || "/dashboard");
      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${googleClientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=${state}&prompt=select_account`;
    } else {
      toast(
        "Google Sign-In requires NEXT_PUBLIC_GOOGLE_CLIENT_ID in your environment. Please use email & password for now.",
        "error"
      );
    }
  };

  const setField = (name: FieldName, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (touched[name]) {
      const err = validateField(name, value, mode);
      setErrors((e) => ({ ...e, [name]: err }));
    }
  };

  const handleBlur = (name: FieldName) => {
    setTouched((t) => ({ ...t, [name]: true }));
    const err = validateField(name, values[name] ?? "", mode);
    setErrors((e) => ({ ...e, [name]: err }));
  };

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setErrors({});
    setTouched({});
  };

  const handleClose = () => {
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fields: FieldName[] =
      mode === "signup"
        ? ["firstName", "lastName", "email", "password", "terms"]
        : ["email", "password"];
    const newErrors: FormErrors = {};
    for (const f of fields) {
      const err = validateField(f, values[f] ?? "", mode);
      if (err) newErrors[f] = err;
    }
    setErrors(newErrors);
    setTouched(fields.reduce((a, f) => ({ ...a, [f]: true }), {} as Touched));
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      if (mode === "signin") {
        await signIn(values.email!, values.password!, returnTo, true);
        handleClose();
      } else {
        const fullName = `${values.firstName} ${values.lastName}`.trim();
        await signUp(values.email!, values.password!, fullName, returnTo, true);
        handleClose();
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong. Try again.";
      toast(msg, "error");
      setIsSubmitting(false);
    }
  };

  const errorBorder = (name: FieldName) =>
    errors[name] && touched[name]
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
      : "border-border focus:border-lime focus:ring-lime/40";

  const pwStrength =
    mode === "signup" ? passwordStrength(values.password ?? "") : null;
  const showPwStrength =
    mode === "signup" && (values.password ?? "").length > 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="bg-white sm:max-w-md p-0 gap-0 overflow-hidden"
        showCloseButton={true}
      >
        <div className="px-6 pt-6 pb-2">
          <DialogTitle className="font-heading text-xl text-navy text-left">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-left text-sm mt-1">
            {mode === "signin"
              ? "Sign in to continue analyzing your resumes"
              : "Start improving your job applications today"}
          </DialogDescription>
        </div>

        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-1 bg-cream border border-border/60 rounded-lg p-1">
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className={`h-9 text-sm font-medium rounded-md transition-all duration-200 cursor-pointer ${
                mode === "signin"
                  ? "bg-white text-navy shadow-sm"
                  : "text-muted-foreground hover:text-navy"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`h-9 text-sm font-medium rounded-md transition-all duration-200 cursor-pointer ${
                mode === "signup"
                  ? "bg-white text-navy shadow-sm"
                  : "text-muted-foreground hover:text-navy"
              }`}
            >
              Sign up
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="px-6 py-5 space-y-4">
            {mode === "signup" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="firstName"
                    className="text-navy text-sm font-medium"
                  >
                    First name
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="firstName"
                      type="text"
                      autoComplete="given-name"
                      placeholder="John"
                      value={values.firstName ?? ""}
                      onChange={(e) => setField("firstName", e.target.value)}
                      onBlur={() => handleBlur("firstName")}
                      disabled={isSubmitting}
                      aria-invalid={!!(errors.firstName && touched.firstName)}
                      aria-describedby={
                        errors.firstName && touched.firstName
                          ? "firstName-error"
                          : undefined
                      }
                      className={`pl-9 h-11 transition-colors ${errorBorder("firstName")} disabled:opacity-60 disabled:cursor-not-allowed`}
                    />
                  </div>
                  {errors.firstName && touched.firstName && (
                    <p
                      id="firstName-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs text-red-600"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.firstName}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="lastName"
                    className="text-navy text-sm font-medium"
                  >
                    Last name
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="lastName"
                      type="text"
                      autoComplete="family-name"
                      placeholder="Doe"
                      value={values.lastName ?? ""}
                      onChange={(e) => setField("lastName", e.target.value)}
                      onBlur={() => handleBlur("lastName")}
                      disabled={isSubmitting}
                      aria-invalid={!!(errors.lastName && touched.lastName)}
                      aria-describedby={
                        errors.lastName && touched.lastName
                          ? "lastName-error"
                          : undefined
                      }
                      className={`pl-9 h-11 transition-colors ${errorBorder("lastName")} disabled:opacity-60 disabled:cursor-not-allowed`}
                    />
                  </div>
                  {errors.lastName && touched.lastName && (
                    <p
                      id="lastName-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs text-red-600"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-navy text-sm font-medium">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={values.email ?? ""}
                  onChange={(e) => setField("email", e.target.value)}
                  onBlur={() => handleBlur("email")}
                  disabled={isSubmitting}
                  aria-invalid={!!(errors.email && touched.email)}
                  aria-describedby={
                    errors.email && touched.email ? "email-error" : undefined
                  }
                  className={`pl-9 h-11 transition-colors ${errorBorder("email")} disabled:opacity-60 disabled:cursor-not-allowed`}
                />
              </div>
              {errors.email && touched.email && (
                <p
                  id="email-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs text-red-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              {mode === "signin" && (
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="password"
                    className="text-navy text-sm font-medium"
                  >
                    Password
                  </Label>
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="text-xs text-muted-foreground hover:text-navy hover:underline cursor-pointer transition-colors duration-200"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
              {mode === "signup" && (
                <Label
                  htmlFor="password"
                  className="text-navy text-sm font-medium"
                >
                  Password
                </Label>
              )}
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  placeholder="••••••••"
                  value={values.password ?? ""}
                  onChange={(e) => setField("password", e.target.value)}
                  onBlur={() => handleBlur("password")}
                  disabled={isSubmitting}
                  aria-invalid={!!(errors.password && touched.password)}
                  aria-describedby={
                    errors.password && touched.password
                      ? "password-error"
                      : showPwStrength
                        ? "password-strength"
                        : undefined
                  }
                  className={`pl-9 pr-10 h-11 transition-colors ${errorBorder("password")} disabled:opacity-60 disabled:cursor-not-allowed`}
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
              {errors.password && touched.password ? (
                <p
                  id="password-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs text-red-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.password}
                </p>
              ) : showPwStrength && pwStrength ? (
                <div id="password-strength" className="space-y-1.5">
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

            {mode === "signup" && (
              <div>
                <label
                  className={`flex items-start gap-2.5 ${isSubmitting ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                >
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
                      errors.terms && touched.terms ? "terms-error" : undefined
                    }
                    className="mt-0.5 h-4 w-4 rounded border-border cursor-pointer accent-navy disabled:cursor-not-allowed"
                  />
                  <span className="text-sm text-muted-foreground leading-snug">
                    I agree to the{" "}
                    <a
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-navy font-medium hover:underline cursor-pointer"
                    >
                      Terms
                    </a>{" "}
                    and{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-navy font-medium hover:underline cursor-pointer"
                    >
                      Privacy Policy
                    </a>
                  </span>
                </label>
                {errors.terms && touched.terms && (
                  <p
                    id="terms-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs text-red-600 mt-1.5 ml-6"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.terms}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 w-full bg-lime text-navy hover:bg-lime/90 cursor-pointer font-semibold h-11 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-70 disabled:cursor-wait"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                  {mode === "signin" ? "Signing in..." : "Creating account..."}
                </>
              ) : (
                <>
                  {mode === "signin" ? "Sign In" : "Create Account"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="px-6 relative">
          <div className="absolute inset-0 flex items-center px-6">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-3 text-xs uppercase tracking-wider text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <div className="px-6 pt-4 pb-2">
          {lastAuthUser ? (
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSubmitting}
                className="w-full flex items-center justify-between px-3.5 py-2.5 bg-cream/70 hover:bg-cream border border-border/80 rounded-xl transition-all duration-200 cursor-pointer shadow-2xs group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-navy text-lime font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                    {lastAuthUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-xs font-semibold text-navy truncate">
                      Continue as {lastAuthUser.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {lastAuthUser.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setLastAuthUser(null)}
                  className="text-[11px] text-muted-foreground hover:text-navy hover:underline cursor-pointer"
                >
                  Use a different Google account
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2.5 border border-border bg-white text-navy hover:bg-cream/80 cursor-pointer font-medium h-10 rounded-lg transition-all duration-200 text-sm disabled:opacity-60 disabled:cursor-not-allowed shadow-xs"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          )}
        </div>

        <div className="px-6 pb-6 pt-4 text-center">
          <p className="text-xs text-muted-foreground">
            {mode === "signin" ? (
              <>
                New to ShortList?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="text-navy font-semibold hover:underline cursor-pointer transition-colors duration-200"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="text-navy font-semibold hover:underline cursor-pointer transition-colors duration-200"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
