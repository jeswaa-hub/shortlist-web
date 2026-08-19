"use client";

import { useState, useEffect } from "react";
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
  AlignLeft,
  LayoutGrid,
  Plus,
  Trash2,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// --- Structured resume type from AI ---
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

interface FormattedResumeTextProps {
  text: string;
  isEditing?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  resumeId?: string;
}

// --- Cache helpers ---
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

// --- Main component ---
export function FormattedResumeText({
  text,
  isEditing,
  value,
  onChange,
  resumeId,
  onStructuredChange,
}: FormattedResumeTextProps & { onStructuredChange?: (data: StructuredResume | null) => void }) {
  const [view, setView] = useState<"categorized" | "raw">("categorized");
  const [structured, setStructured] = useState<StructuredResume | null>(null);
  const [structuring, setStructuring] = useState(false);
  const [structureFailed, setStructureFailed] = useState(false);

  useEffect(() => {
    if (!resumeId || isEditing) return;

    const cached = getCached(resumeId, text.length);
    if (cached) {
      setStructured(cached);
      onStructuredChange?.(cached);
      return;
    }

    let cancelled = false;
    setStructuring(true);
    setStructureFailed(false);

    fetch("/api/resume-structure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeText: text }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data && (data.contact || data.experience || data.skills)) {
          setStructured(data);
          setCache(resumeId, text.length, data);
          onStructuredChange?.(data);
        } else {
          setStructureFailed(true);
        }
      })
      .catch(() => {
        if (!cancelled) setStructureFailed(true);
      })
      .finally(() => {
        if (!cancelled) setStructuring(false);
      });

    return () => {
      cancelled = true;
    };
  }, [resumeId, text, isEditing]);

  if (isEditing) {
    // Use structured edit view if we have structured data
    if (structured) {
      return (
        <EditView
          data={structured}
          onChange={(newData) => {
            setStructured(newData);
            onStructuredChange?.(newData);
          }}
          rawText={value || ""}
          onRawChange={onChange}
        />
      );
    }
    // Fallback to raw textarea
    return (
      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full min-h-[500px] text-sm text-navy leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-lime/40 rounded-lg p-3 border border-border/50"
        placeholder="Extracted resume text..."
      />
    );
  }

  return (
    <div>
      {/* View Toggle */}
      <div className="flex items-center gap-1 mb-3 p-1 bg-cream rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setView("categorized")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            view === "categorized"
              ? "bg-white text-navy shadow-sm"
              : "text-muted-foreground hover:text-navy"
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          Categorized
        </button>
        <button
          type="button"
          onClick={() => setView("raw")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            view === "raw"
              ? "bg-white text-navy shadow-sm"
              : "text-muted-foreground hover:text-navy"
          }`}
        >
          <AlignLeft className="h-3.5 w-3.5" />
          Raw Text
        </button>
      </div>

      {view === "categorized" ? (
        structuring ? (
          <StructuringSkeleton />
        ) : structured ? (
          <StructuredView data={structured} />
        ) : (
          <RawView text={text} structured={null} />
        )
      ) : (
        <RawView text={text} structured={structured} />
      )}
    </div>
  );
}

// --- Structured View (AI-powered) ---
function StructuredView({ data }: { data: StructuredResume }) {
  return (
    <div className="space-y-3">
      {/* Header */}
      {(data.name || data.title || (data.contact && data.contact.length > 0)) && (
        <div className="bg-white rounded-xl border border-border/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-cream flex items-center justify-center">
              <User className="h-4 w-4 text-navy" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">
              {data.name || "Contact"}
            </h3>
          </div>
          {data.title && (
            <p className="text-sm text-muted-foreground mb-2">{data.title}</p>
          )}
          {data.contact && data.contact.length > 0 && (
            <div className="space-y-1.5">
              {data.contact.map((line, i) => (
                <ContactLine key={i} line={line} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Summary */}
      {data.summary && (
        <div className="bg-white rounded-xl border border-border/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-cream flex items-center justify-center">
              <FileText className="h-4 w-4 text-navy" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Summary</h3>
          </div>
          <p className="text-sm text-navy/80 leading-relaxed">{data.summary}</p>
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="bg-white rounded-xl border border-border/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-cream flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-navy" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Education</h3>
          </div>
          <div className="space-y-2">
            {data.education.map((edu, i) => (
              <div key={i}>
                {edu.school && (
                  <p className="text-sm font-semibold text-navy">{edu.school}</p>
                )}
                {edu.degree && (
                  <p className="text-sm text-navy/80">{edu.degree}</p>
                )}
                {edu.years && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">{edu.years}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="bg-white rounded-xl border border-border/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center">
              <Briefcase className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Work Experience</h3>
          </div>
          <div className="space-y-4">
            {data.experience.map((exp, i) => (
              <div key={i} className="relative pl-4 border-l-2 border-lime/40">
                {exp.role && (
                  <p className="text-sm font-semibold text-navy">{exp.role}</p>
                )}
                {exp.company && (
                  <p className="text-xs text-navy/70">{exp.company}</p>
                )}
                {exp.dates && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">{exp.dates}</p>
                )}
                {exp.bullets && exp.bullets.length > 0 && (
                  <ul className="mt-1.5 space-y-1">
                    {exp.bullets.map((b, j) => (
                      <li key={j} className="text-sm text-navy/80 leading-relaxed flex gap-2">
                        <span className="text-lime mt-1.5 shrink-0">&#8226;</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="bg-white rounded-xl border border-border/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-lime flex items-center justify-center">
              <Code2 className="h-4 w-4 text-navy" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Technical Skills</h3>
          </div>
          <div className="space-y-3">
            {data.skills.map((group, i) => (
              <div key={i}>
                {group.category && (
                  <p className="text-xs font-semibold text-navy/60 uppercase tracking-wide mb-1.5">
                    {group.category}
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {group.items && group.items.map((skill, j) => (
                    <span
                      key={j}
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-cream text-navy border border-border/30"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {data.projects && data.projects.length > 0 && (
        <div className="bg-white rounded-xl border border-border/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center">
              <FolderOpen className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Projects</h3>
          </div>
          <div className="space-y-4">
            {data.projects.map((proj, i) => (
              <div key={i} className="relative pl-4 border-l-2 border-lime/40">
                {proj.name && (
                  <p className="text-sm font-semibold text-navy">{proj.name}</p>
                )}
                {proj.tech && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">{proj.tech}</p>
                )}
                {proj.bullets && proj.bullets.length > 0 && (
                  <ul className="mt-1.5 space-y-1">
                    {proj.bullets.map((b, j) => (
                      <li key={j} className="text-sm text-navy/80 leading-relaxed flex gap-2">
                        <span className="text-lime mt-1.5 shrink-0">&#8226;</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// --- Structured Edit View ---
function EditView({
  data,
  onChange,
  rawText,
  onRawChange,
}: {
  data: StructuredResume;
  onChange: (data: StructuredResume) => void;
  rawText: string;
  onRawChange?: (text: string) => void;
}) {
  const update = (updates: Partial<StructuredResume>) => {
    onChange({ ...data, ...updates });
  };

  // Sync structured changes back to raw text
  useEffect(() => {
    if (!onRawChange) return;
    const lines: string[] = [];
    if (data.name) lines.push(data.name);
    if (data.title) lines.push(data.title);
    if (data.contact) lines.push(...data.contact);
    if (data.summary) lines.push(data.summary);
    if (data.education) {
      for (const e of data.education) {
        if (e.school) lines.push(e.school);
        if (e.degree) lines.push(e.degree);
        if (e.years) lines.push(e.years);
      }
    }
    if (data.experience) {
      for (const e of data.experience) {
        if (e.role) lines.push(e.role);
        if (e.company) lines.push(e.company);
        if (e.dates) lines.push(e.dates);
        if (e.bullets) lines.push(...e.bullets);
      }
    }
    if (data.skills) {
      for (const g of data.skills) {
        if (g.items) lines.push(...g.items);
      }
    }
    if (data.projects) {
      for (const p of data.projects) {
        if (p.name) lines.push(p.name);
        if (p.tech) lines.push(p.tech);
        if (p.bullets) lines.push(...p.bullets);
      }
    }
    onRawChange(lines.join("\n"));
  }, [data]);

  return (
    <div className="space-y-4">
      {/* Header / Contact */}
      <div className="bg-white rounded-xl border border-border/50 p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-cream flex items-center justify-center">
            <User className="h-4 w-4 text-navy" />
          </div>
          <h3 className="font-heading text-sm font-bold text-navy">Contact</h3>
        </div>
        <div className="space-y-2">
          <input
            type="text"
            value={data.name || ""}
            onChange={(e) => update({ name: e.target.value })}
            placeholder="Full Name"
            className="w-full text-sm font-semibold text-navy border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
          />
          <input
            type="text"
            value={data.title || ""}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="Professional Title"
            className="w-full text-sm text-navy/80 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
          />
          {(data.contact || []).map((line, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={line}
                onChange={(e) => {
                  const newContact = [...(data.contact || [])];
                  newContact[i] = e.target.value;
                  update({ contact: newContact });
                }}
                placeholder="Contact info"
                className="flex-1 text-sm text-navy/80 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
              <button
                type="button"
                onClick={() => {
                  const newContact = (data.contact || []).filter((_, idx) => idx !== i);
                  update({ contact: newContact });
                }}
                className="p-2 text-muted-foreground hover:text-red-500 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => update({ contact: [...(data.contact || []), ""] })}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-navy cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Add contact
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-xl border border-border/50 p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-cream flex items-center justify-center">
            <FileText className="h-4 w-4 text-navy" />
          </div>
          <h3 className="font-heading text-sm font-bold text-navy">Summary</h3>
        </div>
        <textarea
          value={data.summary || ""}
          onChange={(e) => update({ summary: e.target.value })}
          placeholder="Professional summary..."
          rows={3}
          className="w-full text-sm text-navy/80 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40 resize-y"
        />
      </div>

      {/* Education */}
      <div className="bg-white rounded-xl border border-border/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cream flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-navy" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Education</h3>
          </div>
          <button
            type="button"
            onClick={() => update({ education: [...(data.education || []), { school: "", degree: "", years: "" }] })}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-navy cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>
        <div className="space-y-3">
          {(data.education || []).map((edu, i) => (
            <div key={i} className="border border-border/30 rounded-lg p-3 space-y-2">
              <input
                type="text"
                value={edu.school || ""}
                onChange={(e) => {
                  const arr = [...(data.education || [])];
                  arr[i] = { ...arr[i], school: e.target.value };
                  update({ education: arr });
                }}
                placeholder="School"
                className="w-full text-sm font-semibold text-navy border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
              <input
                type="text"
                value={edu.degree || ""}
                onChange={(e) => {
                  const arr = [...(data.education || [])];
                  arr[i] = { ...arr[i], degree: e.target.value };
                  update({ education: arr });
                }}
                placeholder="Degree"
                className="w-full text-sm text-navy/80 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={edu.years || ""}
                  onChange={(e) => {
                    const arr = [...(data.education || [])];
                    arr[i] = { ...arr[i], years: e.target.value };
                    update({ education: arr });
                  }}
                  placeholder="Years (e.g. 2022 - 2026)"
                  className="flex-1 text-xs text-muted-foreground border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
                />
                <button
                  type="button"
                  onClick={() => update({ education: (data.education || []).filter((_, idx) => idx !== i) })}
                  className="p-2 text-muted-foreground hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div className="bg-white rounded-xl border border-border/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center">
              <Briefcase className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Work Experience</h3>
          </div>
          <button
            type="button"
            onClick={() => update({ experience: [...(data.experience || []), { role: "", company: "", dates: "", bullets: [""] }] })}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-navy cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>
        <div className="space-y-3">
          {(data.experience || []).map((exp, i) => (
            <div key={i} className="border border-border/30 rounded-lg p-3 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={exp.role || ""}
                  onChange={(e) => {
                    const arr = [...(data.experience || [])];
                    arr[i] = { ...arr[i], role: e.target.value };
                    update({ experience: arr });
                  }}
                  placeholder="Role"
                  className="flex-1 text-sm font-semibold text-navy border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
                />
                <button
                  type="button"
                  onClick={() => update({ experience: (data.experience || []).filter((_, idx) => idx !== i) })}
                  className="p-2 text-muted-foreground hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={exp.company || ""}
                onChange={(e) => {
                  const arr = [...(data.experience || [])];
                  arr[i] = { ...arr[i], company: e.target.value };
                  update({ experience: arr });
                }}
                placeholder="Company"
                className="w-full text-xs text-navy/70 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
              <input
                type="text"
                value={exp.dates || ""}
                onChange={(e) => {
                  const arr = [...(data.experience || [])];
                  arr[i] = { ...arr[i], dates: e.target.value };
                  update({ experience: arr });
                }}
                placeholder="Dates (e.g. Dec 2025 - Mar 2026)"
                className="w-full text-xs text-muted-foreground border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
              {(exp.bullets || []).map((b, j) => (
                <div key={j} className="flex gap-2">
                  <span className="text-lime mt-2 shrink-0">&#8226;</span>
                  <input
                    type="text"
                    value={b}
                    onChange={(e) => {
                      const arr = [...(data.experience || [])];
                      const bullets = [...(arr[i].bullets || [])];
                      bullets[j] = e.target.value;
                      arr[i] = { ...arr[i], bullets };
                      update({ experience: arr });
                    }}
                    placeholder="Bullet point"
                    className="flex-1 text-sm text-navy/80 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const arr = [...(data.experience || [])];
                      const bullets = (arr[i].bullets || []).filter((_, idx) => idx !== j);
                      arr[i] = { ...arr[i], bullets };
                      update({ experience: arr });
                    }}
                    className="p-2 text-muted-foreground hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const arr = [...(data.experience || [])];
                  arr[i] = { ...arr[i], bullets: [...(arr[i].bullets || []), ""] };
                  update({ experience: arr });
                }}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-navy cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Add bullet
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white rounded-xl border border-border/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-lime flex items-center justify-center">
              <Code2 className="h-4 w-4 text-navy" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Technical Skills</h3>
          </div>
          <button
            type="button"
            onClick={() => update({ skills: [...(data.skills || []), { category: "", items: [""] }] })}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-navy cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Add group
          </button>
        </div>
        <div className="space-y-3">
          {(data.skills || []).map((group, i) => (
            <div key={i} className="border border-border/30 rounded-lg p-3 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={group.category || ""}
                  onChange={(e) => {
                    const arr = [...(data.skills || [])];
                    arr[i] = { ...arr[i], category: e.target.value };
                    update({ skills: arr });
                  }}
                  placeholder="Category (e.g. Software Development)"
                  className="flex-1 text-xs font-semibold text-navy/60 uppercase tracking-wide border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
                />
                <button
                  type="button"
                  onClick={() => update({ skills: (data.skills || []).filter((_, idx) => idx !== i) })}
                  className="p-2 text-muted-foreground hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={(group.items || []).join(", ")}
                onChange={(e) => {
                  const arr = [...(data.skills || [])];
                  arr[i] = { ...arr[i], items: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) };
                  update({ skills: arr });
                }}
                placeholder="Skills (comma separated: HTML5, CSS, React)"
                className="w-full text-sm text-navy/80 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Projects */}
      <div className="bg-white rounded-xl border border-border/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center">
              <FolderOpen className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-heading text-sm font-bold text-navy">Projects</h3>
          </div>
          <button
            type="button"
            onClick={() => update({ projects: [...(data.projects || []), { name: "", tech: "", bullets: [""] }] })}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-navy cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>
        <div className="space-y-3">
          {(data.projects || []).map((proj, i) => (
            <div key={i} className="border border-border/30 rounded-lg p-3 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={proj.name || ""}
                  onChange={(e) => {
                    const arr = [...(data.projects || [])];
                    arr[i] = { ...arr[i], name: e.target.value };
                    update({ projects: arr });
                  }}
                  placeholder="Project name"
                  className="flex-1 text-sm font-semibold text-navy border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
                />
                <button
                  type="button"
                  onClick={() => update({ projects: (data.projects || []).filter((_, idx) => idx !== i) })}
                  className="p-2 text-muted-foreground hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={proj.tech || ""}
                onChange={(e) => {
                  const arr = [...(data.projects || [])];
                  arr[i] = { ...arr[i], tech: e.target.value };
                  update({ projects: arr });
                }}
                placeholder="Technologies (e.g. Laravel, Bootstrap, MySQL)"
                className="w-full text-xs text-muted-foreground border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
              />
              {(proj.bullets || []).map((b, j) => (
                <div key={j} className="flex gap-2">
                  <span className="text-lime mt-2 shrink-0">&#8226;</span>
                  <input
                    type="text"
                    value={b}
                    onChange={(e) => {
                      const arr = [...(data.projects || [])];
                      const bullets = [...(arr[i].bullets || [])];
                      bullets[j] = e.target.value;
                      arr[i] = { ...arr[i], bullets };
                      update({ projects: arr });
                    }}
                    placeholder="Bullet point"
                    className="flex-1 text-sm text-navy/80 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime/40"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const arr = [...(data.projects || [])];
                      const bullets = (arr[i].bullets || []).filter((_, idx) => idx !== j);
                      arr[i] = { ...arr[i], bullets };
                      update({ projects: arr });
                    }}
                    className="p-2 text-muted-foreground hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const arr = [...(data.projects || [])];
                  arr[i] = { ...arr[i], bullets: [...(arr[i].bullets || []), ""] };
                  update({ projects: arr });
                }}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-navy cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Add bullet
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Contact line renderer ---
function ContactLine({ line }: { line: string }) {
  if (/\S+@\S+\.\S+/.test(line)) {
    return (
      <div className="flex items-center gap-2 text-sm text-navy/80">
        <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span>{line}</span>
      </div>
    );
  }
  if (/https?:\/\//i.test(line)) {
    return (
      <div className="flex items-center gap-2 text-sm text-navy/80">
        <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span className="truncate">{line}</span>
      </div>
    );
  }
  if (/(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(line)) {
    return (
      <div className="flex items-center gap-2 text-sm text-navy/80">
        <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span>{line}</span>
      </div>
    );
  }
  if (/st|street|ave|avenue|blvd|boulevard|rd|road|city|manila|philippines/i.test(line)) {
    return (
      <div className="flex items-center gap-2 text-sm text-navy/80">
        <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span>{line}</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 text-sm text-navy/80">
      <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      <span>{line}</span>
    </div>
  );
}

// --- Loading skeleton ---
function StructuringSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-16 rounded-xl" />
      <Skeleton className="h-48 rounded-xl" />
      <Skeleton className="h-56 rounded-xl" />
      <Skeleton className="h-36 rounded-xl" />
    </div>
  );
}

// --- Raw text view ---
function RawView({ text, structured }: { text: string; structured: StructuredResume | null }) {
  // If we have structured data, format it as clean readable text
  if (structured) {
    const lines: string[] = [];

    if (structured.name) lines.push(structured.name);
    if (structured.title) lines.push(structured.title);
    lines.push("");

    if (structured.contact && structured.contact.length > 0) {
      lines.push("CONTACT");
      lines.push(...structured.contact);
      lines.push("");
    }

    if (structured.summary) {
      lines.push("SUMMARY");
      lines.push(structured.summary);
      lines.push("");
    }

    if (structured.education && structured.education.length > 0) {
      lines.push("EDUCATION");
      for (const edu of structured.education) {
        if (edu.school) lines.push(edu.school);
        if (edu.degree) lines.push(edu.degree);
        if (edu.years) lines.push(edu.years);
        lines.push("");
      }
    }

    if (structured.experience && structured.experience.length > 0) {
      lines.push("WORK EXPERIENCE");
      for (const exp of structured.experience) {
        lines.push(`${exp.role || ""} | ${exp.company || ""}`);
        if (exp.dates) lines.push(exp.dates);
        if (exp.bullets) {
          for (const b of exp.bullets) {
            lines.push(`  - ${b}`);
          }
        }
        lines.push("");
      }
    }

    if (structured.skills && structured.skills.length > 0) {
      lines.push("TECHNICAL SKILLS");
      for (const group of structured.skills) {
        if (group.category) lines.push(`${group.category}:`);
        if (group.items) lines.push(`  ${group.items.join(", ")}`);
      }
      lines.push("");
    }

    if (structured.projects && structured.projects.length > 0) {
      lines.push("PROJECTS");
      for (const proj of structured.projects) {
        if (proj.name) lines.push(proj.name);
        if (proj.tech) lines.push(proj.tech);
        if (proj.bullets) {
          for (const b of proj.bullets) {
            lines.push(`  - ${b}`);
          }
        }
        lines.push("");
      }
    }

    return (
      <div className="whitespace-pre-wrap text-sm text-navy/80 leading-relaxed font-sans">
        {lines.join("\n")}
      </div>
    );
  }

  // Fallback: show original extracted text
  const rawLines = text.split("\n");
  return (
    <div className="whitespace-pre-wrap text-sm text-navy/80 leading-relaxed font-sans">
      {rawLines.map((line, index) => (
        <span key={index}>
          {line}
          {index < rawLines.length - 1 && <br />}
        </span>
      ))}
    </div>
  );
}
