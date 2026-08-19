export interface AIAnalysisResult {
  atsScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  experienceMatch: number;
  educationMatch: number;
  recommendations: string[];
}

export interface AIProvider {
  analyzeResume(resumeText: string, jobDescription: string): Promise<AIAnalysisResult>;
  generateCoverLetter(resumeText: string, jobDescription: string, preferences?: string): Promise<string>;
  improveResume(resumeText: string, jobDescription: string, section?: string): Promise<string>;
}

export type AIProviderName = "gemini" | "openrouter" | "groq";
