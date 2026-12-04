import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  History,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ALL_LESSONS,
  ALL_QUIZ_QUESTIONS,
  CURRICULUM_PHASES,
  LESSON_MAP,
  PHASE_MAP,
} from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { BilingualLearningBar } from '../components/BilingualLearningBar';
import { QuizQuestion } from '../types/academy';

type QuizModeName =
  | 'Quick quiz'
  | 'Topic quiz'
  | 'Module exam'
  | 'Phase exam'
  | 'Mixed revision'
  | 'Timed test'
  | 'No-hint exam';

const QUIZ_MODES: { id: QuizModeName; description: string; count: number }[] = [
  { id: 'Quick quiz', description: '5 rapid-fire mixed questions across studied topics', count: 5 },
  { id: 'Topic quiz', description: 'Focused check on a single lesson topic', count: 4 },
  { id: 'Module exam', description: 'Comprehensive check across one curriculum module', count: 6 },
  { id: 'Phase exam', description: 'End-of-phase assessment across all modules', count: 10 },
  { id: 'Mixed revision', description: 'Prioritizes your weak topics and revision queue', count: 8 },
  { id: 'Timed test', description: '8 questions under a 4-minute countdown timer', count: 8 },
  { id: 'No-hint exam', description: 'High-rigor assessment with hints disabled', count: 8 },
];

