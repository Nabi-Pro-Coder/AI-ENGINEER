import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Layers,
  Lightbulb,
  PlayCircle,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
  Wrench,
  Youtube,
} from 'lucide-react';
import {
  buildYouTubeSearchUrl,
  FUTURE_TECH_CATEGORY_MAP,
  FUTURE_TECHNOLOGIES,
  RADAR_CLASSIFICATIONS,
} from '../../data/futureTechnologies';
import { LESSON_MAP } from '../../data/curriculum';
import { useAcademy } from '../../context/AcademyContext';
import {
  askFutureTechAssistant,
  FutureTechAssistantAction,
  FutureTechAssistantResponse,
} from '../../services/geminiClient';
import { FutureTechnology } from '../../types/academy';
import { useLanguage } from '../../context/LanguageContext';
import { BilingualLearningBar } from '../BilingualLearningBar';
import { MarkdownRenderer } from '../MarkdownRenderer';
import { FutureTechPlaygrounds } from './FutureTechPlaygrounds';

type DetailTab = 'overview' | 'lessons' | 'playground' | 'projects' | 'assessment_ai';

const LAYER_STYLES: Record<'input' | 'core' | 'store' | 'output', string> = {
  input: 'border-sky-500/35 bg-sky-500/10 text-sky-200',
  core: 'border-violet-500/35 bg-violet-500/10 text-violet-200',
  store: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200',
  output: 'border-amber-500/35 bg-amber-500/10 text-amber-200',
};

