import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  CheckCircle2,
  Loader2,
  Play,
  Save,
  Send,
  Sparkles,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { runCareerInterviewTurn } from '../services/geminiClient';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

const INTERVIEW_TRACKS = [
  'Python',
  'Machine Learning',
  'Deep Learning',
  'LLMs',
  'RAG',
  'AI Agents',
  'SQL',
  'Data Structures & Algorithms',
  'AI System Design',
  'Project Deep Dive',
  'Resume Review',
  'GitHub Portfolio Review',
  'Mock Technical Interview',
  'Behavioral Interview',
] as const;

const DIFFICULTIES = ['Junior / Entry-Level', 'Mid-Level AI Engineer', 'Senior AI Engineer'] as const;

interface InterviewTurn {
  question: string;
  userAnswer: string;
  technicalAccuracyScore: number;
  reasoningScore: number;
  missingKnowledge: string[];
  feedbackMarkdown: string;
  idealAnswerMarkdown: string;
}

export const CareerSimulatorView: React.FC = () => {
  const {
    derivedStats,
    learnerMemory,
    interviewSessions,
    saveInterviewRecord,
    notify,
  } = useAcademy();
  const { t } = useLanguage();

  const [selectedTrack, setSelectedTrack] = useState<string>('Python');
  const [difficulty, setDifficulty] = useState<string>('Junior / Entry-Level');
  const [portfolioContext, setPortfolioContext] = useState('');

  // Live 1-question-at-a-time interview state
  const [activeQuestion, setActiveQuestion] = useState<string | null>(null);
  const [answerDraft, setAnswerDraft] = useState('');
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingSession, setSavingSession] = useState(false);

  const cr = derivedStats.careerReadiness;

  const learnerProfileSummary = [
    `Level: ${learnerMemory?.learningLevel || 'beginner'}`,
    `Completed Lessons: ${derivedStats.completedLessonsCount}/${derivedStats.totalLessons}`,
    `Solved Challenges: ${derivedStats.challengesSolvedCount}`,
    `Projects Shipped: ${derivedStats.projectsCompletedCount}`,
    learnerMemory?.weakTopics?.length
      ? `Weak Topics: ${learnerMemory.weakTopics.slice(0, 6).join(', ')}`
      : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const handleStartInterview = async () => {
    setLoading(true);
    setTurns([]);
    setActiveQuestion(null);
    setAnswerDraft('');
    try {
      const resp = await runCareerInterviewTurn({
        track: selectedTrack,
        difficulty,
        resumeOrGithubText: portfolioContext.trim() || undefined,
        learnerProfile: learnerProfileSummary,
      });
      setActiveQuestion(resp.followUpQuestion);
    } catch (err) {
      notify((err as Error).message || 'Could not start interview session.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !answerDraft.trim() || loading) return;
    const answer = answerDraft.trim();
    setLoading(true);
    try {
      const resp = await runCareerInterviewTurn({
        track: selectedTrack,
        difficulty,
        currentQuestion: activeQuestion,
        userAnswer: answer,
        resumeOrGithubText: portfolioContext.trim() || undefined,
        turnHistory: turns.map(
          (turnItem, i) => `Q${i + 1}: ${turnItem.question}\nCandidate: ${turnItem.userAnswer} (Tech ${turnItem.technicalAccuracyScore}/100)`
        ),
        learnerProfile: learnerProfileSummary,
      });

      const completedTurn: InterviewTurn = {
        question: activeQuestion,
        userAnswer: answer,
        technicalAccuracyScore: resp.technicalAccuracyScore,
        reasoningScore: resp.reasoningScore,
        missingKnowledge: resp.missingKnowledge || [],
        feedbackMarkdown: resp.feedbackMarkdown,
        idealAnswerMarkdown: resp.idealAnswerMarkdown,
      };
      setTurns((prev) => [...prev, completedTurn]);
      setActiveQuestion(resp.followUpQuestion);
      setAnswerDraft('');
    } catch (err) {
      notify((err as Error).message || 'Could not evaluate your answer.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSession = async () => {
    if (turns.length === 0) return;
    setSavingSession(true);
    try {
      const avgTech = Math.round(
        turns.reduce((acc, turnItem) => acc + turnItem.technicalAccuracyScore, 0) / turns.length
      );
      const avgReason = Math.round(
        turns.reduce((acc, turnItem) => acc + turnItem.reasoningScore, 0) / turns.length
      );
      const overall = Math.round((avgTech + avgReason) / 2);
      const missing = Array.from(new Set(turns.flatMap((turnItem) => turnItem.missingKnowledge))).slice(0, 8);
      const lastTurn = turns[turns.length - 1];

      await saveInterviewRecord({
        track: selectedTrack,
        difficulty,
        questionsCount: turns.length,
        technicalAccuracyScore: avgTech,
        reasoningScore: avgReason,
        overallScore: overall,
        missingKnowledge: missing,
        summaryFeedback: `${turns.length} question(s) answered. Latest feedback: ${lastTurn.feedbackMarkdown.slice(0, 260)}`,
      });
      setActiveQuestion(null);
      setTurns([]);
    } finally {
      setSavingSession(false);
    }
  };

  const showPortfolioBox =
    selectedTrack === 'Resume Review' ||
    selectedTrack === 'GitHub Portfolio Review' ||
    selectedTrack === 'Project Deep Dive' ||
    portfolioContext.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Honest Career Readiness Dashboard */}
      <div className="glass-panel-elevated rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-display font-bold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyan-400" />
              {t('career.title')}
            </h1>
            <p className="text-sm text-slate-400 mt-1">{cr.honestSummary}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-display font-bold text-sky-400 tabular-nums">
              {cr.overallReadinessScore}%
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
              {cr.statusLabel}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: t('career.curriculumCoverage'), val: `${cr.curriculumCoverage}%`, pct: cr.curriculumCoverage },
            { label: t('career.codingExecution'), val: `${cr.codingCompetency}%`, pct: cr.codingCompetency },
            { label: t('career.shippedPortfolio'), val: `${cr.projectPortfolio}%`, pct: cr.projectPortfolio },
            {
              label: t('career.interviewAvg'),
              val: cr.interviewPerformance !== null ? `${cr.interviewPerformance}%` : t('career.untested'),
              pct: cr.interviewPerformance ?? 0,
            },
          ].map((m) => (
            <div key={m.label} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{m.label}</span>
                <span className="font-mono text-white tabular-nums">{m.val}</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full bg-sky-400" style={{ width: `${m.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        {cr.missingAreas.length > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-100">{t('career.gapsBlocking')}</strong>{' '}
              {cr.missingAreas.join(' · ')}
            </div>
          </div>
        )}
      </div>

      {/* Main Simulator & Session History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Track Selector & History */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-display font-semibold text-white">
              {t('career.configureTrack')}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">{t('career.tracksLabel')}</label>
              <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto pr-1">
                {INTERVIEW_TRACKS.map((track) => (
                  <button
                    key={track}
                    type="button"
                    onClick={() => setSelectedTrack(track)}
                    className={`px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                      selectedTrack === track
                        ? 'bg-sky-500/15 border-sky-500/40 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {track}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">{t('career.difficultyLabel')}</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {showPortfolioBox ? (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400">
                  Resume / GitHub README / Project Summary
                </label>
                <textarea
                  rows={4}
                  value={portfolioContext}
                  onChange={(e) => setPortfolioContext(e.target.value)}
                  placeholder="Paste your resume bullets, GitHub repo README, or project architecture to get grilled on it..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white placeholder-slate-500"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPortfolioContext(' ')}
                className="text-[11px] text-sky-400 hover:text-sky-300 cursor-pointer"
              >
                + Attach Resume or GitHub Project Text (Optional)
              </button>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleStartInterview}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading && !activeQuestion ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              {activeQuestion ? t('career.restartTrack') : t('career.startInterview', { track: selectedTrack })}
            </button>
          </div>

          {/* Saved Session History */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-display font-semibold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              {t('career.savedEvaluations', { count: interviewSessions.length })}
            </h2>
            {interviewSessions.length === 0 ? (
              <p className="text-xs text-slate-500">
                Complete and save an interview session to log your technical & reasoning scores.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {interviewSessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="rounded-xl bg-slate-900/70 border border-slate-800 p-3 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white truncate">{sess.track}</span>
                      <span className="font-mono text-sky-300 tabular-nums shrink-0">
                        {sess.overallScore}%
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {sess.difficulty} · {sess.questionsCount} Qs · Tech {sess.technicalAccuracyScore}
                      % · Reasoning {sess.reasoningScore}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right Interactive 1-Question Interview Stage */}
        <section className="lg:col-span-8 space-y-5">
          {!activeQuestion && turns.length === 0 ? (
            <div className="glass-panel-elevated rounded-2xl p-8 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-sky-400 mx-auto" />
              <h2 className="text-lg font-display font-bold text-white">
                Ready for Live {selectedTrack} Evaluation
              </h2>
              <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
                The simulator asks one crisp engineering question at a time, grades your technical
                accuracy and architectural reasoning separately, highlights missing knowledge, and
                shows an ideal staff-level reference answer.
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={handleStartInterview}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {t('career.beginQuestion1')}
              </button>
            </div>
          ) : (
            <>
              {/* Previous Graded Turns */}
              {turns.map((turn, idx) => (
                <div key={idx} className="glass-panel rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                    <span className="text-xs font-mono text-sky-300">
                      Question {idx + 1} · Evaluated
                    </span>
                    <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                      <span className="text-emerald-300">
                        Technical: {turn.technicalAccuracyScore}/100
                      </span>
                      <span className="text-violet-300">
                        Reasoning: {turn.reasoningScore}/100
                      </span>
                    </div>
                  </div>

                  <div className="text-sm font-medium text-white">{turn.question}</div>

                  <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">
                    <strong className="text-slate-200 block mb-1">Your Answer:</strong>
                    {turn.userAnswer}
                  </div>

                  {turn.missingKnowledge.length > 0 && (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-200">
                      <strong>Missing Knowledge / Blind Spots:</strong>{' '}
                      {turn.missingKnowledge.join(' · ')}
                    </div>
                  )}

                  <div className="space-y-2 text-xs">
                    <div className="font-semibold text-cyan-300">Interviewer Critique</div>
                    <MarkdownRenderer content={turn.feedbackMarkdown} />
                  </div>

                  <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-3.5 space-y-1.5 text-xs">
                    <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('career.idealAnswer')}
                    </div>
                    <MarkdownRenderer content={turn.idealAnswerMarkdown} />
                  </div>
                </div>
              ))}

              {/* Active Question Box */}
              {activeQuestion && (
                <form
                  onSubmit={handleSubmitAnswer}
                  className="glass-panel-elevated rounded-2xl p-6 space-y-4 border border-sky-500/30"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-sky-300">
                      Question {turns.length + 1} · {selectedTrack} ({difficulty})
                    </span>
                    {turns.length > 0 && (
                      <button
                        type="button"
                        disabled={savingSession}
                        onClick={handleSaveSession}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingSession ? t('common.saving') : t('career.finishSaveSession')}
                      </button>
                    )}
                  </div>

                  <div className="text-base font-medium text-white leading-relaxed">
                    {activeQuestion}
                  </div>

                  <textarea
                    rows={5}
                    value={answerDraft}
                    onChange={(e) => setAnswerDraft(e.target.value)}
                    placeholder="Explain your answer clearly—cover architecture, edge cases, complexity, or tradeoffs..."
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-400">
                      {turns.length === 0
                        ? 'Answer at least 1 question to unlock saving your score.'
                        : `${turns.length} turn(s) completed in this session.`}
                    </span>
                    <button
                      type="submit"
                      disabled={loading || !answerDraft.trim()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      {loading ? t('career.gradingAnswer') : t('career.submitAnswer')}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};
