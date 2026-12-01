import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  BookOpen,
  FileText,
  Download,
  Copy,
  Check,
  RefreshCw,
  Plus,
  Save,
  Trash2,
  ChevronRight,
  Layers,
  Sliders,
  Edit3,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import {
  ALL_LESSONS,
  CURRICULUM_PHASES,
  LESSON_MAP,
  PHASE_MAP,
} from '../data/curriculum';
import { buildGroundedKnowledgeBundle } from '../utils/knowledgeAggregator';
import { generateStudyMaterial } from '../services/geminiClient';
import { MarkdownRenderer } from './MarkdownRenderer';
import { PdfExportModal } from './PdfExportModal';
import { MaterialDepth, MaterialScope, StudyMaterialRecord } from '../types/academy';

const MATERIAL_TYPES = [
  { id: 'complete_study_notes', title: 'Complete Study Notes', desc: 'Full comprehensive study guide with theory, examples, and code.' },
  { id: 'topic_summary', title: 'Topic Summary', desc: 'High-yield conceptual summary of key ideas.' },
  { id: 'detailed_learning_guide', title: 'Detailed Learning Guide', desc: 'In-depth engineering manual with architecture breakdown.' },
  { id: 'exam_prep_notes', title: 'Exam Preparation Notes', desc: 'Targeted core definitions, pitfalls, and verification facts.' },
  { id: 'quick_revision_sheet', title: 'Quick Revision Sheet', desc: 'Bullet-point cheat sheet for active recall and revision.' },
  { id: 'beginner_friendly', title: 'Beginner-Friendly Explanation', desc: 'Ultra-clear explanations using simple analogies and zero jargon.' },
  { id: 'important_definitions', title: 'Important Definitions', desc: 'Glossary of all technical terms and vocabulary.' },
  { id: 'formula_sheet', title: 'Formula & Equation Sheet', desc: 'Mathematical foundations and loss functions.' },
  { id: 'programming_notes', title: 'Programming Notes', desc: 'Python and PyTorch syntax patterns and idioms.' },
  { id: 'code_examples_collection', title: 'Code Examples Collection', desc: 'Line-by-line code breakdowns and runnable snippets.' },
  { id: 'practice_questions', title: 'Practice Questions', desc: 'Targeted self-assessment prompts.' },
  { id: 'mcq_question_bank', title: 'MCQ Question Bank', desc: 'Multiple-choice questions with answer explanations.' },
  { id: 'quiz_with_answers', title: 'Quiz with Answers', desc: 'Comprehensive test bank with rationale.' },
  { id: 'flashcards', title: 'Flashcards', desc: 'Question & answer pairs for spaced repetition.' },
  { id: 'interview_prep', title: 'Interview Preparation', desc: 'Senior AI engineering interview Q&A.' },
  { id: 'cheat_sheet', title: 'Cheat Sheet', desc: 'Compact reference sheet.' },
  { id: 'chapter_wise_notes', title: 'Chapter-wise Notes', desc: 'Structured by modules and lessons.' },
  { id: 'complete_module_material', title: 'Complete Module Material', desc: 'Full module deep dive.' },
];

