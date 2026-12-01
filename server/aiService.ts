import { GoogleGenAI, Schema } from '@google/genai';

export const GEMINI_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
export const GROQ_TEXT_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'] as const;
export const GROQ_VISION_MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export type AIProviderName = 'gemini' | 'groq';
export type ProviderExecutionMode =
  | 'auto'
  | 'gemini-only'
  | 'groq-only'
  | 'simulate-gemini-failure';

export interface AIImageAttachment {
  mimeType: string;
  data: string;
}

export interface StructuredAIRequest {
  systemInstruction?: string;
  promptText: string;
  imageAttachment?: AIImageAttachment | null;
  pdfBase64?: string;
  responseSchema: Schema;
  jsonFieldGuide: string;
  temperature?: number;
  timeoutMs?: number;
  executionMode?: ProviderExecutionMode;
}

export interface StructuredAIResult<T> {
  data: T;
  provider: AIProviderName;
  model: string;
  fallbackUsed: boolean;
  primaryError?: string;
}

export class AIServiceError extends Error {
  statusCode: number;
  recoverable: boolean;

  constructor(message: string, statusCode = 500, recoverable = false) {
    super(message);
    this.name = 'AIServiceError';
    this.statusCode = statusCode;
    this.recoverable = recoverable;
  }
}

function normalizeSecret(raw: string | undefined, placeholder: string): string | null {
  const cleaned = (raw || '').trim().replace(/^["']|["']$/g, '').trim();
  if (!cleaned || cleaned === placeholder) return null;
  return cleaned;
}

function getGeminiApiKey(): string | null {
  return normalizeSecret(process.env.GEMINI_API_KEY, 'MY_GEMINI_API_KEY');
}

function getGroqApiKey(): string | null {
  return normalizeSecret(process.env.GROQ_API_KEY, 'MY_GROQ_API_KEY');
}

export function getAIProviderHealth() {
  return {
    geminiConfigured: Boolean(getGeminiApiKey()),
    groqConfigured: Boolean(getGroqApiKey()),
  };
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractErrorStatus(err: unknown): number | null {
  if (!err || typeof err !== 'object') return null;
  const anyErr = err as Record<string, unknown>;
  if (typeof anyErr.status === 'number') return anyErr.status;
  if (typeof anyErr.statusCode === 'number') return anyErr.statusCode;
  if (anyErr.error && typeof anyErr.error === 'object') {
    const nested = anyErr.error as Record<string, unknown>;
    if (typeof nested.code === 'number') return nested.code;
  }
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/\b(400|401|403|404|408|429|500|502|503|504)\b/);
  return match ? Number(match[1]) : null;
}

export function isRecoverableProviderError(err: unknown): boolean {
  if (err instanceof AIServiceError) {
    return err.recoverable;
  }
  const status = extractErrorStatus(err);
  if (status !== null && [408, 429, 500, 502, 503, 504].includes(status)) {
    return true;
  }
  const message = (err instanceof Error ? err.message : String(err)).toLowerCase();
  const recoverableSignals = [
    'unavailable',
    'high demand',
    'resource_exhausted',
    'rate limit',
    'rate_limit',
    'overloaded',
    'quota',
    'timeout',
    'timed out',
    'aborted',
    'abort',
    'fetch failed',
    'network',
    'econnreset',
    'etimedout',
    'enotfound',
    'socket hang up',
    'empty response',
    'invalid json',
    'model_decommissioned',
    'service_unavailable',
    'internal error',
  ];
  return recoverableSignals.some((signal) => message.includes(signal));
}

function parseJsonObjectSafely<T extends Record<string, unknown>>(
  rawText: string,
  providerLabel: string
): T {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new AIServiceError(`${providerLabel} returned an empty response.`, 502, true);
  }

  let candidate = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(candidate);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as T;
    }
  } catch {
    // Attempt extracting outermost JSON object if extra prose surrounded it
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const sliced = candidate.slice(firstBrace, lastBrace + 1);
      try {
        const parsed = JSON.parse(sliced);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as T;
        }
      } catch {
        // Fall through to recoverable error
      }
    }
  }

  throw new AIServiceError(
    `${providerLabel} returned invalid JSON format.`,
    502,
    true
  );
}

