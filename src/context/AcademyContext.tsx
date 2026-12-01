import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  addAIMessage,
  createAIConversation,
  createNote,
  createStudyMaterial,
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
  subscribeDebugSessions,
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
  updateLearnerMemory,
  updateNote,
  updateStudyMaterial,
  upsertLessonProgress,
  upsertRevisionItem,
  upsertUserProject,
} from '../services/firestoreService';
import { ALL_LESSONS, LESSON_MAP } from '../data/curriculum';
import { ACADEMY_PROJECTS } from '../data/projects';
import {
  AIConversationRecord,
  BookmarkRecord,
  DebugSessionRecord,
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
  TutorModeId,
  UserNoteRecord,
  UserProjectRecord,
} from '../types/academy';
import { computeDerivedStats, DerivedAcademyStats, scheduleNextRevision } from '../utils/analytics';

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
    targetType: 'lesson' | 'resource' | 'project' | 'note';
    targetId: string;
    title: string;
    phaseId?: string;
  }) => Promise<void>;
  isBookmarked: (targetType: 'lesson' | 'resource' | 'project' | 'note', targetId: string) => boolean;
  updateProjectProgress: (
    projectId: string,
    updates: { status: 'not_started' | 'in_progress' | 'completed'; completedSteps?: string[]; notes?: string }
  ) => Promise<void>;
  updateMemoryProfile: (updates: Partial<Omit<LearnerMemory, 'userId' | 'updatedAt'>>) => Promise<void>;
  markRevisionOutcome: (lessonId: string, outcome: 'understood' | 'needs_practice') => Promise<void>;
  addLessonToRevision: (lessonId: string, reason: string) => Promise<void>;
  toggleResourceViewed: (resourceId: string, viewed: boolean) => Promise<void>;
  createTutorThread: (data: { title: string; mode: TutorModeId; lessonId?: string; phaseId?: string }) => Promise<string | null>;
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
    (targetType: 'lesson' | 'resource' | 'project' | 'note', targetId: string) =>
      bookmarks.some((b) => b.targetType === targetType && b.targetId === targetId),
    [bookmarks]
  );

  const toggleItemBookmark = useCallback(
    async (item: {
      targetType: 'lesson' | 'resource' | 'project' | 'note';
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
    async (data: { title: string; mode: TutorModeId; lessonId?: string; phaseId?: string }) => {
      if (!user) return null;
      return await createAIConversation(user.uid, data);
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
