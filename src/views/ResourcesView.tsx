import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Eye,
  Library,
  Search,
  X,
} from 'lucide-react';
import { CURRICULUM_PHASES, PHASE_MAP, RESOURCE_LIBRARY } from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { LibraryResourceItem } from '../types/academy';

export const ResourcesView: React.FC = () => {
  const {
    resourceStatus,
    toggleResourceViewed,
    isBookmarked,
    toggleItemBookmark,
    openLesson,
  } = useAcademy();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [previewDiagram, setPreviewDiagram] = useState<LibraryResourceItem | null>(null);
  const [previewError, setPreviewError] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESOURCE_LIBRARY.filter((item) => {
      const typeOk = typeFilter === 'all' || item.type === typeFilter;
      const phaseOk = phaseFilter === 'all' || item.phaseId === phaseFilter;
      const diffOk = difficultyFilter === 'all' || item.difficulty === difficultyFilter;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return typeOk && phaseOk && diffOk && qOk;
    });
  }, [searchQuery, typeFilter, phaseFilter, difficultyFilter]);

  const viewedCount = useMemo(
    () => Object.values(resourceStatus).filter((r) => r.viewed).length,
    [resourceStatus]
  );

  return (
    <div className="space-y-6">
      <div className="glass-panel-elevated rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-display font-bold text-white flex items-center gap-2">
              <Library className="w-5 h-5 text-emerald-400" />
              Searchable Resource Library ({RESOURCE_LIBRARY.length} Resources)
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Official documentation, arXiv papers, GitHub codebases, YouTube lectures, tools, and
              architectural schematics.
            </p>
          </div>
          <div className="text-xs font-mono text-emerald-300 tabular-nums">
            {viewedCount} marked viewed
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PyTorch, Attention paper, FastAPI, Docker..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-sm text-white"
            >
              <option value="all">All Resource Types</option>
              <option value="youtube">YouTube Videos</option>
              <option value="playlist">Playlists</option>
              <option value="course">Free Courses</option>
              <option value="documentation">Official Docs</option>
              <option value="github">GitHub Repos</option>
              <option value="pdf">PDFs / Papers</option>
              <option value="diagram">Diagrams</option>
              <option value="tool">Tools</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-sm text-white"
            >
              <option value="all">All Phases</option>
              {CURRICULUM_PHASES.map((p) => (
                <option key={p.id} value={p.id}>
                  Phase {p.number}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-sm text-white"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
          No resources matched your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((res) => {
            const safeId = res.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
            const viewed = Boolean(resourceStatus[safeId]?.viewed);
            const bookmarked = isBookmarked('resource', res.id);
            const isLocalImage = res.url.startsWith('/src/assets/images/');

            return (
              <div
                key={res.id}
                className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                    <span className="uppercase text-sky-400">{res.type}</span>
                    <span>
                      Phase {PHASE_MAP[res.phaseId]?.number || 1} · {res.difficulty}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-white leading-snug">{res.title}</h3>
                  <div className="text-xs text-slate-400">{res.source}</div>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {res.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800/80">
                  {res.lessonId && (
                    <button
                      type="button"
                      onClick={() => openLesson(res.lessonId!, 'learn')}
                      className="text-xs text-violet-300 hover:text-violet-200 cursor-pointer block"
                    >
                      Linked Lesson →
                    </button>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    {isLocalImage ? (
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewError(false);
                          setPreviewDiagram(res);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview Diagram
                      </button>
                    ) : (
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => !viewed && toggleResourceViewed(res.id, true)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
                      >
                        Open Resource
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleResourceViewed(res.id, !viewed)}
                        title={viewed ? 'Viewed' : 'Mark as viewed'}
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          viewed
                            ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggleItemBookmark({
                            targetType: 'resource',
                            targetId: res.id,
                            title: res.title,
                            phaseId: res.phaseId,
                          })
                        }
                        title="Bookmark resource"
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          bookmarked
                            ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Diagram Modal */}
      {previewDiagram && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewDiagram(null)}
        >
          <div
            className="w-full max-w-3xl glass-panel-elevated rounded-2xl p-6 space-y-4 border border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-display font-semibold text-white">
                  {previewDiagram.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{previewDiagram.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDiagram(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {!previewError ? (
              <img
                src={previewDiagram.url}
                alt={previewDiagram.title}
                referrerPolicy="no-referrer"
                onError={() => setPreviewError(true)}
                className="w-full max-h-[65vh] object-contain rounded-xl border border-slate-800 bg-slate-950"
              />
            ) : (
              <div className="p-8 rounded-xl bg-slate-900 text-center text-xs text-slate-400">
                Diagram preview unavailable.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
