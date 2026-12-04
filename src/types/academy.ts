export type NavSectionId =
  | 'dashboard'
  | 'tutor'
  | 'roadmap'
  | 'courses'
  | 'training'
  | 'coding-lab'
  | 'projects'
  | 'future-tech'
  | 'tech-universe'
  | 'research'
  | 'career'
  | 'revision'
  | 'notes'
  | 'resources'
  | 'skill-map'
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
  preferredLanguage?: string;
  learningLanguageMode?: 'translate' | 'bilingual';
  autoDetectLanguage?: boolean;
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
  languageCode?: string;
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
  | 'exam_answers'
  | 'translate_ta'
  | 'translate_en'
  | 'convert_bilingual'
  | 'translate_target';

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

export type BookmarkTargetType =
  | 'lesson'
  | 'resource'
  | 'project'
  | 'note'
  | 'technology'
  | 'discovery'
  | 'paper';

export interface BookmarkRecord {
  id: string;
  userId: string;
  targetType: BookmarkTargetType;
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
  languageCode?: string;
  learningLanguageMode?: 'translate' | 'bilingual';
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

// ==========================================
// FUTURE TECHNOLOGIES HUB TYPES
// ==========================================

export type FutureTechCategoryId =
  | 'agentic-ai'
  | 'llm-engineering'
  | 'rag-vector-db'
  | 'multimodal-ai'
  | 'mcp-a2a-protocols'
  | 'slm-edge-ai'
  | 'ai-infra-inference'
  | 'llmops-observability'
  | 'cv-physical-ai'
  | 'ai-security-governance'
  | 'finetuning-synthetic-data'
  | 'emerging-research';

export type RadarClassification =
  | 'available_practical'
  | 'growing_adoption'
  | 'emerging'
  | 'experimental_research';

export type PlaygroundType =
  | 'agent_builder'
  | 'rag_retrieval'
  | 'vector_embeddings'
  | 'prompt_engineering'
  | 'model_compare'
  | 'mcp_server'
  | 'multimodal_vlm'
  | 'quantization'
  | 'multi_agent';

export interface FutureTechCategory {
  id: FutureTechCategoryId;
  number: number;
  title: string;
  subtitle: string;
  description: string;
}

export interface FutureTechLesson {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  durationMinutes: number;
  summary: string;
  keyConcepts: string[];
  explanationMarkdown: string;
  practicalExercise: {
    prompt: string;
    hint: string;
    solution: string;
  };
}

export interface FutureTechProjectPath {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  objective: string;
  requiredTools: string[];
  architecture: string;
  implementationSteps: string[];
  codeSnippet: string;
  codeExplanation: string;
  testingGuide: string;
  deploymentGuide: string;
  portfolioDocTemplate: string;
}

export interface FutureTechQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface FutureTechnology {
  id: string;
  categoryId: FutureTechCategoryId;
  title: string;
  tagline: string;
  radarClassification: RadarClassification;
  maturitySummary: string;
  learningPriority: 'Essential' | 'High' | 'Strategic' | 'Exploratory';
  lastReviewed: string;
  radarSources: {
    title: string;
    publisher: string;
    publishedOrUpdated: string;
    url: string;
  }[];
  whatItIs: string;
  whyItMatters: string;
  howItWorks: string;
  prerequisites: string[];
  relatedLessonIds: string[];
  skillsGained: string[];
  architectureDiagram: {
    title: string;
    caption: string;
    nodes: { id: string; label: string; role: string; layer: 'input' | 'core' | 'store' | 'output' }[];
    flowSteps: string[];
  };
  terminology: { term: string; definition: string }[];
  lessons: FutureTechLesson[];
  codeExamples: {
    title: string;
    language: string;
    code: string;
    explanation: string;
  }[];
  realWorldApplications: string[];
  industryUseCases: { industry: string; scenario: string; impact: string }[];
  advantages: string[];
  limitations: string[];
  recommendedTools: { name: string; role: string; licenseOrType: string; url: string }[];
  officialDocs: {
    title: string;
    publisher: string;
    publishedOrUpdated: string;
    url: string;
    note: string;
  }[];
  youtubeResources: {
    title: string;
    channel: string;
    searchQuery: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    note: string;
  }[];
  freeResources: {
    title: string;
    source: string;
    type: string;
    url: string;
    note: string;
  }[];
  playground: {
    type: PlaygroundType;
    title: string;
    description: string;
    limitationNotice?: string;
    starterPrompt?: string;
  };
  projectPaths: FutureTechProjectPath[];
  assessment: FutureTechQuestion[];
}

export interface FutureTechProgressRecord {
  userId: string;
  techId: string;
  explored: boolean;
  completedLessonIds: string[];
  completedProjectIds: string[];
  completedProjectSteps: string[];
  bestAssessmentScore: number;
  assessmentAttempts: number;
  notes?: string;
  updatedAt?: unknown;
}

// ==========================================
// TECHNOLOGY UNIVERSE ECOSYSTEM TYPES
// ==========================================

export type UniverseDomainId =
  | 'cs-computing'
  | 'software-engineering'
  | 'artificial-intelligence'
  | 'data-engineering'
  | 'cloud-infrastructure'
  | 'cybersecurity'
  | 'networking-connectivity'
  | 'robotics-automation'
  | 'semiconductors-hardware'
  | 'quantum-technologies'
  | 'blockchain-decentralized'
  | 'spatial-computing'
  | 'biotech-bioengineering'
  | 'healthcare-technologies'
  | 'space-technologies'
  | 'energy-technologies'
  | 'automotive-mobility'
  | 'manufacturing-industrial'
  | 'financial-technologies'
  | 'agriculture-food'
  | 'climate-environmental'
  | 'human-computer-interaction'
  | 'scientific-research'
  | 'emerging-experimental';

export type TechMaturityLevel =
  | 'established'
  | 'production_ready'
  | 'growing_adoption'
  | 'emerging'
  | 'experimental'
  | 'research_stage';

export type TechImplementationStatus =
  | 'working_product'
  | 'research_prototype'
  | 'theoretical_concept';

export type TechKnowledgeLevel =
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced'
  | 'Expert'
  | 'Research';

export type UniverseCurriculumStage =
  | 'Introduction'
  | 'Fundamentals'
  | 'Core concepts'
  | 'Technical architecture'
  | 'Practical implementation'
  | 'Advanced concepts'
  | 'Real-world applications'
  | 'Expert topics'
  | 'Research directions';

export type UniverseLabType =
  | PlaygroundType
  | 'sqlite_sql'
  | 'quantum_circuit'
  | 'network_subnet'
  | 'cloud_queue'
  | 'blockchain_merkle'
  | 'robotics_kinematics';

export interface UniverseSubcategory {
  id: string;
  domainId: UniverseDomainId;
  title: string;
  summary: string;
}

export interface UniverseDomain {
  id: UniverseDomainId;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  subcategories: UniverseSubcategory[];
}

export interface UniverseCatalogEntry {
  id: string;
  title: string;
  domainId: UniverseDomainId;
  subcategoryId: string;
  tagline: string;
  maturityLevel: TechMaturityLevel;
  implementationStatus: TechImplementationStatus;
  highestLevel: TechKnowledgeLevel;
  skills: string[];
  prerequisites: string[];
  relatedTechIds: string[];
  hasCuratedDetail: boolean;
  futureTechRefId?: string;
}

export interface UniverseLearningModule {
  id: string;
  stage: UniverseCurriculumStage;
  level: TechKnowledgeLevel;
  title: string;
  durationMinutes: number;
  summary: string;
  keyConcepts: string[];
  explanationMarkdown: string;
  codeExample?: {
    language: string;
    code: string;
    explanation: string;
  };
  exercise: {
    prompt: string;
    hint: string;
    solution: string;
  };
  flashcard: {
    front: string;
    back: string;
  };
}

export interface UniverseProjectItem {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Research' | 'Industry';
  title: string;
  objective: string;
  architecture: string;
  requirements: string[];
  requiredTools: string[];
  implementationSteps: string[];
  codeSnippet: string;
  codeExplanation: string;
  testingGuide: string;
  deploymentGuide: string;
  portfolioDocTemplate: string;
}

export interface UniverseTechnology {
  id: string;
  domainId: UniverseDomainId;
  subcategoryId: string;
  title: string;
  tagline: string;
  maturityLevel: TechMaturityLevel;
  implementationStatus: TechImplementationStatus;
  maturitySummary: string;
  lastVerified: string;
  sources: {
    title: string;
    publisher: string;
    publishedOrUpdated: string;
    url: string;
  }[];
  simpleExplanation: string;
  technicalDefinition: string;
  historyAndEvolution: string;
  howItWorks: string;
  whyItMatters: string;
  architectureDiagram: {
    title: string;
    caption: string;
    nodes: { id: string; label: string; role: string; layer: 'input' | 'core' | 'store' | 'output' }[];
    flowSteps: string[];
  };
  importantComponents: { name: string; role: string; detail: string }[];
  toolsAndFrameworks: { name: string; role: string; licenseOrType: string; url: string }[];
  prerequisites: string[];
  relatedTechIds: string[];
  skillsGained: string[];
  applications: string[];
  industryAdoption: { sector: string; scenario: string; impact: string }[];
  advantages: string[];
  limitations: string[];
  officialDocs: {
    title: string;
    publisher: string;
    publishedOrUpdated: string;
    url: string;
    note: string;
  }[];
  researchPapers: {
    title: string;
    authorsOrVenue: string;
    year: string;
    url: string;
    claimVsResultNote: string;
  }[];
  youtubeResources: {
    title: string;
    channel: string;
    searchQuery: string;
    difficulty: TechKnowledgeLevel;
    note: string;
  }[];
  freeResources: {
    title: string;
    source: string;
    type: string;
    url: string;
    note: string;
  }[];
  careerOpportunities: { role: string; focus: string; demandNote: string }[];
  learningStages: UniverseLearningModule[];
  lab: {
    type: UniverseLabType;
    title: string;
    description: string;
    executionKind: 'real_execution' | 'mathematical_simulation' | 'live_ai';
    limitationNotice?: string;
    starterPrompt?: string;
  };
  projects: UniverseProjectItem[];
  assessment: FutureTechQuestion[];
  sourceOrigin?: 'curated' | 'ai_hydrated';
  uncertaintyNotice?: string;
}

export interface DiscoveryItem {
  id: string;
  title: string;
  source: 'github' | 'arxiv' | 'openalex';
  domainHint: string;
  summary: string;
  publishedOrUpdated: string;
  url: string;
  authorsOrOwner: string;
  metricLabel?: string;
  tags: string[];
}

export interface ResearchWorkItem {
  id: string;
  title: string;
  source: 'arxiv' | 'openalex';
  authors: string[];
  publishedDate: string;
  summary: string;
  url: string;
  pdfUrl?: string;
  categories: string[];
  citationCount?: number;
  venue?: string;
}

export interface CustomLearningPathRecord {
  id: string;
  userId: string;
  title: string;
  goal: string;
  targetLevel: TechKnowledgeLevel;
  techIds: string[];
  completedTechIds: string[];
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}


