import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Languages, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LearningLanguageMode, SUPPORTED_LANGUAGES } from '../i18n/languages';

interface LanguageSelectorPopoverProps {
  compact?: boolean;
  showLearningModes?: boolean;
  className?: string;
}

export const LanguageSelectorPopover: React.FC<LanguageSelectorPopoverProps> = ({
  compact = false,
  showLearningModes = true,
  className = '',
}) => {
  const {
    language,
    languageMeta,
    learningMode,
    setLanguage,
    setLearningMode,
    resetToEnglish,
    t,
  } = useLanguage();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const modes: { id: LearningLanguageMode; label: string }[] = [
    { id: 'english_only', label: t('header.englishShort') },
    { id: 'tamil_only', label: t('header.tamilShort') },
    { id: 'bilingual', label: t('header.bilingualShort') },
  ];

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={t('header.languageLabel')}
        className={`flex items-center gap-1.5 rounded-xl glass-subpanel border border-white/10 hover:border-white/20 text-slate-200 hover:text-white transition-all cursor-pointer shrink-0 ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
        <span className="font-medium whitespace-nowrap">
          {compact ? languageMeta.shortCode : languageMeta.nativeName}
        </span>
        {showLearningModes && learningMode === 'bilingual' && (
          <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/25">
            {t('header.bilingualShort')}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl glass-panel-elevated border border-white/15 shadow-2xl p-3 z-50 space-y-3">
          {showLearningModes && (
            <div className="space-y-1.5 pb-2.5 border-b border-white/10">
              <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                <span className="flex items-center gap-1.5 font-medium">
                  <Languages className="w-3.5 h-3.5 text-sky-400" />
                  {t('header.learningModeLabel')}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {modes.map((m) => {
                  const active = learningMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setLearningMode(m.id)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer border ${
                        active
                          ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                          : 'glass-subpanel border-white/5 text-slate-300 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between px-1 pb-1">
              <span className="text-[11px] font-medium text-slate-400">
                {t('header.languageLabel')}
              </span>
              {(language !== 'en-US' || learningMode !== 'english_only') && (
                <button
                  type="button"
                  onClick={() => {
                    resetToEnglish();
                    setOpen(false);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t('header.returnToEnglish')}
                </button>
              )}
            </div>

            <div className="max-h-64 overflow-y-auto pr-1 space-y-1">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isSelected = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-sky-500/15 border-sky-400/40 text-white'
                        : 'border-transparent hover:bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-medium truncate">{lang.nativeName}</div>
                      <div className="text-[11px] text-slate-400 truncate">{lang.englishName}</div>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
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
