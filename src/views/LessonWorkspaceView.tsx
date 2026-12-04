import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Lightbulb,
  PlayCircle,
  Plus,
  Send,
  Sparkles,
  StickyNote,
  X,
  Youtube,
} from 'lucide-react';
import { ALL_LESSONS, LESSON_MAP, PHASE_MAP } from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { BilingualLearningBar } from '../components/BilingualLearningBar';
import {
  evaluateUnderstanding,
  EvaluateUnderstandingResponse,
  sendTutorMessage,
} from '../services/geminiClient';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

type LessonTabId = 'learn' | 'notes' | 'videos' | 'practice' | 'quiz' | 'ai-doubts' | 'resources';

interface TranslatedLessonPayload {
  [key: string]: unknown;
  objectives: string[];
  simpleExplanation: string;
  realLifeAnalogy: string;
  technicalExplanation: string;
  whyItMattersInAI: string;
  projectApplication: string;
  summary: string;
  importantPoints: string[];
  vocabulary: { term: string; definition: string }[];
  commonMistakes: { mistake: string; why: string; fix: string }[];
}

const TABS: { id: LessonTabId; label: string }[] = [
  { id: 'learn', label: 'Learn' },
  { id: 'notes', label: 'Notes' },
  { id: 'videos', label: 'Videos' },
  { id: 'practice', label: 'Practice' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'ai-doubts', label: 'AI Doubts' },
  { id: 'resources', label: 'Resources' },
];

