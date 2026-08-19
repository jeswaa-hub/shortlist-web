import { NextRequest, NextResponse } from "next/server";
import { chatCompletion, parseJsonResponse } from "@/lib/ai/unified";
import { withRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit-log";

async function handler(request: NextRequest) {
  try {
    const { resumeText, jobDescription } = await request.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: "resumeText and jobDescription are required" },
        { status: 400 }
      );
    }

    const prompt = `You are an ATS (Applicant Tracking System) expert. Analyze this resume against the job description and provide a detailed assessment.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return ONLY valid JSON with exactly this shape:
{
  "atsScore": <number 0-100, overall ATS compatibility score>,
  "matchedSkills": [<array of specific skills from the resume that match the job description>],
  "missingSkills": [<array of important skills from the job description that are missing in the resume>],
  "experienceMatch": <number 0-100, how well the experience matches the job requirements>,
  "educationMatch": <number 0-100, how well the education matches the job requirements>,
  "recommendations": [<array of 3-5 specific, actionable recommendations to improve the resume for this job>]
}

Rules:
- Be specific and accurate. Only list skills that actually appear in both the resume and job description.
- Recommendations should be actionable (e.g., "Add experience with Docker containerization" not "Improve skills").
- Return only the JSON, no markdown fences, no explanations.`;

    const { content: aiResponse } = await chatCompletion(
      [{ role: "user", content: prompt }],
      { temperature: 0.2, maxTokens: 2048, jsonMode: true }
    );

    const result = parseJsonResponse(aiResponse);

    if (
      !result ||
      typeof result.atsScore !== "number" ||
      !Array.isArray(result.matchedSkills) ||
      !Array.isArray(result.missingSkills) ||
      !Array.isArray(result.recommendations)
    ) {
      return NextResponse.json(
        { error: "Invalid AI response format" },
        { status: 502 }
      );
    }

    logAudit({
      action: "ats_analysis",
      resource: "resume",
      status: "success",
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    logAudit({
      action: "ats_analysis",
      resource: "resume",
      status: "failure",
      details: { error: message },
    });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const POST = withRateLimit(handler, RATE_LIMITS.ai);
