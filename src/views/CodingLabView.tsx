import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bug,
  CheckCircle2,
  Code2,
  Download,
  Lightbulb,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  StickyNote,
  Terminal,
  Upload,
} from 'lucide-react';
import { ALL_CODING_CHALLENGES, ALL_LESSONS, CURRICULUM_PHASES, LESSON_MAP, PHASE_MAP } from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { BilingualLearningBar } from '../components/BilingualLearningBar';
import {
  analyzeDebugSession,
  CodeReviewResponse,
  DebugAnalysisResponse,
  reviewCodingChallenge,
} from '../services/geminiClient';
import {
  runCodeInSandbox,
  SandboxExecutionResult,
  SandboxLanguage,
} from '../utils/pythonSandbox';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

type LabTab = 'sandbox' | 'debugger';
type DebugMode = 'beginner' | 'engineer' | 'hint';

export const CodingLabView: React.FC = () => {
  const {
    selectedChallengeId,
    openCodingChallenge,
    practiceAttempts,
    debugSessions,
    saveChallengeWork,
    saveDebugRecord,
    saveNoteRecord,
    learnerMemory,
    updateMemoryProfile,
    openLesson,
    notify,
  } = useAcademy();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<LabTab>('sandbox');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [language, setLanguage] = useState<SandboxLanguage>('python');

  const challenge = useMemo(
    () =>
      ALL_CODING_CHALLENGES.find((c) => c.id === selectedChallengeId) ||
      ALL_CODING_CHALLENGES[0],
    [selectedChallengeId]
  );

  const [translatedChallenge, setTranslatedChallenge] = useState<{
    data: { prompt: string; expectedBehavior: string };
    mode: 'translate' | 'bilingual';
    fromCache: boolean;
  } | null>(null);

  const savedAttempt = practiceAttempts[challenge.id];
  const [code, setCode] = useState<string>(savedAttempt?.code || challenge.starterCode);
  const [stdinInput, setStdinInput] = useState<string>('');
  const [showHints, setShowHints] = useState(false);

  // Real Sandbox Execution State
  const [executing, setExecuting] = useState(false);
  const [execResult, setExecResult] = useState<SandboxExecutionResult | null>(null);

  // AI Static Analysis State
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisAction, setAnalysisAction] = useState<'review' | 'explain' | 'debug' | null>(null);
  const [analysisResult, setAnalysisResult] = useState<CodeReviewResponse | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // AI Debugging Lab State
  const [debugMode, setDebugMode] = useState<DebugMode>('beginner');
  const [debugCode, setDebugCode] = useState<string>(
    `def average_scores(scores):\n    total = 0\n    for i in range(len(scores) + 1):\n        total += scores[i]\n    return total / len(scores)\n\nprint(average_scores([80, 90, 100]))`
  );
  const [debugErrorMsg, setDebugErrorMsg] = useState<string>('IndexError: list index out of range');
  const [debugQuestion, setDebugQuestion] = useState<string>('Why does this crash and how do I fix it cleanly?');
  const [debugLoading, setDebugLoading] = useState(false);
  const [debugResult, setDebugResult] = useState<DebugAnalysisResponse | null>(null);
  const [debugApiError, setDebugApiError] = useState<string | null>(null);

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const debugUploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const existing = practiceAttempts[challenge.id];
    setCode(existing?.code || challenge.starterCode);
    setAnalysisResult(null);
    setAnalysisError(null);
    setExecResult(null);
    setShowHints(false);
    setTranslatedChallenge(null);
  }, [challenge.id, challenge.starterCode, practiceAttempts]);

  const sourceChallengePayload = useMemo(
    () => ({
      prompt: challenge.prompt,
      expectedBehavior: challenge.expectedBehavior,
    }),
    [challenge.prompt, challenge.expectedBehavior]
  );

  const displayedPrompt = translatedChallenge
    ? translatedChallenge.data.prompt
    : challenge.prompt;

  const displayedExpectedBehavior = translatedChallenge
    ? translatedChallenge.data.expectedBehavior
    : challenge.expectedBehavior;

  const filteredChallenges = useMemo(
    () =>
      ALL_CODING_CHALLENGES.filter(
        (c) => phaseFilter === 'all' || c.phaseId === phaseFilter
      ),
    [phaseFilter]
  );

  const lineCount = useMemo(() => Math.max(12, code.split('\n').length), [code]);

  const handleTabKey = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    val: string,
    setter: (next: string) => void
  ) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = val.slice(0, start) + '    ' + val.slice(end);
      setter(next);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      }, 0);
    }
  };

  const handleUploadCodeFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (txt: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      notify('Code file must be under 512 KB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setter(String(reader.result || ''));
      notify(`Loaded ${file.name}`, 'info');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadPy = () => {
    const ext = language === 'javascript' ? 'js' : language === 'sql' ? 'sql' : 'py';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${challenge.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRunInSandbox = async () => {
    if (!code.trim() || executing) return;
    setExecuting(true);
    setExecResult(null);
    try {
      const res = await runCodeInSandbox({
        language,
        code,
        stdin: stdinInput,
        testCases: language === 'python' ? challenge.testCases : [],
        timeoutMs: 15000,
      });
      setExecResult(res);
      if (
        res.success &&
        res.testOutcomes.length > 0 &&
        res.testOutcomes.every((t) => t.passed)
      ) {
        await saveChallengeWork({
          challengeId: challenge.id,
          lessonId: challenge.lessonId,
          code,
          status: 'solved',
          aiFeedback: 'Passed all sandbox test cases.',
        });
      }
    } finally {
      setExecuting(false);
    }
  };

  const handleRunAiAnalysis = async (action: 'review' | 'explain' | 'debug') => {
    setAnalyzing(true);
    setAnalysisAction(action);
    setAnalysisError(null);
    try {
      const res = await reviewCodingChallenge({
        code,
        challengeTitle: challenge.title,
        challengePrompt: challenge.prompt,
        testCases: challenge.testCases,
        action,
      });
      setAnalysisResult(res);
      await saveChallengeWork({
        challengeId: challenge.id,
        lessonId: challenge.lessonId,
        code,
        status:
          res.syntaxValid && res.allTestsLikelyPass && action === 'review' ? 'solved' : 'reviewed',
        aiFeedback: res.feedbackMarkdown,
      });
    } catch (err) {
      setAnalysisError((err as Error).message || 'AI Static Analysis failed.');
    } finally {
      setAnalyzing(false);
      setAnalysisAction(null);
    }
  };

  const handleRunDebugger = async (revealSolution = false) => {
    if (!debugCode.trim() && !debugErrorMsg.trim()) return;
    setDebugLoading(true);
    setDebugApiError(null);
    try {
      const res = await analyzeDebugSession({
        code: debugCode,
        errorMessage: debugErrorMsg,
        question: debugQuestion,
        mode: debugMode,
        language,
        revealSolution,
        availableLessons: ALL_LESSONS.map((l) => ({ id: l.id, title: l.title })),
      });
      setDebugResult(res);

      await saveDebugRecord({
        mode: debugMode,
        language,
        originalCode: debugCode,
        errorMessage: debugErrorMsg,
        rootCause: res.rootCause,
        hint: res.hint,
        correctedCode: res.correctedCode,
        explanationOfChanges: res.explanationOfChanges,
        preventionTips: res.preventionTips,
        relatedLessonId: res.relatedLessonId,
      });

      if (res.detectedCodingWeakness) {
        const nextWeak = Array.from(
          new Set([res.detectedCodingWeakness, ...(learnerMemory?.codingWeaknesses || [])])
        ).slice(0, 25);
        await updateMemoryProfile({ codingWeaknesses: nextWeak });
      }
    } catch (err) {
      setDebugApiError((err as Error).message || 'Debugging analysis failed.');
    } finally {
      setDebugLoading(false);
    }
  };

  const sendToDebugLab = () => {
    setDebugCode(code);
    setDebugErrorMsg(execResult?.stderr || '');
    setActiveTab('debugger');
  };

  return (
    <div className="space-y-5">
      {/* Top Workspace Switcher */}
      <div className="glass-panel-elevated rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('sandbox')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'sandbox'
                ? 'theme-btn-primary'
                : 'glass-subpanel text-slate-300 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4" />
            {t('codingLab.tabSandbox')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('debugger')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'debugger'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'glass-subpanel text-slate-300 hover:text-white'
            }`}
          >
            <Bug className="w-4 h-4" />
            {t('codingLab.tabDebugger')}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">{t('codingLab.runtimeLabel')}:</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as SandboxLanguage)}
            className="rounded-xl glass-input px-3 py-1.5 text-xs"
          >
            <option value="python">Python 3 (Pyodide WebAssembly)</option>
            <option value="javascript">JavaScript (Worker Sandbox)</option>
            <option value="sql">SQL (Static &amp; Debug Mode)</option>
          </select>
        </div>
      </div>

      {/* TAB 1: REAL CODE EXECUTION SANDBOX & CHALLENGES */}
      {activeTab === 'sandbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Challenge Selector & Problem Spec */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-display font-semibold text-white">
                  {t('codingLab.challengesTitle')} ({filteredChallenges.length})
                </h2>
                <select
                  value={phaseFilter}
                  onChange={(e) => setPhaseFilter(e.target.value)}
                  className="rounded-lg glass-input px-2.5 py-1 text-xs text-slate-300"
                >
                  <option value="all">All Phases</option>
                  {CURRICULUM_PHASES.map((p) => (
                    <option key={p.id} value={p.id}>
                      Phase {p.number}
                    </option>
                  ))}
                </select>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {filteredChallenges.map((c) => {
                  const att = practiceAttempts[c.id];
                  const isSelected = c.id === challenge.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => openCodingChallenge(c.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs text-left transition-all cursor-pointer border ${
                        isSelected
                          ? 'glass-card-interactive text-white font-medium'
                          : 'glass-subpanel text-slate-300 border-transparent'
                      }`}
                      style={
                        isSelected
                          ? {
                              backgroundColor: 'color-mix(in srgb, var(--theme-accent) 16%, transparent)',
                              borderColor: 'color-mix(in srgb, var(--theme-accent) 42%, transparent)',
                            }
                          : undefined
                      }
                    >
                      <span className="truncate font-medium">{c.title}</span>
                      {att?.status === 'solved' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">
                          {c.difficulty.slice(0, 3)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-5 space-y-4">
              <BilingualLearningBar
                compact
                cacheId={`challenge-${challenge.id}`}
                domainHint={`AI Coding Challenge: ${challenge.title}`}
                sourcePayload={sourceChallengePayload}
                isTranslated={Boolean(translatedChallenge)}
                translatedMode={translatedChallenge?.mode || null}
                fromCache={Boolean(translatedChallenge?.fromCache)}
                onTranslated={(result, mode, fromCache) =>
                  setTranslatedChallenge({ data: result, mode, fromCache })
                }
                onShowOriginal={() => setTranslatedChallenge(null)}
              />

              <div className="space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                  {PHASE_MAP[challenge.phaseId]?.title} · {challenge.difficulty}
                </div>
                <h1 className="text-lg font-display font-bold text-white">{challenge.title}</h1>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">{displayedPrompt}</p>
              </div>

              <div className="rounded-2xl glass-subpanel p-3.5 space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Expected Behavior
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{displayedExpectedBehavior}</p>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Verification Test Cases
                </div>
                {challenge.testCases.map((tc, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl glass-subpanel p-2.5 font-mono text-[11px] space-y-1"
                  >
                    <div className="text-slate-400">Input: {tc.input}</div>
                    <div className="text-emerald-300">Expected: {tc.expected}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowHints((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {showHints ? 'Hide Hints' : `Hints (${challenge.hints.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => openLesson(challenge.lessonId, 'learn')}
                  className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  Open Source Lesson
                </button>
              </div>

              {showHints && (
                <ul className="space-y-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-200 list-disc pl-6">
                  {challenge.hints.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          </aside>

          {/* Right Editor + Real Sandbox Console + AI Review */}
          <section className="lg:col-span-8 space-y-4">
            <div className="glass-panel-elevated rounded-2xl overflow-hidden border border-slate-800">
              <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <span className="font-semibold text-white">Isolated Browser Code Sandbox</span>
                  <span className="text-slate-500">· Web Worker + Timeout Guard</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept=".py,.js,.ts,.sql,.txt"
                    onChange={(e) => handleUploadCodeFile(e, setCode)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Load File
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPy}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => setCode(challenge.starterCode)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      saveChallengeWork({
                        challengeId: challenge.id,
                        lessonId: challenge.lessonId,
                        code,
                        status: savedAttempt?.status || 'draft',
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-sky-300 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      saveNoteRecord({
                        title: `Challenge: ${challenge.title}`,
                        content: `\`\`\`${language}\n${code}\n\`\`\``,
                        lessonId: challenge.lessonId,
                        sourceType: 'code_snippet',
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-violet-300 cursor-pointer"
                  >
                    <StickyNote className="w-3.5 h-3.5" />
                    To Notes
                  </button>
                </div>
              </div>

              {/* Editor */}
              <div className="flex bg-[var(--theme-code-bg)] min-h-[300px]">
                <div className="py-4 px-3 text-right font-mono text-xs text-slate-500 select-none border-r border-slate-800/70 bg-[var(--theme-code-header)] leading-6">
                  {Array.from({ length: lineCount }).map((_, idx) => (
                    <div key={idx}>{idx + 1}</div>
                  ))}
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => handleTabKey(e, code, setCode)}
                  spellCheck={false}
                  rows={Math.max(13, lineCount)}
                  className="flex-1 p-4 bg-transparent font-mono text-[13px] leading-6 text-[var(--theme-code-text)] focus:outline-none resize-y"
                />
              </div>

              {/* Stdin Input Bar */}
              <div className="px-4 py-2.5 border-t border-slate-800/70 bg-slate-950/40 flex flex-wrap items-center gap-3">
                <span className="text-[11px] font-mono text-slate-400">stdin (optional):</span>
                <input
                  type="text"
                  value={stdinInput}
                  onChange={(e) => setStdinInput(e.target.value)}
                  placeholder="Lines passed to input() separated by Enter/newline..."
                  className="flex-1 min-w-[200px] rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* Run & AI Action Bar */}
              <div className="px-4 py-3 border-t border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={executing}
                    onClick={handleRunInSandbox}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {executing ? t('codingLab.executing') : t('codingLab.runInSandbox')}
                  </button>

                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() => handleRunAiAnalysis('review')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-xs font-medium text-sky-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {analyzing && analysisAction === 'review' ? t('common.processing') : t('codingLab.aiReview')}
                  </button>

                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() => handleRunAiAnalysis('explain')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {analyzing && analysisAction === 'explain' ? t('common.processing') : t('codingLab.aiExplain')}
                  </button>

                  <button
                    type="button"
                    onClick={sendToDebugLab}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Bug className="w-3.5 h-3.5" />
                    Send to Debug Lab
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    saveChallengeWork({
                      challengeId: challenge.id,
                      lessonId: challenge.lessonId,
                      code,
                      status: 'solved',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {savedAttempt?.status === 'solved' ? 'Solved' : 'Mark Solved'}
                </button>
              </div>
            </div>

            {/* Real Sandbox Output Panel */}
            {execResult && (
              <div className="glass-panel rounded-2xl p-5 space-y-3 border border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div className="text-sm font-display font-semibold text-white flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    {execResult.runtimeLabel}
                  </div>
                  <div className="text-xs font-mono tabular-nums">
                    <span className={execResult.success ? 'text-emerald-400' : 'text-rose-400'}>
                      {execResult.timedOut ? 'Timed Out' : execResult.success ? 'Exit 0' : 'Error'}
                    </span>
                    <span className="text-slate-600 mx-2">·</span>
                    <span className="text-slate-400">{execResult.durationMs} ms</span>
                  </div>
                </div>

                {execResult.notice && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-200">
                    {execResult.notice}
                  </div>
                )}

                <div className="rounded-xl bg-[var(--theme-code-bg)] border border-slate-800 p-4 font-mono text-xs space-y-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                      stdout
                    </div>
                    <pre className="text-emerald-300 whitespace-pre-wrap">
                      {execResult.stdout || '(no stdout output)'}
                    </pre>
                  </div>
                  {execResult.stderr && (
                    <div className="pt-2 border-t border-slate-800">
                      <div className="text-[10px] uppercase tracking-wider text-rose-400 mb-1">
                        stderr / traceback
                      </div>
                      <pre className="text-rose-300 whitespace-pre-wrap">{execResult.stderr}</pre>
                    </div>
                  )}
                </div>

                {execResult.testOutcomes.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {execResult.testOutcomes.map((tc, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl p-3 border text-xs font-mono ${
                          tc.passed
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                        }`}
                      >
                        <div>
                          Test {idx + 1}: {tc.passed ? 'PASS' : 'FAIL'}
                        </div>
                        <div className="text-slate-400 mt-0.5">Input: {tc.input}</div>
                        <div>Expected: {tc.expected}</div>
                        <div>Actual: {tc.actual || '(empty)'}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* AI Analysis Output Console */}
            {analysisError && (
              <div className="rounded-2xl bg-rose-500/15 border border-rose-500/35 p-4 text-xs text-rose-200">
                {analysisError}
              </div>
            )}

            {analysisResult && (
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="text-sm font-display font-semibold text-white">
                    AI Code Review &amp; Complexity Feedback
                  </div>
                  <div className="text-xs font-mono">
                    <span className={analysisResult.syntaxValid ? 'text-emerald-400' : 'text-rose-400'}>
                      Syntax: {analysisResult.syntaxValid ? 'Valid' : 'Issues Found'}
                    </span>
                    <span className="text-slate-600 mx-2">·</span>
                    <span className={analysisResult.allTestsLikelyPass ? 'text-emerald-400' : 'text-amber-300'}>
                      Logic: {analysisResult.allTestsLikelyPass ? 'Strong' : 'Needs Revision'}
                    </span>
                  </div>
                </div>
                <MarkdownRenderer content={analysisResult.feedbackMarkdown} />
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: AI DEBUGGING LAB */}
      {activeTab === 'debugger' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="glass-panel-elevated rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
                    <Bug className="w-4 h-4 text-amber-400" />
                    AI Debugging Lab
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Line-by-line bug detection, runtime traceback explanation, and weakness tracking.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'beginner', label: 'Beginner Mode' },
                      { id: 'engineer', label: 'Engineer Mode' },
                      { id: 'hint', label: 'Hint Mode' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setDebugMode(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                        debugMode === m.id
                          ? 'glass-card-interactive bg-amber-500/20 border border-amber-500/40 text-amber-200'
                          : 'glass-subpanel text-slate-400 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Paste or Upload Failing Code</span>
                  <div>
                    <input
                      ref={debugUploadRef}
                      type="file"
                      accept=".py,.js,.ts,.sql,.txt"
                      onChange={(e) => handleUploadCodeFile(e, setDebugCode)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => debugUploadRef.current?.click()}
                      className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload File
                    </button>
                  </div>
                </div>
                <textarea
                  rows={9}
                  value={debugCode}
                  onChange={(e) => setDebugCode(e.target.value)}
                  onKeyDown={(e) => handleTabKey(e, debugCode, setDebugCode)}
                  spellCheck={false}
                  className="w-full rounded-xl bg-[var(--theme-code-bg)] border border-slate-800 p-3.5 font-mono text-xs text-[var(--theme-code-text)] focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400">Error Message / Traceback (Optional)</label>
                <textarea
                  rows={3}
                  value={debugErrorMsg}
                  onChange={(e) => setDebugErrorMsg(e.target.value)}
                  placeholder="Paste traceback or describe unexpected behavior..."
                  className="w-full rounded-xl glass-input p-3 font-mono text-xs text-rose-200 placeholder-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400">Your Question</label>
                <input
                  type="text"
                  value={debugQuestion}
                  onChange={(e) => setDebugQuestion(e.target.value)}
                  className="w-full rounded-xl glass-input px-3.5 py-2 text-xs text-white"
                />
              </div>

              {debugApiError && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 p-3 text-xs text-rose-200">
                  {debugApiError}
                </div>
              )}

              <button
                type="button"
                disabled={debugLoading}
                onClick={() => handleRunDebugger(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                <Bug className="w-4 h-4" />
                {debugLoading ? 'Diagnosing Code...' : `Analyze in ${debugMode} Mode`}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            {debugResult ? (
              <div className="glass-panel rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-sm font-display font-semibold text-white">
                    Diagnosis: {debugResult.errorType}
                  </span>
                  {debugResult.relatedLessonId && LESSON_MAP[debugResult.relatedLessonId] && (
                    <button
                      type="button"
                      onClick={() => openLesson(debugResult.relatedLessonId, 'learn')}
                      className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      Study Related Lesson
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="font-mono uppercase tracking-wider text-rose-300">Root Cause</div>
                  <p className="text-slate-200 leading-relaxed">{debugResult.rootCause}</p>
                </div>

                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 text-xs space-y-1">
                  <div className="font-mono uppercase tracking-wider text-amber-300">Hint</div>
                  <p className="text-amber-100 leading-relaxed">{debugResult.hint}</p>
                </div>

                {debugResult.lineByLineIssues.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      Line-by-Line Findings
                    </div>
                    {debugResult.lineByLineIssues.map((item, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-slate-900/75 border border-slate-800 p-3 text-xs space-y-1"
                      >
                        <div className="font-mono text-cyan-300">{item.line}</div>
                        <div className="text-slate-200">{item.issue}</div>
                        <div className="text-emerald-300">Fix: {item.suggestion}</div>
                      </div>
                    ))}
                  </div>
                )}

                {debugResult.correctedCode ? (
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">
                      Corrected Code
                    </div>
                    <MarkdownRenderer
                      content={`\`\`\`${language}\n${debugResult.correctedCode}\n\`\`\``}
                    />
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {debugResult.explanationOfChanges}
                    </p>
                  </div>
                ) : (
                  debugMode === 'hint' && (
                    <button
                      type="button"
                      disabled={debugLoading}
                      onClick={() => handleRunDebugger(true)}
                      className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      Still stuck? Reveal Corrected Code
                    </button>
                  )
                )}

                {debugResult.preventionTips.length > 0 && (
                  <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3 text-xs space-y-1">
                    <div className="font-semibold text-slate-200">Prevention Habits</div>
                    <ul className="list-disc pl-5 text-slate-400 space-y-1">
                      {debugResult.preventionTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-6 text-xs text-slate-400 leading-relaxed">
                Submit code on the left to see structured line-by-line diagnostics, root-cause
                analysis, prevention tips, and related curriculum lessons.
              </div>
            )}

            {/* Saved Debugging History */}
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Recent Debugging Sessions ({debugSessions.length})
              </div>
              {debugSessions.length === 0 ? (
                <p className="text-xs text-slate-500">No debugging sessions saved yet.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {debugSessions.slice(0, 8).map((ds) => (
                    <button
                      key={ds.id}
                      type="button"
                      onClick={() => {
                        setDebugCode(ds.originalCode);
                        setDebugErrorMsg(ds.errorMessage);
                        setDebugResult({
                          errorType: ds.mode.toUpperCase(),
                          rootCause: ds.rootCause,
                          hint: ds.hint,
                          lineByLineIssues: [],
                          correctedCode: ds.correctedCode,
                          explanationOfChanges: ds.explanationOfChanges,
                          preventionTips: ds.preventionTips,
                          relatedLessonId: ds.relatedLessonId || '',
                          detectedCodingWeakness: '',
                        });
                      }}
                      className="w-full p-3 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-left text-xs space-y-1 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-slate-200 font-medium">
                        <span className="truncate">{ds.errorMessage || 'Logic / Static Check'}</span>
                        <span className="font-mono text-[10px] text-amber-300 shrink-0">
                          {ds.mode}
                        </span>
                      </div>
                      <p className="text-slate-400 truncate">{ds.rootCause}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
