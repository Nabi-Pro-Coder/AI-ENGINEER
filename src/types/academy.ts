export type NavSectionId =
  | 'dashboard'
  | 'tutor'
  | 'roadmap'
  | 'courses'
  | 'training'
  | 'coding-lab'
  | 'projects'
  | 'revision'
  | 'notes'
  | 'resources'
  | 'skill-map'
  | 'research'
  | 'career'
  | 'settings';

export type SkillId =
  | 'python'
  | 'programming_logic'
  | 'mathematics'
  | 'statistics'
  | 'data_structures'
  | 'algorithms'
  | 'sql'
  | 'data_analysis'
  | 'machine_learning'
  | 'deep_learning'
  | 'neural_networks'
  | 'nlp'
  | 'computer_vision'
  | 'transformers'
  | 'llms'
  | 'prompt_engineering'
  | 'embeddings'
  | 'vector_databases'
  | 'rag'
  | 'fine_tuning'
  | 'lora'
  | 'agents'
  | 'agent_tools'
  | 'backend'
  | 'apis'
  | 'ai_evaluation'
  | 'deployment'
  | 'mlops';

export type SkillLevel =
  | 'Locked'
  | 'Not Started'
  | 'Learning'
  | 'Practicing'
  | 'Weak'
  | 'Completed'
  | 'Mastered';

export type LearningLevel = 'absolute_beginner' | 'beginner' | 'intermediate' | 'advanced';
export type ExplanationStyle = 'simple_analogies' | 'balanced' | 'technical_first' | 'code_heavy';

export type TutorModeId =
  | 'teach_me'
  | 'one_by_one'
  | 'socratic'
  | 'explain_simply'
  | 'deep_dive'
  | 'analogy'
  | 'with_code'
  | 'debug_code'
  | 'give_hints'
  | 'test_me'
  | 'revise'
  | 'interview_me'
  | 'build_project'
  | 'compare';

export interface VocabularyItem {
  term: string;
  definition: string;
}

export interface LessonExample {
  title: string;
  explanation: string;
  code?: string;
}

export interface CodeLineExplanation {
  lines: string;
  explanation: string;
}

export interface LessonCodeBlock {
  language: string;
  code: string;
  lineByLine: CodeLineExplanation[];
}

export interface CommonMistake {
  mistake: string;
  why: string;
  fix: string;
}

export interface PracticeExercise {
  id: string;
  prompt: string;
  hint: string;
  solution: string;
}

export interface CodingChallenge {
  id: string;
  title: string;
  prompt: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  starterCode: string;
  expectedBehavior: string;
  testCases: { input: string; expected: string }[];
  hints: string[];
  lessonId: string;
  phaseId: string;
}

