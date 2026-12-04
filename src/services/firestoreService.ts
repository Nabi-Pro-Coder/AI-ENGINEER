import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AIConversationRecord,
  AIMessageRecord,
  BookmarkRecord,
  BookmarkTargetType,
  CustomLearningPathRecord,
  DebugSessionRecord,
  FutureTechProgressRecord,
  InterviewSessionRecord,
  LearnerMemory,
  LessonProgressRecord,
  NoteSourceType,
  PaperAnalysisRecord,
  PracticeAttemptRecord,
  QuizAttemptRecord,
  ResourceStatusRecord,
  RevisionItemRecord,
  StudyMaterialRecord,
  StudySessionRecord,
  TechKnowledgeLevel,
  TutorModeId,
  UserNoteRecord,
  UserProjectRecord,
} from '../types/academy';

function clampString(val: string | undefined, max: number): string {
  return (val || '').slice(0, max);
}

function clampStringList(arr: string[] | undefined, maxItems: number, maxItemLen = 190): string[] {
  if (!Array.isArray(arr)) return [];
  const unique = Array.from(new Set(arr.map((s) => String(s).trim().slice(0, maxItemLen)).filter(Boolean)));
  return unique.slice(0, maxItems);
}

function toMillis(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof ts === 'object' && ts !== null) {
    const maybeTs = ts as { toMillis?: () => number; seconds?: number };
    if (typeof maybeTs.toMillis === 'function') return maybeTs.toMillis();
    if (typeof maybeTs.seconds === 'number') return maybeTs.seconds * 1000;
  }
  if (typeof ts === 'string' || typeof ts === 'number') {
    const ms = new Date(ts).getTime();
    return Number.isNaN(ms) ? 0 : ms;
  }
  return 0;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function ensureUserInitialized(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: clampString(user.email || 'learner@academy.local', 254),
        displayName: clampString(user.displayName || 'AI Student', 120),
        photoURL: clampString(user.photoURL || '', 512),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName: clampString(user.displayName || snap.data()?.displayName || 'AI Student', 120),
        photoURL: clampString(user.photoURL || snap.data()?.photoURL || '', 512),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  const memoryPath = `users/${user.uid}/learnerMemory/profile`;
  const memoryRef = doc(db, 'users', user.uid, 'learnerMemory', 'profile');
  try {
    const memSnap = await getDoc(memoryRef);
    if (!memSnap.exists()) {
      const firstName = (user.displayName || 'Student').split(' ')[0].slice(0, 80) || 'Student';
      await setDoc(memoryRef, {
        userId: user.uid,
        preferredName: firstName,
        learningLevel: 'absolute_beginner',
        explanationStyle: 'simple_analogies',
        currentGoal: 'Master Python, ML, Deep Learning, LLMs, RAG, and Agents to become a production AI Engineer.',
        currentPhaseId: 'phase-1',
        currentLessonId: 'p1-intro-programming',
        dailyStudyTargetMinutes: 45,
        streakDays: 1,
        lastStudyDate: getTodayDateKey(),
        weakTopics: [],
        strongTopics: [],
        codingWeaknesses: [],
        confidenceNotes: [],
        topicAssessments: [],
        recentDoubts: [],
        recentMistakes: [],
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, memoryPath);
  }
}

export function subscribeLearnerMemory(
  userId: string,
  onData: (memory: LearnerMemory | null) => void
): () => void {
  const path = `users/${userId}/learnerMemory/profile`;
  return onSnapshot(
    doc(db, 'users', userId, 'learnerMemory', 'profile'),
    (snap) => {
      onData(snap.exists() ? (snap.data() as LearnerMemory) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function updateLearnerMemory(
  userId: string,
  updates: Partial<Omit<LearnerMemory, 'userId' | 'updatedAt'>>
): Promise<void> {
  const path = `users/${userId}/learnerMemory/profile`;
  const ref = doc(db, 'users', userId, 'learnerMemory', 'profile');
  try {
    const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.preferredName !== undefined) sanitized.preferredName = clampString(updates.preferredName, 80) || 'Student';
    if (updates.learningLevel !== undefined) sanitized.learningLevel = updates.learningLevel;
    if (updates.explanationStyle !== undefined) sanitized.explanationStyle = updates.explanationStyle;
    if (updates.currentGoal !== undefined) sanitized.currentGoal = clampString(updates.currentGoal, 400);
    if (updates.currentPhaseId !== undefined) sanitized.currentPhaseId = clampString(updates.currentPhaseId, 64);
    if (updates.currentLessonId !== undefined) sanitized.currentLessonId = clampString(updates.currentLessonId, 64);
    if (updates.dailyStudyTargetMinutes !== undefined) {
      sanitized.dailyStudyTargetMinutes = Math.min(480, Math.max(5, Math.round(updates.dailyStudyTargetMinutes)));
    }
    if (updates.streakDays !== undefined) sanitized.streakDays = Math.max(0, Math.round(updates.streakDays));
    if (updates.lastStudyDate !== undefined) sanitized.lastStudyDate = clampString(updates.lastStudyDate, 32);
    if (updates.weakTopics !== undefined) sanitized.weakTopics = clampStringList(updates.weakTopics, 40);
    if (updates.strongTopics !== undefined) sanitized.strongTopics = clampStringList(updates.strongTopics, 40);
    if (updates.codingWeaknesses !== undefined) sanitized.codingWeaknesses = clampStringList(updates.codingWeaknesses, 30);
    if (updates.confidenceNotes !== undefined) sanitized.confidenceNotes = clampStringList(updates.confidenceNotes, 30);
    if (updates.topicAssessments !== undefined) sanitized.topicAssessments = clampStringList(updates.topicAssessments, 50);
    if (updates.recentDoubts !== undefined) sanitized.recentDoubts = clampStringList(updates.recentDoubts, 30);
    if (updates.recentMistakes !== undefined) sanitized.recentMistakes = clampStringList(updates.recentMistakes, 30);

    await updateDoc(ref, sanitized);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function subscribeLessonProgress(
  userId: string,
  onData: (progressMap: Record<string, LessonProgressRecord>) => void
): () => void {
  const path = `users/${userId}/lessonProgress`;
  const q = query(collection(db, 'users', userId, 'lessonProgress'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, LessonProgressRecord> = {};
      snap.forEach((d) => {
        map[d.id] = d.data() as LessonProgressRecord;
      });
      onData(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function upsertLessonProgress(
  userId: string,
  lessonId: string,
  phaseId: string,
  updates: {
    completed?: boolean;
    completedExercises?: string[];
    watchedVideos?: string[];
    bestQuizScore?: number;
    lastTab?: string;
    completedAt?: string;
  }
): Promise<void> {
  const path = `users/${userId}/lessonProgress/${lessonId}`;
  const ref = doc(db, 'users', userId, 'lessonProgress', lessonId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId,
        lessonId,
        phaseId,
        completed: Boolean(updates.completed),
        completedExercises: clampStringList(updates.completedExercises, 30),
        watchedVideos: clampStringList(updates.watchedVideos, 20),
        bestQuizScore: updates.bestQuizScore ?? 0,
        lastTab: clampString(updates.lastTab || 'learn', 32),
        completedAt: updates.completed ? updates.completedAt || new Date().toISOString() : '',
        updatedAt: serverTimestamp(),
      });
    } else {
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (updates.completed !== undefined) payload.completed = updates.completed;
      if (updates.completedExercises !== undefined) {
        payload.completedExercises = clampStringList(updates.completedExercises, 30);
      }
      if (updates.watchedVideos !== undefined) {
        payload.watchedVideos = clampStringList(updates.watchedVideos, 20);
      }
      if (updates.bestQuizScore !== undefined) {
        payload.bestQuizScore = Math.max(0, Math.min(100, Math.round(updates.bestQuizScore)));
      }
      if (updates.lastTab !== undefined) payload.lastTab = clampString(updates.lastTab, 32);
      if (updates.completedAt !== undefined) payload.completedAt = clampString(updates.completedAt, 64);
      await updateDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeUserNotes(userId: string, onData: (notes: UserNoteRecord[]) => void): () => void {
  const path = `users/${userId}/notes`;
  const q = query(collection(db, 'users', userId, 'notes'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as Omit<UserNoteRecord, 'id'>), id: d.id }))
        .sort((a, b) => {
          const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
          if (pinDiff !== 0) return pinDiff;
          return toMillis(b.updatedAt) - toMillis(a.updatedAt);
        });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createNote(
  userId: string,
  note: {
    title: string;
    content: string;
    lessonId?: string;
    projectId?: string;
    phaseId?: string;
    moduleId?: string;
    topic?: string;
    materialId?: string;
    sourceType: NoteSourceType;
    tags?: string[];
    timestamps?: string[];
    isBookmarked?: boolean;
    isPinned?: boolean;
    isFavorite?: boolean;
  }
): Promise<string> {
  const noteId = `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${userId}/notes/${noteId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'notes', noteId), {
      userId,
      title: clampString(note.title, 180) || 'Untitled Note',
      content: clampString(note.content, 50000) || '-',
      lessonId: clampString(note.lessonId, 64),
      projectId: clampString(note.projectId, 64),
      phaseId: clampString(note.phaseId, 64),
      moduleId: clampString(note.moduleId, 64),
      topic: clampString(note.topic, 160),
      materialId: clampString(note.materialId, 128),
      sourceType: note.sourceType,
      tags: clampStringList(note.tags, 12),
      timestamps: clampStringList(note.timestamps, 20, 240),
      isBookmarked: Boolean(note.isBookmarked),
      isPinned: Boolean(note.isPinned),
      isFavorite: Boolean(note.isFavorite),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return noteId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateNote(
  userId: string,
  noteId: string,
  updates: Partial<
    Pick<
      UserNoteRecord,
      | 'title'
      | 'content'
      | 'tags'
      | 'timestamps'
      | 'isBookmarked'
      | 'isPinned'
      | 'isFavorite'
      | 'lessonId'
      | 'projectId'
      | 'phaseId'
      | 'moduleId'
      | 'topic'
      | 'materialId'
      | 'sourceType'
    >
  >
): Promise<void> {
  const path = `users/${userId}/notes/${noteId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.title !== undefined) payload.title = clampString(updates.title, 180) || 'Untitled Note';
    if (updates.content !== undefined) payload.content = clampString(updates.content, 50000) || '-';
    if (updates.tags !== undefined) payload.tags = clampStringList(updates.tags, 12);
    if (updates.timestamps !== undefined) payload.timestamps = clampStringList(updates.timestamps, 20, 240);
    if (updates.isBookmarked !== undefined) payload.isBookmarked = updates.isBookmarked;
    if (updates.isPinned !== undefined) payload.isPinned = updates.isPinned;
    if (updates.isFavorite !== undefined) payload.isFavorite = updates.isFavorite;
    if (updates.lessonId !== undefined) payload.lessonId = clampString(updates.lessonId, 64);
    if (updates.projectId !== undefined) payload.projectId = clampString(updates.projectId, 64);
    if (updates.phaseId !== undefined) payload.phaseId = clampString(updates.phaseId, 64);
    if (updates.moduleId !== undefined) payload.moduleId = clampString(updates.moduleId, 64);
    if (updates.topic !== undefined) payload.topic = clampString(updates.topic, 160);
    if (updates.materialId !== undefined) payload.materialId = clampString(updates.materialId, 128);
    if (updates.sourceType !== undefined) payload.sourceType = updates.sourceType;
    await updateDoc(doc(db, 'users', userId, 'notes', noteId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteNote(userId: string, noteId: string): Promise<void> {
  const path = `users/${userId}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'notes', noteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeStudyMaterials(
  userId: string,
  onData: (materials: StudyMaterialRecord[]) => void
): () => void {
  const path = `users/${userId}/studyMaterials`;
  const q = query(collection(db, 'users', userId, 'studyMaterials'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as Omit<StudyMaterialRecord, 'id'>), id: d.id }))
        .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createStudyMaterial(
  userId: string,
  material: Omit<StudyMaterialRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const materialId = `mat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${userId}/studyMaterials/${materialId}`;
  const cleanContent = clampString(material.contentMarkdown, 120000) || '-';
  const cleanOriginal = clampString(material.originalMarkdown || material.contentMarkdown, 120000) || '-';
  try {
    await setDoc(doc(db, 'users', userId, 'studyMaterials', materialId), {
      userId,
      title: clampString(material.title, 200) || 'Generated Study Material',
      subtitle: clampString(material.subtitle, 240),
      scope: material.scope,
      phaseId: clampString(material.phaseId, 64),
      moduleId: clampString(material.moduleId, 64),
      lessonIds: clampStringList(material.lessonIds, 60, 120),
      materialTypes: clampStringList(material.materialTypes, 20, 80),
      difficulty: clampString(material.difficulty, 40),
      depth: material.depth,
      language: clampString(material.language, 40) || 'English',
      outputFormat: clampString(material.outputFormat, 40) || 'Structured Markdown',
      contentMarkdown: cleanContent,
      originalMarkdown: cleanOriginal,
      sourcesUsed: clampStringList(material.sourcesUsed, 50, 200),
      linkedNoteIds: clampStringList(material.linkedNoteIds, 30, 128),
      provider: clampString(material.provider, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return materialId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateStudyMaterial(
  userId: string,
  materialId: string,
  updates: Partial<
    Omit<StudyMaterialRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'originalMarkdown'>
  >
): Promise<void> {
  const path = `users/${userId}/studyMaterials/${materialId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.title !== undefined) payload.title = clampString(updates.title, 200) || 'Study Material';
    if (updates.subtitle !== undefined) payload.subtitle = clampString(updates.subtitle, 240);
    if (updates.scope !== undefined) payload.scope = updates.scope;
    if (updates.phaseId !== undefined) payload.phaseId = clampString(updates.phaseId, 64);
    if (updates.moduleId !== undefined) payload.moduleId = clampString(updates.moduleId, 64);
    if (updates.lessonIds !== undefined) payload.lessonIds = clampStringList(updates.lessonIds, 60, 120);
    if (updates.materialTypes !== undefined) {
      payload.materialTypes = clampStringList(updates.materialTypes, 20, 80);
    }
    if (updates.difficulty !== undefined) payload.difficulty = clampString(updates.difficulty, 40);
    if (updates.depth !== undefined) payload.depth = updates.depth;
    if (updates.language !== undefined) payload.language = clampString(updates.language, 40);
    if (updates.outputFormat !== undefined) payload.outputFormat = clampString(updates.outputFormat, 40);
    if (updates.contentMarkdown !== undefined) {
      payload.contentMarkdown = clampString(updates.contentMarkdown, 120000) || '-';
    }
    if (updates.sourcesUsed !== undefined) payload.sourcesUsed = clampStringList(updates.sourcesUsed, 50, 200);
    if (updates.linkedNoteIds !== undefined) {
      payload.linkedNoteIds = clampStringList(updates.linkedNoteIds, 30, 128);
    }
    if (updates.provider !== undefined) payload.provider = clampString(updates.provider, 32);
    await updateDoc(doc(db, 'users', userId, 'studyMaterials', materialId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteStudyMaterial(userId: string, materialId: string): Promise<void> {
  const path = `users/${userId}/studyMaterials/${materialId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'studyMaterials', materialId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeBookmarks(userId: string, onData: (items: BookmarkRecord[]) => void): () => void {
  const path = `users/${userId}/bookmarks`;
  const q = query(collection(db, 'users', userId, 'bookmarks'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as Omit<BookmarkRecord, 'id'>), id: d.id })));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function toggleBookmark(
  userId: string,
  item: {
    targetType: BookmarkTargetType;
    targetId: string;
    title: string;
    phaseId?: string;
  },
  currentlyBookmarked: boolean
): Promise<void> {
  const bookmarkId = `${item.targetType}_${item.targetId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/bookmarks/${bookmarkId}`;
  const ref = doc(db, 'users', userId, 'bookmarks', bookmarkId);
  try {
    if (currentlyBookmarked) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        userId,
        targetType: item.targetType,
        targetId: clampString(item.targetId, 128),
        title: clampString(item.title, 200),
        phaseId: clampString(item.phaseId, 64),
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeQuizAttempts(userId: string, onData: (attempts: QuizAttemptRecord[]) => void): () => void {
  const path = `users/${userId}/quizAttempts`;
  const q = query(collection(db, 'users', userId, 'quizAttempts'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as Omit<QuizAttemptRecord, 'id'>), id: d.id }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function recordQuizAttempt(
  userId: string,
  attempt: Omit<QuizAttemptRecord, 'id' | 'userId' | 'createdAt'>
): Promise<void> {
  const attemptId = `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${userId}/quizAttempts/${attemptId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'quizAttempts', attemptId), {
      userId,
      quizMode: clampString(attempt.quizMode, 64),
      phaseId: clampString(attempt.phaseId, 64),
      lessonId: clampString(attempt.lessonId, 64),
      difficultyLevel: Math.min(5, Math.max(1, Math.round(attempt.difficultyLevel))),
      score: Math.min(100, Math.max(0, Math.round(attempt.score))),
      totalQuestions: Math.min(100, Math.max(1, Math.round(attempt.totalQuestions))),
      correctCount: Math.min(100, Math.max(0, Math.round(attempt.correctCount))),
      incorrectTopics: clampStringList(attempt.incorrectTopics, 30),
      durationSeconds: Math.max(0, Math.round(attempt.durationSeconds || 0)),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribePracticeAttempts(
  userId: string,
  onData: (map: Record<string, PracticeAttemptRecord>) => void
): () => void {
  const path = `users/${userId}/practiceAttempts`;
  const q = query(collection(db, 'users', userId, 'practiceAttempts'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, PracticeAttemptRecord> = {};
      snap.forEach((d) => {
        map[d.id] = { ...(d.data() as Omit<PracticeAttemptRecord, 'id'>), id: d.id };
      });
      onData(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function savePracticeAttempt(
  userId: string,
  attempt: {
    challengeId: string;
    lessonId?: string;
    code: string;
    status: 'draft' | 'reviewed' | 'solved';
    aiFeedback?: string;
  }
): Promise<void> {
  const docId = attempt.challengeId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  const path = `users/${userId}/practiceAttempts/${docId}`;
  const ref = doc(db, 'users', userId, 'practiceAttempts', docId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId,
        challengeId: docId,
        lessonId: clampString(attempt.lessonId, 64),
        code: clampString(attempt.code, 20000),
        status: attempt.status,
        aiFeedback: clampString(attempt.aiFeedback, 8000),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        lessonId: clampString(attempt.lessonId, 64),
        code: clampString(attempt.code, 20000),
        status: attempt.status,
        aiFeedback: clampString(attempt.aiFeedback, 8000),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeUserProjects(
  userId: string,
  onData: (map: Record<string, UserProjectRecord>) => void
): () => void {
  const path = `users/${userId}/projects`;
  const q = query(collection(db, 'users', userId, 'projects'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, UserProjectRecord> = {};
      snap.forEach((d) => {
        map[d.id] = d.data() as UserProjectRecord;
      });
      onData(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function upsertUserProject(
  userId: string,
  projectId: string,
  updates: {
    status: 'not_started' | 'in_progress' | 'completed';
    completedSteps?: string[];
    notes?: string;
  }
): Promise<void> {
  const path = `users/${userId}/projects/${projectId}`;
  const ref = doc(db, 'users', userId, 'projects', projectId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId,
        projectId,
        status: updates.status,
        completedSteps: clampStringList(updates.completedSteps, 30),
        notes: clampString(updates.notes, 10000),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        status: updates.status,
        completedSteps: clampStringList(updates.completedSteps, 30),
        notes: clampString(updates.notes, 10000),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeAIConversations(
  userId: string,
  onData: (convos: AIConversationRecord[]) => void
): () => void {
  const path = `users/${userId}/aiConversations`;
  const q = query(collection(db, 'users', userId, 'aiConversations'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as Omit<AIConversationRecord, 'id'>), id: d.id }))
        .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAIMessages(
  userId: string,
  conversationId: string,
  onData: (messages: AIMessageRecord[]) => void
): () => void {
  const path = `users/${userId}/aiConversations/${conversationId}/messages`;
  const q = query(
    collection(db, 'users', userId, 'aiConversations', conversationId, 'messages'),
    where('userId', '==', userId)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as Omit<AIMessageRecord, 'id'>), id: d.id }))
        .sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createAIConversation(
  userId: string,
  data: { title: string; mode: TutorModeId; lessonId?: string; phaseId?: string; languageCode?: string; learningLanguageMode?: string }
): Promise<string> {
  const convId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${userId}/aiConversations/${convId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'aiConversations', convId), {
      userId,
      title: clampString(data.title, 160) || 'Tutor Session',
      mode: clampString(data.mode, 48),
      lessonId: clampString(data.lessonId, 64),
      phaseId: clampString(data.phaseId, 64),
      languageCode: clampString(data.languageCode, 32),
      learningLanguageMode: clampString(data.learningLanguageMode, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return convId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateAIConversationLanguage(
  userId: string,
  conversationId: string,
  languageCode: string,
  learningLanguageMode?: string
): Promise<void> {
  const path = `users/${userId}/aiConversations/${conversationId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'aiConversations', conversationId), {
      languageCode,
      learningLanguageMode,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function addAIMessage(
  userId: string,
  conversationId: string,
  message: { role: 'user' | 'assistant'; content: string; mode?: TutorModeId; lessonId?: string }
): Promise<string> {
  const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${userId}/aiConversations/${conversationId}/messages/${msgId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'aiConversations', conversationId, 'messages', msgId), {
      userId,
      role: message.role,
      content: clampString(message.content, 24000) || '-',
      mode: clampString(message.mode, 48),
      lessonId: clampString(message.lessonId, 64),
      savedToNotes: false,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', userId, 'aiConversations', conversationId), {
      updatedAt: serverTimestamp(),
      mode: clampString(message.mode || 'teach_me', 48),
      lessonId: clampString(message.lessonId, 64),
    });
    return msgId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function markMessageSavedToNotes(
  userId: string,
  conversationId: string,
  messageId: string
): Promise<void> {
  const path = `users/${userId}/aiConversations/${conversationId}/messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'aiConversations', conversationId, 'messages', messageId), {
      savedToNotes: true,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function subscribeRevisionQueue(
  userId: string,
  onData: (items: RevisionItemRecord[]) => void
): () => void {
  const path = `users/${userId}/revisionQueue`;
  const q = query(collection(db, 'users', userId, 'revisionQueue'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as Omit<RevisionItemRecord, 'id'>), id: d.id })));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function upsertRevisionItem(
  userId: string,
  item: {
    lessonId: string;
    phaseId?: string;
    title: string;
    masteryScore: number;
    intervalDays: number;
    repetitions: number;
    nextReviewAt: string;
    lastReviewedAt?: string;
    sourceReason?: string;
  }
): Promise<void> {
  const itemId = `rev_${item.lessonId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/revisionQueue/${itemId}`;
  const ref = doc(db, 'users', userId, 'revisionQueue', itemId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId,
        lessonId: clampString(item.lessonId, 64),
        phaseId: clampString(item.phaseId, 64),
        title: clampString(item.title, 160),
        masteryScore: Math.min(100, Math.max(0, Math.round(item.masteryScore))),
        intervalDays: Math.min(365, Math.max(0, Math.round(item.intervalDays))),
        repetitions: Math.min(1000, Math.max(0, Math.round(item.repetitions))),
        nextReviewAt: clampString(item.nextReviewAt, 64),
        lastReviewedAt: clampString(item.lastReviewedAt || new Date().toISOString(), 64),
        sourceReason: clampString(item.sourceReason || 'Scheduled revision', 120),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        phaseId: clampString(item.phaseId, 64),
        title: clampString(item.title, 160),
        masteryScore: Math.min(100, Math.max(0, Math.round(item.masteryScore))),
        intervalDays: Math.min(365, Math.max(0, Math.round(item.intervalDays))),
        repetitions: Math.min(1000, Math.max(0, Math.round(item.repetitions))),
        nextReviewAt: clampString(item.nextReviewAt, 64),
        lastReviewedAt: clampString(item.lastReviewedAt || new Date().toISOString(), 64),
        sourceReason: clampString(item.sourceReason || 'Scheduled revision', 120),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeStudySessions(
  userId: string,
  onData: (sessions: StudySessionRecord[]) => void
): () => void {
  const path = `users/${userId}/studySessions`;
  const q = query(collection(db, 'users', userId, 'studySessions'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as Omit<StudySessionRecord, 'id'>), id: d.id })));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function logStudyActivity(
  userId: string,
  delta: { minutes?: number; lessonsCompleted?: number; questionsAnswered?: number }
): Promise<void> {
  const dateKey = getTodayDateKey();
  const path = `users/${userId}/studySessions/${dateKey}`;
  const ref = doc(db, 'users', userId, 'studySessions', dateKey);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId,
        dateKey,
        minutesStudied: Math.max(0, Math.min(1440, Math.round(delta.minutes || 0))),
        lessonsCompletedCount: Math.max(0, Math.min(200, Math.round(delta.lessonsCompleted || 0))),
        questionsAnsweredCount: Math.max(0, Math.min(2000, Math.round(delta.questionsAnswered || 0))),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data() as StudySessionRecord;
      await updateDoc(ref, {
        minutesStudied: Math.min(1440, (existing.minutesStudied || 0) + (delta.minutes || 0)),
        lessonsCompletedCount: Math.min(200, (existing.lessonsCompletedCount || 0) + (delta.lessonsCompleted || 0)),
        questionsAnsweredCount: Math.min(2000, (existing.questionsAnsweredCount || 0) + (delta.questionsAnswered || 0)),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeResourceStatus(
  userId: string,
  onData: (map: Record<string, ResourceStatusRecord>) => void
): () => void {
  const path = `users/${userId}/resourceStatus`;
  const q = query(collection(db, 'users', userId, 'resourceStatus'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, ResourceStatusRecord> = {};
      snap.forEach((d) => {
        map[d.id] = d.data() as ResourceStatusRecord;
      });
      onData(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function setResourceViewed(userId: string, resourceId: string, viewed: boolean): Promise<void> {
  const safeId = resourceId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/resourceStatus/${safeId}`;
  const ref = doc(db, 'users', userId, 'resourceStatus', safeId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId,
        resourceId: safeId,
        viewed,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, { viewed, updatedAt: serverTimestamp() });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribePaperAnalyses(
  userId: string,
  onData: (papers: PaperAnalysisRecord[]) => void
): () => void {
  const path = `users/${userId}/paperAnalyses`;
  const q = query(collection(db, 'users', userId, 'paperAnalyses'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const parsed = snap.docs
        .map((d) => {
          const raw = d.data() as Record<string, unknown>;
          const rawSteps = Array.isArray(raw.visualDiagramSteps) ? raw.visualDiagramSteps : [];
          const visualDiagramSteps = rawSteps.map((s) => {
            if (typeof s === 'string') {
              const [label, ...rest] = s.split('::');
              return { label: (label || 'Step').trim(), detail: rest.join('::').trim() };
            }
            if (s && typeof s === 'object') {
              const obj = s as { label?: string; detail?: string };
              return { label: String(obj.label || 'Step'), detail: String(obj.detail || '') };
            }
            return { label: 'Step', detail: '' };
          });
          return {
            ...(raw as Omit<PaperAnalysisRecord, 'id' | 'visualDiagramSteps'>),
            id: d.id,
            visualDiagramSteps,
          } as PaperAnalysisRecord;
        })
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onData(parsed);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function savePaperAnalysis(
  userId: string,
  paper: Omit<PaperAnalysisRecord, 'id' | 'userId' | 'createdAt'>
): Promise<string> {
  const paperId = `paper_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${userId}/paperAnalyses/${paperId}`;
  const serializedSteps = (paper.visualDiagramSteps || [])
    .slice(0, 12)
    .map((s) => `${clampString(s.label, 80)} :: ${clampString(s.detail, 220)}`.slice(0, 320));

  try {
    await setDoc(doc(db, 'users', userId, 'paperAnalyses', paperId), {
      userId,
      title: clampString(paper.title, 240) || 'Untitled Research Paper',
      sourceLabel: clampString(paper.sourceLabel, 180) || 'Uploaded Paper',
      simpleOverview: clampString(paper.simpleOverview, 4000) || '-',
      problemSolved: clampString(paper.problemSolved, 3000),
      coreIdea: clampString(paper.coreIdea, 3000) || '-',
      architectureExplanation: clampString(paper.architectureExplanation, 6000),
      methodology: clampString(paper.methodology, 5000),
      mathExplanation: clampString(paper.mathExplanation, 5000),
      experiments: clampString(paper.experiments, 4000),
      results: clampString(paper.results, 4000),
      limitations: clampString(paper.limitations, 3000),
      realWorldApplications: clampString(paper.realWorldApplications, 3000),
      keyTakeaways: clampStringList(paper.keyTakeaways, 15, 320),
      prerequisites: clampStringList(paper.prerequisites, 12, 240),
      explicitPaperFacts: clampStringList(paper.explicitPaperFacts, 20, 340),
      aiInterpretation: clampStringList(paper.aiInterpretation, 20, 340),
      visualDiagramSteps: serializedSteps,
      createdAt: serverTimestamp(),
    });
    return paperId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deletePaperAnalysis(userId: string, paperId: string): Promise<void> {
  const path = `users/${userId}/paperAnalyses/${paperId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'paperAnalyses', paperId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeDebugSessions(
  userId: string,
  onData: (sessions: DebugSessionRecord[]) => void
): () => void {
  const path = `users/${userId}/debugSessions`;
  const q = query(collection(db, 'users', userId, 'debugSessions'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as Omit<DebugSessionRecord, 'id'>), id: d.id }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveDebugSession(
  userId: string,
  session: Omit<DebugSessionRecord, 'id' | 'userId' | 'createdAt'>
): Promise<string> {
  const sessionId = `dbg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${userId}/debugSessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'debugSessions', sessionId), {
      userId,
      mode: session.mode,
      language: clampString(session.language || 'python', 32),
      originalCode: clampString(session.originalCode, 20000),
      errorMessage: clampString(session.errorMessage, 4000),
      rootCause: clampString(session.rootCause, 3000) || 'Analyzed code',
      hint: clampString(session.hint, 2000),
      correctedCode: clampString(session.correctedCode, 20000),
      explanationOfChanges: clampString(session.explanationOfChanges, 6000),
      preventionTips: clampStringList(session.preventionTips, 10, 320),
      relatedLessonId: clampString(session.relatedLessonId, 64),
      createdAt: serverTimestamp(),
    });
    return sessionId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeInterviewSessions(
  userId: string,
  onData: (sessions: InterviewSessionRecord[]) => void
): () => void {
  const path = `users/${userId}/interviewSessions`;
  const q = query(collection(db, 'users', userId, 'interviewSessions'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as Omit<InterviewSessionRecord, 'id'>), id: d.id }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveInterviewSession(
  userId: string,
  session: Omit<InterviewSessionRecord, 'id' | 'userId' | 'createdAt'>
): Promise<string> {
  const sessionId = `int_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${userId}/interviewSessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'interviewSessions', sessionId), {
      userId,
      track: clampString(session.track, 80) || 'Machine Learning',
      difficulty: clampString(session.difficulty, 40) || 'Junior',
      questionsCount: Math.max(1, Math.min(50, Math.round(session.questionsCount))),
      technicalAccuracyScore: Math.max(0, Math.min(100, Math.round(session.technicalAccuracyScore))),
      reasoningScore: Math.max(0, Math.min(100, Math.round(session.reasoningScore))),
      overallScore: Math.max(0, Math.min(100, Math.round(session.overallScore))),
      missingKnowledge: clampStringList(session.missingKnowledge, 15, 240),
      summaryFeedback: clampString(session.summaryFeedback, 6000),
      createdAt: serverTimestamp(),
    });
    return sessionId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function clearUserSubcollection(userId: string, subcollectionName: string): Promise<void> {
  const path = `users/${userId}/${subcollectionName}`;
  try {
    const q = query(collection(db, 'users', userId, subcollectionName), where('userId', '==', userId));
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeFutureTechProgress(
  userId: string,
  onData: (map: Record<string, FutureTechProgressRecord>) => void
): () => void {
  const path = `users/${userId}/futureTechProgress`;
  const q = query(collection(db, 'users', userId, 'futureTechProgress'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, FutureTechProgressRecord> = {};
      snap.forEach((d) => {
        map[d.id] = d.data() as FutureTechProgressRecord;
      });
      onData(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function upsertFutureTechProgress(
  userId: string,
  techId: string,
  updates: Partial<
    Pick<
      FutureTechProgressRecord,
      | 'explored'
      | 'completedLessonIds'
      | 'completedProjectIds'
      | 'completedProjectSteps'
      | 'bestAssessmentScore'
      | 'assessmentAttempts'
      | 'notes'
    >
  >
): Promise<void> {
  const safeTechId = techId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  const path = `users/${userId}/futureTechProgress/${safeTechId}`;
  const ref = doc(db, 'users', userId, 'futureTechProgress', safeTechId);
  try {
    const snap = await getDoc(ref);
      if (!snap.exists()) {
      await setDoc(ref, {
        userId,
        techId: safeTechId,
        explored: updates.explored ?? true,
        completedLessonIds: clampStringList(updates.completedLessonIds, 20, 80),
        completedProjectIds: clampStringList(updates.completedProjectIds, 15, 80),
        completedProjectSteps: clampStringList(updates.completedProjectSteps, 60, 100),
        bestAssessmentScore: Math.max(0, Math.min(100, Math.round(updates.bestAssessmentScore ?? 0))),
        assessmentAttempts: Math.max(0, Math.min(500, Math.round(updates.assessmentAttempts ?? 0))),
        notes: clampString(updates.notes, 4000),
        updatedAt: serverTimestamp(),
      });
    } else {
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (updates.explored !== undefined) payload.explored = Boolean(updates.explored);
      if (updates.completedLessonIds !== undefined) {
        payload.completedLessonIds = clampStringList(updates.completedLessonIds, 20, 80);
      }
      if (updates.completedProjectIds !== undefined) {
        payload.completedProjectIds = clampStringList(updates.completedProjectIds, 15, 80);
      }
      if (updates.completedProjectSteps !== undefined) {
        payload.completedProjectSteps = clampStringList(updates.completedProjectSteps, 60, 100);
      }
      if (updates.bestAssessmentScore !== undefined) {
        payload.bestAssessmentScore = Math.max(0, Math.min(100, Math.round(updates.bestAssessmentScore)));
      }
      if (updates.assessmentAttempts !== undefined) {
        payload.assessmentAttempts = Math.max(0, Math.min(500, Math.round(updates.assessmentAttempts)));
      }
      if (updates.notes !== undefined) payload.notes = clampString(updates.notes, 4000);
      await updateDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeCustomLearningPaths(
  userId: string,
  onData: (paths: CustomLearningPathRecord[]) => void
): () => void {
  const path = `users/${userId}/customLearningPaths`;
  const q = query(collection(db, 'users', userId, 'customLearningPaths'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as Omit<CustomLearningPathRecord, 'id'>), id: d.id }))
        .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createCustomLearningPath(
  userId: string,
  data: {
    title: string;
    goal: string;
    targetLevel: TechKnowledgeLevel;
    techIds: string[];
    notes?: string;
  }
): Promise<string> {
  const pathId = `path_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${userId}/customLearningPaths/${pathId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'customLearningPaths', pathId), {
      userId,
      title: clampString(data.title, 180) || 'Custom Learning Path',
      goal: clampString(data.goal, 500),
      targetLevel: data.targetLevel,
      techIds: clampStringList(data.techIds, 40, 100),
      completedTechIds: [],
      notes: clampString(data.notes, 4000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return pathId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateCustomLearningPath(
  userId: string,
  pathId: string,
  updates: Partial<Pick<CustomLearningPathRecord, 'title' | 'goal' | 'targetLevel' | 'techIds' | 'completedTechIds' | 'notes'>>
): Promise<void> {
  const path = `users/${userId}/customLearningPaths/${pathId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.title !== undefined) payload.title = clampString(updates.title, 180) || 'Custom Learning Path';
    if (updates.goal !== undefined) payload.goal = clampString(updates.goal, 500);
    if (updates.targetLevel !== undefined) payload.targetLevel = updates.targetLevel;
    if (updates.techIds !== undefined) payload.techIds = clampStringList(updates.techIds, 40, 100);
    if (updates.completedTechIds !== undefined) payload.completedTechIds = clampStringList(updates.completedTechIds, 40, 100);
    if (updates.notes !== undefined) payload.notes = clampString(updates.notes, 4000);
    await updateDoc(doc(db, 'users', userId, 'customLearningPaths', pathId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCustomLearningPath(userId: string, pathId: string): Promise<void> {
  const path = `users/${userId}/customLearningPaths/${pathId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'customLearningPaths', pathId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function resetAllLearningProgress(userId: string): Promise<void> {
  const subcollections = [
    'lessonProgress',
    'quizAttempts',
    'practiceAttempts',
    'projects',
    'revisionQueue',
    'studySessions',
    'resourceStatus',
    'debugSessions',
    'interviewSessions',
    'futureTechProgress',
  ];
  for (const col of subcollections) {
    await clearUserSubcollection(userId, col);
  }
  await updateLearnerMemory(userId, {
    currentPhaseId: 'phase-1',
    currentLessonId: 'p1-intro-programming',
    streakDays: 0,
    weakTopics: [],
    strongTopics: [],
    codingWeaknesses: [],
    confidenceNotes: [],
    topicAssessments: [],
    recentDoubts: [],
    recentMistakes: [],
  });
}

export async function deleteLearningHistory(userId: string): Promise<void> {
  const convQuery = query(collection(db, 'users', userId, 'aiConversations'), where('userId', '==', userId));
  const convSnap = await getDocs(convQuery);
  for (const convDoc of convSnap.docs) {
    const msgQuery = query(
      collection(db, 'users', userId, 'aiConversations', convDoc.id, 'messages'),
      where('userId', '==', userId)
    );
    const msgSnap = await getDocs(msgQuery);
    const batch = writeBatch(db);
    msgSnap.docs.forEach((m) => batch.delete(m.ref));
    batch.delete(convDoc.ref);
    await batch.commit();
  }
  await updateLearnerMemory(userId, {
    recentDoubts: [],
    recentMistakes: [],
    codingWeaknesses: [],
  });
}
