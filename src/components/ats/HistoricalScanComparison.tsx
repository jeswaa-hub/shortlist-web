"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import {
  TrendingUp,
  TrendingDown,
  History,
  Calendar,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";

interface HistoricalScanComparisonProps {
  applicationId?: string | null;
  currentAnalysisId?: string | null;
  currentScore?: number;
}

export function HistoricalScanComparison({
  applicationId,
  currentAnalysisId,
  currentScore,
}: HistoricalScanComparisonProps) {
  const [expandedScanId, setExpandedScanId] = useState<string | null>(null);

  const analyses = useQuery(
    api.analyses.listByApplication,
    applicationId ? { applicationId: applicationId as any } : "skip"
  );

  if (!applicationId || !analyses || analyses.length <= 1) {
    return null;
  }

  // Analyses are ordered desc (newest first)
  const latestScan = analyses[0];
  const oldestScan = analyses[analyses.length - 1];
  const scoreDelta = latestScan.atsScore - oldestScan.atsScore;

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-white rounded-xl border border-border/50 p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center">
            <History className="h-4 w-4 text-lime" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy">
              Historical ATS Score Comparison
            </h3>
            <p className="text-xs text-muted-foreground">
              Track your resume ATS improvements across {analyses.length} scans
            </p>
          </div>
        </div>

        {/* Score delta badge */}
        <div
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
            scoreDelta > 0
              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
              : scoreDelta < 0
                ? "bg-red-100 text-red-800 border border-red-300"
                : "bg-gray-100 text-gray-800 border border-gray-300"
          }`}
        >
          {scoreDelta > 0 ? (
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
          ) : scoreDelta < 0 ? (
            <TrendingDown className="h-3.5 w-3.5 text-red-600" />
          ) : null}
          {scoreDelta > 0 ? `+${scoreDelta}%` : `${scoreDelta}%`} Overall Progress
        </div>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-cream/60 rounded-xl p-3 border border-border/40 text-center">
          <span className="text-[11px] text-muted-foreground font-medium">First Scan</span>
          <p className="text-xl font-heading font-bold text-navy mt-0.5">
            {oldestScan.atsScore}%
          </p>
          <span className="text-[10px] text-muted-foreground">
            {formatDate(oldestScan.createdAt)}
          </span>
        </div>

        <div className="bg-cream/60 rounded-xl p-3 border border-border/40 text-center">
          <span className="text-[11px] text-muted-foreground font-medium">Latest Scan</span>
          <p className="text-xl font-heading font-bold text-navy mt-0.5">
            {latestScan.atsScore}%
          </p>
          <span className="text-[10px] text-muted-foreground">
            {formatDate(latestScan.createdAt)}
          </span>
        </div>

        <div className="bg-lime/15 rounded-xl p-3 border border-lime/40 text-center col-span-2 sm:col-span-1">
          <span className="text-[11px] text-navy font-semibold">Total Change</span>
          <p className={`text-xl font-heading font-bold mt-0.5 ${scoreDelta >= 0 ? "text-emerald-700" : "text-red-700"}`}>
            {scoreDelta > 0 ? `+${scoreDelta}%` : `${scoreDelta}%`}
          </p>
          <span className="text-[10px] text-navy/70">
            {scoreDelta >= 0 ? "Optimized & improved" : "Adjustments recommended"}
          </span>
        </div>
      </div>

      {/* Scans Timeline List */}
      <div className="space-y-2 pt-1">
        <p className="text-xs font-semibold text-navy uppercase tracking-wider">
          Scan History Timeline
        </p>
        <div className="space-y-2">
          {analyses.map((scan, index) => {
            const scanNumber = analyses.length - index;
            const isLatest = index === 0;
            const isExpanded = expandedScanId === scan._id;

            return (
              <div
                key={scan._id}
                className={`rounded-xl border transition-all ${
                  isLatest
                    ? "border-lime bg-lime/5 shadow-xs"
                    : "border-border/40 bg-white hover:border-border"
                }`}
              >
                <div
                  onClick={() =>
                    setExpandedScanId(isExpanded ? null : scan._id)
                  }
                  className="flex items-center justify-between p-3 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-heading font-bold text-xs ${
                        isLatest
                          ? "bg-lime text-navy"
                          : "bg-cream text-navy/70"
                      }`}
                    >
                      #{scanNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-navy">
                          Score: {scan.atsScore}%
                        </span>
                        {isLatest && (
                          <span className="text-[10px] font-semibold bg-navy text-white px-2 py-0.5 rounded-full">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                        <Calendar className="h-3 w-3" />
                        {formatDate(scan.createdAt)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {scan.matchedSkills.length} skills matched
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-border/30 space-y-3 text-xs">
                    {/* Skills */}
                    <div>
                      <span className="font-semibold text-navy block mb-1">
                        Matched Skills ({scan.matchedSkills.length})
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {scan.matchedSkills.map((s) => (
                          <span
                            key={s}
                            className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[11px]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Recommendations */}
                    {scan.recommendations && scan.recommendations.length > 0 && (
                      <div>
                        <span className="font-semibold text-navy block mb-1">
                          Recommendations at this scan:
                        </span>
                        <ul className="space-y-1 text-muted-foreground">
                          {scan.recommendations.map((rec, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <Lightbulb className="h-3.5 w-3.5 text-lime shrink-0 mt-0.5" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
