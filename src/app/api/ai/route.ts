import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resumeText, jobDescription, type } = body;

    if (!resumeText || !jobDescription) {
      return NextResponse.json({ error: "resumeText and jobDescription are required" }, { status: 400 });
    }

    // TODO: Integrate with actual AI provider (Gemini/OpenRouter)
    // For now return mock data
    if (type === "analyze") {
      return NextResponse.json({
        atsScore: 87,
        matchedSkills: ["JavaScript", "React", "TypeScript"],
        missingSkills: ["Docker", "AWS"],
        experienceMatch: 92,
        recommendations: ["Add measurable results", "Include performance optimization experience"],
      });
    }

    if (type === "cover-letter") {
      return NextResponse.json({ content: "Dear Hiring Manager,\n\nI am writing to express my interest in the position..." });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