export const LessonWorkspaceView: React.FC<{ lessonId: string }> = ({ lessonId }) => {
  const {
    selectedLessonTab,
    closeLessonWorkspace,
    openLesson,
    openCodingChallenge,
    openTutorWithPrompt,
    lessonProgress,
    toggleLessonComplete,
    toggleExerciseComplete,
    toggleVideoWatched,
    isBookmarked,
    toggleItemBookmark,
    notes,
    saveNoteRecord,
    submitQuizAttempt,
    learnerMemory,
    derivedStats,
    openMaterialGenerator,
    notify,
  } = useAcademy();

  const { language, languageMeta, learningMode, t } = useLanguage();

  const lesson = LESSON_MAP[lessonId] || ALL_LESSONS[0];
  const phase = PHASE_MAP[lesson.phaseId];
  const progress = lessonProgress[lesson.id];

  const [activeTab, setActiveTab] = useState<LessonTabId>(
    (TABS.some((tb) => tb.id === selectedLessonTab) ? selectedLessonTab : 'learn') as LessonTabId
  );
  const [diagramError, setDiagramError] = useState(false);

  // Bilingual / Translated lesson state (non-destructive)
  const [translatedLesson, setTranslatedLesson] = useState<{
    data: TranslatedLessonPayload;
    mode: 'translate' | 'bilingual';
    fromCache: boolean;
  } | null>(null);

  React.useEffect(() => {
    setTranslatedLesson(null);
  }, [lesson.id]);

  const sourceLessonPayload: TranslatedLessonPayload = useMemo(
    () => ({
      objectives: lesson.objectives,
      simpleExplanation: lesson.simpleExplanation,
      realLifeAnalogy: lesson.realLifeAnalogy,
      technicalExplanation: lesson.technicalExplanation,
      whyItMattersInAI: lesson.whyItMattersInAI,
      projectApplication: lesson.projectApplication,
      summary: lesson.summary,
      importantPoints: lesson.importantPoints,
      vocabulary: lesson.vocabulary,
      commonMistakes: lesson.commonMistakes,
    }),
    [lesson]
  );

  const displayedLessonData = translatedLesson ? translatedLesson.data : sourceLessonPayload;

  // Practice hints/solutions reveal state
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  // Notes tab state
  const lessonNotes = useMemo(
    () => notes.filter((n) => n.lessonId === lesson.id),
    [notes, lesson.id]
  );
  const [noteTitle, setNoteTitle] = useState(`${lesson.title} — Study Notes`);
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Quiz tab state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizStartTime, setQuizStartTime] = useState<number>(() => Date.now());

  // Inline AI Doubts state
  const [doubtInput, setDoubtInput] = useState('');
  const [doubtHistory, setDoubtHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [doubtLoading, setDoubtLoading] = useState(false);
  const [doubtError, setDoubtError] = useState<string | null>(null);

  // Understanding Verification Gate state (before marking complete)
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [teachBackText, setTeachBackText] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<EvaluateUnderstandingResponse | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const currentIdx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? ALL_LESSONS[currentIdx - 1] : null;
  const nextLesson = currentIdx < ALL_LESSONS.length - 1 ? ALL_LESSONS[currentIdx + 1] : null;

  const bookmarked = isBookmarked('lesson', lesson.id);
  const completedExercises = progress?.completedExercises || [];
  const watchedVideos = progress?.watchedVideos || [];

  const handleDownloadLessonMarkdown = () => {
    const mdLines = [
      `# ${lesson.title}`,
      `**Phase:** ${phase?.title || ''} · **Difficulty:** ${lesson.difficulty} · **Duration:** ${lesson.durationMinutes} min`,
      '',
      `## Overview`,
      lesson.description,
      '',
      `## Learning Objectives`,
      ...lesson.objectives.map((o) => `- ${o}`),
      '',
      `## Simple Intuition`,
      lesson.simpleExplanation,
      '',
      `## Real-Life Analogy`,
      lesson.realLifeAnalogy,
      '',
      `## Engineering Explanation`,
      lesson.technicalExplanation,
      '',
      lesson.codeExample
        ? `## Code Example (${lesson.codeExample.language})\n\`\`\`${lesson.codeExample.language}\n${lesson.codeExample.code}\n\`\`\`\n`
        : '',
      `## Common Mistakes`,
      ...lesson.commonMistakes.map((m) => `- **Mistake:** ${m.mistake}\n  - Why: ${m.why}\n  - Fix: ${m.fix}`),
      '',
      `## Key Takeaways`,
      lesson.summary,
      ...lesson.importantPoints.map((p) => `- ${p}`),
      '',
      `## Vocabulary`,
      ...lesson.vocabulary.map((v) => `- **${v.term}**: ${v.definition}`),
    ];
    const blob = new Blob([mdLines.filter((x) => x !== undefined).join('\n')], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lesson.id}-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Downloaded ${lesson.id}-notes.md`, 'success');
  };

  const handleVerifyUnderstandingAndComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teachBackText.trim()) return;
    setVerifying(true);
    setVerifyError(null);
    setVerifyResult(null);
    try {
      const res = await evaluateUnderstanding({
        lessonTitle: lesson.title,
        lessonSummary: `${lesson.simpleExplanation}\n${lesson.technicalExplanation}`,
        keyPoints: lesson.importantPoints,
        studentExplanation: teachBackText.trim(),
        languageCode: language,
        languageName: languageMeta.englishName,
        learningLanguageMode: learningMode,
      });
      setVerifyResult(res);
      if (res.passed) {
        await toggleLessonComplete(lesson.id, true);
      }
    } catch (err) {
      setVerifyError((err as Error).message || 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const lessonCompletionScore = useMemo(() => {
    if (progress?.completed) return 100;
    let pts = 0;
    if (lesson.practiceExercises.length > 0 && completedExercises.length > 0) {
      pts += Math.round((completedExercises.length / lesson.practiceExercises.length) * 35);
    }
    if (lesson.youtubeResources.length > 0 && watchedVideos.length > 0) {
      pts += Math.round((watchedVideos.length / lesson.youtubeResources.length) * 25);
    }
    if ((progress?.bestQuizScore || 0) > 0) {
      pts += Math.round(((progress?.bestQuizScore || 0) / 100) * 40);
    }
    return Math.min(95, pts);
  }, [progress, lesson, completedExercises.length, watchedVideos.length]);

  const handleSaveLessonNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    setSavingNote(true);
    try {
      await saveNoteRecord({
        title: noteTitle.trim() || `${lesson.title} Notes`,
        content: noteContent.trim(),
        lessonId: lesson.id,
        sourceType: 'manual',
        tags: [phase?.title || 'AI Academy', lesson.difficulty],
      });
      setNoteContent('');
    } finally {
      setSavingNote(false);
    }
  };

  const handleSubmitLessonQuiz = async () => {
    const total = lesson.quiz.length;
    if (total === 0) return;
    let correct = 0;
    const incorrectTopics: string[] = [];
    lesson.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct += 1;
      } else {
        incorrectTopics.push(q.topic || lesson.title);
      }
    });
    const score = Math.round((correct / total) * 100);
    const durationSeconds = Math.max(5, Math.round((Date.now() - quizStartTime) / 1000));
    setQuizSubmitted(true);
    await submitQuizAttempt({
      quizMode: 'Lesson Check',
      phaseId: lesson.phaseId,
      lessonId: lesson.id,
      difficultyLevel: lesson.difficulty === 'Beginner' ? 1 : lesson.difficulty === 'Intermediate' ? 3 : 4,
      score,
      totalQuestions: total,
      correctCount: correct,
      incorrectTopics,
      durationSeconds,
    });
    notify(`Quiz scored ${score}% (${correct}/${total} correct).`, score >= 70 ? 'success' : 'info');
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizStartTime(Date.now());
  };

  const handleAskInlineDoubt = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || doubtLoading) return;
    setDoubtError(null);
    setDoubtLoading(true);
    const updatedHist = [...doubtHistory, { role: 'user' as const, content: trimmed }];
    setDoubtHistory(updatedHist);
    setDoubtInput('');

    try {
      const resp = await sendTutorMessage({
        message: trimmed,
        mode: 'explain_simply',
        languageCode: language,
        languageName: languageMeta.englishName,
        learningLanguageMode: learningMode,
        history: doubtHistory.slice(-6),
        learnerMemory: {
          preferredName: learnerMemory?.preferredName || 'Student',
          learningLevel: learnerMemory?.learningLevel || 'absolute_beginner',
          explanationStyle: learnerMemory?.explanationStyle || 'simple_analogies',
          currentGoal: learnerMemory?.currentGoal,
          completedCount: derivedStats.completedLessonsCount,
          averageQuizScore: derivedStats.averageQuizScore,
          weakTopics: learnerMemory?.weakTopics || [],
          strongTopics: learnerMemory?.strongTopics || [],
          recentDoubts: learnerMemory?.recentDoubts || [],
        },
        lessonContext: {
          phaseTitle: phase?.title || 'AI Engineering',
          title: lesson.title,
          difficulty: lesson.difficulty,
          description: lesson.description,
          simpleExplanation: lesson.simpleExplanation,
          technicalExplanation: lesson.technicalExplanation,
          userNotes: lessonNotes.map((n) => n.content).join('\n\n').slice(0, 1200),
        },
      });
      setDoubtHistory([...updatedHist, { role: 'assistant', content: resp.replyMarkdown }]);
    } catch (err) {
      setDoubtError((err as Error).message || 'Unable to reach AI Tutor.');
    } finally {
      setDoubtLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Controls */}
      <div className="glass-panel-elevated rounded-3xl p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeLessonWorkspace}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('common.back')}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openMaterialGenerator({ scope: 'lesson', targetId: lesson.id })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-subpanel text-violet-200 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-300" />
              {t('learning.generateStudyGuide')}
            </button>

            <button
              type="button"
              onClick={handleDownloadLessonMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-subpanel text-slate-300 hover:text-white text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {t('common.download')} .md
            </button>

            <button
              type="button"
              onClick={() =>
                toggleItemBookmark({
                  targetType: 'lesson',
                  targetId: lesson.id,
                  title: lesson.title,
                  phaseId: lesson.phaseId,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                bookmarked
                  ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                  : 'glass-subpanel text-slate-300 hover:text-white'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
              {bookmarked ? t('notes.bookmarked') : 'Bookmark'}
            </button>

            <button
              type="button"
              onClick={() => {
                if (progress?.completed) {
                  toggleLessonComplete(lesson.id, false);
                } else {
                  setVerifyResult(null);
                  setVerifyError(null);
                  setVerifyOpen(true);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                progress?.completed
                  ? 'bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/30'
                  : 'theme-btn-primary'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {progress?.completed ? t('learning.completedBadge') : t('learning.markComplete')}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-mono uppercase tracking-wider text-sky-400">
            Phase {phase?.number || 1}: {phase?.title} · {lesson.difficulty} ·{' '}
            {lesson.durationMinutes} min
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
            {lesson.title}
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl">{lesson.description}</p>
        </div>

        {/* Lesson Progress Bar + Prev/Next */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--theme-border)]">
          <div className="flex items-center gap-3 flex-1 min-w-[220px] max-w-md">
            <span className="text-xs text-slate-400 whitespace-nowrap">Lesson Progress</span>
            <div className="flex-1 h-2 rounded-full bg-slate-800/80 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${lessonCompletionScore}%`,
                  backgroundColor: 'var(--theme-accent)',
                }}
              />
            </div>
            <span className="text-xs font-mono text-white tabular-nums">
              {lessonCompletionScore}%
            </span>
          </div>

          <div className="flex items-center gap-2">
            {prevLesson && (
              <button
                type="button"
                onClick={() => openLesson(prevLesson.id, 'learn')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-subpanel text-xs text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t('common.previous')}
              </button>
            )}
            {nextLesson && (
              <button
                type="button"
                onClick={() => openLesson(nextLesson.id, 'learn')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-subpanel text-xs text-sky-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t('common.next')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 7-Tab Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                activeTab === t.id
                  ? 'glass-card-interactive text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border-transparent'
              }`}
              style={
                activeTab === t.id
                  ? {
                      backgroundColor: 'color-mix(in srgb, var(--theme-accent) 16%, transparent)',
                      borderColor: 'color-mix(in srgb, var(--theme-accent) 40%, transparent)',
                    }
                  : undefined
              }
            >
              {t.label}
              {t.id === 'notes' && lessonNotes.length > 0 && ` (${lessonNotes.length})`}
              {t.id === 'practice' && ` (${completedExercises.length}/${lesson.practiceExercises.length})`}
              {t.id === 'quiz' && progress?.bestQuizScore ? ` (${progress.bestQuizScore}%)` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: LEARN */}
      {activeTab === 'learn' && (
        <div className="space-y-4">
          <BilingualLearningBar
            cacheId={`lesson-${lesson.id}`}
            domainHint={`AI Engineering Lesson: ${lesson.title}`}
            sourcePayload={sourceLessonPayload}
            isTranslated={Boolean(translatedLesson)}
            translatedMode={translatedLesson?.mode || null}
            fromCache={Boolean(translatedLesson?.fromCache)}
            onTranslated={(res, modeUsed, hit) =>
              setTranslatedLesson({ data: res, mode: modeUsed, fromCache: hit })
            }
            onShowOriginal={() => setTranslatedLesson(null)}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              {/* Learning Objectives & Subtopics */}
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-display font-semibold text-white">
                  {t('learning.lessonObjectives')}
                </h2>
                <ul className="space-y-2">
                  {(displayedLessonData.objectives || lesson.objectives).map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                  Subtopics: {lesson.subtopics.join(' · ')}
                </div>
              </div>

              {/* Simple Explanation + Real-Life Analogy */}
              <div className="glass-panel rounded-2xl p-6 space-y-5">
                <div className="space-y-2">
                  <h2 className="text-base font-display font-semibold text-white">
                    {t('learning.simpleExplanation')}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {displayedLessonData.simpleExplanation || lesson.simpleExplanation}
                  </p>
                </div>

                <div className="rounded-xl bg-violet-500/10 border border-violet-500/25 p-4 space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5" />
                    {t('learning.realLifeAnalogy')}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                    {displayedLessonData.realLifeAnalogy || lesson.realLifeAnalogy}
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <h2 className="text-base font-display font-semibold text-white">
                    {t('learning.technicalExplanation')}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {displayedLessonData.technicalExplanation || lesson.technicalExplanation}
                  </p>
                </div>
              </div>

            {/* Architectural Diagram or Flow */}
            {lesson.diagram && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-display font-semibold text-white">
                  Visual Architecture
                </h2>
                {lesson.diagram.type === 'image' && lesson.diagram.src && !diagramError ? (
                  <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                    <img
                      src={lesson.diagram.src}
                      alt={lesson.diagram.caption}
                      referrerPolicy="no-referrer"
                      onError={() => setDiagramError(true)}
                      className="w-full max-h-[380px] object-cover"
                    />
                  </div>
                ) : lesson.diagram.steps && lesson.diagram.steps.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {lesson.diagram.steps.map((st, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 space-y-1"
                      >
                        <div className="text-[11px] font-mono text-sky-400">Step {idx + 1}</div>
                        <div className="text-sm font-semibold text-white">{st.label}</div>
                        <p className="text-xs text-slate-400 leading-relaxed">{st.detail}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
                <p className="text-xs text-slate-400">{lesson.diagram.caption}</p>
              </div>
            )}

            {/* Code Example + Line-by-Line Breakdown */}
            {lesson.codeExample && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    Code Walkthrough ({lesson.codeExample.language})
                  </h2>
                  <button
                    type="button"
                    onClick={() => openCodingChallenge(lesson.challenge.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    Open Coding Lab Challenge
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <MarkdownRenderer
                  content={`\`\`\`${lesson.codeExample.language}\n${lesson.codeExample.code}\n\`\`\``}
                  onSaveSnippet={(code) =>
                    saveNoteRecord({
                      title: `${lesson.title} — Code Snippet`,
                      content: `\`\`\`${lesson.codeExample?.language || 'python'}\n${code}\n\`\`\``,
                      lessonId: lesson.id,
                      sourceType: 'code_snippet',
                    })
                  }
                  onAskAiAboutCode={(code) =>
                    openTutorWithPrompt(
                      `Walk me through this code from "${lesson.title}" line by line:\n\n\`\`\`python\n${code}\n\`\`\``,
                      'with_code',
                      lesson.id
                    )
                  }
                />

                <div className="space-y-2 pt-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Line-by-Line Breakdown
                  </div>
                  {lesson.codeExample.lineByLine.map((lb, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-baseline gap-2 p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 text-xs"
                    >
                      <span className="font-mono text-cyan-300 shrink-0 min-w-[90px]">
                        {lb.lines}
                      </span>
                      <span className="text-slate-300 leading-relaxed">{lb.explanation}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Examples */}
            {lesson.examples.length > 0 && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-display font-semibold text-white">
                  Worked Examples
                </h2>
                <div className="space-y-4">
                  {lesson.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-4 space-y-2"
                    >
                      <div className="text-sm font-semibold text-white">{ex.title}</div>
                      <p className="text-xs text-slate-300 leading-relaxed">{ex.explanation}</p>
                      {ex.code && (
                        <MarkdownRenderer content={`\`\`\`python\n${ex.code}\n\`\`\``} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Common Mistakes */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                {t('learning.commonMistakes')}
              </h2>
              <div className="space-y-3">
                {(displayedLessonData.commonMistakes || lesson.commonMistakes).map((cm, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-900/70 border border-slate-800/90 p-4 space-y-1.5 text-xs"
                  >
                    <div className="font-semibold text-rose-300">Mistake: {cm.mistake}</div>
                    <div className="text-slate-400">Why it fails: {cm.why}</div>
                    <div className="text-emerald-300">Fix: {cm.fix}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Vocabulary, Why AI, Summary, Key Points, Project Application */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">
                {t('learning.whyItMatters')}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                {displayedLessonData.whyItMattersInAI || lesson.whyItMattersInAI}
              </p>
              <div className="pt-2 border-t border-slate-800/80">
                <div className="text-xs font-semibold text-sky-300 mb-1">Project Connection</div>
                <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line">
                  {displayedLessonData.projectApplication || lesson.projectApplication}
                </p>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">
                {t('learning.summary')}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                {displayedLessonData.summary || lesson.summary}
              </p>
              <ul className="space-y-1.5 pt-1">
                {(displayedLessonData.importantPoints || lesson.importantPoints).map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">
                {t('learning.vocabulary')}
              </h3>
              <div className="space-y-2.5">
                {(displayedLessonData.vocabulary || lesson.vocabulary).map((v, idx) => (
                  <div key={idx} className="pb-2 border-b border-slate-800/70 last:border-0 last:pb-0">
                    <div className="text-xs font-semibold text-cyan-300">{v.term}</div>
                    <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {v.definition}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {lesson.relatedLessonIds.length > 0 && (
              <div className="glass-panel rounded-2xl p-5 space-y-2.5">
                <h3 className="text-sm font-display font-semibold text-white">Related Lessons</h3>
                {lesson.relatedLessonIds.map((rid) => {
                  const rel = LESSON_MAP[rid];
                  if (!rel) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => openLesson(rid, 'learn')}
                      className="w-full flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-left text-slate-200 cursor-pointer"
                    >
                      <span className="truncate">{rel.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          </div>
        </div>
      )}

      {/* TAB 2: NOTES */}
      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveLessonNote}
            className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-sky-400" />
              Write Personal Lesson Note
            </h2>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">Note Title</label>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="w-full rounded-xl glass-input px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">Markdown Content</label>
              <textarea
                rows={8}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Summarize key formulas, gotchas, or code snippets in your own words..."
                className="w-full rounded-xl glass-input px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
              />
            </div>
            <button
              type="submit"
              disabled={savingNote || !noteContent.trim()}
              className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl disabled:opacity-50 font-semibold text-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {savingNote ? 'Saving...' : 'Save Note to Lesson'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-display font-semibold text-white">
              Saved Notes for This Lesson ({lessonNotes.length})
            </h2>
            {lessonNotes.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
                No personal notes saved for "{lesson.title}" yet. Capture your intuition or save AI
                Tutor explanations right here.
              </div>
            ) : (
              lessonNotes.map((n) => (
                <div key={n.id} className="glass-panel rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-white">{n.title}</div>
                    <span className="text-[11px] font-mono text-slate-400">{n.sourceType}</span>
                  </div>
                  <MarkdownRenderer content={n.content} />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: VIDEOS */}
      {activeTab === 'videos' && (
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                Curated Video Lectures
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Handpicked lectures from trusted engineering channels. Track watched sessions below.
              </p>
            </div>
            <span className="text-xs font-mono text-sky-400 tabular-nums">
              {watchedVideos.length}/{lesson.youtubeResources.length} watched
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lesson.youtubeResources.map((vid) => {
              const watched = watchedVideos.includes(vid.id);
              return (
                <div
                  key={vid.id}
                  className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5 text-rose-400 font-medium">
                        <Youtube className="w-4 h-4" />
                        {vid.channel}
                      </span>
                      <span className="font-mono">
                        {vid.difficulty} · {vid.duration}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white">{vid.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{vid.description}</p>
                    <p className="text-[11px] text-slate-400">
                      Relevance: {vid.topicRelevance}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-200 text-xs font-medium transition-colors"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Watch on YouTube
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <button
                      type="button"
                      onClick={() => toggleVideoWatched(lesson.id, vid.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        watched
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      {watched ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      {watched ? 'Watched' : 'Mark Watched'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PRACTICE */}
      {activeTab === 'practice' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                Guided Practice Exercises
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Attempt each problem independently before revealing hints or reference solutions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCodingChallenge(lesson.challenge.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 text-xs font-semibold cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              Open Coding Challenge: {lesson.challenge.title}
            </button>
          </div>

          <div className="space-y-4">
            {lesson.practiceExercises.map((ex, idx) => {
              const done = completedExercises.includes(ex.id);
              const showHint = revealedHints[ex.id];
              const showSol = revealedSolutions[ex.id];

              return (
                <div key={ex.id} className="glass-panel rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-mono text-sky-400">Exercise {idx + 1}</div>
                      <p className="text-sm text-white leading-relaxed">{ex.prompt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleExerciseComplete(lesson.id, ex.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                        done
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5" />
                      )}
                      {done ? 'Completed' : 'Mark Done'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedHints((p) => ({ ...p, [ex.id]: !p[ex.id] }))
                      }
                      className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-300 cursor-pointer"
                    >
                      {showHint ? 'Hide Hint' : 'Reveal Hint'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSolutions((p) => ({ ...p, [ex.id]: !p[ex.id] }))
                      }
                      className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sky-300 cursor-pointer"
                    >
                      {showSol ? 'Hide Solution' : 'Reveal Reference Solution'}
                    </button>
                  </div>

                  {showHint && (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-200">
                      Hint: {ex.hint}
                    </div>
                  )}

                  {showSol && (
                    <div className="pt-1">
                      <MarkdownRenderer content={`\`\`\`python\n${ex.solution}\n\`\`\``} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: QUIZ */}
      {activeTab === 'quiz' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                Lesson Comprehension Quiz ({lesson.quiz.length} Questions)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Every incorrect topic is automatically scheduled into your Revision Center.
              </p>
            </div>
            {progress?.bestQuizScore ? (
              <span className="text-xs font-mono text-emerald-300 tabular-nums">
                Best Score: {progress.bestQuizScore}%
              </span>
            ) : null}
          </div>

          <div className="space-y-4">
            {lesson.quiz.map((q, qIdx) => {
              const selected = quizAnswers[q.id];
              const isCorrect = selected === q.correctIndex;

              return (
                <div key={q.id} className="glass-panel rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-mono text-sky-400">
                      Question {qIdx + 1} · {q.topic}
                    </span>
                    <span>Difficulty {q.difficulty}/5</span>
                  </div>
                  <p className="text-sm font-medium text-white leading-relaxed">{q.question}</p>

                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = selected === oIdx;
                      const correctOption = oIdx === q.correctIndex;
                      let optionStyle =
                        'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-800/80';

                      if (quizSubmitted) {
                        if (correctOption) {
                          optionStyle = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200';
                        } else if (chosen && !correctOption) {
                          optionStyle = 'bg-rose-500/15 border-rose-500/40 text-rose-200';
                        }
                      } else if (chosen) {
                        optionStyle = 'bg-sky-500/15 border-sky-500/45 text-white';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${optionStyle}`}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && correctOption && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1.5 text-xs">
                      <div
                        className={`font-semibold ${
                          isCorrect ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {isCorrect ? 'Correct' : 'Needs Review'} — Why the right answer works:
                      </div>
                      <p className="text-slate-300 leading-relaxed">{q.explanation}</p>
                      {!isCorrect &&
                        selected !== undefined &&
                        q.wrongOptionExplanations[selected] && (
                          <p className="text-rose-300/90 pt-1">
                            Why your choice was incorrect: {q.wrongOptionExplanations[selected]}
                          </p>
                        )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={Object.keys(quizAnswers).length < lesson.quiz.length}
                onClick={handleSubmitLessonQuiz}
                className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm cursor-pointer"
              >
                Submit Quiz Answers
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm cursor-pointer"
              >
                Retake Lesson Quiz
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: AI DOUBTS */}
      {activeTab === 'ai-doubts' && (
        <div className="glass-panel rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
                <Bot className="w-4 h-4 text-violet-400" />
                Lesson-Aware AI Tutor
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Already reads "{lesson.title}", your personal lesson notes, and your learner profile.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openTutorWithPrompt(
                  `I'm studying "${lesson.title}". Let's dive deeper into how this applies in real AI systems.`,
                  'deep_dive',
                  lesson.id
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-200 text-xs font-medium cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Open Full Tutor Workspace
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              `Explain ${lesson.title} to me with a simple everyday analogy`,
              `Give me a step-by-step mental model for ${lesson.title}`,
              `Quiz me with 1 tricky edge-case question on ${lesson.title}`,
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleAskInlineDoubt(q)}
                className="text-xs px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {doubtError && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 p-3.5 text-xs text-rose-200">
              {doubtError}
            </div>
          )}

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {doubtHistory.length === 0 ? (
              <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-6 text-center text-xs text-slate-400">
                Ask any doubt about "{lesson.title}" below.
              </div>
            ) : (
              doubtHistory.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl p-4 space-y-2 ${
                    m.role === 'user'
                      ? 'bg-sky-500/10 border border-sky-500/20 ml-8'
                      : 'bg-slate-900/80 border border-slate-800 mr-4'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>{m.role === 'user' ? 'You' : 'AI Tutor'}</span>
                    {m.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() =>
                          saveNoteRecord({
                            title: `${lesson.title} — AI Explanation`,
                            content: m.content,
                            lessonId: lesson.id,
                            sourceType: 'ai_explanation',
                          })
                        }
                        className="text-sky-400 hover:text-sky-300 cursor-pointer"
                      >
                        Save to Notes
                      </button>
                    )}
                  </div>
                  <MarkdownRenderer content={m.content} />
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskInlineDoubt(doubtInput);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={doubtInput}
              onChange={(e) => setDoubtInput(e.target.value)}
              placeholder={`Ask anything about ${lesson.title}...`}
              className="flex-1 rounded-xl glass-input px-4 py-2.5 text-sm text-white placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={doubtLoading || !doubtInput.trim()}
              className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl disabled:opacity-50 font-semibold text-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {doubtLoading ? 'Thinking...' : 'Ask'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 7: RESOURCES */}
      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lesson.documentationResources.map((doc) => (
            <div
              key={doc.id}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                  {doc.type} · {doc.source}
                </div>
                <h3 className="text-base font-semibold text-white">{doc.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{doc.description}</p>
              </div>

              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300"
              >
                <FileText className="w-3.5 h-3.5" />
                Open Reference Resource
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Teach-Back Understanding Verification Modal */}
      {verifyOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setVerifyOpen(false)}
        >
          <div
            className="w-full max-w-xl glass-panel-elevated rounded-3xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-sky-400">
                  Understanding Verification Check
                </div>
                <h3 className="text-base font-display font-semibold text-white mt-0.5">
                  Explain &quot;{lesson.title}&quot; in your own words
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVerifyOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Before marking this lesson complete, summarize the core idea, how it works, or a
              concrete example in your own words. The adaptive engine will assess your mastery.
            </p>

            <form onSubmit={handleVerifyUnderstandingAndComplete} className="space-y-3">
              <textarea
                rows={5}
                value={teachBackText}
                onChange={(e) => setTeachBackText(e.target.value)}
                placeholder="Write a 2–5 sentence explanation in your own words..."
                className="w-full rounded-xl glass-input p-3.5 text-sm text-white placeholder-slate-500"
              />

              {verifyError && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 p-3 text-xs text-rose-200">
                  {verifyError}
                </div>
              )}

              {verifyResult && (
                <div
                  className={`rounded-xl border p-4 space-y-2 text-xs ${
                    verifyResult.passed
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-100'
                      : 'bg-amber-500/10 border-amber-500/35 text-amber-100'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono">
                    <span>
                      {verifyResult.passed ? 'Verification Passed' : 'Needs Clearer Explanation'} ·
                      Level: {verifyResult.levelAssessed}
                    </span>
                    <span className="tabular-nums">{verifyResult.understandingScore}/100</span>
                  </div>
                  <p className="leading-relaxed text-slate-200">{verifyResult.feedback}</p>
                  {verifyResult.missingConcepts.length > 0 && (
                    <div className="text-amber-300">
                      Missing concepts: {verifyResult.missingConcepts.join(', ')}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    await toggleLessonComplete(lesson.id, true);
                    setVerifyOpen(false);
                  }}
                  disabled={(progress?.bestQuizScore || 0) < 70}
                  title="Requires >= 70% on Lesson Quiz to bypass teach-back"
                  className="text-xs text-slate-400 hover:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  {(progress?.bestQuizScore || 0) >= 70
                    ? `Use ${progress?.bestQuizScore}% Quiz Score to Complete`
                    : 'Quiz >= 70% also unlocks completion'}
                </button>

                <button
                  type="submit"
                  disabled={verifying || teachBackText.trim().length < 15}
                  className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl disabled:opacity-50 font-semibold text-xs cursor-pointer"
                >
                  {verifying ? 'Evaluating...' : 'Evaluate & Complete Lesson'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
