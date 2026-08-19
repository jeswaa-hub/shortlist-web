import { NextRequest, NextResponse } from "next/server";
import { chatCompletion, parseJsonResponse } from "@/lib/ai/unified";
import { withRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit-log";

async function handler(request: NextRequest) {
  try {
    const { resumeText } = await request.json();

    if (!resumeText) {
      return NextResponse.json(
        { error: "resumeText is required" },
        { status: 400 }
      );
    }

    const prompt = `You are an expert resume parser. The input is raw text extracted from a resume PDF. The extraction may be messy: the PDF may have a two-column layout, so lines from a left sidebar (contact info, technical skills) can be interleaved with lines from the right column (summary, education, work experience, projects). Some sentences may be split across lines or merged together.

Reconstruct the resume into clean, structured JSON. Use context clues to place every piece of information in the correct section:
- Technology names (HTML5, MongoDB, Laravel, React, etc.) are SKILLS.
- Date ranges (Dec 2025 - Mar 2026) belong to the job or education entry near them.
- Bullet sentences belong to the job or project title above them.
- Phone numbers, emails, URLs, and addresses are CONTACT info.

RESUME TEXT:
${resumeText}

Return ONLY valid JSON with exactly this shape:
{
  "name": "<full name>",
  "title": "<professional title / headline>",
  "contact": ["<each contact line as separate string>"],
  "summary": "<professional summary paragraph>",
  "education": [{ "school": "", "degree": "", "years": "" }],
  "experience": [{ "role": "", "company": "", "dates": "", "bullets": [""] }],
  "skills": [{ "category": "", "items": [""] }],
  "projects": [{ "name": "", "tech": "", "bullets": [""] }]
}

Rules:
- Do NOT invent information. Use only what appears in the text.
- Merge wrapped lines into complete sentences.
- Group skills under their category heading when present (e.g. "Software Development", "IT & Networking"); otherwise use one category "Technical Skills".
- Keep every bullet point of each job/project as a separate string in "bullets".
- Return only the JSON, no markdown fences, no explanations.`;

    const { content: aiResponse, provider } = await chatCompletion(
      [{ role: "user", content: prompt }],
      { temperature: 0.2, maxTokens: 4096, jsonMode: true }
    );

    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 502 }
      );
    }

    const structured = JSON.parse(jsonMatch[0]);

    logAudit({
      action: "resume_structure",
      resource: "resume",
      status: "success",
    });

    return NextResponse.json({ ...structured, _provider: provider });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    logAudit({
      action: "resume_structure",
      resource: "resume",
      status: "failure",
      details: { error: message },
    });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const POST = withRateLimit(handler, RATE_LIMITS.ai);
