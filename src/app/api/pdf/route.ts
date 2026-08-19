import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

/**
 * Sanitizes input text so all Unicode characters (like non-breaking hyphens 0x2011,
 * curly quotes, em dashes, ellipses, bullet points, etc.) are safely converted to
 * WinAnsi / ASCII compatible characters that standard PDF fonts can encode.
 */
function sanitizeForPdf(text: string): string {
  if (!text) return "";
  return text
    // Replace all dash/hyphen variants (including non-breaking hyphen 0x2011) with standard ASCII hyphen
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D]/g, "-")
    // Replace single quotes and apostrophes
    .replace(/[\u2018\u2019\u201A\u201B\u0060\u00B4]/g, "'")
    // Replace double quotes
    .replace(/[\u201C\u201D\u201E\u201F\u00AB\u00BB]/g, '"')
    // Replace spaces and invisible separators with standard space
    .replace(/[\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]/g, " ")
    // Replace ellipsis
    .replace(/\u2026/g, "...")
    // Replace bullet points
    .replace(/[\u2022\u2023\u25E6\u2043\u2219]/g, "- ")
    // Replace trademarks / symbols
    .replace(/\u00AE/g, "(R)")
    .replace(/\u00A9/g, "(C)")
    .replace(/\u2122/g, "(TM)")
    // Strip any remaining unencodable characters (keep standard ASCII and basic Latin-1 printable range)
    .replace(/[^\x00-\x7F\xA0-\xFF]/g, " ");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawContent = body.content;
    const rawName = body.name || "";
    const rawEmail = body.email || "";
    const rawCompany = body.company || "";
    const rawJobTitle = body.jobTitle || "";

    if (!rawContent || typeof rawContent !== "string") {
      return NextResponse.json({ error: "Missing content" }, { status: 400 });
    }

    const content = sanitizeForPdf(rawContent);
    const company = sanitizeForPdf(rawCompany);
    const jobTitle = sanitizeForPdf(rawJobTitle);

    const pdfDoc = await PDFDocument.create();
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // US Letter dimensions (points)
    const pageWidth = 612;
    const pageHeight = 792;
    const marginX = 54; // 0.75 in
    const marginTop = 54;
    const marginBottom = 54;
    const contentWidth = pageWidth - marginX * 2; // 504 pt

    let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    let currentY = pageHeight - marginTop;

    const checkNewPage = (neededSpace: number) => {
      if (currentY - neededSpace < marginBottom) {
        currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
        currentY = pageHeight - marginTop;
      }
    };

    // ── Body Text (Clean cover letter without account letterhead) ─────────
    const fontSize = 10.5;
    const lineHeight = 16;
    const paragraphSpacing = 12;

    // Split text into paragraphs
    const normalized = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const paragraphs = normalized
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\n/g, " ").trim())
      .filter(Boolean);

    for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      const paragraph = paragraphs[pIdx];
      const words = paragraph.split(/\s+/).filter(Boolean);

      let currentLine = "";
      const lines: string[] = [];

      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const testWidth = fontRegular.widthOfTextAtSize(testLine, fontSize);

        if (testWidth <= contentWidth) {
          currentLine = testLine;
        } else {
          if (currentLine) lines.push(currentLine);
          currentLine = word;
        }
      }
      if (currentLine) lines.push(currentLine);

      // Render each wrapped line in the paragraph
      for (const line of lines) {
        checkNewPage(lineHeight);
        currentPage.drawText(line, {
          x: marginX,
          y: currentY - fontSize,
          size: fontSize,
          font: fontRegular,
          color: rgb(0.12, 0.16, 0.23), // Slate-800
        });
        currentY -= lineHeight;
      }

      // Add space between paragraphs
      if (pIdx < paragraphs.length - 1) {
        currentY -= paragraphSpacing;
      }
    }

    const pdfBytes = await pdfDoc.save();

    const cleanCompany = (company || "Company").replace(/[^a-zA-Z0-9_\-]/g, "_");
    const cleanTitle = (jobTitle || "Job").replace(/[^a-zA-Z0-9_\-]/g, "_");
    const filename = `Cover_Letter_${cleanCompany}_${cleanTitle}.pdf`;

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": pdfBytes.byteLength.toString(),
      },
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    return NextResponse.json(
      {
        error: "PDF generation failed",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}
