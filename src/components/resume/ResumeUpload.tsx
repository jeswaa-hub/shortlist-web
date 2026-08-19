"use client";

import { useState, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText } from "lucide-react";

interface ResumeUploadProps {
  userId: string;
  onUploadComplete?: () => void;
}

export function ResumeUpload({ userId, onUploadComplete }: ResumeUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createResume = useMutation(api.resumes.create);

  const extractTextFromPDF = async (file: File): Promise<string> => {
    const pdfjsLib = await import("pdfjs-dist");

    // Use the legacy worker for v6.x
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url
    ).toString();

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const items = textContent.items as any[];

      // Group text items by line (y-coordinate)
      const lines = new Map<number, { x: number; str: string }[]>();
      for (const item of items) {
        if (!item.str?.trim()) continue;
        const y = Math.round(item.transform[5]);
        if (!lines.has(y)) {
          lines.set(y, []);
        }
        lines.get(y)!.push({ x: item.transform[4], str: item.str });
      }

      // Detect column boundary by looking at x-position gaps
      const allXs: number[] = [];
      for (const [, items] of lines) {
        for (const item of items) allXs.push(item.x);
      }
      allXs.sort((a, b) => a - b);

      // Find the largest gap in x-coordinates (column separator)
      let columnBoundary = 0;
      if (allXs.length > 2) {
        let maxGap = 0;
        for (let j = 1; j < allXs.length; j++) {
          const gap = allXs[j] - allXs[j - 1];
          if (gap > maxGap) {
            maxGap = gap;
            columnBoundary = allXs[j - 1] + gap / 2;
          }
        }
        // Only use column boundary if gap is significant (>20% of page width)
        const pageWidth = page.getViewport({ scale: 1 }).width;
        if (maxGap < pageWidth * 0.15) {
          columnBoundary = 0; // single column
        }
      }

      // Split each line into left/right columns if boundary exists
      const sortedYs = Array.from(lines.keys()).sort((a, b) => b - a);
      const pageLines: string[] = [];

      for (const y of sortedYs) {
        const items = lines.get(y)!.sort((a, b) => a.x - b.x);

        if (columnBoundary > 0) {
          const leftItems = items.filter((it) => it.x < columnBoundary);
          const rightItems = items.filter((it) => it.x >= columnBoundary);

          // Right column first (main content), then left column (sidebar)
          if (rightItems.length > 0) {
            pageLines.push(rightItems.map((it) => it.str).join(" ").trim());
          }
          if (leftItems.length > 0) {
            pageLines.push(leftItems.map((it) => it.str).join(" ").trim());
          }
        } else {
          pageLines.push(items.map((it) => it.str).join(" ").trim());
        }
      }

      fullText += pageLines.join("\n") + "\n";
    }

    return fullText.trim();
  };

  const extractTextFromDOCX = async (file: File): Promise<string> => {
    const mammoth = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value.trim();
  };

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setStatus("Validating file...");

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowedTypes.includes(file.type)) {
      setStatus("Invalid file type. Please upload PDF or DOCX.");
      setIsProcessing(false);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setStatus("File too large. Maximum size is 10MB.");
      setIsProcessing(false);
      return;
    }

    setStatus("Extracting text...");
    let extractedText = "";

    try {
      if (file.type === "application/pdf") {
        extractedText = await extractTextFromPDF(file);
      } else if (file.type.includes("wordprocessingml")) {
        extractedText = await extractTextFromDOCX(file);
      }
    } catch (error) {
      console.error("Text extraction error:", error);
      setStatus("Failed to extract text. Please try another file.");
      setIsProcessing(false);
      return;
    }

    if (!extractedText || extractedText.length < 10) {
      setStatus("Could not extract meaningful text. Please check the file.");
      setIsProcessing(false);
      return;
    }

    setStatus("Saving resume...");
    await createResume({
      userId: userId as any,
      fileId: `local-${Date.now()}`,
      fileName: file.name,
      fileType: file.type,
      extractedText,
    });

    setStatus("Resume uploaded successfully!");
    setIsProcessing(false);
    onUploadComplete?.();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <Card className="bg-white border-border">
      <CardContent className="p-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragging
              ? "border-lime bg-lime/5"
              : "border-border hover:border-lime/50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileSelect}
            className="hidden"
          />

          {isProcessing ? (
            <div className="space-y-2">
              <div className="w-12 h-12 bg-lime/20 rounded-full flex items-center justify-center mx-auto">
                <FileText className="h-5 w-5 text-navy animate-pulse" />
              </div>
              <p className="text-sm font-medium text-navy">{status}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-navy">
                Drop your resume here or click to browse
              </p>
              <p className="text-xs text-muted-foreground">
                Supports PDF and DOCX (max 10MB)
              </p>
            </div>
          )}
        </div>

        {status && !isProcessing && (
          <p className={`text-sm mt-3 ${status.includes("success") ? "text-green-600" : "text-destructive"}`}>
            {status}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
