import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  LANGUAGE_MAP,
  LearningLanguageMode,
  normalizeLanguageCode,
  SUPPORTED_LANGUAGES,
  SupportedLanguageCode,
} from '../i18n/languages';
import { translateKey } from '../i18n';
import { useAcademy } from './AcademyContext';
import { translateDynamicContentApi } from '../services/geminiClient';

const STORAGE_LANG_KEY = 'ai_academy_language';
const STORAGE_MODE_KEY = 'ai_academy_learning_mode';
const STORAGE_AUTODETECT_KEY = 'ai_academy_auto_detect_lang';
const STORAGE_TR_CACHE_KEY = 'ai_academy_tr_cache_v1';
const MAX_CACHE_ENTRIES = 160;

interface TranslationCacheEntry {
  key: string;
  value: unknown;
  ts: number;
}

function readLocalTranslationCache(): Record<string, TranslationCacheEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_TR_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalTranslationCache(cache: Record<string, TranslationCacheEntry>) {
  try {
    const entries = Object.values(cache)
      .sort((a, b) => b.ts - a.ts)
      .slice(0, MAX_CACHE_ENTRIES);
    const trimmed: Record<string, TranslationCacheEntry> = {};
    for (const entry of entries) trimmed[entry.key] = entry;
    localStorage.setItem(STORAGE_TR_CACHE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

function buildCacheKey(prefix: string, langCode: string, mode: string): string {
  return `${langCode}::${mode}::${prefix}`;
}

interface LanguageContextValue {
  language: SupportedLanguageCode;
  languageMeta: (typeof LANGUAGE_MAP)[SupportedLanguageCode];
  learningMode: LearningLanguageMode;
  autoDetectLanguage: boolean;
  setLanguage: (code: SupportedLanguageCode, opts?: { silent?: boolean }) => void;
  setLearningMode: (mode: LearningLanguageMode, opts?: { silent?: boolean }) => void;
  setAutoDetectLanguage: (enabled: boolean) => void;
  resetToEnglish: () => void;
  t: (key: string, vars?: Record<string, string | number | undefined>, fallback?: string) => string;
  formatNumber: (value: number) => string;
  formatDate: (date: Date | number | string, options?: Intl.DateTimeFormatOptions) => string;
  getCachedTranslation: <T = string>(cacheId: string, targetLang?: SupportedLanguageCode, mode?: 'translate' | 'bilingual') => T | null;
  translateContent: <T extends string | Record<string, unknown>>(params: {
    cacheId: string;
    content: T;
    targetLanguageCode?: SupportedLanguageCode;
    mode?: 'translate' | 'bilingual';
    domainHint?: string;
    forceRefresh?: boolean;
  }) => Promise<{ result: T; fromCache: boolean }>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, learnerMemory, updateMemoryProfile, notify } = useAcademy();

  const [language, setLanguageState] = useState<SupportedLanguageCode>(() => {
    try {
      return normalizeLanguageCode(localStorage.getItem(STORAGE_LANG_KEY) || 'en-US');
    } catch {
      return 'en-US';
    }
  });

  const [learningMode, setLearningModeState] = useState<LearningLanguageMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MODE_KEY);
      if (saved === 'english_only' || saved === 'tamil_only' || saved === 'bilingual') {
        return saved;
      }
    } catch {
      // Ignore
    }
    return 'english_only';
  });

  const [autoDetectLanguage, setAutoDetectLanguageState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUTODETECT_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const memoryHydratedRef = useRef<string | null>(null);
  const userMutatedLocallyRef = useRef(false);
  const trCacheRef = useRef<Record<string, TranslationCacheEntry>>(readLocalTranslationCache());

  // Sync HTML lang / dir / data-language whenever language changes
  useEffect(() => {
    const meta = LANGUAGE_MAP[language] || LANGUAGE_MAP['en-US'];
    document.documentElement.setAttribute('data-language', meta.code);
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, meta.code);
    } catch {
      // Ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MODE_KEY, learningMode);
    } catch {
      // Ignore
    }
  }, [learningMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AUTODETECT_KEY, String(autoDetectLanguage));
    } catch {
      // Ignore
    }
  }, [autoDetectLanguage]);

  // Hydrate saved user preferences from Firestore once per signed-in user session
  useEffect(() => {
    if (!user) {
      memoryHydratedRef.current = null;
      userMutatedLocallyRef.current = false;
      return;
    }
    if (!learnerMemory || memoryHydratedRef.current === user.uid) return;
    memoryHydratedRef.current = user.uid;

    if (!userMutatedLocallyRef.current) {
      if (learnerMemory.preferredLanguage) {
        setLanguageState(normalizeLanguageCode(learnerMemory.preferredLanguage));
      }
      if (
        learnerMemory.learningLanguageMode &&
        ['english_only', 'tamil_only', 'bilingual'].includes(learnerMemory.learningLanguageMode)
      ) {
        setLearningModeState(learnerMemory.learningLanguageMode as any);
      }
      if (typeof learnerMemory.autoDetectLanguage === 'boolean') {
        setAutoDetectLanguageState(learnerMemory.autoDetectLanguage);
      }
    }
  }, [user, learnerMemory]);

  const setLanguage = useCallback(
    (code: SupportedLanguageCode, opts?: { silent?: boolean }) => {
      const normalized = normalizeLanguageCode(code);
      userMutatedLocallyRef.current = true;
      setLanguageState(normalized);

      // Keep learning mode ergonomic when switching specifically between English & Tamil
      if (normalized === 'ta-IN' && learningMode === 'english_only') {
        setLearningModeState('bilingual');
      }

      if (user) {
        updateMemoryProfile({
          preferredLanguage: normalized,
          ...(normalized === 'ta-IN' && learningMode === 'english_only'
            ? { learningLanguageMode: 'bilingual' }
            : {}),
        }).catch(() => {});
      }

      if (!opts?.silent) {
        const meta = LANGUAGE_MAP[normalized];
        notify(
          translateKey(normalized, 'toasts.languageChanged', { lang: `${meta.nativeName} (${meta.englishName})` }),
          'success'
        );
      }
    },
    [user, learningMode, updateMemoryProfile, notify]
  );

  const setLearningMode = useCallback(
    (mode: LearningLanguageMode, opts?: { silent?: boolean }) => {
      userMutatedLocallyRef.current = true;
      setLearningModeState(mode);
      if (user) {
        updateMemoryProfile({ learningLanguageMode: mode as any }).catch(() => {});
      }
      if (!opts?.silent) {
        const label =
          mode === 'bilingual'
            ? 'English + தமிழ் (Bilingual)'
            : mode === 'tamil_only'
            ? 'தமிழ் மட்டும்'
            : 'English Only';
        notify(translateKey(language, 'toasts.learningModeChanged', { mode: label }), 'info');
      }
    },
    [user, language, updateMemoryProfile, notify]
  );

  const setAutoDetectLanguage = useCallback(
    (enabled: boolean) => {
      userMutatedLocallyRef.current = true;
      setAutoDetectLanguageState(enabled);
      if (user) {
        updateMemoryProfile({ autoDetectLanguage: enabled }).catch(() => {});
      }
    },
    [user, updateMemoryProfile]
  );

  const resetToEnglish = useCallback(() => {
    userMutatedLocallyRef.current = true;
    setLanguageState('en-US');
    setLearningModeState('english_only');
    if (user) {
      updateMemoryProfile({
        preferredLanguage: 'en-US',
        learningLanguageMode: 'english_only' as any,
      }).catch(() => {});
    }
    notify(translateKey('en-US', 'toasts.returnedEnglish'), 'info');
  }, [user, updateMemoryProfile, notify]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number | undefined>, fallback?: string) =>
      translateKey(language, key, vars, fallback),
    [language]
  );

  const formatNumber = useCallback(
    (value: number) => {
      try {
        return new Intl.NumberFormat(language).format(value);
      } catch {
        return String(value);
      }
    },
    [language]
  );

  const formatDate = useCallback(
    (date: Date | number | string, options?: Intl.DateTimeFormatOptions) => {
      try {
        const d = date instanceof Date ? date : new Date(date);
        return new Intl.DateTimeFormat(language, options || { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
      } catch {
        return String(date);
      }
    },
    [language]
  );

  const getCachedTranslation = useCallback(
    <T = string>(
      cacheId: string,
      targetLang: SupportedLanguageCode = language,
      mode: 'translate' | 'bilingual' = 'translate'
    ): T | null => {
      const k = buildCacheKey(cacheId, targetLang, mode);
      const hit = trCacheRef.current[k];
      return hit ? (hit.value as T) : null;
    },
    [language]
  );

  const translateContent = useCallback(
    async <T extends string | Record<string, unknown>>(params: {
      cacheId: string;
      content: T;
      targetLanguageCode?: SupportedLanguageCode;
      mode?: 'translate' | 'bilingual';
      domainHint?: string;
      forceRefresh?: boolean;
    }): Promise<{ result: T; fromCache: boolean }> => {
      const targetCode = params.targetLanguageCode || language;
      const mode = params.mode || 'translate';
      const cacheKey = buildCacheKey(params.cacheId, targetCode, mode);

      if (!params.forceRefresh && trCacheRef.current[cacheKey]) {
        return { result: trCacheRef.current[cacheKey].value as T, fromCache: true };
      }

      const meta = LANGUAGE_MAP[targetCode] || LANGUAGE_MAP['ta-IN'];
      const resp = await translateDynamicContentApi({
        content: params.content,
        targetLanguageCode: targetCode,
        targetLanguageName: `${meta.nativeName} (${meta.englishName})`,
        mode,
        domainHint: params.domainHint,
      });

      const value = resp.translated as T;
      trCacheRef.current[cacheKey] = { key: cacheKey, value, ts: Date.now() };
      writeLocalTranslationCache(trCacheRef.current);
      return { result: value, fromCache: Boolean(resp.cached) };
    },
    [language]
  );

  const languageMeta = useMemo(() => LANGUAGE_MAP[language] || LANGUAGE_MAP['en-US'], [language]);

  const value: LanguageContextValue = {
    language,
    languageMeta,
    learningMode,
    autoDetectLanguage,
    setLanguage,
    setLearningMode,
    setAutoDetectLanguage,
    resetToEnglish,
    t,
    formatNumber,
    formatDate,
    getCachedTranslation,
    translateContent,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}

export { SUPPORTED_LANGUAGES };
