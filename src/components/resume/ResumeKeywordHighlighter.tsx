"use client";

import { useState, useEffect, useMemo } from "react";
import {
  User,
  Mail,
  Phone,
  Globe,
  MapPin,
  GraduationCap,
  Briefcase,
  Code2,
  FolderOpen,
  FileText,
  LayoutGrid,
  AlignLeft,
  Search,
  BookOpen,
  CheckCircle2,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { parseResumeText, type ResumeSection } from "@/lib/resume-parser";

export interface StructuredResume {
  name?: string;
  title?: string;
  contact?: string[];
  summary?: string;
  education?: { school?: string; degree?: string; years?: string }[];
  experience?: { role?: string; company?: string; dates?: string; bullets?: string[] }[];
  skills?: { category?: string; items?: string[] }[];
  projects?: { name?: string; tech?: string; bullets?: string[] }[];
}

interface ResumeKeywordHighlighterProps {
  resumeText: string;
  matchedSkills: string[];
  missingSkills?: string[];
  fileName?: string;
  resumeId?: string;
  activeSkillFilter?: string | null;
  onClearFilter?: () => void;
}

function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getCacheKey(resumeId: string, textLen: number) {
  return `resume-structure:${resumeId}:${textLen}`;
}

function getCached(resumeId: string, textLen: number): StructuredResume | null {
  try {
    const raw = localStorage.getItem(getCacheKey(resumeId, textLen));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setCache(resumeId: string, textLen: number, data: StructuredResume) {
  try {
    localStorage.setItem(getCacheKey(resumeId, textLen), JSON.stringify(data));
  } catch {}
}

/**
 * Highlights keywords within any text string
 */
function HighlightedText({
  text,
  matchedSkills = [],
  activeFilter,
  searchQuery = "",
}: {
  text: string;
  matchedSkills: string[];
  activeFilter?: string | null;
  searchQuery?: string;
}) {
  if (!text) return null;

  let skillsToHighlight = activeFilter
    ? [activeFilter]
    : matchedSkills.filter(Boolean);

  if (searchQuery.trim()) {
    skillsToHighlight = [...skillsToHighlight, searchQuery.trim()];
  }

  if (!skillsToHighlight.length) return <>{text}</>;

  const sortedSkills = [...skillsToHighlight].sort((a, b) => b.length - a.length);
  const pattern = `(${sortedSkills.map(escapeRegExp).join("|")})`;
  const regex = new RegExp(pattern, "gi");

  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = sortedSkills.some(
          (skill) => skill.toLowerCase() === part.toLowerCase()
        );

        if (isMatch) {
          const isSelected =
            activeFilter &&
            activeFilter.toLowerCase() === part.toLowerCase();

          return (
            <mark
              key={index}
              className={`font-semibold px-1.5 py-0.5 rounded transition-all duration-200 ${
                isSelected
                  ? "bg-lime text-navy shadow-xs ring-2 ring-navy/20 font-bold"
                  : "bg-emerald-100 text-emerald-950 border border-emerald-300"
              }`}
              title={`Matched keyword: ${part}`}
            >
              {part}
            </mark>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function ContactBadge({ line }: { line: string }) {
  if (/\S+@\S+\.\S+/.test(line)) {
    return (
      <a
        href={`mailto:${line}`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-cream text-navy/80 hover:text-navy hover:bg-cream/80 border border-border/40 transition-colors"
      >
        <Mail className="h-3 w-3 text-navy/60" />
        <span>{line}</span>
      </a>
    );
  }
  if (/https?:\/\/|www\./i.test(line)) {
    const href = line.startsWith("http") ? line : `https://${line}`;
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-cream text-navy hover:text-navy hover:bg-cream/80 border border-border/40 transition-colors"
      >
        <Globe className="h-3 w-3 text-navy/60" />
        <span className="truncate max-w-[200px]">{line.replace(/^https?:\/\//, "")}</span>
        <ExternalLink className="h-2.5 w-2.5 text-muted-foreground" />
      </a>
    );
  }
  if (
    /(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(
      line.replace(/[-–—]/g, "")
    ) &&
    line.replace(/\D/g, "").length >= 7
  ) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-cream text-navy/80 border border-border/40">
        <Phone className="h-3 w-3 text-navy/60" />
        <span>{line}</span>
      </div>
    );
  }
  if (/\b(st|street|ave|avenue|blvd|rd|road|dr|city|manila|philippines|usa|ny|ca)\b/i.test(line)) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-cream text-navy/80 border border-border/40">
        <MapPin className="h-3 w-3 text-navy/60" />
        <span>{line}</span>
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-cream text-navy/80 border border-border/40">
      <User className="h-3 w-3 text-navy/60" />
      <span>{line}</span>
    </div>
  );
}

export function ResumeKeywordHighlighter({
  resumeText,
  matchedSkills = [],
  fileName,
  resumeId,
  activeSkillFilter,
  onClearFilter,
}: ResumeKeywordHighlighterProps) {
  const [activeView, setActiveView] = useState<"categorized" | "document" | "raw">("categorized");
  const [searchQuery, setSearchQuery] = useState("");
  const [structured, setStructured] = useState<StructuredResume | null>(null);
  const [isStructuring, setIsStructuring] = useState(false);

  // Load structured data (cached or via API)
  useEffect(() => {
    if (!resumeText) return;

    const cacheId = resumeId || fileName || "current";
    const cached = getCached(cacheId, resumeText.length);
    if (cached) {
      setStructured(cached);
      return;
    }

    let cancelled = false;
    setIsStructuring(true);

    fetch("/api/resume-structure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeText }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data && (data.contact || data.experience || data.skills || data.summary)) {
          setStructured(data);
          setCache(cacheId, resumeText.length, data);
        }
      })
      .catch((err) => {
        console.warn("Could not fetch AI structure, falling back to parser:", err);
      })
      .finally(() => {
        if (!cancelled) setIsStructuring(false);
      });

    return () => {
      cancelled = true;
    };
  }, [resumeText, resumeId, fileName]);

  // Fallback section parser if AI structuring is still loading or unavailable
  const fallbackSections = useMemo<ResumeSection[]>(() => {
    return parseResumeText(resumeText);
  }, [resumeText]);

  const wordCount = useMemo(() => {
    return resumeText.split(/\s+/).filter(Boolean).length;
  }, [resumeText]);

  return (
    <div className="bg-white rounded-2xl border border-border/50 overflow-hidden flex flex-col h-full shadow-xs">
      {/* Document Inspector Header */}
      <div className="p-4 border-b border-border/40 bg-cream/30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center shrink-0 shadow-2xs">
            <BookOpen className="h-4 w-4 text-lime" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-navy">
                {fileName || "Resume Inspector"}
              </h3>
              <span className="text-[11px] text-muted-foreground bg-white px-2 py-0.5 rounded-full border border-border/40">
                {wordCount} words
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {activeSkillFilter ? (
                <span>
                  Filtering for: <strong className="text-navy">{activeSkillFilter}</strong>{" "}
                  <button
                    onClick={onClearFilter}
                    className="text-emerald-700 underline ml-1 cursor-pointer font-medium hover:text-emerald-900"
                  >
                    (Clear)
                  </button>
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  Matched keywords highlighted in emerald
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Quick Search inside resume */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Find in text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 pr-2.5 text-xs text-navy bg-white border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime/40 w-32 sm:w-36 transition-all"
            />
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-cream rounded-lg p-0.5 border border-border/40 text-xs">
            <button
              type="button"
              onClick={() => setActiveView("categorized")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                activeView === "categorized"
                  ? "bg-white text-navy shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-navy"
              }`}
              title="Organized resume sections"
            >
              <LayoutGrid className="h-3 w-3 text-navy" />
              Organized
            </button>
            <button
              type="button"
              onClick={() => setActiveView("document")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                activeView === "document"
                  ? "bg-white text-navy shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-navy"
              }`}
              title="Clean document text view"
            >
              <FileText className="h-3 w-3 text-emerald-600" />
              Document
            </button>
            <button
              type="button"
              onClick={() => setActiveView("raw")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                activeView === "raw"
                  ? "bg-white text-navy shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-navy"
              }`}
              title="Raw unformatted text"
            >
              <AlignLeft className="h-3 w-3" />
              Raw
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-4 sm:p-5 bg-[#F9F9F7] flex-1 overflow-y-auto max-h-[640px] space-y-4">
        {/* VIEW 1: ORGANIZED / CATEGORIZED RESUME */}
        {activeView === "categorized" && (
          <div className="space-y-4">
            {isStructuring && !structured ? (
              <div className="space-y-3 p-4 bg-white rounded-xl border border-border/50">
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-24 w-full rounded-lg mt-4" />
              </div>
            ) : structured ? (
              <>
                {/* 1. Header / Contact Card */}
                {(structured.name || structured.title || (structured.contact && structured.contact.length > 0)) && (
                  <div className="bg-white rounded-xl border border-border/50 p-5 shadow-2xs">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        {structured.name && (
                          <h2 className="font-heading text-lg font-bold text-navy tracking-tight">
                            <HighlightedText
                              text={structured.name}
                              matchedSkills={matchedSkills}
                              activeFilter={activeSkillFilter}
                              searchQuery={searchQuery}
                            />
                          </h2>
                        )}
                        {structured.title && (
                          <p className="text-xs font-semibold text-emerald-800 mt-0.5">
                            <HighlightedText
                              text={structured.title}
                              matchedSkills={matchedSkills}
                              activeFilter={activeSkillFilter}
                              searchQuery={searchQuery}
                            />
                          </p>
                        )}
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-cream flex items-center justify-center shrink-0">
                        <User className="h-4 w-4 text-navy" />
                      </div>
                    </div>

                    {structured.contact && structured.contact.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/40 mt-3">
                        {structured.contact.map((line, i) => (
                          <ContactBadge key={i} line={line} />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Summary */}
                {structured.summary && (
                  <div className="bg-white rounded-xl border border-border/50 p-4 shadow-2xs">
                    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/30">
                      <div className="w-6 h-6 rounded-md bg-navy flex items-center justify-center">
                        <FileText className="h-3.5 w-3.5 text-lime" />
                      </div>
                      <h4 className="font-heading text-xs font-bold text-navy uppercase tracking-wider">
                        Professional Summary
                      </h4>
                    </div>
                    <p className="text-xs text-navy/85 leading-relaxed font-sans">
                      <HighlightedText
                        text={structured.summary}
                        matchedSkills={matchedSkills}
                        activeFilter={activeSkillFilter}
                        searchQuery={searchQuery}
                      />
                    </p>
                  </div>
                )}

                {/* 3. Work Experience */}
                {structured.experience && structured.experience.length > 0 && (
                  <div className="bg-white rounded-xl border border-border/50 p-4 shadow-2xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                      <div className="w-6 h-6 rounded-md bg-navy flex items-center justify-center">
                        <Briefcase className="h-3.5 w-3.5 text-white" />
                      </div>
                      <h4 className="font-heading text-xs font-bold text-navy uppercase tracking-wider">
                        Work Experience
                      </h4>
                    </div>

                    <div className="space-y-4">
                      {structured.experience.map((exp, i) => (
                        <div key={i} className="relative pl-3.5 border-l-2 border-lime/60 py-0.5">
                          <div className="flex items-baseline justify-between gap-2 flex-wrap">
                            <span className="text-xs font-bold text-navy">
                              <HighlightedText
                                text={exp.role || "Role"}
                                matchedSkills={matchedSkills}
                                activeFilter={activeSkillFilter}
                                searchQuery={searchQuery}
                              />
                            </span>
                            {exp.dates && (
                              <span className="text-[10px] text-muted-foreground bg-cream px-2 py-0.5 rounded-full border border-border/30">
                                {exp.dates}
                              </span>
                            )}
                          </div>
                          {exp.company && (
                            <p className="text-[11px] font-medium text-navy/70 mb-1.5">
                              <HighlightedText
                                text={exp.company}
                                matchedSkills={matchedSkills}
                                activeFilter={activeSkillFilter}
                                searchQuery={searchQuery}
                              />
                            </p>
                          )}
                          {exp.bullets && exp.bullets.length > 0 && (
                            <ul className="space-y-1.5 mt-1">
                              {exp.bullets.map((b, j) => (
                                <li key={j} className="text-xs text-navy/80 leading-relaxed flex items-start gap-2">
                                  <span className="text-lime text-base leading-none shrink-0 mt-0.5">•</span>
                                  <span>
                                    <HighlightedText
                                      text={b}
                                      matchedSkills={matchedSkills}
                                      activeFilter={activeSkillFilter}
                                      searchQuery={searchQuery}
                                    />
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Technical Skills */}
                {structured.skills && structured.skills.length > 0 && (
                  <div className="bg-white rounded-xl border border-border/50 p-4 shadow-2xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                      <div className="w-6 h-6 rounded-md bg-lime flex items-center justify-center">
                        <Code2 className="h-3.5 w-3.5 text-navy" />
                      </div>
                      <h4 className="font-heading text-xs font-bold text-navy uppercase tracking-wider">
                        Technical Skills
                      </h4>
                    </div>

                    <div className="space-y-3">
                      {structured.skills.map((group, i) => (
                        <div key={i}>
                          {group.category && (
                            <p className="text-[11px] font-semibold text-navy/70 uppercase tracking-wide mb-1.5">
                              {group.category}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-1.5">
                            {group.items?.map((skill, j) => {
                              const isMatched = matchedSkills.some(
                                (m) => m.toLowerCase() === skill.toLowerCase()
                              );
                              const isSelected =
                                activeSkillFilter &&
                                activeSkillFilter.toLowerCase() === skill.toLowerCase();

                              return (
                                <span
                                  key={j}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                                    isSelected
                                      ? "bg-lime text-navy font-bold shadow-xs ring-2 ring-navy/20"
                                      : isMatched
                                      ? "bg-emerald-50 text-emerald-900 border border-emerald-300 font-semibold"
                                      : "bg-cream text-navy/80 border border-border/40"
                                  }`}
                                >
                                  {isMatched && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                                  {skill}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Education */}
                {structured.education && structured.education.length > 0 && (
                  <div className="bg-white rounded-xl border border-border/50 p-4 shadow-2xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                      <div className="w-6 h-6 rounded-md bg-navy flex items-center justify-center">
                        <GraduationCap className="h-3.5 w-3.5 text-white" />
                      </div>
                      <h4 className="font-heading text-xs font-bold text-navy uppercase tracking-wider">
                        Education
                      </h4>
                    </div>

                    <div className="space-y-3">
                      {structured.education.map((edu, i) => (
                        <div key={i} className="flex justify-between items-baseline gap-2 flex-wrap">
                          <div>
                            {edu.school && (
                              <p className="text-xs font-bold text-navy">
                                <HighlightedText
                                  text={edu.school}
                                  matchedSkills={matchedSkills}
                                  activeFilter={activeSkillFilter}
                                  searchQuery={searchQuery}
                                />
                              </p>
                            )}
                            {edu.degree && (
                              <p className="text-[11px] text-navy/75 mt-0.5">
                                <HighlightedText
                                  text={edu.degree}
                                  matchedSkills={matchedSkills}
                                  activeFilter={activeSkillFilter}
                                  searchQuery={searchQuery}
                                />
                              </p>
                            )}
                          </div>
                          {edu.years && (
                            <span className="text-[10px] text-muted-foreground bg-cream px-2 py-0.5 rounded-full border border-border/30">
                              {edu.years}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. Projects */}
                {structured.projects && structured.projects.length > 0 && (
                  <div className="bg-white rounded-xl border border-border/50 p-4 shadow-2xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                      <div className="w-6 h-6 rounded-md bg-navy flex items-center justify-center">
                        <FolderOpen className="h-3.5 w-3.5 text-lime" />
                      </div>
                      <h4 className="font-heading text-xs font-bold text-navy uppercase tracking-wider">
                        Key Projects
                      </h4>
                    </div>

                    <div className="space-y-3">
                      {structured.projects.map((proj, i) => (
                        <div key={i} className="relative pl-3.5 border-l-2 border-lime/60 py-0.5">
                          <p className="text-xs font-bold text-navy">
                            <HighlightedText
                              text={proj.name || "Project"}
                              matchedSkills={matchedSkills}
                              activeFilter={activeSkillFilter}
                              searchQuery={searchQuery}
                            />
                          </p>
                          {proj.tech && (
                            <span className="inline-block text-[10px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 mt-1 mb-1.5">
                              {proj.tech}
                            </span>
                          )}
                          {proj.bullets && proj.bullets.length > 0 && (
                            <ul className="space-y-1 mt-1">
                              {proj.bullets.map((b, j) => (
                                <li key={j} className="text-xs text-navy/80 leading-relaxed flex items-start gap-2">
                                  <span className="text-lime text-base leading-none shrink-0 mt-0.5">•</span>
                                  <span>
                                    <HighlightedText
                                      text={b}
                                      matchedSkills={matchedSkills}
                                      activeFilter={activeSkillFilter}
                                      searchQuery={searchQuery}
                                    />
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              // Fallback parsed sections
              <div className="space-y-3">
                {fallbackSections.map((sec, i) => (
                  <div key={i} className="bg-white rounded-xl border border-border/50 p-4 shadow-2xs">
                    <h4 className="font-heading text-xs font-bold text-navy uppercase tracking-wider mb-2 pb-1.5 border-b border-border/30">
                      {sec.title}
                    </h4>
                    <div className="space-y-1">
                      {sec.lines.map((line, j) => (
                        <p key={j} className="text-xs text-navy/85 leading-relaxed font-sans">
                          <HighlightedText
                            text={line}
                            matchedSkills={matchedSkills}
                            activeFilter={activeSkillFilter}
                            searchQuery={searchQuery}
                          />
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: FORMATTED DOCUMENT PAPER */}
        {activeView === "document" && (
          <div className="bg-white rounded-xl p-6 sm:p-8 shadow-xs border border-border/30 font-sans text-xs leading-relaxed text-navy space-y-4">
            {fallbackSections.map((sec, i) => (
              <div key={i} className="space-y-1.5">
                <h4 className="font-heading text-xs font-bold text-navy uppercase tracking-wider pb-1 border-b border-border/30">
                  {sec.title}
                </h4>
                <div className="space-y-1">
                  {sec.lines.map((line, j) => (
                    <p key={j} className="leading-relaxed">
                      <HighlightedText
                        text={line}
                        matchedSkills={matchedSkills}
                        activeFilter={activeSkillFilter}
                        searchQuery={searchQuery}
                      />
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIEW 3: RAW TEXT */}
        {activeView === "raw" && (
          <div className="bg-white rounded-xl p-5 shadow-xs border border-border/30 font-mono text-[11px] leading-relaxed text-navy whitespace-pre-wrap selection:bg-lime selection:text-navy">
            {resumeText}
          </div>
        )}
      </div>
    </div>
  );
}
