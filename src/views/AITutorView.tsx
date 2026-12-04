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
  Globe,
  ImagePlus,
  Languages,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  StickyNote,
  X,
} from 'lucide-react';
import { ALL_LESSONS, LESSON_MAP, PHASE_MAP } from '../data/curriculum';
import { ACADEMY_PROJECTS } from '../data/projects';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import {
  detectInputLanguage,
  LANGUAGE_MAP,
  LearningLanguageMode,
  normalizeLanguageCode,
  SUPPORTED_LANGUAGES,
  SupportedLanguageCode,
} from '../i18n/languages';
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
    hint: 'Step-by-step simple learning, one concept at a time',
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

type ThreadLearningOption = LearningLanguageMode | 'auto';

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
    updateTutorThreadLanguage,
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

  const {
    language: uiLanguage,
    learningMode: uiLearningMode,
    autoDetectLanguage,
    translateContent,
    t,
  } = useLanguage();

  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AIMessageRecord[]>([]);
  const [mode, setMode] = useState<TutorModeId>('teach_me');
  const [socraticHintStep, setSocraticHintStep] = useState<number>(1);
  const [contextLessonId, setContextLessonId] = useState<string>(
    learnerMemory?.currentLessonId || ALL_LESSONS[0].id
  );
  const [contextProjectId, setContextProjectId] = useState<string>('');

  // Independent per-conversation chat language & learning mode
  const [threadLanguage, setThreadLanguage] = useState<SupportedLanguageCode>('en-US');
  const [threadLearningMode, setThreadLearningMode] = useState<ThreadLearningOption>('auto');

  // Per-message translated preview cache map (msgId -> { content, tag })
  const [translatedMessages, setTranslatedMessages] = useState<
    Record<string, { content: string; tag: string }>
  >({});
  const [translatingMsgKey, setTranslatingMsgKey] = useState<string | null>(null);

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
  const initializedThreadRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activeConvId && aiConversations.length > 0) {
      setActiveConvId(aiConversations[0].id);
    }
  }, [aiConversations, activeConvId]);

  // Load saved conversation language ONLY when switching conversations (never clobbered by global UI switch)
  useEffect(() => {
    if (!activeConvId) {
      if (initializedThreadRef.current === null) {
        setThreadLanguage(uiLanguage);
        setThreadLearningMode(uiLearningMode === 'bilingual' ? 'bilingual' : 'auto');
        initializedThreadRef.current = '__initial__';
      }
      return;
    }
    if (initializedThreadRef.current === activeConvId) return;
    const conv = aiConversations.find((c) => c.id === activeConvId);
    if (conv) {
      initializedThreadRef.current = activeConvId;
      setThreadLanguage(normalizeLanguageCode(conv.languageCode || 'en-US'));
      setThreadLearningMode((conv.learningLanguageMode as any) || 'bilingual');
    }
  }, [activeConvId, aiConversations, uiLanguage, uiLearningMode]);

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

  const detectedInput = useMemo(() => {
    if (!autoDetectLanguage || !inputText.trim()) return null;
    const detected = detectInputLanguage(inputText);
    if (detected.confidence === 'high' && detected.code !== threadLanguage) {
      return detected;
    }
    return null;
  }, [autoDetectLanguage, inputText, threadLanguage]);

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

  const handleThreadLanguageSelect = async (value: string) => {
    let nextLang = threadLanguage;
    let nextMode: ThreadLearningOption = threadLearningMode;

    if (value === 'auto') {
      nextMode = 'auto';
    } else if (value === 'bilingual') {
      nextLang = 'ta-IN';
      nextMode = 'bilingual';
    } else {
      nextLang = normalizeLanguageCode(value);
      nextMode = nextLang === 'ta-IN' ? 'tamil_only' : 'english_only';
    }

    setThreadLanguage(nextLang);
    setThreadLearningMode(nextMode);

    if (activeConvId) {
      await updateTutorThreadLanguage(activeConvId, nextLang, nextMode);
    }
  };

  const currentLanguageSelectValue = useMemo(() => {
    if (threadLearningMode === 'auto') return 'auto';
    if (threadLearningMode === 'bilingual') return 'bilingual';
    return threadLanguage;
  }, [threadLanguage, threadLearningMode]);

  const handleTranslateMessage = async (
    msg: AIMessageRecord,
    targetCode: SupportedLanguageCode,
    modeKind: 'translate' | 'bilingual'
  ) => {
    const key = `${msg.id}:${targetCode}:${modeKind}`;
    setTranslatingMsgKey(key);
    try {
      const { result } = await translateContent({
        cacheId: `tutor-msg-${msg.id}`,
        content: msg.content,
        targetLanguageCode: targetCode,
        mode: modeKind,
        domainHint: activeLesson?.title || 'AI Engineering Tutor Explanation',
      });
      const tag =
        modeKind === 'bilingual'
          ? t('header.bilingualShort')
          : LANGUAGE_MAP[targetCode]?.nativeName || targetCode;
      setTranslatedMessages((prev) => ({
        ...prev,
        [msg.id]: { content: String(result), tag },
      }));
    } catch (err) {
      notify(err instanceof Error ? err.message : t('errors.translationFailed'), 'error');
    } finally {
      setTranslatingMsgKey(null);
    }
  };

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
    const initialLang = uiLanguage;
    const initialMode: ThreadLearningOption =
      uiLearningMode === 'bilingual'
        ? 'bilingual'
        : uiLearningMode === 'tamil_only'
        ? 'tamil_only'
        : 'auto';

    const convId = await createTutorThread({
      title,
      mode,
      lessonId: activeLesson?.id,
      phaseId: activeLesson?.phaseId,
      languageCode: initialLang,
      learningLanguageMode: initialMode,
    });
    if (convId) {
      initializedThreadRef.current = convId;
      setThreadLanguage(initialLang);
      setThreadLearningMode(initialMode);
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

    // Determine effective language for this turn (auto matches input script when confidence is high)
    let effectiveLangCode = threadLanguage;
    let effectiveLearningMode = threadLearningMode;
    if (threadLearningMode === 'auto' && autoDetectLanguage) {
      const detected = detectInputLanguage(fullUserText);
      if (detected.confidence === 'high') {
        effectiveLangCode = detected.code;
      }
    }
    const effectiveLangMeta = LANGUAGE_MAP[effectiveLangCode] || LANGUAGE_MAP['en-US'];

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
          languageCode: effectiveLangCode,
          learningLanguageMode: effectiveLearningMode,
        });
        if (convId) {
          initializedThreadRef.current = convId;
          setActiveConvId(convId);
        }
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
        languageCode: effectiveLangCode,
        languageName: effectiveLangMeta.englishName,
        learningLanguageMode: effectiveLearningMode,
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

  const starterPrompts = useMemo(() => {
    const lessonName = activeLesson?.title || 'Neural Networks';
    if (threadLanguage === 'ta-IN' || threadLearningMode === 'bilingual') {
      return [
        `${lessonName} பற்றி எளிய உதாரணத்துடன் தமிழில் படிப்படியாக விளக்குங்கள் (Teach step-by-step)`,
        `${lessonName} பாடத்தை English + தமிழ் இருமொழியில் (Bilingual) புரியவையுங்கள்`,
        `${lessonName} மீது 2 பயிற்சி கேள்விகள் கேட்டு என் புரிதலைச் சோதிக்கவும்`,
        'என் Weak Topics மற்றும் முந்தைய தவறுகளைப் பார்த்து அடுத்து என்ன படிக்க வேண்டும் என்று கூறுங்கள்',
      ];
    }
    return [
      `Teach me ${activeLesson?.title || 'Python functions'} step-by-step and check my understanding`,
      `Guide me through ${activeLesson?.title || 'Backpropagation'} using Socratic questions`,
      `Test me with 2 diagnostic questions on ${activeLesson?.title || 'Machine Learning'}`,
      'Review my saved memory, weak topics, and recommend what I should fix next',
    ];
  }, [activeLesson?.title, threadLanguage, threadLearningMode]);

  const recommendedPrereqLesson = recommendedPrereqId ? LESSON_MAP[recommendedPrereqId] : null;
  const isHintMode = mode === 'socratic' || mode === 'give_hints';
  const activeThreadLangMeta = LANGUAGE_MAP[threadLanguage] || LANGUAGE_MAP['en-US'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[calc(100vh-8.5rem)]">
      {/* Left Thread & Memory Sidebar */}
      <aside className="lg:col-span-3 glass-panel rounded-3xl p-4 sm:p-5 flex flex-col gap-4">
        <button
          type="button"
          onClick={handleStartNewThread}
          className="theme-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <MessageSquarePlus className="w-4 h-4" />
          {t('tutor.newSession')}
        </button>

        <div className="space-y-2 border-b border-[var(--theme-border)] pb-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            {t('tutor.activeLessonContext')}
          </div>
          <select
            value={contextLessonId}
            onChange={(e) => setContextLessonId(e.target.value)}
            className="w-full rounded-xl glass-input px-3 py-2 text-xs"
          >
            <option value="">{t('tutor.noneSelected')}</option>
            {ALL_LESSONS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>

          <select
            value={contextProjectId}
            onChange={(e) => setContextProjectId(e.target.value)}
            className="w-full rounded-xl glass-input px-3 py-2 text-xs text-slate-300"
          >
            <option value="">{t('tutor.activeProjectContext')}</option>
            {ACADEMY_PROJECTS.map((p) => (
              <option key={p.id} value={p.id}>
                Project: {p.title}
              </option>
            ))}
          </select>
        </div>

        {/* Retrieved Persistent Learner Memory Snapshot */}
        <div className="rounded-2xl glass-subpanel p-3.5 space-y-2 text-xs">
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
              {t('common.edit')}
            </button>
          </div>
          <div className="text-slate-300">
            {t('common.completed')}:{' '}
            <span className="text-white tabular-nums">{derivedStats.completedLessonsCount}</span> · Style:{' '}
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
            <div className="pt-1 border-t border-[var(--theme-border)] text-cyan-300 font-mono text-[11px]">
              {t('tutor.understandingLevel')}: {topicLevel}
            </div>
          )}
        </div>

        {/* Thread History */}
        <div className="flex-1 overflow-y-auto space-y-1.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 px-1">
            {t('tutor.sessionsHistory')} ({aiConversations.length})
          </div>
          {aiConversations.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => {
                initializedThreadRef.current = null;
                setActiveConvId(conv.id);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all cursor-pointer border ${
                activeConvId === conv.id
                  ? 'glass-subpanel border-[var(--theme-accent)]/40 text-white font-medium'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border-transparent'
              }`}
              style={
                activeConvId === conv.id
                  ? {
                      backgroundColor: 'color-mix(in srgb, var(--theme-accent) 14%, transparent)',
                      borderColor: 'color-mix(in srgb, var(--theme-accent) 38%, transparent)',
                    }
                  : undefined
              }
            >
              <div className="font-medium truncate">{conv.title}</div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mt-0.5">
                <span className="truncate">
                  {TUTOR_MODES.find((m) => m.id === conv.mode)?.label || conv.mode}
                </span>
                {conv.languageCode && conv.languageCode !== 'en-US' && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-300 shrink-0">
                    {LANGUAGE_MAP[normalizeLanguageCode(conv.languageCode)]?.nativeName || conv.languageCode}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Chat Canvas */}
      <section className="lg:col-span-9 glass-panel-elevated rounded-3xl flex flex-col overflow-hidden">
        {/* Tutor Modes & Independent Chat Language Bar */}
        <div className="p-4 sm:p-5 border-b border-[var(--theme-glass-border)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <div className="w-7 h-7 rounded-full glass-orb flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5 text-[#FFFFFF]" />
              </div>
              <div>
                <span className="font-display font-semibold text-sm text-white">
                  {t('tutor.title')}
                </span>
                {activeLesson && (
                  <span className="text-slate-400 hidden sm:inline ms-2">
                    · &quot;{activeLesson.title}&quot;
                  </span>
                )}
              </div>
            </div>

            {/* Independent Chat Language Control */}
            <div
              className="flex flex-wrap items-center gap-2"
              title={t('tutor.independentNotice')}
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                <Languages className="w-3.5 h-3.5" style={{ color: 'var(--theme-accent)' }} />
                {t('tutor.chatLanguageLabel')}:
              </span>
              <select
                value={currentLanguageSelectValue}
                onChange={(e) => void handleThreadLanguageSelect(e.target.value)}
                className="rounded-xl glass-input px-2.5 py-1.5 text-xs text-white max-w-[210px]"
              >
                <option value="auto">{t('tutor.autoMatchInput')}</option>
                <option value="bilingual">{t('tutor.bilingualReply')}</option>
                <optgroup label={t('settings.primaryLanguages')}>
                  <option value="en-US">English (English)</option>
                  <option value="ta-IN">தமிழ் (Tamil)</option>
                </optgroup>
                <optgroup label={t('settings.indianLanguages')}>
                  {SUPPORTED_LANGUAGES.filter((l) => l.group === 'indian').map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.englishName})
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t('settings.globalLanguages')}>
                  {SUPPORTED_LANGUAGES.filter((l) => l.group === 'global').map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.englishName})
                    </option>
                  ))}
                </optgroup>
              </select>
              <span className="hidden xl:inline text-[11px] font-mono text-slate-400">
                {TUTOR_MODES.find((m) => m.id === mode)?.hint}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {TUTOR_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                  mode === m.id
                    ? 'text-white shadow-sm'
                    : 'glass-subpanel text-slate-400 hover:text-white'
                }`}
                style={
                  mode === m.id
                    ? {
                        backgroundColor: 'color-mix(in srgb, var(--theme-secondary) 22%, transparent)',
                        borderColor: 'color-mix(in srgb, var(--theme-secondary) 45%, transparent)',
                        color: 'var(--theme-secondary-fg-soft)',
                      }
                    : undefined
                }
              >
                {m.label}
              </button>
            ))}
          </div>

          {isHintMode && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/70">
              <span className="text-[11px] font-mono text-amber-300">
                {t('tutor.socraticStep')} (1–5):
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
                {t('tutor.prereqAlert')}:{' '}
                <strong className="text-white">{recommendedPrereqLesson.title}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => openLesson(recommendedPrereqLesson.id, 'learn')}
              className="inline-flex items-center gap-1 text-amber-200 hover:text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              {t('tutor.openLessonBtn')}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-10 space-y-5">
              <div className="w-14 h-14 rounded-full glass-orb flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-[#FFFFFF]" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-display font-semibold text-white">
                  {t('tutor.title')}
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t('tutor.subtitle')} ·{' '}
                  <span className="text-slate-300">
                    {activeThreadLangMeta.nativeName} ({threadLearningMode})
                  </span>
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-2">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="p-3.5 rounded-2xl glass-subpanel text-left text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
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
              const translatedEntry = translatedMessages[msg.id];
              const displayedContent = translatedEntry ? translatedEntry.content : msg.content;

              return (
                <div
                  key={msg.id}
                  className={`rounded-2xl p-4 sm:p-5 space-y-3 border ${
                    msg.role === 'user'
                      ? 'ml-6 sm:ml-16'
                      : 'glass-panel mr-2 sm:mr-10'
                  }`}
                  style={
                    msg.role === 'user'
                      ? {
                          backgroundColor: 'color-mix(in srgb, var(--theme-accent) 12%, var(--theme-glass-bg))',
                          borderColor: 'color-mix(in srgb, var(--theme-accent) 32%, var(--theme-glass-border))',
                          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                        }
                      : undefined
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className={msg.role === 'assistant' ? 'text-violet-300' : 'text-sky-300'}>
                        {msg.role === 'assistant' ? t('tutor.title') : learnerMemory?.preferredName || 'You'}
                      </span>
                      {translatedEntry && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] text-emerald-300">
                          {translatedEntry.tag}
                        </span>
                      )}
                    </div>

                    {msg.role === 'assistant' && (
                      <div className="flex flex-wrap items-center gap-2.5">
                        {/* 1-click Per-Message Translation Pills */}
                        <div className="inline-flex items-center rounded-lg bg-black/25 border border-white/10 p-0.5 gap-0.5">
                          <button
                            type="button"
                            disabled={translatingMsgKey !== null}
                            onClick={() => void handleTranslateMessage(msg, 'ta-IN', 'translate')}
                            className="px-2 py-0.5 rounded text-[10px] text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-50"
                          >
                            {translatingMsgKey === `${msg.id}:ta-IN:translate` ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              t('tutor.translateMsgTamil')
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={translatingMsgKey !== null}
                            onClick={() => void handleTranslateMessage(msg, 'en-US', 'translate')}
                            className="px-2 py-0.5 rounded text-[10px] text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-50"
                          >
                            {translatingMsgKey === `${msg.id}:en-US:translate` ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              t('tutor.translateMsgEnglish')
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={translatingMsgKey !== null}
                            onClick={() => void handleTranslateMessage(msg, 'ta-IN', 'bilingual')}
                            className="px-2 py-0.5 rounded text-[10px] text-sky-300 hover:text-white hover:bg-sky-500/20 cursor-pointer disabled:opacity-50"
                          >
                            {translatingMsgKey === `${msg.id}:ta-IN:bilingual` ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              t('tutor.translateMsgBilingual')
                            )}
                          </button>
                          {translatedEntry && (
                            <button
                              type="button"
                              onClick={() =>
                                setTranslatedMessages((prev) => {
                                  const next = { ...prev };
                                  delete next[msg.id];
                                  return next;
                                })
                              }
                              title={t('common.showOriginal')}
                              className="px-1.5 py-0.5 rounded text-[10px] text-amber-300 hover:text-white cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                            </button>
                          )}
                        </div>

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
                            {t('tutor.explainDifferentBtn')}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={async () => {
                            await saveNoteRecord({
                              title: `${activeLesson?.title || 'Tutor'} — AI Explanation`,
                              content: displayedContent,
                              lessonId: msg.lessonId || activeLesson?.id,
                              sourceType: 'ai_explanation',
                              languageCode: threadLanguage,
                            });
                            if (activeConvId) {
                              await markAiMessageSaved(activeConvId, msg.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                        >
                          <StickyNote className="w-3.5 h-3.5" />
                          {msg.savedToNotes ? t('tutor.savedToNotes') : t('tutor.saveToNotes')}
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
                          {saved ? t('notes.bookmarked') : 'Bookmark'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleGenerateSimilar(displayedContent)}
                          className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          {t('tutor.practiceQuestionsBtn')}
                        </button>
                      </div>
                    )}
                  </div>

                  <MarkdownRenderer
                    content={displayedContent}
                    onSaveSnippet={(code) =>
                      saveNoteRecord({
                        title: `${activeLesson?.title || 'Tutor'} — Snippet`,
                        content: `\`\`\`python\n${code}\n\`\`\``,
                        lessonId: activeLesson?.id,
                        sourceType: 'code_snippet',
                        languageCode: 'en-US',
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
                <span>{t('tutor.thinking')}</span>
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
            <span className="text-[11px] font-mono text-slate-500 shrink-0">
              {t('tutor.suggestedNext')}:
            </span>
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
                {t('common.retry')}
              </button>
            )}
          </div>
        )}

        {/* Composer Dock */}
        <div className="p-3 sm:p-4 border-t border-[var(--theme-glass-border)] space-y-3">
          {detectedInput && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-200">
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>
                  {t('tutor.detectedScriptNotice', { script: detectedInput.nativeName })}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleThreadLanguageSelect(detectedInput.code)}
                className="px-2.5 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/40 text-white font-semibold cursor-pointer"
              >
                {t('tutor.switchThreadToDetected', { script: detectedInput.nativeName })}
              </button>
            </div>
          )}

          {showCodeAttach && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t('tutor.attachCode')}</span>
                <button
                  type="button"
                  onClick={() => setShowCodeAttach(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  {t('common.close')}
                </button>
              </div>
              <textarea
                rows={4}
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                placeholder="Paste your Python code or traceback here..."
                className="w-full rounded-xl glass-input p-3 font-mono text-xs"
              />
            </div>
          )}

          {imageAttachment && (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl glass-subpanel text-xs text-slate-300">
              <span>{imageAttachment.name}</span>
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
            className="glass-nav-pill rounded-2xl p-2 flex flex-wrap sm:flex-nowrap items-center gap-2"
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
              title={t('tutor.attachImage')}
              className="p-2.5 rounded-xl glass-subpanel text-slate-300 hover:text-white cursor-pointer shrink-0"
            >
              <ImagePlus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowCodeAttach((v) => !v)}
              title={t('tutor.attachCode')}
              className={`p-2.5 rounded-xl border cursor-pointer shrink-0 ${
                showCodeAttach
                  ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                  : 'glass-subpanel text-slate-300 hover:text-white'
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
                  ? `${t('tutor.socraticStep')} ${socraticHintStep}...`
                  : t('tutor.placeholder')
              }
              className="flex-1 min-w-[200px] bg-transparent px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl disabled:opacity-50 font-semibold text-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {sending ? t('tutor.thinking') : t('tutor.send')}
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
                {t('tutor.practiceQuestionsBtn')}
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
                {t('common.loading')}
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
