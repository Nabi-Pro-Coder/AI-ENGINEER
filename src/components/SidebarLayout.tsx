import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  Cpu,
  FileSearch2,
  FolderKanban,
  GraduationCap,
  Languages,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Network,
  Orbit,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Settings,
  StickyNote,
  X,
  AlertCircle,
  Info,
} from 'lucide-react';
import { PHASE_MAP } from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { LearningLanguageMode, SUPPORTED_LANGUAGES } from '../i18n/languages';
import { NavSectionId } from '../types/academy';
import { GlobalSearchModal } from './GlobalSearchModal';

interface NavItemConfig {
  id: NavSectionId;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { id: 'tutor', labelKey: 'nav.tutor', icon: Bot },
  { id: 'roadmap', labelKey: 'nav.roadmap', icon: Compass },
  { id: 'courses', labelKey: 'nav.courses', icon: BookOpen },
  { id: 'training', labelKey: 'nav.training', icon: GraduationCap },
  { id: 'coding-lab', labelKey: 'nav.codingLab', icon: Code2 },
  { id: 'projects', labelKey: 'nav.projects', icon: FolderKanban },
  { id: 'tech-universe', labelKey: 'nav.techUniverse', icon: Orbit },
  { id: 'research', labelKey: 'nav.research', icon: FileSearch2 },
  { id: 'career', labelKey: 'nav.career', icon: Briefcase },
  { id: 'revision', labelKey: 'nav.revision', icon: RotateCcw },
  { id: 'notes', labelKey: 'nav.notes', icon: StickyNote },
  { id: 'resources', labelKey: 'nav.resources', icon: Library },
  { id: 'skill-map', labelKey: 'nav.skillMap', icon: Network },
  { id: 'settings', labelKey: 'nav.settings', icon: Settings },
];

