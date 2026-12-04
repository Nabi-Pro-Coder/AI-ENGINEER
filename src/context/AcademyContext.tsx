import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  addAIMessage,
  createAIConversation,
  updateAIConversationLanguage,
  createCustomLearningPath,
  createNote,
  createStudyMaterial,
  deleteCustomLearningPath,
  deleteLearningHistory,
  deleteNote,
  deletePaperAnalysis,
  deleteStudyMaterial,
  ensureUserInitialized,
  logStudyActivity,
  markMessageSavedToNotes,
  recordQuizAttempt,
  resetAllLearningProgress,
  saveDebugSession,
  saveInterviewSession,
  savePaperAnalysis,
  savePracticeAttempt,
  setResourceViewed,
  subscribeAIConversations,
  subscribeBookmarks,
  subscribeCustomLearningPaths,
  subscribeDebugSessions,
  subscribeFutureTechProgress,
  subscribeInterviewSessions,
  subscribeLearnerMemory,
  subscribeLessonProgress,
  subscribePaperAnalyses,
  subscribePracticeAttempts,
  subscribeQuizAttempts,
  subscribeResourceStatus,
  subscribeRevisionQueue,
  subscribeStudyMaterials,
  subscribeStudySessions,
  subscribeUserNotes,
  subscribeUserProjects,
  toggleBookmark,
  updateCustomLearningPath,
  updateLearnerMemory,
  updateNote,
  updateStudyMaterial,
  upsertFutureTechProgress,
  upsertLessonProgress,
  upsertRevisionItem,
  upsertUserProject,
} from '../services/firestoreService';
import { ALL_LESSONS, LESSON_MAP } from '../data/curriculum';
import { FUTURE_TECH_MAP, FUTURE_TECHNOLOGIES } from '../data/futureTechnologies';
import {
  ALL_CURATED_UNIVERSE_TECHS,
  UNIVERSE_CATALOG,
  UNIVERSE_CATALOG_MAP,
  resolveUniverseTechnology,
} from '../data/universe/catalogIndex';
import { UNIVERSE_DOMAINS } from '../data/universe/domains';
import { ACADEMY_PROJECTS } from '../data/projects';
import {
  AIConversationRecord,
  BookmarkRecord,
  BookmarkTargetType,
  CustomLearningPathRecord,
  DebugSessionRecord,
  FutureTechProgressRecord,
  InterviewSessionRecord,
  LearnerMemory,
  LessonProgressRecord,
  MaterialScope,
  NavSectionId,
  PaperAnalysisRecord,
  PracticeAttemptRecord,
  QuizAttemptRecord,
  ResourceStatusRecord,
  RevisionItemRecord,
  StudyMaterialRecord,
  StudySessionRecord,
  TechKnowledgeLevel,
  TutorModeId,
  UniverseDomainId,
  UniverseTechnology,
  UserNoteRecord,
  UserProjectRecord,
} from '../types/academy';
import { computeDerivedStats, DerivedAcademyStats, scheduleNextRevision } from '../utils/analytics';

export interface FutureTechHubStats {
  totalTechnologies: number;
  exploredCount: number;
  completedLessonsCount: number;
  totalTechLessons: number;
  completedProjectsCount: number;
  passedAssessmentsCount: number;
  averageAssessmentScore: number | null;
  skillsAcquired: string[];
}

export interface UniverseEcosystemStats {
  totalDomains: number;
  totalCatalogTechs: number;
  exploredDomainsCount: number;
  exploredTechsCount: number;
  completedModulesCount: number;
  completedProjectsCount: number;
  passedAssessmentsCount: number;
  skillsEarned: string[];
  domainExploredCounts: Record<UniverseDomainId, number>;
}

export interface ToastNotice {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
}

