import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  UNIVERSE_CATALOG,
  UNIVERSE_CATALOG_MAP,
  UNIVERSE_PATH_TEMPLATES,
  getNextStepRecommendations,
} from '../../data/universe/catalogIndex';
import { UNIVERSE_DOMAIN_MAP } from '../../data/universe/domains';
import { TechKnowledgeLevel } from '../../types/academy';
import { useAcademy } from '../../context/AcademyContext';

export const UniverseCustomPathsPanel: React.FC = () => {
  const {
    customLearningPaths,
    createCustomPath,
    removeCustomPath,
    toggleTechInCustomPath,
    futureTechProgress,
    openUniverseTech,
    universeStats,
  } = useAcademy();

  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [targetLevel, setTargetLevel] = useState<TechKnowledgeLevel>('Advanced');
  const [selectedTechIds, setSelectedTechIds] = useState<string[]>([
    'raft-distributed-consensus',
    'kubernetes-microvms',
  ]);
  const [techFilter, setTechFilter] = useState('');
  const [saving, setSaving] = useState(false);

  const exploredIds = useMemo(
    () =>
      Object.entries(futureTechProgress)
        .filter(([, rec]) => rec.explored)
        .map(([id]) => id),
    [futureTechProgress]
  );

  const recommendations = useMemo(
    () => getNextStepRecommendations(exploredIds, 6),
    [exploredIds]
  );

  const filteredOptions = useMemo(() => {
    const q = techFilter.trim().toLowerCase();
    return UNIVERSE_CATALOG.filter(
      (e) =>
        !q ||
        e.title.toLowerCase().includes(q) ||
        UNIVERSE_DOMAIN_MAP[e.domainId]?.title.toLowerCase().includes(q)
    ).slice(0, 24);
  }, [techFilter]);

  const handleToggleSelect = (id: string) => {
    setSelectedTechIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || selectedTechIds.length === 0) return;
    setSaving(true);
    try {
      await createCustomPath({
        title: title.trim(),
        goal: goal.trim() || `Master ${selectedTechIds.length} cross-domain technologies.`,
        targetLevel,
        techIds: selectedTechIds,
      });
      setTitle('');
      setGoal('');
    } finally {
      setSaving(false);
    }
  };

  const handleAdoptTemplate = async (tpl: (typeof UNIVERSE_PATH_TEMPLATES)[number]) => {
    await createCustomPath({
      title: tpl.title,
      goal: tpl.goal,
      targetLevel: tpl.targetLevel,
      techIds: tpl.techIds,
    });
  };

  return (
    <div className="space-y-6">
      {/* Ecosystem Progress Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-slate-400">Domains Explored</div>
          <div className="text-xl font-display font-semibold text-white mt-1 tabular-nums">
            {universeStats.exploredDomainsCount} / {universeStats.totalDomains}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-slate-400">Technologies Studied</div>
          <div className="text-xl font-display font-semibold text-white mt-1 tabular-nums">
            {universeStats.exploredTechsCount}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-slate-400">Curriculum Stages Done</div>
          <div className="text-xl font-display font-semibold text-sky-300 mt-1 tabular-nums">
            {universeStats.completedModulesCount}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-slate-400">Earned Cross-Domain Skills</div>
          <div className="text-xl font-display font-semibold text-emerald-300 mt-1 tabular-nums">
            {universeStats.skillsEarned.length}
          </div>
        </div>
      </div>

      {/* Smart Next-Step Recommendations */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" style={{ color: 'var(--theme-accent)' }} />
          <h3 className="text-sm font-display font-semibold text-white">
            Recommended Next Technologies (Connected to Your Progress)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {recommendations.map((rec) => (
            <button
              key={rec.id}
              type="button"
              onClick={() => openUniverseTech(rec.id)}
              className="glass-subpanel rounded-xl p-3.5 text-left hover:bg-white/5 transition-colors flex flex-col justify-between gap-2 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="text-[11px] font-mono text-slate-400">
                  {UNIVERSE_DOMAIN_MAP[rec.domainId]?.title}
                </div>
                <div className="text-sm font-medium text-white">{rec.title}</div>
                <div className="text-xs text-slate-400 line-clamp-2">{rec.tagline}</div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs text-sky-300 pt-1">
                <span>Open Module</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Saved Custom Paths + Starter Templates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-display font-semibold text-white">
              Your Custom Cross-Domain Learning Paths ({customLearningPaths.length})
            </h3>
            {customLearningPaths.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                No custom paths saved yet. Build one on the right or adopt a cross-domain track below.
              </p>
            ) : (
              <div className="space-y-3">
                {customLearningPaths.map((path) => {
                  const pct =
                    path.techIds.length > 0
                      ? Math.round((path.completedTechIds.length / path.techIds.length) * 100)
                      : 0;
                  return (
                    <div key={path.id} className="glass-subpanel rounded-xl p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-white">{path.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{path.goal}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-mono text-sky-300 tabular-nums">{pct}%</span>
                          <button
                            type="button"
                            onClick={() => removeCustomPath(path.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 cursor-pointer"
                            title="Delete learning path"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-black/35 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: 'var(--theme-accent)' }}
                        />
                      </div>
                      <div className="space-y-1.5">
                        {path.techIds.map((tid) => {
                          const entry = UNIVERSE_CATALOG_MAP[tid];
                          const done = path.completedTechIds.includes(tid);
                          return (
                            <div
                              key={tid}
                              className="flex items-center justify-between gap-2 text-xs py-1 border-b border-white/5 last:border-none"
                            >
                              <button
                                type="button"
                                onClick={() => toggleTechInCustomPath(path.id, tid)}
                                className="inline-flex items-center gap-2 text-left cursor-pointer"
                              >
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    done ? 'text-emerald-400' : 'text-slate-500'
                                  }`}
                                />
                                <span className={done ? 'line-through text-slate-400' : 'text-slate-200'}>
                                  {entry?.title || tid}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openUniverseTech(tid)}
                                className="text-[11px] text-sky-300 hover:text-sky-200 shrink-0 cursor-pointer"
                              >
                                Study →
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-display font-semibold text-white">
              Multi-Domain Engineering Track Templates
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {UNIVERSE_PATH_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="glass-subpanel rounded-xl p-3.5 flex flex-col justify-between gap-2.5">
                  <div>
                    <div className="text-xs font-semibold text-white">{tpl.title}</div>
                    <p className="text-[11px] text-slate-400 mt-1">{tpl.goal}</p>
                    <div className="text-[11px] font-mono text-slate-400 mt-2 tabular-nums">
                      {tpl.techIds.length} technologies · Target: {tpl.targetLevel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdoptTemplate(tpl)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel text-xs text-sky-300 hover:text-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to My Paths</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Builder Form */}
        <form onSubmit={handleCreate} className="lg:col-span-5 glass-panel rounded-2xl p-4 sm:p-5 space-y-3.5 h-fit">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4" style={{ color: 'var(--theme-accent)' }} />
            <h3 className="text-sm font-display font-semibold text-white">Create Custom Learning Path</h3>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Path Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Autonomous Bio-Robotics Engineer"
              className="w-full glass-input rounded-xl px-3 py-2 text-xs text-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Engineering Goal</label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What do you want to design or master?"
              className="w-full glass-input rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Target Mastery Level</label>
            <select
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value as TechKnowledgeLevel)}
              className="w-full glass-input rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
            >
              {(['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Research'] as const).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Select Technologies ({selectedTechIds.length} chosen)
            </label>
            <input
              type="text"
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              placeholder="Filter 24 domains & technologies..."
              className="w-full glass-input rounded-xl px-3 py-1.5 text-xs text-white mb-2"
            />
            <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
              {filteredOptions.map((opt) => {
                const checked = selectedTechIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleToggleSelect(opt.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer ${
                      checked ? 'bg-sky-500/20 text-white' : 'glass-subpanel text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{opt.title}</span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {UNIVERSE_DOMAIN_MAP[opt.domainId]?.number}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !title.trim() || selectedTechIds.length === 0}
            className="w-full theme-btn-primary py-2.5 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving Path...' : 'Save Custom Path to Cloud'}
          </button>
        </form>
      </div>
    </div>
  );
};