export const MaterialGeneratorPanel: React.FC<{
  initialScope?: MaterialScope;
  initialTargetId?: string;
  initialTypes?: string[];
}> = ({ initialScope = 'roadmap', initialTargetId, initialTypes }) => {
  const {
    user,
    learnerMemory,
    notes,
    studyMaterials,
    saveMaterialRecord,
    editMaterialRecord,
    removeMaterialRecord,
    saveNoteRecord,
    notify,
  } = useAcademy();

  const [activeTab, setActiveTab] = useState<'generator' | 'library' | 'preview'>('generator');

  const [scope, setScope] = useState<MaterialScope>(initialScope);
  const [targetId, setTargetId] = useState<string>(
    initialTargetId || learnerMemory?.currentLessonId || ALL_LESSONS[0].id
  );
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    initialTypes && initialTypes.length > 0 ? initialTypes : ['complete_study_notes']
  );
  const [depth, setDepth] = useState<MaterialDepth>('standard');
  const [language, setLanguage] = useState('English');
  const [outputFormat, setOutputFormat] = useState('Structured Markdown');
  const [customPrompt, setCustomPrompt] = useState('');

  // Toggles
  const [includeCode, setIncludeCode] = useState(true);
  const [includeExamples, setIncludeExamples] = useState(true);
  const [includePractice, setIncludePractice] = useState(true);
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [includeDiagrams, setIncludeDiagrams] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState<{
    id?: string;
    title: string;
    subtitle: string;
    markdown: string;
    originalMarkdown: string;
    sourcesUsed: string[];
    provider?: string;
  } | null>(null);

  // Section editor & Regenerate section state
  const [selectedSectionTitle, setSelectedSectionTitle] = useState<string>('');
  const [sectionInstruction, setSectionInstruction] = useState<string>('');
  const [regeneratingSection, setRegeneratingSection] = useState(false);

  // PDF Modal
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleToggleType = (id: string) => {
    setSelectedTypes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTypes.length === 0) {
      notify('Please select at least one material type.', 'error');
      return;
    }

    setGenerating(true);
    try {
      const bundle = buildGroundedKnowledgeBundle(scope, targetId, notes);
      const customizationPrompt = `${customPrompt}\nInclusion Toggles: Code=${includeCode}, Examples=${includeExamples}, Practice=${includePractice}, Answers=${includeAnswers}, Diagrams=${includeDiagrams}.`;

      const res = await generateStudyMaterial({
        title: bundle.title,
        subtitle: bundle.subtitle,
        scope,
        materialTypes: selectedTypes,
        depth,
        language,
        outputFormat,
        groundedContextText: bundle.rawMarkdownText,
        customPrompt: customizationPrompt,
      });

      setCurrentMaterial({
        title: res.title,
        subtitle: res.subtitle,
        markdown: res.contentMarkdown,
        originalMarkdown: res.contentMarkdown,
        sourcesUsed: bundle.sourcesUsed,
        provider: res.provider,
      });
      setActiveTab('preview');
      notify('Study material generated successfully!', 'success');
    } catch (err) {
      notify((err as Error).message || 'Material generation failed.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!user || !currentMaterial) return;
    try {
      const id = await saveMaterialRecord({
        title: currentMaterial.title,
        subtitle: currentMaterial.subtitle,
        scope,
        phaseId: scope === 'phase' ? targetId : undefined,
        moduleId: scope === 'module' ? targetId : undefined,
        lessonIds: scope === 'lesson' ? [targetId] : [],
        materialTypes: selectedTypes,
        difficulty: depth,
        depth,
        language,
        outputFormat,
        contentMarkdown: currentMaterial.markdown,
        originalMarkdown: currentMaterial.originalMarkdown,
        sourcesUsed: currentMaterial.sourcesUsed,
        provider: currentMaterial.provider,
      });
      setCurrentMaterial((prev) => (prev ? { ...prev, id: id || undefined } : null));
    } catch {
      // Handled in context
    }
  };

  const handleSaveAsNote = async () => {
    if (!currentMaterial) return;
    await saveNoteRecord({
      title: currentMaterial.title,
      content: currentMaterial.markdown,
      sourceType: 'generated_material',
      tags: ['Study Material', scope],
    });
  };

  const handleRegenerateSection = async () => {
    if (!currentMaterial || !selectedSectionTitle) {
      notify('Select a section heading to regenerate.', 'error');
      return;
    }
    setRegeneratingSection(true);
    try {
      const promptText = `Regenerate section "${selectedSectionTitle}" with instruction: ${sectionInstruction || 'Improve clarity and rigor'}.`;
      const res = await generateStudyMaterial({
        title: currentMaterial.title,
        scope,
        materialTypes: selectedTypes,
        depth,
        language,
        outputFormat,
        groundedContextText: currentMaterial.markdown,
        customPrompt: promptText,
        regenerateSectionTitle: selectedSectionTitle,
        currentMarkdown: currentMaterial.markdown,
      });

      setCurrentMaterial((prev) => (prev ? { ...prev, markdown: res.contentMarkdown } : null));
      setSectionInstruction('');
      notify(`Section "${selectedSectionTitle}" regenerated.`, 'success');
    } catch (err) {
      notify((err as Error).message || 'Section regeneration failed.', 'error');
    } finally {
      setRegeneratingSection(false);
    }
  };

  const sectionHeadings = useMemo(() => {
    if (!currentMaterial) return [];
    const matches = currentMaterial.markdown.match(/^(#{1,3})\s+(.*)$/gm);
    if (!matches) return [];
    return matches.map((m) => m.replace(/^#+\s+/, '').trim());
  }, [currentMaterial]);

  const handleCopy = async () => {
    if (!currentMaterial) return;
    try {
      await navigator.clipboard.writeText(currentMaterial.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      notify('Markdown copied to clipboard.', 'success');
    } catch {
      // Blocked
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Navigation Header */}
      <div className="glass-panel-elevated rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-400" />
            Smart AI Material Generator & Study Studio
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Dynamically assemble and generate publication-grade study guides, summaries, exam prep, and question banks from the entire academy.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              activeTab === 'generator'
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Generator
          </button>
          {currentMaterial && (
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-violet-500/20 border-violet-500/40 text-violet-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Current Material
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              activeTab === 'library'
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Saved Library ({studyMaterials.length})
          </button>
        </div>
      </div>

      {activeTab === 'generator' && (
        <form onSubmit={handleGenerate} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Config Panel */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-5 h-fit">
            <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              Information Scope & Target
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Content Scope</label>
              <select
                value={scope}
                onChange={(e) => {
                  const s = e.target.value as MaterialScope;
                  setScope(s);
                  if (s === 'lesson' && ALL_LESSONS[0]) setTargetId(ALL_LESSONS[0].id);
                  else if (s === 'phase' && CURRICULUM_PHASES[0]) setTargetId(CURRICULUM_PHASES[0].id);
                  else if (s === 'module' && CURRICULUM_PHASES[0]?.modules[0]) setTargetId(CURRICULUM_PHASES[0].modules[0].id);
                }}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="lesson">Single Lesson / Topic</option>
                <option value="module">Entire Curriculum Module</option>
                <option value="phase">Entire Phase / Month</option>
                <option value="roadmap">Full Roadmap Summary</option>
                <option value="all_content">All Academy Content + Notes</option>
              </select>
            </div>

            {scope === 'lesson' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Select Lesson</label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
                >
                  {ALL_LESSONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title} ({l.difficulty})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {scope === 'module' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Select Module</label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
                >
                  {CURRICULUM_PHASES.flatMap((p) => p.modules).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {scope === 'phase' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Select Phase</label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
                >
                  {CURRICULUM_PHASES.map((p) => (
                    <option key={p.id} value={p.id}>
                      Phase {p.number}: {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Depth</label>
                <select
                  value={depth}
                  onChange={(e) => setDepth(e.target.value as MaterialDepth)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
                >
                  <option value="quick">Quick (Condensed)</option>
                  <option value="standard">Standard</option>
                  <option value="detailed">Detailed</option>
                  <option value="masterclass">Masterclass (Exhaustive)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Language</label>
                <input
                  type="text"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <label className="text-xs font-medium text-slate-300">Custom Focus / Instructions</label>
              <textarea
                rows={3}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="E.g., Emphasize transformer attention math and common debugging pitfalls..."
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <label className="text-xs font-medium text-slate-300">Inclusion Toggles</label>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={includeCode} onChange={(e) => setIncludeCode(e.target.checked)} className="rounded bg-slate-950 border-slate-800 text-sky-500" />
                  Code Examples
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={includeExamples} onChange={(e) => setIncludeExamples(e.target.checked)} className="rounded bg-slate-950 border-slate-800 text-sky-500" />
                  Practical Examples
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={includePractice} onChange={(e) => setIncludePractice(e.target.checked)} className="rounded bg-slate-950 border-slate-800 text-sky-500" />
                  Practice Questions
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={includeAnswers} onChange={(e) => setIncludeAnswers(e.target.checked)} className="rounded bg-slate-950 border-slate-800 text-sky-500" />
                  Q&A Answers
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={generating || selectedTypes.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {generating ? 'Synthesizing Material...' : 'Generate Study Material'}
            </button>
          </div>

          {/* Right Material Types Selection Grid */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-display font-semibold text-white">Select Material Types</h2>
                <p className="text-xs text-slate-400">Choose one or more formats to compile into your study guide.</p>
              </div>
              <span className="text-xs font-mono text-sky-400">{selectedTypes.length} selected</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto pr-1">
              {MATERIAL_TYPES.map((t) => {
                const selected = selectedTypes.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleToggleType(t.id)}
                    className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-sky-500/15 border-sky-500/50 text-white'
                        : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center border shrink-0 ${selected ? 'bg-sky-500 border-sky-400 text-slate-950' : 'border-slate-700 bg-slate-950'}`}>
                      {selected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{t.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{t.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      )}

      {activeTab === 'preview' && currentMaterial && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Rendered & Editor View */}
          <div className="lg:col-span-8 glass-panel rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-lg font-display font-bold text-white">{currentMaterial.title}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{currentMaterial.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveToLibrary}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-500/25 hover:bg-sky-500/35 border border-sky-500/40 text-xs font-medium text-sky-200 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save to Library
                </button>
                <button
                  type="button"
                  onClick={handleSaveAsNote}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-violet-500/25 hover:bg-violet-500/35 border border-violet-500/40 text-xs font-medium text-violet-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Save as Note
                </button>
                <button
                  type="button"
                  onClick={() => setPdfModalOpen(true)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export PDF
                </button>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-6 bg-slate-950/40">
              <MarkdownRenderer content={currentMaterial.markdown} />
            </div>
          </div>

          {/* Section Regenerator & Source Inspector Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-display font-semibold text-white flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-sky-400" />
                Regenerate Individual Section
              </h3>
              <p className="text-xs text-slate-400">
                Select any heading below to regenerate or expand that specific section with custom instructions.
              </p>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Select Section Heading</label>
                <select
                  value={selectedSectionTitle}
                  onChange={(e) => setSelectedSectionTitle(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs text-white"
                >
                  <option value="">-- Choose section --</option>
                  {sectionHeadings.map((h, idx) => (
                    <option key={idx} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Custom Section Instruction</label>
                <input
                  type="text"
                  value={sectionInstruction}
                  onChange={(e) => setSectionInstruction(e.target.value)}
                  placeholder="E.g., Add Python code example and math formula..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
                />
              </div>

              <button
                type="button"
                disabled={regeneratingSection || !selectedSectionTitle}
                onClick={handleRegenerateSection}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                {regeneratingSection ? 'Regenerating Section...' : 'Regenerate Section'}
              </button>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">Grounded Sources Used</h3>
              <ul className="space-y-1.5 text-xs text-slate-300 max-h-48 overflow-y-auto">
                {currentMaterial.sourcesUsed.map((src, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                    <span className="truncate">{src}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'library' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-white">
            Saved Study Materials ({studyMaterials.length})
          </h2>
          {studyMaterials.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              No saved study materials yet. Generate materials using the Generator tab above and click "Save to Library".
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {studyMaterials.map((mat) => (
                <div key={mat.id} className="rounded-xl bg-slate-900/80 border border-slate-800 p-5 space-y-3 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono uppercase text-sky-400">
                      {mat.scope} · {mat.depth}
                    </div>
                    <h3 className="text-sm font-semibold text-white line-clamp-2">{mat.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{mat.subtitle || mat.contentMarkdown.slice(0, 100)}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentMaterial({
                          id: mat.id,
                          title: mat.title,
                          subtitle: mat.subtitle || '',
                          markdown: mat.contentMarkdown,
                          originalMarkdown: mat.originalMarkdown,
                          sourcesUsed: mat.sourcesUsed || [],
                          provider: mat.provider,
                        });
                        setActiveTab('preview');
                      }}
                      className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      Open & View
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMaterialRecord(mat.id)}
                      className="text-xs text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {currentMaterial && (
        <PdfExportModal
          isOpen={pdfModalOpen}
          onClose={() => setPdfModalOpen(false)}
          defaultTitle={currentMaterial.title}
          defaultSubtitle={currentMaterial.subtitle}
          markdownContent={currentMaterial.markdown}
        />
      )}
    </div>
  );
};
