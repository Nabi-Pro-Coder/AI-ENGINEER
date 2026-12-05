import React from 'react';
import {
  BookOpenCheck,
  Check,
  Globe,
  Languages,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  LanguageMetadata,
  LearningLanguageMode,
  SUPPORTED_LANGUAGES,
} from '../i18n/languages';

export const LanguageSettingsPanel: React.FC = () => {
  const {
    language,
    languageMeta,
    learningMode,
    autoDetectLanguage,
    setLanguage,
    setLearningMode,
    setAutoDetectLanguage,
    resetToEnglish,
    t,
  } = useLanguage();

  const primaryLanguages = SUPPORTED_LANGUAGES.filter((l) => l.priorityTier === 'primary');
  const indianLanguages = SUPPORTED_LANGUAGES.filter((l) => l.priorityTier === 'indian');
  const globalLanguages = SUPPORTED_LANGUAGES.filter((l) => l.priorityTier === 'global');

  const learningModes: {
    id: LearningLanguageMode;
    title: string;
    desc: string;
    badge: string;
  }[] = [
    {
      id: 'english_only',
      title: t('settings.modeEnglishTitle'),
      desc: t('settings.modeEnglishDesc'),
      badge: 'EN',
    },
    {
      id: 'tamil_only',
      title: t('settings.modeTamilTitle'),
      desc: t('settings.modeTamilDesc'),
      badge: 'தமிழ்',
    },
    {
      id: 'bilingual',
      title: t('settings.modeBilingualTitle'),
      desc: t('settings.modeBilingualDesc'),
      badge: 'EN + தமிழ்',
    },
  ];

  const renderLanguageCard = (lang: LanguageMetadata) => {
    const selected = language === lang.code;
    return (
      <button
        key={lang.code}
        type="button"
        aria-pressed={selected}
        onClick={() => setLanguage(lang.code)}
        className={`group text-left rounded-2xl p-3.5 transition-all cursor-pointer border ${
          selected
            ? 'bg-sky-500/15 border-sky-400/50 shadow-[0_0_20px_rgba(56,189,248,0.12)]'
            : 'glass-subpanel border-white/10 hover:border-white/25'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white truncate">{lang.nativeName}</div>
            <div className="text-xs text-slate-400 truncate">
              {lang.englishName} · {lang.code}
            </div>
          </div>
          {selected ? (
            <span className="w-5 h-5 rounded-full bg-sky-500/25 border border-sky-400/50 flex items-center justify-center shrink-0">
              <Check className="w-3 h-3 text-sky-300" />
            </span>
          ) : (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-slate-400 shrink-0">
              {lang.shortCode}
            </span>
          )}
        </div>
        <p className="mt-2 text-[11px] text-slate-400 line-clamp-1">{lang.sampleGreeting}</p>
      </button>
    );
  };

  return (
    <section className="glass-panel rounded-3xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-sky-400 shrink-0" />
            {t('settings.langSectionTitle')}
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            {t('settings.langSectionSubtitle')}
          </p>
        </div>

        {(language !== 'en-US' || learningMode !== 'english_only') && (
          <button
            type="button"
            onClick={resetToEnglish}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-subpanel border border-sky-400/30 hover:border-sky-400/60 text-xs font-medium text-sky-200 transition-all cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('settings.returnEnglishBtn')}
          </button>
        )}
      </div>

      {/* Active & Default Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="glass-subpanel rounded-2xl p-4 border border-white/10">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            {t('settings.activeLanguageLabel')}
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white">
              {languageMeta.nativeName} ({languageMeta.englishName})
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/30">
              {languageMeta.code}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">{languageMeta.sampleGreeting}</p>
        </div>

        <div className="glass-subpanel rounded-2xl p-4 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {t('settings.defaultLanguageLabel')}
            </div>
            <div className="mt-1 text-sm font-semibold text-white">English (en-US)</div>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">{t('learning.codePreservedNote')}</p>
        </div>
      </div>

      {/* Bilingual Learning Content Mode */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            {t('settings.bilingualModeTitle')}
          </h3>
          <p className="text-xs text-slate-400">{t('settings.bilingualModeDesc')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {learningModes.map((mode) => {
            const active = learningMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => setLearningMode(mode.id)}
                className={`text-left rounded-2xl p-4 transition-all cursor-pointer border ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.12)]'
                    : 'glass-subpanel border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/5 text-slate-200">
                    {mode.badge}
                  </span>
                  {active && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                </div>
                <div className="mt-2.5 text-sm font-semibold text-white">{mode.title}</div>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{mode.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Auto-detect input language toggle */}
      <div className="glass-subpanel rounded-2xl p-4 border border-white/10 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400 shrink-0" />
            {t('settings.autoDetectTitle')}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">{t('settings.autoDetectDesc')}</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={autoDetectLanguage}
          onClick={() => setAutoDetectLanguage(!autoDetectLanguage)}
          className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
            autoDetectLanguage ? 'bg-sky-500' : 'bg-slate-700'
          }`}
        >
          <span
            className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
              autoDetectLanguage ? 'translate-x-6' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* 16 Language Tiers */}
      <div className="space-y-5 pt-2 border-t border-white/10">
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <Languages className="w-3.5 h-3.5" />
            {t('settings.primaryLanguages')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {primaryLanguages.map(renderLanguageCard)}
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t('settings.indianLanguages')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {indianLanguages.map(renderLanguageCard)}
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t('settings.globalLanguages')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {globalLanguages.map(renderLanguageCard)}
          </div>
        </div>
      </div>
    </section>
  );
};
