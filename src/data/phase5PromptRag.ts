import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE5_PROMPT_RAG_LESSONS: Lesson[] = [
  {
    id: 'p5-prompt-engineering-apis',
    phaseId: 'phase-5',
    moduleId: 'p5-m1',
    order: 1,
    title: 'Prompt Engineering, Structured JSON Outputs & AI APIs',
    description: 'Design reliable system prompts, zero-shot vs few-shot instructions, strict JSON schema outputs, and server-side REST/HTTP AI API calls.',
    difficulty: 'Intermediate',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: [
      'Prompt engineering', 'System prompts', 'Context', 'Prompt structure', 'Instruction following',
      'Few-shot prompting', 'Zero-shot prompting', 'Structured outputs', 'JSON output',
      'AI APIs', 'API keys', 'REST', 'HTTP', 'Request and response',
    ],
    objectives: [
      'Separate System Prompts (role, constraints, output format) from User Input cleanly',
      'Choose effectively between Zero-Shot, Few-Shot examples, and Structured JSON Schema outputs',
      'Call AI APIs securely over HTTP/REST from a backend keeping API keys out of browser bundles',
    ],
    prerequisites: ['GPT Architecture, Pretraining, Inference & LLM Limitations'],
    simpleExplanation:
      'Prompt engineering is writing crystal-clear instructions so an LLM behaves reliably in software. A **System Prompt** defines the AI’s rules and persona; **Few-Shot prompting** shows 2–3 input/output examples so the model copies the exact style; and **Structured Outputs** force the reply into valid **JSON** your code can parse safely. When calling **AI APIs** over **HTTP/REST**, always keep your **API key** on the backend server—never inside frontend browser JavaScript!',
    realLifeAnalogy:
      'Think of hiring an assistant via a written brief: Zero-shot is describing the form once; Few-shot is attaching 3 filled-out sample forms so there is zero guesswork; Structured JSON output is giving them a strict spreadsheet template; and keeping the API key on the server is like never handing out your company credit card to website visitors.',
    technicalExplanation:
      'Modern LLM APIs expose HTTPS REST endpoints (wrapped by SDKs like `@google/genai` or `google-genai` in Python). Supplying `responseMimeType: "application/json"` paired with a typed `responseSchema` constrains decoding so responses conform to exact JSON fields. Always isolate untrusted user input from system instructions to reduce prompt injection risk, and proxy requests through `/api/*` backend routes reading `process.env.GEMINI_API_KEY`.',
    vocabulary: [
      { term: 'System Prompt', definition: 'High-priority instruction block defining role, rules, tone, and fallback behavior.' },
      { term: 'Few-Shot Prompting', definition: 'Including 2–5 input/output examples inside the prompt to teach format and edge cases.' },
      { term: 'Structured Output', definition: 'Constraining model generation to match a formal JSON Schema.' },
      { term: 'REST / HTTP', definition: 'Standard web request/response protocol (POST JSON + Bearer/API Key header -> JSON reply).' },
    ],
    examples: [
      {
        title: 'Few-Shot Classification Prompt',
        explanation: 'Show exact input -> label pairs so the model outputs clean labels.',
        code: `prompt = """Classify ticket urgency as LOW, MEDIUM, or HIGH.
Ticket: "Password reset link expired" -> LOW
Ticket: "Checkout returns 500 error for all users" -> HIGH
Ticket: "Cannot export CSV on Safari" ->"""`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import os
from google import genai
from google.genai import types

client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

response = client.models.generate_content(
    model="gemini-4-hydrogen",
    contents="Extract skill and level from: 'Learning PyTorch tensors at intermediate pace'",
    config=types.GenerateContentConfig(
        system_instruction="Extract structured skill metadata as JSON.",
        response_mime_type="application/json",
    ),
)
print(response.text)`,
      lineByLine: [
        { lines: 'Line 5', explanation: 'Reads GEMINI_API_KEY strictly from server environment variables.' },
        { lines: 'Lines 7-13', explanation: 'Sends structured generate_content request with system instruction and JSON MIME type.' },
        { lines: 'Line 15', explanation: 'Prints guaranteed JSON text output.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Putting `GEMINI_API_KEY` in React/Vite client code (`VITE_GEMINI_API_KEY`)',
        why: 'Anyone opening browser DevTools Network tab can steal and abuse your key.',
        fix: 'Call AI APIs exclusively from backend routes (`/api/*`) reading server-only env vars.',
      },
    ],
    whyItMattersInAI:
      'Every production AI app—from data extraction to agent routers—relies on structured JSON outputs, clean prompt architecture, and secure server-side API proxying.',
    summary:
      'Combine clear System Prompts, Few-Shot examples, and JSON Schema enforcement, and execute all AI API calls securely from your backend server.',
    importantPoints: [
      'Never expose API keys in frontend JavaScript or Git commits.',
      'Use Few-Shot examples whenever formatting or edge-case judgment matters.',
      'Use responseSchema for programmatic JSON reliability instead of regex parsing.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Rewrite `"Summarize this"` into a structured System + User prompt specifying audience, length, and tone.', hint: 'Be explicit about format.', solution: 'System: Summarize technical text for beginners in 3 bullet points under 60 words.\nUser: <article>' },
      { id: 'ex2', prompt: 'Convert a zero-shot sentiment prompt into a 2-shot prompt.', hint: 'Add 2 labeled examples.', solution: 'Text: "Loved it!" -> POSITIVE\nText: "Crashed twice." -> NEGATIVE\nText: "Works okay." ->' },
      { id: 'ex3', prompt: 'Explain why `response_mime_type="application/json"` beats asking "Please reply ONLY in JSON".', hint: 'Constrained decoding.', solution: 'Schema-constrained decoding prevents markdown fences or conversational chatter from breaking json.loads().' },
      { id: 'ex4', prompt: 'Where should `GEMINI_API_KEY` live in a web application?', hint: 'Server vs browser.', solution: 'Server-side environment variables only (never in client code or Git).' },
      { id: 'ex5', prompt: 'What HTTP status code usually means rate limit exceeded (too many API calls)?', hint: '4xx code.', solution: '429 Too Many Requests.' },
    ],
    challenge: {
      id: 'ch-p5-prompt',
      title: 'Safe JSON Extractor Parser',
      difficulty: 'Intermediate',
      prompt: 'Write `parse_ai_json(raw: str) -> dict` that strips optional ```json ... ``` markdown fences if present and parses with `json.loads`, returning `{"error": "invalid_json"}` on failure.',
      starterCode: `import json

def parse_ai_json(raw: str) -> dict:
    # Strip markdown code fences if present and safely json.loads
    pass
`,
      expectedBehavior: 'Cleanly parses raw or fenced JSON without crashing.',
      testCases: [{ input: '"```json\\n{\\"ok\\": true}\\n```"', expected: "{'ok': True}" }],
      hints: ['Strip ```json and ``` if raw.strip().startswith("```")', 'Use try/except json.JSONDecodeError'],
      lessonId: 'p5-prompt-engineering-apis',
      phaseId: 'phase-5',
    },
    quiz: [
      {
        id: 'q5-pa-1',
        lessonId: 'p5-prompt-engineering-apis',
        phaseId: 'phase-5',
        topic: 'API Security',
        type: 'mcq',
        question: 'Where should your Gemini API key be stored and used in a full-stack web app?',
        options: ['Hardcoded in src/App.tsx', 'In server-side environment variables accessed only by backend routes', 'In localStorage', 'In index.html meta tags'],
        correctIndex: 1,
        explanation: 'Server-side environment variables protect credentials from browser inspection.',
        wrongOptionExplanations: ['Exposes key to every visitor.', 'Correct.', 'Visible in browser.', 'Publicly readable.'],
        difficulty: 1,
      },
      {
        id: 'q5-pa-2',
        lessonId: 'p5-prompt-engineering-apis',
        phaseId: 'phase-5',
        topic: 'Prompting',
        type: 'mcq',
        question: 'What distinguishes Few-Shot prompting from Zero-Shot prompting?',
        options: ['Few-shot uses temperature=0', 'Few-shot includes worked input/output examples in the prompt', 'Few-shot retrains model weights', 'Zero-shot has no system prompt'],
        correctIndex: 1,
        explanation: 'Few-shot prompting demonstrates the exact desired pattern via examples inside the context window.',
        wrongOptionExplanations: ['Temperature is independent.', 'Correct.', 'Weights are frozen (in-context learning).', 'Zero-shot can still have a system prompt.'],
        difficulty: 1,
      },
      {
        id: 'q5-pa-3',
        lessonId: 'p5-prompt-engineering-apis',
        phaseId: 'phase-5',
        topic: 'Structured Outputs',
        type: 'true_false',
        question: 'True or False: Providing a `responseSchema` with `responseMimeType: "application/json"` prevents unexpected extra prose around JSON.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Schema enforcement guarantees syntactically valid JSON conforming to your fields.',
        wrongOptionExplanations: ['Correct.', 'Structured output decoding enforces schema compliance.'],
        difficulty: 1,
      },
      {
        id: 'q5-pa-4',
        lessonId: 'p5-prompt-engineering-apis',
        phaseId: 'phase-5',
        topic: 'HTTP',
        type: 'mcq',
        question: 'Which HTTP status code indicates an AI API rate-limit or quota threshold was hit?',
        options: ['200 OK', '404 Not Found', '429 Too Many Requests', '301 Redirect'],
        correctIndex: 2,
        explanation: '429 signals rate limiting; clients should retry with exponential backoff.',
        wrongOptionExplanations: ['Success.', 'Missing endpoint/model.', 'Correct.', 'URL redirect.'],
        difficulty: 2,
      },
      {
        id: 'q5-pa-5',
        lessonId: 'p5-prompt-engineering-apis',
        phaseId: 'phase-5',
        topic: 'System Prompts',
        type: 'scenario',
        question: 'Users keep tricking your support bot into ignoring formatting rules. How should you architect the prompt?',
        options: ['Put core rules and refusal boundaries in systemInstruction and clearly delimit untrusted user input', 'Remove the system prompt', 'Increase temperature to 1.8', 'Send user input twice'],
        correctIndex: 0,
        explanation: 'Separating privileged system instructions from delimited user content strengthens instruction adherence.',
        wrongOptionExplanations: ['Correct.', 'Weakens control.', 'Causes chaotic drift.', 'No benefit.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Powers the backend Gemini proxy in this Academy and every LLM API service.',
    youtubeResources: [
      ytSearch('yt-p5-pa', 'Prompt Engineering & Structured Outputs Guide', 'Google Developers', 'Google Developers Gemini API structured output prompt engineering', 'Practical guide to system instructions and JSON schemas.', 'Beginner', '25m', 'Prompting & AI APIs'),
    ],
    documentationResources: [
      docLink('doc-p5-pa', 'Gemini API Documentation — Prompting & JSON', 'Google AI for Developers', 'https://ai.google.dev/gemini-api/docs', 'documentation', 'Official Gemini API guides for system instructions and structured outputs.'),
    ],
    relatedLessonIds: ['p4-gpt-llm-inference', 'p5-rag-pipeline'],
    skillTags: ['prompt_engineering', 'apis', 'llms'],
  },
  {
    id: 'p5-rag-pipeline',
    phaseId: 'phase-5',
    moduleId: 'p5-m2',
    order: 2,
    title: 'RAG Pipeline: Document Chunking, Embeddings, Vector DBs & Grounding',
    description: 'Build Retrieval-Augmented Generation pipelines: PDF processing, overlapping chunking, embeddings, vector similarity search, context injection, grounding, and RAG evaluation.',
    difficulty: 'Intermediate',
    durationMinutes: 45,
    contentStatus: 'complete',
    subtopics: [
      'Document processing', 'RAG', 'PDF processing', 'Chunking', 'Embeddings',
      'Vector databases', 'Similarity search', 'Retrieval', 'Context injection',
      'RAG pipeline', 'RAG evaluation', 'Grounding', 'Hallucination reduction',
    ],
    objectives: [
      'Trace the full RAG architecture from PDF ingestion to grounded citation answers',
      'Choose chunk sizes and overlap windows that preserve semantic context',
      'Evaluate RAG using retrieval recall@k, faithfulness (groundedness), and answer relevance',
    ],
    prerequisites: ['Prompt Engineering, Structured JSON Outputs & AI APIs'],
    simpleExplanation:
      '**RAG (Retrieval-Augmented Generation)** gives an LLM an open-book exam instead of forcing it to rely only on memory. First (offline), you extract text from PDFs/docs, slice them into overlapping **chunks**, turn each chunk into a meaning vector (**embedding**), and save them in a **vector database**. Then (at query time), you embed the user’s question, search for the top matching chunks (**similarity search**), inject them into the prompt (**context injection**), and tell the LLM to answer strictly from those sources (**grounding**).',
    realLifeAnalogy:
      'Taking a closed-book exam causes guessing (hallucination). RAG is giving the student a fast index card finder that instantly pulls the exact 3 textbook pages needed for the current question before they write their answer.',
    technicalExplanation:
      'RAG splits into an **Indexing Pipeline** (Load -> Clean -> Recursive/Semantic Chunk with ~10–15% overlap -> Embed with `gemini-embedding-2` or `text-embedding` -> Store in FAISS/Chroma/pgvector/Pinecone with metadata) and a **Query Pipeline** (Embed query -> Cosine/Dot-Product top-k search + optional BM25/Reranker -> Grounded Prompt -> Answer with citations). Evaluate retrieval (Recall@k, MRR) separately from generation (Faithfulness / Context Precision).',
    vocabulary: [
      { term: 'Chunking', definition: 'Splitting long documents into right-sized passages (e.g., 400–800 tokens) with overlap so boundaries do not sever ideas.' },
      { term: 'Vector Database', definition: 'Specialized store indexing high-dimensional embeddings for fast Approximate Nearest Neighbor (ANN) similarity search.' },
      { term: 'Context Injection', definition: 'Inserting retrieved chunks directly into the LLM prompt as reference evidence.' },
      { term: 'Grounding', definition: 'Constraining the LLM to only state facts supported by retrieved sources and say "Not found" otherwise.' },
    ],
    examples: [
      {
        title: 'Grounded RAG System Prompt',
        explanation: 'Explicitly forbid inventing answers outside retrieved evidence.',
        code: `SYSTEM = """Answer ONLY using the provided Context Passages.
Cite [Source ID] for every claim. If the context does not contain the answer, say: "I cannot find this in the provided documents." """`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import math

def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    return dot / (norm_a * norm_b) if norm_a and norm_b else 0.0

docs = [
    {"id": "p1", "text": "LoRA freezes base weights and trains low-rank adapters.", "vec": [0.9, 0.1, 0.2]},
    {"id": "p2", "text": "Docker packages dependencies into portable containers.", "vec": [0.1, 0.9, 0.1]},
]
query_vec = [0.85, 0.15, 0.2]
ranked = sorted(docs, key=lambda d: cosine_similarity(query_vec, d["vec"]), reverse=True)
print("Top retrieved:", ranked[0]["id"], "-", ranked[0]["text"])`,
      lineByLine: [
        { lines: 'Lines 3-7', explanation: 'Computes cosine similarity between two embedding vectors.' },
        { lines: 'Lines 9-12', explanation: 'Simulated vector store holding chunks and precomputed embeddings.' },
        { lines: 'Lines 13-15', explanation: 'Ranks stored chunks by similarity to the query embedding and picks the best match.' },
      ],
    },
    diagram: {
      type: 'image',
      src: '/src/assets/images/diagram_rag_pipeline_1796136799055.jpg',
      caption: 'RAG Architecture: Document Chunks -> Embedding Vectors -> Similarity Search -> Grounded LLM',
    },
    commonMistakes: [
      {
        mistake: 'Using tiny 50-char chunks or huge 10,000-char chunks with zero overlap',
        why: 'Tiny chunks lose context; huge chunks dilute vector similarity and bloat prompt tokens.',
        fix: 'Start around 400–600 tokens with 50–100 token overlap and preserve heading/page metadata.',
      },
      {
        mistake: 'Embedding documents with Model A and querying with Model B',
        why: 'Different embedding models live in completely incompatible vector spaces.',
        fix: 'Always use the exact same embedding model (and version) for indexing and querying.',
      },
    ],
    whyItMattersInAI:
      'RAG is the #1 architecture for enterprise AI apps—connecting LLMs safely to private PDFs, codebases, and live knowledge without expensive retraining.',
    summary:
      'RAG retrieves relevant overlapping chunks via vector similarity and injects them into a grounded prompt—cutting hallucinations and enabling verifiable citations.',
    importantPoints: [
      'Use the exact same embedding model for documents and queries.',
      'Add chunk overlap + metadata (filename, page, section) for clean citations.',
      'Evaluate Retrieval (Recall@k) and Generation (Faithfulness) independently.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Why do we add ~10-15% overlap between adjacent text chunks?', hint: 'Boundary sentences.', solution: 'Prevents a sentence or answer split across two chunks from losing half its meaning.' },
      { id: 'ex2', prompt: 'What happens if you embed docs with `embed-v1` and query with `embed-v2`?', hint: 'Vector spaces.', solution: 'Similarity search produces garbage matches because coordinate spaces do not align.' },
      { id: 'ex3', prompt: 'Name 2 metrics to evaluate a RAG system.', hint: 'Retrieval vs Generation.', solution: 'Retrieval: Recall@k / MRR. Generation: Faithfulness (groundedness) & Answer Relevance.' },
      { id: 'ex4', prompt: 'Why might hybrid search (BM25 keyword + dense vector) beat vector-only search?', hint: 'Exact codes/acronyms.', solution: 'Keyword search excels on exact product IDs, error codes, and names where semantic vectors blur details.' },
      { id: 'ex5', prompt: 'Write a prompt rule instructing the model what to do when retrieved chunks lack the answer.', hint: 'Refusal fallback.', solution: 'If the context does not contain enough information, state clearly that the document does not cover it.' },
    ],
    challenge: {
      id: 'ch-p5-chunk',
      title: 'Overlapping Sliding-Window Chunker',
      difficulty: 'Intermediate',
      prompt: 'Write `chunk_words(text: str, size: int, overlap: int) -> list[str]` splitting text by words into chunks of at most `size` words stepping forward by `size - overlap`.',
      starterCode: `def chunk_words(text: str, size: int = 5, overlap: int = 2) -> list[str]:
    words = text.split()
    # Build overlapping word chunks
    pass
`,
      expectedBehavior: 'Produces overlapping chunks covering all words without infinite loops.',
      testCases: [{ input: '"a b c d e f g", size=4, overlap=1', expected: "['a b c d', 'd e f g']" }],
      hints: ['step = max(1, size - overlap)', 'loop i from 0 to len(words) by step; stop once i + size >= len(words)'],
      lessonId: 'p5-rag-pipeline',
      phaseId: 'phase-5',
    },
    quiz: [
      {
        id: 'q5-rag-1',
        lessonId: 'p5-rag-pipeline',
        phaseId: 'phase-5',
        topic: 'RAG Core',
        type: 'mcq',
        question: 'What is the primary purpose of Retrieval-Augmented Generation (RAG)?',
        options: ['Train a brand new LLM from scratch', 'Retrieve relevant external context at query time to ground LLM answers and reduce hallucinations', 'Compress PNG images', 'Replace HTTP APIs'],
        correctIndex: 1,
        explanation: 'RAG injects up-to-date, verifiable passages into the prompt without retraining weights.',
        wrongOptionExplanations: ['No weight training required.', 'Correct.', 'Text/multimodal retrieval.', 'Uses HTTP APIs.'],
        difficulty: 1,
      },
      {
        id: 'q5-rag-2',
        lessonId: 'p5-rag-pipeline',
        phaseId: 'phase-5',
        topic: 'Embeddings',
        type: 'debugging',
        question: 'Your RAG search returns completely irrelevant documents after upgrading ONLY the query embedding model. Why?',
        options: ['JSON syntax error', 'Document vectors and query vectors were produced by different models with incompatible vector spaces', 'Overlap was too small', 'Temperature was 0'],
        correctIndex: 1,
        explanation: 'You must re-index stored chunks whenever changing the embedding model.',
        wrongOptionExplanations: ['Not JSON.', 'Correct.', 'Doesn’t break everything completely.', 'Temperature doesn’t affect vector search.'],
        difficulty: 2,
      },
      {
        id: 'q5-rag-3',
        lessonId: 'p5-rag-pipeline',
        phaseId: 'phase-5',
        topic: 'Chunking',
        type: 'true_false',
        question: 'True or False: Overlapping chunks help prevent key sentences near chunk boundaries from being cut in half.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Overlap preserves continuity across chunk borders.',
        wrongOptionExplanations: ['Correct.', 'Overlap is specifically for boundary continuity.'],
        difficulty: 1,
      },
      {
        id: 'q5-rag-4',
        lessonId: 'p5-rag-pipeline',
        phaseId: 'phase-5',
        topic: 'Evaluation',
        type: 'mcq',
        question: 'If the retriever finds the right PDF paragraph, yet the LLM still invents an extra unsupported statistic, which RAG metric failed?',
        options: ['Recall@k', 'Faithfulness (Groundedness)', 'Embedding dimension', 'Chunk overlap'],
        correctIndex: 1,
        explanation: 'Retrieval succeeded, but the generator was not faithful to the retrieved context.',
        wrongOptionExplanations: ['Retriever succeeded.', 'Correct.', 'Not a metric.', 'Not a generation metric.'],
        difficulty: 3,
      },
      {
        id: 'q5-rag-5',
        lessonId: 'p5-rag-pipeline',
        phaseId: 'phase-5',
        topic: 'Hybrid Search',
        type: 'scenario',
        question: 'Users frequently search exact error codes like `ERR_CUDA_402` that dense embeddings miss. What upgrade solves this?',
        options: ['Raise LLM temperature to 1.5', 'Hybrid search combining BM25 keyword matching with dense vector similarity', 'Delete metadata', 'Use smaller temperature'],
        correctIndex: 1,
        explanation: 'BM25 matches exact lexical codes while dense vectors capture semantic meaning.',
        wrongOptionExplanations: ['Worsens hallucination.', 'Correct.', 'Metadata helps filtering.', 'Only affects generation.'],
        difficulty: 3,
      },
    ],
    projectApplication: 'Powers PDF Chatbot, Personal Knowledge Assistant, and College Notes AI.',
    youtubeResources: [
      ytSearch('yt-p5-rag', 'RAG From Scratch Complete Course', 'freeCodeCamp', 'freeCodeCamp RAG Retrieval Augmented Generation tutorial', 'End-to-end RAG chunking, embeddings, and vector DB guide.', 'Intermediate', '1h 30m', 'RAG pipelines'),
    ],
    documentationResources: [
      docLink('doc-p5-rag', 'Retrieval-Augmented Generation Paper (Lewis et al.)', 'arXiv', 'https://arxiv.org/pdf/2005.11401', 'pdf', 'Original foundational RAG paper.'),
      docLink('doc-p5-rag2', 'Gemini Embeddings Documentation', 'Google AI for Developers', 'https://ai.google.dev/gemini-api/docs/embeddings', 'documentation', 'Official guide to generating text embeddings.'),
    ],
    relatedLessonIds: ['p5-prompt-engineering-apis', 'p6-finetuning-lora'],
    skillTags: ['rag', 'prompt_engineering', 'llms'],
  },
];
