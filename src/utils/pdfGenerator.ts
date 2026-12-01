import { jsPDF } from 'jspdf';
import { PdfExportOptions, PdfStyleId } from '../types/academy';

interface ColorPalette {
  primary: [number, number, number];
  secondary: [number, number, number];
  text: [number, number, number];
  muted: [number, number, number];
  bg: [number, number, number];
  cardBg: [number, number, number];
  border: [number, number, number];
  accent: [number, number, number];
}

const PALETTES: Record<PdfStyleId, ColorPalette> = {
  minimal_academic: {
    primary: [15, 23, 42], // Slate 900
    secondary: [51, 65, 85], // Slate 700
    text: [30, 41, 59], // Slate 800
    muted: [100, 116, 139], // Slate 500
    bg: [255, 255, 255],
    cardBg: [248, 250, 252],
    border: [226, 232, 240],
    accent: [14, 165, 233], // Sky 500
  },
  luxury_dark: {
    primary: [241, 237, 229], // Ivory
    secondary: [198, 165, 107], // Gold
    text: [226, 232, 240],
    muted: [148, 163, 184],
    bg: [16, 17, 20], // Deep charcoal
    cardBg: [24, 26, 31],
    border: [51, 65, 85],
    accent: [198, 165, 107], // Champagne Gold
  },
  crimson_noir: {
    primary: [255, 255, 255],
    secondary: [239, 68, 68], // Red 500
    text: [226, 232, 240],
    muted: [156, 163, 175],
    bg: [15, 15, 18],
    cardBg: [24, 24, 28],
    border: [60, 20, 20],
    accent: [239, 68, 68],
  },
  clean_light: {
    primary: [15, 23, 42],
    secondary: [2, 132, 199], // Sky 600
    text: [15, 23, 42],
    muted: [100, 116, 139],
    bg: [245, 241, 232], // Warm Ivory
    cardBg: [255, 255, 255],
    border: [214, 205, 190],
    accent: [166, 124, 82], // Bronze
  },
  technical_docs: {
    primary: [5, 150, 105], // Emerald 600
    secondary: [14, 165, 233],
    text: [241, 245, 249],
    muted: [148, 163, 184],
    bg: [11, 18, 16], // Forest Black
    cardBg: [20, 37, 29],
    border: [30, 60, 45],
    accent: [22, 138, 99], // Emerald
  },
};