export const SidebarLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    signOutUser,
    activeNav,
    setActiveNav,
    learnerMemory,
    derivedStats,
    setGlobalSearchOpen,
    toasts,
    dismissToast,
  } = useAcademy();
  const {
    language,
    languageMeta,
    learningMode,
    setLanguage,
    setLearningMode,
    resetToEnglish,
    t,
  } = useLanguage();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [langMenuOpen]);

  const localizedNavItems = useMemo(
    () =>
      NAV_ITEMS.map((item) => ({
        ...item,
        label: t(item.labelKey),
      })),
    [t]
  );

  const currentPhase = PHASE_MAP[learnerMemory?.currentPhaseId || 'phase-1'];
  const normalizedNav = activeNav === 'future-tech' ? 'tech-universe' : activeNav;
  const activeLabel =
    localizedNavItems.find((n) => n.id === normalizedNav)?.label || t('nav.dashboard');

  const handleSelectNav = (id: NavSectionId) => {
    setActiveNav(id);
    setMobileOpen(false);
  };

  const quickModes: { id: LearningLanguageMode; label: string }[] = [
    { id: 'english_only', label: t('header.englishShort') },
    { id: 'tamil_only', label: t('header.tamilShort') },
    { id: 'bilingual', label: t('header.bilingualShort') },
  ];

  return (
    <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-strong)] flex">
      {/* Desktop Sidebar Rail */}
      <aside
        className={`hidden lg:flex flex-col border-r border-[var(--theme-glass-border)] bg-[var(--theme-glass-bg)]/85 backdrop-blur-2xl sticky top-0 h-screen transition-all duration-200 shrink-0 shadow-2xl z-40 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
        style={{
          boxShadow: '0 0 35px -5px rgba(0, 0, 0, 0.45), inset -1px 0 0 0 rgba(255, 255, 255, 0.05)',
        }}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--theme-glass-border)]">
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 shadow-md transition-transform duration-200 hover:scale-105"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--theme-accent) 22%, transparent)',
                  borderColor: 'color-mix(in srgb, var(--theme-accent) 45%, transparent)',
                  color: 'var(--theme-accent)',
                  boxShadow: '0 0 16px -2px color-mix(in srgb, var(--theme-accent) 35%, transparent)',
                }}
              >
                <Cpu className="w-4 h-4" />
              </div>
              <span className="font-display font-semibold text-sm text-[var(--theme-text-strong)] truncate">
                {t('common.appName')}
              </span>
            </div>
          )}
          {collapsed && (
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 shadow-md mx-auto"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--theme-accent) 22%, transparent)',
                borderColor: 'color-mix(in srgb, var(--theme-accent) 45%, transparent)',
                color: 'var(--theme-accent)',
                boxShadow: '0 0 16px -2px color-mix(in srgb, var(--theme-accent) 35%, transparent)',
              }}
            >
              <Cpu className="w-4 h-4" />
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer mx-auto lg:mx-0"
            title={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {localizedNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = normalizedNav === item.id;
            const badgeCount =
              item.id === 'revision' && derivedStats.dueRevisions.length > 0
                ? derivedStats.dueRevisions.length
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 cursor-pointer border ${
                  isActive
                    ? 'font-medium shadow-md'
                    : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-white/5'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: 'color-mix(in srgb, var(--theme-accent) 20%, transparent)',
                        borderColor: 'color-mix(in srgb, var(--theme-accent) 40%, transparent)',
                        color: 'var(--theme-text-strong)',
                        boxShadow: '0 0 18px -4px color-mix(in srgb, var(--theme-accent) 35%, transparent), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
                      }
                    : undefined
                }
              >
                <div className={`flex items-center gap-3 min-w-0 ${collapsed ? 'mx-auto' : ''}`}>
                  <span
                    className="shrink-0 transition-colors text-slate-400"
                    style={isActive ? { color: 'var(--theme-accent)' } : undefined}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!collapsed && badgeCount !== null && (
                  <span className="text-xs font-mono text-amber-300 tabular-nums shrink-0">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--theme-glass-border)] space-y-2.5">
          {!collapsed && (
            <div className="px-2.5 py-2.5 rounded-xl glass-subpanel space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t('nav.curriculum')}</span>
                <span className="font-mono text-sky-400 tabular-nums">
                  {derivedStats.overallProgressPercent}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                <div
                  className="h-full bg-sky-400 rounded-full transition-all duration-300"
                  style={{ width: `${derivedStats.overallProgressPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                <span className="truncate">
                  {t('nav.levelShort', { level: derivedStats.levelNumber })} · {derivedStats.levelTitle}
                </span>
                <span className="font-mono text-violet-300 tabular-nums shrink-0">
                  {t('nav.xpShort', { xp: derivedStats.totalXp })}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 px-1">
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-xs font-medium text-white truncate">
                  {learnerMemory?.preferredName || user?.displayName || 'Student'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
              </div>
            )}
            <button
              type="button"
              onClick={signOutUser}
              title={t('nav.signOut')}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-slate-800/70 transition-colors shrink-0 cursor-pointer mx-auto lg:mx-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/65 backdrop-blur-sm flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 bg-[var(--theme-bg-sidebar)] border-r border-slate-800 h-full flex flex-col p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-sky-400" />
                <span className="font-display font-semibold text-sm text-white">
                  {t('common.appName')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto space-y-1">
              {localizedNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = normalizedNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm cursor-pointer ${
                      isActive
                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/25 font-medium'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={signOutUser}
              className="mt-3 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-rose-300 hover:bg-slate-800/60 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('nav.signOut')}</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="sticky top-0 z-30 px-3 sm:px-6 pt-3 pb-2">
          <header className="glass-nav-pill rounded-2xl h-15 px-4 sm:px-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors cursor-pointer"
                aria-label={t('nav.openMenu')}
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="text-sm font-display font-semibold text-white truncate">
                  {activeLabel}
                </div>
                <div className="hidden sm:block text-xs text-slate-400 truncate tabular-nums">
                  {t('nav.phaseProgress', {
                    phase: currentPhase?.number || 1,
                    title: currentPhase?.title || 'Python Programming',
                    done: derivedStats.completedLessonsCount,
                    total: derivedStats.totalLessons,
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Global Language & Bilingual Switcher */}
              <div className="relative" ref={langMenuRef}>
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((o) => !o)}
                  aria-label={t('header.languageLabel')}
                  aria-expanded={langMenuOpen}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-subpanel text-xs text-slate-200 hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--theme-accent)' }} />
                  <span className="font-medium" style={{ fontFamily: languageMeta.fontHint }}>
                    {languageMeta.shortCode}
                  </span>
                  {learningMode === 'bilingual' && (
                    <span className="hidden md:inline text-[10px] font-mono text-sky-300 bg-sky-500/15 px-1.5 py-0.5 rounded">
                      {t('header.bilingualShort')}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3 h-3 text-slate-400 transition-transform ${
                      langMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {langMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 sm:w-80 glass-panel-elevated rounded-2xl p-3.5 shadow-2xl border border-white/15 z-50 space-y-3">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        {t('header.learningModeLabel')}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {quickModes.map((m) => {
                          const active = learningMode === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setLearningMode(m.id)}
                              className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                                active
                                  ? 'text-white border-sky-400/50 bg-sky-500/20'
                                  : 'glass-subpanel border-transparent text-slate-300 hover:text-white'
                              }`}
                            >
                              {m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-white/10 pt-2.5">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        {t('header.languageLabel')} ({SUPPORTED_LANGUAGES.length})
                      </div>
                      <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                        {SUPPORTED_LANGUAGES.map((lang) => {
                          const active = language === lang.code;
                          return (
                            <button
                              key={lang.code}
                              type="button"
                              onClick={() => {
                                setLanguage(lang.code);
                                setLangMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                active
                                  ? 'bg-sky-500/20 text-white border border-sky-400/40'
                                  : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                              }`}
                            >
                              <span
                                className="font-medium truncate"
                                style={{ fontFamily: lang.fontHint }}
                              >
                                {lang.nativeName}{' '}
                                <span className="text-slate-400 font-normal">
                                  ({lang.englishName})
                                </span>
                              </span>
                              {active && <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                      {(language !== 'en-US' || learningMode !== 'english_only') && (
                        <button
                          type="button"
                          onClick={() => {
                            resetToEnglish();
                            setLangMenuOpen(false);
                          }}
                          className="text-[11px] text-amber-300 hover:text-amber-200 cursor-pointer"
                        >
                          {t('header.returnToEnglish')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveNav('settings');
                          setLangMenuOpen(false);
                        }}
                        className="text-[11px] text-sky-300 hover:text-sky-200 ml-auto cursor-pointer"
                      >
                        {t('header.manageInSettings')}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setGlobalSearchOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-subpanel text-xs text-slate-300 hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" style={{ color: 'var(--theme-accent)' }} />
                <span className="hidden sm:inline">{t('nav.searchAcademy')}</span>
                <span className="hidden md:inline font-mono text-[10px] text-slate-400 ml-1">
                  ⌘K
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveNav('tutor')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-md"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--theme-secondary) 20%, transparent)',
                  borderColor: 'color-mix(in srgb, var(--theme-secondary) 40%, transparent)',
                  borderWidth: '1px',
                  color: 'var(--theme-secondary-fg)',
                  boxShadow: '0 0 16px -4px color-mix(in srgb, var(--theme-secondary) 30%, transparent), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
                }}
              >
                <Bot className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('nav.askAiTutor')}</span>
              </button>
            </div>
          </header>
        </div>

        <main className="flex-1 p-3 sm:p-5 lg:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-xs backdrop-blur-md ${
                toast.type === 'success'
                  ? 'bg-emerald-950/90 border-emerald-500/35 text-emerald-100'
                  : toast.type === 'error'
                  ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
                  : 'bg-slate-900/95 border-slate-700 text-slate-200'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              )}
              <span className="flex-1 leading-relaxed">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <GlobalSearchModal />
    </div>
  );
};
