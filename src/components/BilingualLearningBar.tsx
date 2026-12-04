import React, { useEffect, useState } from 'react';
import { CheckCircle2, Globe, Languages, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGE_MAP, LearningLanguageMode } from '../i18n/languages';
import { useAcademy } from '../context/AcademyContext';

interface BilingualLearningBarProps<T extends string | Record<string, unknown>> {
  cacheId: string;
  domainHint?: string;
  sourcePayload: T;
  isTranslated: boolean;
  translatedMode?: 'translate' | 'bilingual' | null;
  fromCache?: boolean;
  compact?: boolean;
  autoApplyFromCache?: boolean;
  onTranslated: (result: T, mode: 'translate' | 'bilingual', fromCache: boolean) => void;
  onShowOriginal: () => void;
}

export function BilingualLearningBar<T extends string | Record<string, unknown>>({
  cacheId,
  domainHint,
  sourcePayload,
  isTranslated,
  translatedMode,
  fromCache = false,
  compact = false,
  autoApplyFromCache = true,
  onTranslated,
  onShowOriginal,
}: BilingualLearningBarProps<T>) {
  const {
    language,
    languageMeta,
    learningMode,
    setLearningMode,
    translateContent,
    getCachedTranslation,
    t,
  } = useLanguage();
  const { notify } = useAcademy();
  const [loadingMode, setLoadingMode] = useState<'translate' | 'bilingual' | null>(null);

  const targetLangCode = language === 'en-US' ? 'ta-IN' : language;
  const targetLangMeta = LANGUAGE_MAP[targetLangCode] || LANGUAGE_MAP['ta-IN'];

  // Auto-apply cached translation when switching content items if user is already in Tamil or Bilingual mode
  useEffect(() => {
    if (!autoApplyFromCache) return;
    if (learningMode === 'english_only' && language === 'en-US') return;
    const desiredMode: 'translate' | 'bilingual' =
      learningMode === 'bilingual' ? 'bilingual' : 'translate';
    const cached = getCachedTranslation<T>(cacheId, targetLangCode, desiredMode);
    if (cached) {
      onTranslated(cached, desiredMode, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheId, targetLangCode, learningMode]);

  const handleRunTranslate = async (mode: 'translate' | 'bilingual') => {
    setLoadingMode(mode);
    try {
      const { result, fromCache: hit } = await translateContent({
        cacheId,
        content: sourcePayload,
        targetLanguageCode: targetLangCode,
        mode,
        domainHint,
      });
      onTranslated(result, mode, hit);
    } catch (err) {
      notify(err instanceof Error ? err.message : t('errors.translationFailed'), 'error');
    } finally {
      setLoadingMode(null);
    }
  };

  const modes: { id: LearningLanguageMode; label: string }[] = [
    { id: 'english_only', label: t('header.englishShort') },
    { id: 'tamil_only', label: t('header.tamilShort') },
    { id: 'bilingual', label: t('header.bilingualShort') },
  ];

  return (
    <div
      className={`rounded-2xl glass-subpanel border border-white/10 ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      } flex flex-wrap items-center justify-between gap-2.5`}
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
          <Languages className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--theme-accent)' }} />
          {!compact && <span>{t('learning.bilingualConceptCard')}</span>}
        </span>

        <div className="inline-flex items-center rounded-xl bg-black/25 p-0.5 border border-white/10">
          {modes.map((m) => {
            const active = learningMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setLearningMode(m.id, { silent: true });
                  if (m.id === 'english_only') {
                    onShowOriginal();
                  } else if (m.id === 'bilingual') {
                    void handleRunTranslate('bilingual');
                  } else {
                    void handleRunTranslate('translate');
                  }
                }}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  active ? 'text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: 'color-mix(in srgb, var(--theme-accent) 28%, transparent)',
                      }
                    : undefined
                }
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {isTranslated && fromCache && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/25 text-[10px] font-mono text-emerald-300">
            <CheckCircle2 className="w-3 h-3" />
            {t('learning.cachedBadge')}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={loadingMode !== null}
          onClick={() => void handleRunTranslate('translate')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-panel text-xs font-medium text-slate-200 hover:text-white border border-white/15 cursor-pointer disabled:opacity-50"
        >
          {loadingMode === 'translate' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Globe className="w-3.5 h-3.5" style={{ color: 'var(--theme-accent)' }} />
          )}
          <span style={{ fontFamily: targetLangMeta.fontHint }}>
            {t('learning.translateSectionBtn', {
              lang: language === 'en-US' ? 'தமிழ்' : languageMeta.nativeName,
            })}
          </span>
        </button>

        <button
          type="button"
          disabled={loadingMode !== null}
          onClick={() => void handleRunTranslate('bilingual')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer disabled:opacity-50 ${
            isTranslated && translatedMode === 'bilingual'
              ? 'text-white border-sky-400/50 bg-sky-500/20'
              : 'glass-panel text-sky-200 hover:text-white border-white/15'
          }`}
        >
          {loadingMode === 'bilingual' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          )}
          <span>{t('learning.showBilingualBtn')}</span>
        </button>

        {isTranslated && (
          <button
            type="button"
            onClick={onShowOriginal}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t('common.showOriginal')}</span>
          </button>
        )}
      </div>

      {!compact && (
        <div className="w-full text-[11px] text-slate-400 pt-0.5">
          {loadingMode ? t('learning.translatingContent') : t('learning.codePreservedNote')}
        </div>
      )}
    </div>
  );
}
