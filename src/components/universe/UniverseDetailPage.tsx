import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  ExternalLink,
  FileText,
  FlaskConical,
  FolderKanban,
  Layers,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  UNIVERSE_CATALOG_MAP,
  getNextStepRecommendations,
} from '../../data/universe/catalogIndex';
import {
  IMPLEMENTATION_STATUS_META,
  MATURITY_META_MAP,
  UNIVERSE_DOMAIN_MAP,
} from '../../data/universe/domains';
import {
  UniverseAssistantAction,
  askUniverseAssistant,
  hydrateUniverseTechnology,
} from '../../services/geminiClient';
import { UniverseTechnology } from '../../types/academy';
import { useAcademy } from '../../context/AcademyContext';
import { useLanguage } from '../../context/LanguageContext';
import { BilingualLearningBar } from '../BilingualLearningBar';
import { MarkdownRenderer } from '../MarkdownRenderer';
import { UniverseLabsPanel } from './UniverseLabsPanel';

type DetailTabId =
  | 'overview'
  | 'architecture'
  | 'curriculum'
  | 'lab'
  | 'projects'
  | 'research'
  | 'quiz'
  | 'assistant';

export const UniverseDetailPage: React.FC<{
  tech: UniverseTechnology;
  onBack: () => void;
}> = ({ tech, onBack }) => {
  const {
    futureTechProgress,
    toggleFutureTechLesson,
    toggleFutureTechProjectStep,
    recordFutureTechAssessment,
    saveFutureTechNotes,
    saveNoteRecord,
    isBookmarked,
    toggleItemBookmark,
    customLearningPaths,
    updateCustomPath,
    registerHydratedTechnology,
    openUniverseTech,
    learnerMemory,
    notify,
  } = useAcademy();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<DetailTabId>('overview');
  const [selectedStageIdx, setSelectedStageIdx] = useState(0);
  const [flippedFlashcards, setFlippedFlashcards] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [notesDraft, setNotesDraft] = useState(futureTechProgress[tech.id]?.notes || '');
  const [savingNotes, setSavingNotes] = useState(false);

  // Enrichment state
  const [enriching, setEnriching] = useState(false);
  const [selectedPathId, setSelectedPathId] = useState('');

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // AI Assistant state
  const [assistantMode, setAssistantMode] = useState<UniverseAssistantAction>('ask');
  const [assistantPrompt, setAssistantPrompt] = useState('');
  const [compareTarget, setCompareTarget] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantReply, setAssistantReply] = useState<{
    replyMarkdown: string;
    keyTakeaways: string[];
    suggestedNextAction: string;
    provider?: string;
  } | null>(null);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [translatedOverview, setTranslatedOverview] = useState<{
    techId: string;
    data: {
      simpleExplanation: string;
      technicalDefinition: string;
      howItWorks: string;
      historyAndEvolution: string;
      whyItMatters: string;
    };
    mode: 'translate' | 'bilingual';
    fromCache: boolean;
  } | null>(null);

  const progress = futureTechProgress[tech.id];
  const completedStageIds = progress?.completedLessonIds || [];
  const completedProjectSteps = progress?.completedProjectSteps || [];
  const bookmarked = isBookmarked('technology', tech.id);

  const domain = UNIVERSE_DOMAIN_MAP[tech.domainId];
  const subcategory = domain?.subcategories.find((s) => s.id === tech.subcategoryId);
  const maturity = MATURITY_META_MAP[tech.maturityLevel];
  const implStatus = IMPLEMENTATION_STATUS_META[tech.implementationStatus];

  const relatedEntries = useMemo(() => {
    const direct = tech.relatedTechIds
      .map((id) => UNIVERSE_CATALOG_MAP[id])
      .filter(Boolean);
    if (direct.length >= 2) return direct;
    return getNextStepRecommendations([tech.id], 4);
  }, [tech.id, tech.relatedTechIds]);

  const handleEnrichLive = async () => {
    setEnriching(true);
    try {
      const res = await hydrateUniverseTechnology({
        techId: tech.id,
        topicTitle: tech.title,
        domainId: tech.domainId,
        subcategoryId: tech.subcategoryId,
      });
      registerHydratedTechnology(res.technology);
      notify(`Deep-enriched "${tech.title}" via live Wikipedia & OpenAlex references.`, 'success');
    } catch (err) {
      notify((err as Error).message || 'Live enrichment failed.', 'error');
    } finally {
      setEnriching(false);
    }
  };

  const handleSaveNotesToTech = async () => {
    setSavingNotes(true);
    try {
      await saveFutureTechNotes(tech.id, notesDraft);
    } finally {
      setSavingNotes(false);
    }
  };

  const handleExportToNotebook = async () => {
    const md = `# ${tech.title} (${domain?.title || tech.domainId})\n\n**Maturity:** ${maturity.label} · **Implementation:** ${implStatus.label}\n\n## Overview\n${tech.simpleExplanation}\n\n## Technical Definition\n${tech.technicalDefinition}\n\n## How It Works\n${tech.howItWorks}\n\n## Advantages\n${tech.advantages.map((a) => `- ${a}`).join('\n')}\n\n## Limitations\n${tech.limitations.map((l) => `- ${l}`).join('\n')}\n\n${notesDraft ? `## Personal Study Notes\n${notesDraft}` : ''}`;
    await saveNoteRecord({
      title: `Tech Guide: ${tech.title}`,
      content: md,
      topic: tech.title,
      sourceType: 'manual',
      tags: ['technology-universe', tech.domainId],
    });
    notify(`Saved "${tech.title}" study guide into Notes & Studio.`, 'success');
  };

  const handleAddToCustomPath = async (pathId: string) => {
    setSelectedPathId(pathId);
    if (!pathId) return;
    const p = customLearningPaths.find((item) => item.id === pathId);
    if (!p) return;
    if (p.techIds.includes(tech.id)) {
      notify(`"${tech.title}" is already inside "${p.title}".`, 'info');
      return;
    }
    await updateCustomPath(pathId, { techIds: [...p.techIds, tech.id] });
  };

  const handleSubmitQuiz = async () => {
    const total = tech.assessment.length;
    if (total === 0) return;
    const correct = tech.assessment.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    const score = Math.round((correct / total) * 100);
    setQuizSubmitted(true);
    await recordFutureTechAssessment(tech.id, score);
  };

  const handleRunAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssistantLoading(true);
    setAssistantError(null);
    try {
      const res = await askUniverseAssistant({
        techTitle: tech.title,
        domainTitle: domain?.title || tech.domainId,
        maturityLabel: `${maturity.label} (${implStatus.label})`,
        overview: `${tech.simpleExplanation} ${tech.howItWorks}`.slice(0, 1800),
        actionMode: assistantMode,
        userPrompt: assistantPrompt.trim(),
        compareTargetTitle: compareTarget.trim(),
        learnerLevel: learnerMemory?.learningLevel || 'intermediate',
        userNotes: notesDraft,
      });
      setAssistantReply(res);
    } catch (err) {
      setAssistantError((err as Error).message || 'Assistant failed.');
    } finally {
      setAssistantLoading(false);
    }
  };

  const currentStage = tech.learningStages[selectedStageIdx] || tech.learningStages[0];

  const TABS: { id: DetailTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: t('universe.tabOverview'), icon: BookOpen },
    { id: 'architecture', label: t('universe.tabArchitecture'), icon: Layers },
    { id: 'curriculum', label: t('universe.tabCurriculum', { done: completedStageIds.length, total: tech.learningStages.length }), icon: ClipboardCheck },
    { id: 'lab', label: t('universe.tabLab'), icon: FlaskConical },
    { id: 'projects', label: t('universe.tabProjects', { count: tech.projects.length }), icon: FolderKanban },
    { id: 'research', label: t('universe.tabResearch'), icon: FileText },
    { id: 'quiz', label: t('universe.tabQuiz'), icon: CheckCircle2 },
    { id: 'assistant', label: t('universe.tabAssistant'), icon: Bot },
  ];

  return (
    <div className="space-y-5">
      {/* Header Panel */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('universe.backToUniverse')}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {tech.sourceOrigin !== 'curated' && (
              <button
                type="button"
                disabled={enriching}
                onClick={handleEnrichLive}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-subpanel text-xs text-sky-300 hover:text-white cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${enriching ? 'animate-spin' : ''}`} />
                <span>{enriching ? t('universe.enrichingLive') : t('universe.deepEnrichLive')}</span>
              </button>
            )}

            {customLearningPaths.length > 0 && (
              <select
                value={selectedPathId}
                onChange={(e) => handleAddToCustomPath(e.target.value)}
                className="glass-input rounded-xl px-2.5 py-1.5 text-xs text-slate-200 cursor-pointer"
              >
                <option value="">+ Add to Path</option>
                {customLearningPaths.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={handleExportToNotebook}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-subpanel text-xs text-slate-200 hover:text-white cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t('universe.saveGuideNotes')}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                toggleItemBookmark({
                  targetType: 'technology',
                  targetId: tech.id,
                  title: tech.title,
                  phaseId: tech.domainId,
                })
              }
              className={`p-2 rounded-xl glass-subpanel cursor-pointer ${
                bookmarked ? 'text-amber-300' : 'text-slate-400 hover:text-white'
              }`}
              title={bookmarked ? 'Bookmarked' : 'Bookmark technology'}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono">
            <span className="text-slate-400">
              Domain {domain?.number}: {domain?.title}
              {subcategory ? ` · ${subcategory.title}` : ''}
            </span>
            <span className="text-slate-600">·</span>
            <span className={maturity.toneClass}>{maturity.label}</span>
            <span className="text-slate-600">·</span>
            <span className={implStatus.toneClass}>{implStatus.label}</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400 tabular-nums">Verified {tech.lastVerified}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-display font-semibold text-white">{tech.title}</h1>
          <p className="text-sm text-slate-300 max-w-4xl">{tech.tagline}</p>

          {tech.uncertaintyNotice && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-3.5 py-2 text-xs text-amber-200">
              {tech.uncertaintyNotice}
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--theme-border)]">
          {TABS.map((tabItem) => {
            const Icon = tabItem.icon;
            const active = activeTab === tabItem.id;
            return (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => setActiveTab(tabItem.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  active ? 'theme-btn-primary shadow-md' : 'glass-subpanel text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tabItem.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW & HISTORY */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <BilingualLearningBar
            cacheId={`universe_overview_${tech.id}`}
            domainHint={`${tech.title} (${domain?.title || tech.domainId})`}
            sourcePayload={{
              simpleExplanation: tech.simpleExplanation,
              technicalDefinition: tech.technicalDefinition,
              howItWorks: tech.howItWorks,
              historyAndEvolution: tech.historyAndEvolution,
              whyItMatters: tech.whyItMatters,
            }}
            isTranslated={translatedOverview?.techId === tech.id}
            translatedMode={translatedOverview?.techId === tech.id ? translatedOverview.mode : null}
            fromCache={translatedOverview?.techId === tech.id ? translatedOverview.fromCache : false}
            onTranslated={(data, mode, fromCache) =>
              setTranslatedOverview({ techId: tech.id, data, mode, fromCache })
            }
            onShowOriginal={() => setTranslatedOverview(null)}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-4">
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-sky-300 mb-1.5">
                    {t('universe.simpleExplanation')}
                  </h3>
                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                    {translatedOverview?.techId === tech.id
                      ? translatedOverview.data.simpleExplanation
                      : tech.simpleExplanation}
                  </p>
                </div>
                <div className="border-t border-[var(--theme-border)] pt-4">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-violet-300 mb-1.5">
                    {t('universe.technicalDefinition')}
                  </h3>
                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                    {translatedOverview?.techId === tech.id
                      ? translatedOverview.data.technicalDefinition
                      : tech.technicalDefinition}
                  </p>
                </div>
                <div className="border-t border-[var(--theme-border)] pt-4">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-300 mb-1.5">
                    {t('universe.howItWorks')}
                  </h3>
                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                    {translatedOverview?.techId === tech.id
                      ? translatedOverview.data.howItWorks
                      : tech.howItWorks}
                  </p>
                </div>
                <div className="border-t border-[var(--theme-border)] pt-4">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-amber-300 mb-1.5">
                    {t('universe.historyEvolution')}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {translatedOverview?.techId === tech.id
                      ? translatedOverview.data.historyAndEvolution
                      : tech.historyAndEvolution}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">{tech.maturitySummary}</p>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-display font-semibold text-white">Key Engineering Components</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tech.importantComponents.map((c, idx) => (
                    <div key={idx} className="glass-subpanel rounded-xl p-3.5 space-y-1">
                      <div className="text-xs font-mono text-sky-300">{c.role}</div>
                      <div className="text-sm font-semibold text-white">{c.name}</div>
                      <p className="text-xs text-slate-300 leading-relaxed">{c.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="glass-panel rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-display font-semibold text-white">{t('universe.whyItMatters')}</h3>
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {translatedOverview?.techId === tech.id
                    ? translatedOverview.data.whyItMatters
                    : tech.whyItMatters}
                </p>
              <div className="border-t border-[var(--theme-border)] pt-3">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">Prerequisites</div>
                <ul className="space-y-1 text-xs text-slate-200">
                  {tech.prerequisites.map((p, i) => (
                    <li key={i}>· {p}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-[var(--theme-border)] pt-3">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">Skills Gained</div>
                <div className="text-xs text-sky-300">{tech.skillsGained.join(' · ')}</div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">Connected Technologies</h3>
              <div className="space-y-2">
                {relatedEntries.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => openUniverseTech(rel.id)}
                    className="w-full glass-subpanel rounded-xl p-3 text-left hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-medium text-white">{rel.title}</div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {UNIVERSE_DOMAIN_MAP[rel.domainId]?.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ARCHITECTURE & STACK */}
      {activeTab === 'architecture' && (
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="text-base font-display font-semibold text-white">{tech.architectureDiagram.title}</h3>
              <p className="text-xs text-slate-400">{tech.architectureDiagram.caption}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {tech.architectureDiagram.nodes.map((node) => (
                <div key={node.id} className="glass-subpanel rounded-xl p-4 space-y-1.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
                    Layer: {node.layer}
                  </div>
                  <div className="text-sm font-semibold text-white">{node.label}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{node.role}</p>
                </div>
              ))}
            </div>
            <div className="glass-subpanel rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">System Data & Control Flow</div>
              {tech.architectureDiagram.flowSteps.map((step, i) => (
                <div key={i} className="text-xs text-slate-200 leading-relaxed">
                  {step}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-display font-semibold text-emerald-300">Strengths & Advantages</h3>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {tech.advantages.map((a, i) => (
                  <li key={i}>+ {a}</li>
                ))}
              </ul>
              <h3 className="text-sm font-display font-semibold text-amber-300 pt-2">Limitations & Boundaries</h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {tech.limitations.map((l, i) => (
                  <li key={i}>− {l}</li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">Tools, Frameworks & Adoption</h3>
              <div className="space-y-2">
                {tech.toolsAndFrameworks.map((tool, i) => (
                  <a
                    key={i}
                    href={tool.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 glass-subpanel rounded-xl p-3 hover:bg-white/5"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">{tool.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {tool.role} · {tool.licenseOrType}
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  </a>
                ))}
              </div>
              {tech.industryAdoption.map((ind, i) => (
                <div key={i} className="glass-subpanel rounded-xl p-3 text-xs space-y-0.5">
                  <div className="font-semibold text-white">{ind.sector}</div>
                  <div className="text-slate-300">{ind.scenario}</div>
                  <div className="text-emerald-300">Impact: {ind.impact}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 9-STAGE LEARNING CURRICULUM */}
      {activeTab === 'curriculum' && currentStage && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 glass-panel rounded-2xl p-3 space-y-1.5 h-fit">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400 px-2 py-1">
              9-Stage Mastery Ladder
            </div>
            {tech.learningStages.map((st, idx) => {
              const done = completedStageIds.includes(st.id);
              const active = idx === selectedStageIdx;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStageIdx(idx)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active ? 'theme-btn-primary' : 'glass-subpanel text-slate-300 hover:text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono opacity-80">
                      {idx + 1}. {st.stage} · {st.level}
                    </div>
                    <div className="text-xs font-medium truncate">{st.title}</div>
                  </div>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--theme-border)] pb-3">
              <div>
                <div className="text-xs font-mono text-sky-300">
                  Stage {selectedStageIdx + 1} · {currentStage.stage} · {currentStage.level} ·{' '}
                  <span className="tabular-nums">{currentStage.durationMinutes} min</span>
                </div>
                <h3 className="text-lg font-display font-semibold text-white mt-0.5">{currentStage.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => toggleFutureTechLesson(tech.id, currentStage.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                  completedStageIds.includes(currentStage.id)
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/35'
                    : 'theme-btn-primary'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {completedStageIds.includes(currentStage.id) ? 'Stage Completed' : 'Mark Stage Complete'}
                </span>
              </button>
            </div>

            <MarkdownRenderer content={currentStage.explanationMarkdown} />

            {currentStage.codeExample && (
              <div className="glass-subpanel rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono text-sky-300">
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Reference Code ({currentStage.codeExample.language})</span>
                </div>
                <pre className="text-xs font-mono text-slate-100 bg-black/35 rounded-lg p-3 overflow-x-auto">
                  {currentStage.codeExample.code}
                </pre>
                <p className="text-xs text-slate-400">{currentStage.codeExample.explanation}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="glass-subpanel rounded-xl p-4 space-y-2">
                <div className="text-xs font-mono uppercase text-amber-300">Active Exercise</div>
                <p className="text-xs text-slate-200 leading-relaxed">{currentStage.exercise.prompt}</p>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedSolutions((p) => ({ ...p, [currentStage.id]: !p[currentStage.id] }))
                  }
                  className="text-xs text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  {revealedSolutions[currentStage.id] ? 'Hide Solution' : 'Reveal Hint & Solution'}
                </button>
                {revealedSolutions[currentStage.id] && (
                  <div className="text-xs text-slate-300 bg-black/25 rounded-lg p-2.5 space-y-1">
                    <div className="text-amber-300">Hint: {currentStage.exercise.hint}</div>
                    <div>Solution: {currentStage.exercise.solution}</div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setFlippedFlashcards((p) => ({ ...p, [currentStage.id]: !p[currentStage.id] }))
                }
                className="glass-subpanel rounded-xl p-4 text-left flex flex-col justify-between gap-2 hover:bg-white/5 cursor-pointer"
              >
                <div className="text-xs font-mono uppercase text-violet-300">
                  Flashcard ({flippedFlashcards[currentStage.id] ? 'Answer' : 'Prompt — Click to Flip'})
                </div>
                <p className="text-xs text-white leading-relaxed">
                  {flippedFlashcards[currentStage.id]
                    ? currentStage.flashcard.back
                    : currentStage.flashcard.front}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: INTERACTIVE ENGINEERING LAB */}
      {activeTab === 'lab' && (
        <UniverseLabsPanel
          initialLabType={tech.lab.type}
          techTitle={tech.title}
          starterPrompt={tech.lab.starterPrompt}
          limitationNotice={tech.lab.limitationNotice}
          allowSwitch={false}
        />
      )}

      {/* TAB 5: PRACTICAL PROJECTS */}
      {activeTab === 'projects' && (
        <div className="space-y-4">
          {tech.projects.map((proj) => {
            const prefix = `${proj.id}:`;
            const totalSteps = proj.implementationSteps.length;
            const doneCount = completedProjectSteps.filter((s) => s.startsWith(prefix)).length;
            return (
              <div key={proj.id} className="glass-panel rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-sky-300">{proj.level} Tier Project</div>
                    <h3 className="text-base font-display font-semibold text-white">{proj.title}</h3>
                  </div>
                  <span className="text-xs font-mono text-emerald-300 tabular-nums">
                    {doneCount}/{totalSteps} steps completed
                  </span>
                </div>
                <p className="text-xs text-slate-300">{proj.objective}</p>
                <div className="text-xs text-slate-400">Architecture: {proj.architecture}</div>

                <div className="space-y-1.5">
                  {proj.implementationSteps.map((step, sIdx) => {
                    const key = `${proj.id}:s${sIdx}`;
                    const checked = completedProjectSteps.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleFutureTechProjectStep(tech.id, proj.id, key, totalSteps)}
                        className="w-full text-left glass-subpanel rounded-xl px-3 py-2 flex items-center gap-2.5 text-xs hover:bg-white/5 cursor-pointer"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${checked ? 'text-emerald-400' : 'text-slate-500'}`}
                        />
                        <span className={checked ? 'line-through text-slate-400' : 'text-slate-200'}>
                          {step}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {proj.codeSnippet && (
                  <pre className="text-xs font-mono text-slate-200 bg-black/35 rounded-xl p-3 overflow-x-auto">
                    {proj.codeSnippet}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 6: PAPERS, DOCS, CAREERS & NOTES */}
      {activeTab === 'research' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-4">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">Verified Documentation & Papers</h3>
              {tech.officialDocs.map((doc, i) => (
                <a
                  key={i}
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 glass-subpanel rounded-xl p-3 hover:bg-white/5"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{doc.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {doc.publisher} · {doc.publishedOrUpdated} · {doc.note}
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                </a>
              ))}
              {tech.researchPapers.map((paper, i) => (
                <a
                  key={i}
                  href={paper.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block glass-subpanel rounded-xl p-3 hover:bg-white/5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{paper.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {paper.authorsOrVenue} · {paper.year}
                  </div>
                  <div className="text-[11px] text-amber-300">{paper.claimVsResultNote}</div>
                </a>
              ))}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-300" />
                <h3 className="text-sm font-display font-semibold text-white">Career Paths & Video Queries</h3>
              </div>
              {tech.careerOpportunities.map((c, i) => (
                <div key={i} className="glass-subpanel rounded-xl p-3 text-xs space-y-0.5">
                  <div className="font-semibold text-white">{c.role}</div>
                  <div className="text-slate-300">{c.focus}</div>
                  <div className="text-sky-300">{c.demandNote}</div>
                </div>
              ))}
              {tech.youtubeResources.map((yt, i) => (
                <a
                  key={i}
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(yt.searchQuery)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 glass-subpanel rounded-xl p-3 text-xs hover:bg-white/5"
                >
                  <div>
                    <div className="font-semibold text-white">{yt.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {yt.channel} · {yt.difficulty} · {yt.note}
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="text-sm font-display font-semibold text-white">Personal Study Notes for {tech.title}</h3>
            <textarea
              rows={10}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Capture formulas, architecture notes, and questions here (synced cleanly to Firestore)..."
              className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
            <button
              type="button"
              disabled={savingNotes}
              onClick={handleSaveNotesToTech}
              className="w-full theme-btn-primary py-2 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60"
            >
              {savingNotes ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 7: KNOWLEDGE ASSESSMENT */}
      {activeTab === 'quiz' && (
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-display font-semibold text-white">
              Knowledge Assessment ({tech.assessment.length} Questions)
            </h3>
            {progress?.bestAssessmentScore ? (
              <span className="text-xs font-mono text-emerald-300 tabular-nums">
                Best Recorded Score: {progress.bestAssessmentScore}%
              </span>
            ) : null}
          </div>

          <div className="space-y-4">
            {tech.assessment.map((q, qIdx) => {
              const chosen = quizAnswers[q.id];
              return (
                <div key={q.id} className="glass-subpanel rounded-xl p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-white">
                    {qIdx + 1}. {q.question}
                  </div>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oIdx) => {
                      const isChosen = chosen === oIdx;
                      const isCorrect = q.correctIndex === oIdx;
                      let stateCls = 'bg-white/5 text-slate-200 hover:bg-white/10';
                      if (quizSubmitted) {
                        if (isCorrect) stateCls = 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200';
                        else if (isChosen) stateCls = 'bg-rose-500/20 border-rose-500/40 text-rose-200';
                      } else if (isChosen) {
                        stateCls = 'bg-sky-500/20 border-sky-400/50 text-white';
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                          className={`w-full text-left px-3 py-2 rounded-lg border border-transparent text-xs transition-colors cursor-pointer ${stateCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div className="text-xs text-slate-300 pt-1">{q.explanation}</div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {!quizSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="theme-btn-primary px-5 py-2.5 rounded-xl text-xs font-medium cursor-pointer"
              >
                Submit Assessment
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="px-4 py-2 rounded-xl glass-subpanel text-xs text-slate-200 hover:text-white cursor-pointer"
              >
                Retake Quiz
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 8: MULTI-DOMAIN AI ASSISTANT */}
      {activeTab === 'assistant' && (
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-display font-semibold text-white">
                Universal Technology Assistant — {tech.title}
              </h3>
              <p className="text-xs text-slate-400">
                Ask deep architecture questions, compare competing stacks, simplify papers, or generate runnable study notes.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['ask', 'Explain / Ask'],
                ['compare', 'Compare'],
                ['architecture', 'Design Architecture'],
                ['generate_code', 'Generate Code'],
                ['simplify_paper', 'Simplify Theory'],
                ['roadmap', 'Learning Roadmap'],
                ['project_guidance', 'Project Guide'],
                ['study_notes', 'Study Notes'],
              ] as [UniverseAssistantAction, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setAssistantMode(id)}
                className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${
                  assistantMode === id ? 'theme-btn-primary' : 'glass-subpanel text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleRunAssistant} className="space-y-3">
            {assistantMode === 'compare' && (
              <input
                type="text"
                value={compareTarget}
                onChange={(e) => setCompareTarget(e.target.value)}
                placeholder={`Compare ${tech.title} against... (e.g., Paxos, FPGAs, LFP Batteries)`}
                className="w-full glass-input rounded-xl px-3 py-2 text-xs text-white"
              />
            )}
            <textarea
              rows={3}
              value={assistantPrompt}
              onChange={(e) => setAssistantPrompt(e.target.value)}
              placeholder={`Ask anything about ${tech.title} (${domain?.title})...`}
              className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={assistantLoading}
                className="theme-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60"
              >
                <Sparkles className={`w-3.5 h-3.5 ${assistantLoading ? 'animate-spin' : ''}`} />
                <span>{assistantLoading ? 'Thinking...' : 'Run Assistant'}</span>
              </button>
            </div>
          </form>

          {assistantError && <div className="text-xs text-rose-300">{assistantError}</div>}

          {assistantReply && (
            <div className="glass-subpanel rounded-2xl p-4 space-y-3">
              <MarkdownRenderer content={assistantReply.replyMarkdown} />
              {assistantReply.keyTakeaways.length > 0 && (
                <div className="border-t border-[var(--theme-border)] pt-3 space-y-1 text-xs">
                  <div className="font-mono uppercase text-sky-300">Key Takeaways</div>
                  {assistantReply.keyTakeaways.map((k, i) => (
                    <div key={i} className="text-slate-200">
                      · {k}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    await saveNoteRecord({
                      title: `${tech.title}: ${assistantMode}`,
                      content: assistantReply.replyMarkdown,
                      topic: tech.title,
                      sourceType: 'ai_explanation',
                      tags: ['technology-universe', tech.domainId],
                    });
                    notify('Assistant explanation saved to Notes & Studio.', 'success');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel text-xs text-sky-300 hover:text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save to Notes</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
