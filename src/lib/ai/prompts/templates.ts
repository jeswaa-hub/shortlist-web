export const RESUME_ANALYSIS_PROMPT = `You are an ATS (Applicant Tracking System) expert. Analyze this resume against the job description.

RESUME:
{resumeText}

JOB DESCRIPTION:
{jobDescription}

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

export const COVER_LETTER_PROMPT = `Write a professional cover letter for this job application.

RESUME:
{resumeText}

JOB DESCRIPTION:
{jobDescription}

{preferences}

Write a compelling, professional cover letter that:
- Is tailored to the specific job
- Highlights relevant experience from the resume
- Shows enthusiasm for the role
- Is concise (3-4 paragraphs)
- Uses a professional but personable tone

Return only the cover letter text, no headers or explanations.`;

export const RESUME_IMPROVEMENT_PROMPT = `Improve this resume for the given job description. Focus on the "{section}" section.

RESUME:
{resumeText}

JOB DESCRIPTION:
{jobDescription}

Provide improved resume content that:
- Incorporates relevant keywords from the job description
- Uses stronger action verbs
- Quantifies achievements where possible
- Maintains truthfulness
- Follows modern resume best practices

Return the improved resume content only.`;
