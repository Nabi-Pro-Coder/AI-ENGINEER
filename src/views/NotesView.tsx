import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  StickyNote,
  Sparkles,
  Pin,
  Star,
  Plus,
  Search,
  Trash2,
  Download,
  Languages,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { ALL_LESSONS, LESSON_MAP } from '../data/curriculum';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { MaterialGeneratorPanel } from '../components/MaterialGeneratorPanel';
import { PdfExportModal } from '../components/PdfExportModal';
import { BilingualLearningBar } from '../components/BilingualLearningBar';
import { LANGUAGE_MAP, normalizeLanguageCode, SUPPORTED_LANGUAGES } from '../i18n/languages';
import { runNoteAiAction } from '../services/geminiClient';
import { NoteAiActionId, UserNoteRecord } from '../types/academy';

const AI_NOTE_ACTIONS: { id: NoteAiActionId; label: string; desc: string }[] = [
  { id: 'improve', label: 'Improve Notes', desc: 'Enhance clarity, flow, and formatting.' },
  { id: 'simplify', label: 'Simplify Explanation', desc: 'Rewrite in ultra-simple terms with analogies.' },
  { id: 'expand', label: 'Expand Topic', desc: 'Add engineering edge cases and internal mechanics.' },
  { id: 'summarize', label: 'Summarize Key Takeaways', desc: 'Condense into high-yield bullet points.' },
  { id: 'beginner', label: 'Explain like Beginner', desc: 'Assume zero prior background.' },
  { id: 'add_examples', label: 'Add Practical Examples', desc: 'Include concrete scenarios.' },
  { id: 'add_code', label: 'Add Code Examples', desc: 'Add clean Python/AI code snippets.' },
  { id: 'practice_questions', label: 'Generate Practice Questions', desc: 'Create 3 assessment prompts.' },
  { id: 'mcqs', label: 'Generate MCQs', desc: 'Create multiple-choice questions.' },
  { id: 'flashcards', label: 'Generate Flashcards', desc: 'Format into Q&A flashcards.' },
  { id: 'fix_errors', label: 'Fix Errors & Misconceptions', desc: 'Audit for technical accuracy.' },
  { id: 'organize_headings', label: 'Organize into Headings', desc: 'Structure with clean hierarchical headings.' },
  { id: 'revision_notes', label: 'Convert to Revision Notes', desc: 'Format for active recall.' },
  { id: 'exam_answers', label: 'Convert to Exam Answers', desc: 'Staff-level interview/exam answers.' },
];

