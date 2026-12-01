import {
  ALL_LESSONS,
  CURRICULUM_PHASES,
  LESSON_MAP,
  SKILL_DEFINITIONS,
} from '../data/curriculum';
import { ACADEMY_PROJECTS } from '../data/projects';
import {
  DebugSessionRecord,
  InterviewSessionRecord,
  LearnerMemory,
  Lesson,
  LessonProgressRecord,
  PracticeAttemptRecord,
  QuizAttemptRecord,
  RevisionItemRecord,
  SkillId,
  SkillLevel,
  StudySessionRecord,
  UserProjectRecord,
} from '../types/academy';

export interface SkillStatusSummary {
  id: SkillId;
  label: string;
  phaseHint: string;
  description: string;
  tier: number;
  prerequisites: SkillId[];
  relatedLessonIds: string[];
  relatedProjectIds: string[];
  unlocked: boolean;
  unmetPrerequisites: SkillId[];
  level: SkillLevel;
  score: number; // 0-100 composite competency score
  lessonsCompleted: number;
  totalLessons: number;
  challengesSolved: number;
  projectsCompleted: number;
  averageQuiz: number | null;
  nextLessonId: string | null;
}

export interface RevisionWithRetention extends RevisionItemRecord {
  retentionPercent: number;
  isOverdue: boolean;
  daysUntilDue: number;
}

export interface DailyMissionTask {
  id: string;
  title: string;
  detail: string;
  completed: boolean;
  actionView: 'courses' | 'training' | 'coding-lab' | 'revision' | 'projects' | 'career';
  lessonId?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  xpReward: number;
  category: 'curriculum' | 'practice' | 'consistency' | 'projects' | 'career';
}

export interface WeeklyDayActivity {
  dateKey: string;
  label: string;
  minutesStudied: number;
  lessonsCompletedCount: number;
  questionsAnsweredCount: number;
}

export interface CareerReadinessSummary {
  overallReadinessScore: number; // 0-100
  statusLabel: 'Early Foundations' | 'Building Momentum' | 'Project Ready' | 'Interview Ready';
  curriculumCoverage: number;
  codingCompetency: number;
  projectPortfolio: number;
  interviewPerformance: number | null;
  missingAreas: string[];
  honestSummary: string;
}

export interface DerivedAcademyStats {
  totalLessons: number;
  completedLessonsCount: number;
  overallProgressPercent: number;
  phaseProgress: Record<string, { completed: number; total: number; percent: number }>;
  totalPracticeQuestionsAnswered: number;
  challengesSolvedCount: number;
  averageQuizScore: number | null;
  todayMinutes: number;
  weeklyActivity: WeeklyDayActivity[];
  effectiveStreakDays: number;
  // Gamification (deterministic from genuine verified actions)
  totalXp: number;
  levelNumber: number;
  levelTitle: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  // Knowledge Graph & Evaluation
  skills: SkillStatusSummary[];
  masteredSkills: SkillStatusSummary[];
  weakSkills: SkillStatusSummary[];
  missingPrerequisites: SkillId[];
  // Revisions & Retention
  dueRevisions: RevisionWithRetention[];
  upcomingRevisions: RevisionWithRetention[];
  forgottenConcepts: RevisionWithRetention[];
  averageRetentionPercent: number | null;
  // Daily & Career
  dailyMission: DailyMissionTask[];
  achievements: AchievementItem[];
  recommendedNextLesson: Lesson;
  projectsCompletedCount: number;
  adaptiveDifficultyLevel: 1 | 2 | 3 | 4 | 5;
  careerReadiness: CareerReadinessSummary;
}

export function getDateKeyOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatShortWeekday(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', { weekday: 'short' });
}

