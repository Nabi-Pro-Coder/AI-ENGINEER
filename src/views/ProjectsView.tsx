import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Circle,
  Code2,
  FolderKanban,
  GitBranch,
  Layers,
  Loader2,
  Rocket,
  Save,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ACADEMY_PROJECTS } from '../data/projects';
import { PHASE_MAP, SKILL_DEFINITIONS } from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { BilingualLearningBar } from '../components/BilingualLearningBar';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import {
  askProjectMentor,
  ProjectHelpLevel,
  ProjectMentorResponse,
} from '../services/geminiClient';

const HELP_LEVELS: { id: ProjectHelpLevel; label: string; desc: string }[] = [
  { id: 'hint', label: '1 · Hint', desc: 'Small directional clue' },
  { id: 'concept', label: '2 · Concept', desc: 'Underlying idea explained' },
  { id: 'pseudocode', label: '3 · Pseudocode', desc: 'Step-by-step logic outline' },
  { id: 'code_review', label: '4 · Code Review', desc: 'Critique your snippet' },
  { id: 'partial_code', label: '5 · Partial Code', desc: 'Skeleton with blanks' },
  { id: 'full_solution', label: '6 · Full Solution', desc: 'Complete reference build' },
];

interface ReadinessChecklistState {
  gitInitialized: boolean;
  readmeDocumented: boolean;
  testsVerified: boolean;
  envSecured: boolean;
  deployReady: boolean;
}

const DEFAULT_READINESS: ReadinessChecklistState = {
  gitInitialized: false,
  readmeDocumented: false,
  testsVerified: false,
  envSecured: false,
  deployReady: false,
};