async function withTimeout<T>(
  promiseFactory: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new AIServiceError(`${label} request timed out after ${Math.round(timeoutMs / 1000)}s.`, 504, true));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promiseFactory(controller.signal), timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callGeminiProvider<T extends Record<string, unknown>>(
  apiKey: string,
  req: StructuredAIRequest,
  timeoutMs: number
): Promise<{ data: T; model: string }> {
  const ai = createGeminiClient(apiKey);
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  if (req.pdfBase64) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: req.pdfBase64,
      },
    });
  }

  if (
    req.imageAttachment &&
    typeof req.imageAttachment.data === 'string' &&
    typeof req.imageAttachment.mimeType === 'string' &&
    req.imageAttachment.mimeType.startsWith('image/')
  ) {
    parts.push({
      inlineData: {
        mimeType: req.imageAttachment.mimeType,
        data: req.imageAttachment.data,
      },
    });
  }

  parts.push({ text: req.promptText });

  let lastError: unknown = null;

  for (const model of GEMINI_MODELS) {
    try {
      const response = await withTimeout(
        (abortSignal) =>
          ai.models.generateContent({
            model,
            contents: { parts },
            config: {
              ...(req.systemInstruction ? { systemInstruction: req.systemInstruction } : {}),
              ...(typeof req.temperature === 'number' ? { temperature: req.temperature } : {}),
              responseMimeType: 'application/json',
              responseSchema: req.responseSchema,
              abortSignal,
            },
          }),
        timeoutMs,
        `Gemini (${model})`
      );

      const raw = (response.text || '').trim();
      const parsed = parseJsonObjectSafely<T>(raw, `Gemini (${model})`);
      return { data: parsed, model };
    } catch (err) {
      lastError = err;
      if (!isRecoverableProviderError(err)) {
        const status = extractErrorStatus(err) || 500;
        const msg = err instanceof Error ? err.message : 'Gemini request failed.';
        throw new AIServiceError(msg, status, false);
      }
      // Recoverable error -> try next Gemini model or fall back to Groq
    }
  }

  const msg = lastError instanceof Error ? lastError.message : 'Gemini service unavailable.';
  throw new AIServiceError(msg, extractErrorStatus(lastError) || 503, true);
}

async function fetchAvailableGroqModels(apiKey: string, timeoutMs: number): Promise<string[]> {
  try {
    const json = await withTimeout(
      async (signal) => {
        const res = await fetch('https://api.groq.com/openai/v1/models', {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal,
        });
        if (!res.ok) return null;
        return (await res.json()) as { data?: Array<{ id?: string; active?: boolean }> };
      },
      Math.min(timeoutMs, 8000),
      'Groq (/models)'
    );

    const ids = (json?.data || [])
      .filter((m) => m && typeof m.id === 'string' && m.active !== false)
      .map((m) => m.id as string)
      .filter((id) => {
        const lower = id.toLowerCase();
        return (
          !lower.includes('whisper') &&
          !lower.includes('tts') &&
          !lower.includes('orpheus') &&
          !lower.includes('playai') &&
          !lower.includes('guard') &&
          !lower.includes('embed')
        );
      });

    // Prefer capable instruction models first
    const priority = [
      'llama-3.3-70b-versatile',
      'llama-3.1-8b-instant',
      'openai/gpt-oss-120b',
      'openai/gpt-oss-20b',
      'qwen/qwen3-32b',
      'meta-llama/llama-4-scout-17b-16e-instruct',
    ];
    ids.sort((a, b) => {
      const ia = priority.indexOf(a);
      const ib = priority.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    return ids;
  } catch {
    return [];
  }
}

async function sendGroqChatCompletion(
  apiKey: string,
  model: string,
  systemContent: string,
  userContent: unknown,
  temperature: number,
  useJsonFormat: boolean,
  timeoutMs: number
): Promise<Record<string, unknown> | null> {
  return withTimeout(
    async (signal) => {
      const payload: Record<string, unknown> = {
        model,
        messages: [
          { role: 'system', content: systemContent },
          { role: 'user', content: userContent },
        ],
        temperature,
      };
      if (useJsonFormat) {
        payload.response_format = { type: 'json_object' };
      }

      const res = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal,
        body: JSON.stringify(payload),
      });

      const rawBody = await res.text();
      let bodyJson: Record<string, unknown> | null = null;
      try {
        bodyJson = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : null;
      } catch {
        bodyJson = null;
      }

      if (!res.ok) {
        const errMsg =
          (bodyJson?.error &&
          typeof bodyJson.error === 'object' &&
          typeof (bodyJson.error as Record<string, unknown>).message === 'string'
            ? (bodyJson.error as Record<string, unknown>).message
            : rawBody || `Groq HTTP ${res.status}`) as string;

        if (res.status === 401 || res.status === 403) {
          throw new AIServiceError(
            'Groq authentication failed (invalid GROQ_API_KEY in server Secrets). Update GROQ_API_KEY in Settings > Secrets.',
            res.status,
            false
          );
        }

        // 404 (model access/decommissioned) or 408/429/5xx are recoverable across model candidates
        const recoverable = [404, 408, 429, 500, 502, 503, 504].includes(res.status);
        throw new AIServiceError(`Groq (${model}): ${errMsg}`, res.status, recoverable);
      }

      return bodyJson;
    },
    timeoutMs,
    `Groq (${model})`
  );
}

