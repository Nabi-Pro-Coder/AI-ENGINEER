import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  FlaskConical,
  FolderGit2,
  Globe,
  Layers,
  Loader2,
  Map as MapIcon,
  Orbit,
  Radar,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ALL_CURATED_UNIVERSE_TECHS,
  UNIVERSE_CATALOG,
  UNIVERSE_CATALOG_MAP,
} from '../data/universe/catalogIndex';
import {
  IMPLEMENTATION_STATUS_META,
  MATURITY_LEVELS,
  MATURITY_META_MAP,
  UNIVERSE_DOMAINS,
  UNIVERSE_DOMAIN_MAP,
} from '../data/universe/domains';
import { hydrateUniverseTechnology } from '../services/geminiClient';
import { useAcademy } from '../context/AcademyContext';
import {
  TechKnowledgeLevel,
  TechMaturityLevel,
  UniverseCatalogEntry,
  UniverseDomainId,
} from '../types/academy';
import { UniverseDetailPage } from '../components/universe/UniverseDetailPage';
import { UniverseLabsPanel } from '../components/universe/UniverseLabsPanel';
import { UniverseDiscoveryPanel } from '../components/universe/UniverseDiscoveryPanel';
import { UniverseCustomPathsPanel } from '../components/universe/UniverseCustomPathsPanel';

type UniverseTab = 'catalog' | 'discovery' | 'labs' | 'paths' | 'radar';

const PAGE_SIZE = 12;

const RADAR_RING_COLORS: Record<TechMaturityLevel, { stroke: string; dot: string; text: string }> = {
  established: { stroke: '#10b981', dot: '#34d399', text: 'text-emerald-300' },
  production_ready: { stroke: '#14b8a6', dot: '#2dd4bf', text: 'text-teal-300' },
  growing_adoption: { stroke: '#38bdf8', dot: '#38bdf8', text: 'text-sky-300' },
  emerging: { stroke: '#f59e0b', dot: '#fbbf24', text: 'text-amber-300' },
  experimental: { stroke: '#f97316', dot: '#fb923c', text: 'text-orange-300' },
  research_stage: { stroke: '#a78bfa', dot: '#c084fc', text: 'text-violet-300' },
};

const RADAR_RING_RADII: Record<TechMaturityLevel, number> = {
  established: 34,
  production_ready: 62,
  growing_adoption: 90,
  emerging: 118,
  experimental: 146,
  research_stage: 174,
};

