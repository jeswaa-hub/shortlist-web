"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { LayoutDashboard, Home, ArrowLeft, FileSearch, Sparkles } from "lucide-react";

export default function NotFound() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center items-center px-4 py-12">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Badge / Graphic */}
        <div className="relative inline-flex items-center justify-center">
          <div className="w-24 h-24 rounded-3xl bg-navy/5 border border-navy/10 flex items-center justify-center shadow-inner">
            <FileSearch className="w-12 h-12 text-navy/70" />
          </div>
          <span className="absolute -top-2 -right-2 bg-lime text-navy text-xs font-bold px-2.5 py-1 rounded-full border border-navy/10 shadow-sm flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            404 Error
          </span>
        </div>

        {/* Text Heading */}
        <div className="space-y-2">
          <h1 className="font-heading text-4xl text-navy font-bold tracking-tight">
            Page Not Found
          </h1>
          <p className="text-muted-foreground text-sm max-w-xs mx-auto">
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved or doesn&apos;t exist.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-navy text-white hover:bg-navy/90 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer shadow-sm"
              >
                <LayoutDashboard className="w-4 h-4" />
                Go to Dashboard
              </Link>
              <Link
                href="/resumes"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-navy border border-border hover:bg-cream-dark/50 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                View Resumes
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-navy text-white hover:bg-navy/90 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer shadow-sm"
              >
                <Home className="w-4 h-4" />
                Return to Home
              </Link>
            </>
          )}
        </div>

        {/* Helpful hint */}
        <div className="pt-6 border-t border-border/60">
          <p className="text-xs text-muted-foreground">
            Looking for something specific? Need help? Check out our{" "}
            <Link href="/" className="text-navy font-medium underline hover:text-navy/80 cursor-pointer transition-colors duration-200">
              homepage
            </Link>{" "}
            or sign in to access your dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
