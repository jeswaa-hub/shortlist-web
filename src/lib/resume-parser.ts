// Resume text parser — two-column separation approach
// Step 1: Classify each line as LEFT column or RIGHT column
// Step 2: Assemble sections from each column separately

export interface ResumeSection {
  type: "header" | "summary" | "education" | "experience" | "skills" | "projects" | "other";
  title: string;
  lines: string[];
}

const SECTION_KEYWORDS: Record<string, ResumeSection["type"]> = {
  education: "education",
  "work experience": "experience",
  experience: "experience",
  "professional experience": "experience",
  "employment history": "experience",
  "technical skill": "skills",
  "technical skills": "skills",
  skills: "skills",
  projects: "projects",
  "personal projects": "projects",
  "key projects": "projects",
  summary: "summary",
  "professional summary": "summary",
  objective: "summary",
  "career objective": "summary",
  profile: "summary",
  "about me": "summary",
};

const SKILL_KEYWORDS = new Set([
  "javascript", "typescript", "python", "java", "c++", "c#", "php", "ruby",
  "go", "rust", "swift", "kotlin", "scala", "html5", "html", "css", "css3",
  "sass", "scss", "sql", "nosql", "graphql", "bash", "shell",
  "react", "reactjs", "react.js", "nextjs", "next.js", "vue", "vuejs", "vue.js",
  "angular", "svelte", "nuxt", "nuxtjs", "node", "nodejs", "node.js", "express",
  "expressjs", "django", "flask", "fastapi", "spring", "springboot", "laravel",
  "rails", "ruby on rails", "symfony", "codeigniter",
  "tailwind", "tailwindcss", "tailwind css", "bootstrap", "material ui", "mui",
  "chakra ui", "shadcn", "ant design",
  "mongodb", "mysql", "postgresql", "postgres", "sqlite", "redis", "firebase",
  "supabase", "dynamodb", "cassandra", "mariadb", "oracle",
  "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "k8s",
  "vercel", "netlify", "heroku", "digitalocean", "cloudflare", "nginx",
  "ci/cd", "jenkins", "github actions", "gitlab ci", "terraform", "ansible",
  "git", "github", "gitlab", "bitbucket", "jira", "confluence", "figma",
  "adobe xd", "sketch", "photoshop", "illustrator", "postman", "insomnia",
  "vscode", "visual studio code", "visual studio", "intellij", "eclipse",
  "openai", "gpt", "chatgpt", "gemini", "claude", "deepseek", "copilot",
  "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy",
  "react native", "flutter", "dart", "xcode", "android studio",
  "agile", "scrum", "kanban", "rest", "restful", "api", "microservices",
  "websocket", "socket.io", "json", "xml", "yaml", "markdown", "latex",
  "linux", "unix", "windows", "macos", "chrome devtools", "lighthouse",
  "ms office", "excel", "word", "powerpoint",
]);

const SKILL_SUBCATEGORIES = new Set([
  "software development",
  "software & system",
  "software and system",
  "ai - assisted production",
  "ai-assisted production",
  "ai assisted production",
  "it & networking",
  "it and networking",
]);

// --- Left column detectors ---
// Left column contains: contact info, skill subcategories, skill keywords

function isContactLine(line: string): boolean {
  if (/\S+@\S+\.\S+/.test(line)) return true; // email
  if (/https?:\/\/|www\./i.test(line)) return true; // URL
  if (/\d+\s+\w+\s+(st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|way|ct|circle|pl|place)\b/i.test(line)) return true; // address
  const cleaned = line.replace(/[-–—]/g, "");
  if (/(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(cleaned)
    && !/\d{4}\s*[-–—]\s*\d{4}/.test(line)
    && cleaned.replace(/\D/g, "").length >= 7) return true; // phone
  return false;
}

function isSkillSubcategory(line: string): boolean {
  return SKILL_SUBCATEGORIES.has(line.trim().toLowerCase());
}

function isSkillKeywordLine(line: string): boolean {
  // Line is short and consists entirely of skill keywords
  if (line.length > 60) return false;
  const words = line.split(/[\s,()]+/).filter(Boolean);
  if (words.length === 0) return false;
  let skillCount = 0;
  for (const word of words) {
    if (SKILL_KEYWORDS.has(word.toLowerCase())) skillCount++;
  }
  return skillCount === words.length;
}

function isLeftColumnLine(line: string): boolean {
  if (isContactLine(line)) return true;
  if (isSkillSubcategory(line)) return true;
  if (isSkillKeywordLine(line)) return true;
  return false;
}

// --- Right column detectors ---
// Right column contains: section headers, job titles, dates, descriptions, project titles

function isSectionHeader(line: string): boolean {
  return line.trim().toLowerCase() in SECTION_KEYWORDS;
}

function isDateRange(line: string): boolean {
  return /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December)?\s*\d{4}\s*[-–—]\s*(Present|Current|Now|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December)?\s*\d{4})/i.test(line);
}

