import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Code2,
  Eye,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ALL_LESSONS, LESSON_MAP, PHASE_MAP } from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { runRevisionPrompt } from '../services/geminiClient';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

export const RevisionCenterView: React.FC = () => {
  const {
    derivedStats,
    learnerMemory,
    markRevisionOutcome,
    addLessonToRevision,
    openLesson,
    openTutorWithPrompt,
    notify,
  } = useAcademy();
  const { t } = useLanguage();

  const [queueFilter, setQueueFilter] = useState<'all' | 'due' | 'forgotten'>('all');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    derivedStats.dueRevisions[0]?.lessonId ||
      derivedStats.upcomingRevisions[0]?.lessonId ||
      ALL_LESSONS[0].id
  );
  const [revealCard, setRevealCard] = useState(false);
  const [manualAddLessonId, setManualAddLessonId] = useState(ALL_LESSONS[0].id);

  // AI Active-Recall Grader State
  const [recallMode, setRecallMode] = useState<'concept' | 'coding'>('concept');
  const [aiQuestion, setAiQuestion] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    feedback: string;
    modelAnswer: string;
    understandingScore: number;
  } | null>(null);

  const activeLesson = useMemo(
    () => LESSON_MAP[activeLessonId] || ALL_LESSONS[0],
    [activeLessonId]
  );

  const displayedQueue = useMemo(() => {
    if (queueFilter === 'due') return derivedStats.dueRevisions;
    if (queueFilter === 'forgotten') return derivedStats.forgottenConcepts;
    return derivedStats.upcomingRevisions;
  }, [queueFilter, derivedStats]);

  const handleSelectRevision = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setRevealCard(false);
    setAiQuestion(null);
    setUserAnswer('');
    setAiResult(null);
  };

  const handleGenerateRecallPrompt = async () => {
    setAiLoading(true);
    setAiResult(null);
    try {
      const resp = await runRevisionPrompt({
        topicTitle: activeLesson.title,
        recallMode,
      });
      setAiQuestion(resp.question);
    } catch (err) {
      notify((err as Error).message || 'Could not generate recall question.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGradeAnswer = async () => {
    if (!userAnswer.trim() || !aiQuestion) return;
    setAiLoading(true);
    try {
      const resp = await runRevisionPrompt({
        topicTitle: activeLesson.title,
        promptQuestion: aiQuestion,
        userAnswer: userAnswer.trim(),
        recallMode,
      });
      setAiResult({
        feedback: resp.feedback,
        modelAnswer: resp.modelAnswer,
        understandingScore: resp.understandingScore,
      });
    } catch (err) {
      notify((err as Error).message || 'Could not evaluate your answer.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const mistakes = learnerMemory?.recentMistakes || [];
  const codingGaps = learnerMemory?.codingWeaknesses || [];

  return (
    <div className="space-y-6">
      {/* Header & Retention Metrics */}
      <div className="glass-panel-elevated rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-display font-bold text-white flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-cyan-400" />
              {t('revision.title')}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {t('revision.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={manualAddLessonId}
              onChange={(e) => setManualAddLessonId(e.target.value)}
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white max-w-[220px]"
            >
              {ALL_LESSONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => addLessonToRevision(manualAddLessonId, 'Added manually for review')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t('revision.queueTopicBtn')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80">
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">{t('revision.dueNow')}</div>
            <div className="text-lg font-display font-bold text-amber-300 tabular-nums mt-0.5">
              {derivedStats.dueRevisions.length}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">{t('revision.avgRetention')}</div>
            <div className="text-lg font-display font-bold text-cyan-300 tabular-nums mt-0.5">
              {derivedStats.averageRetentionPercent !== null
                ? `${derivedStats.averageRetentionPercent}%`
                : '—'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">{t('revision.forgottenRisk')}</div>
            <div className="text-lg font-display font-bold text-rose-300 tabular-nums mt-0.5">
              {derivedStats.forgottenConcepts.length}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">{t('revision.totalQueued')}</div>
            <div className="text-lg font-display font-bold text-white tabular-nums mt-0.5">
              {derivedStats.upcomingRevisions.length}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Queue & Mistakes Review */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-display font-semibold text-white">{t('revision.revisionQueue')}</h2>
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', label: t('revision.filterAll', { count: derivedStats.upcomingRevisions.length }) },
                    { id: 'due', label: t('revision.filterDue', { count: derivedStats.dueRevisions.length }) },
                    { id: 'forgotten', label: t('revision.filterWeak', { count: derivedStats.forgottenConcepts.length }) },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setQueueFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      queueFilter === tab.id
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/35'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {displayedQueue.length === 0 ? (
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 text-xs text-slate-400 leading-relaxed">
                {derivedStats.upcomingRevisions.length === 0
                  ? 'Your spaced-repetition queue is empty. Complete and verify a lesson, score below 70% on a quiz, or queue any topic above.'
                  : 'No topics match this filter right now.'}
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {displayedQueue.map((item) => {
                  const selected = item.lessonId === activeLesson.id;
                  const retentionColor =
                    item.retentionPercent < 55
                      ? 'bg-rose-400'
                      : item.retentionPercent < 75
                      ? 'bg-amber-400'
                      : 'bg-emerald-400';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectRevision(item.lessonId)}
                      className={`w-full p-3.5 rounded-xl border text-left transition-colors cursor-pointer space-y-2 ${
                        selected
                          ? 'bg-sky-500/15 border-sky-500/40'
                          : 'bg-slate-900/70 border-slate-800 hover:bg-slate-800/75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">
                          {item.title}
                        </span>
                        <span
                          className={`text-[11px] font-mono shrink-0 ${
                            item.isOverdue ? 'text-amber-300' : 'text-slate-400'
                          }`}
                        >
                          {item.isOverdue ? 'Due now' : `In ${item.daysUntilDue}d`} ·{' '}
                          {item.intervalDays === 0 ? '0d' : `${item.intervalDays}d`}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span className="truncate">{item.sourceReason || 'Scheduled review'}</span>
                          <span className="font-mono text-slate-200 tabular-nums shrink-0 ml-2">
                            {item.retentionPercent}% retention
                          </span>
                        </div>
                        <div className="h-1 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${retentionColor}`}
                            style={{ width: `${item.retentionPercent}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Previous Mistakes & Coding Weaknesses Review */}
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-display font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                {t('revision.mistakesGaps')}
              </h2>
            </div>

            {mistakes.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                  Recent Quiz & Concept Mistakes
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {mistakes.slice(0, 5).map((m, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/70 border border-slate-800 px-3 py-2"
                    >
                      <span className="truncate">{m}</span>
                      <button
                        type="button"
                        onClick={() =>
                          openTutorWithPrompt(
                            `Drill me on this past mistake until I master it: ${m}`,
                            'revise'
                          )
                        }
                        className="text-[11px] text-sky-400 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Drill
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {codingGaps.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-rose-300">
                  Detected Coding Weaknesses
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {codingGaps.slice(0, 5).map((gap, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg bg-rose-500/5 border border-rose-500/20 px-3 py-2"
                    >
                      {gap}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {learnerMemory?.weakTopics && learnerMemory.weakTopics.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Tracked Weak Topics
                </div>
                <div className="text-xs text-amber-200 leading-relaxed">
                  {learnerMemory.weakTopics.join(' · ')}
                </div>
              </div>
            )}

            {mistakes.length === 0 &&
              codingGaps.length === 0 &&
              (!learnerMemory?.weakTopics || learnerMemory.weakTopics.length === 0) && (
                <p className="text-xs text-slate-500">
                  No logged mistakes or coding gaps yet. Quiz errors and debug findings will surface
                  here automatically.
                </p>
              )}
          </div>
        </aside>

        {/* Right Active Recall Flashcard & AI Grader */}
        <section className="lg:col-span-7 space-y-5">
          <div className="glass-panel-elevated rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                  Active Recall Card · {PHASE_MAP[activeLesson.phaseId]?.title}
                </div>
                <h2 className="text-xl font-display font-bold text-white mt-0.5">
                  {activeLesson.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openLesson(activeLesson.id, 'learn')}
                className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Full Lesson
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
              <div className="text-xs text-slate-400">
                Before revealing the summary, try explaining out loud:
              </div>
              <p className="text-sm font-medium text-white">
                How does {activeLesson.title} work, and why does it matter in AI engineering?
              </p>

              <button
                type="button"
                onClick={() => setRevealCard((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {revealCard ? t('revision.hideSummary') : t('revision.revealSummary')}
              </button>

              {revealCard && (
                <div className="pt-3 border-t border-slate-800 space-y-2.5 text-xs">
                  <p className="text-slate-200 leading-relaxed">{activeLesson.summary}</p>
                  <ul className="list-disc pl-5 text-slate-300 space-y-1">
                    {activeLesson.importantPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                  <p className="text-cyan-300 pt-1">
                    AI Relevance: {activeLesson.whyItMattersInAI}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => markRevisionOutcome(activeLesson.id, 'understood')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t('revision.markUnderstood')}
              </button>

              <button
                type="button"
                onClick={() => markRevisionOutcome(activeLesson.id, 'needs_practice')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t('revision.needPractice')}
              </button>
            </div>
          </div>

          {/* AI Recall Drill (Concept + Coding Modes) */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-display font-semibold text-white flex items-center gap-2">
                  <Brain className="w-4 h-4 text-violet-400" />
                  {t('revision.aiEvaluatorTitle')}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Test conceptual understanding or write code from memory without looking at notes.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-xl bg-slate-950 border border-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setRecallMode('concept');
                      setAiQuestion(null);
                      setAiResult(null);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      recallMode === 'concept'
                        ? 'bg-violet-500/25 text-violet-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t('revision.conceptRecall')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRecallMode('coding');
                      setAiQuestion(null);
                      setAiResult(null);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      recallMode === 'coding'
                        ? 'bg-sky-500/25 text-sky-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Code2 className="w-3 h-3" />
                    {t('revision.codingRecall')}
                  </button>
                </div>

                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={handleGenerateRecallPrompt}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/35 text-violet-200 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {aiLoading && !aiQuestion ? t('common.loading') : t('revision.newPromptBtn')}
                </button>
              </div>
            </div>

            {aiQuestion && (
              <div className="space-y-3">
                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 text-sm text-white">
                  {aiQuestion}
                </div>
                <textarea
                  rows={recallMode === 'coding' ? 7 : 4}
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder={
                    recallMode === 'coding'
                      ? 'Write the Python code from memory...'
                      : 'Write your explanation from memory...'
                  }
                  className={`w-full rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 ${
                    recallMode === 'coding' ? 'font-mono text-xs' : ''
                  }`}
                />
                <button
                  type="button"
                  disabled={aiLoading || !userAnswer.trim()}
                  onClick={handleGradeAnswer}
                  className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {aiLoading ? t('common.processing') : t('revision.checkRecallBtn')}
                </button>
              </div>
            )}

            {aiResult && (
              <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-2.5 text-xs">
                <div className="font-mono text-sky-400 tabular-nums">
                  Understanding Score: {aiResult.understandingScore}%
                </div>
                <MarkdownRenderer content={aiResult.feedback} />
                <div className="pt-2 border-t border-slate-800 text-slate-300 space-y-1">
                  <strong className="text-emerald-300 block">Reference Answer:</strong>
                  <MarkdownRenderer content={aiResult.modelAnswer} />
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
