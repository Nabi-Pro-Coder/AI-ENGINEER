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
4. Keep memory updates crisp (avoid storing trivial conversation noise): only populate detectedWeakTopics, detectedStrongTopics, detectedCodingWeaknesses, or doubtSummary when there is genuine diagnostic signal.`;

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
      const language = sanitizeString(req.body?.language, 40) || 'English';
      const outputFormat = sanitizeString(req.body?.outputFormat, 40) || 'Structured Markdown';
      const groundedContextText = sanitizeString(req.body?.groundedContextText, 80000);
      const customPrompt = sanitizeString(req.body?.customPrompt, 2000);
      const regenerateSectionTitle = sanitizeString(req.body?.regenerateSectionTitle, 200);
      const currentMarkdown = sanitizeString(req.body?.currentMarkdown, 100000);

      if (regenerateSectionTitle && currentMarkdown) {
        const promptText = `You are editing a specific section of an AI Engineer Academy study document.
Section Title to Regenerate: "${regenerateSectionTitle}"
Existing Document Markdown:\n${currentMarkdown}

Regenerate and expand ONLY the section titled "${regenerateSectionTitle}" to be exceptionally clear, accurate, and rigorous. Return the complete updated markdown containing the regenerated section.`;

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
Generate a publication-grade, exceptionally structured study document in Markdown matching the requested types (${materialTypes.join(', ')}) at depth "${depth}" in language "${language}".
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
