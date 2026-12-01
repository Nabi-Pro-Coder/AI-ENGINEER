import { TutorModeId } from '../types/academy';

export interface TutorChatPayload {
  message: string;
  mode: TutorModeId;
  socraticHintStep?: number;
  explainDifferentWay?: boolean;
  history: { role: 'user' | 'assistant'; content: string }[];
  learnerMemory: {
    preferredName: string;
    learningLevel: string;
    explanationStyle: string;
    currentGoal?: string;
    completedCount: number;
    completedLessons?: string[];
    averageQuizScore: number | null;
    weakTopics: string[];
    strongTopics: string[];
    codingWeaknesses?: string[];
    confidenceNotes?: string[];
    recentDoubts: string[];
    projectSummary?: string;
  };
  lessonContext?: {
    id?: string;
    phaseTitle: string;
    title: string;
    difficulty: string;
    description: string;
    simpleExplanation: string;
    technicalExplanation: string;
    userNotes?: string;
  } | null;
  projectContext?: {
    title: string;
    goal: string;
  } | null;
  availableLessons?: { id: string; title: string }[];
  imageAttachment?: {
    mimeType: string;
    data: string;
  } | null;
}

export interface TutorChatResponse {
  replyMarkdown: string;
  followUpPrompts: string[];
  topicUnderstandingLevel: string;
  detectedWeakTopics: string[];
  detectedStrongTopics: string[];
  detectedCodingWeaknesses: string[];
  doubtSummary: string;
  recommendedPrerequisiteLessonId: string;
  provider?: 'gemini' | 'groq';
  model?: string;
  fallbackUsed?: boolean;
}

export interface EvaluateUnderstandingResponse {
  passed: boolean;
  understandingScore: number;
  levelAssessed: string;
  feedback: string;
  missingConcepts: string[];
}

export interface GeneratedQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CodeReviewResponse {
  syntaxValid: boolean;
  allTestsLikelyPass: boolean;
  simulatedOutput: string;
  testResults: {
    input: string;
    expected: string;
    passed: boolean;
    note: string;
  }[];
  feedbackMarkdown: string;
  hints: string[];
}

export interface DebugAnalysisResponse {
  errorType: string;
  rootCause: string;
  hint: string;
  lineByLineIssues: { line: string; issue: string; suggestion: string }[];
  correctedCode: string;
  explanationOfChanges: string;
  preventionTips: string[];
  relatedLessonId: string;
  detectedCodingWeakness: string;
}

export interface PaperAnalysisResponse {
  title: string;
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
}

export type ProjectHelpLevel =
  | 'hint'
  | 'concept'
  | 'pseudocode'
  | 'code_review'
  | 'partial_code'
  | 'full_solution';

export interface ProjectMentorResponse {
  guidanceMarkdown: string;
  nextActionItem: string;
  portfolioTip: string;
}

export interface CareerInterviewResponse {
  technicalAccuracyScore: number;
  reasoningScore: number;
  missingKnowledge: string[];
  feedbackMarkdown: string;
  idealAnswerMarkdown: string;
  followUpQuestion: string;
}

