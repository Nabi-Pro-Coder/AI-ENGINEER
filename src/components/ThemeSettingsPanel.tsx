import React from 'react';
import { Check, Gauge, Monitor, Moon, Palette, RotateCcw, Sparkles, Sun, Zap } from 'lucide-react';
import { useTheme, VisualEffectsLevel } from '../context/ThemeContext';
import { useAcademy } from '../context/AcademyContext';
import { AppearanceMode, ThemeDefinition } from '../data/themes';

const VISUAL_EFFECTS_OPTIONS: {
  id: VisualEffectsLevel;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'full',
    label: 'Ultra Glass',
    description: 'Triple-layer frosted glass, rich reflections & ambient glow',
    icon: Sparkles,
  },
  {
    id: 'balanced',
    label: 'Balanced (Recommended)',
    description: 'Optimal 60fps glass blur, specular edge & crisp text',
    icon: Zap,
  },
  {
    id: 'performance',
    label: 'Performance Mode',
    description: 'Reduced blur overhead, ideal for laptops & low-power GPUs',
    icon: Gauge,
  },
];

const APPEARANCE_OPTIONS: {
  id: AppearanceMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'light',
    label: 'Light Mode',
    description: 'Daylight-optimized light palette',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'Dark Mode',
    description: 'Low-glare dark studio palette',
    icon: Moon,
  },
  {
    id: 'system',
    label: 'System Mode',
    description: 'Matches device appearance',
    icon: Monitor,
  },
];

