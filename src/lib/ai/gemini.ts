import { AIProvider, AIAnalysisResult } from "./provider";

export class GeminiProvider implements AIProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async analyzeResume(resumeText: string, jobDescription: string): Promise<AIAnalysisResult> {
    const prompt = this.buildAnalysisPrompt(resumeText, jobDescription);
    const response = await this.callGemini(prompt);
    return this.parseAnalysisResponse(response);
  }

  async generateCoverLetter(resumeText: string, jobDescription: string, preferences?: string): Promise<string> {
    const prompt = this.buildCoverLetterPrompt(resumeText, jobDescription, preferences);
    return await this.callGemini(prompt);
  }

  async improveResume(resumeText: string, jobDescription: string, section?: string): Promise<string> {
    const prompt = this.buildImprovementPrompt(resumeText, jobDescription, section);
    return await this.callGemini(prompt);
  }

  private async callGemini(prompt: string): Promise<string> {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  private buildAnalysisPrompt(resumeText: string, jobDescription: string): string {
    return `You are an ATS (Applicant Tracking System) expert. Analyze this resume against the job description.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Provide a JSON response with exactly this structure:
{
  "atsScore": <number 0-100>,
  "matchedSkills": [<array of matching skills found in resume>],
  "missingSkills": [<array of important skills missing from resume>],
  "experienceMatch": <number 0-100, how well experience matches>,
  "educationMatch": <number 0-100, how well education matches>,
  "recommendations": [<array of specific improvement recommendations>]
}

Be specific and actionable. Return ONLY the JSON, no other text.`;
  }

  private buildCoverLetterPrompt(resumeText: string, jobDescription: string, preferences?: string): string {
    return `Write a professional cover letter for this job application.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}
${preferences ? `\n\nPREFERENCES:\n${preferences}` : ""}

Write a compelling, professional cover letter that:
- Is tailored to the specific job
- Highlights relevant experience from the resume
- Shows enthusiasm for the role
- Is concise (3-4 paragraphs)
- Uses a professional but personable tone

Return only the cover letter text, no headers or explanations.`;
  }

  private buildImprovementPrompt(resumeText: string, jobDescription: string, section?: string): string {
    return `Improve this resume for the given job description.${section ? ` Focus on the "${section}" section.` : ""}

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Provide improved resume content that:
- Incorporates relevant keywords from the job description
- Uses stronger action verbs
- Quantifies achievements where possible
- Maintains truthfulness
- Follows modern resume best practices

Return the improved resume content only.`;
  }

  private parseAnalysisResponse(response: string): AIAnalysisResult {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found in response");
      return JSON.parse(jsonMatch[0]) as AIAnalysisResult;
    } catch {
      return {
        atsScore: 0,
        matchedSkills: [],
        missingSkills: [],
        experienceMatch: 0,
        educationMatch: 0,
        recommendations: ["Failed to parse AI response. Please try again."],
      };
    }
  }
}
