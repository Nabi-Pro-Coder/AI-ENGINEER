import React from 'react';
import { ArrowRight, CheckCircle2, Circle, FolderKanban, Sparkles } from 'lucide-react';
import { CURRICULUM_PHASES, LESSON_MAP } from '../data/curriculum';
import { ACADEMY_PROJECTS } from '../data/projects';
import { useAcademy } from '../context/AcademyContext';

export const RoadmapView: React.FC = () => {
  const {
    derivedStats,
    lessonProgress,
    userProjects,
    learnerMemory,
    openLesson,
    openProject,
    openMaterialGenerator,
  } = useAcademy();

  return (
    <div className="space-y-6">
      <div className="glass-panel-elevated rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-bold text-white">
            AI Engineer Learning Roadmap
          </h1>
          <p className="text-sm text-slate-400">
            Structured progression from zero programming experience to deployed multi-agent AI
            engineering systems.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openMaterialGenerator({ scope: 'roadmap' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-500/20 border border-violet-500/40 text-violet-200 hover:bg-violet-500/30 text-xs font-medium cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-violet-300" />
            Generate Roadmap Master Study
          </button>
          <div className="text-right">
            <div className="text-2xl font-display font-bold text-sky-400 tabular-nums">
              {derivedStats.overallProgressPercent}%
            </div>
            <div className="text-xs text-slate-400">
              {derivedStats.completedLessonsCount}/{derivedStats.totalLessons} lessons ·{' '}
              {derivedStats.projectsCompletedCount}/{ACADEMY_PROJECTS.length} projects
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5 relative">
        {CURRICULUM_PHASES.map((phase) => {
          const pStats = derivedStats.phaseProgress[phase.id];
          const isCurrent = learnerMemory?.currentPhaseId === phase.id;
          const phaseProjects = ACADEMY_PROJECTS.filter((pr) => pr.phaseId === phase.id);

          return (
            <div
              key={phase.id}
              className={`glass-panel rounded-2xl p-6 space-y-5 border ${
                isCurrent ? 'border-sky-500/40' : 'border-slate-800/80'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono uppercase tracking-wider text-sky-400">
                      Phase {phase.number} · {phase.estimatedHours} hours
                      {isCurrent ? ' · Active Phase' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => openMaterialGenerator({ scope: 'phase', targetId: phase.id })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-[11px] font-medium text-sky-300 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Generate Phase Material
                    </button>
                  </div>
                  <h2 className="text-lg font-display font-bold text-white">
                    {phase.title} — {phase.subtitle}
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">{phase.description}</p>
                </div>

                <div className="min-w-[160px]">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Phase Progress</span>
                    <span className="font-mono text-white tabular-nums">
                      {pStats?.percent || 0}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-sky-400 rounded-full transition-all duration-300"
                      style={{ width: `${pStats?.percent || 0}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {phase.modules.map((mod) => (
                  <div
                    key={mod.id}
                    className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-4 space-y-2.5"
                  >
                    <div className="text-xs font-semibold text-white">
                      {mod.order}. {mod.title}
                    </div>
                    <div className="space-y-1.5">
                      {mod.lessonIds.map((lid) => {
                        const lesson = LESSON_MAP[lid];
                        if (!lesson) return null;
                        const done = Boolean(lessonProgress[lid]?.completed);
                        return (
                          <button
                            key={lid}
                            type="button"
                            onClick={() => openLesson(lid, 'learn')}
                            className="w-full flex items-center justify-between gap-2 text-xs text-left py-1 hover:text-sky-300 transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {done ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              )}
                              <span
                                className={`truncate ${
                                  done ? 'text-slate-400' : 'text-slate-200'
                                }`}
                              >
                                {lesson.title}
                              </span>
                            </span>
                            <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {phaseProjects.length > 0 && (
                <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-mono text-violet-300 flex items-center gap-1.5 mr-1">
                    <FolderKanban className="w-3.5 h-3.5" />
                    Capstone Projects:
                  </span>
                  {phaseProjects.map((proj) => {
                    const pRec = userProjects[proj.id];
                    const status = pRec?.status || 'not_started';
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => openProject(proj.id)}
                        className={`text-xs px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                          status === 'completed'
                            ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                            : status === 'in_progress'
                            ? 'bg-sky-500/15 border-sky-500/35 text-sky-300'
                            : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                        }`}
                      >
                        {proj.title}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
