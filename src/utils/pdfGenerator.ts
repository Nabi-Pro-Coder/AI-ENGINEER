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
    primary: [15, 23, 42],
    secondary: [51, 65, 85],
    text: [30, 41, 59],
    muted: [100, 116, 139],
    bg: [255, 255, 255],
    cardBg: [248, 250, 252],
    border: [226, 232, 240],
    accent: [14, 165, 233],
  },
  luxury_dark: {
    primary: [241, 237, 229],
    secondary: [198, 165, 107],
    text: [226, 232, 240],
    muted: [148, 163, 184],
    bg: [16, 17, 20],
    cardBg: [24, 26, 31],
    border: [51, 65, 85],
    accent: [198, 165, 107],
  },
  crimson_noir: {
    primary: [255, 255, 255],
    secondary: [239, 68, 68],
    text: [226, 232, 240],
    muted: [156, 163, 175],
    bg: [15, 15, 18],
    cardBg: [24, 24, 28],
    border: [60, 20, 20],
    accent: [239, 68, 68],
  },
  clean_light: {
    primary: [15, 23, 42],
    secondary: [2, 132, 199],
    text: [15, 23, 42],
    muted: [100, 116, 139],
    bg: [245, 241, 232],
    cardBg: [255, 255, 255],
    border: [214, 205, 190],
    accent: [166, 124, 82],
  },
  technical_docs: {
    primary: [5, 150, 105],
    secondary: [14, 165, 233],
    text: [241, 245, 249],
    muted: [148, 163, 184],
    bg: [11, 18, 16],
    cardBg: [20, 37, 29],
    border: [30, 60, 45],
    accent: [22, 138, 99],
  },
};

function hasUnicodeNonLatin1(text: string): boolean {
  // Check for characters outside basic printable Latin-1 Supplement (e.g., Tamil, Devanagari, Arabic, CJK)
  return /[^\u0000-\u00FF]/.test(text);
}

function hasArabicRtl(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function rgbCss(rgb: [number, number, number], alpha = 1): string {
  if (alpha < 1) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  }
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function extractTocHeadings(markdown: string): { level: 1 | 2; text: string }[] {
  const headings: { level: 1 | 2; text: string }[] = [];
  let inCode = false;
  for (const raw of markdown.split('\n')) {
    const t = raw.trim();
    if (t.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (t.startsWith('# ')) {
      headings.push({ level: 1, text: t.slice(2).trim() });
    } else if (t.startsWith('## ')) {
      headings.push({ level: 2, text: t.slice(3).trim() });
    }
  }
  return headings;
}

const UNICODE_SANS_STACK =
  "'Noto Sans Tamil', 'Noto Sans Devanagari', 'Noto Sans Arabic', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
const UNICODE_MONO_STACK =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return [''];
  const lines: string[] = [];
  // Split preserving spaces so CJK or long tokens also wrap gracefully
  const words = text.split(/(\s+)/);
  let current = '';

  for (const token of words) {
    const candidate = current + token;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (current.trim().length > 0) {
      lines.push(current.trimEnd());
      current = token.trimStart();
    } else {
      // Single over-long token (e.g. URL or CJK string without spaces)
      let chunk = '';
      for (const ch of token) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk.length > 0) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      current = chunk;
    }
  }
  if (current.trim().length > 0) {
    lines.push(current.trimEnd());
  }
  return lines.length > 0 ? lines : [''];
}

