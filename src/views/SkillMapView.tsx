import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FolderKanban,
  Lock,
  Network,
  Sparkles,
  Target,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { LESSON_MAP } from '../data/curriculum';
import { ACADEMY_PROJECTS } from '../data/projects';
import { SkillId, SkillLevel } from '../types/academy';
import { SkillStatusSummary } from '../utils/analytics';

const LEVEL_STYLES: Record<SkillLevel, { bar: string; text: string; border: string; bg: string }> = {
  Locked: {
    bar: 'bg-slate-800',
    text: 'text-slate-500',
    border: 'border-slate-800/80',
    bg: 'bg-slate-950/60',
  },
  'Not Started': {
    bar: 'bg-slate-700',
    text: 'text-slate-400',
    border: 'border-slate-800',
    bg: 'bg-slate-900/60',
  },
  Learning: {
    bar: 'bg-sky-500/80',
    text: 'text-sky-300',
    border: 'border-sky-500/30',
    bg: 'bg-sky-500/10',
  },
  Practicing: {
    bar: 'bg-cyan-400',
    text: 'text-cyan-300',
    border: 'border-cyan-500/35',
    bg: 'bg-cyan-500/10',
  },
  Weak: {
    bar: 'bg-amber-400',
    text: 'text-amber-300',
    border: 'border-amber-500/40',
    bg: 'bg-amber-500/10',
  },
  Completed: {
    bar: 'bg-violet-400',
    text: 'text-violet-300',
    border: 'border-violet-500/40',
    bg: 'bg-violet-500/10',
  },
  Mastered: {
    bar: 'bg-emerald-400',
    text: 'text-emerald-300',
    border: 'border-emerald-500/45',
    bg: 'bg-emerald-500/15',
  },
};

const TIER_LABELS: Record<number, string> = {
  1: 'Tier 1 · Foundations',
  2: 'Tier 2 · Data & CS',
  3: 'Tier 3 · ML & Deep Learning',
  4: 'Tier 4 · NLP & Transformers',
  5: 'Tier 5 · RAG, Fine-Tuning & Agents',
  6: 'Tier 6 · Production AI Systems',
};

interface EdgeLine {
  key: string;
  from: SkillId;
  to: SkillId;
  d: string;
}

