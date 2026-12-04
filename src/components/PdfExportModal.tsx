import React, { useState } from 'react';
import { CheckCircle2, Download, FileText, X } from 'lucide-react';
import { PdfExportOptions, PdfStyleId } from '../types/academy';
import { generateAndDownloadPdf } from '../utils/pdfGenerator';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';

interface PdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTitle: string;
  defaultSubtitle?: string;
  markdownContent: string;
}

const STYLE_CARDS: { id: PdfStyleId; name: string; desc: string; previewColor: string }[] = [
  { id: 'minimal_academic', name: 'Minimal Academic', desc: 'Clean slate, crisp serif/sans headings, rigorous scholar feel.', previewColor: 'bg-slate-900' },
  { id: 'luxury_dark', name: 'Obsidian Gold Luxe', desc: 'Dark charcoal & champagne gold accents for premium study.', previewColor: 'bg-zinc-950 border border-amber-500/40' },
  { id: 'crimson_noir', name: 'Crimson Noir', desc: 'Deep black with striking crimson highlights.', previewColor: 'bg-neutral-950 border border-rose-500/40' },
  { id: 'clean_light', name: 'Warm Ivory Light', desc: 'Warm ivory background with elegant bronze typography.', previewColor: 'bg-[#F5F1E8] text-slate-900 border border-amber-800/30' },
  { id: 'technical_docs', name: 'Forest Emerald Tech', desc: 'Intelligent dark forest green with mint and emerald highlights.', previewColor: 'bg-[#0B1210] border border-emerald-500/40' },
];

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  isOpen,
  onClose,
  defaultTitle,
  defaultSubtitle,
  markdownContent,
}) => {
  const { user, learnerMemory, notify } = useAcademy();
  const { t, formatDate } = useLanguage();

  const [title, setTitle] = useState(defaultTitle);
  const [subtitle, setSubtitle] = useState(defaultSubtitle || '');
  const [author, setAuthor] = useState(learnerMemory?.preferredName || user?.displayName || 'AI Academy Scholar');
  const [style, setStyle] = useState<PdfStyleId>('luxury_dark');
  const [includeCoverPage, setIncludeCoverPage] = useState(true);
  const [includeToc, setIncludeToc] = useState(true);
  const [includePageNumbers, setIncludePageNumbers] = useState(true);
  const [includeHeaderFooter, setIncludeHeaderFooter] = useState(true);
  const [pageBreakOnChapter, setPageBreakOnChapter] = useState(true);
  const [exporting, setExporting] = useState(false);

  if (!isOpen) return null;

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!markdownContent.trim()) {
      notify(t('errors.emptyContent'), 'error');
      return;
    }
    setExporting(true);
    try {
      const options: PdfExportOptions = {
        title: title.trim() || defaultTitle,
        subtitle: subtitle.trim() || undefined,
        author: author.trim() || undefined,
        dateLabel: formatDate(new Date()),
        style,
        includeCoverPage,
        includeToc,
        includePageNumbers,
        includeHeaderFooter,
        pageBreakOnChapter,
      };

      const asciiSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 48);
      const safeFilename = `${asciiSlug || 'ai_academy'}_study_guide.pdf`;
      await generateAndDownloadPdf(markdownContent, options, safeFilename);
      notify(t('common.download'), 'success');
      onClose();
    } catch (err) {
      notify((err as Error).message || t('errors.pdfFailed'), 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="glass-panel-elevated rounded-2xl max-w-2xl w-full p-6 space-y-6 my-8 border border-slate-700/80 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-display font-bold text-white">{t('pdf.modalTitle')}</h2>
              <p className="text-xs text-slate-400">{t('pdf.modalSubtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2 flex items-center gap-2 text-xs text-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{t('pdf.unicodeReady')}</span>
        </div>

        <form onSubmit={handleExport} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">{t('pdf.docTitle')}</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">{t('pdf.docSubtitle')}</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">{t('pdf.authorName')}</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300">{t('pdf.visualStyle')}</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {STYLE_CARDS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyle(st.id)}
                  className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                    style === st.id
                      ? 'bg-sky-500/15 border-sky-500/50 text-white shadow-md'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md shrink-0 mt-0.5 ${st.previewColor}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{st.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{st.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCoverPage}
                onChange={(e) => setIncludeCoverPage(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-sky-500 focus:ring-0"
              />
              {t('pdf.includeCover')}
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeToc}
                onChange={(e) => setIncludeToc(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-sky-500 focus:ring-0"
              />
              {t('pdf.includeToc')}
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includePageNumbers}
                onChange={(e) => setIncludePageNumbers(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-sky-500 focus:ring-0"
              />
              {t('pdf.includePages')}
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeHeaderFooter}
                onChange={(e) => setIncludeHeaderFooter(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-sky-500 focus:ring-0"
              />
              {t('pdf.includeHeaders')}
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={pageBreakOnChapter}
                onChange={(e) => setPageBreakOnChapter(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-sky-500 focus:ring-0"
              />
              {t('pdf.chapterBreaks')}
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium cursor-pointer"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={exporting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {exporting ? t('pdf.generatingPdf') : t('pdf.downloadPdf')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