export const FutureTechDetailPage: React.FC<{
  tech: FutureTechnology;
  onBack: () => void;
}> = ({ tech, onBack }) => {
  const {
    learnerMemory,
    futureTechProgress,
    toggleFutureTechLesson,
    toggleFutureTechProjectStep,
    recordFutureTechAssessment,
    saveFutureTechNotes,
    saveNoteRecord,
    openLesson,
    openTutorWithPrompt,
    notify,
  } = useAcademy();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [selectedNodeId, setSelectedNodeId] = useState<string>(tech.architectureDiagram.nodes[0]?.id || '');

  // Notes state synced to Firestore
  const progress = futureTechProgress[tech.id];
  const [techNotes, setTechNotes] = useState(progress?.notes || '');
  useEffect(() => {
    setTechNotes(progress?.notes || '');
    setSelectedNodeId(tech.architectureDiagram.nodes[0]?.id || '');
    setQuizAnswers({});
    setQuizSubmitted(false);
    setAiResponse(null);
  }, [tech.id, progress?.notes, tech.architectureDiagram.nodes]);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Embedded AI Mentor state
  const [aiAction, setAiAction] = useState<FutureTechAssistantAction>('ask');
  const [aiQuestion, setAiQuestion] = useState('');
  const [compareTechId, setCompareTechId] = useState(
    FUTURE_TECHNOLOGIES.find((t) => t.id !== tech.id)?.id || tech.id
  );
  const [exerciseCodeInput, setExerciseCodeInput] = useState(tech.codeExamples[0]?.code || '');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<FutureTechAssistantResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [translatedOverview, setTranslatedOverview] = useState<{
    techId: string;
    data: { whatItIs: string; whyItMatters: string; howItWorks: string };
    mode: 'translate' | 'bilingual';
    fromCache: boolean;
  } | null>(null);

  const category = FUTURE_TECH_CATEGORY_MAP[tech.categoryId];
  const radarMeta = RADAR_CLASSIFICATIONS.find((r) => r.id === tech.radarClassification);

  const completedLessons = progress?.completedLessonIds || [];
  const completedProjects = progress?.completedProjectIds || [];
  const completedSteps = progress?.completedProjectSteps || [];

  const handleCopyCode = async (code: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      notify('Could not copy to clipboard.', 'error');
    }
  };

  const handleQuizSubmit = async () => {
    const answeredCount = Object.keys(quizAnswers).length;
    if (answeredCount < tech.assessment.length) {
      notify(`Please answer all ${tech.assessment.length} questions before submitting.`, 'info');
      return;
    }
    const correct = tech.assessment.reduce(
      (sum, q) => (quizAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
      0
    );
    const pct = Math.round((correct / tech.assessment.length) * 100);
    setQuizSubmitted(true);
    await recordFutureTechAssessment(tech.id, pct);
  };

  const handleRunAssistant = async (overrideAction?: FutureTechAssistantAction, overridePrompt?: string) => {
    const actionToUse = overrideAction || aiAction;
    const compareTarget = FUTURE_TECHNOLOGIES.find((t) => t.id === compareTechId);
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await askFutureTechAssistant({
        techTitle: tech.title,
        categoryTitle: category?.title || 'Future Tech',
        radarStatus: radarMeta?.label || tech.radarClassification,
        whatItIs: tech.whatItIs,
        howItWorks: tech.howItWorks,
        actionMode: actionToUse,
        userPrompt: overridePrompt ?? aiQuestion,
        compareTargetTitle: compareTarget?.title,
        codeSnippet: actionToUse === 'debug_exercise' ? exerciseCodeInput : undefined,
        learnerLevel: learnerMemory?.learningLevel || 'intermediate',
        userNotes: techNotes,
      });
      setAiResponse(res);
    } catch (err) {
      setAiError((err as Error).message || 'AI Mentor failed to respond.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveAiToMainNotes = async () => {
    if (!aiResponse) return;
    await saveNoteRecord({
      title: `${tech.title} — AI Mentor (${aiAction})`,
      content: `${aiResponse.replyMarkdown}\n\n### Key Takeaways\n${aiResponse.keyTakeaways.map((k) => `- ${k}`).join('\n')}`,
      topic: tech.title,
      sourceType: 'ai_explanation',
      tags: ['future-tech', tech.categoryId],
    });
  };

  const handleSavePortfolioDraft = async (projTitle: string, template: string) => {
    await saveNoteRecord({
      title: `Project Portfolio: ${projTitle}`,
      content: template,
      topic: tech.title,
      sourceType: 'manual',
      tags: ['future-tech', 'portfolio', tech.id],
    });
  };

  const tabs: { id: DetailTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: t('futureTech.tabOverview'), icon: Layers },
    { id: 'lessons', label: t('futureTech.tabLessons'), icon: BookOpen },
    { id: 'playground', label: t('futureTech.tabPlayground'), icon: PlayCircle },
    { id: 'projects', label: t('futureTech.tabProjectBuilder'), icon: FolderGit2 },
    { id: 'assessment_ai', label: t('futureTech.tabAssessmentAi'), icon: GraduationCap },
  ];

  const quizCorrectCount = tech.assessment.reduce(
    (sum, q) => (quizAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  return (
    <div className="space-y-5">
      {/* Header Hero */}
      <section className="glass-panel-elevated rounded-3xl p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('futureTech.backToHub')}</span>
          </button>

          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
            {category?.number}. {category?.title} · {radarMeta?.label} · Last reviewed {tech.lastReviewed}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
          <div className="lg:col-span-8 space-y-2">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              {tech.title}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">{tech.tagline}</p>
          </div>

          <div className="lg:col-span-4 glass-subpanel rounded-2xl p-3.5 grid grid-cols-3 gap-2 text-center tabular-nums">
            <div>
              <div className="text-[10px] font-mono uppercase text-slate-400">Lessons</div>
              <div className="font-display font-bold text-base text-white">
                {completedLessons.length}/{tech.lessons.length}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-slate-400">Projects</div>
              <div className="font-display font-bold text-base text-sky-300">
                {completedProjects.length}/{tech.projectPaths.length}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-slate-400">Best Quiz</div>
              <div className="font-display font-bold text-base text-emerald-300">
                {progress?.assessmentAttempts ? `${progress.bestAssessmentScore}%` : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Tab Bar */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--theme-border)]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-white'
                    : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: 'color-mix(in srgb, var(--theme-accent) 20%, transparent)',
                        borderColor: 'color-mix(in srgb, var(--theme-accent) 45%, transparent)',
                      }
                    : undefined
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: OVERVIEW & ARCHITECTURE */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <BilingualLearningBar
            cacheId={`future_tech_overview_${tech.id}`}
            domainHint={`${tech.title} (${category?.title || 'Future Tech'})`}
            sourcePayload={{
              whatItIs: tech.whatItIs,
              whyItMatters: tech.whyItMatters,
              howItWorks: tech.howItWorks,
            }}
            isTranslated={translatedOverview?.techId === tech.id}
            translatedMode={translatedOverview?.techId === tech.id ? translatedOverview.mode : null}
            fromCache={translatedOverview?.techId === tech.id ? translatedOverview.fromCache : false}
            onTranslated={(data, mode, fromCache) =>
              setTranslatedOverview({ techId: tech.id, data, mode, fromCache })
            }
            onShowOriginal={() => setTranslatedOverview(null)}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-sky-400">
                {t('futureTech.whatItIs')}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {translatedOverview?.techId === tech.id
                  ? translatedOverview.data.whatItIs
                  : tech.whatItIs}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                {t('futureTech.whyItMatters')}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {translatedOverview?.techId === tech.id
                  ? translatedOverview.data.whyItMatters
                  : tech.whyItMatters}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-violet-400">
                {t('futureTech.howItWorks')}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {translatedOverview?.techId === tech.id
                  ? translatedOverview.data.howItWorks
                  : tech.howItWorks}
              </p>
            </div>
          </div>

          {/* Interactive Architecture Diagram */}
          <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-semibold text-base text-white">
                  Architecture Flow: {tech.architectureDiagram.title}
                </h2>
                <p className="text-xs text-slate-400">{tech.architectureDiagram.caption}</p>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Click any component block to inspect role
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
              {tech.architectureDiagram.nodes.map((node, idx) => {
                const isSelected = selectedNodeId === node.id;
                return (
                  <div key={node.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`flex-1 h-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                        LAYER_STYLES[node.layer]
                      } ${isSelected ? 'ring-2 ring-white/40 scale-[1.01]' : 'opacity-90 hover:opacity-100'}`}
                    >
                      <div className="text-[10px] font-mono uppercase tracking-wider opacity-80">
                        Stage {idx + 1} · {node.layer}
                      </div>
                      <div className="font-display font-semibold text-sm text-white mt-1">
                        {node.label}
                      </div>
                      <div className="text-xs opacity-90 mt-1 leading-snug">{node.role}</div>
                    </button>
                    {idx < tech.architectureDiagram.nodes.length - 1 && (
                      <ChevronRight className="hidden lg:block w-4 h-4 text-slate-500 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="glass-subpanel rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                Execution Flow Breakdown
              </div>
              {tech.architectureDiagram.flowSteps.map((step, i) => (
                <div key={i} className="text-xs text-slate-200 leading-relaxed">
                  {step}
                </div>
              ))}
            </div>
          </div>

          {/* Prerequisites, Terminology & Skills */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="font-display font-semibold text-sm text-white mb-2">Prerequisites</h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {tech.prerequisites.map((p, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-sky-400 mt-0.5">•</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {tech.relatedLessonIds.length > 0 && (
                <div className="pt-3 border-t border-[var(--theme-border)] space-y-2">
                  <div className="text-xs font-medium text-slate-300">Connected Academy Lessons</div>
                  <div className="space-y-1.5">
                    {tech.relatedLessonIds.map((lid) => {
                      const lesson = LESSON_MAP[lid];
                      if (!lesson) return null;
                      return (
                        <button
                          key={lid}
                          type="button"
                          onClick={() => openLesson(lid)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl glass-subpanel text-left text-xs text-sky-300 hover:text-white cursor-pointer"
                        >
                          <span className="truncate">{lesson.title}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[var(--theme-border)]">
                <div className="text-xs font-medium text-slate-300 mb-1.5">Skills You Gain</div>
                <div className="text-xs text-slate-400 leading-relaxed">
                  {tech.skillsGained.join(' · ')}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-sm text-white">Important Terminology</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tech.terminology.map((item, idx) => (
                  <div key={idx} className="glass-subpanel rounded-xl p-3 space-y-1">
                    <div className="text-xs font-semibold text-white">{item.term}</div>
                    <div className="text-xs text-slate-300 leading-relaxed">{item.definition}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Applications, Industry Use Cases & Trade-offs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-sm text-white">
                Real-World Applications & Industry Use Cases
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {tech.realWorldApplications.map((app, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
              <div className="space-y-2 pt-2">
                {tech.industryUseCases.map((uc, idx) => (
                  <div key={idx} className="glass-subpanel rounded-xl p-3 text-xs space-y-1">
                    <div className="font-semibold text-sky-300">{uc.industry}</div>
                    <div className="text-slate-200">{uc.scenario}</div>
                    <div className="text-slate-400">Impact: {uc.impact}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="font-display font-semibold text-sm text-emerald-300 mb-2">Advantages</h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {tech.advantages.map((adv, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-[var(--theme-border)]">
                <h3 className="font-display font-semibold text-sm text-amber-300 mb-2">
                  Limitations & Caveats
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {tech.limitations.map((lim, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{lim}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Persistent Technology Scratchpad Notes */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-semibold text-sm text-white">
                Personal Study Notes — {tech.title}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => saveFutureTechNotes(tech.id, techNotes)}
                  className="theme-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Progress Notes</span>
                </button>
                {techNotes.trim() && (
                  <button
                    type="button"
                    onClick={() =>
                      saveNoteRecord({
                        title: `Future Tech Notes: ${tech.title}`,
                        content: techNotes,
                        topic: tech.title,
                        sourceType: 'manual',
                        tags: ['future-tech', tech.categoryId],
                      })
                    }
                    className="glass-subpanel px-3 py-1.5 rounded-lg text-xs text-slate-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Send to Main Notebook
                  </button>
                )}
              </div>
            </div>
            <textarea
              rows={3}
              value={techNotes}
              onChange={(e) => setTechNotes(e.target.value)}
              placeholder="Write your mental models, benchmark observations, or study notes for this technology..."
              className="w-full glass-input rounded-xl p-3 text-xs text-white"
            />
          </div>
        </div>
      )}

      {/* TAB 2: LESSONS, CODE EXAMPLES & RESOURCES */}
      {activeTab === 'lessons' && (
        <div className="space-y-5">
          {/* Beginner -> Intermediate -> Advanced Lessons */}
          <div className="space-y-4">
            {tech.lessons.map((lesson) => {
              const isDone = completedLessons.includes(lesson.id);
              const showHint = Boolean(openHints[lesson.id]);
              const showSol = Boolean(openSolutions[lesson.id]);

              return (
                <div key={lesson.id} className="glass-panel rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--theme-border)] pb-3">
                    <div>
                      <div className="text-[11px] font-mono text-sky-400">
                        {lesson.level} · {lesson.durationMinutes} min · {lesson.keyConcepts.join(' · ')}
                      </div>
                      <h3 className="font-display font-semibold text-base text-white mt-0.5">
                        {lesson.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">{lesson.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFutureTechLesson(tech.id, lesson.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                        isDone
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'glass-subpanel border-[var(--theme-border)] text-slate-300 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isDone ? 'Completed' : 'Mark Completed'}</span>
                    </button>
                  </div>

                  <MarkdownRenderer content={lesson.explanationMarkdown} />

                  {/* Practical Exercise Box */}
                  <div className="glass-subpanel rounded-xl p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                      <Lightbulb className="w-4 h-4" />
                      <span>Practical Exercise</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{lesson.practicalExercise.prompt}</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setOpenHints((p) => ({ ...p, [lesson.id]: !p[lesson.id] }))}
                        className="text-xs text-sky-300 hover:text-sky-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showHint ? 'rotate-180' : ''}`} />
                        <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenSolutions((p) => ({ ...p, [lesson.id]: !p[lesson.id] }))}
                        className="text-xs text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1 cursor-pointer ml-2"
                      >
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSol ? 'rotate-180' : ''}`} />
                        <span>{showSol ? 'Hide Solution' : 'Reveal Solution'}</span>
                      </button>
                    </div>
                    {showHint && (
                      <div className="text-xs text-slate-300 bg-black/25 rounded-lg p-2.5 border border-[var(--theme-border)]">
                        <strong>Hint:</strong> {lesson.practicalExercise.hint}
                      </div>
                    )}
                    {showSol && (
                      <pre className="text-xs font-mono text-emerald-300 bg-black/30 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                        {lesson.practicalExercise.solution}
                      </pre>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Code Examples */}
          <div className="space-y-3">
            <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-sky-400" />
              <span>Practical Code Examples</span>
            </h3>
            {tech.codeExamples.map((ex, idx) => (
              <div key={idx} className="glass-panel rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">{ex.title}</div>
                    <div className="text-xs text-slate-400">{ex.explanation}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(ex.code, idx)}
                    className="glass-subpanel inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="glass-subpanel rounded-xl p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
                  {ex.code}
                </pre>
              </div>
            ))}
          </div>

          {/* Tools, Official Docs, YouTube & Free Resources */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-sm text-white flex items-center gap-2">
                <Wrench className="w-4 h-4 text-sky-400" />
                <span>Recommended Tools & Official Documentation</span>
              </h3>
              <div className="space-y-2">
                {tech.recommendedTools.map((tool, i) => (
                  <a
                    key={i}
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 glass-subpanel rounded-xl p-3 hover:border-white/25 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {tool.name} · <span className="font-mono text-slate-400">{tool.licenseOrType}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{tool.role}</div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                ))}
                {tech.officialDocs.map((docItem, i) => (
                  <a
                    key={`doc-${i}`}
                    href={docItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 glass-subpanel rounded-xl p-3 hover:border-white/25 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-sky-300 truncate">{docItem.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {docItem.publisher} · {docItem.publishedOrUpdated} — {docItem.note}
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-sm text-white flex items-center gap-2">
                <Youtube className="w-4 h-4 text-rose-400" />
                <span>YouTube & Free Learning Resources</span>
              </h3>
              <div className="space-y-2">
                {tech.youtubeResources.map((yt, i) => (
                  <a
                    key={i}
                    href={buildYouTubeSearchUrl(yt.searchQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 glass-subpanel rounded-xl p-3 hover:border-white/25 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        Search YouTube: {yt.title}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {yt.channel} · {yt.difficulty} — {yt.note}
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  </a>
                ))}
                {tech.freeResources.map((fr, i) => (
                  <a
                    key={`fr-${i}`}
                    href={fr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 glass-subpanel rounded-xl p-3 hover:border-white/25 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-emerald-300 truncate">{fr.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {fr.source} · {fr.type} — {fr.note}
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE PLAYGROUND */}
      {activeTab === 'playground' && (
        <FutureTechPlaygrounds
          initialType={tech.playground.type}
          starterPrompt={tech.playground.starterPrompt}
          techTitle={tech.title}
          limitationNotice={tech.playground.limitationNotice}
          allowSwitch={true}
        />
      )}

      {/* TAB 4: PROJECT BUILDER */}
      {activeTab === 'projects' && (
        <div className="space-y-5">
          {tech.projectPaths.map((proj) => {
            const isProjDone = completedProjects.includes(proj.id);
            const doneStepsForProj = proj.implementationSteps.filter((_, sIdx) =>
              completedSteps.includes(`${proj.id}:${sIdx}`)
            ).length;

            return (
              <div key={proj.id} className="glass-panel-elevated rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--theme-border)] pb-3">
                  <div>
                    <div className="text-[11px] font-mono text-sky-400">
                      {proj.level} Project · {doneStepsForProj}/{proj.implementationSteps.length} steps completed
                    </div>
                    <h3 className="font-display font-bold text-lg text-white mt-0.5">{proj.title}</h3>
                    <p className="text-xs text-slate-300 mt-1">{proj.objective}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isProjDone && (
                      <span className="text-xs font-medium text-emerald-300 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Completed
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSavePortfolioDraft(proj.title, proj.portfolioDocTemplate)}
                      className="glass-subpanel px-3 py-1.5 rounded-xl text-xs text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Portfolio Doc</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 space-y-3">
                    <div className="glass-subpanel rounded-xl p-3.5 space-y-1.5 text-xs">
                      <div className="font-semibold text-white">Required Tools & Stack</div>
                      <div className="text-slate-300">{proj.requiredTools.join(' · ')}</div>
                    </div>
                    <div className="glass-subpanel rounded-xl p-3.5 space-y-1.5 text-xs">
                      <div className="font-semibold text-white">System Architecture</div>
                      <div className="text-slate-300 font-mono text-[11px] leading-relaxed">
                        {proj.architecture}
                      </div>
                    </div>
                    <div className="glass-subpanel rounded-xl p-3.5 space-y-2">
                      <div className="text-xs font-semibold text-white">Implementation Checklist</div>
                      {proj.implementationSteps.map((stepText, sIdx) => {
                        const stepKey = `${proj.id}:${sIdx}`;
                        const checked = completedSteps.includes(stepKey);
                        return (
                          <label
                            key={stepKey}
                            className="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleFutureTechProjectStep(
                                  tech.id,
                                  proj.id,
                                  stepKey,
                                  proj.implementationSteps.length
                                )
                              }
                              className="mt-0.5 accent-emerald-400 cursor-pointer"
                            />
                            <span className={checked ? 'line-through text-slate-400' : ''}>{stepText}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-3">
                    <div className="glass-subpanel rounded-xl p-4 space-y-2">
                      <div className="text-xs font-semibold text-white">Core Code Snippet & Explanation</div>
                      <pre className="bg-black/35 rounded-lg p-3 text-xs font-mono text-sky-200 overflow-x-auto">
                        {proj.codeSnippet}
                      </pre>
                      <p className="text-xs text-slate-300">{proj.codeExplanation}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="glass-subpanel rounded-xl p-3.5 space-y-1">
                        <div className="font-semibold text-emerald-300">Testing Verification</div>
                        <p className="text-slate-300 leading-relaxed">{proj.testingGuide}</p>
                      </div>
                      <div className="glass-subpanel rounded-xl p-3.5 space-y-1">
                        <div className="font-semibold text-violet-300">Deployment & Scaling</div>
                        <p className="text-slate-300 leading-relaxed">{proj.deploymentGuide}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 5: KNOWLEDGE ASSESSMENT & EMBEDDED AI MENTOR */}
      {activeTab === 'assessment_ai' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Knowledge Assessment */}
          <div className="lg:col-span-6 glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-3">
              <div>
                <h3 className="font-display font-semibold text-base text-white">
                  Knowledge Verification Quiz
                </h3>
                <p className="text-xs text-slate-400">
                  Best recorded score:{' '}
                  <span className="font-mono text-white">
                    {progress?.assessmentAttempts ? `${progress.bestAssessmentScore}% (${progress.assessmentAttempts} attempts)` : 'Not attempted yet'}
                  </span>
                </p>
              </div>
              {quizSubmitted && (
                <div className="text-sm font-display font-bold text-emerald-300 tabular-nums">
                  {quizCorrectCount}/{tech.assessment.length}
                </div>
              )}
            </div>

            <div className="space-y-4">
              {tech.assessment.map((q, qIdx) => {
                const picked = quizAnswers[q.id];
                return (
                  <div key={q.id} className="glass-subpanel rounded-xl p-4 space-y-2.5">
                    <div className="text-xs font-semibold text-white">
                      Q{qIdx + 1}. {q.question}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = picked === oIdx;
                        const isCorrectOpt = oIdx === q.correctIndex;
                        let style = 'border-[var(--theme-border)] text-slate-300 hover:bg-white/5';
                        if (quizSubmitted) {
                          if (isCorrectOpt) {
                            style = 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200';
                          } else if (isPicked) {
                            style = 'border-rose-500/50 bg-rose-500/15 text-rose-200';
                          }
                        } else if (isPicked) {
                          style = 'border-sky-400 bg-sky-500/15 text-white';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <div className="text-[11px] text-slate-300 pt-1 border-t border-[var(--theme-border)]">
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              {quizSubmitted ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="glass-subpanel px-4 py-2 rounded-xl text-xs font-medium text-white cursor-pointer"
                >
                  Retake Assessment
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleQuizSubmit}
                  className="theme-btn-primary px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  Submit & Record Score
                </button>
              )}
            </div>
          </div>

          {/* Embedded Technology AI Mentor */}
          <div className="lg:col-span-6 glass-panel-elevated rounded-2xl p-5 space-y-4 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-3">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4" style={{ color: 'var(--theme-accent)' }} />
                <h3 className="font-display font-semibold text-base text-white">
                  AI Learning Assistant — {tech.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  openTutorWithPrompt(
                    `Teach me ${tech.title} (${category?.title}): ${tech.whatItIs}`,
                    'teach_me',
                    tech.relatedLessonIds[0]
                  )
                }
                className="text-xs text-sky-300 hover:text-sky-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Full AI Tutor</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* 6 Mentor Modes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'ask', label: 'Ask Question' },
                  { id: 'simplify', label: 'Simplify Explanation' },
                  { id: 'compare', label: 'Compare Techs' },
                  { id: 'generate_code', label: 'Generate Code' },
                  { id: 'debug_exercise', label: 'Debug Exercise' },
                  { id: 'project_guidance', label: 'Project Guidance' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAiAction(m.id)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-medium border cursor-pointer transition-all ${
                    aiAction === m.id
                      ? 'bg-sky-500/20 border-sky-400 text-white'
                      : 'glass-subpanel border-[var(--theme-border)] text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {aiAction === 'compare' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Compare against:</label>
                <select
                  value={compareTechId}
                  onChange={(e) => setCompareTechId(e.target.value)}
                  className="w-full glass-input rounded-xl px-3 py-2 text-xs text-white"
                >
                  {FUTURE_TECHNOLOGIES.filter((t) => t.id !== tech.id).map((other) => (
                    <option key={other.id} value={other.id} className="bg-slate-900">
                      {other.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {aiAction === 'debug_exercise' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Paste your code or exercise attempt:</label>
                <textarea
                  rows={4}
                  value={exerciseCodeInput}
                  onChange={(e) => setExerciseCodeInput(e.target.value)}
                  className="w-full glass-input rounded-xl p-2.5 text-xs font-mono text-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Optional custom prompt / doubt
              </label>
              <textarea
                rows={2}
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                placeholder={`Ask anything about ${tech.title}...`}
                className="w-full glass-input rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => handleRunAssistant()}
              className="theme-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60"
            >
              {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{aiLoading ? 'Generating Response...' : 'Ask AI Mentor'}</span>
            </button>

            {aiError && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-950/30 p-3 text-xs text-rose-200">
                {aiError}
              </div>
            )}

            {aiResponse && (
              <div className="glass-subpanel rounded-xl p-4 space-y-3 overflow-y-auto max-h-[460px]">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-2">
                  <span className="text-[11px] font-mono text-slate-400">
                    {aiResponse.provider?.toUpperCase()} {aiResponse.fallbackUsed ? '(Fallback)' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveAiToMainNotes}
                    className="text-xs text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save to Notes</span>
                  </button>
                </div>
                <MarkdownRenderer content={aiResponse.replyMarkdown} />
                {aiResponse.keyTakeaways.length > 0 && (
                  <div className="pt-2 border-t border-[var(--theme-border)] text-xs text-slate-300 space-y-1">
                    <div className="font-semibold text-white">Key Takeaways:</div>
                    {aiResponse.keyTakeaways.map((kt, i) => (
                      <div key={i}>• {kt}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
