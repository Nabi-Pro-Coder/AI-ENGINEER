import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  FileText,
  FlaskConical,
  HelpCircle,
  Layers,
  Loader2,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { analyzeResearchPaper, askResearchPaper } from '../services/geminiClient';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { PaperAnalysisRecord } from '../types/academy';

interface QaMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  groundedInPaper?: boolean;
}

export const ResearchCenterView: React.FC = () => {
  const {
    paperAnalyses,
    savePaperRecord,
    removePaperRecord,
    saveNoteRecord,
    notify,
  } = useAcademy();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(paperAnalyses.length === 0);

  // Input form state
  const [titleInput, setTitleInput] = useState('');
  const [paperTextInput, setPaperTextInput] = useState('');
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Paper Q&A state
  const [qaInput, setQaInput] = useState('');
  const [qaLoading, setQaLoading] = useState(false);
  const [qaHistory, setQaHistory] = useState<QaMessage[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePaper: PaperAnalysisRecord | null = useMemo(() => {
    if (showNewForm) return null;
    if (selectedId) {
      return paperAnalyses.find((p) => p.id === selectedId) || paperAnalyses[0] || null;
    }
    return paperAnalyses[0] || null;
  }, [paperAnalyses, selectedId, showNewForm]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      if (file.size > 8 * 1024 * 1024) {
        notify('Please upload a PDF smaller than 8 MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const b64 = result.includes(',') ? result.split(',')[1] : result;
        setPdfBase64(b64);
        setPdfFileName(file.name);
        if (!titleInput.trim()) {
          setTitleInput(file.name.replace(/\.pdf$/i, ''));
        }
        notify(`Loaded PDF "${file.name}". Ready to analyze.`, 'info');
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setPaperTextInput(String(reader.result || ''));
        setPdfBase64(null);
        setPdfFileName(file.name);
        if (!titleInput.trim()) {
          setTitleInput(file.name.replace(/\.(txt|md)$/i, ''));
        }
      };
      reader.readAsText(file);
    }
    e.target.value = '';
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paperTextInput.trim() && !pdfBase64) {
      notify('Upload a PDF or paste the paper text/abstract first.', 'info');
      return;
    }
    setAnalyzing(true);
    try {
      const resp = await analyzeResearchPaper({
        title: titleInput.trim() || undefined,
        paperText: paperTextInput.trim() || undefined,
        pdfBase64: pdfBase64 || undefined,
      });

      const savedId = await savePaperRecord({
        title: resp.title || titleInput.trim() || pdfFileName || 'Research Paper',
        sourceLabel: pdfFileName ? `Uploaded file: ${pdfFileName}` : 'Pasted paper text',
        simpleOverview: resp.simpleOverview,
        problemSolved: resp.problemSolved,
        coreIdea: resp.coreIdea,
        architectureExplanation: resp.architectureExplanation,
        methodology: resp.methodology,
        mathExplanation: resp.mathExplanation,
        experiments: resp.experiments,
        results: resp.results,
        limitations: resp.limitations,
        realWorldApplications: resp.realWorldApplications,
        keyTakeaways: resp.keyTakeaways || [],
        prerequisites: resp.prerequisites || [],
        explicitPaperFacts: resp.explicitPaperFacts || [],
        aiInterpretation: resp.aiInterpretation || [],
        visualDiagramSteps: resp.visualDiagramSteps || [],
      });

      if (savedId) setSelectedId(savedId);
      setShowNewForm(false);
      setQaHistory([]);
    } catch (err) {
      notify((err as Error).message || 'Paper analysis failed.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAskPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePaper || !qaInput.trim() || qaLoading) return;
    const question = qaInput.trim();
    setQaInput('');
    setQaHistory((prev) => [
      ...prev,
      { id: `q_${Date.now()}`, role: 'user', content: question },
    ]);
    setQaLoading(true);
    try {
      const summaryContext = [
        `Overview: ${activePaper.simpleOverview}`,
        `Core Idea: ${activePaper.coreIdea}`,
        `Architecture: ${activePaper.architectureExplanation}`,
        `Methodology: ${activePaper.methodology}`,
        `Results: ${activePaper.results}`,
        `Explicit Paper Facts: ${activePaper.explicitPaperFacts.join('; ')}`,
      ].join('\n');

      const resp = await askResearchPaper({
        question,
        paperTitle: activePaper.title,
        paperSummaryContext: summaryContext,
        paperText: paperTextInput.trim() || undefined,
        pdfBase64: pdfBase64 || undefined,
      });

      setQaHistory((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: resp.answerMarkdown,
          groundedInPaper: resp.groundedInPaper,
        },
      ]);
    } catch (err) {
      notify((err as Error).message || 'Paper Q&A failed.', 'error');
    } finally {
      setQaLoading(false);
    }
  };

  const handleSaveToNotes = async (paper: PaperAnalysisRecord) => {
    await saveNoteRecord({
      title: `Paper Breakdown · ${paper.title}`,
      content: [
        `## Overview\n${paper.simpleOverview}`,
        `## Problem Solved\n${paper.problemSolved}`,
        `## Core Idea\n${paper.coreIdea}`,
        `## Architecture & Methodology\n${paper.architectureExplanation}\n\n${paper.methodology}`,
        `## Explicit Paper Facts\n${paper.explicitPaperFacts.map((f) => `- ${f}`).join('\n')}`,
        `## Key Takeaways\n${paper.keyTakeaways.map((k) => `- ${k}`).join('\n')}`,
      ].join('\n\n'),
      sourceType: 'ai_explanation',
      tags: ['research-paper'],
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Saved Papers Library */}
      <aside className="lg:col-span-4 glass-panel rounded-2xl p-4 space-y-4 h-fit">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-display font-bold text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-cyan-400" />
              AI Research Center
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Grounded PDF & paper breakdowns separating paper facts from AI intuition.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewForm(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            New Paper
          </button>
        </div>

        <div className="space-y-1.5 max-h-[65vh] overflow-y-auto pr-1">
          {paperAnalyses.length === 0 ? (
            <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 text-xs text-slate-400">
              No saved paper analyses yet. Upload a PDF or paste any paper text to begin.
            </div>
          ) : (
            paperAnalyses.map((paper) => {
              const selected = !showNewForm && activePaper?.id === paper.id;
              return (
                <div
                  key={paper.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    selected
                      ? 'bg-sky-500/15 border-sky-500/40'
                      : 'bg-slate-900/70 border-slate-800 hover:bg-slate-800/75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(paper.id);
                        setShowNewForm(false);
                        setQaHistory([]);
                      }}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-white truncate">{paper.title}</div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {paper.sourceLabel}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removePaperRecord(paper.id)}
                      className="text-slate-500 hover:text-rose-400 shrink-0 cursor-pointer"
                      aria-label={`Delete ${paper.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Workspace: Analyze Form OR Structured Paper Breakdown */}
      <section className="lg:col-span-8 space-y-5">
        {showNewForm || !activePaper ? (
          <form onSubmit={handleAnalyze} className="glass-panel-elevated rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-sky-400" />
                Analyze a Research Paper
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Upload a PDF (up to 8 MB) or paste paper text/sections. The analyzer extracts what
                the paper explicitly states and separates it from AI intuition.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">Paper Title (optional — auto-detected)</label>
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="e.g., LoRA: Low-Rank Adaptation of Large Language Models"
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-300">
                {pdfFileName ? (
                  <span className="text-emerald-300 font-medium">Loaded: {pdfFileName}</span>
                ) : (
                  <span>Upload a PDF, Markdown, or TXT paper file</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {pdfFileName && (
                  <button
                    type="button"
                    onClick={() => {
                      setPdfBase64(null);
                      setPdfFileName(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 cursor-pointer"
                  >
                    Clear File
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Choose PDF / Text
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">
                Paste Paper Abstract, Sections, or Full Text
              </label>
              <textarea
                rows={9}
                value={paperTextInput}
                onChange={(e) => setPaperTextInput(e.target.value)}
                placeholder="Paste abstract, methodology, equations, or results from the paper..."
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={analyzing}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                {analyzing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {analyzing ? 'Analyzing Paper & Architecture...' : 'Analyze Paper'}
              </button>
              {paperAnalyses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewForm(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : (
          <>
            {/* Paper Header */}
            <div className="glass-panel-elevated rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                    Research Breakdown · {activePaper.sourceLabel}
                  </div>
                  <h2 className="text-2xl font-display font-bold text-white mt-1">
                    {activePaper.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveToNotes(activePaper)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save to Notes
                </button>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">{activePaper.simpleOverview}</p>

              {activePaper.prerequisites.length > 0 && (
                <div className="pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                  <strong className="text-slate-200">Prerequisites to Read Comfortably:</strong>{' '}
                  {activePaper.prerequisites.join(' · ')}
                </div>
              )}
            </div>

            {/* Strict Epistemic Grounding: Paper Facts vs AI Interpretation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="glass-panel rounded-2xl p-5 space-y-3 border border-emerald-500/25">
                <h3 className="text-sm font-display font-semibold text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Explicit Paper Facts & Claims
                </h3>
                <p className="text-[11px] text-slate-400">
                  Statements directly supported by the uploaded paper or pasted text.
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-200">
                  {activePaper.explicitPaperFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-3 border border-violet-500/25">
                <h3 className="text-sm font-display font-semibold text-violet-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI Interpretation & Engineering Intuition
                </h3>
                <p className="text-[11px] text-slate-400">
                  Helpful mental models and commentary added by the AI—not direct quotes from the
                  paper.
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-200">
                  {activePaper.aiInterpretation.map((interp, idx) => (
                    <li key={idx}>{interp}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Visual Architecture Flow */}
            {activePaper.visualDiagramSteps.length > 0 && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-display font-semibold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-sky-400" />
                  Visual Architecture & Pipeline Flow
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activePaper.visualDiagramSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1 relative"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-sky-400">
                        <span>STAGE {idx + 1}</span>
                        {idx < activePaper.visualDiagramSteps.length - 1 && (
                          <ArrowRight className="w-3 h-3 text-slate-600" />
                        )}
                      </div>
                      <div className="text-xs font-semibold text-white">{step.label}</div>
                      <div className="text-[11px] text-slate-400 leading-relaxed">{step.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Structured Deep Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { title: 'Problem Solved', body: activePaper.problemSolved },
                { title: 'Core Idea', body: activePaper.coreIdea },
                { title: 'Architecture Explanation', body: activePaper.architectureExplanation },
                { title: 'Methodology', body: activePaper.methodology },
                { title: 'Math & Equations Intuition', body: activePaper.mathExplanation },
                { title: 'Experiments & Setup', body: activePaper.experiments },
                { title: 'Results & Findings', body: activePaper.results },
                { title: 'Limitations & Caveats', body: activePaper.limitations },
              ].map((sec) => (
                <div key={sec.title} className="glass-panel rounded-2xl p-5 space-y-2">
                  <h3 className="text-sm font-display font-semibold text-white">{sec.title}</h3>
                  <div className="text-xs text-slate-300 leading-relaxed">
                    <MarkdownRenderer content={sec.body || 'Not specified in source.'} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="glass-panel rounded-2xl p-5 space-y-2">
                <h3 className="text-sm font-display font-semibold text-white">
                  Real-World Engineering Applications
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activePaper.realWorldApplications}
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-5 space-y-2">
                <h3 className="text-sm font-display font-semibold text-white flex items-center gap-2">
                  <BookOpenCheck className="w-4 h-4 text-cyan-400" />
                  Key Takeaways
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-300">
                  {activePaper.keyTakeaways.map((kt, idx) => (
                    <li key={idx}>{kt}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Grounded Paper Q&A */}
            <div className="glass-panel-elevated rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-display font-semibold text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-sky-400" />
                  Ask Questions About This Paper
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Answers strictly cite what is present in the paper vs general ML context.
                </p>
              </div>

              {qaHistory.length > 0 && (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {qaHistory.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl p-3.5 text-xs ${
                        msg.role === 'user'
                          ? 'bg-sky-500/15 border border-sky-500/30 text-white ml-8'
                          : 'bg-slate-900/80 border border-slate-800 text-slate-200 mr-4 space-y-2'
                      }`}
                    >
                      {msg.role === 'assistant' && msg.groundedInPaper !== undefined && (
                        <div
                          className={`text-[10px] font-mono uppercase tracking-wider ${
                            msg.groundedInPaper ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          {msg.groundedInPaper
                            ? 'Grounded in Provided Paper Content'
                            : 'Not Explicitly in Paper — General Context'}
                        </div>
                      )}
                      <MarkdownRenderer content={msg.content} />
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAskPaper} className="flex items-center gap-2">
                <input
                  type="text"
                  value={qaInput}
                  onChange={(e) => setQaInput(e.target.value)}
                  placeholder="Ask about an equation, ablation result, assumption, or implementation detail..."
                  className="flex-1 rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
                <button
                  type="submit"
                  disabled={qaLoading || !qaInput.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {qaLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  Ask Paper
                </button>
              </form>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
