import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  StickyNote,
  Sparkles,
  Bookmark,
  Pin,
  Star,
  Plus,
  Search,
  Trash2,
  Edit3,
  Download,
  Copy,
  Check,
  FolderKanban,
  BookOpen,
  ArrowRight,
  RefreshCw,
  FileText,
  Sliders,
  Layers,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { ALL_LESSONS, LESSON_MAP, CURRICULUM_PHASES } from '../data/curriculum';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { MaterialGeneratorPanel } from '../components/MaterialGeneratorPanel';
import { PdfExportModal } from '../components/PdfExportModal';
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
    toggleItemBookmark,
    openLesson,
    openMaterialGenerator,
    materialDraftRequest,
    clearMaterialDraft,
    selectedNoteIdForOpen,
    clearOpenNoteId,
    notify,
  } = useAcademy();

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
  const [isPinned, setIsPinned] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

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
  } | null>(null);

  // PDF Export Modal
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfTitle, setPdfTitle] = useState('Personal Study Notes & Study Studio');
  const [pdfContent, setPdfContent] = useState('');

  // Handle opening specific note from outside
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

  // Handle opening generator preset from outside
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
    setIsPinned(Boolean(note.isPinned));
    setIsFavorite(Boolean(note.isFavorite));
    setIsBookmarked(Boolean(note.isBookmarked));
    setAutosaveStatus('Saved');
  };

  const handleCreateNewNote = async () => {
    const id = await saveNoteRecord({
      title: 'Untitled Study Note',
      content: '# New Study Note\n\nWrite concepts, code snippets, or AI explanations here...',
      sourceType: 'manual',
      tags: ['Notes'],
    });
    if (id) {
      const created = notes.find((n) => n.id === id) || {
        id,
        userId: '',
        title: 'Untitled Study Note',
        content: '# New Study Note\n\nWrite concepts, code snippets, or AI explanations here...',
        sourceType: 'manual',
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
  }, [titleInput, contentInput, lessonInput, tagsInput, isPinned, isFavorite, isBookmarked, activeNoteId]);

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
        (n.tags || []).some((t) => t.toLowerCase().includes(q));

      return catOk && tagOk && qOk;
    });
  }, [notes, selectedCategory, selectedTag, searchQuery]);

  const allAvailableTags = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => (n.tags || []).forEach((t) => set.add(t)));
    return Array.from(set);
  }, [notes]);

  const handleRunAiAction = async (actionId: NoteAiActionId) => {
    if (!contentInput.trim()) {
      notify('Note content is empty.', 'error');
      return;
    }
    setAiActionRunning(true);
    try {
      const lesson = lessonInput ? LESSON_MAP[lessonInput] : null;
      const lessonContext = lesson ? `${lesson.title}: ${lesson.simpleExplanation}` : undefined;

      const res = await runNoteAiAction({
        actionId,
        noteTitle: titleInput,
        noteContent: contentInput,
        linkedLessonContext: lessonContext,
      });

      setAiProposedResult({
        actionTitle: res.actionTitle,
        proposedMarkdown: res.proposedMarkdown,
        changeSummary: res.changeSummary,
      });
      setAiActionModalOpen(true);
      notify('AI note transformation complete!', 'success');
    } catch (err) {
      notify((err as Error).message || 'AI note action failed.', 'error');
    } finally {
      setAiActionRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Navigation Header */}
      <div className="glass-panel-elevated rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <StickyNote className="w-5 h-5 text-sky-400" />
            Notes & Study Studio
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Smart Markdown notebook, AI material generator, revision bookmarks, and real PDF exporter.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveStudioTab('notebook')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              activeStudioTab === 'notebook'
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Smart Notebook ({notes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveStudioTab('generator')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              activeStudioTab === 'generator'
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            AI Material Generator
          </button>
          <button
            type="button"
            onClick={() => setActiveStudioTab('materials')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              activeStudioTab === 'materials'
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Saved Materials ({studyMaterials.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveStudioTab('bookmarks')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              activeStudioTab === 'bookmarks'
                ? 'bg-violet-500/20 border-violet-500/40 text-violet-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Bookmarks ({bookmarks.length})
          </button>
        </div>
      </div>

      {activeStudioTab === 'notebook' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Category & Note Selector Sidebar */}
          <div className="lg:col-span-4 glass-panel rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Notebook Folders</span>
              <button
                type="button"
                onClick={handleCreateNewNote}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Note
              </button>
            </div>

            <div className="space-y-1">
              {[
                { id: 'all', label: 'All Notes', count: notes.length },
                { id: 'pinned', label: 'Pinned Notes', count: notes.filter((n) => n.isPinned).length },
                { id: 'favorites', label: 'Favorites', count: notes.filter((n) => n.isFavorite).length },
                { id: 'bookmarked', label: 'Bookmarked', count: notes.filter((n) => n.isBookmarked).length },
                { id: 'ai_saved', label: 'Saved from AI Tutor', count: notes.filter((n) => n.sourceType === 'ai_explanation').length },
                { id: 'generated', label: 'Generated Materials', count: notes.filter((n) => n.sourceType === 'generated_material').length },
                { id: 'quiz', label: 'Quiz Notes', count: notes.filter((n) => n.sourceType === 'quiz_question').length },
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
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Tags Filter</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedTag('')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] cursor-pointer ${!selectedTag ? 'bg-sky-500 text-slate-950 font-medium' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                  >
                    All Tags
                  </button>
                  {allAvailableTags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedTag(t)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] cursor-pointer ${selectedTag === t ? 'bg-sky-500 text-slate-950 font-medium' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                    >
                      #{t}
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
                placeholder="Search notes..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredNotes.map((n) => {
                const active = activeNoteId === n.id;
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
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold truncate">{n.title}</span>
                      {n.isPinned && <Pin className="w-3 h-3 text-amber-400 fill-current shrink-0" />}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{n.content.slice(0, 50)}...</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Editor & AI Actions Workspace */}
          <div className="lg:col-span-8 glass-panel rounded-2xl p-6 space-y-5">
            {activeNoteId ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="text-lg font-display font-bold text-white bg-transparent border-b border-transparent hover:border-slate-700 focus:border-sky-500 focus:outline-none w-full"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {autosaveStatus}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPinned(!isPinned)}
                      className={`p-2 rounded-xl border cursor-pointer ${isPinned ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
                      title="Pin note"
                    >
                      <Pin className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFavorite(!isFavorite)}
                      className={`p-2 rounded-xl border cursor-pointer ${isFavorite ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
                      title="Favorite note"
                    >
                      <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPdfTitle(titleInput);
                        setPdfContent(contentInput);
                        setPdfModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        removeNoteRecord(activeNoteId);
                        setActiveNoteId(null);
                      }}
                      className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 border border-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer"
                      title="Delete note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Metadata & Lesson Linker */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={lessonInput}
                    onChange={(e) => setLessonInput(e.target.value)}
                    className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-300"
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
                </div>

                {/* AI Notes Actions Bar */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      AI Notes Assistant (14 Actions)
                    </span>
                    {aiActionRunning && <span className="text-xs font-mono text-amber-300">Processing AI action...</span>}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                    {AI_NOTE_ACTIONS.slice(0, 7).map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        disabled={aiActionRunning}
                        onClick={() => handleRunAiAction(act.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer text-left truncate"
                        title={act.desc}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Split Write / Read Workspace */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-400">Markdown Editor</span>
                    <textarea
                      rows={16}
                      value={contentInput}
                      onChange={(e) => setContentInput(e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-400">Rendered Preview</span>
                    <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 max-h-[380px] overflow-y-auto">
                      <MarkdownRenderer content={contentInput} />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 space-y-4">
                <StickyNote className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-base font-semibold text-white">No note selected</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Select a note from the left sidebar or create a new one to begin editing with AI assistance and markdown preview.
                </p>
                <button
                  type="button"
                  onClick={handleCreateNewNote}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Create New Note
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
            Saved Study Materials ({studyMaterials.length})
          </h2>
          {studyMaterials.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              No saved materials yet. Switch to the AI Material Generator tab to create comprehensive guides.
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
                        openMaterialGenerator({ scope: mat.scope, targetId: mat.phaseId || mat.moduleId });
                        setActiveStudioTab('generator');
                      }}
                      className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      Open in Generator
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
            Saved Bookmarks ({bookmarks.length})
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
                    Open Item →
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
                <h3 className="text-base font-display font-bold text-white">AI Notes Assistant Result</h3>
                <p className="text-xs text-sky-300">{aiProposedResult.changeSummary}</p>
              </div>
              <button
                type="button"
                onClick={() => setAiActionModalOpen(false)}
                className="text-slate-400 hover:text-white"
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
                Discard
              </button>
              <button
                type="button"
                onClick={async () => {
                  setContentInput(aiProposedResult.proposedMarkdown);
                  await editNoteRecord(activeNoteId, { content: aiProposedResult.proposedMarkdown });
                  setAiActionModalOpen(false);
                  notify('Proposed changes replaced note content.', 'success');
                }}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Replace Note Content
              </button>
              <button
                type="button"
                onClick={async () => {
                  const appended = `${contentInput}\n\n---\n\n### AI Expanded\n${aiProposedResult.proposedMarkdown}`;
                  setContentInput(appended);
                  await editNoteRecord(activeNoteId, { content: appended });
                  setAiActionModalOpen(false);
                  notify('Proposed changes appended below.', 'success');
                }}
                className="px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Append Below
              </button>
              <button
                type="button"
                onClick={async () => {
                  await saveNoteRecord({
                    title: `${aiProposedResult.actionTitle} (AI)`,
                    content: aiProposedResult.proposedMarkdown,
                    sourceType: 'generated_material',
                    tags: ['AI Studio'],
                  });
                  setAiActionModalOpen(false);
                  notify('Saved as a new note.', 'success');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Save as New Note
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
