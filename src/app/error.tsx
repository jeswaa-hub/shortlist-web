"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { user } = useAuth();

  useEffect(() => {
    console.error("[Runtime Error]", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center items-center px-4 py-12">
      <div className="max-w-md w-full text-center space-y-6 bg-white p-8 rounded-2xl border border-border/60 shadow-lg">
        {/* Error icon */}
        <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-100">
          <AlertTriangle className="w-8 h-8" />
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-bold text-navy">
            Something went wrong
          </h1>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
            An unexpected error occurred while processing your request. Please try again or return to your dashboard.
          </p>
          {error.digest && (
            <p className="text-[10px] text-muted-foreground/60 font-mono">
              Error ID: {error.digest}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          {user ? (
            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-navy text-white hover:bg-navy/90 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer shadow-sm"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
          ) : (
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-navy border border-border hover:bg-cream font-medium px-5 py-2.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Homepage
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
