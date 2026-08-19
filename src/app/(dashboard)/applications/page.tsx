"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Trash2,
  FileText,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Download,
  StickyNote,
  Sparkles,
  Check,
  Loader2,
  X,
} from "lucide-react";

const ITEMS_PER_PAGE = 10;

type Status = "draft" | "analyzed" | "applied" | "interview" | "rejected" | "accepted";

const STATUS_CONFIG: Record<Status, { label: string; color: string; bg: string }> = {
  draft: { label: "Draft", color: "text-gray-600", bg: "bg-gray-100" },
  analyzed: { label: "Analyzed", color: "text-blue-600", bg: "bg-blue-50" },
  applied: { label: "Applied", color: "text-amber-600", bg: "bg-amber-50" },
  interview: { label: "Interview", color: "text-green-600", bg: "bg-green-50" },
  rejected: { label: "Rejected", color: "text-red-600", bg: "bg-red-50" },
  accepted: { label: "Accepted", color: "text-emerald-600", bg: "bg-emerald-50" },
};

const ALL_STATUSES: Status[] = ["draft", "analyzed", "applied", "interview", "rejected", "accepted"];

function escapeCsvField(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

export default function ApplicationsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const applications = useQuery(
    api.applications.listByUser,
    user ? { userId: user._id as any } : "skip"
  );

  const removeApp = useMutation(api.applications.remove);
  const updateStatus = useMutation(api.applications.updateStatus);

  const [filterStatus, setFilterStatus] = useState<Status | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewModal, setShowNewModal] = useState(false);
  const [notesModalApp, setNotesModalApp] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [statusDropdownId, setStatusDropdownId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  if (isLoading) {
    return (
      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Skeleton className="h-6 w-32 mb-1" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-[80px] rounded-xl" />
          <Skeleton className="h-[80px] rounded-xl" />
          <Skeleton className="h-[80px] rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">Please sign in</p>
        <Link href="/">
          <button className="bg-lime text-navy hover:bg-lime/90 font-semibold h-10 px-6 rounded-lg transition-colors cursor-pointer">
            Sign In
          </button>
        </Link>
      </div>
    );
  }

  const filteredApps = (applications || []).filter((app) => {
    if (filterStatus !== "all" && app.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        app.company.toLowerCase().includes(q) ||
        app.jobTitle.toLowerCase().includes(q) ||
        (app.notes && app.notes.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Pagination
  const totalPages = Math.ceil(filteredApps.length / ITEMS_PER_PAGE);
  const paginatedApps = filteredApps.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const statusCounts = (applications || []).reduce(
    (acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      acc.all = (acc.all || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    await removeApp({ id: deleteTarget as any });
    setIsDeleting(false);
    setDeleteSuccess(true);
  };

  const handleDeleteClose = () => {
    setDeleteModalOpen(false);
    setDeleteTarget(null);
    setDeleteSuccess(false);
    setIsDeleting(false);
  };

  const handleStatusChange = async (appId: string, newStatus: Status) => {
    await updateStatus({ id: appId as any, status: newStatus });
    setStatusDropdownId(null);
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleExportCSV = () => {
    if (!filteredApps || filteredApps.length === 0) return;

    const headers = [
      "Job Title",
      "Company",
      "Status",
      "Resume File",
      "ATS Score (%)",
      "Matched Skills",
      "Missing Skills",
      "Notes",
      "Date Created",
      "Last Updated",
    ];

    const csvRows = [headers.join(",")];

    for (const app of filteredApps) {
      const matchedSkillsStr = (app.matchedSkills || []).join("; ");
      const missingSkillsStr = (app.missingSkills || []).join("; ");
      const notesStr = app.notes || "";
      const createdStr = new Date(app.createdAt).toISOString().split("T")[0];
      const updatedStr = new Date(app.updatedAt || app.createdAt).toISOString().split("T")[0];
      const statusLabel = STATUS_CONFIG[app.status as Status]?.label || app.status;

      const row = [
        escapeCsvField(app.jobTitle),
        escapeCsvField(app.company),
        escapeCsvField(statusLabel),
        escapeCsvField(app.resumeFileName || ""),
        escapeCsvField(app.atsScore !== null && app.atsScore !== undefined ? `${app.atsScore}%` : "N/A"),
        escapeCsvField(matchedSkillsStr),
        escapeCsvField(missingSkillsStr),
        escapeCsvField(notesStr),
        escapeCsvField(createdStr),
        escapeCsvField(updatedStr),
      ];

      csvRows.push(row.join(","));
    }

    const csvContent = "\uFEFF" + csvRows.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateSuffix = new Date().toISOString().split("T")[0];
    link.setAttribute("href", url);
    link.setAttribute("download", `shortlist_applications_${dateSuffix}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-4 py-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-heading text-xl font-bold text-navy mb-0.5">
            Applications
          </h1>
          <p className="text-sm text-muted-foreground">
            Track and manage your job applications & interview notes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={!filteredApps || filteredApps.length === 0}
            className="flex items-center gap-1.5 bg-white border border-border/60 hover:bg-cream text-navy font-medium h-9 px-3 text-sm rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            title="Export applications to CSV"
          >
            <Download className="h-4 w-4 text-navy/70" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-1.5 bg-lime text-navy hover:bg-lime/90 font-semibold h-9 px-4 text-sm rounded-lg transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>New Application</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search company, title, notes..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="w-full h-9 pl-9 pr-3 text-sm text-navy bg-white border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40"
          />
        </div>

        {/* Status filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => { setFilterStatus("all"); setCurrentPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filterStatus === "all"
                ? "bg-navy text-white"
                : "bg-white text-navy/70 border border-border/50 hover:bg-cream"
            }`}
          >
            All ({statusCounts.all || 0})
          </button>
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => { setFilterStatus(s); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterStatus === s
                  ? `${STATUS_CONFIG[s].bg} ${STATUS_CONFIG[s].color} border border-current/20`
                  : "bg-white text-navy/70 border border-border/50 hover:bg-cream"
              }`}
            >
              {STATUS_CONFIG[s].label} ({statusCounts[s] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Applications List */}
      {filteredApps.length === 0 ? (
        <div className="bg-white rounded-xl border border-border/50 p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-cream flex items-center justify-center mx-auto mb-3">
            <Briefcase className="h-6 w-6 text-muted-foreground/50" />
          </div>
          <p className="text-sm font-medium text-navy mb-1">
            {searchQuery || filterStatus !== "all"
              ? "No matching applications"
              : "No applications yet"}
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            {searchQuery || filterStatus !== "all"
              ? "Try adjusting your search or filters"
              : "Create your first job application to start tracking"}
          </p>
          {!searchQuery && filterStatus === "all" && (
            <button
              onClick={() => setShowNewModal(true)}
              className="bg-lime text-navy hover:bg-lime/90 font-semibold h-9 px-4 text-sm rounded-lg transition-colors cursor-pointer"
            >
              New Application
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {paginatedApps.map((app) => {
            const status = STATUS_CONFIG[app.status as Status] || STATUS_CONFIG.draft;
            const hasNotes = !!(app.notes && app.notes.trim().length > 0);

            return (
              <div
                key={app._id}
                className="bg-white rounded-xl border border-border/50 p-4 hover:shadow-md hover:border-lime/50 transition-all duration-200"
              >
                <div className="flex items-start md:items-center justify-between gap-4 flex-col md:flex-row">
                  {/* Left: icon & info */}
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    {/* Company icon */}
                    <div className="w-10 h-10 rounded-lg bg-navy flex items-center justify-center shrink-0 mt-0.5 md:mt-0">
                      <Building2 className="h-5 w-5 text-white" />
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-navy truncate">
                          {app.jobTitle}
                        </h3>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${status.bg} ${status.color}`}
                        >
                          {status.label}
                        </span>
                        {hasNotes && (
                          <span
                            onClick={() => setNotesModalApp(app)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 cursor-pointer transition-colors"
                            title="Click to view/edit notes"
                          >
                            <StickyNote className="h-3 w-3" />
                            Note
                          </span>
                        )}
                        {app.hasCoverLetter && (
                          <Link
                            href={`/dashboard/cover-letters?applicationId=${app._id}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-lime/20 text-navy hover:bg-lime/30 cursor-pointer transition-colors"
                            title="View tailored cover letter"
                          >
                            <Sparkles className="h-3 w-3 fill-navy" />
                            Cover Letter
                          </Link>
                        )}
                      </div>

                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-xs text-navy/70 flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {app.company}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          {app.resumeFileName}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(app.createdAt)}
                        </span>
                        {app.atsScore !== null && (
                          <span className="text-xs text-navy/70 flex items-center gap-1 font-medium">
                            <BarChart3 className="h-3 w-3 text-navy/60" />
                            ATS: {app.atsScore}%
                          </span>
                        )}
                      </div>

                      {/* Note preview if present */}
                      {hasNotes && (
                        <div
                          onClick={() => setNotesModalApp(app)}
                          className="mt-2 text-xs text-navy/80 bg-cream/70 hover:bg-cream rounded-lg px-2.5 py-1.5 flex items-start gap-1.5 border border-border/40 cursor-pointer transition-colors group"
                        >
                          <StickyNote className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <p className="line-clamp-1 italic text-navy/70 group-hover:text-navy transition-colors">
                            {app.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0 self-end md:self-center">
                    {/* Status dropdown */}
                    <div className="relative">
                      <button
                        onClick={() =>
                          setStatusDropdownId(
                            statusDropdownId === app._id ? null : app._id
                          )
                        }
                        className="flex items-center gap-1 px-2 py-1.5 text-xs text-muted-foreground hover:text-navy hover:bg-cream rounded-lg transition-colors cursor-pointer"
                      >
                        <span className={`${status.bg} ${status.color} px-2 py-0.5 rounded-full text-[11px] font-medium`}>
                          {status.label}
                        </span>
                        <ChevronDown className="h-3 w-3" />
                      </button>
                      {statusDropdownId === app._id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setStatusDropdownId(null)}
                          />
                          <div className="absolute right-0 top-full mt-1 z-20 bg-white rounded-lg shadow-lg border border-border/50 py-1 w-36">
                            {ALL_STATUSES.map((s) => (
                              <button
                                key={s}
                                onClick={() => handleStatusChange(app._id, s)}
                                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-cream transition-colors cursor-pointer ${
                                  app.status === s ? "font-semibold text-navy" : "text-navy/70"
                                }`}
                              >
                                <span
                                  className={`inline-block w-2 h-2 rounded-full mr-2 ${STATUS_CONFIG[s].bg} ${STATUS_CONFIG[s].color}`}
                                  style={{ backgroundColor: "currentColor" }}
                                />
                                {STATUS_CONFIG[s].label}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Notes button */}
                    <button
                      onClick={() => setNotesModalApp(app)}
                      className={`p-2 rounded-lg transition-colors cursor-pointer ${
                        hasNotes
                          ? "text-amber-700 bg-amber-50 hover:bg-amber-100"
                          : "text-muted-foreground hover:text-navy hover:bg-cream"
                      }`}
                      title={hasNotes ? "View/Edit Notes" : "Add Notes"}
                    >
                      <StickyNote className="h-4 w-4" />
                    </button>

                    {/* ATS Scanner link */}
                    <Link
                      href={`/dashboard/ats-scanner?resumeId=${app.resumeId}&applicationId=${app._id}`}
                      className="p-2 rounded-lg text-muted-foreground hover:text-navy hover:bg-cream transition-colors cursor-pointer"
                      title="Run ATS Scan"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </Link>

                    {/* Cover Letter link */}
                    <Link
                      href={`/dashboard/cover-letters?resumeId=${app.resumeId}&applicationId=${app._id}`}
                      className="p-2 rounded-lg text-muted-foreground hover:text-navy hover:bg-cream transition-colors cursor-pointer"
                      title="Generate Cover Letter"
                    >
                      <FileText className="h-4 w-4" />
                    </Link>

                    {/* Delete */}
                    <button
                      onClick={() => {
                        setDeleteTarget(app._id);
                        setDeleteSuccess(false);
                        setDeleteModalOpen(true);
                      }}
                      className="p-2 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {filteredApps.length > ITEMS_PER_PAGE && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredApps.length)} of {filteredApps.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-border/50 text-muted-foreground hover:text-navy hover:bg-cream transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  page === currentPage
                    ? "bg-navy text-white"
                    : "text-muted-foreground hover:text-navy hover:bg-cream"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-border/50 text-muted-foreground hover:text-navy hover:bg-cream transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Application Notes Modal */}
      {notesModalApp && (
        <NotesModal
          app={notesModalApp}
          onClose={() => setNotesModalApp(null)}
        />
      )}

      {/* New Application Modal */}
      <NewApplicationModal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        userId={user._id}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteModalOpen}
        onClose={handleDeleteClose}
        onConfirm={handleDelete}
        title="Delete Application"
        description="Are you sure you want to delete this application? This will also delete all related analyses and cover letters."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
        isSuccess={deleteSuccess}
        successMessage="Application deleted."
      />
    </div>
  );
}

// --- Application Notes Modal ---
function NotesModal({
  app,
  onClose,
}: {
  app: any;
  onClose: () => void;
}) {
  const updateNotes = useMutation(api.applications.updateNotes);
  const [notes, setNotes] = useState(app.notes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateNotes({
        id: app._id as any,
        notes: notes.trim(),
      });
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 700);
    } catch (err) {
      console.error("Failed to save notes", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="px-6 pt-5 pb-4 border-b border-border/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <StickyNote className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-navy">
                  Application Notes
                </h2>
                <p className="text-xs text-muted-foreground">
                  {app.jobTitle} • <span className="font-medium text-navy/80">{app.company}</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-navy hover:bg-cream transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-navy mb-1.5 block">
                Notes & Reminders
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add interview dates, recruiter contact details, salary discussions, preparation notes, questions asked..."
                rows={7}
                className="w-full px-3.5 py-2.5 text-sm text-navy border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-lime/50 resize-y placeholder:text-muted-foreground/60 leading-relaxed"
                autoFocus
              />
              <div className="flex justify-between items-center mt-1 text-[11px] text-muted-foreground">
                <span>Personal notes for this application</span>
                <span>{notes.length} characters</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-10 rounded-lg border border-border text-sm font-medium text-navy hover:bg-cream transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 h-10 rounded-lg bg-lime text-navy hover:bg-lime/90 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-sm"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : saved ? (
                  <>
                    <Check className="h-4 w-4 text-navy" />
                    Saved!
                  </>
                ) : (
                  "Save Notes"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

// --- New Application Modal ---
function NewApplicationModal({
  open,
  onClose,
  userId,
}: {
  open: boolean;
  onClose: () => void;
  userId: string;
}) {
  const router = useRouter();
  const createApp = useMutation(api.applications.create);
  const resumes = useQuery(
    api.resumes.listByUser,
    userId ? { userId: userId as any } : "skip"
  );

  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [resumeId, setResumeId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !jobTitle || !jobDescription || !resumeId) {
      setError("Company, Job Title, Resume, and Job Description are required");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      const appId = await createApp({
        userId: userId as any,
        resumeId: resumeId as any,
        company,
        jobTitle,
        jobDescription,
        notes: notes.trim() || undefined,
      });
      // Reset and close
      setCompany("");
      setJobTitle("");
      setJobDescription("");
      setNotes("");
      setResumeId("");
      onClose();
      // Redirect to ATS scanner with the new application
      router.push(
        `/dashboard/ats-scanner?resumeId=${resumeId}&applicationId=${appId}`
      );
    } catch {
      setError("Failed to create application");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div className="px-6 pt-6 pb-2">
            <h2 className="font-heading text-lg font-bold text-navy text-center">
              New Application
            </h2>
            <p className="text-sm text-muted-foreground text-center mt-1">
              Add a job application to track
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-6 pb-6 pt-2 space-y-3.5">
            {/* Company */}
            <div>
              <label className="text-xs font-medium text-navy mb-1 block">
                Company <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Google"
                className="w-full h-10 px-3 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
            </div>

            {/* Job Title */}
            <div>
              <label className="text-xs font-medium text-navy mb-1 block">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Frontend Developer"
                className="w-full h-10 px-3 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
            </div>

            {/* Resume Selector */}
            <div>
              <label className="text-xs font-medium text-navy mb-1 block">
                Resume <span className="text-red-500">*</span>
              </label>
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                className="w-full h-10 px-3 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 bg-white"
              >
                <option value="">Select a resume...</option>
                {(resumes || []).map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.fileName}
                  </option>
                ))}
              </select>
            </div>

            {/* Job Description */}
            <div>
              <label className="text-xs font-medium text-navy mb-1 block">
                Job Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                rows={4}
                className="w-full px-3 py-2 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 resize-y"
              />
            </div>

            {/* Initial Notes (Optional) */}
            <div>
              <label className="text-xs font-medium text-navy mb-1 block flex items-center justify-between">
                <span>Notes (Optional)</span>
                <span className="text-[11px] text-muted-foreground">e.g. Salary, recruiter contact</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes or reminders..."
                rows={2}
                className="w-full px-3 py-2 text-sm text-navy border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 resize-y"
              />
            </div>

            {error && (
              <p className="text-xs text-red-500">{error}</p>
            )}

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-10 rounded-lg border border-border text-sm font-medium text-navy hover:bg-cream transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 h-10 rounded-lg bg-lime text-navy hover:bg-lime/90 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Creating..." : "Create Application"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
