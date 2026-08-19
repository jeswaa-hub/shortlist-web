"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { AuthWelcomeScreen } from "@/components/auth/AuthWelcomeScreen";

export interface AuthUser {
  _id: string;
  email: string;
  name: string;
  plan: "free" | "pro";
  role?: "shortlist-members" | "shortlist-admin";
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  setUserPlan: (plan: "free" | "pro") => void;
  triggerWelcome: (name: string, isNewUser?: boolean, returnTo?: string) => void;
  signIn: (
    email: string,
    password: string,
    returnTo?: string,
    showWelcome?: boolean
  ) => Promise<AuthUser>;
  signUp: (
    email: string,
    password: string,
    name: string,
    returnTo?: string,
    showWelcome?: boolean
  ) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{
    ok: boolean;
    devToken?: string;
    devEmail?: string;
  }>;
  resetPassword: (token: string, password: string) => Promise<AuthUser>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function cleanError(msg: string): string {
  return msg.replace(/^Uncaught\s+Error:\s*/i, "").trim();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Real-time synchronization with Convex DB user record
  const convexUser = useQuery(
    api.users.getById,
    user?._id ? { id: user._id as any } : "skip"
  );

  useEffect(() => {
    if (convexUser && user) {
      const planChanged = convexUser.plan && convexUser.plan !== user.plan;
      const roleChanged = convexUser.role && convexUser.role !== user.role;
      if (planChanged || roleChanged) {
        const canonicalRole =
          convexUser.role === "admin" || convexUser.role === "shortlist-admin"
            ? "shortlist-admin"
            : "shortlist-members";
        setUser((prev) =>
          prev
            ? {
                ...prev,
                plan: convexUser.plan || prev.plan,
                role: canonicalRole,
              }
            : prev
        );
      }
    }
  }, [convexUser, user]);

  useEffect(() => {
    let cancelled = false;
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (cancelled) return;
        if (res.ok) {
          const data = await res.json();
          const userData = data.user ?? null;

          // Check localStorage for plan override (from successful payment)
          if (userData && userData._id) {
            const planOverride = localStorage.getItem(`pro_plan_${userData._id}`);
            if (planOverride === "true") {
              userData.plan = "pro";
            }
            try {
              localStorage.setItem(
                "last_auth_user",
                JSON.stringify({
                  name: userData.name || userData.email.split("@")[0],
                  email: userData.email,
                })
              );
            } catch {}
          }

          setUser(userData);
        } else {
          setUser(null);
        }
      } catch {
        if (!cancelled) setUser(null);
      }
      if (!cancelled) setIsLoading(false);
    };
    checkAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  const triggerWelcome = useCallback(
    (name: string, isNewUser: boolean = false, returnTo?: string) => {
      router.push(
        `/welcome?name=${encodeURIComponent(name)}&new=${isNewUser ? "true" : "false"}&returnTo=${encodeURIComponent(returnTo || "/dashboard")}`
      );
    },
    [router]
  );

  // Public refresh function to re-fetch user data
  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        const userData = data.user ?? null;

        // Check localStorage for plan override
        if (userData && userData._id) {
          const planOverride = localStorage.getItem(`pro_plan_${userData._id}`);
          if (planOverride === "true") {
            userData.plan = "pro";
          }
        }

        setUser(userData);
      }
    } catch (err) {
      console.error("Failed to refresh user:", err);
    }
  }, []);

  // Client-side plan update (optimistic)
  const setUserPlan = useCallback((plan: "free" | "pro") => {
    setUser((prev) => (prev ? { ...prev, plan } : prev));
  }, []);

  const redirectAfterAuth = (returnTo?: string, role?: string) => {
    const defaultRoute = role === "shortlist-admin" ? "/admin" : "/dashboard";
    router.push(returnTo || defaultRoute);
  };

  const signIn = async (
    email: string,
    password: string,
    returnTo?: string,
    showWelcome: boolean = true
  ): Promise<AuthUser> => {
    const res = await fetch("/api/auth/signin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(cleanError(data.error || "Something went wrong. Please try again."));
    }
    const loggedInUser: AuthUser = data.user;
    setUser(loggedInUser);
    const displayName = loggedInUser.name || loggedInUser.email.split("@")[0];
    try {
      localStorage.setItem(
        "last_auth_user",
        JSON.stringify({
          name: displayName,
          email: loggedInUser.email,
        })
      );
    } catch {}

    const defaultRoute = loggedInUser.role === "shortlist-admin" ? "/admin" : "/dashboard";
    const targetRoute = returnTo || defaultRoute;

    if (showWelcome) {
      router.push(
        `/welcome?name=${encodeURIComponent(displayName)}&returnTo=${encodeURIComponent(targetRoute)}`
      );
    } else {
      redirectAfterAuth(targetRoute, loggedInUser.role);
    }
    return loggedInUser;
  };

  const signUp = async (
    email: string,
    password: string,
    name: string,
    returnTo?: string,
    showWelcome: boolean = true
  ): Promise<AuthUser> => {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password, name }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(cleanError(data.error || "Something went wrong. Please try again."));
    }
    const loggedInUser: AuthUser = data.user;
    setUser(loggedInUser);
    const displayName = loggedInUser.name || name || loggedInUser.email.split("@")[0];
    try {
      localStorage.setItem(
        "last_auth_user",
        JSON.stringify({
          name: displayName,
          email: loggedInUser.email,
        })
      );
    } catch {}

    const defaultRoute = loggedInUser.role === "shortlist-admin" ? "/admin" : "/dashboard";
    const targetRoute = returnTo || defaultRoute;

    if (showWelcome) {
      router.push(
        `/welcome?name=${encodeURIComponent(displayName)}&new=true&returnTo=${encodeURIComponent(targetRoute)}`
      );
    } else {
      redirectAfterAuth(targetRoute, loggedInUser.role);
    }
    return loggedInUser;
  };

  const signOut = async () => {
    setUser(null);
    try {
      localStorage.removeItem("last_auth_user");
    } catch {}

    fetch("/api/auth/signout", {
      method: "POST",
      credentials: "include",
      keepalive: true,
    }).catch(() => null);

    window.location.href = "/";
  };

  const requestPasswordReset = async (email: string) => {
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(cleanError(data.error || "Something went wrong. Please try again."));
    }
    return {
      ok: true,
      devToken: data.devToken,
      devEmail: data.devEmail,
    };
  };

  const resetPassword = async (token: string, password: string) => {
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(cleanError(data.error || "Something went wrong. Please try again."));
    }
    setUser(data.user);
    return data.user as AuthUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        refreshUser,
        setUserPlan,
        triggerWelcome,
        signIn,
        signUp,
        signOut,
        requestPasswordReset,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}