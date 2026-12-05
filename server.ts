import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Type } from '@google/genai';
import {
  AIServiceError,
  generateStructuredAI,
  getAIProviderHealth,
} from './server/aiService';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function handleAIRouteError(res: Response, err: unknown, prefix: string) {
  if (err instanceof AIServiceError) {
    console.error(`${prefix}:`, err.message);
    res.status(err.statusCode).json({ error: `${prefix}: ${err.message}` });
    return;
  }
  const errorMessage = err instanceof Error ? err.message : 'Unexpected server error.';
  console.error(`${prefix}:`, errorMessage);
  res.status(500).json({ error: `${prefix}: ${errorMessage}` });
}

function getTutorModeInstruction(
  mode: string,
  socraticHintStep = 1,
  explainDifferentWay = false
): string {
  const socraticLevels: Record<number, string> = {
    1: 'Socratic Hint Step 1 (Small Clue): Ask 1-2 targeted guiding questions and give only a tiny conceptual nudge. Never reveal the formula or full code.',
    2: 'Socratic Hint Step 2 (Concept Reminder): Remind the learner of the underlying mental model or prerequisite principle, then ask them how it applies here.',
    3: 'Socratic Hint Step 3 (Pseudocode Structure): Outline the step-by-step logical pseudocode without writing final syntax, and ask the student to translate or reason through it.',
    4: 'Socratic Hint Step 4 (Partial Implementation): Provide a skeleton or partial snippet with key blank sections (`# TODO`) and guide the student to finish it.',
    5: 'Socratic Hint Step 5 (Full Solution — Explicitly Requested): Present the complete clean solution, explain why each part works, and ask a brief verification question.',
  };

  const modes: Record<string, string> = {
    teach_me:
      'Follow the Adaptive Personal Teacher workflow: (1) Extremely simple explanation, (2) Real-world analogy, (3) Compact ASCII/step visual flow if helpful, (4) Simple example, (5) Technical explanation, (6) Clean code example if relevant, (7) Prompt the student to explain it back in their own words, (8) Assess their understanding level.',
    one_by_one:
      'ONE-BY-ONE STEP-BY-STEP LEARNING MODE: Explain strictly ONE small sub-concept at a time in very simple, beginner-friendly English. Structure each reply cleanly as: (1) Step Title & Plain-English Meaning (2-3 short sentences, zero unexplained jargon), (2) Real-Life Analogy, (3) Tiny Concrete Example or 3-6 line Python snippet if relevant, and (4) A single friendly check-in question asking if they understand Step N and are ready for the next step (do NOT rush ahead to later steps yet). If conversation history shows earlier steps were already explained, teach ONLY the very next logical step.',
    socratic: `Use Socratic Guided Discovery. Teach primarily by asking focused, thought-provoking questions rather than dumping answers. ${
      socraticLevels[Math.min(5, Math.max(1, socraticHintStep))]
    }`,
    explain_simply:
      'Explain using ultra-clear everyday language assuming zero prior background. Avoid jargon or immediately define every term with an intuitive analogy.',
    deep_dive:
      'Provide a rigorous engineering deep dive covering internal mechanics, edge cases, complexity, mathematical intuition, and production AI implications.',
    analogy:
      'Lead with a vivid, memorable real-world analogy and map every part of the technical concept directly to that analogy.',
    with_code:
      'Teach primarily through clean, runnable Python/AI code examples with clear inline comments and a concise line-by-line breakdown.',
    debug_code:
      'Inspect the learner code carefully, pinpoint the exact root cause without lecturing, explain why it fails, show the corrected version, and suggest a preventative habit.',
    give_hints: `Progressive Hint Mode — ${
      socraticLevels[Math.min(5, Math.max(1, socraticHintStep))]
    }`,
    test_me:
      'Pose a focused diagnostic question or mini-scenario on the current topic, wait for the learner answer if none was given, or grade their answer with detailed feedback.',
    revise:
      'Conduct an active-recall revision drill: summarize the core takeaways in 3 bullets, highlight common pitfalls, and ask 1 crisp recall question.',
    interview_me:
      'Act as a supportive senior AI engineering interviewer. Ask a realistic technical question tied to the current topic, then evaluate depth and clarity.',
    build_project:
      'Guide the learner step-by-step on applying the current topic inside a practical portfolio project, breaking the next build milestone into small concrete steps.',
    compare:
      'Compare and contrast the two concepts clearly using a structured comparison table, mental model summary, and guidance on when to choose each in real AI systems.',
  };

  const base = modes[mode] || modes.teach_me;
  if (explainDifferentWay) {
    return `${base}\n\nCRITICAL INSTRUCTION: The student indicated they STILL do not understand the previous explanation. Do NOT repeat the same analogy, phrasing, or structure. Switch to a completely different teaching modality (e.g., visual step trace, concrete numerical walkthrough, contrasting example, or everyday physical metaphor).`;
  }
  return base;
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen).trim();
}

