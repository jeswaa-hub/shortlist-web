"use client";

import Link from "next/link";
import { LayoutDashboard, FileText, ArrowLeft, SearchX } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col justify-center items-center text-center p-6">
      <div className="max-w-md w-full space-y-6 bg-white border border-border/80 rounded-2xl p-8 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-navy/5 border border-navy/10 flex items-center justify-center mx-auto text-navy">
          <SearchX className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-navy/60 bg-cream px-3 py-1 rounded-full border border-border">
            404 — Not Found
          </span>
          <h2 className="font-heading text-2xl text-navy font-bold tracking-tight pt-1">
            Dashboard Page Not Found
          </h2>
          <p className="text-muted-foreground text-sm">
            We couldn&apos;t find the dashboard section or resource you were looking for.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-navy text-white hover:bg-navy/90 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer shadow-sm"
          >
            <LayoutDashboard className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <Link
            href="/resumes"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-cream text-navy hover:bg-cream-dark/60 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer border border-border"
          >
            <FileText className="w-4 h-4" />
            My Resumes
          </Link>
        </div>
      </div>
    </div>
  );
}
