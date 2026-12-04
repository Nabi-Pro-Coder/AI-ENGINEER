import React from 'react';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Flame,
  GraduationCap,
  Orbit,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { CURRICULUM_PHASES, LESSON_MAP, PHASE_MAP } from '../data/curriculum';
import { useAcademy } from '../context/AcademyContext';
import { useLanguage } from '../context/LanguageContext';

/**
 * Circular SVG Progress Ring matching Reference 1
 */
const CircularProgressRing: React.FC<{
  percent: number;
  size?: number;
  strokeWidth?: number;
}> = ({ percent, size = 138, strokeWidth = 11 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg className="w-full h-full -rotate-90 transform" viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="liquidRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--theme-accent)" />
            <stop offset="100%" stopColor="var(--theme-secondary)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--theme-border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#liquidRingGradient)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
          style={{
            filter: 'drop-shadow(0 0 6px color-mix(in srgb, var(--theme-accent) 55%, transparent))',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display font-bold text-2xl text-white tabular-nums tracking-tight">
          {percent}%
        </span>
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
          Complete
        </span>
      </div>
    </div>
  );
};

export const DashboardView: React.FC = () => {
  const {
    learnerMemory,
    derivedStats,
    universeStats,
    openLesson,
    setActiveNav,
    openTutorWithPrompt,
  } = useAcademy();
  const { t, formatDate } = useLanguage();

  const name = learnerMemory?.preferredName || 'Engineer';
  const currentPhase = PHASE_MAP[learnerMemory?.currentPhaseId || 'phase-1'] || CURRICULUM_PHASES[0];
  const currentLesson =
    (learnerMemory?.currentLessonId && LESSON_MAP[learnerMemory.currentLessonId]) ||
    derivedStats.recommendedNextLesson;

  const studyTarget = learnerMemory?.dailyStudyTargetMinutes || 45;
  const maxWeeklyMinutes = Math.max(
    studyTarget,
    ...derivedStats.weeklyActivity.map((d) => d.minutesStudied),
    30
  );

  const scheduleItems = [
    {
      id: 'sch-1',
      time: '09:00',
      title: currentLesson.title,
      subtitle: `Phase ${currentPhase.number} · Core Engineering`,
      status: 'In Progress',
      active: true,
      action: () => openLesson(currentLesson.id, 'learn'),
    },
    {
      id: 'sch-2',
      time: '11:30',
      title: 'Coding Exercise & Implementation Lab',
      subtitle: 'Hands-on practice & unit test verification',
      status: 'Next',
      active: false,
      action: () => setActiveNav('coding-lab'),
    },
    {
      id: 'sch-3',
      time: '14:00',
      title: 'Active Spaced Repetition Queue',
      subtitle: `${derivedStats.dueRevisions.length} concept cards scheduled for recall`,
      status: derivedStats.dueRevisions.length > 0 ? 'Due Now' : 'Scheduled',
      active: derivedStats.dueRevisions.length > 0,
      action: () => setActiveNav('revision'),
    },
    {
      id: 'sch-4',
      time: '16:30',
      title: 'AI Tutor Readiness & Socratic Drill',
      subtitle: 'Knowledge check & interview question simulation',
      status: 'Daily Drill',
      active: false,
      action: () =>
        openTutorWithPrompt(
          `Give me an interactive Socratic readiness check on ${currentLesson.title}.`,
          'socratic',
          currentLesson.id
        ),
    },
  ];

  const todayFormatted = formatDate(new Date(), {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* 1. HERO BENTO SECTION WITH CIRCULAR PROGRESS RING */}
      <section className="glass-panel-elevated rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative overflow-hidden">
        <div
          className="absolute -top-24 -left-24 w-72 h-72 rounded-full pointer-events-none blur-3xl opacity-25"
          style={{ backgroundColor: 'var(--theme-accent)' }}
        />

        <div className="lg:col-span-8 space-y-3.5 z-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span style={{ color: 'var(--theme-accent-fg)' }}>{todayFormatted}</span>
            <span aria-hidden="true">·</span>
            <span>
              Phase {currentPhase.number} · {currentPhase.title}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-white tracking-tight">
            {t('dashboard.greeting', { name })}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            {t('dashboard.overallProgress')}:{' '}
            <span className="font-semibold text-white tabular-nums">
              {derivedStats.overallProgressPercent}%
            </span>{' '}
            · {derivedStats.completedLessonsCount}/{derivedStats.totalLessons}{' '}
            {t('dashboard.lessonsCompleted')}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openLesson(currentLesson.id, 'learn')}
              className="theme-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {t('dashboard.continueLesson')}
            </button>

            <button
              type="button"
              onClick={() =>
                openTutorWithPrompt(
                  `Give me a quick 2-minute overview and readiness check before I study "${currentLesson.title}".`,
                  'teach_me',
                  currentLesson.id
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-subpanel text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" style={{ color: 'var(--theme-secondary-fg)' }} />
              {t('dashboard.openTutor')}
            </button>
          </div>
        </div>

        {/* Circular Progress Cockpit Card */}
        <div className="lg:col-span-4 flex items-center justify-center lg:justify-end z-10">
          <div className="p-5 rounded-2xl glass-panel flex flex-col items-center justify-center gap-3 w-full sm:w-auto min-w-[224px]">
            <CircularProgressRing percent={derivedStats.overallProgressPercent} size={138} />
            <div className="text-center">
              <div className="text-xs font-mono text-slate-300 tabular-nums">
                {derivedStats.completedLessonsCount} / {derivedStats.totalLessons}{' '}
                {t('dashboard.lessonsCompleted')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {t('dashboard.learningRoadmapTitle')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CORE STATS ROW */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card-interactive rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: 'color-mix(in srgb, #f59e0b 16%, transparent)',
              borderColor: 'color-mix(in srgb, #f59e0b 35%, transparent)',
              color: '#f59e0b',
            }}
          >
            <Flame className="w-5 h-5 fill-current" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-400 truncate">{t('dashboard.streakLabel', { days: derivedStats.effectiveStreakDays })}</div>
            <div className="text-xl sm:text-2xl font-display font-bold text-white tabular-nums">
              {derivedStats.effectiveStreakDays}{' '}
              <span className="text-xs font-normal text-slate-400">days</span>
            </div>
          </div>
        </div>

        <div className="glass-card-interactive rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--theme-secondary) 18%, transparent)',
              borderColor: 'color-mix(in srgb, var(--theme-secondary) 40%, transparent)',
              color: 'var(--theme-secondary-fg)',
            }}
          >
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-400 truncate">{t('nav.xpShort', { xp: derivedStats.totalXp })}</div>
            <div className="text-xl sm:text-2xl font-display font-bold text-white tabular-nums">
              {derivedStats.totalXp}{' '}
              <span className="text-xs font-normal text-slate-400">XP</span>
            </div>
          </div>
        </div>

        <div className="glass-card-interactive rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--theme-accent) 18%, transparent)',
              borderColor: 'color-mix(in srgb, var(--theme-accent) 40%, transparent)',
              color: 'var(--theme-accent-fg)',
            }}
          >
            <Target className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-400 truncate">{t('dashboard.studyMinutes')}</div>
            <div className="text-xl sm:text-2xl font-display font-bold text-white tabular-nums">
              {derivedStats.todayMinutes}
              <span className="text-xs font-normal text-slate-400">/{studyTarget}m</span>
            </div>
          </div>
        </div>

        <div className="glass-card-interactive rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: 'color-mix(in srgb, #10b981 16%, transparent)',
              borderColor: 'color-mix(in srgb, #10b981 35%, transparent)',
              color: '#10b981',
            }}
          >
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-400 truncate">{t('dashboard.quizAverage')}</div>
            <div className="text-xl sm:text-2xl font-display font-bold text-white tabular-nums">
              {derivedStats.averageQuizScore !== null
                ? `${derivedStats.averageQuizScore}%`
                : '—'}
            </div>
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC BENTO GRID: SCHEDULE TIMELINE & LAST LESSON + AI ASSISTANT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--theme-accent) 15%, transparent)',
                  borderColor: 'color-mix(in srgb, var(--theme-accent) 30%, transparent)',
                  color: 'var(--theme-accent-fg)',
                }}
              >
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-display font-semibold text-white">Daily Schedule</h2>
                <p className="text-xs text-slate-400">Structured engineering syllabus for today</p>
              </div>
            </div>

            <span className="text-xs font-mono text-slate-400">{todayFormatted}</span>
          </div>

          <div className="space-y-3">
            {scheduleItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl glass-subpanel text-left group cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                    {item.time}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white group-hover:text-[var(--theme-accent-fg)] transition-colors truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">{item.subtitle}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="text-[11px] font-mono"
                    style={{
                      color: item.active ? 'var(--theme-accent-fg)' : 'var(--theme-text-muted)',
                    }}
                  >
                    {item.status}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                </div>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[var(--theme-border)]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold text-slate-300">Daily Mission Goal</span>
              <span className="font-mono tabular-nums text-sky-400">
                {derivedStats.dailyMission.filter((m) => m.completed).length}/
                {derivedStats.dailyMission.length} Completed
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(
                    (derivedStats.dailyMission.filter((m) => m.completed).length /
                      Math.max(1, derivedStats.dailyMission.length)) *
                      100
                  )}%`,
                  backgroundColor: 'var(--theme-accent)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Last Lesson Card + Glowing AI Assistant Card */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          <div className="glass-card-interactive rounded-3xl p-6 relative overflow-hidden space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="uppercase tracking-wider">Last Lesson</span>
              <span style={{ color: 'var(--theme-accent-fg)' }}>
                {currentLesson.durationMinutes} min · {currentLesson.difficulty}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-display font-bold text-white truncate">
                {currentLesson.title}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                {currentLesson.description}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Phase {currentPhase.number} Progress</span>
                <span className="font-mono text-white tabular-nums">Active</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(15, derivedStats.overallProgressPercent)}%`,
                    backgroundColor: 'var(--theme-accent)',
                  }}
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => openLesson(currentLesson.id, 'learn')}
                className="theme-btn-primary flex-1 py-2.5 px-4 rounded-xl font-semibold text-xs transition-all text-center cursor-pointer whitespace-nowrap shrink-0"
              >
                Resume Lesson
              </button>
              <button
                type="button"
                onClick={() => openLesson(currentLesson.id, 'quiz')}
                className="py-2.5 px-4 rounded-xl glass-subpanel text-xs text-slate-200 font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Take Quiz
              </button>
            </div>
          </div>

          <div className="glass-panel-elevated rounded-3xl p-6 relative overflow-hidden space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full glass-orb flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <div>
                <div className="text-sm font-display font-semibold text-white">
                  AI Engineer Assistant
                </div>
                <div className="text-xs text-slate-400">
                  Ready to explain math, review code, or test your recall
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Have doubts on gradient backpropagation, attention matrices, or vector embeddings?
              Ask your personal tutor.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  openTutorWithPrompt(
                    `Explain the key intuition of "${currentLesson.title}" using a simple real-world analogy.`,
                    'analogy',
                    currentLesson.id
                  )
                }
                className="px-3 py-2 rounded-xl glass-subpanel text-left text-xs text-slate-200 cursor-pointer truncate"
              >
                Explain simply
              </button>

              <button
                type="button"
                onClick={() =>
                  openTutorWithPrompt(
                    `Give me a Python coding challenge related to "${currentLesson.title}" and guide me step-by-step.`,
                    'with_code',
                    currentLesson.id
                  )
                }
                className="px-3 py-2 rounded-xl glass-subpanel text-left text-xs text-slate-200 cursor-pointer truncate"
              >
                Python code demo
              </button>

              <button
                type="button"
                onClick={() =>
                  openTutorWithPrompt(
                    `Test me with a tough engineering interview question on "${currentLesson.title}".`,
                    'interview_me',
                    currentLesson.id
                  )
                }
                className="px-3 py-2 rounded-xl glass-subpanel text-left text-xs text-slate-200 cursor-pointer truncate"
              >
                Interview question
              </button>

              <button
                type="button"
                onClick={() =>
                  openTutorWithPrompt(
                    `Walk me through the mathematical formulation and equations behind "${currentLesson.title}".`,
                    'deep_dive',
                    currentLesson.id
                  )
                }
                className="px-3 py-2 rounded-xl glass-subpanel text-left text-xs text-slate-200 cursor-pointer truncate"
              >
                Math deep dive
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WEEKLY ACTIVITY CHART & SKILL SNAPSHOT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-400" />
                Weekly Learning Activity
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Minutes studied per day from your recorded sessions
              </p>
            </div>
            <div className="text-xs font-mono text-slate-400 tabular-nums">
              Daily Target: {studyTarget}m
            </div>
          </div>

          <div className="h-44 flex items-end justify-between gap-3 pt-4 border-b border-[var(--theme-border)] pb-2">
            {derivedStats.weeklyActivity.map((day) => {
              const heightPct = Math.max(
                day.minutesStudied > 0 ? 12 : 5,
                Math.round((day.minutesStudied / maxWeeklyMinutes) * 100)
              );
              const metGoal = day.minutesStudied >= studyTarget;
              return (
                <div
                  key={day.dateKey}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {day.minutesStudied > 0 ? `${day.minutesStudied}m` : '0'}
                  </span>
                  <div className="w-full max-w-[38px] flex-1 flex items-end bg-slate-900/50 rounded-lg overflow-hidden">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        metGoal
                          ? 'bg-sky-500'
                          : day.minutesStudied > 0
                          ? 'bg-sky-500/60'
                          : 'bg-slate-800/70'
                      }`}
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: metGoal ? 'var(--theme-accent)' : undefined,
                      }}
                      title={`${day.dateKey}: ${day.minutesStudied} min, ${day.lessonsCompletedCount} lessons`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between gap-3 pt-2">
            {derivedStats.weeklyActivity.map((day) => (
              <div key={day.dateKey} className="flex-1 text-center text-xs text-slate-400">
                {day.label}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-7 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-white">Skill Snapshot</h2>
              <button
                type="button"
                onClick={() => setActiveNav('skill-map')}
                className="text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                style={{ color: 'var(--theme-accent-fg)' }}
              >
                Open Skill Map →
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                Mastered Skills ({derivedStats.masteredSkills.length})
              </div>
              {derivedStats.masteredSkills.length > 0 ? (
                <div className="space-y-1.5">
                  {derivedStats.masteredSkills.slice(0, 3).map((sk) => (
                    <div
                      key={sk.id}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-[var(--theme-border)]"
                    >
                      <span className="text-slate-200">{sk.label}</span>
                      <span className="font-mono text-emerald-400 tabular-nums">
                        {sk.level} · {sk.score}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Complete lessons and pass quizzes to verify skills.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveNav('career')}
            className="w-full p-4 rounded-2xl glass-subpanel text-left transition-all cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5 group-hover:text-[var(--theme-accent-fg)] transition-colors">
                <Briefcase className="w-3.5 h-3.5" style={{ color: 'var(--theme-accent-fg)' }} />
                Career Readiness · {derivedStats.careerReadiness.statusLabel}
              </span>
              <span className="font-mono tabular-nums text-sky-400">
                {derivedStats.careerReadiness.overallReadinessScore}%
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {derivedStats.careerReadiness.honestSummary}
            </p>
          </button>
        </div>
      </section>

      {/* TECHNOLOGY UNIVERSE BANNER */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono text-sky-400 flex items-center gap-1.5 tabular-nums">
            <Orbit className="w-4 h-4" />
            <span>
              Technology Universe · {universeStats.exploredDomainsCount}/{universeStats.totalDomains} domains explored · {universeStats.exploredTechsCount} modules studied · {universeStats.skillsEarned.length} skills earned
            </span>
          </div>
          <h3 className="font-display font-semibold text-base text-white">
            Explore 24 Technology Domains, 15 Interactive Labs &amp; Live Discovery
          </h3>
          <p className="text-xs text-slate-400">
            Distributed Consensus, AI Agents, Semiconductors, Quantum Error Correction, CRISPR, Space Propulsion, Energy, FinTech &amp; Climate Engineering.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveNav('tech-universe')}
          className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{t('dashboard.openUniverse')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};
