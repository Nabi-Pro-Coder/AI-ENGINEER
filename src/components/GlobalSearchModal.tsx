import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Code2, ExternalLink, FolderKanban, Library, Search, X } from 'lucide-react';
import { ALL_CODING_CHALLENGES, ALL_LESSONS, PHASE_MAP, RESOURCE_LIBRARY } from '../data/curriculum';
import { ACADEMY_PROJECTS } from '../data/projects';
import { useAcademy } from '../context/AcademyContext';

export const GlobalSearchModal: React.FC = () => {
  const {
    globalSearchOpen,
    setGlobalSearchOpen,
    openLesson,
    openProject,
    openCodingChallenge,
    setActiveNav,
  } = useAcademy();
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (globalSearchOpen) {
      setQueryText('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [globalSearchOpen]);

  useEffect(() => {
    if (!globalSearchOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGlobalSearchOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [globalSearchOpen, setGlobalSearchOpen]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const lessons = ALL_LESSONS.filter(
      (l) =>
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.subtopics.some((s) => s.toLowerCase().includes(q))
    ).slice(0, 6);

    const projects = ACADEMY_PROJECTS.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.goal.toLowerCase().includes(q)
    ).slice(0, 4);

    const challenges = ALL_CODING_CHALLENGES.filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.prompt.toLowerCase().includes(q)
    ).slice(0, 4);

    const resources = q
      ? RESOURCE_LIBRARY.filter(
          (r) =>
            r.title.toLowerCase().includes(q) ||
            r.source.toLowerCase().includes(q) ||
            r.description.toLowerCase().includes(q)
        ).slice(0, 4)
      : [];

    return { lessons, projects, challenges, resources };
  }, [queryText]);

  if (!globalSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-start justify-center pt-16 px-4"
      onClick={() => setGlobalSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl glass-panel-elevated rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800">
          <Search className="w-4 h-4 text-sky-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search lessons, Python topics, projects, coding challenges, or resources..."
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setGlobalSearchOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {results.lessons.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 px-2">
                Lessons
              </div>
              {results.lessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    openLesson(lesson.id);
                    setGlobalSearchOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/70 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{lesson.title}</div>
                      <div className="text-xs text-slate-400 truncate">
                        {PHASE_MAP[lesson.phaseId]?.title} · {lesson.difficulty} ·{' '}
                        {lesson.durationMinutes} min
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.challenges.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 px-2">
                Coding Lab Challenges
              </div>
              {results.challenges.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    openCodingChallenge(ch.id);
                    setGlobalSearchOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/70 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Code2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{ch.title}</div>
                      <div className="text-xs text-slate-400 truncate">{ch.difficulty}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.projects.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 px-2">
                Portfolio Projects
              </div>
              {results.projects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    openProject(proj.id);
                    setGlobalSearchOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/70 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FolderKanban className="w-4 h-4 text-violet-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{proj.title}</div>
                      <div className="text-xs text-slate-400 truncate">
                        {PHASE_MAP[proj.phaseId]?.title} · {proj.difficulty}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.resources.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 px-2">
                Resource Library
              </div>
              {results.resources.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => {
                    setActiveNav('resources');
                    setGlobalSearchOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/70 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Library className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{res.title}</div>
                      <div className="text-xs text-slate-400 truncate">
                        {res.source} · {res.type}
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.lessons.length === 0 &&
            results.projects.length === 0 &&
            results.challenges.length === 0 &&
            results.resources.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-400">
                No matching lessons, projects, or resources found for "{queryText}".
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
