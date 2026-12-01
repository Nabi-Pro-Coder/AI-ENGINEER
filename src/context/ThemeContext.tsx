import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ACADEMY_THEMES,
  AppearanceMode,
  DEFAULT_APPEARANCE_MODE,
  DEFAULT_THEME_ID,
  isValidAppearanceMode,
  isValidThemeId,
  ResolvedAppearance,
  THEME_MAP,
  ThemeDefinition,
  ThemeId,
  ThemePalette,
} from '../data/themes';

export type VisualEffectsLevel = 'full' | 'balanced' | 'performance';

const STORAGE_THEME_KEY = 'ai_academy_theme_id';
const STORAGE_APPEARANCE_KEY = 'ai_academy_appearance_mode';
const STORAGE_EFFECTS_KEY = 'ai_academy_visual_effects';

interface ThemeContextValue {
  themeId: ThemeId;
  appearanceMode: AppearanceMode;
  resolvedAppearance: ResolvedAppearance;
  visualEffects: VisualEffectsLevel;
  setVisualEffects: (level: VisualEffectsLevel) => void;
  systemPrefersDark: boolean;
  activeTheme: ThemeDefinition;
  activePalette: ThemePalette;
  previewThemeId: ThemeId | null;
  setPreviewThemeId: (id: ThemeId | null) => void;
  setThemeId: (id: ThemeId) => void;
  setAppearanceMode: (mode: AppearanceMode) => void;
  resetToDefault: () => void;
  themes: ThemeDefinition[];
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readStoredThemeId(): ThemeId {
  try {
    const raw = localStorage.getItem(STORAGE_THEME_KEY);
    return isValidThemeId(raw) ? raw : DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
}

function readStoredAppearanceMode(): AppearanceMode {
  try {
    const raw = localStorage.getItem(STORAGE_APPEARANCE_KEY);
    return isValidAppearanceMode(raw) ? raw : DEFAULT_APPEARANCE_MODE;
  } catch {
    return DEFAULT_APPEARANCE_MODE;
  }
}

function readStoredVisualEffects(): VisualEffectsLevel {
  try {
    const raw = localStorage.getItem(STORAGE_EFFECTS_KEY);
    if (raw === 'full' || raw === 'balanced' || raw === 'performance') return raw;
    return 'balanced';
  } catch {
    return 'balanced';
  }
}

export function applyPaletteToDocument(
  themeId: ThemeId,
  resolvedAppearance: ResolvedAppearance,
  palette: ThemePalette
) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  root.setAttribute('data-theme', themeId);
  root.setAttribute('data-appearance', resolvedAppearance);
  root.classList.toggle('dark', resolvedAppearance === 'dark');
  root.style.colorScheme = resolvedAppearance;

  // Semantic Theme Design Tokens
  root.style.setProperty('--theme-bg', palette.bg);
  root.style.setProperty('--theme-bg-sidebar', palette.bgSidebar);
  root.style.setProperty('--theme-surface-deep', palette.surfaceDeep);
  root.style.setProperty('--theme-surface', palette.surface);
  root.style.setProperty('--theme-surface-muted', palette.surfaceMuted);
  root.style.setProperty('--theme-border', palette.border);
  root.style.setProperty('--theme-border-strong', palette.borderStrong);
  root.style.setProperty('--theme-text-strong', palette.textStrong);
  root.style.setProperty('--theme-text', palette.text);
  root.style.setProperty('--theme-text-secondary', palette.textSecondary);
  root.style.setProperty('--theme-text-muted', palette.textMuted);
  root.style.setProperty('--theme-text-subtle', palette.textSubtle);
  root.style.setProperty('--theme-accent', palette.accent);
  root.style.setProperty('--theme-accent-hover', palette.accentHover);
  root.style.setProperty('--theme-accent-fg', palette.accentFg);
  root.style.setProperty('--theme-accent-fg-soft', palette.accentFgSoft);
  root.style.setProperty('--theme-accent-contrast', palette.accentContrast);
  root.style.setProperty('--theme-secondary', palette.secondary);
  root.style.setProperty('--theme-secondary-fg', palette.secondaryFg);
  root.style.setProperty('--theme-secondary-fg-soft', palette.secondaryFgSoft);
  root.style.setProperty('--theme-tertiary-fg', palette.tertiaryFg);
  root.style.setProperty('--theme-glass-bg', palette.glassBg);
  root.style.setProperty('--theme-glass-elevated', palette.glassElevated);
  root.style.setProperty('--theme-glass-border', palette.glassBorder);
  root.style.setProperty('--theme-shadow', palette.shadow);
  root.style.setProperty('--theme-code-bg', palette.codeBg);
  root.style.setProperty('--theme-code-header', palette.codeHeader);
  root.style.setProperty('--theme-code-text', palette.codeText);
  root.style.setProperty('--theme-selection-bg', palette.selectionBg);
  root.style.setProperty('--theme-selection-text', palette.selectionText);

  // Remap Tailwind v4 core surface/text/accent tokens so every view updates seamlessly
  root.style.setProperty('--color-slate-950', palette.surfaceDeep);
  root.style.setProperty('--color-slate-900', palette.surface);
  root.style.setProperty('--color-slate-800', palette.border);
  root.style.setProperty('--color-slate-700', palette.borderStrong);
  root.style.setProperty('--color-slate-600', palette.textSubtle);
  root.style.setProperty('--color-slate-500', palette.textSubtle);
  root.style.setProperty('--color-slate-400', palette.textMuted);
  root.style.setProperty('--color-slate-300', palette.textSecondary);
  root.style.setProperty('--color-slate-200', palette.text);
  root.style.setProperty('--color-slate-100', palette.textStrong);
  root.style.setProperty('--color-white', palette.textStrong);

  root.style.setProperty('--color-sky-500', palette.accent);
  root.style.setProperty('--color-sky-400', palette.accentFg);
  root.style.setProperty('--color-sky-300', palette.accentFg);
  root.style.setProperty('--color-sky-200', palette.accentFgSoft);
  root.style.setProperty('--color-sky-100', palette.textStrong);

  root.style.setProperty('--color-violet-500', palette.secondary);
  root.style.setProperty('--color-violet-400', palette.secondaryFg);
  root.style.setProperty('--color-violet-300', palette.secondaryFg);
  root.style.setProperty('--color-violet-200', palette.secondaryFgSoft);

  root.style.setProperty('--color-cyan-400', palette.tertiaryFg);
  root.style.setProperty('--color-cyan-300', palette.tertiaryFg);

  // Light-mode readability compensation for semantic status colors
  if (resolvedAppearance === 'light') {
    root.style.setProperty('--color-emerald-950', '#ecfdf5');
    root.style.setProperty('--color-emerald-400', '#059669');
    root.style.setProperty('--color-emerald-300', '#047857');
    root.style.setProperty('--color-emerald-200', '#065f46');
    root.style.setProperty('--color-emerald-100', '#064e3b');

    root.style.setProperty('--color-amber-950', '#fffbeb');
    root.style.setProperty('--color-amber-400', '#b45309');
    root.style.setProperty('--color-amber-300', '#92400e');
    root.style.setProperty('--color-amber-200', '#78350f');
    root.style.setProperty('--color-amber-100', '#451a03');

    root.style.setProperty('--color-rose-950', '#fff1f2');
    root.style.setProperty('--color-rose-400', '#e11d48');
    root.style.setProperty('--color-rose-300', '#be123c');
    root.style.setProperty('--color-rose-200', '#9f1239');
    root.style.setProperty('--color-rose-100', '#881337');
  } else {
    root.style.removeProperty('--color-emerald-950');
    root.style.removeProperty('--color-emerald-400');
    root.style.removeProperty('--color-emerald-300');
    root.style.removeProperty('--color-emerald-200');
    root.style.removeProperty('--color-emerald-100');

    root.style.removeProperty('--color-amber-950');
    root.style.removeProperty('--color-amber-400');
    root.style.removeProperty('--color-amber-300');
    root.style.removeProperty('--color-amber-200');
    root.style.removeProperty('--color-amber-100');

    root.style.removeProperty('--color-rose-950');
    root.style.removeProperty('--color-rose-400');
    root.style.removeProperty('--color-rose-300');
    root.style.removeProperty('--color-rose-200');
    root.style.removeProperty('--color-rose-100');
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeIdState] = useState<ThemeId>(readStoredThemeId);
  const [appearanceMode, setAppearanceModeState] = useState<AppearanceMode>(readStoredAppearanceMode);
  const [visualEffects, setVisualEffectsState] = useState<VisualEffectsLevel>(readStoredVisualEffects);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(getSystemPrefersDark);
  const [previewThemeId, setPreviewThemeId] = useState<ThemeId | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    setSystemPrefersDark(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedAppearance: ResolvedAppearance =
    appearanceMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : appearanceMode;

  const effectiveThemeId = previewThemeId || themeId;
  const activeTheme = THEME_MAP[effectiveThemeId] || THEME_MAP[DEFAULT_THEME_ID];
  const activePalette = activeTheme[resolvedAppearance];

  useEffect(() => {
    applyPaletteToDocument(effectiveThemeId, resolvedAppearance, activePalette);
  }, [effectiveThemeId, resolvedAppearance, activePalette]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-visual-effects', visualEffects);
  }, [visualEffects]);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id);
    setPreviewThemeId(null);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, id);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const setAppearanceMode = useCallback((mode: AppearanceMode) => {
    setAppearanceModeState(mode);
    try {
      localStorage.setItem(STORAGE_APPEARANCE_KEY, mode);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const setVisualEffects = useCallback((level: VisualEffectsLevel) => {
    setVisualEffectsState(level);
    try {
      localStorage.setItem(STORAGE_EFFECTS_KEY, level);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const resetToDefault = useCallback(() => {
    setThemeIdState(DEFAULT_THEME_ID);
    setAppearanceModeState(DEFAULT_APPEARANCE_MODE);
    setVisualEffectsState('balanced');
    setPreviewThemeId(null);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, DEFAULT_THEME_ID);
      localStorage.setItem(STORAGE_APPEARANCE_KEY, DEFAULT_APPEARANCE_MODE);
      localStorage.setItem(STORAGE_EFFECTS_KEY, 'balanced');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeId,
      appearanceMode,
      resolvedAppearance,
      visualEffects,
      setVisualEffects,
      systemPrefersDark,
      activeTheme,
      activePalette,
      previewThemeId,
      setPreviewThemeId,
      setThemeId,
      setAppearanceMode,
      resetToDefault,
      themes: ACADEMY_THEMES,
    }),
    [
      themeId,
      appearanceMode,
      resolvedAppearance,
      visualEffects,
      setVisualEffects,
      systemPrefersDark,
      activeTheme,
      activePalette,
      previewThemeId,
      setThemeId,
      setAppearanceMode,
      resetToDefault,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