export const NotesView: React.FC = () => {
  const {
    notes,
    studyMaterials,
    bookmarks,
    saveNoteRecord,
    editNoteRecord,
    removeNoteRecord,
    openLesson,
    openMaterialGenerator,
    materialDraftRequest,
    selectedNoteIdForOpen,
    clearOpenNoteId,
    notify,
  } = useAcademy();

  const { language: uiLanguage, t } = useLanguage();

  const [activeStudioTab, setActiveStudioTab] = useState<'notebook' | 'generator' | 'materials' | 'bookmarks'>(
    materialDraftRequest ? 'generator' : 'notebook'
  );

  // Notebook state
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [lessonInput, setLessonInput] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [noteLanguage, setNoteLanguage] = useState<string>('en-US');
  const [isPinned, setIsPinned] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showAllAiActions, setShowAllAiActions] = useState(false);

  // Non-destructive translated preview state
  const [previewTranslated, setPreviewTranslated] = useState<{
    content: string;
    mode: 'translate' | 'bilingual';
    fromCache: boolean;
  } | null>(null);

  // Autosave status
  const [autosaveStatus, setAutosaveStatus] = useState<'Saved' | 'Saving...' | 'Unsaved'>('Saved');
  const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // AI Notes Action Modal / Panel State
  const [aiActionModalOpen, setAiActionModalOpen] = useState(false);
  const [aiActionRunning, setAiActionRunning] = useState(false);
  const [aiProposedResult, setAiProposedResult] = useState<{
    actionTitle: string;
    proposedMarkdown: string;
    changeSummary: string;
    suggestedLanguageCode?: string;
  } | null>(null);

  // PDF Export Modal
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfTitle, setPdfTitle] = useState('Personal Study Notes & Study Studio');
  const [pdfContent, setPdfContent] = useState('');

  useEffect(() => {
    if (selectedNoteIdForOpen) {
      const found = notes.find((n) => n.id === selectedNoteIdForOpen);
      if (found) {
        selectNote(found);
        setActiveStudioTab('notebook');
      }
      clearOpenNoteId();
    }
  }, [selectedNoteIdForOpen, notes]);

  useEffect(() => {
    if (materialDraftRequest) {
      setActiveStudioTab('generator');
    }
  }, [materialDraftRequest]);

  const selectNote = (note: UserNoteRecord) => {
    setActiveNoteId(note.id);
    setTitleInput(note.title);
    setContentInput(note.content);
    setLessonInput(note.lessonId || '');
    setTagsInput((note.tags || []).join(', '));
    setNoteLanguage(note.languageCode || 'en-US');
    setIsPinned(Boolean(note.isPinned));
    setIsFavorite(Boolean(note.isFavorite));
    setIsBookmarked(Boolean(note.isBookmarked));
    setPreviewTranslated(null);
    setAutosaveStatus('Saved');
  };

  const handleCreateNewNote = async () => {
    const defaultLang = uiLanguage || 'en-US';
    const id = await saveNoteRecord({
      title: t('notes.newNote'),
      content: '# New Study Note\n\nWrite concepts, code snippets, or AI explanations here...',
      sourceType: 'manual',
      tags: ['Notes'],
      languageCode: defaultLang,
    });
    if (id) {
      const created = notes.find((n) => n.id === id) || {
        id,
        userId: '',
        title: t('notes.newNote'),
        content: '# New Study Note\n\nWrite concepts, code snippets, or AI explanations here...',
        sourceType: 'manual',
        languageCode: defaultLang,
        isBookmarked: false,
      };
      selectNote(created as UserNoteRecord);
    }
  };

  // Debounced Autosave on content change
  useEffect(() => {
    if (!activeNoteId) return;
    setAutosaveStatus('Unsaved');
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);

    autosaveTimerRef.current = setTimeout(async () => {
      setAutosaveStatus('Saving...');
      const tags = tagsInput.split(',').map((s) => s.trim()).filter(Boolean);
      await editNoteRecord(
        activeNoteId,
        {
          title: titleInput.trim() || 'Untitled Note',
          content: contentInput,
          lessonId: lessonInput || '',
          tags,
          languageCode: noteLanguage,
          isPinned,
          isFavorite,
          isBookmarked,
        },
        { silent: true }
      );
      setAutosaveStatus('Saved');
    }, 1000);

    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [titleInput, contentInput, lessonInput, tagsInput, noteLanguage, isPinned, isFavorite, isBookmarked, activeNoteId]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      let catOk = true;
      if (selectedCategory === 'pinned') catOk = Boolean(n.isPinned);
      else if (selectedCategory === 'favorites') catOk = Boolean(n.isFavorite);
      else if (selectedCategory === 'bookmarked') catOk = Boolean(n.isBookmarked);
      else if (selectedCategory === 'ai_saved') catOk = n.sourceType === 'ai_explanation';
      else if (selectedCategory === 'generated') catOk = n.sourceType === 'generated_material';
      else if (selectedCategory === 'quiz') catOk = n.sourceType === 'quiz_question';

      const tagOk = !selectedTag || (n.tags || []).includes(selectedTag);
      const qOk =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        (n.tags || []).some((tItem) => tItem.toLowerCase().includes(q));

      return catOk && tagOk && qOk;
    });
  }, [notes, selectedCategory, selectedTag, searchQuery]);

  const allAvailableTags = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => (n.tags || []).forEach((tg) => set.add(tg)));
    return Array.from(set);
  }, [notes]);

  const handleRunAiAction = async (
    actionId: NoteAiActionId,
    targetOverride?: { code: string; name: string }
  ) => {
    if (!contentInput.trim()) {
      notify(t('errors.emptyContent'), 'error');
      return;
    }
    setAiActionRunning(true);
    try {
      const lesson = lessonInput ? LESSON_MAP[lessonInput] : null;
      const lessonContext = lesson ? `${lesson.title}: ${lesson.simpleExplanation}` : undefined;

      const targetMeta =
        targetOverride ||
        (actionId === 'translate_ta'
          ? { code: 'ta-IN', name: 'Tamil' }
          : actionId === 'translate_en'
          ? { code: 'en-US', name: 'English' }
          : actionId === 'convert_bilingual'
          ? { code: 'ta-IN', name: 'Tamil + English Bilingual' }
          : undefined);

      const res = await runNoteAiAction({
        actionId,
        noteTitle: titleInput,
        noteContent: contentInput,
        linkedLessonContext: lessonContext,
        targetLanguageCode: targetMeta?.code,
        targetLanguageName: targetMeta?.name,
      });

      setAiProposedResult({
        actionTitle: res.actionTitle,
        proposedMarkdown: res.proposedMarkdown,
        changeSummary: res.changeSummary,
        suggestedLanguageCode:
          actionId === 'translate_ta' || actionId === 'convert_bilingual'
            ? 'ta-IN'
            : actionId === 'translate_en'
            ? 'en-US'
            : targetOverride?.code,
      });
      setAiActionModalOpen(true);
      notify(t('toasts.noteTranslated'), 'success');
    } catch (err) {
      notify((err as Error).message || t('errors.generic'), 'error');
    } finally {
      setAiActionRunning(false);
    }
  };

  const statusLabel =
    autosaveStatus === 'Saved'
      ? t('notes.autosaved')
      : autosaveStatus === 'Saving...'
      ? t('notes.autosaving')
      : t('notes.unsaved');

  const visibleAiActions = showAllAiActions ? AI_NOTE_ACTIONS : AI_NOTE_ACTIONS.slice(0, 7);

  return (
    <div className="space-y-6">
      {/* Studio Navigation Header */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-white flex items-center gap-2">
            <StickyNote className="w-5 h-5 text-sky-400" />
            {t('notes.studioTitle')}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">{t('notes.studioSubtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveStudioTab('notebook')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'notebook'
                ? 'glass-card-interactive text-white'
                : 'glass-subpanel text-slate-400 hover:text-white'
            }`}
            style={
              activeStudioTab === 'notebook'
                ? {
                    backgroundColor: 'color-mix(in srgb, var(--theme-accent) 18%, transparent)',
                    borderColor: 'color-mix(in srgb, var(--theme-accent) 42%, transparent)',
                  }
                : undefined
            }
          >
            {t('notes.tabNotebook')} ({notes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveStudioTab('generator')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'generator'
                ? 'glass-card-interactive text-white'
                : 'glass-subpanel text-slate-400 hover:text-white'
            }`}
            style={
              activeStudioTab === 'generator'
                ? {
                    backgroundColor: 'color-mix(in srgb, var(--theme-accent) 18%, transparent)',
                    borderColor: 'color-mix(in srgb, var(--theme-accent) 42%, transparent)',
                  }
                : undefined
            }
          >
            {t('notes.tabGenerator')}
          </button>
          <button
            type="button"
            onClick={() => setActiveStudioTab('materials')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'materials'
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                : 'glass-subpanel text-slate-400 hover:text-white'
            }`}
          >
            {t('notes.tabMaterials')} ({studyMaterials.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveStudioTab('bookmarks')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'bookmarks'
                ? 'bg-violet-500/20 border-violet-500/40 text-violet-200'
                : 'glass-subpanel text-slate-400 hover:text-white'
            }`}
          >
            {t('notes.tabBookmarks')} ({bookmarks.length})
          </button>
        </div>
      </div>

      {activeStudioTab === 'notebook' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Category & Note Selector Sidebar */}
          <div className="lg:col-span-4 glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {t('notes.tabNotebook')}
              </span>
              <button
                type="button"
                onClick={handleCreateNewNote}
                className="theme-btn-primary inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-semibold text-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {t('notes.newNote')}
              </button>
            </div>

            <div className="space-y-1">
              {[
                { id: 'all', label: t('notes.allNotes'), count: notes.length },
                { id: 'pinned', label: t('notes.pinned'), count: notes.filter((n) => n.isPinned).length },
                { id: 'favorites', label: t('notes.favorites'), count: notes.filter((n) => n.isFavorite).length },
                { id: 'bookmarked', label: t('notes.bookmarked'), count: notes.filter((n) => n.isBookmarked).length },
                { id: 'ai_saved', label: t('notes.aiSaved'), count: notes.filter((n) => n.sourceType === 'ai_explanation').length },
                { id: 'generated', label: t('notes.generated'), count: notes.filter((n) => n.sourceType === 'generated_material').length },
                { id: 'quiz', label: t('notes.quizNotes'), count: notes.filter((n) => n.sourceType === 'quiz_question').length },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-sky-500/15 text-sky-300 font-medium border border-sky-500/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className="font-mono text-[11px] text-slate-500">{cat.count}</span>
                </button>
              ))}
            </div>

            {allAvailableTags.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Tags</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedTag('')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] cursor-pointer ${!selectedTag ? 'bg-sky-500 text-slate-950 font-medium' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                  >
                    {t('common.all')}
                  </button>
                  {allAvailableTags.map((tg) => (
                    <button
                      key={tg}
                      type="button"
                      onClick={() => setSelectedTag(tg)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] cursor-pointer ${selectedTag === tg ? 'bg-sky-500 text-slate-950 font-medium' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                    >
                      #{tg}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="relative pt-2 border-t border-slate-800">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 translate-y-1" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('notes.searchNotes')}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredNotes.map((n) => {
                const active = activeNoteId === n.id;
                const langMeta = n.languageCode
                  ? LANGUAGE_MAP[normalizeLanguageCode(n.languageCode)]
                  : null;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => selectNote(n)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                      active
                        ? 'bg-sky-500/15 border-sky-500/40 text-white'
                        : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">{n.title}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        {langMeta && langMeta.code !== 'en-US' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-sky-200">
                            {langMeta.nativeName}
                          </span>
                        )}
                        {n.isPinned && <Pin className="w-3 h-3 text-amber-400 fill-current shrink-0" />}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{n.content.slice(0, 50)}...</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Editor & AI Actions Workspace */}
          <div className="lg:col-span-8 glass-panel-elevated rounded-3xl p-6 space-y-5">
            {activeNoteId ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--theme-border)]">
                  <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="text-lg font-display font-bold text-white bg-transparent border-b border-transparent hover:border-slate-700 focus:border-sky-500 focus:outline-none w-full"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {statusLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPinned(!isPinned)}
                      className={`p-2 rounded-xl border cursor-pointer ${isPinned ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'glass-subpanel text-slate-400 hover:text-white'}`}
                      title={t('notes.pinned')}
                    >
                      <Pin className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFavorite(!isFavorite)}
                      className={`p-2 rounded-xl border cursor-pointer ${isFavorite ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'glass-subpanel text-slate-400 hover:text-white'}`}
                      title={t('notes.favorites')}
                    >
                      <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPdfTitle(titleInput);
                        setPdfContent(previewTranslated ? previewTranslated.content : contentInput);
                        setPdfModalOpen(true);
                      }}
                      className="theme-btn-primary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-xs cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t('notes.exportPdfBtn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        removeNoteRecord(activeNoteId);
                        setActiveNoteId(null);
                      }}
                      className="p-2 rounded-xl glass-subpanel hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 cursor-pointer"
                      title={t('common.delete')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Metadata, Lesson Linker, & Note Language */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={lessonInput}
                    onChange={(e) => setLessonInput(e.target.value)}
                    className="rounded-xl glass-input px-3 py-2 text-xs text-slate-300"
                  >
                    <option value="">Linked Lesson (Optional)</option>
                    {ALL_LESSONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Tags (comma-separated)..."
                    className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white placeholder-slate-500"
                  />

                  <select
                    value={noteLanguage}
                    onChange={(e) => setNoteLanguage(e.target.value)}
                    aria-label={t('notes.noteLangBadge')}
                    className="rounded-xl glass-input px-3 py-2 text-xs text-slate-200"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {t('notes.noteLangBadge')}: {l.nativeName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Multilingual Note Transformations */}
                <div className="rounded-2xl glass-subpanel p-3.5 space-y-2.5 border border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                      <Languages className="w-3.5 h-3.5" />
                      {t('notes.aiActionsTitle')}
                    </span>
                    {aiActionRunning && (
                      <span className="text-xs font-mono text-amber-300">{t('common.processing')}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={aiActionRunning}
                      onClick={() => void handleRunAiAction('translate_ta')}
                      className="px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-xs font-medium text-sky-200 cursor-pointer disabled:opacity-50"
                    >
                      {t('notes.translateNoteTamil')}
                    </button>
                    <button
                      type="button"
                      disabled={aiActionRunning}
                      onClick={() => void handleRunAiAction('translate_en')}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/35 text-xs font-medium text-indigo-200 cursor-pointer disabled:opacity-50"
                    >
                      {t('notes.translateNoteEnglish')}
                    </button>
                    <button
                      type="button"
                      disabled={aiActionRunning}
                      onClick={() => void handleRunAiAction('convert_bilingual')}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-medium text-amber-200 cursor-pointer disabled:opacity-50"
                    >
                      {t('notes.convertNoteBilingual')}
                    </button>
                    {uiLanguage !== 'en-US' && uiLanguage !== 'ta-IN' && (
                      <button
                        type="button"
                        disabled={aiActionRunning}
                        onClick={() =>
                          void handleRunAiAction('translate_target', {
                            code: uiLanguage,
                            name: LANGUAGE_MAP[normalizeLanguageCode(uiLanguage)]?.englishName || uiLanguage,
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-medium text-emerald-200 cursor-pointer disabled:opacity-50"
                      >
                        {t('learning.translateSectionBtn', {
                          lang: LANGUAGE_MAP[normalizeLanguageCode(uiLanguage)]?.nativeName || uiLanguage,
                        })}
                      </button>
                    )}
                  </div>
                </div>

                {/* Standard AI Notes Actions Bar */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      AI Study Studio Actions (14)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAllAiActions((v) => !v)}
                      className="text-[11px] text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      {showAllAiActions ? t('common.close') : `${t('dashboard.viewAll')} (14)`}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                    {visibleAiActions.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        disabled={aiActionRunning}
                        onClick={() => void handleRunAiAction(act.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer text-left truncate"
                        title={act.desc}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Bilingual / Translation Preview Bar for the current note */}
                <BilingualLearningBar
                  cacheId={`note-preview-${activeNoteId}-${contentInput.length}`}
                  domainHint={titleInput || 'Study Note'}
                  sourcePayload={contentInput}
                  isTranslated={Boolean(previewTranslated)}
                  translatedMode={previewTranslated?.mode || null}
                  fromCache={Boolean(previewTranslated?.fromCache)}
                  compact
                  autoApplyFromCache={false}
                  onTranslated={(res, mode, hit) =>
                    setPreviewTranslated({ content: res, mode, fromCache: hit })
                  }
                  onShowOriginal={() => setPreviewTranslated(null)}
                />

                {/* Split Write / Read Workspace */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-400">Markdown Editor</span>
                    <textarea
                      rows={16}
                      value={contentInput}
                      onChange={(e) => {
                        setContentInput(e.target.value);
                        setPreviewTranslated(null);
                      }}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-400">
                      Rendered Preview {previewTranslated ? `(${previewTranslated.mode})` : ''}
                    </span>
                    <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 max-h-[380px] overflow-y-auto">
                      <MarkdownRenderer
                        content={previewTranslated ? previewTranslated.content : contentInput}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 space-y-4">
                <StickyNote className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-base font-semibold text-white">{t('notes.tabNotebook')}</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {t('notes.studioSubtitle')}
                </p>
                <button
                  type="button"
                  onClick={handleCreateNewNote}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {t('notes.newNote')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeStudioTab === 'generator' && <MaterialGeneratorPanel />}

      {activeStudioTab === 'materials' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-white">
            {t('notes.tabMaterials')} ({studyMaterials.length})
          </h2>
          {studyMaterials.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              {t('materials.subtitle')}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {studyMaterials.map((mat) => (
                <div key={mat.id} className="rounded-xl bg-slate-900/80 border border-slate-800 p-5 space-y-3 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono uppercase text-sky-400">
                      {mat.scope} · {mat.depth} {mat.language ? `· ${mat.language}` : ''}
                    </div>
                    <h3 className="text-sm font-semibold text-white line-clamp-2">{mat.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{mat.subtitle || mat.contentMarkdown.slice(0, 100)}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        openMaterialGenerator({ scope: mat.scope, targetId: mat.phaseId || mat.moduleId });
                        setActiveStudioTab('generator');
                      }}
                      className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      {t('common.open')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeStudioTab === 'bookmarks' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-white">
            {t('notes.tabBookmarks')} ({bookmarks.length})
          </h2>
          {bookmarks.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              No bookmarks yet. Bookmark lessons, resources, or notes from anywhere in the academy.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {bookmarks.map((bm) => (
                <div key={bm.id} className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-mono uppercase text-amber-300">{bm.targetType}</div>
                    <div className="text-sm font-medium text-white mt-1 line-clamp-2">{bm.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (bm.targetType === 'lesson') openLesson(bm.targetId);
                    }}
                    className="text-xs text-sky-400 hover:text-sky-300 text-left cursor-pointer"
                  >
                    {t('common.open')} →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AI Action Proposed Result Modal */}
      {aiActionModalOpen && aiProposedResult && activeNoteId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-panel-elevated rounded-2xl max-w-3xl w-full p-6 space-y-5 border border-sky-500/40 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-display font-bold text-white">{aiProposedResult.actionTitle}</h3>
                <p className="text-xs text-sky-300">{aiProposedResult.changeSummary}</p>
              </div>
              <button
                type="button"
                onClick={() => setAiActionModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="max-h-[380px] overflow-y-auto rounded-xl bg-slate-950 p-4">
              <MarkdownRenderer content={aiProposedResult.proposedMarkdown} />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setAiActionModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 text-xs cursor-pointer"
              >
                {t('notes.discard')}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setContentInput(aiProposedResult.proposedMarkdown);
                  const nextLang = aiProposedResult.suggestedLanguageCode || noteLanguage;
                  if (aiProposedResult.suggestedLanguageCode) {
                    setNoteLanguage(nextLang);
                  }
                  await editNoteRecord(activeNoteId, {
                    content: aiProposedResult.proposedMarkdown,
                    languageCode: nextLang,
                  });
                  setAiActionModalOpen(false);
                  notify(t('toasts.noteTranslated'), 'success');
                }}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                {t('notes.applyAiChanges')}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const appended = `${contentInput}\n\n---\n\n### ${aiProposedResult.actionTitle}\n${aiProposedResult.proposedMarkdown}`;
                  setContentInput(appended);
                  await editNoteRecord(activeNoteId, { content: appended });
                  setAiActionModalOpen(false);
                  notify(t('toasts.noteTranslated'), 'success');
                }}
                className="px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Append Below
              </button>
              <button
                type="button"
                onClick={async () => {
                  await saveNoteRecord({
                    title: `${aiProposedResult.actionTitle} — ${titleInput}`,
                    content: aiProposedResult.proposedMarkdown,
                    sourceType: 'generated_material',
                    tags: ['AI Studio'],
                    languageCode: aiProposedResult.suggestedLanguageCode || noteLanguage,
                  });
                  setAiActionModalOpen(false);
                  notify(t('toasts.noteTranslated'), 'success');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                {t('notes.saveAsNewNote')}
              </button>
            </div>
          </div>
        </div>
      )}

      {pdfModalOpen && (
        <PdfExportModal
          isOpen={pdfModalOpen}
          onClose={() => setPdfModalOpen(false)}
          defaultTitle={pdfTitle}
          markdownContent={pdfContent || contentInput}
        />
      )}
    </div>
  );
};
