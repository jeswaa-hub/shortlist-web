"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { FormattedResumeText, type StructuredResume } from "@/components/resume/FormattedResumeText";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Save,
  Download,
  Clock,
  FileText,
  Trash2,
  Pencil,
  X,
  ScanSearch,
  Mail,
} from "lucide-react";

export default function ResumeDetailPage() {
  const { user, isLoading: authLoading } = useAuth();
  const params = useParams();
  const router = useRouter();
  const resumeId = params.id as string;

  const resume = useQuery(
    api.resumes.get,
    resumeId ? { id: resumeId as any } : "skip"
  );

  const updateResume = useMutation(api.resumes.update);
  const deleteResume = useMutation(api.resumes.remove);

  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [structuredData, setStructuredData] = useState<StructuredResume | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    if (resume) {
      setEditedText(resume.extractedText);
    }
  }, [resume]);

  if (authLoading || resume === undefined) {
    return (
      <div className="px-4 py-4">
        <Skeleton className="h-6 w-32 mb-4" />
        <Skeleton className="h-[400px] rounded-xl" />
      </div>
    );
  }

  if (!user || (!resume && !deleted)) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">Resume not found</p>
        <Link href="/dashboard/resumes">
          <Button className="bg-lime text-navy hover:bg-lime/90">
            Back to Resumes
          </Button>
        </Link>
      </div>
    );
  }

  const handleSave = async () => {
    setIsSaving(true);
    await updateResume({
      id: resumeId as any,
      extractedText: editedText,
    });
    setIsSaving(false);
    setIsEditing(false);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    await deleteResume({ id: resumeId as any });
    setIsDeleting(false);
    setDeleteSuccess(true);
    setDeleted(true);
    setTimeout(() => router.push("/dashboard/resumes"), 1200);
  };

  const handleDeleteClose = () => {
    setDeleteModalOpen(false);
    setDeleteSuccess(false);
    setIsDeleting(false);
    if (deleted) {
      router.push("/dashboard/resumes");
    }
  };

  const handleDownloadPDF = async () => {
    if (!resume) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "mm", format: "a4" });

    // Design Tokens & Colors
    const black = [15, 23, 42] as const; // Solid dark / black
    const navy = [20, 33, 61] as const;
    const dark = [35, 42, 54] as const;
    const muted = [100, 110, 125] as const;
    const lineBlack = [30, 41, 59] as const; // Professional clean black/slate line

    // 1-Page Layout Dimensions
    const pageW = 210;
    const marginL = 14;
    const marginR = 14;
    const contentW = pageW - marginL - marginR; // 182mm
    let y = 14;

    const drawSectionHeader = (title: string) => {
      y += 3.5;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.8);
      doc.setTextColor(...navy);
      doc.text(title.toUpperCase(), marginL, y);
      y += 1.6;
      doc.setDrawColor(...lineBlack);
      doc.setLineWidth(0.45);
      doc.line(marginL, y, marginL + contentW, y);
      y += 4.5;
    };

    const drawBullets = (bullets: string[]) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.2);
      doc.setTextColor(...dark);
      for (const b of bullets) {
        const wrapped = doc.splitTextToSize(b, contentW - 6);
        doc.text("•", marginL + 1.2, y);
        doc.text(wrapped, marginL + 5, y);
        y += wrapped.length * 4.3;
      }
    };

    const data = structuredData;

    if (data) {
      // === 1-PAGE STRUCTURED RESUME ===

      // Candidate Name
      if (data.name) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(19);
        doc.setTextColor(...navy);
        doc.text(data.name, marginL, y);
        y += 7.0;
      }

      // Title / Target Role
      if (data.title) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.8);
        doc.setTextColor(...black);
        doc.text(data.title, marginL, y);
        y += 4.8;
      }

      // Contact Line (Email, Phone, Portfolio, Address)
      if (data.contact && data.contact.length > 0) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(...muted);
        const contactStr = data.contact.join("   |   ");
        const contactLines = doc.splitTextToSize(contactStr, contentW);
        doc.text(contactLines, marginL, y);
        y += contactLines.length * 3.8 + 2.5;
      }

      // Header Separator Line (Black)
      doc.setDrawColor(...lineBlack);
      doc.setLineWidth(0.45);
      doc.line(marginL, y, marginL + contentW, y);
      y += 2.5;

      // 1. Professional Summary
      if (data.summary) {
        drawSectionHeader("Summary");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.4);
        doc.setTextColor(...dark);
        const summaryLines = doc.splitTextToSize(data.summary, contentW);
        for (const line of summaryLines) {
          doc.text(line, marginL, y);
          y += 4.2;
        }
        y += 2;
      }

      // 2. Education
      if (data.education && data.education.length > 0) {
        drawSectionHeader("Education");
        for (const edu of data.education) {
          if (edu.school) {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.setTextColor(...navy);
            const yearsW = edu.years ? doc.getTextWidth(edu.years) + 6 : 0;
            const schoolLines = doc.splitTextToSize(edu.school, contentW - yearsW);
            doc.text(schoolLines[0], marginL, y);
            if (edu.years) {
              doc.setFont("helvetica", "normal");
              doc.setFontSize(8.8);
              doc.setTextColor(...muted);
              doc.text(edu.years, marginL + contentW, y, { align: "right" });
            }
            for (let sIdx = 1; sIdx < schoolLines.length; sIdx++) {
              y += 4.0;
              doc.setFont("helvetica", "bold");
              doc.setTextColor(...navy);
              doc.text(schoolLines[sIdx], marginL, y);
            }
            y += 4.3;
          }
          if (edu.degree) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.4);
            doc.setTextColor(...dark);
            const degLines = doc.splitTextToSize(edu.degree, contentW);
            for (const dLine of degLines) {
              doc.text(dLine, marginL, y);
              y += 4.1;
            }
          }
          y += 1.5;
        }
      }

      // 3. Work Experience
      if (data.experience && data.experience.length > 0) {
        drawSectionHeader("Work Experience");
        for (const exp of data.experience) {
          if (exp.role) {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.setTextColor(...navy);
            const datesW = exp.dates ? doc.getTextWidth(exp.dates) + 6 : 0;
            const roleLines = doc.splitTextToSize(exp.role, contentW - datesW);
            doc.text(roleLines[0], marginL, y);
            if (exp.dates) {
              doc.setFont("helvetica", "normal");
              doc.setFontSize(8.8);
              doc.setTextColor(...muted);
              doc.text(exp.dates, marginL + contentW, y, { align: "right" });
            }
            for (let rIdx = 1; rIdx < roleLines.length; rIdx++) {
              y += 4.0;
              doc.setFont("helvetica", "bold");
              doc.setTextColor(...navy);
              doc.text(roleLines[rIdx], marginL, y);
            }
            y += 4.3;
          }
          if (exp.company) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.3);
            doc.setTextColor(...muted);
            const compLines = doc.splitTextToSize(exp.company, contentW);
            for (const cLine of compLines) {
              doc.text(cLine, marginL, y);
              y += 4.0;
            }
          }
          if (exp.bullets && exp.bullets.length > 0) {
            drawBullets(exp.bullets);
          }
          y += 2.0;
        }
      }

      // 4. Technical Skills (Clean inline rendering without text overlap)
      if (data.skills && data.skills.length > 0) {
        drawSectionHeader("Technical Skills");
        for (const group of data.skills) {
          const categoryLabel = group.category ? `${group.category}: ` : "";
          const itemsText = (group.items || []).join(", ");
          const fullSkillString = `${categoryLabel}${itemsText}`;

          doc.setFont("helvetica", "normal");
          doc.setFontSize(9.2);
          doc.setTextColor(...dark);

          const skillLines = doc.splitTextToSize(fullSkillString, contentW);
          for (let lIdx = 0; lIdx < skillLines.length; lIdx++) {
            const currentLine = skillLines[lIdx];
            if (lIdx === 0 && group.category && currentLine.startsWith(group.category)) {
              // Draw Category in bold navy
              doc.setFont("helvetica", "bold");
              doc.setFontSize(9.5);
              doc.setTextColor(...navy);
              const catHeader = `${group.category}: `;
              doc.text(catHeader, marginL, y);

              // Draw remaining items in normal dark font
              const catOffset = doc.getTextWidth(catHeader);
              doc.setFont("helvetica", "normal");
              doc.setFontSize(9.2);
              doc.setTextColor(...dark);
              const remainingSkills = currentLine.slice(catHeader.length);
              doc.text(remainingSkills, marginL + catOffset, y);
            } else {
              doc.setFont("helvetica", "normal");
              doc.setFontSize(9.2);
              doc.setTextColor(...dark);
              doc.text(currentLine, marginL, y);
            }
            y += 4.2;
          }
          y += 1.0;
        }
      }

      // 5. Projects (Clean title & tech wrapping without overlap)
      if (data.projects && data.projects.length > 0) {
        drawSectionHeader("Projects");
        for (const proj of data.projects) {
          if (proj.name) {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.setTextColor(...navy);

            const projectFullTitle = proj.tech
              ? `${proj.name}  (${proj.tech})`
              : proj.name;

            const titleWrapped = doc.splitTextToSize(projectFullTitle, contentW);
            for (let tIdx = 0; tIdx < titleWrapped.length; tIdx++) {
              const lineText = titleWrapped[tIdx];
              doc.setFont("helvetica", "bold");
              doc.setTextColor(...navy);
              doc.text(lineText, marginL, y);
              y += 4.3;
            }
          }
          if (proj.bullets && proj.bullets.length > 0) {
            drawBullets(proj.bullets);
          }
          y += 2.0;
        }
      }
    } else {
      // === FALLBACK: Clean 1-Page Text PDF ===
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.4);
      doc.setTextColor(...dark);
      const lines = doc.splitTextToSize(resume.extractedText, contentW);
      for (const line of lines) {
        doc.text(line, marginL, y);
        y += 4.2;
      }
    }

    doc.save(`${resume.fileName.replace(/\.[^/.]+$/, "")}.pdf`);
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="px-4 py-4">
      {/* Header + Content — only render when resume exists */}
      {resume && (
        <>
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/resumes"
                className="p-2 rounded-lg hover:bg-cream transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 text-navy" />
              </Link>
              <div>
                <h1 className="font-heading text-xl font-bold text-navy truncate max-w-[300px]">
                  {resume.fileName}
                </h1>
                <div className="flex items-center gap-3 mt-0.5">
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
            </div>
            <div className="flex items-center gap-2">
              {/* Quick Actions - Top Right */}
              <Link
                href={`/dashboard/ats-scanner?resumeId=${resume._id}`}
                className="flex items-center gap-1.5 bg-navy text-white hover:bg-navy/90 font-medium h-8 px-3 text-xs rounded-lg transition-colors cursor-pointer"
              >
                <ScanSearch className="h-3.5 w-3.5" />
                ATS Scanner
              </Link>
              <Link
                href={`/dashboard/cover-letters?resumeId=${resume._id}`}
                className="flex items-center gap-1.5 bg-lime text-navy hover:bg-lime/90 font-medium h-8 px-3 text-xs rounded-lg transition-colors cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
                Cover Letter
              </Link>

              {isEditing ? (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsEditing(false);
                      setEditedText(resume.extractedText);
                    }}
                    className="text-muted-foreground hover:text-navy cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-lime text-navy hover:bg-lime/90 cursor-pointer"
                  >
                    {isSaving ? (
                      <div className="h-4 w-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="text-muted-foreground hover:text-navy cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDownloadPDF}
                    className="text-muted-foreground hover:text-navy cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeleteSuccess(false);
                      setDeleteModalOpen(true);
                    }}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="bg-white rounded-xl border border-border/50">
            <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-navy flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                Extracted Text
              </h2>
              <span className="text-[11px] text-muted-foreground">
                {editedText.length.toLocaleString()} characters
              </span>
            </div>
            <div className="p-4">
              <FormattedResumeText
                text={resume.extractedText}
                isEditing={isEditing}
                value={editedText}
                onChange={setEditedText}
                resumeId={resume._id}
                onStructuredChange={setStructuredData}
              />
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal — always rendered */}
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
        successMessage="Resume deleted successfully. Redirecting..."
      />
    </div>
  );
}