async function callGroqProvider<T extends Record<string, unknown>>(
  apiKey: string,
  req: StructuredAIRequest,
  timeoutMs: number
): Promise<{ data: T; model: string }> {
  if (req.pdfBase64 && req.promptText.trim().endsWith('Analyze the attached PDF paper.')) {
    throw new AIServiceError(
      'Primary Gemini PDF reader is currently unavailable, and Groq cannot read raw PDF binary files directly. Please paste the paper text or abstract so Groq can analyze it immediately.',
      422,
      false
    );
  }

  const hasImage = Boolean(
    req.imageAttachment &&
      typeof req.imageAttachment.data === 'string' &&
      typeof req.imageAttachment.mimeType === 'string' &&
      req.imageAttachment.mimeType.startsWith('image/')
  );

  const modelsToTry = hasImage
    ? [GROQ_VISION_MODEL]
    : [...GROQ_TEXT_MODELS, 'openai/gpt-oss-120b', 'qwen/qwen3-32b'];

  const jsonContractInstruction = `CRITICAL OUTPUT REQUIREMENT:
You MUST respond with a single valid JSON object ONLY (no markdown fences, no extra text before or after the JSON object) matching this exact schema:
${req.jsonFieldGuide}`;

  const systemContent = req.systemInstruction
    ? `${req.systemInstruction}\n\n${jsonContractInstruction}`
    : jsonContractInstruction;

  const userContent =
    hasImage && req.imageAttachment
      ? [
          { type: 'text', text: req.promptText },
          {
            type: 'image_url',
            image_url: {
              url: `data:${req.imageAttachment.mimeType};base64,${req.imageAttachment.data}`,
            },
          },
        ]
      : req.promptText;

  const temp = typeof req.temperature === 'number' ? req.temperature : 0.4;
  let lastError: unknown = null;
  let fetchedDynamic = false;
  const tried = new Set<string>();

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    if (tried.has(model)) continue;
    tried.add(model);

    try {
      let responseJson: Record<string, unknown> | null;
      try {
        responseJson = await sendGroqChatCompletion(
          apiKey,
          model,
          systemContent,
          userContent,
          temp,
          true,
          timeoutMs
        );
      } catch (innerErr) {
        const msg = innerErr instanceof Error ? innerErr.message.toLowerCase() : '';
        if (msg.includes('response_format')) {
          responseJson = await sendGroqChatCompletion(
            apiKey,
            model,
            systemContent,
            userContent,
            temp,
            false,
            timeoutMs
          );
        } else {
          throw innerErr;
        }
      }

      const choices = Array.isArray(responseJson?.choices) ? responseJson.choices : [];
      const firstChoice = choices[0] as Record<string, unknown> | undefined;
      const message = firstChoice?.message as Record<string, unknown> | undefined;
      const content = typeof message?.content === 'string' ? message.content : '';

      const parsed = parseJsonObjectSafely<T>(content, `Groq (${model})`);
      return { data: parsed, model };
    } catch (err) {
      lastError = err;
      const status = extractErrorStatus(err);
      if (status === 404 && !fetchedDynamic && !hasImage) {
        fetchedDynamic = true;
        const discovered = await fetchAvailableGroqModels(apiKey, timeoutMs);
        for (const candidate of discovered) {
          if (!tried.has(candidate)) {
            modelsToTry.push(candidate);
          }
        }
      }
      if (!isRecoverableProviderError(err)) {
        const msg = err instanceof Error ? err.message : 'Groq request failed.';
        throw new AIServiceError(msg, status || 500, false);
      }
    }
  }

  const msg = lastError instanceof Error ? lastError.message : 'Groq service unavailable.';
  throw new AIServiceError(msg, extractErrorStatus(lastError) || 503, true);
}