export const TechUniverseView: React.FC = () => {
  const {
    selectedFutureTechId,
    openUniverseTech,
    getUniverseTechnology,
    hydratedTechnologies,
    registerHydratedTechnology,
    futureTechProgress,
    universeStats,
    isBookmarked,
    toggleItemBookmark,
    openMaterialGenerator,
    notify,
  } = useAcademy();

  const [activeTab, setActiveTab] = useState<UniverseTab>('catalog');

  // Catalog filters & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<UniverseDomainId | 'all'>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [maturityFilter, setMaturityFilter] = useState<TechMaturityLevel | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<TechKnowledgeLevel | 'all'>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [showAllDomainsGrid, setShowAllDomainsGrid] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // "Research Any Technology" dynamic hydrator
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicDomain, setNewTopicDomain] = useState<UniverseDomainId>('emerging-experimental');
  const [hydratingTopic, setHydratingTopic] = useState(false);

  // Radar state
  const [radarRingFilter, setRadarRingFilter] = useState<TechMaturityLevel | 'all'>('all');
  const [radarDomainFilter, setRadarDomainFilter] = useState<UniverseDomainId | 'all'>('all');
  const [hoveredRadarEntry, setHoveredRadarEntry] = useState<UniverseCatalogEntry | null>(null);

  const activeTech = selectedFutureTechId ? getUniverseTechnology(selectedFutureTechId) : null;

  // Merge static catalog + dynamically hydrated technologies without duplicates
  const combinedCatalog = useMemo<UniverseCatalogEntry[]>(() => {
    const extraHydrated: UniverseCatalogEntry[] = Object.values(hydratedTechnologies)
      .filter((t) => !UNIVERSE_CATALOG_MAP[t.id])
      .map((t) => ({
        id: t.id,
        title: t.title,
        domainId: t.domainId,
        subcategoryId: t.subcategoryId,
        tagline: t.tagline,
        maturityLevel: t.maturityLevel,
        implementationStatus: t.implementationStatus,
        highestLevel: 'Research',
        skills: t.skillsGained,
        prerequisites: t.prerequisites,
        relatedTechIds: t.relatedTechIds,
        hasCuratedDetail: true,
      }));
    return [...extraHydrated, ...UNIVERSE_CATALOG];
  }, [hydratedTechnologies]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedCatalog.filter((entry) => {
      if (selectedDomain !== 'all' && entry.domainId !== selectedDomain) return false;
      if (selectedSubcategory !== 'all' && entry.subcategoryId !== selectedSubcategory) return false;
      if (maturityFilter !== 'all' && entry.maturityLevel !== maturityFilter) return false;
      if (levelFilter !== 'all' && entry.highestLevel !== levelFilter) return false;
      if (bookmarkedOnly && !isBookmarked('technology', entry.id)) return false;
      if (!q) return true;
      const domainTitle = UNIVERSE_DOMAIN_MAP[entry.domainId]?.title.toLowerCase() || '';
      const subTitle =
        UNIVERSE_DOMAIN_MAP[entry.domainId]?.subcategories
          .find((s) => s.id === entry.subcategoryId)
          ?.title.toLowerCase() || '';
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.tagline.toLowerCase().includes(q) ||
        domainTitle.includes(q) ||
        subTitle.includes(q) ||
        entry.skills.some((s) => s.toLowerCase().includes(q)) ||
        entry.prerequisites.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [
    combinedCatalog,
    searchQuery,
    selectedDomain,
    selectedSubcategory,
    maturityFilter,
    levelFilter,
    bookmarkedOnly,
    isBookmarked,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredCatalog.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDomain, selectedSubcategory, maturityFilter, levelFilter, bookmarkedOnly]);

  const paginatedCatalog = useMemo(() => {
    const safePage = Math.min(currentPage, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCatalog.slice(start, start + PAGE_SIZE);
  }, [filteredCatalog, currentPage, totalPages]);

  const activeDomainObj = selectedDomain !== 'all' ? UNIVERSE_DOMAIN_MAP[selectedDomain] : null;

  const handleSelectDomain = (domainId: UniverseDomainId | 'all') => {
    setSelectedDomain(domainId);
    setSelectedSubcategory('all');
    if (domainId !== 'all') {
      setNewTopicDomain(domainId);
    }
  };

  const handleHydrateNewTech = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = newTopicTitle.trim();
    if (!topic) {
      notify('Enter any technology or engineering concept to research.', 'info');
      return;
    }
    setHydratingTopic(true);
    try {
      const res = await hydrateUniverseTechnology({
        topicTitle: topic,
        domainId: newTopicDomain,
      });
      registerHydratedTechnology(res.technology);
      setNewTopicTitle('');
      notify(`Built complete 9-stage curriculum for "${res.technology.title}".`, 'success');
      openUniverseTech(res.technology.id);
    } catch (err) {
      notify((err as Error).message || 'Could not generate technology module.', 'error');
    } finally {
      setHydratingTopic(false);
    }
  };

  // Radar plotted points across 6 rings
  const radarData = useMemo(() => {
    const pool = combinedCatalog.filter((entry) =>
      radarDomainFilter === 'all' ? true : entry.domainId === radarDomainFilter
    );

    const grouped: Record<TechMaturityLevel, UniverseCatalogEntry[]> = {
      established: [],
      production_ready: [],
      growing_adoption: [],
      emerging: [],
      experimental: [],
      research_stage: [],
    };
    pool.forEach((e) => grouped[e.maturityLevel].push(e));

    const points: { entry: UniverseCatalogEntry; x: number; y: number; indexLabel: number }[] = [];
    let counter = 1;
    MATURITY_LEVELS.forEach((meta, ringOffset) => {
      const list = grouped[meta.id];
      const r = RADAR_RING_RADII[meta.id];
      list.forEach((entry, idx) => {
        const angle =
          ((idx + 0.45) / Math.max(1, list.length)) * Math.PI * 2 + ringOffset * 0.55;
        points.push({
          entry,
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
          indexLabel: counter++,
        });
      });
    });

    const filteredList =
      radarRingFilter === 'all'
        ? pool
        : pool.filter((e) => e.maturityLevel === radarRingFilter);

    return { pool, grouped, points, filteredList };
  }, [combinedCatalog, radarDomainFilter, radarRingFilter]);

  if (activeTech) {
    return <UniverseDetailPage tech={activeTech} onBack={() => openUniverseTech(null)} />;
  }

  return (
    <div className="space-y-6">
      {/* HERO & CROSS-DOMAIN TELEMETRY */}
      <section className="glass-panel-elevated rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none blur-3xl opacity-20"
          style={{ backgroundColor: 'var(--theme-accent)' }}
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 z-10 relative">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-400">
              <Orbit className="w-4 h-4 shrink-0" />
              <span>
                24 Domains · {combinedCatalog.length}+ Technologies · 15 Interactive Labs · Live arXiv &amp; GitHub Discovery
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Technology Universe
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Explore foundational computer science, cloud systems, semiconductors, robotics, quantum
              computing, biotech, space, energy, climate engineering, and experimental frontiers with
              structured 9-stage curricula and honest maturity indicators.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                openMaterialGenerator({
                  scope: 'topics',
                  targetId: ALL_CURATED_UNIVERSE_TECHS[0]?.id,
                  defaultTypes: ['detailed_learning_guide'],
                })
              }
              className="glass-subpanel px-4 py-2.5 rounded-xl text-xs font-medium text-white hover:border-white/25 cursor-pointer whitespace-nowrap shrink-0"
            >
              Generate Study Guide
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('radar')}
              className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <Radar className="w-4 h-4" />
              <span>Maturity Radar</span>
            </button>
          </div>
        </div>

        {/* Genuine Progress Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-[var(--theme-border)] z-10 relative tabular-nums">
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Domains Explored</div>
            <div className="font-display font-bold text-lg text-white">
              {universeStats.exploredDomainsCount}/{universeStats.totalDomains}
            </div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Technologies Studied</div>
            <div className="font-display font-bold text-lg text-sky-300">
              {universeStats.exploredTechsCount}/{combinedCatalog.length}
            </div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Stages Completed</div>
            <div className="font-display font-bold text-lg text-emerald-300">
              {universeStats.completedModulesCount}
            </div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Projects Built</div>
            <div className="font-display font-bold text-lg text-amber-300">
              {universeStats.completedProjectsCount}
            </div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-[11px] font-mono text-slate-400">Verified Skills</div>
            <div className="font-display font-bold text-lg text-violet-300">
              {universeStats.skillsEarned.length}
            </div>
          </div>
        </div>

        {/* Workspace Mode Switcher */}
        <div className="flex flex-wrap gap-2 pt-1 z-10 relative">
          {(
            [
              { id: 'catalog', label: 'Catalog (24 Domains)', icon: Compass },
              { id: 'discovery', label: 'Live Discovery', icon: Globe },
              { id: 'labs', label: 'Engineering Labs', icon: FlaskConical },
              { id: 'paths', label: 'Custom Paths & Progress', icon: MapIcon },
              { id: 'radar', label: 'Maturity Radar', icon: Radar },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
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
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: CATALOG (24 DOMAINS + SUBCATEGORIES + PAGINATION + DYNAMIC HYDRATION) */}
      {activeTab === 'catalog' && (
        <div className="space-y-5">
          {/* Dynamic "Research Any Technology" Bar */}
          <form
            onSubmit={handleHydrateNewTech}
            className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Research &amp; Build a Curriculum Page for Any Technology</span>
              </div>
              <span className="text-[11px] text-slate-400">
                Not limited to pre-listed entries — generates a full 9-stage knowledge module with live Wikipedia &amp; OpenAlex citations
              </span>
            </div>

            <div className="flex flex-col md:flex-row gap-2.5">
              <input
                type="text"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="Enter any technology (e.g., Sodium-Ion Batteries, Apache Arrow Flight, Photonic Waveguides, CRISPR-Cas13)..."
                className="flex-1 glass-input rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
              <select
                value={newTopicDomain}
                onChange={(e) => setNewTopicDomain(e.target.value as UniverseDomainId)}
                className="glass-input rounded-xl px-3 py-2.5 text-xs text-white cursor-pointer md:w-64"
              >
                {UNIVERSE_DOMAINS.map((d) => (
                  <option key={d.id} value={d.id} className="bg-slate-900">
                    {String(d.number).padStart(2, '0')}. {d.title}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={hydratingTopic || !newTopicTitle.trim()}
                className="theme-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                {hydratingTopic ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{hydratingTopic ? 'Building Module...' : 'Create Tech Page'}</span>
              </button>
            </div>
          </form>

          {/* Search & Filter Toolbar */}
          <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search across all 24 domains, subcategories, skills, or technologies..."
                className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={maturityFilter}
                onChange={(e) => setMaturityFilter(e.target.value as TechMaturityLevel | 'all')}
                className="glass-input rounded-xl px-3 py-2.5 text-xs text-white cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Maturity Tiers</option>
                {MATURITY_LEVELS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-slate-900">
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value as TechKnowledgeLevel | 'all')}
                className="glass-input rounded-xl px-3 py-2.5 text-xs text-white cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Depth Levels</option>
                <option value="Beginner" className="bg-slate-900">Beginner</option>
                <option value="Intermediate" className="bg-slate-900">Intermediate</option>
                <option value="Advanced" className="bg-slate-900">Advanced</option>
                <option value="Expert" className="bg-slate-900">Expert</option>
                <option value="Research" className="bg-slate-900">Research</option>
              </select>

              <button
                type="button"
                onClick={() => setBookmarkedOnly((b) => !b)}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                  bookmarkedOnly
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                    : 'glass-subpanel border-[var(--theme-border)] text-slate-300 hover:text-white'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Saved</span>
              </button>
            </div>
          </div>

          {/* Expandable 24-Domain Directory */}
          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400 shrink-0" />
                <h2 className="font-display font-semibold text-sm text-white">
                  24 Technology Domains Directory
                </h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  ({selectedDomain === 'all' ? 'Showing all domains' : UNIVERSE_DOMAIN_MAP[selectedDomain]?.title})
                </span>
              </div>

              <div className="flex items-center gap-3">
                {selectedDomain !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handleSelectDomain('all')}
                    className="text-xs text-sky-300 hover:text-sky-200 cursor-pointer whitespace-nowrap"
                  >
                    Show All 24 Domains
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAllDomainsGrid((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <span>{showAllDomainsGrid ? 'Collapse Directory' : 'Expand Directory'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showAllDomainsGrid ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {showAllDomainsGrid && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {UNIVERSE_DOMAINS.map((domain) => {
                  const active = selectedDomain === domain.id;
                  const totalInDomain = combinedCatalog.filter((c) => c.domainId === domain.id).length;
                  const exploredInDomain = universeStats.domainExploredCounts[domain.id] || 0;
                  return (
                    <button
                      key={domain.id}
                      type="button"
                      onClick={() => handleSelectDomain(active ? 'all' : domain.id)}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'glass-panel-elevated border-sky-400/55'
                          : 'glass-subpanel border-[var(--theme-border)] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                        <span>{String(domain.number).padStart(2, '0')}</span>
                        <span>
                          {exploredInDomain > 0 ? `${exploredInDomain} explored · ` : ''}
                          {totalInDomain} modules
                        </span>
                      </div>
                      <div className="font-display font-semibold text-xs text-white mt-0.5 line-clamp-1">
                        {domain.title}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {domain.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Expanded Subcategories Bar when Domain is selected */}
            {activeDomainObj && (
              <div className="pt-3 border-t border-[var(--theme-border)] space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-sky-400">
                      Domain {String(activeDomainObj.number).padStart(2, '0')} · {activeDomainObj.subcategories.length} Subcategories
                    </div>
                    <h3 className="font-display font-semibold text-base text-white">
                      {activeDomainObj.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5 max-w-3xl">
                      {activeDomainObj.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSubcategory('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      selectedSubcategory === 'all'
                        ? 'bg-sky-500/20 border-sky-400/45 text-white'
                        : 'glass-subpanel border-[var(--theme-border)] text-slate-300 hover:text-white'
                    }`}
                  >
                    All Subcategories
                  </button>
                  {activeDomainObj.subcategories.map((sub) => {
                    const activeSub = selectedSubcategory === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setSelectedSubcategory(activeSub ? 'all' : sub.id)}
                        title={sub.summary}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          activeSub
                            ? 'bg-sky-500/20 border-sky-400/45 text-white'
                            : 'glass-subpanel border-[var(--theme-border)] text-slate-300 hover:text-white'
                        }`}
                      >
                        {sub.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Results Summary & Paginated Technology Cards */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 tabular-nums px-1">
            <span>
              {filteredCatalog.length === 0
                ? '0 matching technologies'
                : `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(
                    currentPage * PAGE_SIZE,
                    filteredCatalog.length
                  )} of ${filteredCatalog.length} technologies`}
            </span>
            {(searchQuery || selectedDomain !== 'all' || maturityFilter !== 'all' || levelFilter !== 'all' || bookmarkedOnly) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDomain('all');
                  setSelectedSubcategory('all');
                  setMaturityFilter('all');
                  setLevelFilter('all');
                  setBookmarkedOnly(false);
                }}
                className="text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>

          {paginatedCatalog.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginatedCatalog.map((entry) => {
                const domain = UNIVERSE_DOMAIN_MAP[entry.domainId];
                const sub = domain?.subcategories.find((s) => s.id === entry.subcategoryId);
                const mat = MATURITY_META_MAP[entry.maturityLevel];
                const impl = IMPLEMENTATION_STATUS_META[entry.implementationStatus];
                const prog = futureTechProgress[entry.id];
                const stagesDone = prog?.completedLessonIds?.length || 0;
                const projectsDone = prog?.completedProjectIds?.length || 0;
                const saved = isBookmarked('technology', entry.id);

                return (
                  <div
                    key={entry.id}
                    className="glass-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-[11px] font-mono text-slate-400 leading-relaxed min-w-0">
                          <span>
                            {String(domain?.number || 0).padStart(2, '0')} · {domain?.title}
                          </span>
                          {sub && (
                            <>
                              <span aria-hidden="true"> / </span>
                              <span className="text-slate-300">{sub.title}</span>
                            </>
                          )}
                          <div>
                            <span className={mat.toneClass}>{mat.label}</span>
                            <span aria-hidden="true"> · </span>
                            <span className={impl.toneClass}>{impl.label}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleItemBookmark({
                              targetType: 'technology',
                              targetId: entry.id,
                              title: entry.title,
                              phaseId: entry.domainId,
                            });
                          }}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                            saved
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
                          }`}
                          aria-label={saved ? `Remove bookmark for ${entry.title}` : `Bookmark ${entry.title}`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => openUniverseTech(entry.id)}
                        className="text-left w-full group cursor-pointer space-y-1.5"
                      >
                        <h3 className="font-display font-bold text-lg text-white group-hover:text-sky-300 transition-colors leading-snug">
                          {entry.title}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">{entry.tagline}</p>
                      </button>

                      <div className="text-[11px] text-slate-400">
                        <span className="text-slate-300 font-medium">Key Skills: </span>
                        {entry.skills.join(' · ')}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--theme-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                          {stagesDone}/9 stages
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <FolderGit2 className="w-3.5 h-3.5 text-emerald-400" />
                          {projectsDone} projects
                        </span>
                        {prog?.assessmentAttempts ? (
                          <span className="text-amber-300">Quiz: {prog.bestAssessmentScore}%</span>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => openUniverseTech(entry.id)}
                        className="inline-flex items-center gap-1.5 font-medium text-white hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>Study Module</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-300">
                No catalog technologies matched your current filters.
              </p>
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setNewTopicTitle(searchQuery.trim());
                  }}
                  className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate "{searchQuery.trim()}" as a New Tech Page</span>
                </button>
              )}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg glass-subpanel text-xs text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                      currentPage === pageNum
                        ? 'theme-btn-primary font-semibold'
                        : 'glass-subpanel text-slate-300 hover:text-white'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg glass-subpanel text-xs text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LIVE DISCOVERY */}
      {activeTab === 'discovery' && <UniverseDiscoveryPanel />}

      {/* TAB 3: ENGINEERING LABS (15 INTERACTIVE WORKBENCHES) */}
      {activeTab === 'labs' && <UniverseLabsPanel />}

      {/* TAB 4: CUSTOM LEARNING PATHS & PROGRESS */}
      {activeTab === 'paths' && <UniverseCustomPathsPanel />}

      {/* TAB 5: 6-RING TECHNOLOGY MATURITY RADAR */}
      {activeTab === 'radar' && (
        <div className="space-y-6">
          <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 flex flex-col items-center justify-center">
              <svg viewBox="-195 -195 390 390" className="w-full max-w-[360px] h-auto select-none">
                {[...MATURITY_LEVELS].reverse().map((meta) => {
                  const r = RADAR_RING_RADII[meta.id] + 10;
                  const col = RADAR_RING_COLORS[meta.id];
                  const focused = radarRingFilter === 'all' || radarRingFilter === meta.id;
                  return (
                    <circle
                      key={meta.id}
                      cx={0}
                      cy={0}
                      r={r}
                      fill="none"
                      stroke={col.stroke}
                      strokeOpacity={focused ? 0.42 : 0.14}
                      strokeWidth={1.3}
                      strokeDasharray={meta.id === 'research_stage' ? '4 4' : undefined}
                    />
                  );
                })}

                <line x1="-186" y1="0" x2="186" y2="0" stroke="rgba(148,163,184,0.16)" />
                <line x1="0" y1="-186" x2="0" y2="186" stroke="rgba(148,163,184,0.16)" />

                {radarData.points.map(({ entry, x, y, indexLabel }) => {
                  const col = RADAR_RING_COLORS[entry.maturityLevel];
                  const visible = radarRingFilter === 'all' || radarRingFilter === entry.maturityLevel;
                  const hovered = hoveredRadarEntry?.id === entry.id;
                  return (
                    <g
                      key={entry.id}
                      onMouseEnter={() => setHoveredRadarEntry(entry)}
                      onClick={() => openUniverseTech(entry.id)}
                      className="cursor-pointer"
                      style={{ opacity: visible ? 1 : 0.18 }}
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r={hovered ? 7 : 4.5}
                        fill={col.dot}
                        stroke="#09090b"
                        strokeWidth={1.2}
                      />
                      {hovered && (
                        <text
                          x={x}
                          y={y - 10}
                          textAnchor="middle"
                          fontSize="7.5"
                          fill="#ffffff"
                          className="font-mono pointer-events-none"
                        >
                          #{indexLabel}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <div className="text-[11px] text-slate-400 text-center mt-1">
                Inner rings mark established industrial standards; outer rings mark experimental and research-stage frontiers.
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Radar className="w-4 h-4 text-sky-400" />
                  <h2 className="font-display font-bold text-lg text-white">
                    Ecosystem Maturity Radar (6 Rings)
                  </h2>
                </div>
                <select
                  value={radarDomainFilter}
                  onChange={(e) => setRadarDomainFilter(e.target.value as UniverseDomainId | 'all')}
                  className="glass-input rounded-xl px-3 py-1.5 text-xs text-white cursor-pointer"
                >
                  <option value="all" className="bg-slate-900">All 24 Domains</option>
                  {UNIVERSE_DOMAINS.map((d) => (
                    <option key={d.id} value={d.id} className="bg-slate-900">
                      {String(d.number).padStart(2, '0')}. {d.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {MATURITY_LEVELS.map((meta) => {
                  const col = RADAR_RING_COLORS[meta.id];
                  const count = radarData.grouped[meta.id].length;
                  const active = radarRingFilter === meta.id;
                  return (
                    <button
                      key={meta.id}
                      type="button"
                      onClick={() => setRadarRingFilter((prev) => (prev === meta.id ? 'all' : meta.id))}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'glass-panel-elevated border-white/35'
                          : 'glass-subpanel border-[var(--theme-border)] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${col.text}`}>{meta.label}</span>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">{count}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{meta.guidance}</p>
                    </button>
                  );
                })}
              </div>

              {hoveredRadarEntry && (
                <div className="glass-subpanel rounded-xl p-3.5 border border-white/15 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      {hoveredRadarEntry.title}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {UNIVERSE_DOMAIN_MAP[hoveredRadarEntry.domainId]?.title} ·{' '}
                      {MATURITY_META_MAP[hoveredRadarEntry.maturityLevel].label} ·{' '}
                      {IMPLEMENTATION_STATUS_META[hoveredRadarEntry.implementationStatus].label}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openUniverseTech(hoveredRadarEntry.id)}
                    className="theme-btn-primary px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {radarData.filteredList.map((entry) => {
              const mat = MATURITY_META_MAP[entry.maturityLevel];
              const impl = IMPLEMENTATION_STATUS_META[entry.implementationStatus];
              const domain = UNIVERSE_DOMAIN_MAP[entry.domainId];
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => openUniverseTech(entry.id)}
                  className="glass-panel rounded-2xl p-4 text-left hover:border-white/25 border border-[var(--theme-border)] transition-all flex flex-col justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono">
                      <span className={mat.toneClass}>{mat.label}</span>
                      <span className="text-slate-500"> · </span>
                      <span className={impl.toneClass}>{impl.label}</span>
                    </div>
                    <h3 className="font-display font-semibold text-sm text-white leading-snug">
                      {entry.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{entry.tagline}</p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-[var(--theme-border)]">
                    <span className="truncate">{domain?.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