export async function generateAndDownloadPdf(
  markdown: string,
  options: PdfExportOptions,
  filename = 'ai-engineer-academy-study-material.pdf'
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const palette = PALETTES[options.style] || PALETTES.minimal_academic;
  const isDark = options.style === 'luxury_dark' || options.style === 'crimson_noir' || options.style === 'technical_docs';

  const pageWidth = doc.internal.pageSize.getWidth(); // ~210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // ~297mm
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let yCursor = margin;

  const setTextColor = (rgb: [number, number, number]) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  const setFillColor = (rgb: [number, number, number]) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  const setDrawColor = (rgb: [number, number, number]) => doc.setDrawColor(rgb[0], rgb[1], rgb[2]);

  // Fill dark background if applicable
  if (isDark) {
    setFillColor(palette.bg);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  }

  const checkPageBreak = (neededMm: number) => {
    if (yCursor + neededMm > pageHeight - margin) {
      doc.addPage();
      yCursor = margin;
      if (isDark) {
        setFillColor(palette.bg);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
      }
      return true;
    }
    return false;
  };

  // Optional Cover Page
  if (options.includeCoverPage) {
    if (isDark) {
      setFillColor(palette.cardBg);
      doc.rect(12, 12, pageWidth - 24, pageHeight - 24, 'F');
      setDrawColor(palette.secondary);
      doc.setLineWidth(0.8);
      doc.rect(12, 12, pageWidth - 24, pageHeight - 24);
    } else {
      setFillColor(palette.cardBg);
      doc.rect(12, 12, pageWidth - 24, pageHeight - 24, 'F');
      setDrawColor(palette.accent);
      doc.setLineWidth(0.5);
      doc.rect(12, 12, pageWidth - 24, pageHeight - 24);
    }

    yCursor = 70;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    setTextColor(palette.primary);
    const titleLines = doc.splitTextToSize(options.title || 'AI Engineer Academy Study Guide', contentWidth - 30);
    doc.text(titleLines, pageWidth / 2, yCursor, { align: 'center' });
    yCursor += titleLines.length * 12 + 10;

    if (options.subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(14);
      setTextColor(palette.secondary);
      const subLines = doc.splitTextToSize(options.subtitle, contentWidth - 30);
      doc.text(subLines, pageWidth / 2, yCursor, { align: 'center' });
      yCursor += subLines.length * 8 + 20;
    }

    setDrawColor(palette.secondary);
    doc.setLineWidth(0.5);
    doc.line(pageWidth / 2 - 30, yCursor, pageWidth / 2 + 30, yCursor);
    yCursor += 30;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    setTextColor(palette.muted);
    doc.text(`Author: ${options.author || 'AI Engineer Academy Scholar'}`, pageWidth / 2, yCursor, { align: 'center' });
    yCursor += 8;
    doc.text(`Date: ${options.dateLabel || new Date().toLocaleDateString()}`, pageWidth / 2, yCursor, { align: 'center' });

    doc.addPage();
    yCursor = margin;
    if (isDark) {
      setFillColor(palette.bg);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
    }
  }

  // Parse lines of markdown
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let codeLang = '';

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        // Render Code block
        checkPageBreak(codeBuffer.length * 5 + 15);
        const boxHeight = codeBuffer.length * 5 + 10;
        setFillColor(isDark ? [10, 10, 14] : [240, 243, 246]);
        setDrawColor(palette.border);
        doc.setLineWidth(0.3);
        doc.roundedRect(margin, yCursor, contentWidth, boxHeight, 3, 3, 'FD');

        doc.setFont('courier', 'normal');
        doc.setFontSize(9);
        setTextColor(palette.secondary);
        doc.text(codeLang || 'python', margin + 4, yCursor + 6);

        yCursor += 10;
        setTextColor(palette.text);
        codeBuffer.forEach((cLine) => {
          doc.text(cLine.slice(0, 95), margin + 4, yCursor);
          yCursor += 5;
        });
        yCursor += 6;
        codeBuffer = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLang = trimmed.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(rawLine);
      continue;
    }

    if (!trimmed) {
      yCursor += 4;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      if (options.pageBreakOnChapter && i > 0) {
        doc.addPage();
        yCursor = margin;
        if (isDark) {
          setFillColor(palette.bg);
          doc.rect(0, 0, pageWidth, pageHeight, 'F');
        }
      }
      checkPageBreak(18);
      yCursor += 4;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      setTextColor(palette.primary);
      const headingText = trimmed.slice(2);
      doc.text(headingText, margin, yCursor);
      yCursor += 8;
      setDrawColor(palette.secondary);
      doc.setLineWidth(0.4);
      doc.line(margin, yCursor, margin + contentWidth, yCursor);
      yCursor += 8;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      checkPageBreak(14);
      yCursor += 4;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      setTextColor(palette.secondary);
      doc.text(trimmed.slice(3), margin, yCursor);
      yCursor += 7;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      checkPageBreak(10);
      yCursor += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      setTextColor(palette.primary);
      doc.text(trimmed.slice(4), margin, yCursor);
      yCursor += 6;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      checkPageBreak(12);
      yCursor += 2;
      const quoteText = trimmed.slice(2);
      const wrapped = doc.splitTextToSize(quoteText, contentWidth - 12);
      const boxH = wrapped.length * 5 + 6;
      setFillColor(isDark ? [25, 35, 30] : [240, 249, 255]);
      setDrawColor(palette.accent);
      doc.setLineWidth(0.8);
      doc.roundedRect(margin, yCursor, contentWidth, boxH, 2, 2, 'FD');

      yCursor += 5;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.5);
      setTextColor(palette.text);
      doc.text(wrapped, margin + 6, yCursor);
      yCursor += wrapped.length * 5 + 6;
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      checkPageBreak(7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      setTextColor(palette.text);
      const bulletText = trimmed.slice(2);
      const wrapped = doc.splitTextToSize(bulletText, contentWidth - 8);
      doc.text('•', margin + 2, yCursor);
      doc.text(wrapped, margin + 8, yCursor);
      yCursor += wrapped.length * 5 + 2;
      continue;
    }

    const ordMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (ordMatch) {
      checkPageBreak(7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      setTextColor(palette.text);
      const wrapped = doc.splitTextToSize(`${ordMatch[1]}. ${ordMatch[2]}`, contentWidth - 4);
      doc.text(wrapped, margin + 2, yCursor);
      yCursor += wrapped.length * 5 + 2;
      continue;
    }

    // Regular paragraph
    checkPageBreak(8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    setTextColor(palette.text);
    const wrapped = doc.splitTextToSize(trimmed, contentWidth);
    doc.text(wrapped, margin, yCursor);
    yCursor += wrapped.length * 5 + 3;
  }

  // Footer / Page Numbers across pages
  if (options.includeHeaderFooter || options.includePageNumbers) {
    const totalPages = doc.internal.pages.length - 1;
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      if (options.includeHeaderFooter && p > (options.includeCoverPage ? 1 : 0)) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        setTextColor(palette.muted);
        doc.text('AI Engineer Academy · Certified Study Material', margin, 10);
        setDrawColor(palette.border);
        doc.setLineWidth(0.2);
        doc.line(margin, 12, pageWidth - margin, 12);
      }
      if (options.includePageNumbers) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        setTextColor(palette.muted);
        doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin - 20, pageHeight - 10, { align: 'right' });
      }
    }
  }

  doc.save(filename);
}
