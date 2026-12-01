import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, CheckCircle2, Clock, Filter, Search } from 'lucide-react';
import { ALL_LESSONS, CURRICULUM_PHASES, LESSON_MAP } from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { LessonWorkspaceView } from './LessonWorkspaceView';

export const CoursesView: React.FC = () => {
  const {
    selectedLessonId,
    openLesson,
    lessonProgress,
    isBookmarked,
    toggleItemBookmark,
    derivedStats,
  } = useAcademy();

  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPhases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CURRICULUM_PHASES.filter((p) => phaseFilter === 'all' || p.id === phaseFilter)
      .map((phase) => {
        const modules = phase.modules
          .map((mod) => {
            const lessons = mod.lessonIds
              .map((id) => LESSON_MAP[id])
              .filter(Boolean)
              .filter((lesson) => {
                const diffOk =
                  difficultyFilter === 'all' || lesson.difficulty === difficultyFilter;
                const searchOk =
                  !q ||
                  lesson.title.toLowerCase().includes(q) ||
                  lesson.description.toLowerCase().includes(q) ||
                  lesson.subtopics.some((s) => s.toLowerCase().includes(q));
                return diffOk && searchOk;
              });
            return { ...mod, lessons };
          })
          .filter((m) => m.lessons.length > 0);
        return { ...phase, modules };
      })
      .filter((p) => p.modules.length > 0);
  }, [phaseFilter, difficultyFilter, searchQuery]);

  if (selectedLessonId) {
    return <LessonWorkspaceView lessonId={selectedLessonId} />;
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-display font-bold text-white">
              Complete 8-Phase Curriculum ({ALL_LESSONS.length} Lessons)
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Every lesson is preloaded with simple intuition, technical depth, worked Python code,
              exercises, quizzes, and reference links.
            </p>
          </div>
          <div className="text-right">
            <div className="text-lg font-display font-bold text-sky-400 tabular-nums">
              {derivedStats.completedLessonsCount}/{derivedStats.totalLessons}
            </div>
            <div className="text-xs text-slate-400">Lessons Completed</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter lessons by topic (e.g. Backpropagation, LoRA, NumPy)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value)}
              className="w-full rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
            >
              <option value="all">All 8 Phases</option>
              {CURRICULUM_PHASES.map((p) => (
                <option key={p.id} value={p.id}>
                  Phase {p.number}: {p.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
            >
              <option value="all">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {filteredPhases.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
          No lessons match your current search or filter settings.
        </div>
      ) : (
        <div className="space-y-8">
          {filteredPhases.map((phase) => {
            const pStats = derivedStats.phaseProgress[phase.id];
            return (
              <section key={phase.id} className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3 px-1">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-sky-400">
                      Phase {phase.number} · {phase.estimatedHours} hrs estimated
                    </div>
                    <h2 className="text-lg font-display font-bold text-white mt-0.5">
                      {phase.title} — {phase.subtitle}
                    </h2>
                  </div>
                  <div className="text-xs font-mono text-slate-400 tabular-nums">
                    {pStats?.completed || 0}/{pStats?.total || 0} completed ({pStats?.percent || 0}%)
                  </div>
                </div>

                <div className="space-y-4">
                  {phase.modules.map((mod) => (
                    <div key={mod.id} className="glass-panel rounded-2xl p-5 space-y-3">
                      <div className="border-b border-slate-800/80 pb-3">
                        <h3 className="text-sm font-semibold text-white">
                          Module {mod.order}: {mod.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">{mod.description}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {mod.lessons.map((lesson) => {
                          const prog = lessonProgress[lesson.id];
                          const completed = Boolean(prog?.completed);
                          const bookmarked = isBookmarked('lesson', lesson.id);

                          return (
                            <div
                              key={lesson.id}
                              className={`rounded-xl p-4 border flex flex-col justify-between gap-3 transition-colors ${
                                completed
                                  ? 'bg-emerald-500/5 border-emerald-500/25'
                                  : 'bg-slate-900/65 border-slate-800 hover:border-sky-500/35'
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {lesson.durationMinutes}m · {lesson.difficulty}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleItemBookmark({
                                          targetType: 'lesson',
                                          targetId: lesson.id,
                                          title: lesson.title,
                                          phaseId: lesson.phaseId,
                                        })
                                      }
                                      className={`p-1 rounded hover:bg-slate-800 cursor-pointer ${
                                        bookmarked ? 'text-amber-400' : 'text-slate-500 hover:text-white'
                                      }`}
                                      title="Bookmark lesson"
                                    >
                                      <Bookmark
                                        className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`}
                                      />
                                    </button>
                                    {completed && (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    )}
                                  </div>
                                </div>

                                <h4 className="text-sm font-semibold text-white leading-snug">
                                  {lesson.title}
                                </h4>
                                <p className="text-xs text-slate-400 line-clamp-2">
                                  {lesson.description}
                                </p>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-slate-800/70">
                                <span className="text-[11px] font-mono text-slate-500">
                                  {prog?.bestQuizScore
                                    ? `Quiz: ${prog.bestQuizScore}%`
                                    : `${lesson.quiz.length} quiz Qs`}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => openLesson(lesson.id, 'learn')}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
                                >
                                  {completed ? 'Review' : 'Open Lesson'}
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