async function generateUnicodeCanvasPdf(
  markdown: string,
  options: PdfExportOptions,
  palette: ColorPalette,
  isDark: boolean,
  filename: string
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // A4 at 150 DPI (1240 x 1754) for sharp Tamil / Indic / CJK / Arabic rendering
  const PAGE_W = 1240;
  const PAGE_H = 1754;
  const MARGIN_X = 104;
  const MARGIN_TOP = 112;
  const MARGIN_BOTTOM = 106;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const isRtl = hasArabicRtl(`${options.title || ''} ${markdown.slice(0, 600)}`);

  const pages: HTMLCanvasElement[] = [];

  const createPageCanvas = (): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable for Unicode PDF export.');
    ctx.fillStyle = rgbCss(palette.bg);
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    ctx.textBaseline = 'top';
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    pages.push(canvas);
    return { canvas, ctx };
  };

  // Optional Cover Page
  if (options.includeCoverPage) {
    const { ctx } = createPageCanvas();
    ctx.fillStyle = rgbCss(palette.cardBg);
    ctx.fillRect(68, 68, PAGE_W - 136, PAGE_H - 136);
    ctx.strokeStyle = rgbCss(isDark ? palette.secondary : palette.accent);
    ctx.lineWidth = isDark ? 4 : 3;
    ctx.strokeRect(68, 68, PAGE_W - 136, PAGE_H - 136);

    let cy = 420;
    ctx.textAlign = 'center';
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.font = `700 62px ${UNICODE_SANS_STACK}`;
    ctx.fillStyle = rgbCss(palette.primary);
    const titleLines = wrapCanvasText(ctx, options.title || 'AI Engineer Academy Study Guide', CONTENT_W - 140);
    for (const line of titleLines) {
      ctx.fillText(line, PAGE_W / 2, cy);
      cy += 84;
    }

    if (options.subtitle) {
      cy += 22;
      ctx.font = `400 34px ${UNICODE_SANS_STACK}`;
      ctx.fillStyle = rgbCss(palette.secondary);
      const subLines = wrapCanvasText(ctx, options.subtitle, CONTENT_W - 160);
      for (const line of subLines) {
        ctx.fillText(line, PAGE_W / 2, cy);
        cy += 50;
      }
    }

    cy += 48;
    ctx.strokeStyle = rgbCss(palette.secondary);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(PAGE_W / 2 - 160, cy);
    ctx.lineTo(PAGE_W / 2 + 160, cy);
    ctx.stroke();

    cy += 90;
    ctx.font = `italic 26px ${UNICODE_SANS_STACK}`;
    ctx.fillStyle = rgbCss(palette.muted);
    ctx.fillText(
      `Author: ${options.author || 'AI Engineer Academy Scholar'}`,
      PAGE_W / 2,
      cy
    );
    cy += 46;
    ctx.fillText(
      `Date: ${options.dateLabel || new Date().toLocaleDateString()}`,
      PAGE_W / 2,
      cy
    );
  }

  let { ctx } = createPageCanvas();
  let y = MARGIN_TOP;

  const startNewPage = () => {
    const next = createPageCanvas();
    ctx = next.ctx;
    y = MARGIN_TOP;
  };

  const ensureSpace = (neededPx: number) => {
    if (y + neededPx > PAGE_H - MARGIN_BOTTOM) {
      startNewPage();
    }
  };

  // Optional Table of Contents Page
  if (options.includeToc) {
    const headings = extractTocHeadings(markdown);
    if (headings.length > 0) {
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.font = `700 40px ${UNICODE_SANS_STACK}`;
      ctx.fillStyle = rgbCss(palette.primary);
      ctx.fillText('Table of Contents', isRtl ? PAGE_W - MARGIN_X : MARGIN_X, y);
      y += 58;
      ctx.strokeStyle = rgbCss(palette.secondary);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, y);
      ctx.lineTo(PAGE_W - MARGIN_X, y);
      ctx.stroke();
      y += 32;

      for (const item of headings.slice(0, 60)) {
        ensureSpace(44);
        const indent = item.level === 1 ? 0 : 34;
        ctx.font = item.level === 1 ? `600 24px ${UNICODE_SANS_STACK}` : `400 22px ${UNICODE_SANS_STACK}`;
        ctx.fillStyle = rgbCss(item.level === 1 ? palette.text : palette.muted);
        const prefix = item.level === 1 ? '◆ ' : '• ';
        const wrapped = wrapCanvasText(ctx, `${prefix}${item.text}`, CONTENT_W - indent);
        for (const wl of wrapped) {
          ensureSpace(36);
          ctx.fillText(wl, isRtl ? PAGE_W - MARGIN_X - indent : MARGIN_X + indent, y);
          y += 34;
        }
        y += 6;
      }
      startNewPage();
    }
  }

  const lines = markdown.split('\n');
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let codeLang = '';

  const textOriginX = (indent = 0) => (isRtl ? PAGE_W - MARGIN_X - indent : MARGIN_X + indent);
  const applyAlignment = () => {
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.direction = isRtl ? 'rtl' : 'ltr';
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        const lineHeight = 30;
        const boxHeight = Math.max(codeBuffer.length, 1) * lineHeight + 62;
        if (boxHeight < PAGE_H - MARGIN_TOP - MARGIN_BOTTOM) {
          ensureSpace(boxHeight + 16);
        } else {
          ensureSpace(140);
        }

        // Draw code box background for lines that fit on page
        const drawCodeSegment = (segmentLines: string[], showHeader: boolean) => {
          const segH = segmentLines.length * lineHeight + (showHeader ? 56 : 28);
          ctx.fillStyle = isDark ? 'rgb(10, 10, 14)' : 'rgb(240, 243, 246)';
          ctx.strokeStyle = rgbCss(palette.border);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(MARGIN_X, y, CONTENT_W, segH, 14);
          ctx.fill();
          ctx.stroke();

          let cy = y + 18;
          ctx.direction = 'ltr';
          ctx.textAlign = 'left';
          if (showHeader) {
            ctx.font = `600 20px ${UNICODE_MONO_STACK}`;
            ctx.fillStyle = rgbCss(palette.secondary);
            ctx.fillText(codeLang || 'code', MARGIN_X + 24, cy);
            cy += 34;
          }
          ctx.font = `400 21px ${UNICODE_MONO_STACK}`;
          ctx.fillStyle = rgbCss(palette.text);
          for (const cLine of segmentLines) {
            ctx.fillText(cLine.slice(0, 88), MARGIN_X + 24, cy);
            cy += lineHeight;
          }
          ctx.direction = isRtl ? 'rtl' : 'ltr';
          y += segH + 20;
        };

        const maxLinesPerPage = Math.max(
          4,
          Math.floor((PAGE_H - MARGIN_BOTTOM - MARGIN_TOP - 80) / lineHeight)
        );
        let idx = 0;
        while (idx < codeBuffer.length || idx === 0) {
          const availLines = Math.max(
            3,
            Math.floor((PAGE_H - MARGIN_BOTTOM - y - 72) / lineHeight)
          );
          if (availLines < 4 && codeBuffer.length - idx > 2) {
            startNewPage();
            continue;
          }
          const take = Math.min(availLines, maxLinesPerPage, codeBuffer.length - idx);
          const slice = codeBuffer.slice(idx, idx + Math.max(take, 0));
          drawCodeSegment(slice, idx === 0);
          idx += Math.max(take, 1);
          if (idx < codeBuffer.length) startNewPage();
        }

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
      y += 18;
      continue;
    }

    if (trimmed === '---' || trimmed === '***') {
      ensureSpace(26);
      y += 10;
      ctx.strokeStyle = rgbCss(palette.border);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, y);
      ctx.lineTo(PAGE_W - MARGIN_X, y);
      ctx.stroke();
      y += 18;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      if (options.pageBreakOnChapter && i > 0 && y > MARGIN_TOP + 40) {
        startNewPage();
      }
      ensureSpace(100);
      y += 16;
      applyAlignment();
      ctx.font = `700 42px ${UNICODE_SANS_STACK}`;
      ctx.fillStyle = rgbCss(palette.primary);
      const headingLines = wrapCanvasText(ctx, trimmed.slice(2), CONTENT_W);
      for (const hl of headingLines) {
        ensureSpace(56);
        ctx.fillText(hl, textOriginX(0), y);
        y += 54;
      }
      ctx.strokeStyle = rgbCss(palette.secondary);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, y + 6);
      ctx.lineTo(PAGE_W - MARGIN_X, y + 6);
      ctx.stroke();
      y += 28;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      ensureSpace(74);
      y += 16;
      applyAlignment();
      ctx.font = `700 32px ${UNICODE_SANS_STACK}`;
      ctx.fillStyle = rgbCss(palette.secondary);
      const subLines = wrapCanvasText(ctx, trimmed.slice(3), CONTENT_W);
      for (const sl of subLines) {
        ensureSpace(44);
        ctx.fillText(sl, textOriginX(0), y);
        y += 42;
      }
      y += 10;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      ensureSpace(56);
      y += 10;
      applyAlignment();
      ctx.font = `700 26px ${UNICODE_SANS_STACK}`;
      ctx.fillStyle = rgbCss(palette.primary);
      const h3Lines = wrapCanvasText(ctx, trimmed.slice(4), CONTENT_W);
      for (const hl of h3Lines) {
        ensureSpace(38);
        ctx.fillText(hl, textOriginX(0), y);
        y += 36;
      }
      y += 8;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      applyAlignment();
      ctx.font = `italic 23px ${UNICODE_SANS_STACK}`;
      const wrapped = wrapCanvasText(ctx, trimmed.slice(2), CONTENT_W - 60);
      const boxH = wrapped.length * 36 + 34;
      ensureSpace(boxH + 14);
      ctx.fillStyle = isDark ? 'rgb(25, 35, 30)' : 'rgb(240, 249, 255)';
      ctx.strokeStyle = rgbCss(palette.accent);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(MARGIN_X, y, CONTENT_W, boxH, 10);
      ctx.fill();
      ctx.stroke();

      let qy = y + 18;
      ctx.fillStyle = rgbCss(palette.text);
      for (const wl of wrapped) {
        ctx.fillText(wl, textOriginX(28), qy);
        qy += 36;
      }
      y += boxH + 18;
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      applyAlignment();
      ctx.font = `400 24px ${UNICODE_SANS_STACK}`;
      ctx.fillStyle = rgbCss(palette.text);
      const bulletText = trimmed.slice(2);
      const wrapped = wrapCanvasText(ctx, bulletText, CONTENT_W - 42);
      ensureSpace(wrapped.length * 36 + 10);
      ctx.fillStyle = rgbCss(palette.accent);
      ctx.fillText('•', textOriginX(8), y);
      ctx.fillStyle = rgbCss(palette.text);
      for (const wl of wrapped) {
        ensureSpace(38);
        ctx.fillText(wl, textOriginX(38), y);
        y += 36;
      }
      y += 8;
      continue;
    }

    const ordMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (ordMatch) {
      applyAlignment();
      ctx.font = `400 24px ${UNICODE_SANS_STACK}`;
      ctx.fillStyle = rgbCss(palette.text);
      const wrapped = wrapCanvasText(ctx, `${ordMatch[1]}. ${ordMatch[2]}`, CONTENT_W - 22);
      for (const wl of wrapped) {
        ensureSpace(38);
        ctx.fillText(wl, textOriginX(12), y);
        y += 36;
      }
      y += 8;
      continue;
    }

    // Regular paragraph (strip simple bold/italic markers gently so Unicode prose stays clean)
    applyAlignment();
    const cleaned = trimmed.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/__([^_]+)__/g, '$1');
    ctx.font = `400 24px ${UNICODE_SANS_STACK}`;
    ctx.fillStyle = rgbCss(palette.text);
    const wrapped = wrapCanvasText(ctx, cleaned, CONTENT_W);
    for (const wl of wrapped) {
      ensureSpace(38);
      ctx.fillText(wl, textOriginX(0), y);
      y += 36;
    }
    y += 12;
  }

  // Paint headers and footers across all rendered canvases
  const totalPages = pages.length;
  for (let idx = 0; idx < totalPages; idx++) {
    const pageNum = idx + 1;
    const pCanvas = pages[idx];
    const pCtx = pCanvas.getContext('2d');
    if (!pCtx) continue;
    pCtx.direction = 'ltr';

    if (options.includeHeaderFooter && pageNum > (options.includeCoverPage ? 1 : 0)) {
      pCtx.font = `italic 19px ${UNICODE_SANS_STACK}`;
      pCtx.fillStyle = rgbCss(palette.muted);
      pCtx.textAlign = 'left';
      pCtx.fillText(options.title || 'AI Engineer Academy · Certified Study Material', MARGIN_X, 42);
      pCtx.strokeStyle = rgbCss(palette.border);
      pCtx.lineWidth = 1.5;
      pCtx.beginPath();
      pCtx.moveTo(MARGIN_X, 74);
      pCtx.lineTo(PAGE_W - MARGIN_X, 74);
      pCtx.stroke();
    }

    if (options.includePageNumbers) {
      pCtx.font = `400 19px ${UNICODE_SANS_STACK}`;
      pCtx.fillStyle = rgbCss(palette.muted);
      pCtx.textAlign = 'right';
      pCtx.fillText(`Page ${pageNum} of ${totalPages}`, PAGE_W - MARGIN_X, PAGE_H - 58);
    }
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfW = doc.internal.pageSize.getWidth();
  const pdfH = doc.internal.pageSize.getHeight();

  pages.forEach((canvas, idx) => {
    if (idx > 0) doc.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    doc.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');
  });

  doc.save(filename);
}