export function estimateRetentionPercent(item: RevisionItemRecord): number {
  const baseMastery = Math.min(100, Math.max(20, item.masteryScore || 50));
  const lastMs = item.lastReviewedAt ? new Date(item.lastReviewedAt).getTime() : Date.now();
  const elapsedDays = Math.max(0, (Date.now() - lastMs) / (1000 * 60 * 60 * 24));
  const stability = Math.max(1, item.intervalDays || 1);
  const decay = Math.exp(-0.45 * (elapsedDays / stability));
  return Math.max(12, Math.min(100, Math.round(baseMastery * decay)));
}

export function scheduleNextRevision(
  current: RevisionItemRecord | undefined,
  outcome: 'understood' | 'needs_practice',
  lesson: Lesson
): {
  lessonId: string;
  phaseId: string;
  title: string;
  masteryScore: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt: string;
  sourceReason: string;
} {
  // Adaptive intervals: Immediate (0d) -> 1d -> 3d -> 7d -> 14d -> 30d
  const intervals = [1, 3, 7, 14, 30];
  const now = new Date();
  let repetitions = current?.repetitions ?? 0;
  let masteryScore = current?.masteryScore ?? 45;
  let intervalDays = 1;

  if (outcome === 'understood') {
    repetitions += 1;
    const idx = Math.min(intervals.length - 1, Math.max(0, repetitions - 1));
    intervalDays = intervals[idx];
    masteryScore = Math.min(100, masteryScore + 18);
  } else {
    repetitions = 0;
    intervalDays = 0;
    masteryScore = Math.max(20, masteryScore - 18);
  }

  const next = new Date(now);
  next.setDate(next.getDate() + intervalDays);

  return {
    lessonId: lesson.id,
    phaseId: lesson.phaseId,
    title: lesson.title,
    masteryScore,
    intervalDays,
    repetitions,
    nextReviewAt: next.toISOString(),
    lastReviewedAt: now.toISOString(),
    sourceReason:
      outcome === 'understood'
        ? `Confirmed recall (interval ${intervalDays}d)`
        : 'Immediate reinforcement scheduled',
  };
}

function getLevelTitle(level: number): string {
  if (level >= 15) return 'Principal AI Architect';
  if (level >= 11) return 'Senior AI Engineer';
  if (level >= 8) return 'LLM & RAG Builder';
  if (level >= 5) return 'Applied ML Developer';
  if (level >= 3) return 'Python & Data Apprentice';
  return 'Academy Initiate';
}