export const ProjectsView: React.FC = () => {
  const {
    selectedProjectId,
    openProject,
    userProjects,
    updateProjectProgress,
    isBookmarked,
    toggleItemBookmark,
    openTutorWithPrompt,
    saveNoteRecord,
    notify,
  } = useAcademy();
  const { t } = useLanguage();

  const [statusFilter, setStatusFilter] = useState<
    'all' | 'not_started' | 'in_progress' | 'completed'
  >('all');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');

  const filteredProjects = useMemo(
    () =>
      ACADEMY_PROJECTS.filter((p) => {
        const recStatus = userProjects[p.id]?.status || 'not_started';
        const statusOk = statusFilter === 'all' || recStatus === statusFilter;
        const phaseOk = phaseFilter === 'all' || p.phaseId === phaseFilter;
        return statusOk && phaseOk;
      }),
    [userProjects, statusFilter, phaseFilter]
  );

  const activeProject = useMemo(
    () =>
      ACADEMY_PROJECTS.find((p) => p.id === selectedProjectId) ||
      filteredProjects[0] ||
      ACADEMY_PROJECTS[0],
    [selectedProjectId, filteredProjects]
  );

  const [translatedProject, setTranslatedProject] = useState<{
    data: { goal: string; architecture: string };
    mode: 'translate' | 'bilingual';
    fromCache: boolean;
  } | null>(null);

  const sourceProjectPayload = useMemo(
    () => ({
      goal: activeProject.goal,
      architecture: activeProject.architecture,
    }),
    [activeProject.goal, activeProject.architecture]
  );

  const displayedGoal = translatedProject
    ? translatedProject.data.goal
    : activeProject.goal;

  const displayedArchitecture = translatedProject
    ? translatedProject.data.architecture
    : activeProject.architecture;

  const projRecord = userProjects[activeProject.id];
  const currentStatus = projRecord?.status || 'not_started';
  const completedSteps = projRecord?.completedSteps || [];
  const [projectNotes, setProjectNotes] = useState(projRecord?.notes || '');

  // Per-project engineering readiness checklist persisted locally
  const [readiness, setReadiness] = useState<ReadinessChecklistState>(DEFAULT_READINESS);

  // AI Project Mentor state
  const [helpLevel, setHelpLevel] = useState<ProjectHelpLevel>('hint');
  const [mentorQuestion, setMentorQuestion] = useState('');
  const [mentorCodeSnippet, setMentorCodeSnippet] = useState('');
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorReply, setMentorReply] = useState<ProjectMentorResponse | null>(null);

  useEffect(() => {
    setProjectNotes(userProjects[activeProject.id]?.notes || '');
    setMentorReply(null);
    setMentorQuestion('');
    setMentorCodeSnippet('');
    setTranslatedProject(null);
    try {
      const saved = localStorage.getItem(`academy_proj_readiness_${activeProject.id}`);
      if (saved) {
        setReadiness({ ...DEFAULT_READINESS, ...JSON.parse(saved) });
      } else {
        setReadiness(DEFAULT_READINESS);
      }
    } catch {
      setReadiness(DEFAULT_READINESS);
    }
  }, [activeProject.id, userProjects]);

  const toggleReadinessKey = (key: keyof ReadinessChecklistState) => {
    setReadiness((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(`academy_proj_readiness_${activeProject.id}`, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const portfolioReadinessPercent = useMemo(() => {
    const stepRatio =
      activeProject.steps.length > 0 ? completedSteps.length / activeProject.steps.length : 0;
    const stepScore = stepRatio * 45;
    const notesScore = projectNotes.trim().length >= 30 ? 15 : projectNotes.trim().length > 0 ? 7 : 0;
    const checkCount = Object.values(readiness).filter(Boolean).length;
    const checkScore = (checkCount / 5) * 25;
    const statusScore =
      currentStatus === 'completed' ? 15 : currentStatus === 'in_progress' ? 5 : 0;
    return Math.min(100, Math.round(stepScore + notesScore + checkScore + statusScore));
  }, [activeProject.steps.length, completedSteps.length, projectNotes, readiness, currentStatus]);

  const handleToggleStep = async (stepId: string) => {
    const exists = completedSteps.includes(stepId);
    const nextSteps = exists
      ? completedSteps.filter((id) => id !== stepId)
      : [...completedSteps, stepId];
    const nextStatus =
      nextSteps.length === activeProject.steps.length
        ? 'completed'
        : nextSteps.length > 0
        ? 'in_progress'
        : currentStatus;
    await updateProjectProgress(activeProject.id, {
      status: nextStatus,
      completedSteps: nextSteps,
      notes: projectNotes,
    });
  };

  const handleStatusChange = async (status: 'not_started' | 'in_progress' | 'completed') => {
    await updateProjectProgress(activeProject.id, {
      status,
      completedSteps,
      notes: projectNotes,
    });
  };

  const handleSaveProjectNotes = async () => {
    await updateProjectProgress(activeProject.id, {
      status: currentStatus,
      completedSteps,
      notes: projectNotes,
    });
    notify('Project notes saved.', 'success');
  };

  const handleAskMentor = async () => {
    if (!mentorQuestion.trim() && helpLevel !== 'code_review') {
      notify('Enter what you need help with on this project.', 'info');
      return;
    }
    setMentorLoading(true);
    try {
      const resp = await askProjectMentor({
        projectTitle: activeProject.title,
        projectGoal: activeProject.goal,
        architecture: activeProject.architecture,
        requirements: activeProject.requirements,
        helpLevel,
        userPrompt:
          mentorQuestion.trim() ||
          `Please review my current code/notes for ${activeProject.title}.`,
        userCodeOrNotes: [mentorCodeSnippet.trim(), projectNotes.trim()].filter(Boolean).join('\n\n'),
      });
      setMentorReply(resp);
    } catch (err) {
      notify((err as Error).message || 'AI Project Mentor failed to respond.', 'error');
    } finally {
      setMentorLoading(false);
    }
  };

  const handleSaveMentorToNotes = async () => {
    if (!mentorReply) return;
    await saveNoteRecord({
      title: `Project Mentor · ${activeProject.title}`,
      content: `${mentorReply.guidanceMarkdown}\n\n**Next Action:** ${mentorReply.nextActionItem}\n\n**Portfolio Tip:** ${mentorReply.portfolioTip}`,
      projectId: activeProject.id,
      sourceType: 'ai_explanation',
      tags: ['project-mentor', activeProject.phaseId],
    });
  };

  const bookmarked = isBookmarked('project', activeProject.id);
  const phaseNum = PHASE_MAP[activeProject.phaseId]?.number || 1;
  const slugName = activeProject.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Project Catalog */}
      <aside className="lg:col-span-4 glass-panel rounded-2xl p-4 space-y-4 h-fit">
        <div>
          <h1 className="text-base font-display font-bold text-white flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-violet-400" />
            {t('projects.catalogTitle')} ({ACADEMY_PROJECTS.length})
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {t('projects.catalogSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as 'all' | 'not_started' | 'in_progress' | 'completed'
              )
            }
            className="rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-xs text-white"
          >
            <option value="all">{t('projects.allStatuses')}</option>
            <option value="not_started">{t('projects.notStarted')}</option>
            <option value="in_progress">{t('projects.inProgress')}</option>
            <option value="completed">{t('projects.completed')}</option>
          </select>

          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value)}
            className="rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-xs text-white"
          >
            <option value="all">All Phases</option>
            {Object.values(PHASE_MAP).map((ph) => (
              <option key={ph.id} value={ph.id}>
                Phase {ph.number}
              </option>
            ))}
          </select>
        </div>

        <div className="max-h-[65vh] overflow-y-auto space-y-1.5 pr-1">
          {filteredProjects.map((proj) => {
            const rec = userProjects[proj.id];
            const status = rec?.status || 'not_started';
            const selected = proj.id === activeProject.id;

            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => openProject(proj.id)}
                className={`w-full p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  selected
                    ? 'bg-sky-500/15 border-sky-500/35'
                    : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white truncate">{proj.title}</span>
                  {status === 'completed' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : status === 'in_progress' ? (
                    <span className="text-[10px] font-mono text-sky-400 shrink-0">Active</span>
                  ) : null}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Phase {PHASE_MAP[proj.phaseId]?.number} · {proj.difficulty}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right Project Detail Workspace */}
      <section className="lg:col-span-8 space-y-5">
        <div className="glass-panel-elevated rounded-2xl p-6 space-y-4">
          <BilingualLearningBar
            compact
            cacheId={`project-${activeProject.id}`}
            domainHint={`AI Engineering Portfolio Project: ${activeProject.title}`}
            sourcePayload={sourceProjectPayload}
            isTranslated={Boolean(translatedProject)}
            translatedMode={translatedProject?.mode || null}
            fromCache={Boolean(translatedProject?.fromCache)}
            onTranslated={(result, mode, fromCache) =>
              setTranslatedProject({ data: result, mode, fromCache })
            }
            onShowOriginal={() => setTranslatedProject(null)}
          />

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono uppercase tracking-wider text-violet-300">
                Phase {phaseNum}: {PHASE_MAP[activeProject.phaseId]?.title} ·{' '}
                {activeProject.difficulty}
              </div>
              <h2 className="text-2xl font-display font-bold text-white">{activeProject.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed pt-1">{displayedGoal}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleItemBookmark({
                    targetType: 'project',
                    targetId: activeProject.id,
                    title: activeProject.title,
                    phaseId: activeProject.phaseId,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                  bookmarked
                    ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                {bookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>

              <button
                type="button"
                onClick={() =>
                  openTutorWithPrompt(
                    `Help me plan and implement the "${activeProject.title}" project. Goal: ${activeProject.goal}`,
                    'build_project'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/35 text-violet-200 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Open in Full AI Tutor
              </button>
            </div>
          </div>

          {/* Status & Portfolio Readiness Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 mr-1">Status:</span>
              {(['not_started', 'in_progress', 'completed'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currentStatus === st
                      ? st === 'completed'
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {st === 'not_started'
                    ? 'Not Started'
                    : st === 'in_progress'
                    ? 'In Progress'
                    : 'Completed'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 min-w-[210px]">
              <div className="flex-1">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Portfolio Readiness</span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      portfolioReadinessPercent >= 80
                        ? 'text-emerald-300'
                        : portfolioReadinessPercent >= 45
                        ? 'text-sky-300'
                        : 'text-amber-300'
                    }`}
                  >
                    {portfolioReadinessPercent}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      portfolioReadinessPercent >= 80
                        ? 'bg-emerald-400'
                        : portfolioReadinessPercent >= 45
                        ? 'bg-sky-400'
                        : 'bg-amber-400'
                    }`}
                    style={{ width: `${portfolioReadinessPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Project Mentor (6-Tier Guided Help) */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 border border-violet-500/20">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-400" />
                AI Project Mentor (Guided Engineering Tiers)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Choose how much scaffolding you want—from a subtle hint to code review or full reference.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {HELP_LEVELS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setHelpLevel(tier.id)}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  helpLevel === tier.id
                    ? 'bg-violet-500/20 border-violet-400/50 text-white'
                    : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-semibold whitespace-nowrap">{tier.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{tier.desc}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                What step or blocker are you working on?
              </label>
              <textarea
                rows={3}
                value={mentorQuestion}
                onChange={(e) => setMentorQuestion(e.target.value)}
                placeholder={`e.g., How should I structure error handling for ${activeProject.title}?`}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Optional Code Snippet for Review
              </label>
              <textarea
                rows={3}
                value={mentorCodeSnippet}
                onChange={(e) => setMentorCodeSnippet(e.target.value)}
                placeholder="Paste your current implementation (optional)..."
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs font-mono text-sky-200 placeholder-slate-600 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={mentorLoading}
              onClick={handleAskMentor}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:opacity-50 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              {mentorLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Code2 className="w-3.5 h-3.5" />
              )}
              {mentorLoading
                ? 'Analyzing Project Context...'
                : `Ask Mentor (${HELP_LEVELS.find((h) => h.id === helpLevel)?.label})`}
            </button>

            {mentorReply && (
              <button
                type="button"
                onClick={handleSaveMentorToNotes}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Mentor Guidance to Notes
              </button>
            )}
          </div>

          {mentorReply && (
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 p-4 space-y-3">
              <MarkdownRenderer content={mentorReply.guidanceMarkdown} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
                <div className="rounded-lg bg-sky-500/10 border border-sky-500/20 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-sky-300 mb-1">
                    Immediate Next Action
                  </div>
                  <div className="text-slate-200">{mentorReply.nextActionItem}</div>
                </div>
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300 mb-1">
                    Portfolio Signal Tip
                  </div>
                  <div className="text-slate-200">{mentorReply.portfolioTip}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-display font-semibold text-white">
              Engineering Requirements
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5">
              {activeProject.requirements.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-display font-semibold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Architecture & Stack
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">{displayedArchitecture}</p>
            <div className="text-xs text-slate-400 pt-1">
              <strong className="text-slate-200">Tools:</strong> {activeProject.tools.join(' · ')}
            </div>
            <div className="text-xs text-slate-400">
              <strong className="text-slate-200">Skills:</strong>{' '}
              {activeProject.skillsRequired
                .map((sid) => SKILL_DEFINITIONS.find((s) => s.id === sid)?.label || sid)
                .join(' · ')}
            </div>
          </div>
        </div>

        {/* Step-by-Step Build Checklist */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-semibold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-sky-400" />
              Implementation Checklist
            </h3>
            <span className="text-xs font-mono text-sky-400 tabular-nums">
              {completedSteps.length}/{activeProject.steps.length} steps
            </span>
          </div>
          <div className="space-y-2.5">
            {activeProject.steps.map((step, idx) => {
              const done = completedSteps.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleToggleStep(step.id)}
                  className="w-full flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 text-left cursor-pointer"
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div
                      className={`text-sm font-medium ${
                        done ? 'text-slate-400 line-through' : 'text-white'
                      }`}
                    >
                      Step {idx + 1}: {step.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{step.detail}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Starter Code */}
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-display font-semibold text-white">Starter Code</h3>
          <MarkdownRenderer content={`\`\`\`python\n${activeProject.starterCode}\n\`\`\``} />
        </div>

        {/* Git, Documentation, Deployment & Final Review Guide */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-display font-semibold text-white flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-cyan-400" />
              Git, Documentation, Deployment & Final Review
            </h3>
            <span className="text-xs font-mono text-cyan-300 tabular-nums">
              {Object.values(readiness).filter(Boolean).length}/5 portfolio checks
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              {[
                {
                  key: 'gitInitialized' as const,
                  title: 'Git & GitHub Repository Hygiene',
                  detail: `Clean commits, .gitignore (.env, __pycache__, venv/), and pinned requirements.txt.`,
                },
                {
                  key: 'readmeDocumented' as const,
                  title: 'Engineering README Documentation',
                  detail: `Architecture diagram, setup commands, sample input/output, and benchmark metrics.`,
                },
                {
                  key: 'testsVerified' as const,
                  title: 'Automated Verification & Edge Cases',
                  detail: `Verified core logic and edge cases with pytest or structured validation scripts.`,
                },
                {
                  key: 'envSecured' as const,
                  title: 'Secrets & Config Isolation',
                  detail: `All API keys kept in server-side environment variables (.env.example documented, never committed).`,
                },
                {
                  key: 'deployReady' as const,
                  title: 'Deployment & Reproducibility Ready',
                  detail:
                    phaseNum >= 5
                      ? 'Dockerfile / FastAPI health endpoint / cloud env configuration tested end-to-end.'
                      : 'Reproducible CLI or notebook execution verified inside a fresh virtual environment.',
                },
              ].map((item) => {
                const checked = readiness[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleReadinessKey(item.key)}
                    className="w-full flex items-start gap-3 p-3 rounded-xl bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 text-left cursor-pointer"
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="text-xs font-semibold text-white">{item.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{item.detail}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-semibold text-cyan-300">
                <Rocket className="w-4 h-4" />
                Recommended Git & Release Workflow
              </div>
              <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-200 overflow-x-auto">
{`mkdir ${slugName} && cd ${slugName}
git init
python -m venv .venv && source .venv/bin/activate
pip freeze > requirements.txt
git add README.md requirements.txt src/ tests/
git commit -m "feat: implement ${activeProject.title}"`}
              </pre>
              <div className="text-slate-400 leading-relaxed">
                {phaseNum >= 5 ? (
                  <>
                    <strong className="text-slate-200">Deployment Note:</strong> Serve behind a
                    server-side API proxy (FastAPI/Express), expose <code className="text-cyan-300">/health</code>,
                    and containerize with a non-root Python/Node Dockerfile before hosting.
                  </>
                ) : (
                  <>
                    <strong className="text-slate-200">Portfolio Note:</strong> Include sample run
                    logs and evaluation metrics in <code className="text-cyan-300">README.md</code>{' '}
                    so interviewers can inspect results in 30 seconds.
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Criteria, Testing, Extensions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-display font-semibold text-white">Completion Criteria</h3>
            <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5">
              {activeProject.completionCriteria.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-800/80">
              <div className="text-xs font-semibold text-cyan-300 mb-1">Testing Guide</div>
              <p className="text-xs text-slate-400 leading-relaxed">{activeProject.testingGuide}</p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-display font-semibold text-white">
              Persistent Build Notes
            </h3>
            <textarea
              rows={5}
              value={projectNotes}
              onChange={(e) => setProjectNotes(e.target.value)}
              placeholder="Document architecture choices, benchmark metrics, or blockers..."
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={handleSaveProjectNotes}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Project Notes
            </button>
            <div className="pt-2 border-t border-slate-800/80">
              <div className="text-xs font-semibold text-violet-300 mb-1">Optional Extensions</div>
              <ul className="list-disc pl-5 text-xs text-slate-400 space-y-1">
                {activeProject.optionalExtensions.map((ext, i) => (
                  <li key={i}>{ext}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