export const ThemeSettingsPanel: React.FC = () => {
  const {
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
    themes,
  } = useTheme();
  const { notify } = useAcademy();

  const standardThemes = themes.filter((t) => t.category === 'standard');
  const signatureThemes = themes.filter((t) => t.category === 'signature');

  const handleSelectTheme = (theme: ThemeDefinition) => {
    setThemeId(theme.id);
    notify(`Applied ${theme.name} (${resolvedAppearance} mode).`, 'success');
  };

  const handleSelectAppearance = (mode: AppearanceMode) => {
    setAppearanceMode(mode);
    const label = mode === 'system' ? `System (${systemPrefersDark ? 'Dark' : 'Light'})` : mode;
    notify(`Appearance switched to ${label}.`, 'info');
  };

  const handleSelectVisualEffects = (level: VisualEffectsLevel) => {
    setVisualEffects(level);
    const label =
      level === 'full'
        ? 'Ultra Glass (Maximum Reflections)'
        : level === 'balanced'
        ? 'Balanced Glass (Recommended)'
        : 'Performance Mode';
    notify(`Visual fidelity set to ${label}.`, 'info');
  };

  const handleReset = () => {
    resetToDefault();
    notify('Appearance reset to default Obsidian Gold (Dark Mode).', 'info');
  };

  const renderThemeCard = (theme: ThemeDefinition) => {
    const isSelected = themeId === theme.id;
    const isPreviewing = previewThemeId === theme.id;
    const palette = theme[resolvedAppearance];
    const isSignature = theme.category === 'signature';

    return (
      <button
        key={theme.id}
        type="button"
        aria-pressed={isSelected}
        onClick={() => handleSelectTheme(theme)}
        onMouseEnter={() => setPreviewThemeId(theme.id)}
        onMouseLeave={() => setPreviewThemeId(null)}
        onFocus={() => setPreviewThemeId(theme.id)}
        onBlur={() => setPreviewThemeId(null)}
        className={`group text-left rounded-2xl p-4 border transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 cursor-pointer flex flex-col justify-between gap-3.5 ${
          isSelected ? 'shadow-lg' : 'hover:shadow-md'
        }`}
        style={{
          backgroundColor: 'var(--theme-surface)',
          borderColor: isSelected
            ? palette.accent
            : isPreviewing
            ? palette.secondary
            : 'var(--theme-border)',
          boxShadow: isSelected
            ? `0 0 0 1px ${palette.accent}, 0 14px 32px -18px ${palette.accent}`
            : undefined,
        }}
      >
        {/* Visual Mini UI Preview */}
        <div
          className="rounded-xl p-3 border overflow-hidden transition-colors duration-200"
          style={{
            backgroundColor: palette.bg,
            borderColor: palette.border,
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: palette.accent }}
              />
              <span
                className="text-[11px] font-display font-semibold truncate"
                style={{ color: palette.textStrong }}
              >
                {theme.name}
              </span>
            </div>
            <span
              className="text-[10px] font-mono shrink-0"
              style={{ color: palette.secondaryFg }}
            >
              {isSignature ? 'Signature' : resolvedAppearance === 'dark' ? 'Dark' : 'Light'}
            </span>
          </div>

          <div
            className="rounded-lg p-2.5 border space-y-2"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.border,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-[11px] font-medium truncate"
                style={{ color: palette.textStrong }}
              >
                Neural Networks · Lesson 4
              </span>
              <span
                className="text-[10px] font-mono tabular-nums shrink-0"
                style={{ color: palette.accentFg }}
              >
                72%
              </span>
            </div>
            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: palette.surfaceMuted }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: '72%', backgroundColor: palette.accent }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[10px] truncate" style={{ color: palette.textMuted }}>
                Interactive lesson preview
              </span>
              <span
                className="px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentContrast,
                }}
              >
                Resume
              </span>
            </div>
          </div>
        </div>

        {/* Theme Info + Swatches */}
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-display font-semibold text-white truncate">
                  {theme.name}
                </span>
                {isSignature && (
                  <span
                    className="text-[10px] font-mono uppercase tracking-wider shrink-0"
                    style={{ color: palette.secondaryFg }}
                  >
                    Signature
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5">{theme.tagline}</div>
            </div>

            <span
              className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all duration-200 ${
                isSelected ? 'scale-100 opacity-100' : 'scale-95 opacity-60 group-hover:opacity-100'
              }`}
              style={{
                backgroundColor: isSelected ? palette.accent : 'transparent',
                borderColor: isSelected ? palette.accent : 'var(--theme-border-strong)',
                color: isSelected ? palette.accentContrast : 'var(--theme-text-muted)',
              }}
              aria-hidden="true"
            >
              <Check className="w-3.5 h-3.5" />
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{theme.description}</p>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
            <div className="flex items-center gap-1.5" aria-label="Color palette swatches">
              {theme.swatches.map((swatch) => (
                <span
                  key={swatch.hex}
                  title={`${swatch.label} (${swatch.hex})`}
                  className="w-5 h-5 rounded-md border border-slate-700/70 transition-transform duration-150 group-hover:scale-105"
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {isSelected ? 'Active' : isPreviewing ? 'Previewing' : 'Apply'}
            </span>
          </div>
        </div>
      </button>
    );
  };

  return (
    <section className="glass-panel rounded-2xl p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
            <Palette className="w-5 h-5 text-sky-400" />
            Appearance &amp; Theme Studio
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Switch between seven curated color themes and Light, Dark, or System mode. Hover any
            theme card for a live interface preview or click to apply and save instantly.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to Default
        </button>
      </div>

      {/* Appearance Mode Controls + Active Live Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 rounded-xl bg-slate-950/60 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">Appearance Mode</span>
            <span className="text-[11px] font-mono text-slate-400">
              Resolved:{' '}
              <span className="text-sky-400 capitalize">{resolvedAppearance}</span>
              {appearanceMode === 'system'
                ? ` (Device: ${systemPrefersDark ? 'Dark' : 'Light'})`
                : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {APPEARANCE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = appearanceMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectAppearance(opt.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 border-sky-500/45 text-white'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-400' : ''}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{opt.label}</div>
                    <div className="text-[11px] text-slate-400 truncate">{opt.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Active / Hover Preview Banner */}
        <div
          className="lg:col-span-5 rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors duration-200"
          style={{
            backgroundColor: activePalette.surfaceDeep,
            borderColor: activePalette.borderStrong,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              {previewThemeId ? 'Live Hover Preview' : 'Active Theme'}
            </span>
            <span className="text-xs font-display font-semibold text-white">
              {activeTheme.name} · {resolvedAppearance === 'dark' ? 'Dark' : 'Light'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {activeTheme.swatches.map((s) => (
                <div key={s.hex} className="flex flex-col items-center gap-1">
                  <span
                    className="w-6 h-6 rounded-lg border border-slate-700/70"
                    style={{ backgroundColor: s.hex }}
                    title={`${s.label}: ${s.hex}`}
                  />
                  <span className="text-[9px] font-mono text-slate-400">{s.hex}</span>
                </div>
              ))}
            </div>
            <span
              className="px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0"
              style={{
                backgroundColor: activePalette.accent,
                color: activePalette.accentContrast,
              }}
            >
              Sample Action
            </span>
          </div>
        </div>
      </div>

      {/* Liquid Glass Visual Fidelity Controls */}
      <div className="rounded-2xl glass-subpanel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-semibold text-white">Liquid Glass Visual Fidelity</span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Active: <span className="text-sky-400 capitalize">{visualEffects}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {VISUAL_EFFECTS_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = visualEffects === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectVisualEffects(opt.id)}
                className={`flex items-start gap-2.5 px-3.5 py-3 rounded-xl text-left transition-all duration-150 cursor-pointer ${
                  active
                    ? 'glass-card-interactive text-white'
                    : 'glass-subpanel text-slate-400 hover:text-white'
                }`}
                style={
                  active
                    ? {
                        borderColor: 'color-mix(in srgb, var(--theme-accent) 48%, transparent)',
                        background:
                          'linear-gradient(145deg, color-mix(in srgb, var(--theme-accent) 16%, transparent), transparent)',
                      }
                    : undefined
                }
              >
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-sky-400' : ''}`} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{opt.description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Six Core Themes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Curated Studio Themes (6)
          </h3>
          <span className="text-xs text-slate-400">
            Click any card to apply across the entire academy
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {standardThemes.map(renderThemeCard)}
        </div>
      </div>

      {/* Signature Theme — Crimson Noir */}
      <div className="space-y-3 pt-2 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Signature Edition
          </h3>
          <span className="text-xs text-slate-400">
            Obsidian Deep Black · Dark Crimson Red · Champagne Bronze · Soft Ivory
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {signatureThemes.map(renderThemeCard)}
        </div>
      </div>
    </section>
  );
};