export async function generateAndDownloadPdf(
  markdown: string,
  options: PdfExportOptions,
  filename = 'ai-engineer-academy-study-material.pdf'
): Promise<void> {
  const palette = PALETTES[options.style] || PALETTES.minimal_academic;
  const isDark =
    options.style === 'luxury_dark' ||
    options.style === 'crimson_noir' ||
    options.style === 'technical_docs';

  const combinedSample = `${options.title || ''}\n${options.subtitle || ''}\n${options.author || ''}\n${markdown}`;
  if (hasUnicodeNonLatin1(combinedSample)) {
    await generateUnicodeCanvasPdf(markdown, options, palette, isDark, filename);
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let yCursor = margin;

  const setTextColor = (rgb: [number, number, number]) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  const setFillColor = (rgb: [number, number, number]) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  const setDrawColor = (rgb: [number, number, number]) => doc.setDrawColor(rgb[0], rgb[1], rgb[2]);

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

  if (options.includeCoverPage) {
    setFillColor(palette.cardBg);
    doc.rect(12, 12, pageWidth - 24, pageHeight - 24, 'F');
    setDrawColor(isDark ? palette.secondary : palette.accent);
    doc.setLineWidth(isDark ? 0.8 : 0.5);
    doc.rect(12, 12, pageWidth - 24, pageHeight - 24);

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

  if (options.includeToc) {
    const headings = extractTocHeadings(markdown);
    if (headings.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      setTextColor(palette.primary);
      doc.text('Table of Contents', margin, yCursor);
      yCursor += 6;
      setDrawColor(palette.secondary);
      doc.setLineWidth(0.4);
      doc.line(margin, yCursor, margin + contentWidth, yCursor);
      yCursor += 8;

      for (const h of headings.slice(0, 55)) {
        checkPageBreak(8);
        doc.setFont('helvetica', h.level === 1 ? 'bold' : 'normal');
        doc.setFontSize(h.level === 1 ? 10.5 : 9.5);
        setTextColor(h.level === 1 ? palette.text : palette.muted);
        const indent = h.level === 1 ? 0 : 6;
        const wrapped = doc.splitTextToSize(h.text, contentWidth - indent);
        doc.text(wrapped, margin + indent, yCursor);
        yCursor += wrapped.length * 5 + 1.5;
      }

      doc.addPage();
      yCursor = margin;
      if (isDark) {
        setFillColor(palette.bg);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
      }
    }
  }

  const lines = markdown.split('\n');
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let codeLang = '';

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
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

    checkPageBreak(8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    setTextColor(palette.text);
    const wrapped = doc.splitTextToSize(trimmed, contentWidth);
    doc.text(wrapped, margin, yCursor);
    yCursor += wrapped.length * 5 + 3;
  }

  if (options.includeHeaderFooter || options.includePageNumbers) {
    const totalPages = doc.internal.pages.length - 1;
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      if (options.includeHeaderFooter && p > (options.includeCoverPage ? 1 : 0)) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        setTextColor(palette.muted);
        doc.text(options.title || 'AI Engineer Academy · Certified Study Material', margin, 10);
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