export interface QuizQuestion {
  id: string;
  lessonId: string;
  phaseId: string;
  topic: string;
  type: 'mcq' | 'true_false' | 'fill_blank' | 'short_answer' | 'code_completion' | 'debugging' | 'conceptual' | 'scenario';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  wrongOptionExplanations: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export interface YouTubeResource {
  id: string;
  title: string;
  channel: string;
  url: string;
  embedId?: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  topicRelevance: string;
}

export interface DocResource {
  id: string;
  title: string;
  source: string;
  url: string;
  type: 'documentation' | 'course' | 'pdf' | 'paper' | 'repo' | 'tool' | 'playlist' | 'diagram';
  description: string;
}

export interface LessonDiagram {
  type: 'image' | 'flow';
  src?: string;
  caption: string;
  steps?: { label: string; detail: string }[];
}

export interface Lesson {
  id: string;
  phaseId: string;
  moduleId: string;
  order: number;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
  contentStatus: 'complete' | 'needs_content';
  subtopics: string[];
  objectives: string[];
  prerequisites: string[];
  simpleExplanation: string;
  realLifeAnalogy: string;
  technicalExplanation: string;
  vocabulary: VocabularyItem[];
  examples: LessonExample[];
  codeExample?: LessonCodeBlock;
  diagram?: LessonDiagram;
  commonMistakes: CommonMistake[];
  whyItMattersInAI: string;
  summary: string;
  importantPoints: string[];
  practiceExercises: PracticeExercise[];
  challenge: CodingChallenge;
  quiz: QuizQuestion[];
  projectApplication: string;
  youtubeResources: YouTubeResource[];
  documentationResources: DocResource[];
  relatedLessonIds: string[];
  skillTags: SkillId[];
}

export interface CurriculumModule {
  id: string;
  phaseId: string;
  order: number;
  title: string;
  description: string;
  lessonIds: string[];
}

export interface CurriculumPhase {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  estimatedHours: number;
  accentColor: string;
  modules: CurriculumModule[];
}

export interface AcademyProject {
  id: string;
  phaseId: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  goal: string;
  requirements: string[];
  skillsRequired: SkillId[];
  steps: { id: string; title: string; detail: string }[];
  architecture: string;
  tools: string[];
  starterCode: string;
  completionCriteria: string[];
  testingGuide: string;
  optionalExtensions: string[];
}

export interface LibraryResourceItem {
  id: string;
  title: string;
  type: 'youtube' | 'playlist' | 'course' | 'documentation' | 'github' | 'pdf' | 'paper' | 'tool' | 'diagram';
  url: string;
  source: string;
  description: string;
  phaseId: string;
  lessonId?: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration?: string;
}

// Persistent User Records (Firestore)
export interface LearnerMemory {
  userId: string;
  preferredName: string;
  learningLevel: LearningLevel;
  explanationStyle: ExplanationStyle;
  currentGoal?: string;
  currentPhaseId: string;
  currentLessonId: string;
  dailyStudyTargetMinutes: number;
  streakDays: number;
  lastStudyDate?: string;
  weakTopics?: string[];
  strongTopics?: string[];
  codingWeaknesses?: string[];
  confidenceNotes?: string[];
  topicAssessments?: string[];
  recentDoubts?: string[];
  recentMistakes?: string[];
  updatedAt?: unknown;
}

export interface LessonProgressRecord {
  userId: string;
  lessonId: string;
  phaseId: string;
  completed: boolean;
  completedExercises?: string[];
  watchedVideos?: string[];
  bestQuizScore?: number;
  lastTab?: string;
  completedAt?: string;
  updatedAt?: unknown;
}

export type NoteSourceType =
  | 'manual'
  | 'ai_explanation'
  | 'code_snippet'
  | 'revision'
  | 'generated_material'
  | 'quiz_question';

export interface UserNoteRecord {
  id: string;
  userId: string;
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
  isBookmarked: boolean;
  isPinned?: boolean;
  isFavorite?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MaterialScope =
  | 'lesson'
  | 'topics'
  | 'module'
  | 'phase'
  | 'roadmap'
  | 'all_content';

export type MaterialDepth = 'quick' | 'standard' | 'detailed' | 'masterclass';

export type MaterialTypeId =
  | 'complete_study_notes'
  | 'topic_summary'
  | 'detailed_learning_guide'
  | 'exam_prep_notes'
  | 'quick_revision_sheet'
  | 'beginner_friendly'
  | 'important_definitions'
  | 'formula_sheet'
  | 'programming_notes'
  | 'code_examples_collection'
  | 'practice_questions'
  | 'mcq_question_bank'
  | 'quiz_with_answers'
  | 'flashcards'
  | 'interview_prep'
  | 'cheat_sheet'
  | 'chapter_wise_notes'
  | 'complete_module_material';

export type NoteAiActionId =
  | 'improve'
  | 'simplify'
  | 'expand'
  | 'summarize'
  | 'beginner'
  | 'add_examples'
  | 'add_code'
  | 'practice_questions'
  | 'mcqs'
  | 'flashcards'
  | 'fix_errors'
  | 'organize_headings'
  | 'revision_notes'
  | 'exam_answers';

export type PdfStyleId =
  | 'minimal_academic'
  | 'luxury_dark'
  | 'crimson_noir'
  | 'clean_light'
  | 'technical_docs';

export interface PdfExportOptions {
  title: string;
  subtitle?: string;
  author?: string;
  dateLabel?: string;
  style: PdfStyleId;
  includeCoverPage: boolean;
  includeToc: boolean;
  includePageNumbers: boolean;
  includeHeaderFooter: boolean;
  pageBreakOnChapter: boolean;
}

export interface StudyMaterialRecord {
  id: string;
  userId: string;
  title: string;
  subtitle?: string;
  scope: MaterialScope;
  phaseId?: string;
  moduleId?: string;
  lessonIds?: string[];
  materialTypes?: string[];
  difficulty?: string;
  depth: MaterialDepth;
  language?: string;
  outputFormat?: string;
  contentMarkdown: string;
  originalMarkdown: string;
  sourcesUsed?: string[];
  linkedNoteIds?: string[];
  provider?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  targetType: 'lesson' | 'resource' | 'project' | 'note';
  targetId: string;
  title: string;
  phaseId?: string;
  createdAt?: unknown;
}

export interface QuizAttemptRecord {
  id: string;
  userId: string;
  quizMode: string;
  phaseId?: string;
  lessonId?: string;
  difficultyLevel: number;
  score: number;
  totalQuestions: number;
  correctCount: number;
  incorrectTopics?: string[];
  durationSeconds?: number;
  createdAt?: unknown;
}

export interface PracticeAttemptRecord {
  id: string;
  userId: string;
  challengeId: string;
  lessonId?: string;
  code: string;
  status: 'draft' | 'reviewed' | 'solved';
  aiFeedback?: string;
  updatedAt?: unknown;
}

export interface UserProjectRecord {
  userId: string;
  projectId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completedSteps?: string[];
  notes?: string;
  updatedAt?: unknown;
}

export interface AIConversationRecord {
  id: string;
  userId: string;
  title: string;
  mode: TutorModeId;
  lessonId?: string;
  phaseId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AIMessageRecord {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: TutorModeId;
  lessonId?: string;
  savedToNotes?: boolean;
  createdAt?: unknown;
}

export interface RevisionItemRecord {
  id: string;
  userId: string;
  lessonId: string;
  phaseId?: string;
  title: string;
  masteryScore: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt?: string;
  sourceReason?: string;
  updatedAt?: unknown;
}

export interface StudySessionRecord {
  id: string;
  userId: string;
  dateKey: string;
  minutesStudied: number;
  lessonsCompletedCount: number;
  questionsAnsweredCount: number;
  updatedAt?: unknown;
}

export interface ResourceStatusRecord {
  userId: string;
  resourceId: string;
  viewed: boolean;
  updatedAt?: unknown;
}

export interface PaperAnalysisRecord {
  id: string;
  userId: string;
  title: string;
  sourceLabel: string;
  simpleOverview: string;
  problemSolved: string;
  coreIdea: string;
  architectureExplanation: string;
  methodology: string;
  mathExplanation: string;
  experiments: string;
  results: string;
  limitations: string;
  realWorldApplications: string;
  keyTakeaways: string[];
  prerequisites: string[];
  explicitPaperFacts: string[];
  aiInterpretation: string[];
  visualDiagramSteps: { label: string; detail: string }[];
  createdAt?: unknown;
}

export interface DebugSessionRecord {
  id: string;
  userId: string;
  mode: 'beginner' | 'engineer' | 'hint';
  language: string;
  originalCode: string;
  errorMessage: string;
  rootCause: string;
  hint: string;
  correctedCode: string;
  explanationOfChanges: string;
  preventionTips: string[];
  relatedLessonId?: string;
  createdAt?: unknown;
}

export interface InterviewSessionRecord {
  id: string;
  userId: string;
  track: string;
  difficulty: string;
  questionsCount: number;
  technicalAccuracyScore: number;
  reasoningScore: number;
  overallScore: number;
  missingKnowledge: string[];
  summaryFeedback: string;
  createdAt?: unknown;
}
