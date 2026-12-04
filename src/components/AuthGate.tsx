import React, { useState } from 'react';
import { ArrowRight, BookOpen, BrainCircuit, Code2, Cpu, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelectorPopover } from './LanguageSelectorPopover';

export const AuthGate: React.FC = () => {
  const { signInWithGoogle } = useAcademy();
  const { t } = useLanguage();
  const [signingIn, setSigningIn] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-strong)] flex flex-col justify-between relative overflow-hidden">
      {/* Subtle atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at top right, color-mix(in srgb, var(--theme-accent) 14%, transparent), transparent 48%), radial-gradient(ellipse at bottom left, color-mix(in srgb, var(--theme-secondary) 12%, transparent), transparent 50%)',
        }}
      />

      <header className="relative z-20 border-b border-slate-800/70 bg-[var(--theme-glass-bg)] backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="min-w-0 truncate">
              <span className="font-display font-semibold text-white tracking-tight">
                {t('common.appName')}
              </span>
              <span className="hidden sm:inline text-xs text-slate-400 ms-3">
                {t('common.appSubtitle')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageSelectorPopover compact showLearningModes={false} />

            <button
              type="button"
              onClick={handleSignIn}
              disabled={signingIn}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? t('auth.connecting') : t('auth.signInGoogle')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center py-12 px-6">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">
              {t('auth.badge')}
            </p>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-white leading-[1.1] tracking-tight">
              {t('auth.heroTitle')}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              {t('auth.heroSubtitle')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <div className="glass-panel rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-sky-400 text-sm font-semibold">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  {t('auth.card1Title')}
                </div>
                <p className="text-xs text-slate-400">{t('auth.card1Desc')}</p>
              </div>
              <div className="glass-panel rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-violet-400 text-sm font-semibold">
                  <BrainCircuit className="w-4 h-4 shrink-0" />
                  {t('auth.card2Title')}
                </div>
                <p className="text-xs text-slate-400">{t('auth.card2Desc')}</p>
              </div>
              <div className="glass-panel rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-cyan-400 text-sm font-semibold">
                  <Code2 className="w-4 h-4 shrink-0" />
                  {t('auth.card3Title')}
                </div>
                <p className="text-xs text-slate-400">{t('auth.card3Desc')}</p>
              </div>
              <div className="glass-panel rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                  <Layers className="w-4 h-4 shrink-0" />
                  {t('auth.card4Title')}
                </div>
                <p className="text-xs text-slate-400">{t('auth.card4Desc')}</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-all shadow-lg shadow-sky-500/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {signingIn ? t('auth.openingSignIn') : t('auth.launchButton')}
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                {t('auth.syncedNote')}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="glass-panel-elevated rounded-2xl overflow-hidden border border-slate-800">
              <div className="relative aspect-video bg-slate-900">
                {!imgError ? (
                  <img
                    src="/src/assets/images/academy_hero_lab_1796136798766.jpg"
                    alt="AI Engineer Academy workstation laboratory"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-sky-950/40 p-8 text-center">
                    <Cpu className="w-12 h-12 text-sky-400 mb-3" />
                    <p className="text-sm font-semibold text-white">{t('auth.workstationTitle')}</p>
                    <p className="text-xs text-slate-400 mt-1">{t('auth.workstationSub')}</p>
                  </div>
                )}
              </div>
              <div className="p-5 grid grid-cols-3 gap-4 border-t border-slate-800/80 text-center">
                <div>
                  <div className="text-xl font-display font-bold text-white tabular-nums">8</div>
                  <div className="text-xs text-slate-400 mt-0.5">{t('auth.statPhases')}</div>
                </div>
                <div>
                  <div className="text-xl font-display font-bold text-sky-400 tabular-nums">16</div>
                  <div className="text-xs text-slate-400 mt-0.5">{t('auth.statSkills')}</div>
                </div>
                <div>
                  <div className="text-xl font-display font-bold text-violet-400 tabular-nums">22</div>
                  <div className="text-xs text-slate-400 mt-0.5">{t('auth.statProjects')}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-slate-800/60 py-4 px-6 text-center text-xs text-slate-500">
        {t('auth.footer')}
      </footer>
    </div>
  );
};