export const TrainingCenterView: React.FC = () => {
  const {
    derivedStats,
    quizAttempts,
    submitQuizAttempt,
    openLesson,
    saveNoteRecord,
    learnerMemory,
    notify,
  } = useAcademy();
  const { t } = useLanguage();

  const [selectedMode, setSelectedMode] = useState<QuizModeName>('Quick quiz');
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(
    learnerMemory?.currentPhaseId || 'phase-1'
  );
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    learnerMemory?.currentLessonId || ALL_LESSONS[0].id
  );
  const [difficultyFilter, setDifficultyFilter] = useState<number>(
    derivedStats.adaptiveDifficultyLevel
  );

  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [translatedQuestions, setTranslatedQuestions] = useState<
    Record<string, { question: string; options: string[]; explanation: string; fromCache: boolean; mode: 'translate' | 'bilingual' }>
  >({});
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [showAttemptResultBanner, setShowAttemptResultBanner] = useState<{
    score: number;
    correct: number;
    total: number;
  } | null>(null);

  const selectedPhase = PHASE_MAP[selectedPhaseId] || CURRICULUM_PHASES[0];

  useEffect(() => {
    if (!selectedPhase.modules.some((m) => m.id === selectedModuleId)) {
      setSelectedModuleId(selectedPhase.modules[0]?.id || '');
    }
  }, [selectedPhase, selectedModuleId]);

  const handleLaunchQuiz = () => {
    const modeCfg = QUIZ_MODES.find((m) => m.id === selectedMode) || QUIZ_MODES[0];
    let pool: QuizQuestion[] = [];

    if (selectedMode === 'Topic quiz') {
      pool = ALL_QUIZ_QUESTIONS.filter((q) => q.lessonId === selectedLessonId);
    } else if (selectedMode === 'Module exam') {
      const mod = selectedPhase.modules.find((m) => m.id === selectedModuleId);
      const lessonIds = new Set(mod?.lessonIds || []);
      pool = ALL_QUIZ_QUESTIONS.filter((q) => lessonIds.has(q.lessonId));
    } else if (selectedMode === 'Phase exam') {
      pool = ALL_QUIZ_QUESTIONS.filter((q) => q.phaseId === selectedPhaseId);
    } else if (selectedMode === 'Mixed revision') {
      const weakSet = new Set((learnerMemory?.weakTopics || []).map((w) => w.toLowerCase()));
      const revLessonSet = new Set(derivedStats.upcomingRevisions.map((r) => r.lessonId));
      const prioritized = ALL_QUIZ_QUESTIONS.filter(
        (q) =>
          revLessonSet.has(q.lessonId) ||
          weakSet.has(q.topic.toLowerCase())
      );
      pool = prioritized.length >= 4 ? prioritized : ALL_QUIZ_QUESTIONS;
    } else {
      pool = ALL_QUIZ_QUESTIONS;
    }

    // Prefer difficulty near selected adaptive level, fallback to full pool
    const nearDifficulty = pool.filter(
      (q) => Math.abs(q.difficulty - difficultyFilter) <= 1
    );
    const source = nearDifficulty.length >= modeCfg.count ? nearDifficulty : pool;
    const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, modeCfg.count);

    setActiveQuestions(shuffled);
    setAnswers({});
    setSubmitted(false);
    setShowAttemptResultBanner(null);
    setStartTime(Date.now());
    setSecondsLeft(selectedMode === 'Timed test' ? 240 : null);
  };

  // Countdown timer for Timed Test
  useEffect(() => {
    if (secondsLeft === null || submitted || activeQuestions.length === 0) return;
    if (secondsLeft <= 0) {
      handleSubmitQuiz();
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(id);
  });

  const handleSubmitQuiz = async () => {
    if (activeQuestions.length === 0 || submitted) return;
    let correct = 0;
    const incorrectTopics: string[] = [];
    activeQuestions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
      } else {
        incorrectTopics.push(q.topic);
      }
    });

    const total = activeQuestions.length;
    const score = Math.round((correct / total) * 100);
    const durationSeconds = Math.max(5, Math.round((Date.now() - startTime) / 1000));

    setSubmitted(true);
    setShowAttemptResultBanner({ score, correct, total });

    await submitQuizAttempt({
      quizMode: selectedMode,
      phaseId: selectedMode === 'Phase exam' ? selectedPhaseId : undefined,
      lessonId: selectedMode === 'Topic quiz' ? selectedLessonId : undefined,
      difficultyLevel: difficultyFilter,
      score,
      totalQuestions: total,
      correctCount: correct,
      incorrectTopics,
      durationSeconds,
    });

    // Adapt next difficulty level recommendation
    if (score >= 85 && difficultyFilter < 5) {
      setDifficultyFilter((d) => Math.min(5, d + 1));
      notify(`Scored ${score}% — Adaptive difficulty increased to Level ${difficultyFilter + 1}/5.`, 'success');
    } else if (score < 50 && difficultyFilter > 1) {
      setDifficultyFilter((d) => Math.max(1, d - 1));
      notify(`Scored ${score}% — Difficulty adjusted to Level ${difficultyFilter - 1}/5 to reinforce fundamentals.`, 'info');
    } else {
      notify(`Completed ${selectedMode}: ${score}% (${correct}/${total}).`, 'success');
    }
  };

  const modeMeta = useMemo(
    () => QUIZ_MODES.find((m) => m.id === selectedMode) || QUIZ_MODES[0],
    [selectedMode]
  );

  return (
    <div className="space-y-6">
      {/* Header & Configuration */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-sky-400" />
              {t('nav.training')}
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {ALL_QUIZ_QUESTIONS.length} preloaded engineering questions across 7 test modes with
              per-option rationale and automatic revision routing.
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-mono uppercase tracking-wider text-violet-300 tabular-nums">
              Adaptive Level {difficultyFilter}/5
            </div>
            <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
              {quizAttempts.length} completed session{quizAttempts.length === 1 ? '' : 's'}
            </div>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {QUIZ_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMode(m.id)}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium text-left transition-all cursor-pointer ${
                selectedMode === m.id
                  ? 'glass-card-interactive text-white'
                  : 'glass-subpanel text-slate-400 hover:text-white'
              }`}
              style={
                selectedMode === m.id
                  ? {
                      backgroundColor: 'color-mix(in srgb, var(--theme-accent) 16%, transparent)',
                      borderColor: 'color-mix(in srgb, var(--theme-accent) 45%, transparent)',
                    }
                  : undefined
              }
            >
              <div className="truncate">{m.id}</div>
              <div className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">{m.count} Qs</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-1">
          {(selectedMode === 'Phase exam' || selectedMode === 'Module exam') && (
            <div className="md:col-span-4 space-y-1">
              <label className="text-xs text-slate-400">Phase</label>
              <select
                value={selectedPhaseId}
                onChange={(e) => setSelectedPhaseId(e.target.value)}
                className="w-full rounded-xl glass-input px-3 py-2.5 text-sm"
              >
                {CURRICULUM_PHASES.map((p) => (
                  <option key={p.id} value={p.id}>
                    Phase {p.number}: {p.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedMode === 'Module exam' && (
            <div className="md:col-span-4 space-y-1">
              <label className="text-xs text-slate-400">Module</label>
              <select
                value={selectedModuleId}
                onChange={(e) => setSelectedModuleId(e.target.value)}
                className="w-full rounded-xl glass-input px-3 py-2.5 text-sm"
              >
                {selectedPhase.modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    Module {m.order}: {m.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedMode === 'Topic quiz' && (
            <div className="md:col-span-5 space-y-1">
              <label className="text-xs text-slate-400">Lesson Topic</label>
              <select
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="w-full rounded-xl glass-input px-3 py-2.5 text-sm"
              >
                {ALL_LESSONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="md:col-span-3 space-y-1">
            <label className="text-xs text-slate-400">Target Difficulty (1–5)</label>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(Number(e.target.value))}
              className="w-full rounded-xl glass-input px-3 py-2.5 text-sm"
            >
              <option value={1}>1 — Foundational</option>
              <option value={2}>2 — Beginner-Plus</option>
              <option value={3}>3 — Intermediate</option>
              <option value={4}>4 — Applied Engineering</option>
              <option value={5}>5 — Production Mastery</option>
            </select>
          </div>

          <div className="md:col-span-4 flex items-center gap-3">
            <button
              type="button"
              onClick={handleLaunchQuiz}
              className="theme-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Start {selectedMode}
            </button>
            <span className="text-xs text-slate-400">{modeMeta.description}</span>
          </div>
        </div>
      </div>

      {/* Active Quiz Session */}
      {activeQuestions.length > 0 && (
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-white">
              {selectedMode} · {Object.keys(answers).length}/{activeQuestions.length} answered
            </div>
            {secondsLeft !== null && !submitted && (
              <div
                className={`inline-flex items-center gap-1.5 text-sm font-mono tabular-nums ${
                  secondsLeft < 45 ? 'text-rose-400' : 'text-cyan-300'
                }`}
              >
                <Clock className="w-4 h-4" />
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
              </div>
            )}
          </div>

          {showAttemptResultBanner && (
            <div className="glass-panel-elevated rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border border-sky-500/35">
              <div>
                <div className="text-lg font-display font-bold text-white tabular-nums">
                  Score: {showAttemptResultBanner.score}% ({showAttemptResultBanner.correct}/
                  {showAttemptResultBanner.total} correct)
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  {showAttemptResultBanner.score >= 80
                    ? 'Strong mastery. Adaptive difficulty stepped up for your next session.'
                    : showAttemptResultBanner.score >= 50
                    ? 'Solid progress. Review any missed rationales below.'
                    : 'Foundational concepts need reinforcement. Review the linked lessons or practice with the AI Tutor.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLaunchQuiz}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Run Another Set
              </button>
            </div>
          )}

          {activeQuestions.map((q, idx) => {
            const selected = answers[q.id];
            const isCorrect = selected === q.correctIndex;
            const sourceLesson = LESSON_MAP[q.lessonId];
            const tr = translatedQuestions[q.id];
            const dispQuestion = tr ? tr.question : q.question;
            const dispOptions = tr && Array.isArray(tr.options) && tr.options.length === q.options.length ? tr.options : q.options;
            const dispExplanation = tr ? tr.explanation : q.explanation;

            return (
              <div key={q.id} className="glass-panel rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="font-mono text-sky-400">
                    Q{idx + 1} · {q.topic} · {q.type.replace('_', ' ')}
                  </span>
                  <span>Level {q.difficulty}/5</span>
                </div>

                <BilingualLearningBar
                  cacheId={`quiz-q-${q.id}`}
                  domainHint={`Quiz Question on ${q.topic}`}
                  sourcePayload={{
                    question: q.question,
                    options: q.options,
                    explanation: q.explanation,
                  }}
                  isTranslated={Boolean(tr)}
                  translatedMode={tr?.mode || null}
                  fromCache={Boolean(tr?.fromCache)}
                  compact
                  onTranslated={(res, modeUsed, hit) =>
                    setTranslatedQuestions((prev) => ({
                      ...prev,
                      [q.id]: {
                        question: String(res.question || q.question),
                        options: Array.isArray(res.options) ? (res.options as string[]) : q.options,
                        explanation: String(res.explanation || q.explanation),
                        mode: modeUsed,
                        fromCache: hit,
                      },
                    }))
                  }
                  onShowOriginal={() =>
                    setTranslatedQuestions((prev) => {
                      const next = { ...prev };
                      delete next[q.id];
                      return next;
                    })
                  }
                />

                <p className="text-sm font-medium text-white leading-relaxed">{dispQuestion}</p>

                <div className="space-y-2">
                  {dispOptions.map((opt, oIdx) => {
                    const chosen = selected === oIdx;
                    const right = oIdx === q.correctIndex;
                    let cls =
                      'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-800/80';
                    if (submitted) {
                      if (right) cls = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200';
                      else if (chosen) cls = 'bg-rose-500/15 border-rose-500/40 text-rose-200';
                    } else if (chosen) {
                      cls = 'bg-sky-500/15 border-sky-500/45 text-white';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${cls}`}
                      >
                        <span>{opt}</span>
                        {submitted && right && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-2 text-xs">
                    <div
                      className={`font-semibold ${
                        isCorrect ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {isCorrect ? 'Correct' : 'Incorrect'} — Explanation
                    </div>
                    <p className="text-slate-300 leading-relaxed">{dispExplanation}</p>
                    {!isCorrect &&
                      selected !== undefined &&
                      q.wrongOptionExplanations[selected] && (
                        <p className="text-rose-300">
                          Why your option failed: {q.wrongOptionExplanations[selected]}
                        </p>
                      )}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {sourceLesson && (
                        <button
                          type="button"
                          onClick={() => openLesson(sourceLesson.id, 'learn')}
                          className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                        >
                          Review Lesson: {sourceLesson.title}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await saveNoteRecord({
                            title: `Quiz Q: ${q.topic}`,
                            content: `**Question:** ${q.question}\n\n**Correct Answer:** ${q.options[q.correctIndex]}\n\n**Explanation:** ${q.explanation}`,
                            lessonId: q.lessonId,
                            phaseId: q.phaseId,
                            topic: q.topic,
                            sourceType: 'quiz_question',
                            tags: ['Quiz', q.topic],
                          });
                        }}
                        className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Save Question to Notes
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {!submitted && (
            <button
              type="button"
              disabled={Object.keys(answers).length === 0}
              onClick={handleSubmitQuiz}
              className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm cursor-pointer"
            >
              Submit Assessment ({Object.keys(answers).length}/{activeQuestions.length})
            </button>
          )}
        </div>
      )}

      {/* Attempt History */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            Recent Attempt History
          </h2>
          <span className="text-xs text-slate-400 tabular-nums">
            {quizAttempts.length} recorded attempts
          </span>
        </div>

        {quizAttempts.length === 0 ? (
          <p className="text-xs text-slate-400 py-4">
            No quiz attempts logged yet. Choose a mode above and run your first assessment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono">
                  <th className="py-2.5 pr-4">Mode</th>
                  <th className="py-2.5 pr-4">Score</th>
                  <th className="py-2.5 pr-4">Correct</th>
                  <th className="py-2.5 pr-4">Difficulty</th>
                  <th className="py-2.5 pr-4">Missed Topics</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {quizAttempts.slice(0, 12).map((att) => (
                  <tr key={att.id} className="text-slate-300">
                    <td className="py-2.5 pr-4 font-medium text-white">{att.quizMode}</td>
                    <td
                      className={`py-2.5 pr-4 font-mono tabular-nums ${
                        att.score >= 80
                          ? 'text-emerald-400'
                          : att.score >= 60
                          ? 'text-sky-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {att.score}%
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums">
                      {att.correctCount}/{att.totalQuestions}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">Level {att.difficultyLevel}/5</td>
                    <td className="py-2.5 pr-4 text-slate-400">
                      {att.incorrectTopics && att.incorrectTopics.length > 0
                        ? att.incorrectTopics.slice(0, 3).join(', ')
                        : 'None'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