export async function generateStructuredAI<T extends Record<string, unknown>>(
  req: StructuredAIRequest
): Promise<StructuredAIResult<T>> {
  const timeoutMs = req.timeoutMs ?? 16000;
  const executionMode: ProviderExecutionMode = req.executionMode || 'auto';
  const geminiKey = getGeminiApiKey();
  const groqKey = getGroqApiKey();

  if (executionMode === 'gemini-only') {
    if (!geminiKey) {
      throw new AIServiceError(
        'GEMINI_API_KEY is not configured on the server.',
        503,
        false
      );
    }
    const result = await callGeminiProvider<T>(geminiKey, req, timeoutMs);
    return {
      data: result.data,
      provider: 'gemini',
      model: result.model,
      fallbackUsed: false,
    };
  }

  if (executionMode === 'groq-only') {
    if (!groqKey) {
      throw new AIServiceError(
        'GROQ_API_KEY is not configured on the server.',
        503,
        false
      );
    }
    const result = await callGroqProvider<T>(groqKey, req, timeoutMs);
    return {
      data: result.data,
      provider: 'groq',
      model: result.model,
      fallbackUsed: false,
    };
  }

  if (!geminiKey && !groqKey) {
    throw new AIServiceError(
      'Neither GEMINI_API_KEY nor GROQ_API_KEY is configured on the server. Add them in Settings > Secrets.',
      503,
      false
    );
  }

  let primaryErrorMessage: string | undefined;

  // Primary Provider: Gemini
  if (executionMode === 'simulate-gemini-failure') {
    primaryErrorMessage =
      'Simulated Gemini 503 UNAVAILABLE error for automatic Groq fallback verification.';
  } else if (geminiKey) {
    try {
      const geminiResult = await callGeminiProvider<T>(geminiKey, req, timeoutMs);
      return {
        data: geminiResult.data,
        provider: 'gemini',
        model: geminiResult.model,
        fallbackUsed: false,
      };
    } catch (err) {
      primaryErrorMessage = err instanceof Error ? err.message : 'Gemini request failed.';
      if (!isRecoverableProviderError(err)) {
        throw err;
      }
      console.warn(`[AI Service] Gemini recoverable failure, switching to Groq fallback: ${primaryErrorMessage}`);
    }
  } else {
    primaryErrorMessage = 'GEMINI_API_KEY is not configured; using Groq fallback.';
  }

  // Fallback Provider: Groq
  if (!groqKey) {
    throw new AIServiceError(
      `Primary AI provider (Gemini) failed (${primaryErrorMessage}) and fallback GROQ_API_KEY is not configured on the server.`,
      503,
      true
    );
  }

  try {
    const groqResult = await callGroqProvider<T>(groqKey, req, timeoutMs);
    return {
      data: groqResult.data,
      provider: 'groq',
      model: groqResult.model,
      fallbackUsed: true,
      primaryError: primaryErrorMessage,
    };
  } catch (groqErr) {
    const groqMessage = groqErr instanceof Error ? groqErr.message : 'Groq fallback failed.';
    const status = extractErrorStatus(groqErr) || 502;
    throw new AIServiceError(
      `Both AI providers failed. Gemini: ${primaryErrorMessage || 'unavailable'}. Groq: ${groqMessage}`,
      status,
      isRecoverableProviderError(groqErr)
    );
  }
}