interface AcademyContextValue {
  user: User | null;
  authLoading: boolean;
  dataLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  activeNav: NavSectionId;
  setActiveNav: (nav: NavSectionId) => void;
  selectedLessonId: string | null;
  selectedLessonTab: string;
  openLesson: (lessonId: string, tab?: string) => void;
  closeLessonWorkspace: () => void;
  selectedProjectId: string | null;
  openProject: (projectId: string) => void;
  selectedChallengeId: string;
  openCodingChallenge: (challengeId: string) => void;
  tutorDraftPrompt: { prompt: string; mode?: TutorModeId; lessonId?: string } | null;
  openTutorWithPrompt: (prompt: string, mode?: TutorModeId, lessonId?: string) => void;
  clearTutorDraft: () => void;
  globalSearchOpen: boolean;
  setGlobalSearchOpen: (open: boolean) => void;
  // Real Firestore states
  learnerMemory: LearnerMemory | null;
  lessonProgress: Record<string, LessonProgressRecord>;
  notes: UserNoteRecord[];
  bookmarks: BookmarkRecord[];
  quizAttempts: QuizAttemptRecord[];
  practiceAttempts: Record<string, PracticeAttemptRecord>;
  userProjects: Record<string, UserProjectRecord>;
  aiConversations: AIConversationRecord[];
  revisionQueue: RevisionItemRecord[];
  studySessions: StudySessionRecord[];
  resourceStatus: Record<string, ResourceStatusRecord>;
  paperAnalyses: PaperAnalysisRecord[];
  debugSessions: DebugSessionRecord[];
  interviewSessions: InterviewSessionRecord[];
  studyMaterials: StudyMaterialRecord[];
  futureTechProgress: Record<string, FutureTechProgressRecord>;
  selectedFutureTechId: string | null;
  openFutureTech: (techId: string | null) => void;
  openUniverseTech: (techId: string | null) => void;
  hydratedTechnologies: Record<string, UniverseTechnology>;
  registerHydratedTechnology: (tech: UniverseTechnology) => void;
  getUniverseTechnology: (techId: string) => UniverseTechnology | null;
  customLearningPaths: CustomLearningPathRecord[];
  createCustomPath: (data: {
    title: string;
    goal: string;
    targetLevel: TechKnowledgeLevel;
    techIds: string[];
    notes?: string;
  }) => Promise<string | null>;
  updateCustomPath: (
    pathId: string,
    updates: Partial<Pick<CustomLearningPathRecord, 'title' | 'goal' | 'targetLevel' | 'techIds' | 'completedTechIds' | 'notes'>>
  ) => Promise<void>;
  removeCustomPath: (pathId: string) => Promise<void>;
  toggleTechInCustomPath: (pathId: string, techId: string) => Promise<void>;
  futureTechStats: FutureTechHubStats;
  universeStats: UniverseEcosystemStats;
  markFutureTechExplored: (techId: string) => Promise<void>;
  toggleFutureTechLesson: (techId: string, lessonId: string) => Promise<void>;
  toggleFutureTechProjectStep: (
    techId: string,
    projectId: string,
    stepKey: string,
    totalProjectSteps: number
  ) => Promise<void>;
  recordFutureTechAssessment: (techId: string, score: number) => Promise<void>;
  saveFutureTechNotes: (techId: string, techNotes: string) => Promise<void>;
  materialDraftRequest: { scope: MaterialScope; targetId?: string; defaultTypes?: string[] } | null;
  openMaterialGenerator: (preset?: { scope: MaterialScope; targetId?: string; defaultTypes?: string[] }) => void;
  clearMaterialDraft: () => void;
  selectedNoteIdForOpen: string | null;
  openNoteInNotebook: (noteId?: string) => void;
  clearOpenNoteId: () => void;
  derivedStats: DerivedAcademyStats;
  // Actions
  notify: (message: string, type?: 'success' | 'info' | 'error') => void;
  toasts: ToastNotice[];
  dismissToast: (id: string) => void;
  toggleLessonComplete: (lessonId: string, completed: boolean) => Promise<void>;
  toggleExerciseComplete: (lessonId: string, exerciseId: string) => Promise<void>;
  toggleVideoWatched: (lessonId: string, videoId: string) => Promise<void>;
  submitQuizAttempt: (params: {
    quizMode: string;
    phaseId?: string;
    lessonId?: string;
    difficultyLevel: number;
    score: number;
    totalQuestions: number;
    correctCount: number;
    incorrectTopics: string[];
    durationSeconds: number;
  }) => Promise<void>;
  saveChallengeWork: (params: {
    challengeId: string;
    lessonId?: string;
    code: string;
    status: 'draft' | 'reviewed' | 'solved';
    aiFeedback?: string;
  }) => Promise<void>;
  saveNoteRecord: (note: {
    title: string;
    content: string;
    lessonId?: string;
    projectId?: string;
    phaseId?: string;
    moduleId?: string;
    topic?: string;
    materialId?: string;
    sourceType: 'manual' | 'ai_explanation' | 'code_snippet' | 'revision' | 'generated_material' | 'quiz_question';
    tags?: string[];
    timestamps?: string[];
    isBookmarked?: boolean;
    isPinned?: boolean;
    isFavorite?: boolean;
    languageCode?: string;
  }) => Promise<string | null>;
  editNoteRecord: (
    noteId: string,
    updates: Partial<UserNoteRecord>,
    options?: { silent?: boolean }
  ) => Promise<void>;
  removeNoteRecord: (noteId: string) => Promise<void>;
  saveMaterialRecord: (material: Omit<StudyMaterialRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<string | null>;
  editMaterialRecord: (materialId: string, updates: Partial<StudyMaterialRecord>) => Promise<void>;
  removeMaterialRecord: (materialId: string) => Promise<void>;
  toggleItemBookmark: (item: {
    targetType: BookmarkTargetType;
    targetId: string;
    title: string;
    phaseId?: string;
  }) => Promise<void>;
  isBookmarked: (targetType: BookmarkTargetType, targetId: string) => boolean;
  updateProjectProgress: (
    projectId: string,
    updates: { status: 'not_started' | 'in_progress' | 'completed'; completedSteps?: string[]; notes?: string }
  ) => Promise<void>;
  updateMemoryProfile: (updates: Partial<Omit<LearnerMemory, 'userId' | 'updatedAt'>>) => Promise<void>;
  markRevisionOutcome: (lessonId: string, outcome: 'understood' | 'needs_practice') => Promise<void>;
  addLessonToRevision: (lessonId: string, reason: string) => Promise<void>;
  toggleResourceViewed: (resourceId: string, viewed: boolean) => Promise<void>;
  createTutorThread: (data: { title: string; mode: TutorModeId; lessonId?: string; phaseId?: string; languageCode?: string; learningLanguageMode?: string }) => Promise<string | null>;
  updateTutorThreadLanguage: (conversationId: string, languageCode: string, learningLanguageMode?: string) => Promise<void>;
  appendTutorMessage: (
    conversationId: string,
    msg: { role: 'user' | 'assistant'; content: string; mode?: TutorModeId; lessonId?: string }
  ) => Promise<string | null>;
  markAiMessageSaved: (conversationId: string, messageId: string) => Promise<void>;
  savePaperRecord: (paper: Omit<PaperAnalysisRecord, 'id' | 'userId' | 'createdAt'>) => Promise<string | null>;
  removePaperRecord: (paperId: string) => Promise<void>;
  saveDebugRecord: (session: Omit<DebugSessionRecord, 'id' | 'userId' | 'createdAt'>) => Promise<string | null>;
  saveInterviewRecord: (session: Omit<InterviewSessionRecord, 'id' | 'userId' | 'createdAt'>) => Promise<string | null>;
  clearTutorHistory: () => Promise<void>;
  resetProgress: () => Promise<void>;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

export const AcademyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);

