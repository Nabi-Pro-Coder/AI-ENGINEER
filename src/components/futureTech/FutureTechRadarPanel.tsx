import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, ExternalLink, Radar } from 'lucide-react';
import {
  FUTURE_TECHNOLOGIES,
  FUTURE_TECH_CATEGORY_MAP,
  RADAR_CLASSIFICATIONS,
} from '../../data/futureTechnologies';
import { FutureTechnology, RadarClassification } from '../../types/academy';

const RING_COLORS: Record<RadarClassification, { stroke: string; dot: string; label: string }> = {
  available_practical: {
    stroke: '#10b981',
    dot: '#34d399',
    label: 'text-emerald-300',
  },
  growing_adoption: {
    stroke: '#38bdf8',
    dot: '#38bdf8',
    label: 'text-sky-300',
  },
  emerging: {
    stroke: '#f59e0b',
    dot: '#fbbf24',
    label: 'text-amber-300',
  },
  experimental_research: {
    stroke: '#a78bfa',
    dot: '#c084fc',
    label: 'text-violet-300',
  },
};

export const FutureTechRadarPanel: React.FC<{
  onSelectTech: (techId: string) => void;
}> = ({ onSelectTech }) => {
  const [selectedRing, setSelectedRing] = useState<RadarClassification | 'all'>('all');
  const [hoveredTech, setHoveredTech] = useState<FutureTechnology | null>(null);

  const filteredTechs = useMemo(() => {
    if (selectedRing === 'all') return FUTURE_TECHNOLOGIES;
    return FUTURE_TECHNOLOGIES.filter((t) => t.radarClassification === selectedRing);
  }, [selectedRing]);

  // Compute deterministic coordinates across 4 concentric radar rings
  const plottedPoints = useMemo(() => {
    const grouped: Record<RadarClassification, FutureTechnology[]> = {
      available_practical: [],
      growing_adoption: [],
      emerging: [],
      experimental_research: [],
    };
    FUTURE_TECHNOLOGIES.forEach((t) => grouped[t.radarClassification].push(t));

    const radii: Record<RadarClassification, number> = {
      available_practical: 48,
      growing_adoption: 90,
      emerging: 132,
      experimental_research: 168,
    };

    const points: { tech: FutureTechnology; x: number; y: number }[] = [];
    (Object.keys(grouped) as RadarClassification[]).forEach((ringKey, ringOffset) => {
      const list = grouped[ringKey];
      const r = radii[ringKey];
      list.forEach((tech, idx) => {
        const angle = ((idx + 0.5) / Math.max(1, list.length)) * Math.PI * 2 + ringOffset * 0.45;
        points.push({
          tech,
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
        });
      });
    });
    return points;
  }, []);

  return (
    <div className="space-y-6">
      {/* Radar Header & SVG Interactive Ring Plot */}
      <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <svg viewBox="-195 -195 390 390" className="w-full max-w-[360px] h-auto select-none">
            {/* Concentric Rings */}
            {[178, 142, 100, 58].map((r, idx) => {
              const cls = RADAR_CLASSIFICATIONS[3 - idx].id;
              const col = RING_COLORS[cls];
              const isFocus = selectedRing === 'all' || selectedRing === cls;
              return (
                <circle
                  key={cls}
                  cx={0}
                  cy={0}
                  r={r}
                  fill="none"
                  stroke={col.stroke}
                  strokeOpacity={isFocus ? 0.35 : 0.12}
                  strokeWidth={1.5}
                  strokeDasharray={idx === 0 ? '4 4' : undefined}
                />
              );
            })}

            {/* Quadrant Crosshairs */}
            <line x1="-182" y1="0" x2="182" y2="0" stroke="rgba(148,163,184,0.18)" />
            <line x1="0" y1="-182" x2="0" y2="182" stroke="rgba(148,163,184,0.18)" />

            {/* Plotted Tech Dots */}
            {plottedPoints.map(({ tech, x, y }, i) => {
              const col = RING_COLORS[tech.radarClassification];
              const isVisible = selectedRing === 'all' || selectedRing === tech.radarClassification;
              const isHovered = hoveredTech?.id === tech.id;
              return (
                <g
                  key={tech.id}
                  onMouseEnter={() => setHoveredTech(tech)}
                  onClick={() => onSelectTech(tech.id)}
                  className="cursor-pointer"
                  style={{ opacity: isVisible ? 1 : 0.2 }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered ? 8.5 : 6}
                    fill={col.dot}
                    stroke="#09090b"
                    strokeWidth={1.5}
                  />
                  <text
                    x={x}
                    y={y - 9}
                    textAnchor="middle"
                    fontSize="7"
                    fill="currentColor"
                    className="text-slate-300 font-mono pointer-events-none"
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="text-[11px] text-slate-400 text-center mt-1">
            Hover or click any node to inspect maturity, prerequisites & verified sources.
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Radar className="w-4 h-4" style={{ color: 'var(--theme-accent)' }} />
              <h2 className="font-display font-bold text-lg text-white">AI Engineering Technology Radar</h2>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
              <Calendar className="w-3 h-3" /> Reviewed 2026-12-04
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Every technology is rated transparently across four adoption horizons based on published specifications, open-source ecosystem maturity, and production trade-offs.
          </p>

          {/* Classification Ring Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {RADAR_CLASSIFICATIONS.map((rc) => {
              const count = FUTURE_TECHNOLOGIES.filter((t) => t.radarClassification === rc.id).length;
              const active = selectedRing === rc.id;
              const col = RING_COLORS[rc.id];
              return (
                <button
                  key={rc.id}
                  type="button"
                  onClick={() => setSelectedRing((prev) => (prev === rc.id ? 'all' : rc.id))}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    active ? 'glass-panel-elevated border-white/30' : 'glass-subpanel border-[var(--theme-border)] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold ${col.label}`}>{rc.label}</span>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">{count}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{rc.guidance}</p>
                </button>
              );
            })}
          </div>

          {/* Hovered Node Preview */}
          {hoveredTech && (
            <div className="glass-subpanel rounded-xl p-3.5 border border-white/15 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{hoveredTech.title}</div>
                <div className="text-[11px] text-slate-400 truncate">
                  {FUTURE_TECH_CATEGORY_MAP[hoveredTech.categoryId]?.title} · {hoveredTech.learningPriority} priority
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectTech(hoveredTech.id)}
                className="theme-btn-primary px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Radar Matrix */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-semibold text-base text-white">
            {selectedRing === 'all'
              ? `All Radar Technologies (${filteredTechs.length})`
              : `${RADAR_CLASSIFICATIONS.find((r) => r.id === selectedRing)?.label} (${filteredTechs.length})`}
          </h3>
          {selectedRing !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedRing('all')}
              className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              Show all classifications
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTechs.map((tech) => {
            const col = RING_COLORS[tech.radarClassification];
            const ringMeta = RADAR_CLASSIFICATIONS.find((r) => r.id === tech.radarClassification);
            return (
              <div key={tech.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className={`text-[11px] font-mono ${col.label}`}>
                        {ringMeta?.label} · {tech.learningPriority} Priority
                      </div>
                      <h4 className="font-display font-semibold text-base text-white mt-0.5">
                        {tech.title}
                      </h4>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
                      {tech.lastReviewed}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{tech.maturitySummary}</p>

                  <div className="text-xs text-slate-400 space-y-1">
                    <div>
                      <span className="text-slate-300 font-medium">Why it matters: </span>
                      {tech.whyItMatters}
                    </div>
                    <div>
                      <span className="text-slate-300 font-medium">Prerequisites: </span>
                      {tech.prerequisites.join(' · ')}
                    </div>
                  </div>

                  {/* Verified Radar Sources */}
                  <div className="pt-1 space-y-1">
                    {tech.radarSources.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 text-[11px] text-sky-300 hover:text-sky-200 transition-colors"
                      >
                        <span className="truncate">
                          {src.title} ({src.publisher} · {src.publishedOrUpdated})
                        </span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--theme-border)] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400 truncate">
                    {FUTURE_TECH_CATEGORY_MAP[tech.categoryId]?.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTech(tech.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-white hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Study Technology</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
