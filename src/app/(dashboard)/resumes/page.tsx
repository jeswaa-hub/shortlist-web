"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ResumeUpload } from "@/components/resume/ResumeUpload";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Trash2,
  Clock,
  File,
  Eye,
  Pencil,
} from "lucide-react";

export default function ResumesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const deleteResume = useMutation(api.resumes.remove);

  const resumes = useQuery(
    api.resumes.listByUser,
    user ? { userId: user._id as any } : "skip"
  );

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  // Fallback: if query is still loading after 5 seconds, show empty state
  const [showFallback, setShowFallback] = useState(false);
  useEffect(() => {
    if (resumes === undefined && user) {
      const timer = setTimeout(() => setShowFallback(true), 5000);
      return () => clearTimeout(timer);
    } else {
      setShowFallback(false);
    }
  }, [resumes, user]);

  if (authLoading) {
    return (
      <div className="px-4 py-4">
        <div className="mb-4">
          <Skeleton className="h-6 w-32 mb-1" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-[160px] rounded-xl mb-4" />
        <div className="space-y-3">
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
          <Button className="bg-lime text-navy hover:bg-lime/90">Sign In</Button>
        </Link>
      </div>
    );
  }

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTargetId(id);
    setDeleteSuccess(false);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    await deleteResume({ id: deleteTargetId as any });
    setIsDeleting(false);
    setDeleteSuccess(true);
  };

  const handleDeleteClose = () => {
    setDeleteModalOpen(false);
    setDeleteTargetId(null);
    setDeleteSuccess(false);
    setIsDeleting(false);
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="px-4 py-4">
      <div className="mb-4">
        <h1 className="font-heading text-xl font-bold text-navy mb-0.5">
          My Resumes
        </h1>
        <p className="text-sm text-muted-foreground">
          Upload and manage your resumes
        </p>
      </div>

      <ResumeUpload userId={user._id} />

      {/* Resumes List */}
      <div className="mt-4 space-y-3">
        {resumes === undefined ? (
          <>
            <Skeleton className="h-[80px] rounded-xl" />
            <Skeleton className="h-[80px] rounded-xl" />
          </>
        ) : resumes.length === 0 ? (
          <div className="bg-white rounded-xl border border-border/50">
            <EmptyState
              icon={FileText}
              title="No resumes uploaded yet"
              description="Upload your first resume to start analyzing it against job descriptions and generate tailored cover letters."
              actionLabel="Upload Resume"
              actionHref="#upload"
            />
          </div>
        ) : (
          resumes.map((resume) => (
            <Link
              key={resume._id}
              href={`/dashboard/resumes/${resume._id}`}
              className="block bg-white rounded-xl border border-border/50 p-4 hover:shadow-md hover:border-lime/50 transition-all duration-200 cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-cream flex items-center justify-center shrink-0">
                  <File className="h-5 w-5 text-navy/60" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-navy truncate">
                    {resume.fileName}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(resume.createdAt)}
                    </span>
                    <span className="text-[11px] text-muted-foreground uppercase">
                      {resume.fileType.includes("pdf") ? "PDF" : "DOCX"}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {Math.round(resume.extractedText.length / 1000)}k chars
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="p-2 rounded-lg text-muted-foreground hover:text-navy hover:bg-cream transition-colors">
                    <Eye className="h-4 w-4" />
                  </span>
                  <span className="p-2 rounded-lg text-muted-foreground hover:text-navy hover:bg-cream transition-colors">
                    <Pencil className="h-4 w-4" />
                  </span>
                  <button
                    onClick={(e) => handleDeleteClick(resume._id, e)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    aria-label="Delete resume"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteModalOpen}
        onClose={handleDeleteClose}
        onConfirm={handleDeleteConfirm}
        title="Delete Resume"
        description="Are you sure you want to delete this resume? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
        isSuccess={deleteSuccess}
        successMessage="Resume deleted successfully."
      />
    </div>
  );
}