function isJobTitle(line: string): boolean {
  return /\w+\s*\|\s*\w+/.test(line) && line.length < 80;
}

function isProjectTitle(line: string): boolean {
  return line.includes(":") && !line.includes(".") && line.length < 120;
}

function isDescription(line: string): boolean {
  // Long lines with periods or action verbs
  if (line.length > 30 && line.includes(".")) return true;
  if (/\b(monitor|assist|automat|build|design|develop|engineer|reduce|deliver|created|implemented|managed|led|built|designed|developed|engineered|automated)\b/i.test(line)) return true;
  return false;
}

// --- Main parser ---

export function parseResumeText(text: string): ResumeSection[] {
  const rawLines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // Step 1: Classify each line
  const classified = rawLines.map((line) => {
    if (isLeftColumnLine(line)) {
      return { line, column: "left" as const };
    }
    return { line, column: "right" as const };
  });

  // Step 2: Find section headers in right column
  const rightHeaders: { index: number; sectionType: ResumeSection["type"] }[] = [];
  for (let i = 0; i < classified.length; i++) {
    const c = classified[i];
    if (c.column === "right" && isSectionHeader(c.line)) {
      rightHeaders.push({ index: i, sectionType: SECTION_KEYWORDS[c.line.toLowerCase()] });
    }
  }

  // Step 3: Assign right-column lines to sections
  const lineToSection = new Map<number, string>();

  for (let i = 0; i < classified.length; i++) {
    const c = classified[i];

    if (c.column === "left") {
      // Left column lines go to skills or contact
      if (isContactLine(c.line)) {
        lineToSection.set(i, "contact");
      } else {
        lineToSection.set(i, "skills");
      }
    } else {
      // Right column — find nearest preceding header
      if (isSectionHeader(c.line)) {
        lineToSection.set(i, `section:${SECTION_KEYWORDS[c.line.toLowerCase()]}`);
      } else {
        let target = "pre-header";
        for (const h of rightHeaders) {
          if (h.index < i) target = `section:${h.sectionType}`;
        }
        lineToSection.set(i, target);
      }
    }
  }

  // Step 4: Build sections
  const result: ResumeSection[] = [];

  // Contact
  const contactLines = classified
    .filter((_, i) => lineToSection.get(i) === "contact")
    .map((c) => c.line);
  if (contactLines.length > 0) {
    result.push({ type: "header", title: "Contact", lines: contactLines });
  }

  // Pre-header → Summary
  const preHeaderLines = classified
    .filter((_, i) => lineToSection.get(i) === "pre-header")
    .map((c) => c.line);
  if (preHeaderLines.length > 0) {
    result.push({ type: "summary", title: "Summary", lines: preHeaderLines });
  }

  // Content sections (in order of first appearance)
  const seenSections = new Set<string>();
  for (const h of rightHeaders) {
    const key = `section:${h.sectionType}`;
    if (seenSections.has(key)) continue;
    seenSections.add(key);

    const sectionLines = classified
      .filter((_, i) => lineToSection.get(i) === key)
      .map((c) => c.line);

    if (sectionLines.length === 0) continue;

    const title = classified[h.index].line;
    switch (h.sectionType) {
      case "education":
        result.push({ type: "education", title, lines: sectionLines });
        break;
      case "experience":
        result.push({ type: "experience", title: "Work Experience", lines: sectionLines });
        break;
      case "projects":
        result.push({ type: "projects", title, lines: sectionLines });
        break;
      case "summary":
        result.push({ type: "summary", title, lines: sectionLines });
        break;
      default:
        result.push({ type: "other", title, lines: sectionLines });
    }
  }

  // Skills (from left-column skill lines + extractSkills)
  const allSkills = extractSkills(text);
  if (allSkills.length > 0) {
    const insertIdx = result.findIndex((s) => s.type === "education" || s.type === "experience");
    const skillsSection: ResumeSection = { type: "skills", title: "Technical Skills", lines: allSkills };
    if (insertIdx >= 0) {
      result.splice(insertIdx, 0, skillsSection);
    } else {
      result.push(skillsSection);
    }
  }

  return result;
}

export function extractSkills(text: string): string[] {
  const skills = new Set<string>();
  const lines = text.split("\n");

  for (const line of lines) {
    const lower = line.toLowerCase();
    for (const skill of SKILL_KEYWORDS) {
      if (lower.includes(skill)) {
        const nice = skill
          .split(/[\s/]+/)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        skills.add(nice);
      }
    }
  }

  return Array.from(skills).sort();
}
