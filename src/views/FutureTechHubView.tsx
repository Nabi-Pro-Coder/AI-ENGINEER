import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderGit2,
  Orbit,
  PlayCircle,
  Radar,
  Search,
} from 'lucide-react';
import {
  FUTURE_TECH_CATEGORIES,
  FUTURE_TECH_CATEGORY_MAP,
  FUTURE_TECH_MAP,
  FUTURE_TECHNOLOGIES,
  RADAR_CLASSIFICATIONS,
} from '../data/futureTechnologies';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { FutureTechCategoryId, RadarClassification } from '../types/academy';
import { FutureTechDetailPage } from '../components/futureTech/FutureTechDetailPage';
import { FutureTechPlaygrounds } from '../components/futureTech/FutureTechPlaygrounds';
import { FutureTechRadarPanel } from '../components/futureTech/FutureTechRadarPanel';

type HubMode = 'catalog' | 'radar' | 'playgrounds' | 'progress';

export const FutureTechHubView: React.FC = () => {
  const {
    selectedFutureTechId,
    openFutureTech,
    futureTechProgress,
    futureTechStats,
    openMaterialGenerator,
  } = useAcademy();
  const { t } = useLanguage();

  const [hubMode, setHubMode] = useState<HubMode>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<FutureTechCategoryId | 'all'>('all');
  const [radarFilter, setRadarFilter] = useState<RadarClassification | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeTech = selectedFutureTechId ? FUTURE_TECH_MAP[selectedFutureTechId] : null;

  const filteredTechs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FUTURE_TECHNOLOGIES.filter((t) => {
      if (selectedCategory !== 'all' && t.categoryId !== selectedCategory) return false;
      if (radarFilter !== 'all' && t.radarClassification !== radarFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.whatItIs.toLowerCase().includes(q) ||
        t.skillsGained.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, radarFilter, searchQuery]);

  if (activeTech) {
    return (
      <FutureTechDetailPage
        tech={activeTech}
        onBack={() => openFutureTech(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* HERO & HONEST PROGRESS STRIP */}
      <section className="glass-panel-elevated rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none blur-3xl opacity-20"
          style={{ backgroundColor: 'var(--theme-accent)' }}
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 z-10 relative">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-400">
              <Orbit className="w-4 h-4" />
              <span>12 Categories · {FUTURE_TECHNOLOGIES.length} Deep Technology Modules · 9 Live Playgrounds</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Future Technologies Hub
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Master modern AI engineering frontiers—from ReAct Agents, MCP & A2A protocols, GraphRAG, and PagedAttention to GRPO post-training, C2PA governance, and JEPA research.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openMaterialGenerator({ scope: 'all_content', defaultTypes: ['detailed_learning_guide'] })}
              className="glass-subpanel px-4 py-2.5 rounded-xl text-xs font-medium text-white hover:border-white/25 cursor-pointer whitespace-nowrap shrink-0"
            >
              Generate Study Guide
            </button>
            <button
              type="button"
              onClick={() => setHubMode('radar')}
              className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <Radar className="w-4 h-4" />
              <span>Open Technology Radar</span>
            </button>
          </div>
        </div>

        {/* Genuine Progress Metrics (Zero Fabricated Numbers) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-[var(--theme-border)] z-10 relative tabular-nums">
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Explored</div>
            <div className="font-display font-bold text-lg text-white">
              {futureTechStats.exploredCount}/{futureTechStats.totalTechnologies}
            </div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Lessons Done</div>
            <div className="font-display font-bold text-lg text-sky-300">
              {futureTechStats.completedLessonsCount}/{futureTechStats.totalTechLessons}
            </div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Projects Built</div>
            <div className="font-display font-bold text-lg text-emerald-300">
              {futureTechStats.completedProjectsCount}
            </div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Skills Earned</div>
            <div className="font-display font-bold text-lg text-violet-300">
              {futureTechStats.skillsAcquired.length}
            </div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Avg Assessment</div>
            <div className="font-display font-bold text-lg text-amber-300">
              {futureTechStats.averageAssessmentScore !== null ? `${futureTechStats.averageAssessmentScore}%` : '—'}
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-2 pt-1 z-10 relative">
          {(
            [
              { id: 'catalog', label: 'Catalog & 12 Categories', icon: Compass },
              { id: 'radar', label: 'Technology Radar', icon: Radar },
              { id: 'playgrounds', label: 'Interactive Playgrounds', icon: PlayCircle },
              { id: 'progress', label: 'My Progress & Skills', icon: Award },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const active = hubMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setHubMode(m.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-white'
                    : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: 'color-mix(in srgb, var(--theme-accent) 22%, transparent)',
                        borderColor: 'color-mix(in srgb, var(--theme-accent) 45%, transparent)',
                      }
                    : undefined
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* MODE 1: CATALOG & 12 CATEGORIES */}
      {hubMode === 'catalog' && (
        <div className="space-y-5">
          {/* Search & Radar Filters */}
          <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search technologies, protocols, skills, or architectures (e.g., MCP, GraphRAG, PagedAttention, GRPO)..."
                className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={radarFilter}
                onChange={(e) => setRadarFilter(e.target.value as RadarClassification | 'all')}
                className="glass-input rounded-xl px-3 py-2.5 text-xs text-white cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Radar Stages</option>
                {RADAR_CLASSIFICATIONS.map((rc) => (
                  <option key={rc.id} value={rc.id} className="bg-slate-900">
                    {rc.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 12 Category Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'glass-panel-elevated border-sky-400/50'
                  : 'glass-panel border-[var(--theme-border)] hover:border-white/25'
              }`}
            >
              <div className="text-[11px] font-mono text-sky-400">ALL CATEGORIES</div>
              <div className="font-display font-semibold text-sm text-white mt-0.5">
                All 12 Frontier Domains ({FUTURE_TECHNOLOGIES.length})
              </div>
              <div className="text-[11px] text-slate-400 mt-1">View complete catalog across every AI track</div>
            </button>

            {FUTURE_TECH_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              const count = FUTURE_TECHNOLOGIES.filter((t) => t.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'glass-panel-elevated border-sky-400/50'
                      : 'glass-panel border-[var(--theme-border)] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>CAT {String(cat.number).padStart(2, '0')}</span>
                    <span>{count} modules</span>
                  </div>
                  <div className="font-display font-semibold text-sm text-white mt-0.5 line-clamp-1">
                    {cat.title}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">{cat.subtitle}</div>
                </button>
              );
            })}
          </div>

          {/* Selected Category Description Banner */}
          {selectedCategory !== 'all' && FUTURE_TECH_CATEGORY_MAP[selectedCategory] && (
            <div className="glass-subpanel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-white">
                  {FUTURE_TECH_CATEGORY_MAP[selectedCategory].title}
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  {FUTURE_TECH_CATEGORY_MAP[selectedCategory].description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="text-xs text-sky-300 hover:text-sky-200 cursor-pointer shrink-0"
              >
                Reset Filter
              </button>
            </div>
          )}

          {/* Technology Learning Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTechs.map((tech) => {
              const cat = FUTURE_TECH_CATEGORY_MAP[tech.categoryId];
              const radar = RADAR_CLASSIFICATIONS.find((r) => r.id === tech.radarClassification);
              const prog = futureTechProgress[tech.id];
              const lessonsDone = prog?.completedLessonIds?.length || 0;
              const projectsDone = prog?.completedProjectIds?.length || 0;

              return (
                <div
                  key={tech.id}
                  onClick={() => openFutureTech(tech.id)}
                  className="glass-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                      <span className="truncate">
                        {cat?.number}. {cat?.title}
                      </span>
                      <span className="shrink-0 text-sky-300">
                        {radar?.shortLabel} · {tech.learningPriority}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-lg text-white leading-snug">
                      {tech.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{tech.tagline}</p>

                    <div className="text-[11px] text-slate-400 pt-1">
                      <span className="text-slate-300 font-medium">Skills: </span>
                      {tech.skillsGained.join(' · ')}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--theme-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                        {lessonsDone}/{tech.lessons.length} lessons
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FolderGit2 className="w-3.5 h-3.5 text-emerald-400" />
                        {projectsDone}/{tech.projectPaths.length} projects
                      </span>
                      {prog?.assessmentAttempts ? (
                        <span className="text-amber-300">Quiz: {prog.bestAssessmentScore}%</span>
                      ) : null}
                    </div>

                    <span className="inline-flex items-center gap-1 font-medium text-white">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredTechs.length === 0 && (
            <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
              No technologies matched "{searchQuery}". Clear filters to see all {FUTURE_TECHNOLOGIES.length} modules.
            </div>
          )}
        </div>
      )}

      {/* MODE 2: TECHNOLOGY RADAR */}
      {hubMode === 'radar' && (
        <FutureTechRadarPanel onSelectTech={(id) => openFutureTech(id)} />
      )}

      {/* MODE 3: INTERACTIVE PLAYGROUNDS HUB */}
      {hubMode === 'playgrounds' && (
        <FutureTechPlaygrounds initialType="agent_builder" allowSwitch={true} />
      )}

      {/* MODE 4: HONEST PROGRESS & ACQUIRED SKILLS */}
      {hubMode === 'progress' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="font-display font-semibold text-base text-white">
              Verified Future Tech Skills Earned
            </h2>
            {futureTechStats.skillsAcquired.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {futureTechStats.skillsAcquired.map((sk) => (
                  <div key={sk} className="glass-subpanel rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{sk}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 leading-relaxed">
                No verified Future Tech skills earned yet. Complete at least 2 lessons, finish a project path, or score 70%+ on a technology’s knowledge assessment to earn verified skills honestly.
              </p>
            )}
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="font-display font-semibold text-base text-white">
              Per-Technology Progress Tracker
            </h2>
            <div className="space-y-2">
              {FUTURE_TECHNOLOGIES.map((tech) => {
                const prog = futureTechProgress[tech.id];
                const lCount = prog?.completedLessonIds?.length || 0;
                const pCount = prog?.completedProjectIds?.length || 0;
                const score = prog?.assessmentAttempts ? `${prog.bestAssessmentScore}%` : '—';
                const status = prog?.explored ? 'Explored' : 'Not started';

                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => openFutureTech(tech.id)}
                    className="w-full glass-subpanel rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-left hover:border-white/25 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{tech.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {FUTURE_TECH_CATEGORY_MAP[tech.categoryId]?.title} · {status}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-mono text-slate-300 tabular-nums shrink-0">
                      <span>Lessons: {lCount}/{tech.lessons.length}</span>
                      <span>Projects: {pCount}/{tech.projectPaths.length}</span>
                      <span className="text-amber-300">Best Quiz: {score}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