async function postJson<T>(url: string, body: unknown, timeoutMs = 60000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const rawText = await res.text();
    let data: Record<string, unknown> | null = null;
    try {
      data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      const msg =
        data && typeof data.error === 'string'
          ? data.error
          : rawText.trim() || `Request failed (${res.status}).`;
      throw new Error(msg);
    }

    if (!data || typeof data !== 'object') {
      throw new Error('AI server returned an empty or invalid response. Please try again.');
    }

    return data as T;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('The AI request timed out. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function sendTutorMessage(payload: TutorChatPayload): Promise<TutorChatResponse> {
  const data = await postJson<TutorChatResponse>('/api/tutor/chat', payload);
  if (!data.replyMarkdown || !data.replyMarkdown.trim()) {
    throw new Error('AI Tutor returned an empty reply. Please try again.');
  }
  return data;
}

export function evaluateUnderstanding(payload: {
  lessonTitle: string;
  lessonSummary: string;
  keyPoints: string[];
  studentExplanation: string;
}): Promise<EvaluateUnderstandingResponse> {
  return postJson<EvaluateUnderstandingResponse>('/api/tutor/evaluate-understanding', payload);
}

export async function generateSimilarQuestions(
  topic: string,
  doubtContext: string,
  level: string
): Promise<GeneratedQuestion[]> {
  const data = await postJson<{ questions: GeneratedQuestion[] }>('/api/tutor/generate-questions', {
    topic,
    doubtContext,
    level,
  });
  return data.questions || [];
}

export function reviewCodingChallenge(payload: {
  code: string;
  challengeTitle: string;
  challengePrompt: string;
  testCases: { input: string; expected: string }[];
  action: 'review' | 'explain' | 'debug' | 'hint';
}): Promise<CodeReviewResponse> {
  return postJson<CodeReviewResponse>('/api/coding-lab/review', payload);
}

export function analyzeDebugSession(payload: {
  code: string;
  errorMessage: string;
  question: string;
  mode: 'beginner' | 'engineer' | 'hint';
  language: string;
  revealSolution?: boolean;
  availableLessons?: { id: string; title: string }[];
}): Promise<DebugAnalysisResponse> {
  return postJson<DebugAnalysisResponse>('/api/debug-lab/analyze', payload);
}

export function analyzeResearchPaper(payload: {
  title?: string;
  paperText?: string;
  pdfBase64?: string;
}): Promise<PaperAnalysisResponse> {
  return postJson<PaperAnalysisResponse>('/api/research/analyze', payload);
}

export function askResearchPaper(payload: {
  question: string;
  paperTitle: string;
  paperSummaryContext: string;
  paperText?: string;
  pdfBase64?: string;
}): Promise<{ answerMarkdown: string; groundedInPaper: boolean }> {
  return postJson<{ answerMarkdown: string; groundedInPaper: boolean }>('/api/research/ask', payload);
}

export function askProjectMentor(payload: {
  projectTitle: string;
  projectGoal: string;
  architecture: string;
  requirements: string[];
  helpLevel: ProjectHelpLevel;
  userPrompt: string;
  userCodeOrNotes?: string;
}): Promise<ProjectMentorResponse> {
  return postJson<ProjectMentorResponse>('/api/projects/mentor', payload);
}

export function runCareerInterviewTurn(payload: {
  track: string;
  difficulty: string;
  currentQuestion?: string;
  userAnswer?: string;
  resumeOrGithubText?: string;
  turnHistory?: string[];
  learnerProfile?: string;
}): Promise<CareerInterviewResponse> {
  return postJson<CareerInterviewResponse>('/api/career/interview', payload);
}

export function runRevisionPrompt(payload: {
  topicTitle: string;
  promptQuestion?: string;
  userAnswer?: string;
  recallMode?: 'concept' | 'coding';
}): Promise<{
  question: string;
  feedback: string;
  modelAnswer: string;
  understandingScore: number;
}> {
  return postJson('/api/tutor/revision-session', payload);
}

export function generateStudyMaterial(payload: {
  title: string;
  subtitle?: string;
  scope: string;
  materialTypes: string[];
  depth: string;
  language: string;
  outputFormat: string;
  groundedContextText: string;
  customPrompt?: string;
  regenerateSectionTitle?: string;
  currentMarkdown?: string;
}): Promise<{
  title: string;
  subtitle: string;
  contentMarkdown: string;
  provider?: string;
  fallbackUsed?: boolean;
}> {
  return postJson('/api/materials/generate', payload, 75000);
}

export function runNoteAiAction(payload: {
  actionId: string;
  noteTitle: string;
  noteContent: string;
  linkedLessonContext?: string;
}): Promise<{
  actionTitle: string;
  proposedMarkdown: string;
  changeSummary: string;
  provider?: string;
  fallbackUsed?: boolean;
}> {
  return postJson('/api/notes/ai-action', payload, 55000);
}

