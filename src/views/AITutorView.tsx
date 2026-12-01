import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  Code2,
  Compass,
  ImagePlus,
  MessageSquarePlus,
  RefreshCw,
  Send,
  Sparkles,
  StickyNote,
  X,
} from 'lucide-react';
import { ALL_LESSONS, LESSON_MAP, PHASE_MAP } from '../data/curriculum';
import { ACADEMY_PROJECTS } from '../data/projects';
import { useAcademy } from '../context/AcademyContext';
import {
  GeneratedQuestion,
  generateSimilarQuestions,
  sendTutorMessage,
} from '../services/geminiClient';
import { subscribeAIMessages } from '../services/firestoreService';
import { AIMessageRecord, TutorModeId } from '../types/academy';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

const TUTOR_MODES: { id: TutorModeId; label: string; hint: string }[] = [
  { id: 'teach_me', label: 'Adaptive Teach', hint: '8-step adaptive teaching + check' },
  {
    id: 'one_by_one',
    label: 'One-by-One Step',
    hint: 'Step-by-step simple English, one concept at a time',
  },
  { id: 'socratic', label: 'Socratic Mode', hint: 'Guided discovery via questions & 5-step hints' },
  { id: 'explain_simply', label: 'Explain simply', hint: 'Zero jargon beginner clarity' },
  { id: 'deep_dive', label: 'Deep dive', hint: 'Internal mechanics and trade-offs' },
  { id: 'analogy', label: 'Analogy', hint: 'Concrete everyday comparisons' },
  { id: 'with_code', label: 'With code', hint: 'Annotated Python examples' },
  { id: 'debug_code', label: 'Debug code', hint: 'Find root cause and fix' },
  { id: 'give_hints', label: 'Progressive Hints', hint: '5-tier clue progression' },
  { id: 'test_me', label: 'Test me', hint: 'Interactive challenge question' },
  { id: 'revise', label: 'Revise with me', hint: 'Active recall drill' },
  { id: 'interview_me', label: 'Interview me', hint: 'AI engineer interview prep' },
  { id: 'build_project', label: 'Build project', hint: 'Architecture and milestone plan' },
  { id: 'compare', label: 'Compare concepts', hint: 'Clear side-by-side differences' },
];

const SOCRATIC_STEP_LABELS: Record<number, string> = {
  1: '1 · Small Clue',
  2: '2 · Concept Reminder',
  3: '3 · Pseudocode',
  4: '4 · Partial Code',
  5: '5 · Full Solution',
};