export const SkillMapView: React.FC = () => {
  const {
    derivedStats,
    lessonProgress,
    openLesson,
    openProject,
    openTutorWithPrompt,
    setActiveNav,
  } = useAcademy();
  const { t } = useLanguage();

  const [filterMode, setFilterMode] = useState<'all' | 'weak' | 'unlocked' | 'mastered'>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<SkillId>(
    derivedStats.weakSkills[0]?.id || 'python'
  );
  const [hoveredSkillId, setHoveredSkillId] = useState<SkillId | null>(null);

  const graphContainerRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [edges, setEdges] = useState<EdgeLine[]>([]);

  const skillMap = useMemo(
    () => new Map<SkillId, SkillStatusSummary>(derivedStats.skills.map((s) => [s.id, s])),
    [derivedStats.skills]
  );

  const selectedSkill = useMemo(
    () => skillMap.get(selectedSkillId) || derivedStats.skills[0],
    [skillMap, selectedSkillId, derivedStats.skills]
  );

  const tiers = useMemo(() => {
    const grouped: Record<number, SkillStatusSummary[]> = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    for (const sk of derivedStats.skills) {
      if (!grouped[sk.tier]) grouped[sk.tier] = [];
      grouped[sk.tier].push(sk);
    }
    return grouped;
  }, [derivedStats.skills]);

  const filteredList = useMemo(() => {
    return derivedStats.skills.filter((s) => {
      if (filterMode === 'weak') return s.level === 'Weak';
      if (filterMode === 'unlocked') return s.unlocked && s.level !== 'Mastered' && s.level !== 'Completed';
      if (filterMode === 'mastered') return s.level === 'Mastered' || s.level === 'Completed';
      return true;
    });
  }, [derivedStats.skills, filterMode]);

  const activeHighlightId = hoveredSkillId || selectedSkill.id;

  // Measure node positions to draw clean SVG dependency curves on desktop
  useLayoutEffect(() => {
    const computeEdges = () => {
      const container = graphContainerRef.current;
      if (!container) return;
      const cRect = container.getBoundingClientRect();
      if (cRect.width === 0) return;

      const nextEdges: EdgeLine[] = [];
      for (const sk of derivedStats.skills) {
        const toEl = nodeRefs.current[sk.id];
        if (!toEl) continue;
        const toRect = toEl.getBoundingClientRect();
        const x2 = toRect.left - cRect.left;
        const y2 = toRect.top - cRect.top + toRect.height / 2;

        for (const preId of sk.prerequisites) {
          const fromEl = nodeRefs.current[preId];
          if (!fromEl) continue;
          const fromRect = fromEl.getBoundingClientRect();
          const x1 = fromRect.right - cRect.left;
          const y1 = fromRect.top - cRect.top + fromRect.height / 2;
          const midX = (x1 + x2) / 2;
          const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
          nextEdges.push({ key: `${preId}->${sk.id}`, from: preId, to: sk.id, d });
        }
      }
      setEdges(nextEdges);
    };

    computeEdges();
    const observer = new ResizeObserver(computeEdges);
    if (graphContainerRef.current) observer.observe(graphContainerRef.current);
    window.addEventListener('resize', computeEdges);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', computeEdges);
    };
  }, [derivedStats.skills]);

  const relatedLessons = useMemo(
    () =>
      selectedSkill.relatedLessonIds
        .map((id) => LESSON_MAP[id])
        .filter((l): l is NonNullable<typeof l> => Boolean(l)),
    [selectedSkill]
  );

  const relatedProjects = useMemo(
    () =>
      ACADEMY_PROJECTS.filter((p) => selectedSkill.relatedProjectIds.includes(p.id)),
    [selectedSkill]
  );

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="glass-panel-elevated rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-violet-400" />
            28-Skill AI Engineering Knowledge Graph
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Composite competency across lessons (40%), quizzes (30%), coding challenges (20%), and
            projects (10%) with prerequisite unlocking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-right">
          <div>
            <div className="text-lg font-display font-bold text-emerald-400 tabular-nums">
              {derivedStats.masteredSkills.length}/{derivedStats.skills.length}
            </div>
            <div className="text-[11px] text-slate-400">Completed / Mastered</div>
          </div>
          <div>
            <div className="text-lg font-display font-bold text-amber-300 tabular-nums">
              {derivedStats.weakSkills.length}
            </div>
            <div className="text-[11px] text-slate-400">Weak Skills</div>
          </div>
          <div>
            <div className="text-lg font-display font-bold text-sky-300 tabular-nums">
              {derivedStats.missingPrerequisites.length}
            </div>
            <div className="text-[11px] text-slate-400">Prerequisite Gaps</div>
          </div>
        </div>
      </div>

      {/* Interactive Tiered DAG Graph */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-400">
            Click any skill node to inspect its prerequisites, lessons, projects, and AI practice
            options.
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 text-emerald-300">● Mastered</span>
            <span className="inline-flex items-center gap-1 text-violet-300">● Completed</span>
            <span className="inline-flex items-center gap-1 text-cyan-300">● Practicing</span>
            <span className="inline-flex items-center gap-1 text-amber-300">● Weak</span>
            <span className="inline-flex items-center gap-1 text-slate-500">● Locked</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div
            ref={graphContainerRef}
            className="relative min-w-[960px] grid grid-cols-6 gap-4 items-start pt-1"
          >
            {/* SVG Dependency Connectors */}
            <svg className="hidden xl:block pointer-events-none absolute inset-0 w-full h-full z-0">
              {edges.map((edge) => {
                const isConnected =
                  edge.from === activeHighlightId || edge.to === activeHighlightId;
                const strokeColor =
                  edge.to === activeHighlightId
                    ? '#fbbf24'
                    : edge.from === activeHighlightId
                    ? '#38bdf8'
                    : '#334155';
                return (
                  <path
                    key={edge.key}
                    d={edge.d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isConnected ? 2 : 1}
                    strokeOpacity={isConnected ? 0.9 : 0.35}
                  />
                );
              })}
            </svg>

            {[1, 2, 3, 4, 5, 6].map((tier) => (
              <div key={tier} className="relative z-10 space-y-2.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-800">
                  {TIER_LABELS[tier]}
                </div>
                <div className="space-y-2">
                  {(tiers[tier] || []).map((skill) => {
                    const st = LEVEL_STYLES[skill.level];
                    const isSelected = skill.id === selectedSkill.id;
                    const isDirectPre = selectedSkill.prerequisites.includes(skill.id);
                    const isDependent = skill.prerequisites.includes(selectedSkill.id);

                    return (
                      <button
                        key={skill.id}
                        ref={(el) => {
                          nodeRefs.current[skill.id] = el;
                        }}
                        type="button"
                        onClick={() => setSelectedSkillId(skill.id)}
                        onMouseEnter={() => setHoveredSkillId(skill.id)}
                        onMouseLeave={() => setHoveredSkillId(null)}
                        className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-sky-400 bg-slate-900 border-sky-400/60'
                            : isDirectPre
                            ? 'bg-amber-500/10 border-amber-400/40'
                            : isDependent
                            ? 'bg-sky-500/10 border-sky-400/35'
                            : `${st.bg} ${st.border} hover:border-slate-600`
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-white truncate">
                            {skill.label}
                          </span>
                          {skill.level === 'Locked' ? (
                            <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                          ) : (
                            <span className={`text-[10px] font-mono tabular-nums ${st.text}`}>
                              {skill.score}%
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono">
                          <span className={st.text}>{skill.level}</span>
                          <span className="text-slate-500 tabular-nums">
                            {skill.lessonsCompleted}/{skill.totalLessons}L
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Skill Workspace Panel */}
      <div className="glass-panel-elevated rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-wider text-violet-300">
              {TIER_LABELS[selectedSkill.tier]} · {selectedSkill.phaseHint} ·{' '}
              <span className={LEVEL_STYLES[selectedSkill.level].text}>{selectedSkill.level}</span>
            </div>
            <h2 className="text-2xl font-display font-bold text-white">{selectedSkill.label}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{selectedSkill.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                openTutorWithPrompt(
                  `Teach me and test my understanding of "${selectedSkill.label}". Focus on practical AI engineering intuition and common pitfalls.`,
                  'teach_me',
                  selectedSkill.nextLessonId || undefined
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-violet-200 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Practice with AI Tutor
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('training')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 text-sky-400" />
              Quiz in Training Center
            </button>
          </div>
        </div>

        {/* Unmet Prerequisite Warning */}
        {selectedSkill.unmetPrerequisites.length > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Recommended prerequisites before advancing:{' '}
                {selectedSkill.unmetPrerequisites
                  .map((id) => skillMap.get(id)?.label || id)
                  .join(', ')}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedSkill.unmetPrerequisites.map((preId) => (
                <button
                  key={preId}
                  type="button"
                  onClick={() => setSelectedSkillId(preId)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Inspect {skillMap.get(preId)?.label || preId}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Competency Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Composite Score</div>
            <div className="text-lg font-display font-bold text-white tabular-nums">
              {selectedSkill.score}%
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Lessons Verified</div>
            <div className="text-lg font-display font-bold text-sky-300 tabular-nums">
              {selectedSkill.lessonsCompleted}/{selectedSkill.totalLessons}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Quiz Average</div>
            <div className="text-lg font-display font-bold text-cyan-300 tabular-nums">
              {selectedSkill.averageQuiz !== null ? `${selectedSkill.averageQuiz}%` : '—'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Challenges Solved</div>
            <div className="text-lg font-display font-bold text-violet-300 tabular-nums">
              {selectedSkill.challengesSolved}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Projects Built</div>
            <div className="text-lg font-display font-bold text-emerald-300 tabular-nums">
              {selectedSkill.projectsCompleted}/{relatedProjects.length}
            </div>
          </div>
        </div>

        {/* Lessons & Projects in this Skill */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-2.5">
            <h3 className="text-sm font-display font-semibold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-400" />
              Curriculum Lessons ({relatedLessons.length})
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {relatedLessons.map((lesson) => {
                const done = Boolean(lessonProgress[lesson.id]?.completed);
                return (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/70 border border-slate-800 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        <span className="text-xs font-semibold text-white truncate">
                          {lesson.title}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {lesson.youtubeResources.length} video · {lesson.practiceExercises.length}{' '}
                        exercises · {lesson.quiz.length} quiz Qs
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openLesson(lesson.id, 'learn')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-display font-semibold text-white flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-violet-400" />
              Applied Portfolio Projects ({relatedProjects.length})
            </h3>
            {relatedProjects.length === 0 ? (
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 text-xs text-slate-500">
                No dedicated standalone projects mapped yet—apply this skill inside Phase 8 capstones.
              </div>
            ) : (
              <div className="space-y-2">
                {relatedProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/70 border border-slate-800 p-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{proj.title}</div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">{proj.goal}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openProject(proj.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-violet-300 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Build
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filterable All-28 Proficiency Bars */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-display font-semibold text-white">
            All 28 Skills Proficiency Distribution
          </h2>
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'all', label: 'All (28)' },
                { id: 'unlocked', label: 'Active' },
                { id: 'weak', label: 'Weak' },
                { id: 'mastered', label: 'Mastered' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id)}
                className={`px-2.5 py-1 rounded-lg text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                  filterMode === f.id
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/35'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          {filteredList.map((skill) => {
            const st = LEVEL_STYLES[skill.level];
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => setSelectedSkillId(skill.id)}
                className="space-y-1 text-left hover:opacity-90 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-medium">{skill.label}</span>
                  <span className={`font-mono ${st.text} tabular-nums`}>
                    {skill.level} · {skill.score}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${st.bar}`}
                    style={{ width: `${Math.max(3, skill.score)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