export function computeDerivedStats(params: {
  learnerMemory: LearnerMemory | null;
  lessonProgress: Record<string, LessonProgressRecord>;
  quizAttempts: QuizAttemptRecord[];
  practiceAttempts: Record<string, PracticeAttemptRecord>;
  userProjects: Record<string, UserProjectRecord>;
  studySessions: StudySessionRecord[];
  revisionQueue: RevisionItemRecord[];
  debugSessions?: DebugSessionRecord[];
  interviewSessions?: InterviewSessionRecord[];
}): DerivedAcademyStats {
  const {
    learnerMemory,
    lessonProgress,
    quizAttempts,
    practiceAttempts,
    userProjects,
    studySessions,
    revisionQueue,
    debugSessions = [],
    interviewSessions = [],
  } = params;

  const totalLessons = ALL_LESSONS.length;
  const completedLessonsCount = ALL_LESSONS.filter((l) => lessonProgress[l.id]?.completed).length;
  const overallProgressPercent =
    totalLessons > 0 ? Math.round((completedLessonsCount / totalLessons) * 100) : 0;

  const phaseProgress: Record<string, { completed: number; total: number; percent: number }> = {};
  for (const phase of CURRICULUM_PHASES) {
    const phaseLessons = ALL_LESSONS.filter((l) => l.phaseId === phase.id);
    const done = phaseLessons.filter((l) => lessonProgress[l.id]?.completed).length;
    phaseProgress[phase.id] = {
      completed: done,
      total: phaseLessons.length,
      percent: phaseLessons.length > 0 ? Math.round((done / phaseLessons.length) * 100) : 0,
    };
  }

  const quizQuestionsCount = quizAttempts.reduce((acc, a) => acc + (a.totalQuestions || 0), 0);
  const completedExercisesCount = Object.values(lessonProgress).reduce(
    (acc, lp) => acc + (lp.completedExercises?.length || 0),
    0
  );
  const challengesSolvedCount = Object.values(practiceAttempts).filter(
    (pa) => pa.status === 'solved'
  ).length;
  const totalPracticeQuestionsAnswered =
    quizQuestionsCount + completedExercisesCount + challengesSolvedCount;

  const averageQuizScore =
    quizAttempts.length > 0
      ? Math.round(
          quizAttempts.reduce((acc, q) => acc + (q.score || 0), 0) / quizAttempts.length
        )
      : null;

  let adaptiveDifficultyLevel: 1 | 2 | 3 | 4 | 5 = 2;
  if (quizAttempts.length > 0) {
    const recent = quizAttempts.slice(0, 3);
    const avgRecent = recent.reduce((acc, q) => acc + q.score, 0) / recent.length;
    const baseDiff = recent[0]?.difficultyLevel || 2;
    if (avgRecent >= 85) {
      adaptiveDifficultyLevel = Math.min(5, baseDiff + 1) as 1 | 2 | 3 | 4 | 5;
    } else if (avgRecent < 50) {
      adaptiveDifficultyLevel = Math.max(1, baseDiff - 1) as 1 | 2 | 3 | 4 | 5;
    } else {
      adaptiveDifficultyLevel = Math.min(5, Math.max(1, baseDiff)) as 1 | 2 | 3 | 4 | 5;
    }
  }

  const sessionMap = new Map<string, StudySessionRecord>();
  studySessions.forEach((s) => sessionMap.set(s.dateKey || s.id, s));

  const weeklyActivity: WeeklyDayActivity[] = [];
  for (let i = -6; i <= 0; i++) {
    const dk = getDateKeyOffset(i);
    const rec = sessionMap.get(dk);
    weeklyActivity.push({
      dateKey: dk,
      label: formatShortWeekday(dk),
      minutesStudied: rec?.minutesStudied || 0,
      lessonsCompletedCount: rec?.lessonsCompletedCount || 0,
      questionsAnsweredCount: rec?.questionsAnsweredCount || 0,
    });
  }

  const todayKey = getDateKeyOffset(0);
  const todayMinutes = sessionMap.get(todayKey)?.minutesStudied || 0;

  let consecutive = 0;
  for (let offset = 0; offset >= -60; offset--) {
    const dk = getDateKeyOffset(offset);
    const rec = sessionMap.get(dk);
    const active =
      rec &&
      (rec.minutesStudied > 0 || rec.lessonsCompletedCount > 0 || rec.questionsAnsweredCount > 0);
    if (active) {
      consecutive++;
    } else if (offset === 0) {
      continue;
    } else {
      break;
    }
  }
  const effectiveStreakDays = Math.max(consecutive, learnerMemory?.streakDays || 0);

  // Two-pass skill evaluation (first compute raw competency, then evaluate prerequisite unlock gating)
  const weakTopicLower = new Set((learnerMemory?.weakTopics || []).map((w) => w.toLowerCase()));
  const rawSkillMap = new Map<SkillId, Omit<SkillStatusSummary, 'unlocked' | 'unmetPrerequisites'>>();

  for (const def of SKILL_DEFINITIONS) {
    const lessonIdSet = new Set(def.relatedLessonIds);
    const taggedLessons = ALL_LESSONS.filter(
      (l) => lessonIdSet.has(l.id) || l.skillTags.includes(def.id)
    );
    const total = taggedLessons.length;
    const completed = taggedLessons.filter((l) => lessonProgress[l.id]?.completed).length;

    const lessonQuizScores = taggedLessons
      .map((l) => lessonProgress[l.id]?.bestQuizScore)
      .filter((s): s is number => typeof s === 'number' && s > 0);
    const avgQuiz =
      lessonQuizScores.length > 0
        ? Math.round(lessonQuizScores.reduce((a, b) => a + b, 0) / lessonQuizScores.length)
        : null;

    const solvedChallenges = taggedLessons.filter(
      (l) => practiceAttempts[l.challenge.id]?.status === 'solved'
    ).length;

    const projSet = new Set(def.relatedProjectIds);
    const relatedProjs = ACADEMY_PROJECTS.filter(
      (p) => projSet.has(p.id) || p.skillsRequired.includes(def.id)
    );
    const completedProjs = relatedProjs.filter(
      (p) => userProjects[p.id]?.status === 'completed'
    ).length;

    const lessonRatio = total > 0 ? completed / total : 0;
    const quizFactor = avgQuiz !== null ? avgQuiz / 100 : 0;
    const challengeFactor = total > 0 ? solvedChallenges / total : 0;
    const projectFactor = relatedProjs.length > 0 ? completedProjs / relatedProjs.length : 0;

    // Composite competency: 40% lessons, 30% quizzes, 20% coding challenges, 10% projects
    const score = Math.round(
      (lessonRatio * 0.4 + quizFactor * 0.3 + challengeFactor * 0.2 + projectFactor * 0.1) * 100
    );

    const flaggedWeakInMemory = Array.from(weakTopicLower).some(
      (w) => w.includes(def.label.toLowerCase()) || def.label.toLowerCase().includes(w)
    );

    let level: SkillLevel = 'Not Started';
    if (
      total > 0 &&
      lessonRatio >= 0.8 &&
      (avgQuiz ?? 0) >= 85 &&
      solvedChallenges >= Math.max(1, Math.floor(total * 0.5)) &&
      !flaggedWeakInMemory
    ) {
      level = 'Mastered';
    } else if (total > 0 && lessonRatio >= 0.7 && (avgQuiz ?? 0) >= 70 && !flaggedWeakInMemory) {
      level = 'Completed';
    } else if (
      (flaggedWeakInMemory && (completed > 0 || avgQuiz !== null)) ||
      (avgQuiz !== null && avgQuiz < 60)
    ) {
      level = 'Weak';
    } else if (solvedChallenges > 0 || lessonQuizScores.length > 0 || completedProjs > 0) {
      level = 'Practicing';
    } else if (completed > 0) {
      level = 'Learning';
    }

    const nextLesson =
      taggedLessons.find((l) => !lessonProgress[l.id]?.completed) || taggedLessons[0] || null;

    rawSkillMap.set(def.id, {
      id: def.id,
      label: def.label,
      phaseHint: def.phaseHint,
      description: def.description,
      tier: def.tier,
      prerequisites: def.prerequisites,
      relatedLessonIds: taggedLessons.map((l) => l.id),
      relatedProjectIds: relatedProjs.map((p) => p.id),
      level,
      score,
      lessonsCompleted: completed,
      totalLessons: total,
      challengesSolved: solvedChallenges,
      projectsCompleted: completedProjs,
      averageQuiz: avgQuiz,
      nextLessonId: nextLesson?.id || null,
    });
  }

  const skills: SkillStatusSummary[] = SKILL_DEFINITIONS.map((def) => {
    const raw = rawSkillMap.get(def.id)!;
    const unmetPrerequisites = def.prerequisites.filter((preId) => {
      const pre = rawSkillMap.get(preId);
      if (!pre) return false;
      // Prerequisite counts as satisfied once learner has meaningful engagement (>= 25 score or Learning+)
      return pre.score < 20 && pre.lessonsCompleted === 0 && pre.challengesSolved === 0;
    });
    const unlocked = unmetPrerequisites.length === 0;
    const finalLevel: SkillLevel =
      !unlocked && raw.level === 'Not Started' ? 'Locked' : raw.level;
    return {
      ...raw,
      unlocked,
      unmetPrerequisites,
      level: finalLevel,
    };
  });

  const masteredSkills = skills.filter((s) => s.level === 'Mastered' || s.level === 'Completed');
  const weakSkills = skills
    .filter((s) => s.level === 'Weak' || (s.lessonsCompleted > 0 && s.averageQuiz !== null && s.averageQuiz < 70))
    .sort((a, b) => a.score - b.score);

  const missingPrerequisites = Array.from(
    new Set(
      skills
        .filter((s) => s.lessonsCompleted > 0 && s.unmetPrerequisites.length > 0)
        .flatMap((s) => s.unmetPrerequisites)
    )
  );

  // Revisions with retention estimates
  const nowMs = Date.now();
  const upcomingRevisions: RevisionWithRetention[] = [...revisionQueue]
    .map((item) => {
      const retentionPercent = estimateRetentionPercent(item);
      const dueMs = item.nextReviewAt ? new Date(item.nextReviewAt).getTime() : nowMs;
      const daysUntilDue = Math.ceil((dueMs - nowMs) / (1000 * 60 * 60 * 24));
      return {
        ...item,
        retentionPercent,
        isOverdue: dueMs <= nowMs,
        daysUntilDue,
      };
    })
    .sort((a, b) => (a.nextReviewAt || '').localeCompare(b.nextReviewAt || ''));

  const dueRevisions = upcomingRevisions.filter((r) => r.isOverdue);
  const forgottenConcepts = upcomingRevisions.filter((r) => r.retentionPercent < 55);
  const averageRetentionPercent =
    upcomingRevisions.length > 0
      ? Math.round(
          upcomingRevisions.reduce((acc, r) => acc + r.retentionPercent, 0) /
            upcomingRevisions.length
        )
      : null;

  // Recommended next lesson
  const currentLesson =
    (learnerMemory?.currentLessonId && LESSON_MAP[learnerMemory.currentLessonId]) || null;
  const firstIncompleteLesson =
    ALL_LESSONS.find((l) => !lessonProgress[l.id]?.completed) || ALL_LESSONS[0];
  const recommendedNextLesson =
    currentLesson && !lessonProgress[currentLesson.id]?.completed
      ? currentLesson
      : firstIncompleteLesson;

  const projectsCompletedCount = ACADEMY_PROJECTS.filter(
    (p) => userProjects[p.id]?.status === 'completed'
  ).length;

  // Deterministic XP derived strictly from genuine accomplishments (cannot be farmed)
  const solvedQuizPassCount = quizAttempts.filter((q) => q.score >= 70).length;
  const achievements: AchievementItem[] = [
    {
      id: 'ach-first-lesson',
      title: 'First Circuit Closed',
      description: 'Complete your first full curriculum lesson.',
      unlocked: completedLessonsCount >= 1,
      xpReward: 75,
      category: 'curriculum',
    },
    {
      id: 'ach-python-foundations',
      title: 'Python Engineer',
      description: 'Complete at least 10 Phase 1 Python lessons.',
      unlocked: (phaseProgress['phase-1']?.completed || 0) >= 10,
      xpReward: 250,
      category: 'curriculum',
    },
    {
      id: 'ach-quiz-ace',
      title: 'Sharp Recall',
      description: 'Score 90% or higher on any curriculum quiz.',
      unlocked: quizAttempts.some((q) => q.score >= 90),
      xpReward: 150,
      category: 'practice',
    },
    {
      id: 'ach-coder-5',
      title: 'Lab Builder',
      description: 'Solve 5 challenges in the Coding Lab.',
      unlocked: challengesSolvedCount >= 5,
      xpReward: 250,
      category: 'practice',
    },
    {
      id: 'ach-debug-3',
      title: 'Root Cause Hunter',
      description: 'Complete 3 diagnostic sessions in the AI Debugging Lab.',
      unlocked: debugSessions.length >= 3,
      xpReward: 120,
      category: 'practice',
    },
    {
      id: 'ach-streak-3',
      title: 'Momentum Locked',
      description: 'Maintain a 3-day active study streak.',
      unlocked: effectiveStreakDays >= 3,
      xpReward: 150,
      category: 'consistency',
    },
    {
      id: 'ach-first-project',
      title: 'Shipped to Portfolio',
      description: 'Complete your first guided AI engineering project.',
      unlocked: projectsCompletedCount >= 1,
      xpReward: 300,
      category: 'projects',
    },
    {
      id: 'ach-interview-ready',
      title: 'Interview Tested',
      description: 'Score 75%+ on an AI Engineering Career Simulator session.',
      unlocked: interviewSessions.some((i) => i.overallScore >= 75),
      xpReward: 250,
      category: 'career',
    },
  ];

  const badgeXp = achievements.filter((a) => a.unlocked).reduce((acc, a) => acc + a.xpReward, 0);
  const totalXp =
    completedLessonsCount * 100 +
    challengesSolvedCount * 120 +
    projectsCompletedCount * 350 +
    Math.min(20, solvedQuizPassCount) * 60 +
    Math.min(15, interviewSessions.length) * 80 +
    badgeXp;

  const xpPerLevel = 450;
  const levelNumber = Math.floor(totalXp / xpPerLevel) + 1;
  const xpIntoLevel = totalXp % xpPerLevel;
  const xpForNextLevel = xpPerLevel;
  const levelTitle = getLevelTitle(levelNumber);

  // Adaptive Daily Mission
  const todaySession = sessionMap.get(todayKey);
  const dailyMission: DailyMissionTask[] = [
    {
      id: 'dm-lesson',
      title: `Study: ${recommendedNextLesson.title}`,
      detail: `Master and verify understanding in ${
        CURRICULUM_PHASES.find((p) => p.id === recommendedNextLesson.phaseId)?.title || 'Curriculum'
      }.`,
      completed: Boolean(lessonProgress[recommendedNextLesson.id]?.completed) || (todaySession?.lessonsCompletedCount || 0) > 0,
      actionView: 'courses',
      lessonId: recommendedNextLesson.id,
    },
    {
      id: 'dm-quiz',
      title: weakSkills.length > 0 ? `Drill Weak Skill: ${weakSkills[0].label}` : 'Complete a Practice Quiz Check',
      detail:
        weakSkills.length > 0
          ? `Boost your ${weakSkills[0].label} score (${weakSkills[0].score}%) in Training Center.`
          : 'Answer at least 3 questions in Training Center or a lesson quiz.',
      completed: (todaySession?.questionsAnsweredCount || 0) >= 3,
      actionView: 'training',
    },
    {
      id: 'dm-code',
      title: 'Run & Solve a Coding Lab Challenge',
      detail: `Execute Python in sandbox for ${recommendedNextLesson.challenge.title}.`,
      completed: practiceAttempts[recommendedNextLesson.challenge.id]?.status === 'solved',
      actionView: 'coding-lab',
    },
  ];

  if (dueRevisions.length > 0) {
    dailyMission.push({
      id: 'dm-revision',
      title: `Clear ${dueRevisions.length} Due Revision Topic${dueRevisions.length > 1 ? 's' : ''}`,
      detail: `Reinforce "${dueRevisions[0].title}" (${dueRevisions[0].retentionPercent}% estimated retention).`,
      completed: false,
      actionView: 'revision',
    });
  } else if (projectsCompletedCount === 0) {
    dailyMission.push({
      id: 'dm-project',
      title: 'Advance a Portfolio Project Milestone',
      detail: 'Complete a guided build step in the Project Center.',
      completed: Object.values(userProjects).some((p) => (p.completedSteps?.length || 0) > 0),
      actionView: 'projects',
    });
  } else {
    dailyMission.push({
      id: 'dm-interview',
      title: 'Practice 1 Career Interview Question',
      detail: 'Test real engineering explanation under interview evaluation.',
      completed: interviewSessions.length > 0,
      actionView: 'career',
    });
  }

  // Honest Career Readiness Evaluation (never marks job-ready just from clicking lessons)
  const codingCompetency = Math.min(
    100,
    Math.round((challengesSolvedCount / Math.max(1, Math.min(12, ALL_LESSONS.length))) * 100)
  );
  const projectPortfolio = Math.min(
    100,
    Math.round((projectsCompletedCount / Math.max(1, Math.min(6, ACADEMY_PROJECTS.length))) * 100)
  );
  const interviewPerformance =
    interviewSessions.length > 0
      ? Math.round(
          interviewSessions.reduce((acc, s) => acc + s.overallScore, 0) / interviewSessions.length
        )
      : null;

  const interviewFactor = interviewPerformance !== null ? interviewPerformance : 0;
  const quizFactorGlobal = averageQuizScore !== null ? averageQuizScore : 0;

  const overallReadinessScore = Math.round(
    overallProgressPercent * 0.25 +
      quizFactorGlobal * 0.2 +
      codingCompetency * 0.2 +
      projectPortfolio * 0.2 +
      interviewFactor * 0.15
  );

  const missingAreas: string[] = [];
  if (overallProgressPercent < 50) missingAreas.push('Core Curriculum Depth (<50% lessons verified)');
  if (challengesSolvedCount < 5) missingAreas.push('Hands-on Python Coding Challenges (<5 solved)');
  if (projectsCompletedCount < 2) missingAreas.push('End-to-End Portfolio Projects (<2 shipped)');
  if ((interviewPerformance ?? 0) < 70) missingAreas.push('Live Technical Interview Validation');
  if (weakSkills.length > 0) missingAreas.push(`Weak Skills: ${weakSkills.slice(0, 3).map((s) => s.label).join(', ')}`);

  let statusLabel: CareerReadinessSummary['statusLabel'] = 'Early Foundations';
  if (
    overallReadinessScore >= 75 &&
    projectsCompletedCount >= 2 &&
    challengesSolvedCount >= 5 &&
    (interviewPerformance ?? 0) >= 70
  ) {
    statusLabel = 'Interview Ready';
  } else if (overallReadinessScore >= 50 && projectsCompletedCount >= 1) {
    statusLabel = 'Project Ready';
  } else if (overallReadinessScore >= 25) {
    statusLabel = 'Building Momentum';
  }

  const honestSummary =
    statusLabel === 'Interview Ready'
      ? 'Strong alignment across curriculum, coding execution, shipped projects, and interview scoring.'
      : `Current readiness is ${overallReadinessScore}%. Completing lessons alone does not unlock Interview Ready—build projects, solve coding challenges, and pass mock interviews.`;

  return {
    totalLessons,
    completedLessonsCount,
    overallProgressPercent,
    phaseProgress,
    totalPracticeQuestionsAnswered,
    challengesSolvedCount,
    averageQuizScore,
    todayMinutes,
    weeklyActivity,
    effectiveStreakDays,
    totalXp,
    levelNumber,
    levelTitle,
    xpIntoLevel,
    xpForNextLevel,
    skills,
    masteredSkills,
    weakSkills,
    missingPrerequisites,
    dueRevisions,
    upcomingRevisions,
    forgottenConcepts,
    averageRetentionPercent,
    dailyMission,
    achievements,
    recommendedNextLesson,
    projectsCompletedCount,
    adaptiveDifficultyLevel,
    careerReadiness: {
      overallReadinessScore,
      statusLabel,
      curriculumCoverage: overallProgressPercent,
      codingCompetency,
      projectPortfolio,
      interviewPerformance,
      missingAreas,
      honestSummary,
    },
  };
}