export const AITutorView: React.FC = () => {
  const {
    user,
    learnerMemory,
    lessonProgress,
    userProjects,
    derivedStats,
    notes,
    aiConversations,
    createTutorThread,
    appendTutorMessage,
    markAiMessageSaved,
    saveNoteRecord,
    toggleItemBookmark,
    isBookmarked,
    updateMemoryProfile,
    tutorDraftPrompt,
    clearTutorDraft,
    openLesson,
    setActiveNav,
    notify,
  } = useAcademy();

  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AIMessageRecord[]>([]);
  const [mode, setMode] = useState<TutorModeId>('teach_me');
  const [socraticHintStep, setSocraticHintStep] = useState<number>(1);
  const [contextLessonId, setContextLessonId] = useState<string>(
    learnerMemory?.currentLessonId || ALL_LESSONS[0].id
  );
  const [contextProjectId, setContextProjectId] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [showCodeAttach, setShowCodeAttach] = useState(false);
  const [imageAttachment, setImageAttachment] = useState<{
    mimeType: string;
    data: string;
    name: string;
  } | null>(null);

  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastRequest, setLastRequest] = useState<{
    text: string;
    options?: { explainDifferentWay?: boolean; overrideHintStep?: number };
  } | null>(null);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [topicLevel, setTopicLevel] = useState<string | null>(null);
  const [recommendedPrereqId, setRecommendedPrereqId] = useState<string | null>(null);

  const [practiceModalOpen, setPracticeModalOpen] = useState(false);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState<GeneratedQuestion[]>([]);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, number>>({});

  const endRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!activeConvId && aiConversations.length > 0) {
      setActiveConvId(aiConversations[0].id);
    }
  }, [aiConversations, activeConvId]);

  useEffect(() => {
    if (!user || !activeConvId) {
      setMessages([]);
      return;
    }
    const unsub = subscribeAIMessages(user.uid, activeConvId, (msgs) => {
      setMessages(msgs);
    });
    return () => unsub();
  }, [user, activeConvId]);

  useEffect(() => {
    if (!tutorDraftPrompt) return;
    if (tutorDraftPrompt.mode) setMode(tutorDraftPrompt.mode);
    if (tutorDraftPrompt.lessonId) setContextLessonId(tutorDraftPrompt.lessonId);
    setInputText(tutorDraftPrompt.prompt);
    clearTutorDraft();
  }, [tutorDraftPrompt, clearTutorDraft]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  const activeLesson = contextLessonId ? LESSON_MAP[contextLessonId] : null;
  const activeProject = contextProjectId
    ? ACADEMY_PROJECTS.find((p) => p.id === contextProjectId) || null
    : null;

  const lessonNotesSummary = useMemo(() => {
    if (!activeLesson) return '';
    return notes
      .filter((n) => n.lessonId === activeLesson.id)
      .map((n) => `${n.title}: ${n.content}`)
      .join('\n\n')
      .slice(0, 1200);
  }, [notes, activeLesson]);

  const completedLessonTitles = useMemo(
    () =>
      ALL_LESSONS.filter((l) => lessonProgress[l.id]?.completed).map((l) => l.title),
    [lessonProgress]
  );

  const projectSummary = useMemo(() => {
    const active = ACADEMY_PROJECTS.filter(
      (p) => userProjects[p.id]?.status === 'in_progress' || userProjects[p.id]?.status === 'completed'
    ).map((p) => `${p.title} (${userProjects[p.id]?.status})`);
    return active.join(', ');
  }, [userProjects]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please select an image screenshot (PNG, JPG, WebP).', 'error');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      notify('Image size must be under 4 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.split(',')[1];
      if (base64) {
        setImageAttachment({ mimeType: file.type, data: base64, name: file.name });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStartNewThread = async () => {
    const title = activeLesson ? `${activeLesson.title} Session` : 'New AI Tutor Session';
    const convId = await createTutorThread({
      title,
      mode,
      lessonId: activeLesson?.id,
      phaseId: activeLesson?.phaseId,
    });
    if (convId) {
      setActiveConvId(convId);
      setFollowUps([]);
      setTopicLevel(null);
      setRecommendedPrereqId(null);
      setApiError(null);
    }
  };

  const handleSend = async (
    overrideText?: string,
    options?: { explainDifferentWay?: boolean; overrideHintStep?: number; skipUserEcho?: boolean }
  ) => {
    const baseText = (overrideText ?? inputText).trim();
    if (!baseText && !codeSnippet.trim() && !imageAttachment) return;
    if (sending) return;

    const fullUserText = codeSnippet.trim()
      ? `${baseText || 'Please inspect this code:'}\n\n\`\`\`python\n${codeSnippet.trim()}\n\`\`\``
      : baseText || 'Please explain the attached screenshot.';

    setApiError(null);
    setLastRequest({ text: fullUserText, options });
    setSending(true);
    if (!overrideText) setInputText('');
    setCodeSnippet('');
    setShowCodeAttach(false);

    const attachedImg = imageAttachment;
    setImageAttachment(null);

    try {
      let convId = activeConvId;
      if (!convId) {
        convId = await createTutorThread({
          title: baseText.slice(0, 56) || activeLesson?.title || 'AI Tutor Session',
          mode,
          lessonId: activeLesson?.id,
          phaseId: activeLesson?.phaseId,
        });
        if (convId) setActiveConvId(convId);
      }
      if (!convId) throw new Error('Could not create tutor conversation.');

      if (!options?.skipUserEcho) {
        await appendTutorMessage(convId, {
          role: 'user',
          content: attachedImg ? `${fullUserText}\n\n[Attached screenshot: ${attachedImg.name}]` : fullUserText,
          mode,
          lessonId: activeLesson?.id,
        });
      }

      const resp = await sendTutorMessage({
        message: fullUserText,
        mode,
        socraticHintStep: options?.overrideHintStep ?? socraticHintStep,
        explainDifferentWay: Boolean(options?.explainDifferentWay),
        history: messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
        learnerMemory: {
          preferredName: learnerMemory?.preferredName || 'Student',
          learningLevel: learnerMemory?.learningLevel || 'absolute_beginner',
          explanationStyle: learnerMemory?.explanationStyle || 'simple_analogies',
          currentGoal: learnerMemory?.currentGoal,
          completedCount: derivedStats.completedLessonsCount,
          completedLessons: completedLessonTitles,
          averageQuizScore: derivedStats.averageQuizScore,
          weakTopics: learnerMemory?.weakTopics || [],
          strongTopics: learnerMemory?.strongTopics || [],
          codingWeaknesses: learnerMemory?.codingWeaknesses || [],
          confidenceNotes: learnerMemory?.confidenceNotes || [],
          recentDoubts: learnerMemory?.recentDoubts || [],
          projectSummary,
        },
        lessonContext: activeLesson
          ? {
              id: activeLesson.id,
              phaseTitle: PHASE_MAP[activeLesson.phaseId]?.title || 'Curriculum',
              title: activeLesson.title,
              difficulty: activeLesson.difficulty,
              description: activeLesson.description,
              simpleExplanation: activeLesson.simpleExplanation,
              technicalExplanation: activeLesson.technicalExplanation,
              userNotes: lessonNotesSummary,
            }
          : null,
        projectContext: activeProject
          ? { title: activeProject.title, goal: activeProject.goal }
          : null,
        availableLessons: ALL_LESSONS.map((l) => ({ id: l.id, title: l.title })),
        imageAttachment: attachedImg
          ? { mimeType: attachedImg.mimeType, data: attachedImg.data }
          : null,
      });

      await appendTutorMessage(convId, {
        role: 'assistant',
        content: resp.replyMarkdown,
        mode,
        lessonId: activeLesson?.id,
      });

      setFollowUps(resp.followUpPrompts || []);
      setTopicLevel(resp.topicUnderstandingLevel || null);
      setRecommendedPrereqId(
        resp.recommendedPrerequisiteLessonId && LESSON_MAP[resp.recommendedPrerequisiteLessonId]
          ? resp.recommendedPrerequisiteLessonId
          : null
      );

      // Update structured persistent learner memory cleanly (skip empty noise)
      const hasSignal =
        resp.detectedWeakTopics.length > 0 ||
        resp.detectedStrongTopics.length > 0 ||
        resp.detectedCodingWeaknesses.length > 0 ||
        Boolean(resp.doubtSummary) ||
        Boolean(resp.topicUnderstandingLevel && activeLesson);

      if (hasSignal) {
        const nextWeak = Array.from(
          new Set([...(learnerMemory?.weakTopics || []), ...resp.detectedWeakTopics])
        ).slice(0, 30);
        const nextStrong = Array.from(
          new Set([...(learnerMemory?.strongTopics || []), ...resp.detectedStrongTopics])
        ).slice(0, 30);
        const nextCodingWeak = Array.from(
          new Set([...(learnerMemory?.codingWeaknesses || []), ...resp.detectedCodingWeaknesses])
        ).slice(0, 25);
        const nextDoubts = resp.doubtSummary
          ? Array.from(new Set([resp.doubtSummary, ...(learnerMemory?.recentDoubts || [])])).slice(0, 15)
          : learnerMemory?.recentDoubts || [];
        const nextAssessments =
          activeLesson && resp.topicUnderstandingLevel
            ? [
                `${activeLesson.title}: ${resp.topicUnderstandingLevel}`,
                ...(learnerMemory?.topicAssessments || []).filter(
                  (a) => !a.startsWith(`${activeLesson.title}:`)
                ),
              ].slice(0, 40)
            : learnerMemory?.topicAssessments || [];

        await updateMemoryProfile({
          weakTopics: nextWeak,
          strongTopics: nextStrong,
          codingWeaknesses: nextCodingWeak,
          recentDoubts: nextDoubts,
          topicAssessments: nextAssessments,
        });
      }
      setLastRequest(null);
    } catch (err) {
      setApiError((err as Error).message || 'AI Tutor request failed.');
    } finally {
      setSending(false);
    }
  };

  const handleGenerateSimilar = async (replyContent: string) => {
    setPracticeModalOpen(true);
    setPracticeLoading(true);
    setPracticeQuestions([]);
    setPracticeAnswers({});
    try {
      const qs = await generateSimilarQuestions(
        activeLesson?.title || 'AI Engineering',
        replyContent.slice(0, 800),
        learnerMemory?.learningLevel || 'beginner'
      );
      setPracticeQuestions(qs);
    } catch (err) {
      notify((err as Error).message || 'Could not generate practice questions.', 'error');
      setPracticeModalOpen(false);
    } finally {
      setPracticeLoading(false);
    }
  };

  const recommendedPrereqLesson = recommendedPrereqId ? LESSON_MAP[recommendedPrereqId] : null;
  const isHintMode = mode === 'socratic' || mode === 'give_hints';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[calc(100vh-8.5rem)]">
      {/* Left Thread & Memory Sidebar */}
      <aside className="lg:col-span-3 glass-panel rounded-2xl p-4 flex flex-col gap-4">
        <button
          type="button"
          onClick={handleStartNewThread}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" />
          New Tutor Session
        </button>

        <div className="space-y-2 border-b border-slate-800/80 pb-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Active Context
          </div>
          <select
            value={contextLessonId}
            onChange={(e) => setContextLessonId(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="">General AI Engineering</option>
            {ALL_LESSONS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>

          <select
            value={contextProjectId}
            onChange={(e) => setContextProjectId(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-sky-500"
          >
            <option value="">No Project Context</option>
            {ACADEMY_PROJECTS.map((p) => (
              <option key={p.id} value={p.id}>
                Project: {p.title}
              </option>
            ))}
          </select>
        </div>

        {/* Retrieved Persistent Learner Memory Snapshot */}
        <div className="rounded-xl bg-slate-900/70 border border-slate-800/80 p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5" />
              Memory Retrieved
            </span>
            <button
              type="button"
              onClick={() => setActiveNav('settings')}
              className="text-[11px] text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              Manage
            </button>
          </div>
          <div className="text-slate-300">
            Completed: <span className="text-white tabular-nums">{derivedStats.completedLessonsCount}</span> · Style:{' '}
            <span className="text-white">{learnerMemory?.explanationStyle || 'balanced'}</span>
          </div>
          <div className="text-slate-400">
            Weak topics:{' '}
            <span className="text-amber-300">
              {learnerMemory?.weakTopics?.slice(0, 3).join(', ') || 'None flagged'}
            </span>
          </div>
          {learnerMemory?.codingWeaknesses && learnerMemory.codingWeaknesses.length > 0 && (
            <div className="text-slate-400">
              Coding gaps:{' '}
              <span className="text-rose-300">
                {learnerMemory.codingWeaknesses.slice(0, 2).join(', ')}
              </span>
            </div>
          )}
          {topicLevel && (
            <div className="pt-1 border-t border-slate-800 text-cyan-300 font-mono text-[11px]">
              Assessed Topic Level: {topicLevel}
            </div>
          )}
        </div>

        {/* Thread History */}
        <div className="flex-1 overflow-y-auto space-y-1.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 px-1">
            Saved Sessions ({aiConversations.length})
          </div>
          {aiConversations.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => setActiveConvId(conv.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors cursor-pointer ${
                activeConvId === conv.id
                  ? 'bg-sky-500/15 border border-sky-500/30 text-white'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
              }`}
            >
              <div className="font-medium truncate">{conv.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                {TUTOR_MODES.find((m) => m.id === conv.mode)?.label || conv.mode}
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Chat Canvas */}
      <section className="lg:col-span-9 glass-panel rounded-2xl flex flex-col overflow-hidden">
        {/* Tutor Modes Bar */}
        <div className="p-4 border-b border-slate-800/80 space-y-2.5 bg-slate-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Bot className="w-4 h-4 text-violet-400" />
              <span className="font-semibold text-white">Adaptive Personal AI Tutor</span>
              {activeLesson && (
                <span className="text-slate-400">· Context: &quot;{activeLesson.title}&quot;</span>
              )}
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {TUTOR_MODES.find((m) => m.id === mode)?.hint}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {TUTOR_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === m.id
                    ? 'bg-violet-500/20 border border-violet-400/40 text-violet-200'
                    : 'bg-slate-900/70 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {isHintMode && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/70">
              <span className="text-[11px] font-mono text-amber-300">
                5-Step Guided Hint Progression:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setSocraticHintStep(step)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer whitespace-nowrap shrink-0 ${
                      socraticHintStep === step
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {SOCRATIC_STEP_LABELS[step]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recommended Prerequisite Gap Alert */}
        {recommendedPrereqLesson && (
          <div className="mx-4 mt-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-amber-200">
              <Compass className="w-4 h-4 shrink-0" />
              <span>
                Knowledge gap detected: reviewing{' '}
                <strong className="text-white">{recommendedPrereqLesson.title}</strong> will unlock
                stronger intuition here.
              </span>
            </div>
            <button
              type="button"
              onClick={() => openLesson(recommendedPrereqLesson.id, 'learn')}
              className="inline-flex items-center gap-1 text-amber-200 hover:text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Prerequisite Lesson
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-10 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-display font-semibold text-white">
                  Adaptive Personal Teacher &amp; Socratic Coach
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  I retrieve your saved strengths, mistakes, coding weaknesses, and completed
                  lessons before every explanation. Switch to Socratic Mode for guided discovery.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-2">
                {[
                  `Teach me ${activeLesson?.title || 'Python functions'} step-by-step and check my understanding`,
                  `Guide me through ${activeLesson?.title || 'Backpropagation'} using Socratic questions`,
                  `Test me with 2 diagnostic questions on ${activeLesson?.title || 'Machine Learning'}`,
                  'Review my saved memory, weak topics, and recommend what I should fix next',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-left text-xs text-slate-300 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const saved = isBookmarked('note', msg.id);
              const isLastAssistant = msg.role === 'assistant' && idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={`rounded-2xl p-4 sm:p-5 space-y-3 ${
                    msg.role === 'user'
                      ? 'bg-sky-500/10 border border-sky-500/20 ml-6 sm:ml-16'
                      : 'bg-slate-900/75 border border-slate-800/90 mr-2 sm:mr-10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                    <span className={msg.role === 'assistant' ? 'text-violet-300' : 'text-sky-300'}>
                      {msg.role === 'assistant' ? 'AI Engineer Tutor' : learnerMemory?.preferredName || 'You'}
                    </span>

                    {msg.role === 'assistant' && (
                      <div className="flex flex-wrap items-center gap-3">
                        {isLastAssistant && (
                          <button
                            type="button"
                            disabled={sending}
                            onClick={() =>
                              handleSend(
                                'I still do not fully understand that explanation. Please teach this same concept using a completely different analogy, visual breakdown, or concrete example.',
                                { explainDifferentWay: true }
                              )
                            }
                            className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Still Confused — Explain Another Way
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={async () => {
                            await saveNoteRecord({
                              title: `${activeLesson?.title || 'Tutor'} — AI Explanation`,
                              content: msg.content,
                              lessonId: msg.lessonId || activeLesson?.id,
                              sourceType: 'ai_explanation',
                            });
                            if (activeConvId) {
                              await markAiMessageSaved(activeConvId, msg.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                        >
                          <StickyNote className="w-3.5 h-3.5" />
                          {msg.savedToNotes ? 'Saved to Notes' : 'Save to Notes'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            toggleItemBookmark({
                              targetType: 'note',
                              targetId: msg.id,
                              title: msg.content.slice(0, 70),
                              phaseId: activeLesson?.phaseId,
                            })
                          }
                          className={`inline-flex items-center gap-1 cursor-pointer ${
                            saved ? 'text-amber-300' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                          {saved ? 'Bookmarked' : 'Bookmark'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleGenerateSimilar(msg.content)}
                          className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Practice Questions
                        </button>
                      </div>
                    )}
                  </div>

                  <MarkdownRenderer
                    content={msg.content}
                    onSaveSnippet={(code) =>
                      saveNoteRecord({
                        title: `${activeLesson?.title || 'Tutor'} — Snippet`,
                        content: `\`\`\`python\n${code}\n\`\`\``,
                        lessonId: activeLesson?.id,
                        sourceType: 'code_snippet',
                      })
                    }
                  />
                </div>
              );
            })
          )}
          {sending && (
            <div className="rounded-2xl p-4 sm:p-5 bg-slate-900/75 border border-slate-800/90 mr-2 sm:mr-10 space-y-2 animate-pulse">
              <div className="flex items-center gap-2 text-[11px] font-mono text-violet-300">
                <Bot className="w-3.5 h-3.5" />
                <span>AI Engineer Tutor is thinking...</span>
              </div>
              <div className="h-3 w-3/4 rounded bg-slate-800" />
              <div className="h-3 w-1/2 rounded bg-slate-800/80" />
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Follow-ups & Error Banner */}
        {followUps.length > 0 && (
          <div className="px-5 py-2.5 border-t border-slate-800/70 flex items-center gap-2 overflow-x-auto bg-slate-950/40">
            <span className="text-[11px] font-mono text-slate-500 shrink-0">Suggested:</span>
            {followUps.map((fp, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(fp)}
                className="text-xs px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {fp}
              </button>
            ))}
          </div>
        )}

        {apiError && (
          <div className="mx-5 mb-2 rounded-xl bg-rose-500/15 border border-rose-500/35 px-4 py-2.5 text-xs text-rose-200 flex flex-wrap items-center justify-between gap-2">
            <span>{apiError}</span>
            {lastRequest && !sending && (
              <button
                type="button"
                onClick={() =>
                  handleSend(lastRequest.text, {
                    ...lastRequest.options,
                    skipUserEcho: true,
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-100 font-semibold cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                Retry
              </button>
            )}
          </div>
        )}

        {/* Composer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/50 space-y-3">
          {showCodeAttach && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Attach Python Code Snippet</span>
                <button
                  type="button"
                  onClick={() => setShowCodeAttach(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              <textarea
                rows={4}
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                placeholder="Paste your Python code or traceback here..."
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
          )}

          {imageAttachment && (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
              <span>Attached screenshot: {imageAttachment.name}</span>
              <button
                type="button"
                onClick={() => setImageAttachment(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex flex-wrap sm:flex-nowrap items-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload screenshot or error image"
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer shrink-0"
            >
              <ImagePlus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowCodeAttach((v) => !v)}
              title="Attach Python code"
              className={`p-2.5 rounded-xl border cursor-pointer shrink-0 ${
                showCodeAttach
                  ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
              }`}
            >
              <Code2 className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isHintMode
                  ? `Share your current attempt or ask for Hint Step ${socraticHintStep}...`
                  : 'Ask your AI Tutor anything or explain a concept back...'
              }
              className="flex-1 min-w-[200px] rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Thinking...' : 'Send'}
            </button>
          </form>
        </div>
      </section>

      {/* Generated Practice Questions Modal */}
      {practiceModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPracticeModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto glass-panel-elevated rounded-2xl p-6 space-y-5 border border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-white">
                Targeted Practice Check
              </h3>
              <button
                type="button"
                onClick={() => setPracticeModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {practiceLoading ? (
              <div className="py-10 text-center text-sm text-slate-400">
                Generating 3 targeted questions based on your discussion...
              </div>
            ) : (
              <div className="space-y-4">
                {practiceQuestions.map((pq, qIdx) => {
                  const chosen = practiceAnswers[qIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={qIdx}
                      className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-3"
                    >
                      <div className="text-sm font-medium text-white">
                        {qIdx + 1}. {pq.question}
                      </div>
                      <div className="space-y-1.5">
                        {pq.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setPracticeAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                            }
                            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left text-xs cursor-pointer ${
                              answered && oIdx === pq.correctIndex
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                                : answered && chosen === oIdx
                                ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                                : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                            }`}
                          >
                            <span>{opt}</span>
                            {answered && oIdx === pq.correctIndex && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                      {answered && (
                        <div className="text-xs text-slate-300 bg-slate-950/70 p-3 rounded-lg border border-slate-800">
                          {pq.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