function sanitizeStringArray(value: unknown, maxItems: number, maxLen = 200): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.slice(0, maxLen).trim());
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const health = getAIProviderHealth();
    res.json({
      ok: true,
      geminiConfigured: health.geminiConfigured,
      groqConfigured: health.groqConfigured,
    });
  });

  app.post('/api/tutor/chat', async (req: Request, res: Response) => {
    try {
      const message = sanitizeString(req.body?.message, 8000);
      const mode = sanitizeString(req.body?.mode, 48) || 'teach_me';
      const socraticHintStep = Number(req.body?.socraticHintStep || 1);
      const explainDifferentWay = Boolean(req.body?.explainDifferentWay);
      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-12) : [];
      const learnerMemory = req.body?.learnerMemory || {};
      const lessonContext = req.body?.lessonContext || null;
      const projectContext = req.body?.projectContext || null;
      const imageAttachment = req.body?.imageAttachment || null;
      const availableLessons = Array.isArray(req.body?.availableLessons)
        ? req.body.availableLessons.slice(0, 60)
        : [];
      const languageCode = sanitizeString(req.body?.languageCode, 32) || 'en-US';
      const languageName = sanitizeString(req.body?.languageName, 80) || 'English';
      const learningLanguageMode = sanitizeString(req.body?.learningLanguageMode, 32) || 'english_only';

      if (!message && !imageAttachment) {
        res.status(400).json({ error: 'Please enter a question or attach a screenshot.' });
        return;
      }

      const completedLessonsList = Array.isArray(learnerMemory.completedLessons)
        ? learnerMemory.completedLessons.slice(0, 30).join(', ')
        : '';

      const systemInstruction = `You are the Personal AI Tutor inside AI Engineer Academy.
Personality: Friendly, intelligent, patient, direct, encouraging, practical, never condescending.

Retrieved Persistent Learner Memory (USE ONLY THESE SAVED FACTS — NEVER invent or pretend to remember events/lessons not listed below):
- Preferred name: ${sanitizeString(learnerMemory.preferredName, 80) || 'Student'}
- Overall level: ${sanitizeString(learnerMemory.learningLevel, 40) || 'absolute_beginner'}
- Preferred explanation style: ${sanitizeString(learnerMemory.explanationStyle, 40) || 'simple_analogies'}
- Current goal: ${sanitizeString(learnerMemory.currentGoal, 300) || 'Become a production AI engineer'}
- Completed lessons (${Number(learnerMemory.completedCount || 0)}): ${completedLessonsList || 'None recorded yet'}
- Average quiz score: ${learnerMemory.averageQuizScore != null ? `${learnerMemory.averageQuizScore}%` : 'No quizzes taken yet'}
- Known weak topics: ${Array.isArray(learnerMemory.weakTopics) && learnerMemory.weakTopics.length ? learnerMemory.weakTopics.slice(0, 15).join(', ') : 'None recorded yet'}
- Known strong topics: ${Array.isArray(learnerMemory.strongTopics) && learnerMemory.strongTopics.length ? learnerMemory.strongTopics.slice(0, 15).join(', ') : 'None recorded yet'}
- Coding weaknesses: ${Array.isArray(learnerMemory.codingWeaknesses) && learnerMemory.codingWeaknesses.length ? learnerMemory.codingWeaknesses.slice(0, 10).join(', ') : 'None recorded yet'}
- Confidence notes: ${Array.isArray(learnerMemory.confidenceNotes) && learnerMemory.confidenceNotes.length ? learnerMemory.confidenceNotes.slice(0, 8).join(' | ') : 'None recorded yet'}
- Recent doubts: ${Array.isArray(learnerMemory.recentDoubts) && learnerMemory.recentDoubts.length ? learnerMemory.recentDoubts.slice(0, 6).join(' | ') : 'None'}
- Project progress summary: ${sanitizeString(learnerMemory.projectSummary, 400) || 'No project work recorded yet'}

Current Study Context:
${lessonContext ? `- Studying Phase / Month: ${sanitizeString(lessonContext.phaseTitle, 120)}
- Current Lesson (${sanitizeString(lessonContext.id, 64)}): ${sanitizeString(lessonContext.title, 160)} (${sanitizeString(lessonContext.difficulty, 32)})
- Lesson Summary: ${sanitizeString(lessonContext.description, 400)}
- Key Lesson Notes: ${sanitizeString(lessonContext.simpleExplanation, 1200)}
- Technical Focus: ${sanitizeString(lessonContext.technicalExplanation, 1200)}
- Personal Student Notes on this lesson: ${sanitizeString(lessonContext.userNotes, 1000) || 'None yet'}` : '- General AI Engineering Academy study session.'}
${projectContext ? `- Active Project: ${sanitizeString(projectContext.title, 140)} — ${sanitizeString(projectContext.goal, 400)}` : ''}

Available Curriculum Roadmap Lessons (for prerequisite gap recommendation — ONLY pick an ID from this exact list if a prerequisite gap is detected, otherwise empty string ""):
${availableLessons.map((l: { id?: string; title?: string }) => `${l.id}: ${l.title}`).join(' | ') || 'None provided'}

Active Teaching Mode (${mode}):
${getTutorModeInstruction(mode, socraticHintStep, explainDifferentWay)}

Important Grounding & Memory Rules:
1. Connect new explanations to concepts listed in "Completed lessons" when genuinely helpful, and never claim the student completed something that is not listed above.
2. Dynamically estimate the student's current understanding on the topic being discussed as one of: Beginner, Developing, Intermediate, Advanced, Mastered.
3. If the student reveals a missing prerequisite from an earlier lesson, return its exact ID in recommendedPrerequisiteLessonId.
4. Keep memory updates crisp (avoid storing trivial conversation noise): only populate detectedWeakTopics, detectedStrongTopics, detectedCodingWeaknesses, or doubtSummary when there is genuine diagnostic signal.
5. Language & Script Policy (Requested language: ${languageName} [${languageCode}], Learning Mode: ${learningLanguageMode}):
   - Keep code syntax, Python/JS/SQL keywords, formulas, and standard technical identifiers (like Transformers, RAG, LoRA, API, PyTorch) intact in English.
   - If Learning Mode is "bilingual" or languageName includes "Bilingual": provide explanations in natural ${languageName} alongside clear English technical phrasing so the learner masters concepts in both languages.
   - If Learning Mode is "tamil_only" or languageCode is non-English (and not bilingual): write all explanations, analogies, and followUpPrompts naturally in ${languageName}.`;

      const conversationTranscript = history
        .map((h: { role?: string; content?: string }) => {
          const roleLabel = h.role === 'assistant' ? 'Tutor' : 'Student';
          return `${roleLabel}: ${sanitizeString(h.content, 2000)}`;
        })
        .join('\n\n');

      const promptText = conversationTranscript
        ? `Previous turns in this conversation:\n${conversationTranscript}\n\nLatest Student Message:\n${message || 'Please examine the attached image and help me understand it.'}`
        : message || 'Please examine the attached image and explain what is happening step by step.';

      const result = await generateStructuredAI<Record<string, unknown>>({
        systemInstruction,
        promptText,
        imageAttachment:
          imageAttachment &&
          typeof imageAttachment.data === 'string' &&
          typeof imageAttachment.mimeType === 'string'
            ? { mimeType: imageAttachment.mimeType, data: imageAttachment.data }
            : null,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyMarkdown: { type: Type.STRING },
            followUpPrompts: { type: Type.ARRAY, items: { type: Type.STRING } },
            topicUnderstandingLevel: {
              type: Type.STRING,
              description: 'One of: Beginner, Developing, Intermediate, Advanced, Mastered',
            },
            detectedWeakTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            detectedStrongTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            detectedCodingWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            doubtSummary: { type: Type.STRING },
            recommendedPrerequisiteLessonId: { type: Type.STRING },
          },
          required: [
            'replyMarkdown',
            'followUpPrompts',
            'topicUnderstandingLevel',
            'detectedWeakTopics',
            'detectedStrongTopics',
            'detectedCodingWeaknesses',
            'doubtSummary',
            'recommendedPrerequisiteLessonId',
          ],
        },
        jsonFieldGuide: `{
  "replyMarkdown": "string (rich markdown teaching response)",
  "followUpPrompts": ["string (2-4 helpful next questions for the student)"],
  "topicUnderstandingLevel": "Beginner | Developing | Intermediate | Advanced | Mastered",
  "detectedWeakTopics": ["string"],
  "detectedStrongTopics": ["string"],
  "detectedCodingWeaknesses": ["string"],
  "doubtSummary": "string (short summary or empty string)",
  "recommendedPrerequisiteLessonId": "string (exact lesson ID or empty string)"
}`,
      });

      const parsed = result.data;
      const replyMarkdown =
        typeof parsed.replyMarkdown === 'string' && parsed.replyMarkdown.trim()
          ? parsed.replyMarkdown.trim()
          : '';

      if (!replyMarkdown) {
        res.status(502).json({ error: 'AI Tutor returned an empty response. Please try again.' });
        return;
      }

      res.json({
        replyMarkdown,
        followUpPrompts: sanitizeStringArray(parsed.followUpPrompts, 4, 160),
        topicUnderstandingLevel: sanitizeString(parsed.topicUnderstandingLevel, 24) || 'Developing',
        detectedWeakTopics: sanitizeStringArray(parsed.detectedWeakTopics, 3, 100),
        detectedStrongTopics: sanitizeStringArray(parsed.detectedStrongTopics, 3, 100),
        detectedCodingWeaknesses: sanitizeStringArray(parsed.detectedCodingWeaknesses, 3, 120),
        doubtSummary: sanitizeString(parsed.doubtSummary, 180),
        recommendedPrerequisiteLessonId: sanitizeString(parsed.recommendedPrerequisiteLessonId, 64),
        provider: result.provider,
        model: result.model,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'AI Tutor failed to respond');
    }
  });

  app.post('/api/tutor/evaluate-understanding', async (req: Request, res: Response) => {
    try {
      const lessonTitle = sanitizeString(req.body?.lessonTitle, 180);
      const lessonSummary = sanitizeString(req.body?.lessonSummary, 1500);
      const keyPoints = Array.isArray(req.body?.keyPoints) ? req.body.keyPoints.slice(0, 10) : [];
      const studentExplanation = sanitizeString(req.body?.studentExplanation, 4000);
      const languageCode = sanitizeString(req.body?.languageCode, 32) || 'en-US';
      const languageName = sanitizeString(req.body?.languageName, 80) || 'English';
      const learningLanguageMode = sanitizeString(req.body?.learningLanguageMode, 32) || 'english_only';

      if (!lessonTitle || !studentExplanation) {
        res.status(400).json({ error: 'Please write your explanation in your own words first.' });
        return;
      }

      const promptText = `Evaluate whether this AI engineering student truly understands "${lessonTitle}" based on their own-words explanation.
Do NOT pass vague one-liners or buzzword-only answers. Require genuine conceptual accuracy.

Lesson core summary: ${lessonSummary}
Key concepts expected: ${JSON.stringify(keyPoints)}

Student's own-words explanation:
"${studentExplanation}"

Language Requirement: Write "feedback" and "missingConcepts" in ${languageName} (${languageCode}, mode: ${learningLanguageMode}). Keep technical code terms accurate in English alongside explanations when helpful.

Return:
- passed: boolean (true only if understandingScore >= 65)
- understandingScore: integer 0-100
- levelAssessed: one of "Beginner" | "Developing" | "Intermediate" | "Advanced" | "Mastered"
- feedback: constructive, specific assessment referencing what they nailed and what needs correction
- missingConcepts: array of 0-4 specific concepts they missed or confused`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passed: { type: Type.BOOLEAN },
            understandingScore: { type: Type.INTEGER },
            levelAssessed: { type: Type.STRING },
            feedback: { type: Type.STRING },
            missingConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['passed', 'understandingScore', 'levelAssessed', 'feedback', 'missingConcepts'],
        },
        jsonFieldGuide: `{
  "passed": boolean,
  "understandingScore": number (0-100 integer),
  "levelAssessed": "Beginner | Developing | Intermediate | Advanced | Mastered",
  "feedback": "string",
  "missingConcepts": ["string"]
}`,
      });

      const parsed = result.data;
      res.json({
        passed: Boolean(parsed.passed),
        understandingScore: Math.min(100, Math.max(0, Number(parsed.understandingScore || 0))),
        levelAssessed: sanitizeString(parsed.levelAssessed, 24) || 'Developing',
        feedback: sanitizeString(parsed.feedback, 2000),
        missingConcepts: sanitizeStringArray(parsed.missingConcepts, 5, 160),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Understanding evaluation failed');
    }
  });

  app.post('/api/tutor/generate-questions', async (req: Request, res: Response) => {
    try {
      const topic = sanitizeString(req.body?.topic, 200);
      const doubtContext = sanitizeString(req.body?.doubtContext, 1500);
      const level = sanitizeString(req.body?.level, 40) || 'beginner';

      if (!topic) {
        res.status(400).json({ error: 'Topic is required.' });
        return;
      }

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText: `Generate 3 targeted practice multiple-choice questions for a ${level} AI engineering student about "${topic}". Context from their recent doubt: "${doubtContext}". Each question must include 4 options, correctIndex (0-3), and a clear explanation.`,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['questions'],
        },
        jsonFieldGuide: `{
  "questions": [
    {
      "question": "string",
      "options": ["option A", "option B", "option C", "option D"],
      "correctIndex": 0,
      "explanation": "string"
    }
  ]
}`,
      });

      const rawQuestions = Array.isArray(result.data.questions) ? result.data.questions : [];
      const questions = rawQuestions
        .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === 'object'))
        .slice(0, 5)
        .map((q) => ({
          question: sanitizeString(q.question, 600),
          options: sanitizeStringArray(q.options, 4, 300),
          correctIndex: Math.min(3, Math.max(0, Number(q.correctIndex ?? 0))),
          explanation: sanitizeString(q.explanation, 1000),
        }))
        .filter((q) => q.question && q.options.length >= 2);

      res.json({ questions, provider: result.provider, fallbackUsed: result.fallbackUsed });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Failed to generate practice questions');
    }
  });

  app.post('/api/coding-lab/review', async (req: Request, res: Response) => {
    try {
      const code = sanitizeString(req.body?.code, 16000);
      const challengeTitle = sanitizeString(req.body?.challengeTitle, 160);
      const challengePrompt = sanitizeString(req.body?.challengePrompt, 1200);
      const testCases = Array.isArray(req.body?.testCases) ? req.body.testCases.slice(0, 6) : [];
      const action = sanitizeString(req.body?.action, 32) || 'review';

      if (!code) {
        res.status(400).json({ error: 'Please write some code before requesting review.' });
        return;
      }

      const promptText = `Analyze the following student Python code for the challenge "${challengeTitle}".
Goal: ${challengePrompt}
Action requested: ${action} (review | explain | debug | hint).
Test Cases: ${JSON.stringify(testCases)}

Student Code:
\`\`\`python
${code}
\`\`\`

Perform static syntax, complexity, and logic analysis. Do NOT pretend you executed the code on a live machine—clearly trace behavior and give constructive feedback.`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            syntaxValid: { type: Type.BOOLEAN },
            allTestsLikelyPass: { type: Type.BOOLEAN },
            simulatedOutput: { type: Type.STRING },
            testResults: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  input: { type: Type.STRING },
                  expected: { type: Type.STRING },
                  passed: { type: Type.BOOLEAN },
                  note: { type: Type.STRING },
                },
                required: ['input', 'expected', 'passed', 'note'],
              },
            },
            feedbackMarkdown: { type: Type.STRING },
            hints: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'syntaxValid',
            'allTestsLikelyPass',
            'simulatedOutput',
            'testResults',
            'feedbackMarkdown',
            'hints',
          ],
        },
        jsonFieldGuide: `{
  "syntaxValid": boolean,
  "allTestsLikelyPass": boolean,
  "simulatedOutput": "string",
  "testResults": [{ "input": "string", "expected": "string", "passed": boolean, "note": "string" }],
  "feedbackMarkdown": "string",
  "hints": ["string"]
}`,
      });

      const parsed = result.data;
      res.json({
        syntaxValid: Boolean(parsed.syntaxValid),
        allTestsLikelyPass: Boolean(parsed.allTestsLikelyPass),
        simulatedOutput: sanitizeString(parsed.simulatedOutput, 4000),
        testResults: Array.isArray(parsed.testResults) ? parsed.testResults.slice(0, 6) : [],
        feedbackMarkdown: sanitizeString(parsed.feedbackMarkdown, 8000),
        hints: sanitizeStringArray(parsed.hints, 6, 400),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Code review failed');
    }
  });

  app.post('/api/debug-lab/analyze', async (req: Request, res: Response) => {
    try {
      const code = sanitizeString(req.body?.code, 18000);
      const errorMessage = sanitizeString(req.body?.errorMessage, 4000);
      const question = sanitizeString(req.body?.question, 2000);
      const mode = (sanitizeString(req.body?.mode, 24) || 'beginner') as
        | 'beginner'
        | 'engineer'
        | 'hint';
      const language = sanitizeString(req.body?.language, 32) || 'python';
      const revealSolution = Boolean(req.body?.revealSolution);
      const availableLessons = Array.isArray(req.body?.availableLessons)
        ? req.body.availableLessons.slice(0, 60)
        : [];

      if (!code && !errorMessage) {
        res.status(400).json({ error: 'Provide code or an error message to debug.' });
        return;
      }

      const modeInstructions: Record<string, string> = {
        beginner:
          'BEGINNER MODE: Explain errors using simple everyday language, avoid intimidating compiler jargon, walk through failing lines one by one, and explain why the bug happens.',
        engineer:
          'ENGINEER MODE: Provide a rigorous technical breakdown covering execution flow, state/memory assumptions, time/space inefficiencies, edge cases, and production fixes.',
        hint: revealSolution
          ? 'HINT MODE (Solution Reveal Requested): Provide progressive hints plus the corrected code.'
          : 'HINT MODE: Give clear diagnostic hints and point to the problematic lines WITHOUT giving away the correctedCode (set correctedCode to empty string "").',
      };

      const promptText = `You are the AI Debugging Lab inside AI Engineer Academy.
Language: ${language}
Mode: ${modeInstructions[mode] || modeInstructions.beginner}

Student Question: ${question || 'Why is this code failing or behaving unexpectedly?'}
Error Output / Traceback:
${errorMessage || '(No runtime error pasted — inspect for syntax, logical, assumption, and efficiency bugs)'}

Code:
\`\`\`${language}
${code}
\`\`\`

Available Curriculum Lessons (pick the single most relevant lesson ID for relatedLessonId, or ""):
${availableLessons.map((l: { id?: string; title?: string }) => `${l.id}: ${l.title}`).join(' | ')}`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            errorType: {
              type: Type.STRING,
              description:
                'e.g. Syntax Error, Runtime Error, Logical Bug, Inefficiency, Incorrect Assumption, Clean',
            },
            rootCause: { type: Type.STRING },
            hint: { type: Type.STRING },
            lineByLineIssues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  line: { type: Type.STRING },
                  issue: { type: Type.STRING },
                  suggestion: { type: Type.STRING },
                },
                required: ['line', 'issue', 'suggestion'],
              },
            },
            correctedCode: { type: Type.STRING },
            explanationOfChanges: { type: Type.STRING },
            preventionTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            relatedLessonId: { type: Type.STRING },
            detectedCodingWeakness: { type: Type.STRING },
          },
          required: [
            'errorType',
            'rootCause',
            'hint',
            'lineByLineIssues',
            'correctedCode',
            'explanationOfChanges',
            'preventionTips',
            'relatedLessonId',
            'detectedCodingWeakness',
          ],
        },
        jsonFieldGuide: `{
  "errorType": "string",
  "rootCause": "string",
  "hint": "string",
  "lineByLineIssues": [{ "line": "string", "issue": "string", "suggestion": "string" }],
  "correctedCode": "string",
  "explanationOfChanges": "string",
  "preventionTips": ["string"],
  "relatedLessonId": "string",
  "detectedCodingWeakness": "string"
}`,
      });

      const parsed = result.data;
      res.json({
        errorType: sanitizeString(parsed.errorType, 80) || 'Analysis',
        rootCause: sanitizeString(parsed.rootCause, 3000),
        hint: sanitizeString(parsed.hint, 2000),
        lineByLineIssues: Array.isArray(parsed.lineByLineIssues)
          ? parsed.lineByLineIssues.slice(0, 12)
          : [],
        correctedCode:
          mode === 'hint' && !revealSolution ? '' : sanitizeString(parsed.correctedCode, 18000),
        explanationOfChanges: sanitizeString(parsed.explanationOfChanges, 4000),
        preventionTips: sanitizeStringArray(parsed.preventionTips, 6, 300),
        relatedLessonId: sanitizeString(parsed.relatedLessonId, 64),
        detectedCodingWeakness: sanitizeString(parsed.detectedCodingWeakness, 140),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Debugging analysis failed');
    }
  });

  app.post('/api/research/analyze', async (req: Request, res: Response) => {
    try {
      const title = sanitizeString(req.body?.title, 200);
      const paperText = sanitizeString(req.body?.paperText, 80000);
      const pdfBase64 = typeof req.body?.pdfBase64 === 'string' ? req.body.pdfBase64 : '';

      if (!paperText && !pdfBase64) {
        res.status(400).json({ error: 'Provide paper text or upload a PDF research paper.' });
        return;
      }

      const instruction = `Analyze this AI research paper thoroughly for an AI engineering student.
CRITICAL GROUNDING RULE:
Strictly separate what the paper EXPLICITLY states/claims/reports from your own AI interpretation, intuitive analogies, or engineering commentary:
- Populate "explicitPaperFacts" ONLY with concrete statements, numbers, architectures, datasets, or claims directly present in the provided paper. If a detail is absent from the paper, say so rather than inventing it.
- Populate "aiInterpretation" with intuitive synthesis, practical takeaways, and architectural commentary clearly framed as interpretation.
- Provide "visualDiagramSteps" (5-8 ordered pipeline/architecture blocks showing how data flows through the paper's method).`;

      const promptText = `${instruction}\n\nPaper Title Hint: ${title || 'Infer from paper'}\n\n${
        paperText ? `Paper Content:\n${paperText}` : 'Analyze the attached PDF paper.'
      }`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText,
        pdfBase64: pdfBase64 || undefined,
        timeoutMs: 35000,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            simpleOverview: { type: Type.STRING },
            problemSolved: { type: Type.STRING },
            coreIdea: { type: Type.STRING },
            architectureExplanation: { type: Type.STRING },
            methodology: { type: Type.STRING },
            mathExplanation: { type: Type.STRING },
            experiments: { type: Type.STRING },
            results: { type: Type.STRING },
            limitations: { type: Type.STRING },
            realWorldApplications: { type: Type.STRING },
            keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            prerequisites: { type: Type.ARRAY, items: { type: Type.STRING } },
            explicitPaperFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            aiInterpretation: { type: Type.ARRAY, items: { type: Type.STRING } },
            visualDiagramSteps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  detail: { type: Type.STRING },
                },
                required: ['label', 'detail'],
              },
            },
          },
          required: [
            'title',
            'simpleOverview',
            'problemSolved',
            'coreIdea',
            'architectureExplanation',
            'methodology',
            'mathExplanation',
            'experiments',
            'results',
            'limitations',
            'realWorldApplications',
            'keyTakeaways',
            'prerequisites',
            'explicitPaperFacts',
            'aiInterpretation',
            'visualDiagramSteps',
          ],
        },
        jsonFieldGuide: `{
  "title": "string",
  "simpleOverview": "string",
  "problemSolved": "string",
  "coreIdea": "string",
  "architectureExplanation": "string",
  "methodology": "string",
  "mathExplanation": "string",
  "experiments": "string",
  "results": "string",
  "limitations": "string",
  "realWorldApplications": "string",
  "keyTakeaways": ["string"],
  "prerequisites": ["string"],
  "explicitPaperFacts": ["string"],
  "aiInterpretation": ["string"],
  "visualDiagramSteps": [{ "label": "string", "detail": "string" }]
}`,
      });

      const p = result.data;
      res.json({
        title: sanitizeString(p.title, 240) || title || 'Research Paper Analysis',
        simpleOverview: sanitizeString(p.simpleOverview, 4000),
        problemSolved: sanitizeString(p.problemSolved, 4000),
        coreIdea: sanitizeString(p.coreIdea, 4000),
        architectureExplanation: sanitizeString(p.architectureExplanation, 4000),
        methodology: sanitizeString(p.methodology, 4000),
        mathExplanation: sanitizeString(p.mathExplanation, 4000),
        experiments: sanitizeString(p.experiments, 4000),
        results: sanitizeString(p.results, 4000),
        limitations: sanitizeString(p.limitations, 4000),
        realWorldApplications: sanitizeString(p.realWorldApplications, 4000),
        keyTakeaways: sanitizeStringArray(p.keyTakeaways, 10, 400),
        prerequisites: sanitizeStringArray(p.prerequisites, 10, 200),
        explicitPaperFacts: sanitizeStringArray(p.explicitPaperFacts, 12, 400),
        aiInterpretation: sanitizeStringArray(p.aiInterpretation, 12, 400),
        visualDiagramSteps: Array.isArray(p.visualDiagramSteps) ? p.visualDiagramSteps.slice(0, 10) : [],
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Paper analysis failed');
    }
  });

  app.post('/api/research/ask', async (req: Request, res: Response) => {
    try {
      const question = sanitizeString(req.body?.question, 3000);
      const paperTitle = sanitizeString(req.body?.paperTitle, 200);
      const paperSummaryContext = sanitizeString(req.body?.paperSummaryContext, 12000);
      const paperText = sanitizeString(req.body?.paperText, 60000);
      const pdfBase64 = typeof req.body?.pdfBase64 === 'string' ? req.body.pdfBase64 : '';

      if (!question) {
        res.status(400).json({ error: 'Please ask a question about the paper.' });
        return;
      }

      const promptText = `Answer the student's question about the research paper "${paperTitle}".
Clearly distinguish:
1) **What the Paper Explicitly States** (direct evidence, numbers, or "Not specified in provided paper excerpt")
2) **AI Interpretation & Intuition** (clear explanation for an AI engineering student)

Paper Context:
${paperSummaryContext}
${paperText ? `\nFull/Excerpt Text:\n${paperText}` : ''}

Student Question: ${question}`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText,
        pdfBase64: pdfBase64 || undefined,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answerMarkdown: { type: Type.STRING },
            groundedInPaper: { type: Type.BOOLEAN },
          },
          required: ['answerMarkdown', 'groundedInPaper'],
        },
        jsonFieldGuide: `{
  "answerMarkdown": "string",
  "groundedInPaper": boolean
}`,
      });

      res.json({
        answerMarkdown: sanitizeString(result.data.answerMarkdown, 8000),
        groundedInPaper: Boolean(result.data.groundedInPaper),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Research Q&A failed');
    }
  });

  app.post('/api/projects/mentor', async (req: Request, res: Response) => {
    try {
      const projectTitle = sanitizeString(req.body?.projectTitle, 180);
      const projectGoal = sanitizeString(req.body?.projectGoal, 800);
      const architecture = sanitizeString(req.body?.architecture, 800);
      const requirements = Array.isArray(req.body?.requirements) ? req.body.requirements : [];
      const helpLevel = sanitizeString(req.body?.helpLevel, 32) || 'hint';
      const userPrompt = sanitizeString(req.body?.userPrompt, 4000);
      const userCodeOrNotes = sanitizeString(req.body?.userCodeOrNotes, 12000);

      if (!projectTitle || !userPrompt) {
        res.status(400).json({ error: 'Project context and question are required.' });
        return;
      }

      const tierGuides: Record<string, string> = {
        hint: 'Help Level 1 (Hint Only): Give a directional nudge and next debugging/build question. Do NOT write code.',
        concept:
          'Help Level 2 (Concept Explanation): Explain the core engineering concept and architecture pattern needed here.',
        pseudocode:
          'Help Level 3 (Pseudocode Blueprint): Provide structured pseudocode and data flow without full implementation syntax.',
        code_review:
          'Help Level 4 (Code Review): Review the student notes/code for bugs, edge cases, architecture cleanliness, security, and testing.',
        partial_code:
          'Help Level 5 (Partial Code Skeleton): Provide a clean partial code scaffold with TODOs for key logic.',
        full_solution:
          'Help Level 6 (Full Reference Solution): Provide production-grade complete code, README checklist, and verification tests.',
      };

      const promptText = `You are a Senior AI Project Mentor guiding the student on "${projectTitle}".
Goal: ${projectGoal}
Architecture: ${architecture}
Requirements: ${JSON.stringify(requirements)}

Selected Assistance Tier: ${tierGuides[helpLevel] || tierGuides.hint}

Student Work / Notes / Code:
${userCodeOrNotes || '(None provided yet)'}

Student Request:
${userPrompt}`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            guidanceMarkdown: { type: Type.STRING },
            nextActionItem: { type: Type.STRING },
            portfolioTip: { type: Type.STRING },
          },
          required: ['guidanceMarkdown', 'nextActionItem', 'portfolioTip'],
        },
        jsonFieldGuide: `{
  "guidanceMarkdown": "string",
  "nextActionItem": "string",
  "portfolioTip": "string"
}`,
      });

      res.json({
        guidanceMarkdown: sanitizeString(result.data.guidanceMarkdown, 10000),
        nextActionItem: sanitizeString(result.data.nextActionItem, 600),
        portfolioTip: sanitizeString(result.data.portfolioTip, 600),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Project mentor request failed');
    }
  });

  app.post('/api/career/interview', async (req: Request, res: Response) => {
    try {
      const track = sanitizeString(req.body?.track, 80);
      if (!track) {
        res.status(400).json({ error: 'Interview track is required.' });
        return;
      }
      const difficulty = sanitizeString(req.body?.difficulty, 40) || 'Junior-to-Mid AI Engineer';
      const currentQuestion = sanitizeString(req.body?.currentQuestion, 2000);
      const userAnswer = sanitizeString(req.body?.userAnswer, 6000);
      const resumeOrGithubText = sanitizeString(req.body?.resumeOrGithubText, 12000);
      const turnHistory = Array.isArray(req.body?.turnHistory) ? req.body.turnHistory.slice(-8) : [];
      const learnerProfile = sanitizeString(req.body?.learnerProfile, 800);

      const isEvaluating = Boolean(currentQuestion && userAnswer);

      const promptText = isEvaluating
        ? `You are a rigorous yet fair Senior AI Engineering Interviewer conducting a 1-question-at-a-time "${track}" interview (${difficulty}).
Candidate Context: ${learnerProfile}
${resumeOrGithubText ? `Submitted Resume/GitHub Context:\n${resumeOrGithubText}\n` : ''}
Question Asked: "${currentQuestion}"
Candidate Answer: "${userAnswer}"

Evaluate the candidate strictly and honestly:
- technicalAccuracyScore (0-100)
- reasoningScore (0-100)
- missingKnowledge: array of 0-4 specific gaps revealed
- feedbackMarkdown: detailed critique of strengths and flaws
- idealAnswerMarkdown: concise, staff-level model answer
- followUpQuestion: ONE sharp next question (either probing deeper on a gap or advancing the interview). Never ask multiple unrelated questions at once.`
        : `You are a rigorous Senior AI Engineering Interviewer starting a 1-question-at-a-time "${track}" session (${difficulty}).
Candidate Context: ${learnerProfile}
${resumeOrGithubText ? `Submitted Resume/GitHub/Project Context:\n${resumeOrGithubText}\n` : ''}
Previous Questions in Session: ${JSON.stringify(turnHistory)}

Ask ONE crisp, realistic technical or portfolio question tailored to "${track}". If track is Resume Review or GitHub Portfolio Review and resumeOrGithubText was provided, critique what's shown briefly in feedbackMarkdown and ask ONE targeted probe question.`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            technicalAccuracyScore: { type: Type.INTEGER },
            reasoningScore: { type: Type.INTEGER },
            missingKnowledge: { type: Type.ARRAY, items: { type: Type.STRING } },
            feedbackMarkdown: { type: Type.STRING },
            idealAnswerMarkdown: { type: Type.STRING },
            followUpQuestion: { type: Type.STRING },
          },
          required: [
            'technicalAccuracyScore',
            'reasoningScore',
            'missingKnowledge',
            'feedbackMarkdown',
            'idealAnswerMarkdown',
            'followUpQuestion',
          ],
        },
        jsonFieldGuide: `{
  "technicalAccuracyScore": number (0-100 integer),
  "reasoningScore": number (0-100 integer),
  "missingKnowledge": ["string"],
  "feedbackMarkdown": "string",
  "idealAnswerMarkdown": "string",
  "followUpQuestion": "string"
}`,
      });

      const parsed = result.data;
      res.json({
        technicalAccuracyScore: Math.min(100, Math.max(0, Number(parsed.technicalAccuracyScore || 0))),
        reasoningScore: Math.min(100, Math.max(0, Number(parsed.reasoningScore || 0))),
        missingKnowledge: sanitizeStringArray(parsed.missingKnowledge, 5, 200),
        feedbackMarkdown: sanitizeString(parsed.feedbackMarkdown, 4000),
        idealAnswerMarkdown: sanitizeString(parsed.idealAnswerMarkdown, 4000),
        followUpQuestion: sanitizeString(parsed.followUpQuestion, 1500),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Career simulator error');
    }
  });

  app.post('/api/tutor/revision-session', async (req: Request, res: Response) => {
    try {
      const topicTitle = sanitizeString(req.body?.topicTitle, 160);
      const userAnswer = sanitizeString(req.body?.userAnswer, 4000);
      const promptQuestion = sanitizeString(req.body?.promptQuestion, 1000);
      const recallMode = sanitizeString(req.body?.recallMode, 32) || 'concept';

      if (!topicTitle) {
        res.status(400).json({ error: 'Topic title is required.' });
        return;
      }

      const modeHint =
        recallMode === 'coding'
          ? 'Ask a short Python/AI coding recall challenge (e.g., write a 4-8 line function or fix a bug from memory).'
          : 'Ask a crisp conceptual active-recall question.';

      const instruction = userAnswer
        ? `Evaluate the student's active-recall explanation/code for "${topicTitle}" in response to: "${promptQuestion}".
Student Answer: "${userAnswer}"
Give an encouraging assessment, score understanding from 0 to 100, point out any missing nuance, and give a crisp 2-sentence model answer.`
        : `Create one concise active-recall prompt for an AI engineering student revising "${topicTitle}". ${modeHint}`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText: instruction,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            feedback: { type: Type.STRING },
            modelAnswer: { type: Type.STRING },
            understandingScore: { type: Type.INTEGER },
          },
          required: ['question', 'feedback', 'modelAnswer', 'understandingScore'],
        },
        jsonFieldGuide: `{
  "question": "string",
  "feedback": "string",
  "modelAnswer": "string",
  "understandingScore": number (0-100 integer)
}`,
      });

      const parsed = result.data;
      res.json({
        question: sanitizeString(parsed.question, 1000),
        feedback: sanitizeString(parsed.feedback, 2000),
        modelAnswer: sanitizeString(parsed.modelAnswer, 1500),
        understandingScore: Math.min(100, Math.max(0, Number(parsed.understandingScore || 0))),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Revision session error');
    }
  });

  app.post('/api/materials/generate', async (req: Request, res: Response) => {
    try {
      const title = sanitizeString(req.body?.title, 200) || 'Study Material';
      const subtitle = sanitizeString(req.body?.subtitle, 240);
      const scope = sanitizeString(req.body?.scope, 40) || 'lesson';
      const materialTypes = Array.isArray(req.body?.materialTypes) ? req.body.materialTypes.slice(0, 10) : ['complete_study_notes'];
      const depth = sanitizeString(req.body?.depth, 32) || 'standard';
      const language = sanitizeString(req.body?.language, 80) || 'English';
      const languageCode = sanitizeString(req.body?.languageCode, 32) || 'en-US';
      const learningLanguageMode = sanitizeString(req.body?.learningLanguageMode, 32) || 'english_only';
      const outputFormat = sanitizeString(req.body?.outputFormat, 40) || 'Structured Markdown';
      const groundedContextText = sanitizeString(req.body?.groundedContextText, 80000);
      const customPrompt = sanitizeString(req.body?.customPrompt, 2000);
      const regenerateSectionTitle = sanitizeString(req.body?.regenerateSectionTitle, 200);
      const currentMarkdown = sanitizeString(req.body?.currentMarkdown, 100000);

      if (regenerateSectionTitle && currentMarkdown) {
        const promptText = `You are editing a specific section of an AI Engineer Academy study document.
Section Title to Regenerate: "${regenerateSectionTitle}"
Language: ${language} (${languageCode}, mode: ${learningLanguageMode})
Existing Document Markdown:\n${currentMarkdown}

Regenerate and expand ONLY the section titled "${regenerateSectionTitle}" to be exceptionally clear, accurate, and rigorous in ${language}. Return the complete updated markdown containing the regenerated section.`;

        const result = await generateStructuredAI<{ contentMarkdown: string }>({
          promptText,
          timeoutMs: 45000,
          executionMode: 'auto',
          responseSchema: {
            type: Type.OBJECT,
            properties: { contentMarkdown: { type: Type.STRING } },
            required: ['contentMarkdown'],
          },
          jsonFieldGuide: `{ "contentMarkdown": "string (complete updated markdown)" }`,
        });

        res.json({
          contentMarkdown: sanitizeString(result.data.contentMarkdown, 120000),
          provider: result.provider,
          fallbackUsed: result.fallbackUsed,
        });
        return;
      }

      if (!groundedContextText) {
        res.status(400).json({ error: 'Grounding context text is required.' });
        return;
      }

      const systemInstruction = `You are the Smart AI Material Generator inside AI Engineer Academy.
Strict Grounding Rule: Use ONLY the provided curriculum text and student notes as source material. Do NOT invent fake external facts or URLs.
Generate a publication-grade, exceptionally structured study document in Markdown matching the requested types (${materialTypes.join(', ')}) at depth "${depth}".
Language: "${language}" (${languageCode}), Mode: "${learningLanguageMode}". Keep all code blocks, formulas, and technical API identifiers intact in standard English syntax while explaining concepts cleanly in the requested language (or paired Bilingual English + ${language} when bilingual).
Format: ${outputFormat}.`;

      const promptText = `Grounded Source Material:\n${groundedContextText}\n\nUser Customization / Request: ${customPrompt || 'Generate complete study material.'}`;

      const result = await generateStructuredAI<{ title: string; subtitle: string; contentMarkdown: string }>({
        systemInstruction,
        promptText,
        timeoutMs: 60000,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            contentMarkdown: { type: Type.STRING },
          },
          required: ['title', 'subtitle', 'contentMarkdown'],
        },
        jsonFieldGuide: `{
  "title": "string",
  "subtitle": "string",
  "contentMarkdown": "string (rich markdown)"
}`,
      });

      res.json({
        title: sanitizeString(result.data.title, 200) || title,
        subtitle: sanitizeString(result.data.subtitle, 240) || subtitle,
        contentMarkdown: sanitizeString(result.data.contentMarkdown, 120000),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Material generation failed');
    }
  });

  app.post('/api/notes/ai-action', async (req: Request, res: Response) => {
    try {
      const actionId = sanitizeString(req.body?.actionId, 64) || 'improve';
      const noteTitle = sanitizeString(req.body?.noteTitle, 180) || 'Note';
      const noteContent = sanitizeString(req.body?.noteContent, 40000);
      const linkedLessonContext = sanitizeString(req.body?.linkedLessonContext, 6000);
      const targetLanguageCode = sanitizeString(req.body?.targetLanguageCode, 32) || 'ta-IN';
      const targetLanguageName = sanitizeString(req.body?.targetLanguageName, 80) || 'Tamil (தமிழ்)';

      if (!noteContent) {
        res.status(400).json({ error: 'Note content is required.' });
        return;
      }

      const actionInstructions: Record<string, string> = {
        improve: 'Improve clarity, flow, formatting, and technical precision while preserving core facts.',
        simplify: 'Rewrite the note in ultra-simple, beginner-friendly terms with intuitive analogies.',
        expand: 'Expand on the note by adding architectural details, edge cases, and engineering context.',
        summarize: 'Condense the note into crisp, high-yield bullet points and key takeaways.',
        beginner: 'Explain like an absolute beginner with zero prior jargon.',
        add_examples: 'Add concrete code examples and numerical walkthroughs.',
        add_code: 'Add clean, runnable Python/AI code snippets demonstrating the concept.',
        practice_questions: 'Generate 3 targeted practice questions based on this note.',
        mcqs: 'Generate 3 multiple-choice questions with options, correct answer, and explanations.',
        flashcards: 'Format the note into crisp Q&A flashcards.',
        fix_errors: 'Review for technical accuracy, logic flaws, or misconceptions and fix them.',
        organize_headings: 'Reorganize into clear hierarchical markdown headings (#, ##, ###).',
        revision_notes: 'Convert into high-yield active-recall revision bullet points.',
        exam_answers: 'Convert into rigorous staff-level exam or interview answers.',
        translate_ta: 'Translate the note accurately into natural Tamil (தமிழ்), preserving markdown headings, code blocks, and standard technical terms in English alongside Tamil explanations.',
        translate_en: 'Translate the note cleanly into clear technical English while preserving markdown formatting and code blocks.',
        convert_bilingual: 'Convert the note into a Bilingual English + Tamil (தமிழ்) study guide where each key concept and explanation is clearly presented in English paired with natural Tamil, keeping all code blocks intact.',
        translate_target: `Translate the note accurately into ${targetLanguageName} (${targetLanguageCode}), preserving markdown formatting, code blocks, formulas, and standard technical identifiers.`,
      };

      const instruction = actionInstructions[actionId] || actionInstructions.improve;

      const promptText = `Perform the following AI action on the student note "${noteTitle}":
Action: ${actionId} — ${instruction}

${linkedLessonContext ? `Linked Lesson Context:\n${linkedLessonContext}\n` : ''}

Original Note Content:\n${noteContent}

Return:
- actionTitle: short title for the modified note
- proposedMarkdown: the newly edited/expanded markdown
- changeSummary: 1-2 sentence description of what was changed or added`;

      const result = await generateStructuredAI<{ actionTitle: string; proposedMarkdown: string; changeSummary: string }>({
        promptText,
        timeoutMs: 45000,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            actionTitle: { type: Type.STRING },
            proposedMarkdown: { type: Type.STRING },
            changeSummary: { type: Type.STRING },
          },
          required: ['actionTitle', 'proposedMarkdown', 'changeSummary'],
        },
        jsonFieldGuide: `{
  "actionTitle": "string",
  "proposedMarkdown": "string",
  "changeSummary": "string"
}`,
      });

      res.json({
        actionTitle: sanitizeString(result.data.actionTitle, 180) || noteTitle,
        proposedMarkdown: sanitizeString(result.data.proposedMarkdown, 50000),
        changeSummary: sanitizeString(result.data.changeSummary, 300),
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'AI note action failed');
    }
  });

  app.post('/api/future-tech/assistant', async (req: Request, res: Response) => {
    try {
      const techTitle = sanitizeString(req.body?.techTitle, 180);
      const categoryTitle = sanitizeString(req.body?.categoryTitle, 160);
      const radarStatus = sanitizeString(req.body?.radarStatus, 80);
      const whatItIs = sanitizeString(req.body?.whatItIs, 2000);
      const howItWorks = sanitizeString(req.body?.howItWorks, 2500);
      const actionMode = sanitizeString(req.body?.actionMode, 40) || 'ask';
      const userPrompt = sanitizeString(req.body?.userPrompt, 6000);
      const compareTargetTitle = sanitizeString(req.body?.compareTargetTitle, 180);
      const codeSnippet = sanitizeString(req.body?.codeSnippet, 8000);
      const learnerLevel = sanitizeString(req.body?.learnerLevel, 60) || 'intermediate';
      const userNotes = sanitizeString(req.body?.userNotes, 2000);

      if (!techTitle) {
        res.status(400).json({ error: 'Technology title is required.' });
        return;
      }

      const modeDirectives: Record<string, string> = {
        ask: 'Answer the student’s specific question clearly, accurately, and practically with concrete engineering intuition.',
        simplify: 'Explain this technology using crystal-clear beginner analogies and everyday mental models without dropping technical honesty.',
        compare: `Provide an honest engineering comparison between "${techTitle}" and "${compareTargetTitle || 'traditional Transformer/baseline architectures'}" covering latency, cost, trade-offs, and when to choose each.`,
        generate_code: 'Provide a clean, minimal, runnable Python or TypeScript example with clear comments explaining every critical line and real library caveats.',
        debug_exercise: 'Inspect the learner’s exercise prompt/code attempt, pinpoint flaws or edge cases gently, and give an improved working implementation.',
        project_guidance: 'Break down the practical implementation plan, folder structure, testing checks, and portfolio documentation tips for building with this technology.',
      };

      const directive = modeDirectives[actionMode] || modeDirectives.ask;

      const systemInstruction = `You are the Future Technologies Engineering Mentor inside AI Engineer Academy.
Strict Honesty Rules:
- Only cite real capabilities, benchmarks, and architectural tradeoffs. Never invent fake benchmark numbers or pretend unattached runtimes ran.
- Tailor explanations to learner level: ${learnerLevel}.
- Return crisp structured Markdown (headings, bullets, fenced code blocks when helpful).`;

      const promptText = `Technology: ${techTitle}
Category: ${categoryTitle}
Radar Status: ${radarStatus}
Overview: ${whatItIs}
How It Works: ${howItWorks}
${userNotes ? `Student Notes: ${userNotes}\n` : ''}
${codeSnippet ? `Code / Exercise Attempt:\n\`\`\`\n${codeSnippet}\n\`\`\`\n` : ''}

Requested Mode (${actionMode}): ${directive}
User Question / Request: ${userPrompt || 'Provide a clear guided walkthrough tailored to this mode.'}

Return:
- replyMarkdown: thorough, well-formatted Markdown response
- keyTakeaways: 3 concise bullet takeaways
- suggestedNextAction: 1 concrete next study or coding step`;

      const result = await generateStructuredAI<{
        replyMarkdown: string;
        keyTakeaways: string[];
        suggestedNextAction: string;
      }>({
        systemInstruction,
        promptText,
        timeoutMs: 45000,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyMarkdown: { type: Type.STRING },
            keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedNextAction: { type: Type.STRING },
          },
          required: ['replyMarkdown', 'keyTakeaways', 'suggestedNextAction'],
        },
        jsonFieldGuide: `{
  "replyMarkdown": "string",
  "keyTakeaways": ["string"],
  "suggestedNextAction": "string"
}`,
      });

      res.json({
        replyMarkdown: sanitizeString(result.data.replyMarkdown, 40000),
        keyTakeaways: sanitizeStringArray(result.data.keyTakeaways, 5, 240),
        suggestedNextAction: sanitizeString(result.data.suggestedNextAction, 300),
        provider: result.provider,
        model: result.model,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Future Tech assistant failed');
    }
  });

  app.post('/api/future-tech/playground-run', async (req: Request, res: Response) => {
    try {
      const playgroundType = sanitizeString(req.body?.playgroundType, 48);
      const userPrompt = sanitizeString(req.body?.userPrompt, 6000);
      const systemPrompt = sanitizeString(req.body?.systemPrompt, 4000);
      const temperature = Math.min(1.5, Math.max(0, Number(req.body?.temperature ?? 0.3)));
      const techContext = sanitizeString(req.body?.techContext, 1500);
      const imageAttachment = req.body?.imageAttachment || null;

      if (!userPrompt && !imageAttachment) {
        res.status(400).json({ error: 'Please enter a prompt or upload an image for the playground.' });
        return;
      }

      const startTime = Date.now();

      if (playgroundType === 'agent_builder') {
        // Real bounded ReAct loop (up to 3 steps) with deterministic server-side tools
        const safeEvalMath = (expr: string): string => {
          const cleaned = expr.replace(/[^0-9+\-*/().\s%]/g, '').trim();
          if (!cleaned || cleaned.length > 80) return 'Error: only basic arithmetic digits and +-*/().% allowed.';
          try {
            const val = Function(`"use strict"; return (${cleaned});`)();
            if (typeof val !== 'number' || !Number.isFinite(val)) return 'Error: result is not finite.';
            return String(val);
          } catch {
            return 'Error: invalid arithmetic expression.';
          }
        };

        const docFacts: Record<string, string> = {
          react: 'ReAct loops interleave Thought, schema-validated Tool Call, and real Observation up to max_steps.',
          mcp: 'MCP uses JSON-RPC 2.0 over stdio or Streamable HTTP with tools/list, resources/read, and prompts/get.',
          rag: 'Hybrid RAG blends BM25 keyword scores with dense vector cosine similarity via Reciprocal Rank Fusion (RRF).',
          quantization: 'AWQ/GGUF compress weights to 4-bit (~4x VRAM savings) while preserving salient activation channels.',
          vllm: 'PagedAttention partitions KV cache into fixed non-contiguous VRAM blocks mapped via block tables.',
        };

        const steps: { stepNumber: number; thought: string; toolName: string; toolArgs: string; observation: string }[] = [];
        let workingTranscript = `User Goal: ${userPrompt}\n\nAvailable Deterministic Server Tools:\n1. calc(expression: string) — evaluates exact arithmetic\n2. spec_lookup(keyword: string) — returns verified architectural fact for react, mcp, rag, quantization, or vllm\n3. finish(answer: string) — completes the agent loop with final answer`;

        let finalAnswer = '';
        let lastProvider = 'gemini';
        let lastModel = '';

        for (let step = 1; step <= 3; step++) {
          const decision = await generateStructuredAI<{
            thought: string;
            toolName: 'calc' | 'spec_lookup' | 'finish';
            toolArg: string;
          }>({
            systemInstruction:
              'You are a bounded ReAct agent controller running inside a real server loop. Pick ONE tool per step. Call `calc` for math or `spec_lookup` for architecture facts before calling `finish`.',
            promptText: `${workingTranscript}\n\nCurrent Step: ${step}/3. Decide next action.`,
            temperature: 0.1,
            timeoutMs: 25000,
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                thought: { type: Type.STRING },
                toolName: { type: Type.STRING },
                toolArg: { type: Type.STRING },
              },
              required: ['thought', 'toolName', 'toolArg'],
            },
            jsonFieldGuide: `{ "thought": "string", "toolName": "calc | spec_lookup | finish", "toolArg": "string" }`,
          });

          lastProvider = decision.provider;
          lastModel = decision.model;

          const tool = decision.data.toolName;
          const arg = sanitizeString(decision.data.toolArg, 2000);

          if (tool === 'finish' || step === 3) {
            finalAnswer = tool === 'finish' ? arg : `Completed after tool verification: ${arg}`;
            steps.push({
              stepNumber: step,
              thought: sanitizeString(decision.data.thought, 600),
              toolName: tool === 'finish' ? 'finish' : tool,
              toolArgs: arg,
              observation: tool === 'finish' ? 'Final response emitted.' : (tool === 'calc' ? safeEvalMath(arg) : (docFacts[arg.toLowerCase()] || 'No exact keyword entry.')),
            });
            if (tool !== 'finish') {
              finalAnswer = `${steps[steps.length - 1].observation}`;
            }
            break;
          }

          let observation = '';
          if (tool === 'calc') {
            observation = safeEvalMath(arg);
          } else if (tool === 'spec_lookup') {
            const key = Object.keys(docFacts).find((k) => arg.toLowerCase().includes(k));
            observation = key ? docFacts[key] : 'Available keys: react, mcp, rag, quantization, vllm.';
          } else {
            observation = `Unknown tool "${tool}". Only calc, spec_lookup, finish are allowlisted.`;
          }

          steps.push({
            stepNumber: step,
            thought: sanitizeString(decision.data.thought, 600),
            toolName: tool,
            toolArgs: arg,
            observation,
          });
          workingTranscript += `\nStep ${step} Thought: ${decision.data.thought}\nAction: ${tool}("${arg}")\nObservation: ${observation}`;
        }

        res.json({
          mode: 'agent_builder',
          finalAnswer: finalAnswer || steps[steps.length - 1]?.observation || 'Agent loop finished.',
          steps,
          latencyMs: Date.now() - startTime,
          provider: lastProvider,
          model: lastModel,
        });
        return;
      }

      if (playgroundType === 'model_compare') {
        const t0A = Date.now();
        const t0B = Date.now();
        const [resA, resB] = await Promise.all([
          generateStructuredAI<{ answer: string }>({
            systemInstruction: systemPrompt || 'Answer directly and concisely without unnecessary preamble.',
            promptText: userPrompt,
            temperature: 0.1,
            timeoutMs: 35000,
            responseSchema: {
              type: Type.OBJECT,
              properties: { answer: { type: Type.STRING } },
              required: ['answer'],
            },
            jsonFieldGuide: `{ "answer": "string" }`,
          }).then((r) => ({ ...r, latencyMs: Date.now() - t0A })),
          generateStructuredAI<{ reasoningTrace: string; answer: string }>({
            systemInstruction:
              (systemPrompt ? `${systemPrompt}\n` : '') +
              'Perform explicit step-by-step verification and edge-case analysis before giving your final engineering answer.',
            promptText: `${userPrompt}\n\nFirst show your structured reasoning steps, then give a crisp verified answer.`,
            temperature: Math.min(0.8, Math.max(0.2, temperature)),
            timeoutMs: 35000,
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reasoningTrace: { type: Type.STRING },
                answer: { type: Type.STRING },
              },
              required: ['reasoningTrace', 'answer'],
            },
            jsonFieldGuide: `{ "reasoningTrace": "string", "answer": "string" }`,
          }).then((r) => ({ ...r, latencyMs: Date.now() - t0B })),
        ]);

        res.json({
          mode: 'model_compare',
          variantA: {
            label: `Fast Direct Baseline (${resA.provider})`,
            latencyMs: resA.latencyMs,
            output: sanitizeString(resA.data.answer, 12000),
          },
          variantB: {
            label: `Structured Reasoning (${resB.provider})`,
            latencyMs: resB.latencyMs,
            reasoningTrace: sanitizeString(resB.data.reasoningTrace, 8000),
            output: sanitizeString(resB.data.answer, 12000),
          },
          latencyMs: Date.now() - startTime,
          provider: resB.provider,
          model: resB.model,
        });
        return;
      }

      if (playgroundType === 'multi_agent') {
        const stages: { agentRole: string; summary: string; outputMarkdown: string; latencyMs: number }[] = [];

        const s1Start = Date.now();
        const planner = await generateStructuredAI<{ summary: string; planMarkdown: string }>({
          systemInstruction: 'You are Agent 1 (System Planner). Decompose the task into architecture modules, risks, and clear acceptance criteria.',
          promptText: `Task: ${userPrompt}\n${techContext ? `Context: ${techContext}` : ''}`,
          temperature: 0.2,
          timeoutMs: 30000,
          responseSchema: {
            type: Type.OBJECT,
            properties: { summary: { type: Type.STRING }, planMarkdown: { type: Type.STRING } },
            required: ['summary', 'planMarkdown'],
          },
          jsonFieldGuide: `{ "summary": "string", "planMarkdown": "string" }`,
        });
        stages.push({
          agentRole: '1. Architect Planner',
          summary: sanitizeString(planner.data.summary, 200),
          outputMarkdown: sanitizeString(planner.data.planMarkdown, 8000),
          latencyMs: Date.now() - s1Start,
        });

        const s2Start = Date.now();
        const builder = await generateStructuredAI<{ summary: string; buildMarkdown: string }>({
          systemInstruction: 'You are Agent 2 (Implementation Builder). Turn the Planner spec into concrete code/steps.',
          promptText: `Original Task: ${userPrompt}\n\nPlanner Spec:\n${planner.data.planMarkdown}`,
          temperature: 0.2,
          timeoutMs: 30000,
          responseSchema: {
            type: Type.OBJECT,
            properties: { summary: { type: Type.STRING }, buildMarkdown: { type: Type.STRING } },
            required: ['summary', 'buildMarkdown'],
          },
          jsonFieldGuide: `{ "summary": "string", "buildMarkdown": "string" }`,
        });
        stages.push({
          agentRole: '2. Implementation Builder',
          summary: sanitizeString(builder.data.summary, 200),
          outputMarkdown: sanitizeString(builder.data.buildMarkdown, 8000),
          latencyMs: Date.now() - s2Start,
        });

        const s3Start = Date.now();
        const critic = await generateStructuredAI<{ summary: string; finalSynthesis: string }>({
          systemInstruction: 'You are Agent 3 (Security & QA Critic). Identify edge cases or flaws in the Builder output and produce the hardened final deliverable.',
          promptText: `Original Task: ${userPrompt}\n\nBuilder Output:\n${builder.data.buildMarkdown}`,
          temperature: 0.2,
          timeoutMs: 30000,
          responseSchema: {
            type: Type.OBJECT,
            properties: { summary: { type: Type.STRING }, finalSynthesis: { type: Type.STRING } },
            required: ['summary', 'finalSynthesis'],
          },
          jsonFieldGuide: `{ "summary": "string", "finalSynthesis": "string" }`,
        });
        stages.push({
          agentRole: '3. QA Critic & Finalizer',
          summary: sanitizeString(critic.data.summary, 200),
          outputMarkdown: sanitizeString(critic.data.finalSynthesis, 10000),
          latencyMs: Date.now() - s3Start,
        });

        res.json({
          mode: 'multi_agent',
          stages,
          finalSynthesis: sanitizeString(critic.data.finalSynthesis, 10000),
          latencyMs: Date.now() - startTime,
          provider: critic.provider,
          model: critic.model,
        });
        return;
      }

      if (playgroundType === 'multimodal_vlm') {
        const result = await generateStructuredAI<{
          analysisMarkdown: string;
          detectedElements: string[];
        }>({
          systemInstruction:
            'You are a Vision-Language Engineering Inspector. Describe only what is genuinely visible in the image (or state clearly if no image was attached) and answer the user’s visual prompt accurately.',
          promptText: userPrompt || 'Analyze the uploaded image structure, key elements, text, and engineering takeaways.',
          imageAttachment:
            imageAttachment && typeof imageAttachment.data === 'string' && typeof imageAttachment.mimeType === 'string'
              ? {
                  mimeType: imageAttachment.mimeType.slice(0, 60),
                  data: imageAttachment.data.slice(0, 8_000_000),
                }
              : null,
          temperature,
          timeoutMs: 45000,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              analysisMarkdown: { type: Type.STRING },
              detectedElements: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['analysisMarkdown', 'detectedElements'],
          },
          jsonFieldGuide: `{ "analysisMarkdown": "string", "detectedElements": ["string"] }`,
        });

        res.json({
          mode: 'multimodal_vlm',
          output: sanitizeString(result.data.analysisMarkdown, 15000),
          detectedElements: sanitizeStringArray(result.data.detectedElements, 12, 120),
          latencyMs: Date.now() - startTime,
          provider: result.provider,
          model: result.model,
        });
        return;
      }

      // Default: prompt_engineering
      const promptRes = await generateStructuredAI<{ output: string }>({
        systemInstruction: systemPrompt || 'Follow the user prompt precisely and concisely.',
        promptText: userPrompt,
        temperature,
        timeoutMs: 35000,
        responseSchema: {
          type: Type.OBJECT,
          properties: { output: { type: Type.STRING } },
          required: ['output'],
        },
        jsonFieldGuide: `{ "output": "string" }`,
      });

      res.json({
        mode: 'prompt_engineering',
        output: sanitizeString(promptRes.data.output, 20000),
        latencyMs: Date.now() - startTime,
        provider: promptRes.provider,
        model: promptRes.model,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Future Tech playground failed');
    }
  });

  // =========================================================================
  // TECHNOLOGY UNIVERSE: ALLOWLISTED LIVE DISCOVERY, RESEARCH & HYDRATION
  // =========================================================================
  const UNIVERSE_ALLOWED_HOSTS = new Set([
    'api.github.com',
    'export.arxiv.org',
    'api.openalex.org',
    'en.wikipedia.org',
  ]);

  const universeCache = new Map<string, { expiresAt: number; payload: unknown }>();
  const UNIVERSE_CACHE_TTL_MS = 15 * 60 * 1000;

  async function safeFetchAllowlisted(urlString: string, accept = 'application/json'): Promise<string> {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'https:' || !UNIVERSE_ALLOWED_HOSTS.has(parsed.hostname)) {
      throw new Error(`Disallowed upstream host: ${parsed.hostname}`);
    }
    const headers: Record<string, string> = {
      Accept: accept,
      'User-Agent': 'TechnologyUniverseAcademy/1.0 (educational-discovery)',
    };
    if (parsed.hostname === 'api.github.com' && process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const resp = await fetch(parsed.toString(), {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) {
      throw new Error(`Upstream ${parsed.hostname} returned HTTP ${resp.status}`);
    }
    return await resp.text();
  }

  function decodeXmlEntities(str: string): string {
    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function reconstructOpenAlexAbstract(invertedIndex: Record<string, number[]> | null | undefined): string {
    if (!invertedIndex || typeof invertedIndex !== 'object') return '';
    const words: string[] = [];
    for (const [word, positions] of Object.entries(invertedIndex)) {
      if (!Array.isArray(positions)) continue;
      for (const pos of positions) {
        if (typeof pos === 'number' && pos >= 0 && pos < 450) {
          words[pos] = word;
        }
      }
    }
    return words.filter(Boolean).join(' ').slice(0, 1200);
  }

  function parseArxivAtomEntries(xmlText: string) {
    const entries: {
      id: string;
      title: string;
      summary: string;
      publishedDate: string;
      authors: string[];
      url: string;
      pdfUrl?: string;
      categories: string[];
    }[] = [];

    const entryMatches = xmlText.match(/<entry>[\s\S]*?<\/entry>/g) || [];
    for (const block of entryMatches.slice(0, 12)) {
      const idMatch = block.match(/<id>([\s\S]*?)<\/id>/);
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
      const summaryMatch = block.match(/<summary>([\s\S]*?)<\/summary>/);
      const pubMatch = block.match(/<published>([\s\S]*?)<\/published>/);
      const authorMatches = [...block.matchAll(/<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g)];
      const catMatches = [...block.matchAll(/<category[^>]*term="([^"]+)"/g)];
      const pdfMatch = block.match(/<link[^>]*title="pdf"[^>]*href="([^"]+)"/);

      const rawUrl = decodeXmlEntities(idMatch?.[1] || '');
      const title = decodeXmlEntities(titleMatch?.[1] || '');
      if (!title || !rawUrl) continue;

      entries.push({
        id: `arxiv_${rawUrl.split('/').pop() || Math.random().toString(36).slice(2, 8)}`,
        title,
        summary: decodeXmlEntities(summaryMatch?.[1] || '').slice(0, 900),
        publishedDate: (pubMatch?.[1] || '').slice(0, 10),
        authors: authorMatches.map((m) => decodeXmlEntities(m[1])).slice(0, 5),
        url: rawUrl.replace('http://', 'https://'),
        pdfUrl: pdfMatch?.[1]?.replace('http://', 'https://') || undefined,
        categories: catMatches.map((m) => m[1]).slice(0, 5),
      });
    }
    return entries;
  }

  app.get('/api/universe/discover', async (req: Request, res: Response) => {
    try {
      const rawQ = sanitizeString(req.query.q, 120) || 'artificial intelligence robotics quantum';
      const domain = sanitizeString(req.query.domain, 80);
      const sourceFilter = sanitizeString(req.query.source, 24) || 'all';
      const forceRefresh = req.query.refresh === 'true';

      const cacheKey = `discover:${rawQ}:${domain}:${sourceFilter}`;
      const cached = universeCache.get(cacheKey);
      if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
        res.json(cached.payload);
        return;
      }

      const searchTerms = domain ? `${rawQ} ${domain.replace(/-/g, ' ')}`.trim() : rawQ;
      const warnings: string[] = [];

      const runGitHub = sourceFilter === 'all' || sourceFilter === 'github';
      const runArxiv = sourceFilter === 'all' || sourceFilter === 'arxiv';
      const runOpenAlex = sourceFilter === 'all' || sourceFilter === 'openalex';

      const [ghRes, arxivRes, oaRes] = await Promise.allSettled([
        runGitHub
          ? safeFetchAllowlisted(
              `https://api.github.com/search/repositories?q=${encodeURIComponent(searchTerms)}&sort=stars&order=desc&per_page=8`,
              'application/vnd.github+json'
            ).then((txt) => JSON.parse(txt))
          : Promise.resolve(null),
        runArxiv
          ? safeFetchAllowlisted(
              `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(searchTerms)}&sortBy=submittedDate&sortOrder=descending&max_results=8`,
              'application/atom+xml'
            ).then(parseArxivAtomEntries)
          : Promise.resolve(null),
        runOpenAlex
          ? safeFetchAllowlisted(
              `https://api.openalex.org/works?search=${encodeURIComponent(searchTerms)}&sort=publication_date:desc&per_page=8`
            ).then((txt) => JSON.parse(txt))
          : Promise.resolve(null),
      ]);

      const items: {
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
      }[] = [];

      if (ghRes.status === 'fulfilled' && ghRes.value?.items) {
        for (const repo of ghRes.value.items) {
          if (!repo?.full_name || !repo?.html_url) continue;
          items.push({
            id: `gh_${repo.id}`,
            title: String(repo.full_name),
            source: 'github',
            domainHint: domain || String(repo.language || 'Software / Open Source'),
            summary: sanitizeString(repo.description, 400) || 'Open-source engineering repository.',
            publishedOrUpdated: String(repo.pushed_at || repo.updated_at || '').slice(0, 10),
            url: String(repo.html_url),
            authorsOrOwner: String(repo.owner?.login || 'github'),
            metricLabel: `${Number(repo.stargazers_count || 0).toLocaleString()} stars`,
            tags: Array.isArray(repo.topics) ? repo.topics.slice(0, 4) : repo.language ? [String(repo.language)] : [],
          });
        }
      } else if (runGitHub && ghRes.status === 'rejected') {
        warnings.push(`GitHub search unavailable right now (${ghRes.reason?.message || 'rate limit'}).`);
      }

      if (arxivRes.status === 'fulfilled' && Array.isArray(arxivRes.value)) {
        for (const entry of arxivRes.value) {
          items.push({
            id: entry.id,
            title: entry.title,
            source: 'arxiv',
            domainHint: domain || entry.categories[0] || 'arXiv Preprint',
            summary: entry.summary,
            publishedOrUpdated: entry.publishedDate,
            url: entry.url,
            authorsOrOwner: entry.authors.join(', ') || 'arXiv Authors',
            metricLabel: entry.categories[0] || 'Preprint',
            tags: entry.categories.slice(0, 3),
          });
        }
      } else if (runArxiv && arxivRes.status === 'rejected') {
        warnings.push(`arXiv API unavailable (${arxivRes.reason?.message || 'timeout'}).`);
      }

      if (oaRes.status === 'fulfilled' && Array.isArray(oaRes.value?.results)) {
        for (const work of oaRes.value.results) {
          if (!work?.title) continue;
          const workUrl =
            work?.primary_location?.landing_page_url ||
            (work?.doi ? `https://doi.org/${String(work.doi).replace(/^https?:\/\/doi\.org\//, '')}` : '') ||
            String(work.id || '');
          const authors = Array.isArray(work.authorships)
            ? work.authorships
                .slice(0, 3)
                .map((a: { author?: { display_name?: string } }) => a?.author?.display_name)
                .filter(Boolean)
                .join(', ')
            : 'Researchers';
          const abstractText = reconstructOpenAlexAbstract(work.abstract_inverted_index);
          items.push({
            id: `oa_${String(work.id || '').split('/').pop()}`,
            title: sanitizeString(work.title, 260),
            source: 'openalex',
            domainHint: domain || work?.primary_topic?.domain?.display_name || 'Scientific Literature',
            summary: abstractText || `Published in ${work?.primary_location?.source?.display_name || 'peer-reviewed index'}.`,
            publishedOrUpdated: String(work.publication_date || work.publication_year || ''),
            url: workUrl,
            authorsOrOwner: authors || 'OpenAlex Authors',
            metricLabel: `${Number(work.cited_by_count || 0)} citations`,
            tags: Array.isArray(work.concepts)
              ? work.concepts.slice(0, 3).map((c: { display_name?: string }) => String(c.display_name || '')).filter(Boolean)
              : [],
          });
        }
      } else if (runOpenAlex && oaRes.status === 'rejected') {
        warnings.push(`OpenAlex API unavailable (${oaRes.reason?.message || 'timeout'}).`);
      }

      const payload = {
        items,
        warnings,
        fetchedAt: new Date().toISOString(),
      };
      if (items.length > 0) {
        universeCache.set(cacheKey, { expiresAt: Date.now() + UNIVERSE_CACHE_TTL_MS, payload });
      }
      res.json(payload);
    } catch (err: unknown) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Discovery fetch failed' });
    }
  });

  app.get('/api/universe/research', async (req: Request, res: Response) => {
    try {
      const rawQ = sanitizeString(req.query.q, 140) || 'machine learning robotics quantum';
      const domain = sanitizeString(req.query.domain, 80);
      const forceRefresh = req.query.refresh === 'true';

      const cacheKey = `research:${rawQ}:${domain}`;
      const cached = universeCache.get(cacheKey);
      if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
        res.json(cached.payload);
        return;
      }

      const queryStr = domain ? `${rawQ} ${domain.replace(/-/g, ' ')}`.trim() : rawQ;
      const warnings: string[] = [];

      const [arxivRes, oaRes] = await Promise.allSettled([
        safeFetchAllowlisted(
          `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(queryStr)}&sortBy=relevance&max_results=10`,
          'application/atom+xml'
        ).then(parseArxivAtomEntries),
        safeFetchAllowlisted(
          `https://api.openalex.org/works?search=${encodeURIComponent(queryStr)}&sort=cited_by_count:desc&per_page=10`
        ).then((txt) => JSON.parse(txt)),
      ]);

      const papers: {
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
      }[] = [];

      if (arxivRes.status === 'fulfilled') {
        for (const e of arxivRes.value) {
          papers.push({
            id: e.id,
            title: e.title,
            source: 'arxiv',
            authors: e.authors,
            publishedDate: e.publishedDate,
            summary: e.summary,
            url: e.url,
            pdfUrl: e.pdfUrl,
            categories: e.categories,
            venue: 'arXiv Preprint',
          });
        }
      } else {
        warnings.push(`arXiv query unavailable (${arxivRes.reason?.message || 'error'}).`);
      }

      if (oaRes.status === 'fulfilled' && Array.isArray(oaRes.value?.results)) {
        for (const w of oaRes.value.results) {
          if (!w?.title) continue;
          const url =
            w?.open_access?.oa_url ||
            w?.primary_location?.landing_page_url ||
            (w?.doi ? `https://doi.org/${String(w.doi).replace(/^https?:\/\/doi\.org\//, '')}` : '') ||
            String(w.id || '');
          const authors = Array.isArray(w.authorships)
            ? w.authorships
                .slice(0, 5)
                .map((a: { author?: { display_name?: string } }) => a?.author?.display_name)
                .filter((n: unknown): n is string => typeof n === 'string')
            : [];
          papers.push({
            id: `oa_${String(w.id || '').split('/').pop()}`,
            title: sanitizeString(w.title, 260),
            source: 'openalex',
            authors,
            publishedDate: String(w.publication_date || w.publication_year || ''),
            summary: reconstructOpenAlexAbstract(w.abstract_inverted_index) || 'OpenAlex indexed scholarly work.',
            url,
            pdfUrl: typeof w?.open_access?.oa_url === 'string' ? w.open_access.oa_url : undefined,
            categories: Array.isArray(w.concepts)
              ? w.concepts.slice(0, 4).map((c: { display_name?: string }) => String(c.display_name || '')).filter(Boolean)
              : [],
            citationCount: Number(w.cited_by_count || 0),
            venue: String(w?.primary_location?.source?.display_name || 'Scholarly Index'),
          });
        }
      } else if (oaRes.status === 'rejected') {
        warnings.push(`OpenAlex query unavailable (${oaRes.reason?.message || 'error'}).`);
      }

      const payload = { papers, warnings, fetchedAt: new Date().toISOString() };
      if (papers.length > 0) {
        universeCache.set(cacheKey, { expiresAt: Date.now() + UNIVERSE_CACHE_TTL_MS, payload });
      }
      res.json(payload);
    } catch (err: unknown) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Research search failed' });
    }
  });

  app.post('/api/universe/hydrate-tech', async (req: Request, res: Response) => {
    try {
      const topicTitle = sanitizeString(req.body?.topicTitle, 160);
      const domainId = sanitizeString(req.body?.domainId, 64) || 'emerging-experimental';
      const subcategoryId = sanitizeString(req.body?.subcategoryId, 64) || 'em-neuromorphic';
      const requestedId = sanitizeString(req.body?.techId, 64);

      if (!topicTitle) {
        res.status(400).json({ error: 'Please specify a technology name or topic to research.' });
        return;
      }

      const slugId =
        (requestedId || topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 52)) ||
        `tech-${Date.now()}`;

      const wikiSlug = encodeURIComponent(topicTitle.trim().replace(/\s+/g, '_'));
      const [wikiRes, oaRes] = await Promise.allSettled([
        safeFetchAllowlisted(`https://en.wikipedia.org/api/rest_v1/page/summary/${wikiSlug}`).then((t) => JSON.parse(t)),
        safeFetchAllowlisted(
          `https://api.openalex.org/works?search=${encodeURIComponent(topicTitle)}&sort=cited_by_count:desc&per_page=3`
        ).then((t) => JSON.parse(t)),
      ]);

      const verifiedSources: { title: string; publisher: string; publishedOrUpdated: string; url: string }[] = [];
      let wikiSummary = '';

      if (wikiRes.status === 'fulfilled' && wikiRes.value?.extract) {
        wikiSummary = sanitizeString(wikiRes.value.extract, 1500);
        const wUrl = wikiRes.value?.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${wikiSlug}`;
        verifiedSources.push({
          title: sanitizeString(wikiRes.value.title || topicTitle, 160),
          publisher: 'Wikipedia Summary API',
          publishedOrUpdated: 'Live',
          url: wUrl,
        });
      }

      const paperRefs: { title: string; authorsOrVenue: string; year: string; url: string; claimVsResultNote: string }[] = [];
      if (oaRes.status === 'fulfilled' && Array.isArray(oaRes.value?.results)) {
        for (const w of oaRes.value.results.slice(0, 3)) {
          const url =
            w?.open_access?.oa_url ||
            w?.primary_location?.landing_page_url ||
            (w?.doi ? `https://doi.org/${String(w.doi).replace(/^https?:\/\/doi\.org\//, '')}` : '') ||
            String(w.id || '');
          if (!w?.title || !url) continue;
          verifiedSources.push({
            title: sanitizeString(w.title, 180),
            publisher: String(w?.primary_location?.source?.display_name || 'OpenAlex'),
            publishedOrUpdated: String(w.publication_year || ''),
            url,
          });
          paperRefs.push({
            title: sanitizeString(w.title, 180),
            authorsOrVenue: String(w?.primary_location?.source?.display_name || 'OpenAlex Indexed Work'),
            year: String(w.publication_year || ''),
            url,
            claimVsResultNote: `Cited ${Number(w.cited_by_count || 0)} times; verify abstract and replication bounds independently.`,
          });
        }
      }

      const systemInstruction = `You are a Principal Technology Architect inside the Technology Universe Learning Ecosystem.
Generate an accurate, rigorously structured technical knowledge page for "${topicTitle}" in domain "${domainId}".

GROUNDING RULES (CRITICAL):
- Use ONLY verified facts from your core engineering knowledge and the retrieved sources below.
- Distinguish clearly between established commercial technology, research prototypes, and speculative/theoretical concepts.
- NEVER fabricate fake benchmark scores, fake URLs, or unverified 2026 product announcements.
- Return valid JSON matching the exact schema.`;

      const promptText = `Topic: ${topicTitle}
Target Domain ID: ${domainId}
Retrieved Wikipedia Summary: ${wikiSummary || 'No exact Wikipedia match found.'}
Retrieved OpenAlex References:
${paperRefs.map((p) => `- ${p.title} (${p.year}, ${p.authorsOrVenue})`).join('\n') || 'None returned'}

Generate:
- maturityLevel: one of "established" | "production_ready" | "growing_adoption" | "emerging" | "experimental" | "research_stage"
- implementationStatus: one of "working_product" | "research_prototype" | "theoretical_concept"
- maturitySummary, tagline, simpleExplanation, technicalDefinition, historyAndEvolution, howItWorks, whyItMatters
- architectureNodes (4 items across input/core/store/output layers), flowSteps (4 items)
- importantComponents (3 items), prerequisites (3), skillsGained (4), applications (3), advantages (3), limitations (3)
- careerOpportunities (2), codeExample ({ language, code, explanation })
- stageTitlesAndSummaries: 9 concise module outlines ordered from Introduction -> Fundamentals -> Core concepts -> Technical architecture -> Practical implementation -> Advanced concepts -> Real-world applications -> Expert topics -> Research directions
- projects (2 project outlines: Beginner and Advanced)
- assessment (3 accurate multiple-choice questions with 4 options, correctIndex 0..3, explanation)`;

      const aiRes = await generateStructuredAI<{
        tagline: string;
        maturityLevel: 'established' | 'production_ready' | 'growing_adoption' | 'emerging' | 'experimental' | 'research_stage';
        implementationStatus: 'working_product' | 'research_prototype' | 'theoretical_concept';
        maturitySummary: string;
        simpleExplanation: string;
        technicalDefinition: string;
        historyAndEvolution: string;
        howItWorks: string;
        whyItMatters: string;
        architectureNodes: { id: string; label: string; role: string; layer: 'input' | 'core' | 'store' | 'output' }[];
        flowSteps: string[];
        importantComponents: { name: string; role: string; detail: string }[];
        prerequisites: string[];
        skillsGained: string[];
        applications: string[];
        advantages: string[];
        limitations: string[];
        careerOpportunities: { role: string; focus: string; demandNote: string }[];
        codeExample: { language: string; code: string; explanation: string };
        stageModules: { title: string; summary: string; explanationMarkdown: string; keyConcept: string; exercisePrompt: string }[];
        projects: { level: 'Beginner' | 'Advanced'; title: string; objective: string; architecture: string; steps: string[] }[];
        assessment: { question: string; options: string[]; correctIndex: number; explanation: string }[];
        uncertaintyNotice: string;
      }>({
        systemInstruction,
        promptText,
        timeoutMs: 60000,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tagline: { type: Type.STRING },
            maturityLevel: { type: Type.STRING },
            implementationStatus: { type: Type.STRING },
            maturitySummary: { type: Type.STRING },
            simpleExplanation: { type: Type.STRING },
            technicalDefinition: { type: Type.STRING },
            historyAndEvolution: { type: Type.STRING },
            howItWorks: { type: Type.STRING },
            whyItMatters: { type: Type.STRING },
            architectureNodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  role: { type: Type.STRING },
                  layer: { type: Type.STRING },
                },
                required: ['id', 'label', 'role', 'layer'],
              },
            },
            flowSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            importantComponents: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  detail: { type: Type.STRING },
                },
                required: ['name', 'role', 'detail'],
              },
            },
            prerequisites: { type: Type.ARRAY, items: { type: Type.STRING } },
            skillsGained: { type: Type.ARRAY, items: { type: Type.STRING } },
            applications: { type: Type.ARRAY, items: { type: Type.STRING } },
            advantages: { type: Type.ARRAY, items: { type: Type.STRING } },
            limitations: { type: Type.ARRAY, items: { type: Type.STRING } },
            careerOpportunities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  demandNote: { type: Type.STRING },
                },
                required: ['role', 'focus', 'demandNote'],
              },
            },
            codeExample: {
              type: Type.OBJECT,
              properties: {
                language: { type: Type.STRING },
                code: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['language', 'code', 'explanation'],
            },
            stageModules: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  explanationMarkdown: { type: Type.STRING },
                  keyConcept: { type: Type.STRING },
                  exercisePrompt: { type: Type.STRING },
                },
                required: ['title', 'summary', 'explanationMarkdown', 'keyConcept', 'exercisePrompt'],
              },
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  level: { type: Type.STRING },
                  title: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  architecture: { type: Type.STRING },
                  steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['level', 'title', 'objective', 'architecture', 'steps'],
              },
            },
            assessment: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.NUMBER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
            uncertaintyNotice: { type: Type.STRING },
          },
          required: [
            'tagline',
            'maturityLevel',
            'implementationStatus',
            'maturitySummary',
            'simpleExplanation',
            'technicalDefinition',
            'historyAndEvolution',
            'howItWorks',
            'whyItMatters',
            'architectureNodes',
            'flowSteps',
            'importantComponents',
            'prerequisites',
            'skillsGained',
            'applications',
            'advantages',
            'limitations',
            'careerOpportunities',
            'codeExample',
            'stageModules',
            'projects',
            'assessment',
            'uncertaintyNotice',
          ],
        },
        jsonFieldGuide: `{ "tagline": "string", "maturityLevel": "emerging", "implementationStatus": "working_product", ... }`,
      });

      const d = aiRes.data;
      const stageOrder = [
        'Introduction',
        'Fundamentals',
        'Core concepts',
        'Technical architecture',
        'Practical implementation',
        'Advanced concepts',
        'Real-world applications',
        'Expert topics',
        'Research directions',
      ] as const;

      const stageLevels = [
        'Beginner',
        'Beginner',
        'Intermediate',
        'Intermediate',
        'Intermediate',
        'Advanced',
        'Advanced',
        'Expert',
        'Research',
      ] as const;

      const validMaturity = ['established', 'production_ready', 'growing_adoption', 'emerging', 'experimental', 'research_stage'].includes(
        d.maturityLevel
      )
        ? d.maturityLevel
        : 'emerging';

      const validImpl = ['working_product', 'research_prototype', 'theoretical_concept'].includes(d.implementationStatus)
        ? d.implementationStatus
        : 'research_prototype';

      const hydrated = {
        id: slugId,
        domainId,
        subcategoryId,
        title: topicTitle,
        tagline: sanitizeString(d.tagline, 200),
        maturityLevel: validMaturity,
        implementationStatus: validImpl,
        maturitySummary: sanitizeString(d.maturitySummary, 600),
        lastVerified: new Date().toISOString().slice(0, 10),
        sources:
          verifiedSources.length > 0
            ? verifiedSources
            : [
                {
                  title: `${topicTitle} Scholarly Search`,
                  publisher: 'OpenAlex',
                  publishedOrUpdated: 'Live Index',
                  url: `https://openalex.org/works?search=${encodeURIComponent(topicTitle)}`,
                },
              ],
        simpleExplanation: sanitizeString(d.simpleExplanation, 2000),
        technicalDefinition: sanitizeString(d.technicalDefinition, 2000),
        historyAndEvolution: sanitizeString(d.historyAndEvolution, 2000),
        howItWorks: sanitizeString(d.howItWorks, 2500),
        whyItMatters: sanitizeString(d.whyItMatters, 1500),
        architectureDiagram: {
          title: `${topicTitle} Architecture`,
          caption: 'Dynamically synthesized architecture grounded in retrieved reference metadata.',
          nodes: (d.architectureNodes || []).slice(0, 5).map((n, i) => ({
            id: sanitizeString(n.id, 32) || `node-${i}`,
            label: sanitizeString(n.label, 80),
            role: sanitizeString(n.role, 220),
            layer: (['input', 'core', 'store', 'output'].includes(n.layer) ? n.layer : 'core') as
              | 'input'
              | 'core'
              | 'store'
              | 'output',
          })),
          flowSteps: sanitizeStringArray(d.flowSteps, 6, 260),
        },
        importantComponents: (d.importantComponents || []).slice(0, 5).map((c) => ({
          name: sanitizeString(c.name, 80),
          role: sanitizeString(c.role, 60),
          detail: sanitizeString(c.detail, 260),
        })),
        toolsAndFrameworks: verifiedSources.map((s) => ({
          name: s.title,
          role: s.publisher,
          licenseOrType: 'Verified Reference',
          url: s.url,
        })),
        prerequisites: sanitizeStringArray(d.prerequisites, 6, 100),
        relatedTechIds: [],
        skillsGained: sanitizeStringArray(d.skillsGained, 8, 80),
        applications: sanitizeStringArray(d.applications, 6, 220),
        industryAdoption: [
          {
            sector: domainId.replace(/-/g, ' '),
            scenario: sanitizeString(d.applications?.[0] || d.tagline, 220),
            impact: sanitizeString(d.maturitySummary, 220),
          },
        ],
        advantages: sanitizeStringArray(d.advantages, 5, 220),
        limitations: sanitizeStringArray(d.limitations, 5, 220),
        officialDocs: verifiedSources.map((s) => ({
          title: s.title,
          publisher: s.publisher,
          publishedOrUpdated: s.publishedOrUpdated,
          url: s.url,
          note: 'Retrieved live via server allowlist',
        })),
        researchPapers:
          paperRefs.length > 0
            ? paperRefs
            : [
                {
                  title: `Search Literature: ${topicTitle}`,
                  authorsOrVenue: 'OpenAlex',
                  year: 'Live',
                  url: `https://openalex.org/works?search=${encodeURIComponent(topicTitle)}`,
                  claimVsResultNote: 'Search peer-reviewed abstracts before relying on preliminary benchmarks.',
                },
              ],
        youtubeResources: [
          {
            title: `${topicTitle} Deep Dive`,
            channel: 'Engineering Lectures',
            searchQuery: `${topicTitle} engineering architecture explained`,
            difficulty: 'Intermediate',
            note: 'Curated YouTube search',
          },
        ],
        freeResources: verifiedSources.map((s) => ({
          title: s.title,
          source: s.publisher,
          type: 'Reference',
          url: s.url,
          note: 'Live retrieved source',
        })),
        careerOpportunities: (d.careerOpportunities || []).slice(0, 3).map((c) => ({
          role: sanitizeString(c.role, 100),
          focus: sanitizeString(c.focus, 200),
          demandNote: sanitizeString(c.demandNote, 200),
        })),
        learningStages: stageOrder.map((st, idx) => {
          const mod = d.stageModules?.[idx];
          return {
            id: `${slugId}-stage-${idx + 1}`,
            stage: st,
            level: stageLevels[idx],
            title: sanitizeString(mod?.title, 120) || `${st}: ${topicTitle}`,
            durationMinutes: idx < 3 ? 18 : 25,
            summary: sanitizeString(mod?.summary, 350) || d.tagline,
            keyConcepts: [sanitizeString(mod?.keyConcept, 140) || topicTitle],
            explanationMarkdown: sanitizeString(mod?.explanationMarkdown, 3000) || d.howItWorks,
            codeExample:
              idx === 4 && d.codeExample?.code
                ? {
                    language: sanitizeString(d.codeExample.language, 24) || 'python',
                    code: sanitizeString(d.codeExample.code, 2000),
                    explanation: sanitizeString(d.codeExample.explanation, 500),
                  }
                : undefined,
            exercise: {
              prompt: sanitizeString(mod?.exercisePrompt, 400) || `Explain how ${st} applies to ${topicTitle}.`,
              hint: sanitizeString(mod?.keyConcept, 200) || d.simpleExplanation,
              solution: sanitizeString(mod?.summary, 400) || d.technicalDefinition,
            },
            flashcard: {
              front: `${st} — ${topicTitle}`,
              back: sanitizeString(mod?.summary, 280) || d.simpleExplanation,
            },
          };
        }),
        lab: {
          type: 'prompt_engineering',
          title: `${topicTitle} Architecture & Critique Lab`,
          description: 'Explore architectural trade-offs and edge cases in an interactive prompt workbench.',
          executionKind: 'live_ai',
          starterPrompt: `Analyze failure modes, scaling limits, and system trade-offs of ${topicTitle}.`,
        },
        projects: (d.projects || []).slice(0, 3).map((p, idx) => ({
          id: `${slugId}-proj-${idx + 1}`,
          level: p.level === 'Advanced' ? 'Advanced' : 'Beginner',
          title: sanitizeString(p.title, 140),
          objective: sanitizeString(p.objective, 300),
          architecture: sanitizeString(p.architecture, 300),
          requirements: sanitizeStringArray(p.steps, 4, 200),
          requiredTools: sanitizeStringArray(d.skillsGained, 4, 60),
          implementationSteps: sanitizeStringArray(p.steps, 6, 240),
          codeSnippet: sanitizeString(d.codeExample?.code, 1500) || `# Prototype harness for ${topicTitle}`,
          codeExplanation: sanitizeString(p.objective, 300),
          testingGuide: `Verify core assumptions and edge conditions cleanly for ${p.title}.`,
          deploymentGuide: `Document reproducibility parameters and hardware/cost limits.`,
          portfolioDocTemplate: `# ${p.title}\n\n${p.objective}`,
        })),
        assessment: (d.assessment || []).slice(0, 5).map((q, idx) => ({
          id: `${slugId}-q${idx + 1}`,
          question: sanitizeString(q.question, 300),
          options: sanitizeStringArray(q.options, 4, 200),
          correctIndex: Math.min(3, Math.max(0, Math.round(Number(q.correctIndex || 0)))),
          explanation: sanitizeString(q.explanation, 400),
          difficulty: idx === 0 ? 'Beginner' : 'Intermediate',
        })),
        sourceOrigin: 'ai_hydrated',
        uncertaintyNotice:
          sanitizeString(d.uncertaintyNotice, 400) ||
          (wikiSummary
            ? `AI-hydrated using live Wikipedia summary and ${paperRefs.length} OpenAlex work(s); verify specifications before production.`
            : `Synthesized dynamically; verify primary official documentation and peer-reviewed studies independently.`),
      };

      res.json({
        technology: hydrated,
        provider: aiRes.provider,
        model: aiRes.model,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Dynamic technology hydration failed');
    }
  });

  app.post('/api/universe/assistant', async (req: Request, res: Response) => {
    try {
      const techTitle = sanitizeString(req.body?.techTitle, 160);
      const domainTitle = sanitizeString(req.body?.domainTitle, 120);
      const maturityLabel = sanitizeString(req.body?.maturityLabel, 100);
      const overview = sanitizeString(req.body?.overview, 2000);
      const actionMode = sanitizeString(req.body?.actionMode, 40) || 'ask';
      const userPrompt = sanitizeString(req.body?.userPrompt, 4000);
      const compareTargetTitle = sanitizeString(req.body?.compareTargetTitle, 160);
      const learnerLevel = sanitizeString(req.body?.learnerLevel, 40) || 'intermediate';
      const userNotes = sanitizeString(req.body?.userNotes, 1500);

      if (!techTitle) {
        res.status(400).json({ error: 'Technology title is required.' });
        return;
      }

      const modeRules: Record<string, string> = {
        ask: 'Answer the user question thoroughly, balancing plain intuition with rigorous technical accuracy.',
        compare: `Compare "${techTitle}" with "${compareTargetTitle || 'traditional baseline alternatives'}" across architecture, maturity, cost, throughput, and ideal use cases.`,
        architecture: 'Design a clean production-realistic system architecture explaining inputs, processing, storage, failure isolation, and telemetry.',
        generate_code: 'Write clean, runnable, well-commented code or pseudocode demonstrating core mechanics and boundary checks.',
        simplify_paper: 'Translate the theoretical principles and academic vocabulary into accessible intuition while separating proven results from experimental claims.',
        roadmap: 'Outline a clear prerequisite-to-expert learning roadmap across core sciences, tools, and projects.',
        project_guidance: 'Give structured milestone-by-milestone engineering guidance, testing criteria, and common pitfalls for building a portfolio project.',
        debug_exercise: 'Help inspect assumptions, edge cases, and common implementation bugs step-by-step.',
        study_notes: 'Synthesize concise structured revision study notes with headings, formulas/invariants, and 3 quick self-check questions.',
      };

      const systemInstruction = `You are the Universal Technology Architect & Tutor spanning Computer Science, Software, AI, Hardware, Quantum, Robotics, Biotech, Space, Energy, Finance, and Climate engineering.
Mode: ${actionMode} -> ${modeRules[actionMode] || modeRules.ask}
Learner level: ${learnerLevel}.
STRICT HONESTY: Never claim commercial maturity for experimental/research tech. Separate theory/hypotheses from shipping products.

Context:
- Technology: ${techTitle} (${domainTitle})
- Maturity: ${maturityLabel}
- Overview: ${overview}
${userNotes ? `- Learner Saved Notes: ${userNotes}` : ''}`;

      const result = await generateStructuredAI<{
        replyMarkdown: string;
        keyTakeaways: string[];
        suggestedNextAction: string;
      }>({
        systemInstruction,
        promptText: userPrompt || `Help me with ${actionMode} for ${techTitle}.`,
        timeoutMs: 45000,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyMarkdown: { type: Type.STRING },
            keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedNextAction: { type: Type.STRING },
          },
          required: ['replyMarkdown', 'keyTakeaways', 'suggestedNextAction'],
        },
        jsonFieldGuide: `{ "replyMarkdown": "string", "keyTakeaways": ["string"], "suggestedNextAction": "string" }`,
      });

      res.json({
        replyMarkdown: sanitizeString(result.data.replyMarkdown, 40000),
        keyTakeaways: sanitizeStringArray(result.data.keyTakeaways, 5, 240),
        suggestedNextAction: sanitizeString(result.data.suggestedNextAction, 300),
        provider: result.provider,
        model: result.model,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Universe Technology Assistant failed');
    }
  });

  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const content = req.body?.content;
      const targetLanguageCode = sanitizeString(req.body?.targetLanguageCode, 32) || 'ta-IN';
      const targetLanguageName = sanitizeString(req.body?.targetLanguageName, 80) || 'Tamil (தமிழ்)';
      const mode = sanitizeString(req.body?.mode, 32) || 'translate';
      const domainHint = sanitizeString(req.body?.domainHint, 200) || 'AI Engineering and Computer Science education';

      if (content === undefined || content === null) {
        res.status(400).json({ error: 'Content is required for translation.' });
        return;
      }

      const promptText = `You are a professional localization and bilingual translation engine for AI Engineering & Computer Science educational content.
Target Language: ${targetLanguageName} (${targetLanguageCode})
Translation Mode: ${mode} (options: "translate" = translate fully into target language while retaining technical programming terms in English or transliterated alongside; "bilingual" = format as bilingual side-by-side or paired explanations where English technical terms are paired with natural ${targetLanguageName} explanations).
Domain Hint: ${domainHint}

Content to translate (can be string or JSON object structure):
${typeof content === 'string' ? content : JSON.stringify(content, null, 2)}

Strict Rules:
1. Preserve exact structure (if input is a JSON object with specific keys, return a JSON object with the exact same keys and translated string values).
2. If input is a plain string, return the translated string.
3. Keep programming syntax, variable names, code blocks, and markdown formatting intact.`;

      const result = await generateStructuredAI<Record<string, unknown>>({
        promptText,
        timeoutMs: 45000,
        executionMode: 'auto',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translated: {
              type: Type.STRING,
              description: 'The translated string or JSON stringified representation if object',
            },
          },
          required: ['translated'],
        },
        jsonFieldGuide: `{
  "translated": "string (translated content or JSON string if structured object)"
}`,
      });

      let translatedVal: unknown = result.data.translated;
      if (typeof content === 'object' && content !== null) {
        try {
          if (typeof translatedVal === 'string') {
            translatedVal = JSON.parse(translatedVal);
          }
        } catch {
          translatedVal = result.data.translated;
        }
      }

      res.json({
        translated: translatedVal,
        cached: false,
        provider: result.provider,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err: unknown) {
      handleAIRouteError(res, err, 'Translation failed');
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Engineer Academy server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
