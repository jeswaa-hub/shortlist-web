import { NextRequest, NextResponse } from "next/server";
import { chatCompletion, stripThinkingProcess } from "@/lib/ai/unified";
import { withRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit-log";

async function handler(request: NextRequest) {
  try {
    const {
      resumeText,
      jobDescription,
      jobTitle,
      company,
      userName,
      template = "professional",
    } = await request.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: "resumeText and jobDescription are required" },
        { status: 400 }
      );
    }

    let templateInstruction = "";
    if (template === "natural") {
      templateInstruction = `Style: Humanized & Natural (Anti-Robotic Tone). Write in a warm, grounded, authentic conversational voice as if a real talented engineer is writing directly to a hiring manager peer. Avoid all typical robotic AI buzzwords or overly stiff phrases. Focus on practical problem solving and genuine interest in the company's product.`;
    } else if (template === "technical") {
      templateInstruction = `Style: Technical & Metric-Heavy. Data-driven and quantitative. Focus heavily on numbers, percentages, system performance improvements, architectural decisions, and specific tech stack depth.`;
    } else if (template === "modern") {
      templateInstruction = `Style: Modern and engaging. Open with a fresh, confident hook explaining why this specific company and role caught your attention. Use vivid, direct language. Show enthusiasm through concrete project stories rather than empty buzzwords.`;
    } else if (template === "executive") {
      templateInstruction = `Style: Executive leadership. Lead with strategic impact, architectural decisions, and measurable business growth. Highlight ownership of full lifecycles, cross-functional collaboration, and technical leadership.`;
    } else if (template === "concise") {
      templateInstruction = `Style: Concise and direct. Write 3 punchy, high-impact paragraphs focusing directly on key technical deliverables and matching criteria. No fluff or filler.`;
    } else {
      templateInstruction = `Style: Professional and polished. Standard 3 to 4 paragraph corporate structure with a warm, confident tone connecting your background directly to their technical and business requirements.`;
    }

    const prompt = `You are an expert cover letter writer helping real candidates land top interviews. Write a complete, comprehensive, and engaging 3 to 4 paragraph cover letter (around 280-350 words).

CANDIDATE: ${userName || "Applicant"}
ROLE: ${jobTitle || "the position"}
COMPANY: ${company || "the company"}

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

TEMPLATE SPECIFICATION:
${templateInstruction}

REQUIRED STRUCTURE:
1. Opening Paragraph: Clear introduction identifying the role and a compelling hook explaining why you are interested in ${company || "the company"}.
2. Body Paragraph 1: Detailed breakdown of your strongest relevant experience from the resume, citing specific tech stacks, systems built, or metrics achieved.
3. Body Paragraph 2: Additional relevant project, problem-solving highlight, or leadership/workflow strength connecting your skills to the job description.
4. Concluding Paragraph: Professional closing expressing enthusiasm to discuss further in an interview, with a clean call to action.

STRICT WRITING RULES:
- Write a COMPLETE letter from start to finish. Do NOT stop mid-sentence or cut off early.
- NEVER use em dashes (—) or en dashes (–) anywhere. Use commas, periods, or parentheses instead.
- NEVER use generic AI cliches like "I am excited to", "thrilled to apply", "dream job", "perfect fit", "leveraging", "synergy", "spearhead", "robust", "transformative", "game-changer", "fast-paced environment".
- Write naturally with varied sentence structures and genuine tone.
- Ground every single claim in real facts from the resume. Do NOT fabricate experience.
- Start with: Dear Hiring Manager,
- Conclude with:
Best regards,

${userName || "Applicant"}

Return ONLY the plain cover letter text. No markdown header titles or preamble commentary.`;

    const { content } = await chatCompletion(
      [{ role: "user", content: prompt }],
      { temperature: 0.75, maxTokens: 4096 }
    );

    if (!content) {
      return NextResponse.json(
        { error: "Failed to generate cover letter" },
        { status: 502 }
      );
    }

    // Post-process: strip reasoning process & clean up dashes
    const withoutThinking = stripThinkingProcess(content);
    const cleaned = withoutThinking
      .replace(/\u2014/g, ",")
      .replace(/\u2013/g, "-")
      .replace(/---/g, ",")
      .trim();

    logAudit({
      action: "cover_letter_generation",
      resource: "cover_letter",
      status: "success",
    });

    return NextResponse.json({ coverLetter: cleaned });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    logAudit({
      action: "cover_letter_generation",
      resource: "cover_letter",
      status: "failure",
      details: { error: message },
    });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const POST = withRateLimit(handler, RATE_LIMITS.ai);