  const [activeNav, setActiveNavState] = useState<NavSectionId>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedLessonTab, setSelectedLessonTab] = useState<string>('learn');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(ACADEMY_PROJECTS[0]?.id || null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(
    ALL_LESSONS[0]?.challenge.id || ''
  );
  const [tutorDraftPrompt, setTutorDraftPrompt] = useState<{
    prompt: string;
    mode?: TutorModeId;
    lessonId?: string;
  } | null>(null);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);

  const [learnerMemory, setLearnerMemory] = useState<LearnerMemory | null>(null);
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgressRecord>>({});
  const [notes, setNotes] = useState<UserNoteRecord[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>([]);
  const [practiceAttempts, setPracticeAttempts] = useState<Record<string, PracticeAttemptRecord>>({});
  const [userProjects, setUserProjects] = useState<Record<string, UserProjectRecord>>({});
  const [aiConversations, setAiConversations] = useState<AIConversationRecord[]>([]);
  const [revisionQueue, setRevisionQueue] = useState<RevisionItemRecord[]>([]);
  const [studySessions, setStudySessions] = useState<StudySessionRecord[]>([]);
  const [resourceStatus, setResourceStatus] = useState<Record<string, ResourceStatusRecord>>({});
  const [paperAnalyses, setPaperAnalyses] = useState<PaperAnalysisRecord[]>([]);
  const [debugSessions, setDebugSessions] = useState<DebugSessionRecord[]>([]);
  const [interviewSessions, setInterviewSessions] = useState<InterviewSessionRecord[]>([]);
  const [studyMaterials, setStudyMaterials] = useState<StudyMaterialRecord[]>([]);
  const [futureTechProgress, setFutureTechProgress] = useState<Record<string, FutureTechProgressRecord>>({});
  const [selectedFutureTechId, setSelectedFutureTechId] = useState<string | null>(null);
  const [hydratedTechnologies, setHydratedTechnologies] = useState<Record<string, UniverseTechnology>>({});
  const [customLearningPaths, setCustomLearningPaths] = useState<CustomLearningPathRecord[]>([]);
  const [materialDraftRequest, setMaterialDraftRequest] = useState<{
    scope: MaterialScope;
    targetId?: string;
    defaultTypes?: string[];
  } | null>(null);
  const [selectedNoteIdForOpen, setSelectedNoteIdForOpen] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      if (firebaseUser) {
        setDataLoading(true);
        try {
          await ensureUserInitialized(firebaseUser);
        } catch (err) {
          notify((err as Error).message || 'Failed to initialize profile.', 'error');
        } finally {
          setDataLoading(false);
        }
      } else {
        setLearnerMemory(null);
        setLessonProgress({});
        setNotes([]);
        setBookmarks([]);
        setQuizAttempts([]);
        setPracticeAttempts({});
        setUserProjects({});
        setAiConversations([]);
        setRevisionQueue([]);
        setStudySessions([]);
        setResourceStatus({});
        setPaperAnalyses([]);
        setDebugSessions([]);
        setInterviewSessions([]);
        setStudyMaterials([]);
        setFutureTechProgress({});
        setCustomLearningPaths([]);
      }
    });
    return () => unsub();
  }, [notify]);

  useEffect(() => {
    if (!user) return;
    const unsubs = [
      subscribeLearnerMemory(user.uid, setLearnerMemory),
      subscribeLessonProgress(user.uid, setLessonProgress),
      subscribeUserNotes(user.uid, setNotes),
      subscribeBookmarks(user.uid, setBookmarks),
      subscribeQuizAttempts(user.uid, setQuizAttempts),
      subscribePracticeAttempts(user.uid, setPracticeAttempts),
      subscribeUserProjects(user.uid, setUserProjects),
      subscribeAIConversations(user.uid, setAiConversations),
      subscribeRevisionQueue(user.uid, setRevisionQueue),
      subscribeStudySessions(user.uid, setStudySessions),
      subscribeResourceStatus(user.uid, setResourceStatus),
      subscribePaperAnalyses(user.uid, setPaperAnalyses),
      subscribeDebugSessions(user.uid, setDebugSessions),
      subscribeInterviewSessions(user.uid, setInterviewSessions),
      subscribeStudyMaterials(user.uid, setStudyMaterials),
      subscribeFutureTechProgress(user.uid, setFutureTechProgress),
      subscribeCustomLearningPaths(user.uid, setCustomLearningPaths),
    ];
    return () => unsubs.forEach((fn) => fn());
  }, [user]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Signed in to AI Engineer Academy.', 'success');
    } catch (err) {
      const msg = (err as Error).message || 'Sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        notify(msg, 'error');
      }
    }
  }, [notify]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setSelectedLessonId(null);
    setActiveNavState('dashboard');
    notify('Signed out.', 'info');
  }, [notify]);

  const setActiveNav = useCallback((nav: NavSectionId) => {
    setSelectedLessonId(null);
    setActiveNavState(nav);
  }, []);

  const openLesson = useCallback(
    (lessonId: string, tab = 'learn') => {
      const lesson = LESSON_MAP[lessonId];
      if (!lesson) return;
      setSelectedLessonId(lessonId);
      setSelectedLessonTab(tab);
      setActiveNavState('courses');
      if (user) {
        updateLearnerMemory(user.uid, {
          currentLessonId: lesson.id,
          currentPhaseId: lesson.phaseId,
        }).catch(() => {});
      }
    },
    [user]
  );

  const closeLessonWorkspace = useCallback(() => {
    setSelectedLessonId(null);
  }, []);

  const openProject = useCallback((projectId: string) => {
    setSelectedProjectId(projectId);
    setSelectedLessonId(null);
    setActiveNavState('projects');
  }, []);

  const openCodingChallenge = useCallback((challengeId: string) => {
    setSelectedChallengeId(challengeId);
    setSelectedLessonId(null);
    setActiveNavState('coding-lab');
  }, []);

  const openTutorWithPrompt = useCallback((prompt: string, mode?: TutorModeId, lessonId?: string) => {
    setTutorDraftPrompt({ prompt, mode, lessonId });
    setSelectedLessonId(null);
    setActiveNavState('tutor');
  }, []);

  const clearTutorDraft = useCallback(() => {
    setTutorDraftPrompt(null);
  }, []);

  const toggleLessonComplete = useCallback(
    async (lessonId: string, completed: boolean) => {
      if (!user) return;
      const lesson = LESSON_MAP[lessonId];
      if (!lesson) return;
      const existing = lessonProgress[lessonId];
      await upsertLessonProgress(user.uid, lessonId, lesson.phaseId, {
        completed,
        completedAt: completed ? new Date().toISOString() : '',
        completedExercises: existing?.completedExercises || [],
        watchedVideos: existing?.watchedVideos || [],
        bestQuizScore: existing?.bestQuizScore || 0,
      });

      if (completed) {
        await logStudyActivity(user.uid, {
          minutes: lesson.durationMinutes,
          lessonsCompleted: 1,
        });
        const existingRev = revisionQueue.find((r) => r.lessonId === lessonId);
        if (!existingRev) {
          const next = new Date();
          next.setDate(next.getDate() + 1);
          await upsertRevisionItem(user.uid, {
            lessonId: lesson.id,
            phaseId: lesson.phaseId,
            title: lesson.title,
            masteryScore: Math.max(55, existing?.bestQuizScore || 60),
            intervalDays: 1,
            repetitions: 1,
            nextReviewAt: next.toISOString(),
            sourceReason: 'Verified lesson scheduled for 1-day reinforcement',
          });
        }
        const currentIdx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
        const nextLesson = ALL_LESSONS[currentIdx + 1];
        if (nextLesson) {
          await updateLearnerMemory(user.uid, {
            currentLessonId: nextLesson.id,
            currentPhaseId: nextLesson.phaseId,
          });
        }
        notify(`Verified & completed "${lesson.title}" (+${lesson.durationMinutes}m logged).`, 'success');
      } else {
        notify(`Updated "${lesson.title}" as in progress.`, 'info');
      }
    },
    [user, lessonProgress, revisionQueue, notify]
  );

  const toggleExerciseComplete = useCallback(
    async (lessonId: string, exerciseId: string) => {
      if (!user) return;
      const lesson = LESSON_MAP[lessonId];
      if (!lesson) return;
      const currentList = lessonProgress[lessonId]?.completedExercises || [];
      const exists = currentList.includes(exerciseId);
      const nextList = exists
        ? currentList.filter((id) => id !== exerciseId)
        : [...currentList, exerciseId];
      await upsertLessonProgress(user.uid, lessonId, lesson.phaseId, {
        completedExercises: nextList,
      });
      if (!exists) {
        await logStudyActivity(user.uid, { minutes: 5, questionsAnswered: 1 });
      }
    },
    [user, lessonProgress]
  );

  const toggleVideoWatched = useCallback(
    async (lessonId: string, videoId: string) => {
      if (!user) return;
      const lesson = LESSON_MAP[lessonId];
      if (!lesson) return;
      const currentList = lessonProgress[lessonId]?.watchedVideos || [];
      const exists = currentList.includes(videoId);
      const nextList = exists
        ? currentList.filter((id) => id !== videoId)
        : [...currentList, videoId];
      await upsertLessonProgress(user.uid, lessonId, lesson.phaseId, {
        watchedVideos: nextList,
      });
      if (!exists) {
        await logStudyActivity(user.uid, { minutes: 8 });
      }
    },
    [user, lessonProgress]
  );

  const submitQuizAttempt = useCallback(
    async (params: {
      quizMode: string;
      phaseId?: string;
      lessonId?: string;
      difficultyLevel: number;
      score: number;
      totalQuestions: number;
      correctCount: number;
      incorrectTopics: string[];
      durationSeconds: number;
    }) => {
      if (!user) return;
      await recordQuizAttempt(user.uid, params);
      await logStudyActivity(user.uid, {
        minutes: Math.max(2, Math.round(params.durationSeconds / 60)),
        questionsAnswered: params.totalQuestions,
      });

      if (params.lessonId && LESSON_MAP[params.lessonId]) {
        const lesson = LESSON_MAP[params.lessonId];
        const prevBest = lessonProgress[params.lessonId]?.bestQuizScore || 0;
        if (params.score > prevBest) {
          await upsertLessonProgress(user.uid, lesson.id, lesson.phaseId, {
            bestQuizScore: params.score,
          });
        }
        if (params.score < 70) {
          await upsertRevisionItem(user.uid, {
            lessonId: lesson.id,
            phaseId: lesson.phaseId,
            title: lesson.title,
            masteryScore: Math.max(20, params.score),
            intervalDays: 0,
            repetitions: 0,
            nextReviewAt: new Date().toISOString(),
            sourceReason: `Quiz score ${params.score}% — immediate review`,
          });
        }
      }

      if (params.incorrectTopics.length > 0 && learnerMemory) {
        const mergedWeak = Array.from(
          new Set([...(learnerMemory.weakTopics || []), ...params.incorrectTopics])
        ).slice(0, 30);
        await updateLearnerMemory(user.uid, {
          weakTopics: mergedWeak,
          recentMistakes: params.incorrectTopics.slice(0, 10),
        });
      }
    },
    [user, lessonProgress, learnerMemory]
  );

  const saveChallengeWork = useCallback(
    async (params: {
      challengeId: string;
      lessonId?: string;
      code: string;
      status: 'draft' | 'reviewed' | 'solved';
      aiFeedback?: string;
    }) => {
      if (!user) return;
      await savePracticeAttempt(user.uid, params);
      if (params.status === 'solved') {
        await logStudyActivity(user.uid, { minutes: 10, questionsAnswered: 1 });
        notify('Coding challenge saved as solved.', 'success');
      } else {
        notify('Code snapshot saved.', 'info');
      }
    },
    [user, notify]
  );

  const saveNoteRecord = useCallback(
    async (note: {
      title: string;
      content: string;
      lessonId?: string;
      projectId?: string;
      phaseId?: string;
      moduleId?: string;
      topic?: string;
      materialId?: string;
      sourceType: 'manual' | 'ai_explanation' | 'code_snippet' | 'revision' | 'generated_material' | 'quiz_question';
      tags?: string[];
      timestamps?: string[];
      isBookmarked?: boolean;
      isPinned?: boolean;
      isFavorite?: boolean;
    }) => {
      if (!user) return null;
      const id = await createNote(user.uid, note);
      notify('Saved to your personal notes.', 'success');
      return id;
    },
    [user, notify]
  );

  const editNoteRecord = useCallback(
    async (
      noteId: string,
      updates: Partial<UserNoteRecord>,
      options?: { silent?: boolean }
    ) => {
      if (!user) return;
      await updateNote(user.uid, noteId, updates);
      if (!options?.silent) {
        notify('Note updated.', 'success');
      }
    },
    [user, notify]
  );

  const removeNoteRecord = useCallback(
    async (noteId: string) => {
      if (!user) return;
      await deleteNote(user.uid, noteId);
      notify('Note deleted.', 'info');
    },
    [user, notify]
  );

  const saveMaterialRecord = useCallback(
    async (material: Omit<StudyMaterialRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) return null;
      const id = await createStudyMaterial(user.uid, material);
      notify('Study material saved to your library.', 'success');
      return id;
    },
    [user, notify]
  );

  const editMaterialRecord = useCallback(
    async (materialId: string, updates: Partial<StudyMaterialRecord>) => {
      if (!user) return;
      await updateStudyMaterial(user.uid, materialId, updates);
      notify('Study material updated.', 'success');
    },
    [user, notify]
  );

  const removeMaterialRecord = useCallback(
    async (materialId: string) => {
      if (!user) return;
      await deleteStudyMaterial(user.uid, materialId);
      notify('Study material deleted.', 'info');
    },
    [user, notify]
  );

  const openMaterialGenerator = useCallback(
    (preset?: { scope: MaterialScope; targetId?: string; defaultTypes?: string[] }) => {
      setMaterialDraftRequest(preset || { scope: 'roadmap' });
      setActiveNavState('notes');
    },
    []
  );

  const clearMaterialDraft = useCallback(() => {
    setMaterialDraftRequest(null);
  }, []);

  const openNoteInNotebook = useCallback((noteId?: string) => {
    setSelectedNoteIdForOpen(noteId || null);
    setActiveNavState('notes');
  }, []);

  const clearOpenNoteId = useCallback(() => {
    setSelectedNoteIdForOpen(null);
  }, []);

  const isBookmarked = useCallback(
    (targetType: BookmarkTargetType, targetId: string) =>
      bookmarks.some((b) => b.targetType === targetType && b.targetId === targetId),
    [bookmarks]
  );

  const toggleItemBookmark = useCallback(
    async (item: {
      targetType: BookmarkTargetType;
      targetId: string;
      title: string;
      phaseId?: string;
    }) => {
      if (!user) return;
      const current = isBookmarked(item.targetType, item.targetId);
      await toggleBookmark(user.uid, item, current);
      notify(current ? 'Removed from bookmarks.' : 'Added to bookmarks.', 'info');
    },
    [user, isBookmarked, notify]
  );

  const updateProjectProgress = useCallback(
    async (
      projectId: string,
      updates: { status: 'not_started' | 'in_progress' | 'completed'; completedSteps?: string[]; notes?: string }
    ) => {
      if (!user) return;
      await upsertUserProject(user.uid, projectId, updates);
      if (updates.status === 'completed') {
        await logStudyActivity(user.uid, { minutes: 25 });
        notify('Project marked completed!', 'success');
      }
    },
    [user, notify]
  );

  const updateMemoryProfile = useCallback(
    async (updates: Partial<Omit<LearnerMemory, 'userId' | 'updatedAt'>>) => {
      if (!user) return;
      await updateLearnerMemory(user.uid, updates);
      notify('Learner memory updated.', 'success');
    },
    [user, notify]
  );

  const markRevisionOutcome = useCallback(
    async (lessonId: string, outcome: 'understood' | 'needs_practice') => {
      if (!user) return;
      const lesson = LESSON_MAP[lessonId];
      if (!lesson) return;
      const existing = revisionQueue.find((r) => r.lessonId === lessonId);
      const nextItem = scheduleNextRevision(existing, outcome, lesson);
      await upsertRevisionItem(user.uid, nextItem);
      await logStudyActivity(user.uid, { minutes: 6, questionsAnswered: 1 });
      if (outcome === 'understood' && learnerMemory?.weakTopics?.length) {
        const lowerTitle = lesson.title.toLowerCase();
        const filteredWeak = learnerMemory.weakTopics.filter(
          (w) => !lowerTitle.includes(w.toLowerCase()) && !w.toLowerCase().includes(lowerTitle)
        );
        if (filteredWeak.length !== learnerMemory.weakTopics.length) {
          await updateLearnerMemory(user.uid, { weakTopics: filteredWeak });
        }
      }
      notify(
        outcome === 'understood'
          ? `Scheduled next review in ${nextItem.intervalDays} day(s).`
          : 'Kept in immediate revision queue for re-study.',
        'success'
      );
    },
    [user, revisionQueue, learnerMemory, notify]
  );

  const addLessonToRevision = useCallback(
    async (lessonId: string, reason: string) => {
      if (!user) return;
      const lesson = LESSON_MAP[lessonId];
      if (!lesson) return;
      await upsertRevisionItem(user.uid, {
        lessonId: lesson.id,
        phaseId: lesson.phaseId,
        title: lesson.title,
        masteryScore: 45,
        intervalDays: 0,
        repetitions: 0,
        nextReviewAt: new Date().toISOString(),
        sourceReason: reason,
      });
      notify(`Added "${lesson.title}" to Revision Center.`, 'info');
    },
    [user, notify]
  );

  const toggleResourceViewed = useCallback(
    async (resourceId: string, viewed: boolean) => {
      if (!user) return;
      await setResourceViewed(user.uid, resourceId, viewed);
    },
    [user]
  );

  const createTutorThread = useCallback(
    async (data: { title: string; mode: TutorModeId; lessonId?: string; phaseId?: string; languageCode?: string; learningLanguageMode?: string }) => {
      if (!user) return null;
      return await createAIConversation(user.uid, data);
    },
    [user]
  );

  const updateTutorThreadLanguage = useCallback(
    async (conversationId: string, languageCode: string, learningLanguageMode?: string) => {
      setAiConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, languageCode, learningLanguageMode: learningLanguageMode as any } : c))
      );
      if (user) {
        await updateAIConversationLanguage(user.uid, conversationId, languageCode, learningLanguageMode);
      }
    },
    [user]
  );

  const appendTutorMessage = useCallback(
    async (
      conversationId: string,
      msg: { role: 'user' | 'assistant'; content: string; mode?: TutorModeId; lessonId?: string }
    ) => {
      if (!user) return null;
      const id = await addAIMessage(user.uid, conversationId, msg);
      if (msg.role === 'assistant') {
        await logStudyActivity(user.uid, { minutes: 3 });
      }
      return id;
    },
    [user]
  );

  const markAiMessageSaved = useCallback(
    async (conversationId: string, messageId: string) => {
      if (!user) return;
      await markMessageSavedToNotes(user.uid, conversationId, messageId);
    },
    [user]
  );

  const savePaperRecord = useCallback(
    async (paper: Omit<PaperAnalysisRecord, 'id' | 'userId' | 'createdAt'>) => {
      if (!user) return null;
      const id = await savePaperAnalysis(user.uid, paper);
      await logStudyActivity(user.uid, { minutes: 10 });
      notify('Paper analysis saved to your Research Library.', 'success');
      return id;
    },
    [user, notify]
  );

  const removePaperRecord = useCallback(
    async (paperId: string) => {
      if (!user) return;
      await deletePaperAnalysis(user.uid, paperId);
      notify('Paper analysis removed.', 'info');
    },
    [user, notify]
  );

  const saveDebugRecord = useCallback(
    async (session: Omit<DebugSessionRecord, 'id' | 'userId' | 'createdAt'>) => {
      if (!user) return null;
      const id = await saveDebugSession(user.uid, session);
      await logStudyActivity(user.uid, { minutes: 5 });
      return id;
    },
    [user]
  );

  const saveInterviewRecord = useCallback(
    async (session: Omit<InterviewSessionRecord, 'id' | 'userId' | 'createdAt'>) => {
      if (!user) return null;
      const id = await saveInterviewSession(user.uid, session);
      await logStudyActivity(user.uid, { minutes: 10, questionsAnswered: session.questionsCount });
      notify('Interview evaluation saved.', 'success');
      return id;
    },
    [user, notify]
  );

  const clearTutorHistory = useCallback(async () => {
    if (!user) return;
    await deleteLearningHistory(user.uid);
    notify('AI Tutor history cleared.', 'info');
  }, [user, notify]);

  const resetProgress = useCallback(async () => {
    if (!user) return;
    await resetAllLearningProgress(user.uid);
    notify('All curriculum progress and quiz history reset.', 'info');
  }, [user, notify]);

  const isKnownOrValidTechId = useCallback(
    (techId: string | null | undefined): techId is string => {
      if (!techId || typeof techId !== 'string') return false;
      if (FUTURE_TECH_MAP[techId] || UNIVERSE_CATALOG_MAP[techId] || hydratedTechnologies[techId]) return true;
      return /^[a-zA-Z0-9_-]{2,64}$/.test(techId);
    },
    [hydratedTechnologies]
  );

  const registerHydratedTechnology = useCallback((tech: UniverseTechnology) => {
    setHydratedTechnologies((prev) => ({ ...prev, [tech.id]: tech }));
  }, []);

  const getUniverseTechnology = useCallback(
    (techId: string) => resolveUniverseTechnology(techId, hydratedTechnologies),
    [hydratedTechnologies]
  );

  const markFutureTechExplored = useCallback(
    async (techId: string) => {
      if (!user || !isKnownOrValidTechId(techId)) return;
      const existing = futureTechProgress[techId];
      if (existing?.explored) return;
      await upsertFutureTechProgress(user.uid, techId, { explored: true });
    },
    [user, futureTechProgress, isKnownOrValidTechId]
  );

  const openUniverseTech = useCallback(
    (techId: string | null) => {
      setSelectedFutureTechId(techId);
      setSelectedLessonId(null);
      setActiveNavState('tech-universe');
      if (techId && user && isKnownOrValidTechId(techId) && !futureTechProgress[techId]?.explored) {
        upsertFutureTechProgress(user.uid, techId, { explored: true }).catch(() => {});
      }
    },
    [user, futureTechProgress, isKnownOrValidTechId]
  );

  const openFutureTech = useCallback(
    (techId: string | null) => {
      openUniverseTech(techId);
    },
    [openUniverseTech]
  );

  const toggleFutureTechLesson = useCallback(
    async (techId: string, lessonId: string) => {
      if (!user || !isKnownOrValidTechId(techId)) return;
      const current = futureTechProgress[techId]?.completedLessonIds || [];
      const exists = current.includes(lessonId);
      const next = exists ? current.filter((id) => id !== lessonId) : [...current, lessonId];
      await upsertFutureTechProgress(user.uid, techId, {
        explored: true,
        completedLessonIds: next,
      });
      if (!exists) {
        await logStudyActivity(user.uid, { minutes: 15, lessonsCompleted: 1 });
        notify('Module stage marked completed (+15m logged).', 'success');
      }
    },
    [user, futureTechProgress, isKnownOrValidTechId, notify]
  );

  const toggleFutureTechProjectStep = useCallback(
    async (techId: string, projectId: string, stepKey: string, totalProjectSteps: number) => {
      if (!user || !isKnownOrValidTechId(techId)) return;
      const existing = futureTechProgress[techId];
      const currentSteps = existing?.completedProjectSteps || [];
      const exists = currentSteps.includes(stepKey);
      const nextSteps = exists ? currentSteps.filter((s) => s !== stepKey) : [...currentSteps, stepKey];

      const projectPrefix = `${projectId}:`;
      const projectStepCount = nextSteps.filter((s) => s.startsWith(projectPrefix)).length;
      const currentProjects = existing?.completedProjectIds || [];
      let nextProjects = currentProjects.filter((id) => id !== projectId);
      if (totalProjectSteps > 0 && projectStepCount >= totalProjectSteps) {
        nextProjects = [...nextProjects, projectId];
      }

      await upsertFutureTechProgress(user.uid, techId, {
        explored: true,
        completedProjectSteps: nextSteps,
        completedProjectIds: nextProjects,
      });

      if (!exists && totalProjectSteps > 0 && projectStepCount >= totalProjectSteps) {
        await logStudyActivity(user.uid, { minutes: 20 });
        notify('Project path completed! Skills & milestones recorded.', 'success');
      }
    },
    [user, futureTechProgress, isKnownOrValidTechId, notify]
  );

  const recordFutureTechAssessment = useCallback(
    async (techId: string, score: number) => {
      if (!user || !isKnownOrValidTechId(techId)) return;
      const existing = futureTechProgress[techId];
      const prevBest = existing?.bestAssessmentScore || 0;
      const nextBest = Math.max(prevBest, Math.round(score));
      const attempts = (existing?.assessmentAttempts || 0) + 1;
      await upsertFutureTechProgress(user.uid, techId, {
        explored: true,
        bestAssessmentScore: nextBest,
        assessmentAttempts: attempts,
      });
      await logStudyActivity(user.uid, { minutes: 10, questionsAnswered: 5 });
      notify(`Knowledge assessment recorded (${Math.round(score)}%).`, 'success');
    },
    [user, futureTechProgress, isKnownOrValidTechId, notify]
  );

  const saveFutureTechNotes = useCallback(
    async (techId: string, techNotes: string) => {
      if (!user || !isKnownOrValidTechId(techId)) return;
      await upsertFutureTechProgress(user.uid, techId, {
        explored: true,
        notes: techNotes,
      });
      notify('Technology study notes saved.', 'success');
    },
    [user, isKnownOrValidTechId, notify]
  );

  const createCustomPath = useCallback(
    async (data: {
      title: string;
      goal: string;
      targetLevel: TechKnowledgeLevel;
      techIds: string[];
      notes?: string;
    }) => {
      if (!user) return null;
      const id = await createCustomLearningPath(user.uid, data);
      notify(`Custom learning path "${data.title}" saved.`, 'success');
      return id;
    },
    [user, notify]
  );

  const updateCustomPath = useCallback(
    async (
      pathId: string,
      updates: Partial<Pick<CustomLearningPathRecord, 'title' | 'goal' | 'targetLevel' | 'techIds' | 'completedTechIds' | 'notes'>>
    ) => {
      if (!user) return;
      await updateCustomLearningPath(user.uid, pathId, updates);
      notify('Learning path updated.', 'success');
    },
    [user, notify]
  );

  const removeCustomPath = useCallback(
    async (pathId: string) => {
      if (!user) return;
      await deleteCustomLearningPath(user.uid, pathId);
      notify('Learning path deleted.', 'info');
    },
    [user, notify]
  );

  const toggleTechInCustomPath = useCallback(
    async (pathId: string, techId: string) => {
      if (!user) return;
      const target = customLearningPaths.find((p) => p.id === pathId);
      if (!target) return;
      const exists = target.completedTechIds.includes(techId);
      const next = exists
        ? target.completedTechIds.filter((id) => id !== techId)
        : [...target.completedTechIds, techId];
      await updateCustomLearningPath(user.uid, pathId, { completedTechIds: next });
    },
    [user, customLearningPaths]
  );

  const futureTechStats = useMemo<FutureTechHubStats>(() => {
    const records = Object.values(futureTechProgress);
    const exploredCount = records.filter((r) => r.explored).length;
    const completedLessonsCount = records.reduce(
      (sum, r) => sum + (r.completedLessonIds?.length || 0),
      0
    );
    const totalTechLessons = FUTURE_TECHNOLOGIES.reduce((sum, t) => sum + t.lessons.length, 0);
    const completedProjectsCount = records.reduce(
      (sum, r) => sum + (r.completedProjectIds?.length || 0),
      0
    );
    const attempted = records.filter((r) => (r.assessmentAttempts || 0) > 0);
    const passedAssessmentsCount = attempted.filter((r) => r.bestAssessmentScore >= 70).length;
    const averageAssessmentScore =
      attempted.length > 0
        ? Math.round(attempted.reduce((s, r) => s + r.bestAssessmentScore, 0) / attempted.length)
        : null;

    const skillsSet = new Set<string>();
    FUTURE_TECHNOLOGIES.forEach((tech) => {
      const rec = futureTechProgress[tech.id];
      if (!rec) return;
      const qualified =
        (rec.completedLessonIds?.length || 0) >= 2 ||
        (rec.completedProjectIds?.length || 0) >= 1 ||
        (rec.bestAssessmentScore || 0) >= 70;
      if (qualified) {
        tech.skillsGained.forEach((sk) => skillsSet.add(sk));
      }
    });

    return {
      totalTechnologies: FUTURE_TECHNOLOGIES.length,
      exploredCount,
      completedLessonsCount,
      totalTechLessons,
      completedProjectsCount,
      passedAssessmentsCount,
      averageAssessmentScore,
      skillsAcquired: Array.from(skillsSet),
    };
  }, [futureTechProgress]);

  const universeStats = useMemo<UniverseEcosystemStats>(() => {
    const domainExploredCounts = Object.fromEntries(
      UNIVERSE_DOMAINS.map((d) => [d.id, 0])
    ) as Record<UniverseDomainId, number>;

    const records = Object.values(futureTechProgress);
    const exploredTechsCount = records.filter((r) => r.explored).length;
    const completedModulesCount = records.reduce(
      (sum, r) => sum + (r.completedLessonIds?.length || 0),
      0
    );
    const completedProjectsCount = records.reduce(
      (sum, r) => sum + (r.completedProjectIds?.length || 0),
      0
    );
    const passedAssessmentsCount = records.filter((r) => (r.bestAssessmentScore || 0) >= 70).length;

    const skillsSet = new Set<string>();
    const allKnownEntries = [
      ...UNIVERSE_CATALOG.map((e) => ({ id: e.id, domainId: e.domainId, skills: e.skills })),
      ...Object.values(hydratedTechnologies).map((t) => ({ id: t.id, domainId: t.domainId, skills: t.skillsGained })),
      ...ALL_CURATED_UNIVERSE_TECHS.filter((c) => !UNIVERSE_CATALOG_MAP[c.id]).map((c) => ({
        id: c.id,
        domainId: c.domainId,
        skills: c.skillsGained,
      })),
    ];

    allKnownEntries.forEach((entry) => {
      const rec = futureTechProgress[entry.id];
      if (!rec) return;
      if (rec.explored && domainExploredCounts[entry.domainId] !== undefined) {
        domainExploredCounts[entry.domainId] += 1;
      }
      const qualified =
        (rec.completedLessonIds?.length || 0) >= 2 ||
        (rec.completedProjectIds?.length || 0) >= 1 ||
        (rec.bestAssessmentScore || 0) >= 70;
      if (qualified) {
        entry.skills.forEach((sk) => skillsSet.add(sk));
      }
    });

    const exploredDomainsCount = Object.values(domainExploredCounts).filter((c) => c > 0).length;

    return {
      totalDomains: UNIVERSE_DOMAINS.length,
      totalCatalogTechs: UNIVERSE_CATALOG.length + Object.keys(hydratedTechnologies).length,
      exploredDomainsCount,
      exploredTechsCount,
      completedModulesCount,
      completedProjectsCount,
      passedAssessmentsCount,
      skillsEarned: Array.from(skillsSet),
      domainExploredCounts,
    };
  }, [futureTechProgress, hydratedTechnologies]);

  const derivedStats = useMemo(
    () =>
      computeDerivedStats({
        learnerMemory,
        lessonProgress,
        quizAttempts,
        practiceAttempts,
        userProjects,
        studySessions,
        revisionQueue,
        debugSessions,
        interviewSessions,
      }),
    [
      learnerMemory,
      lessonProgress,
      quizAttempts,
      practiceAttempts,
      userProjects,
      studySessions,
      revisionQueue,
      debugSessions,
      interviewSessions,
    ]
  );

  const value: AcademyContextValue = {
    user,
    authLoading,
    dataLoading,
    signInWithGoogle,
    signOutUser,
    activeNav,
    setActiveNav,
    selectedLessonId,
    selectedLessonTab,
    openLesson,
    closeLessonWorkspace,
    selectedProjectId,
    openProject,
    selectedChallengeId,
    openCodingChallenge,
    tutorDraftPrompt,
    openTutorWithPrompt,
    clearTutorDraft,
    globalSearchOpen,
    setGlobalSearchOpen,
    learnerMemory,
    lessonProgress,
    notes,
    bookmarks,
    quizAttempts,
    practiceAttempts,
    userProjects,
    aiConversations,
    revisionQueue,
    studySessions,
    resourceStatus,
    paperAnalyses,
    debugSessions,
    interviewSessions,
    studyMaterials,
    futureTechProgress,
    selectedFutureTechId,
    openFutureTech,
    openUniverseTech,
    hydratedTechnologies,
    registerHydratedTechnology,
    getUniverseTechnology,
    customLearningPaths,
    createCustomPath,
    updateCustomPath,
    removeCustomPath,
    toggleTechInCustomPath,
    futureTechStats,
    universeStats,
    markFutureTechExplored,
    toggleFutureTechLesson,
    toggleFutureTechProjectStep,
    recordFutureTechAssessment,
    saveFutureTechNotes,
    materialDraftRequest,
    openMaterialGenerator,
    clearMaterialDraft,
    selectedNoteIdForOpen,
    openNoteInNotebook,
    clearOpenNoteId,
    derivedStats,
    notify,
    toasts,
    dismissToast,
    toggleLessonComplete,
    toggleExerciseComplete,
    toggleVideoWatched,
    submitQuizAttempt,
    saveChallengeWork,
    saveNoteRecord,
    editNoteRecord,
    removeNoteRecord,
    saveMaterialRecord,
    editMaterialRecord,
    removeMaterialRecord,
    toggleItemBookmark,
    isBookmarked,
    updateProjectProgress,
    updateMemoryProfile,
    markRevisionOutcome,
    addLessonToRevision,
    toggleResourceViewed,
    createTutorThread,
    updateTutorThreadLanguage,
    appendTutorMessage,
    markAiMessageSaved,
    savePaperRecord,
    removePaperRecord,
    saveDebugRecord,
    saveInterviewRecord,
    clearTutorHistory,
    resetProgress,
  };

  return <AcademyContext.Provider value={value}>{children}</AcademyContext.Provider>;
};

export function useAcademy(): AcademyContextValue {
  const ctx = useContext(AcademyContext);
  if (!ctx) throw new Error('useAcademy must be used inside AcademyProvider');
  return ctx;
}
