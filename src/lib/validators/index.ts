import { z } from "zod";

export const resumeUploadSchema = z.object({
  fileName: z.string().min(1),
  fileType: z.enum(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]),
  fileSize: z.number().max(10 * 1024 * 1024, "File size must be less than 10MB"),
});

export const jobDescriptionSchema = z.object({
  jobTitle: z.string().min(1, "Job title is required"),
  company: z.string().min(1, "Company name is required"),
  jobDescription: z.string().min(50, "Job description must be at least 50 characters"),
});

export const coverLetterSchema = z.object({
  preferences: z.string().optional(),
});

export type ResumeUploadInput = z.infer<typeof resumeUploadSchema>;
export type JobDescriptionInput = z.infer<typeof jobDescriptionSchema>;
export type CoverLetterInput = z.infer<typeof coverLetterSchema>;
