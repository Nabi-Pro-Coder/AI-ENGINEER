import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE8_ENGINEERING_LESSONS: Lesson[] = [
  {
    id: 'p8-git-linux-backend',
    phaseId: 'phase-8',
    moduleId: 'p8-m1',
    order: 1,
    title: 'Git, GitHub, Linux/Terminal, FastAPI, SQL & Auth',
    description: 'Master developer foundations for shipping AI apps: Git/GitHub, Linux terminal, environment variables, FastAPI REST APIs, SQL databases, and authentication/authorization.',
    difficulty: 'Intermediate',
    durationMinutes: 45,
    contentStatus: 'complete',
    subtopics: [
      'Git', 'GitHub', 'Terminal', 'Linux fundamentals', 'Environment variables',
      'Virtual environments', 'Backend fundamentals', 'FastAPI', 'APIs', 'HTTP',
      'JSON', 'SQL', 'Databases', 'Authentication', 'Authorization',
    ],
    objectives: [
      'Manage code versions cleanly with Git branches, commits, and .gitignore',
      'Build typed REST API endpoints using FastAPI and Pydantic validation',
      'Distinguish Authentication (who are you?) from Authorization (what can you access?) and use parameterized SQL queries',
    ],
    prerequisites: ['Multi-Agent Orchestration, Guardrails, Failure Handling & Evaluation'],
    simpleExplanation:
      'To turn an AI notebook into a real product, you need software engineering superpowers: **Git/GitHub** tracks every code change safely; **Linux & Terminal** let you run servers anywhere; **Environment Variables** keep secrets out of code; **FastAPI** turns Python functions into fast **HTTP/JSON APIs**; **SQL Databases** persist data reliably; and **Authentication/Authorization** ensures each user only accesses their own data.',
    realLifeAnalogy:
      'Think of launching a restaurant: Git is your recipe version binder; Linux is the kitchen infrastructure; `.env` is the locked safe for supplier keys; FastAPI is the waiter taking typed orders (`Pydantic`) to the kitchen and bringing back JSON plates; SQL is the organized ledger book; and Auth checks both your ID badge (Authentication) and which rooms your badge unlocks (Authorization).',
    technicalExplanation:
      'FastAPI leverages Python type hints + Pydantic (`BaseModel`) for automatic request validation and OpenAPI docs (`/docs`). Always pass variables into SQL via parameterized placeholders (`SELECT * FROM notes WHERE user_id = ?`, never f-strings) to eliminate SQL injection. Verify auth tokens/sessions on the server for every protected route and check resource ownership (`row.user_id == current_user.id`).',
    vocabulary: [
      { term: 'Git / GitHub', definition: 'Distributed version control (commits, branches) and cloud collaboration hosting.' },
      { term: 'FastAPI', definition: 'High-performance Python web framework using type hints and Pydantic for typed JSON APIs.' },
      { term: 'Authentication vs Authorization', definition: 'AuthN verifies identity (login); AuthZ verifies permissions/ownership.' },
      { term: 'Parameterized SQL', definition: 'Binding query values separately from SQL syntax to prevent SQL injection.' },
    ],
    examples: [
      {
        title: 'Essential Git Workflow',
        explanation: 'Branch, stage, commit, and push safely.',
        code: `git checkout -b feat/rag-api\ngit status\ngit add src/server.py\ngit commit -m "Add FastAPI RAG endpoint"\ngit push -u origin feat/rag-api`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="AI Engineer Service")

class ChatRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=2000)
    temperature: float = Field(default=0.7, ge=0.0, le=1.5)

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/api/chat")
def chat_endpoint(req: ChatRequest):
    if not req.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be blank")
    return {"echo_length": len(req.prompt), "temp": req.temperature}`,
      lineByLine: [
        { lines: 'Lines 1-4', explanation: 'Imports FastAPI and Pydantic validation constraints.' },
        { lines: 'Lines 6-8', explanation: 'Enforces strict string length and numeric bounds automatically on incoming JSON.' },
        { lines: 'Lines 10-12', explanation: 'Health endpoint used by Docker and cloud load balancers.' },
        { lines: 'Lines 14-18', explanation: 'Validates payload, rejects blanks with HTTP 400, and returns clean JSON.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Committing `.env` or API keys to Git',
        why: 'Secrets stay in Git history even if deleted in a later commit, allowing bots to scrape keys within seconds.',
        fix: 'Add `.env` and `.venv/` to `.gitignore` on day one and commit only `.env.example`.',
      },
      {
        mistake: 'Formatting SQL with Python f-strings (`f"SELECT * FROM users WHERE id={uid}"`)',
        why: 'Allows attackers to inject arbitrary SQL commands.',
        fix: 'Always use parameterized queries (`cursor.execute("SELECT ... WHERE id = ?", (uid,))`).',
      },
    ],
    whyItMattersInAI:
      'Every real AI Engineer deploys models behind typed APIs, secures user accounts, manages databases, and ships via Git and Linux.',
    summary:
      'Version code with Git, keep secrets in `.env` ignored by `.gitignore`, expose typed FastAPI JSON endpoints, parameterize SQL, and enforce AuthN/AuthZ on the server.',
    importantPoints: [
      'Never commit .env or private keys to Git.',
      'FastAPI + Pydantic automatically returns HTTP 422 on invalid input types.',
      'Authentication = identity; Authorization = permission check.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'List 3 entries that belong in every Python AI repo’s `.gitignore`.', hint: 'Secrets, venv, caches.', solution: '.env, .venv/, __pycache__/' },
      { id: 'ex2', prompt: 'Fix this SQL injection bug: `cur.execute(f"SELECT * FROM docs WHERE id = {doc_id}")`.', hint: 'Use ? placeholder.', solution: 'cur.execute("SELECT * FROM docs WHERE id = ?", (doc_id,))' },
      { id: 'ex3', prompt: 'Explain the difference between HTTP 401 and HTTP 403.', hint: 'AuthN vs AuthZ.', solution: '401 Unauthorized = not authenticated (missing/bad token); 403 Forbidden = authenticated but lacks permission.' },
      { id: 'ex4', prompt: 'Write a Pydantic model `EmbedInput` requiring `text: str` (1..5000 chars).', hint: 'Field(min_length=1, max_length=5000)', solution: 'class EmbedInput(BaseModel):\n    text: str = Field(min_length=1, max_length=5000)' },
      { id: 'ex5', prompt: 'What Linux command searches recursively for `"GEMINI_API_KEY"` inside `src/`?', hint: 'grep -rn', solution: 'grep -rn "GEMINI_API_KEY" src/' },
    ],
    challenge: {
      id: 'ch-p8-auth',
      title: 'Ownership Authorization Guard',
      difficulty: 'Intermediate',
      prompt: 'Write `authorize_note_access(request_uid: str | None, note_owner_uid: str) -> int` returning `401` if `request_uid` is None/empty, `403` if `request_uid != note_owner_uid`, or `200` if allowed.',
      starterCode: `def authorize_note_access(request_uid: str | None, note_owner_uid: str) -> int:
    # Return 401, 403, or 200
    pass
`,
      expectedBehavior: 'Enforces AuthN before AuthZ cleanly.',
      testCases: [
        { input: 'None, "u1"', expected: '401' },
        { input: '"u2", "u1"', expected: '403' },
        { input: '"u1", "u1"', expected: '200' },
      ],
      hints: ['if not request_uid: return 401', 'if request_uid != note_owner_uid: return 403'],
      lessonId: 'p8-git-linux-backend',
      phaseId: 'phase-8',
    },
    quiz: [
      {
        id: 'q8-glb-1',
        lessonId: 'p8-git-linux-backend',
        phaseId: 'phase-8',
        topic: 'Git Security',
        type: 'mcq',
        question: 'Which file should NEVER be committed to GitHub?',
        options: ['README.md', '.env containing real API keys', '.env.example with placeholders', 'requirements.txt'],
        correctIndex: 1,
        explanation: '.env holds live secrets and must stay excluded via .gitignore.',
        wrongOptionExplanations: ['Docs belong in Git.', 'Correct.', '.env.example is safe and helpful.', 'Dependencies belong in Git.'],
        difficulty: 1,
      },
      {
        id: 'q8-glb-2',
        lessonId: 'p8-git-linux-backend',
        phaseId: 'phase-8',
        topic: 'SQL Security',
        type: 'debugging',
        question: 'Why is `f"DELETE FROM notes WHERE id = {note_id}"` vulnerable?',
        options: ['Slow execution', 'SQL Injection allows attackers to manipulate query logic', 'Syntax error', 'Only works in PostgreSQL'],
        correctIndex: 1,
        explanation: 'String interpolation lets malicious input alter SQL structure; always parameterize.',
        wrongOptionExplanations: ['Security vulnerability, not speed.', 'Correct.', 'Valid SQL syntax—still dangerous.', 'Vulnerable across all SQL engines.'],
        difficulty: 2,
      },
      {
        id: 'q8-glb-3',
        lessonId: 'p8-git-linux-backend',
        phaseId: 'phase-8',
        topic: 'AuthN vs AuthZ',
        type: 'mcq',
        question: 'A user is logged in as Alice, and tries to delete Bob’s private note. Which concept blocks this?',
        options: ['Authentication', 'Authorization', 'Tokenization', 'Vectorization'],
        correctIndex: 1,
        explanation: 'Alice is authenticated, so Authorization (ownership check) must deny access to Bob’s resource.',
        wrongOptionExplanations: ['Authentication already succeeded.', 'Correct.', 'NLP concept.', 'NumPy concept.'],
        difficulty: 2,
      },
      {
        id: 'q8-glb-4',
        lessonId: 'p8-git-linux-backend',
        phaseId: 'phase-8',
        topic: 'FastAPI',
        type: 'true_false',
        question: 'True or False: FastAPI uses Pydantic models to automatically validate request JSON and generate interactive `/docs`.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Pydantic + OpenAPI is one of FastAPI’s core strengths.',
        wrongOptionExplanations: ['Correct.', 'Auto-validation and /docs are built in.'],
        difficulty: 1,
      },
      {
        id: 'q8-glb-5',
        lessonId: 'p8-git-linux-backend',
        phaseId: 'phase-8',
        topic: 'HTTP Codes',
        type: 'mcq',
        question: 'What HTTP status code does FastAPI return automatically when a request fails Pydantic schema validation?',
        options: ['200', '404', '422 Unprocessable Entity', '500'],
        correctIndex: 2,
        explanation: 'FastAPI returns 422 detailing exact field validation errors.',
        wrongOptionExplanations: ['200 is OK.', '404 is Not Found.', 'Correct.', '500 is unhandled server crash.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Foundation of the Production Full-Stack AI Application capstone.',
    youtubeResources: [
      ytSearch('yt-p8-glb', 'FastAPI, Git & SQL Full Course', 'freeCodeCamp', 'freeCodeCamp FastAPI course Python API', 'Complete hands-on FastAPI, Pydantic, and SQL API build.', 'Intermediate', '2h 0m', 'FastAPI and backend'),
    ],
    documentationResources: [
      docLink('doc-p8-glb', 'FastAPI Official Tutorial', 'Tiangolo', 'https://fastapi.tiangolo.com/tutorial/', 'documentation', 'Clear, comprehensive FastAPI user guide.'),
    ],
    relatedLessonIds: ['p7-multiagent-guardrails', 'p8-docker-deploy-prod'],
    skillTags: ['backend', 'apis', 'python'],
  },
  {
    id: 'p8-docker-deploy-prod',
    phaseId: 'phase-8',
    moduleId: 'p8-m2',
    order: 2,
    title: 'Docker, Deployment, Logging, Monitoring, Security & Rate Limiting',
    description: 'Package AI services into reproducible Docker containers, connect frontend/backend architecture, and harden production apps with logging, monitoring, security, and rate limiting.',
    difficulty: 'Advanced',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: [
      'Frontend/backend architecture', 'AI integration', 'Deployment', 'Hosting',
      'Docker', 'Logging', 'Monitoring', 'Security', 'Rate limiting', 'Production applications',
    ],
    objectives: [
      'Write a clean Dockerfile packaging Python/Node dependencies deterministically',
      'Design secure frontend -> backend AI proxy -> LLM/DB architecture',
      'Implement structured logging, latency/token monitoring, and per-user rate limiting',
    ],
    prerequisites: ['Git, GitHub, Linux/Terminal, FastAPI, SQL & Auth'],
    simpleExplanation:
      'Works on my laptop is not enough! **Docker** packs your app, exact Python version, and libraries into a portable container image that runs identically on your laptop, Cloud Run, or AWS. Once live, **Logging** records errors without leaking secrets, **Monitoring** tracks latency and token costs, and **Rate Limiting** stops abusive traffic from draining your AI API budget.',
    realLifeAnalogy:
      'Docker is a standardized shipping container—whether placed on a ship, train, or truck (Cloud Run, Fly.io, AWS), the contents inside behave identically. Rate limiting is a highway toll gate keeping traffic smooth so one reckless driver cannot jam the road.',
    technicalExplanation:
      'A clean `Dockerfile` copies `requirements.txt` BEFORE application source code so Docker caches the expensive `pip install` layer across code edits. Run containers as a non-root user, inject secrets at runtime (never bake `.env` into `COPY . .` via `.dockerignore`), expose `/health`, emit JSON structured logs with request IDs/latency/token counts (never logging PII or API keys), and enforce token-bucket or sliding-window rate limits per IP/user.',
    vocabulary: [
      { term: 'Docker Image / Container', definition: 'Immutable template (image) and isolated running instance (container) of your app + dependencies.' },
      { term: 'Rate Limiting', definition: 'Capping requests per minute per user/IP to prevent abuse and API cost spikes.' },
      { term: 'Structured Logging', definition: 'JSON-formatted logs containing timestamp, route, status, and latency for easy querying.' },
    ],
    examples: [
      {
        title: 'Production Python FastAPI Dockerfile',
        explanation: 'Copies requirements first for fast cached builds.',
        code: `FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8080
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import time
from collections import deque

class SlidingWindowLimiter:
    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.buckets: dict[str, deque[float]] = {}

    def allow(self, user_id: str, now: float | None = None) -> bool:
        t = now if now is not None else time.time()
        q = self.buckets.setdefault(user_id, deque())
        while q and t - q[0] >= self.window_seconds:
            q.popleft()
        if len(q) >= self.max_requests:
            return False
        q.append(t)
        return True`,
      lineByLine: [
        { lines: 'Lines 4-8', explanation: 'Tracks recent request timestamps per user using O(1) deque.' },
        { lines: 'Lines 12-14', explanation: 'Evicts expired timestamps older than window_seconds.' },
        { lines: 'Lines 15-18', explanation: 'Rejects if quota full; otherwise records timestamp and allows request.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Copying `.env` or `.venv` into Docker build context',
        why: 'Bakes private secrets into container image layers and bloats image size by gigabytes.',
        fix: 'Add `.env`, `.venv`, and `.git` to `.dockerignore` and pass env vars at runtime.',
      },
      {
        mistake: 'Logging full raw user prompts or authorization headers',
        why: 'Leaks PII and bearer tokens into shared log aggregators.',
        fix: 'Log metadata (request_id, user_id hash, latency_ms, token_count, status_code) only.',
      },
    ],
    whyItMattersInAI:
      'Turning prototypes into reliable, cost-controlled, containerized AI systems is what separates hobbyists from hire-ready AI Engineers.',
    summary:
      'Package apps deterministically with Docker + `.dockerignore`, protect AI endpoints with backend proxies and rate limiting, and observe health via structured JSON logs.',
    importantPoints: [
      'Copy requirements.txt before COPY . . in Dockerfiles for layer caching.',
      'Always maintain .dockerignore excluding .env, .git, and node_modules/.venv.',
      'Combine rate limits, input length caps, and server-side token budgets.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Why does `COPY requirements.txt .` come before `COPY . .` in a Dockerfile?', hint: 'Build cache.', solution: 'Docker caches the pip install layer as long as requirements.txt stays unchanged, making rebuilds 10x faster.' },
      { id: 'ex2', prompt: 'List 3 items that MUST be in `.dockerignore`.', hint: 'Secrets, git, local envs.', solution: '.env, .git, .venv (or node_modules).' },
      { id: 'ex3', prompt: 'What 4 metrics should every production LLM API log record (without leaking secrets)?', hint: 'Latency, tokens, status, model.', solution: 'request_id, model_name, latency_ms, input/output tokens, status_code.' },
      { id: 'ex4', prompt: 'Why use a Sliding Window limiter instead of no rate limiting on a public AI route?', hint: 'Cost & availability.', solution: 'Prevents a single script or bot from exhausting your Gemini API quota or spiking bills.' },
      { id: 'ex5', prompt: 'Why should containers bind to `0.0.0.0` instead of `127.0.0.1`?', hint: 'Port forwarding.', solution: 'Binding 127.0.0.1 restricts traffic inside the container loopback; 0.0.0.0 accepts forwarded host/cloud traffic.' },
    ],
    challenge: {
      id: 'ch-p8-ratelimit',
      title: 'Sliding Window Rate Limiter',
      difficulty: 'Advanced',
      prompt: 'Complete `is_allowed(timestamps: list[float], now: float, limit: int, window: float) -> bool` returning True if fewer than `limit` timestamps lie within `(now - window, now]`.',
      starterCode: `def is_allowed(timestamps: list[float], now: float, limit: int, window: float) -> bool:
    # Count timestamps with (now - t) < window and compare against limit
    pass
`,
      expectedBehavior: 'Accurately enforces sliding window quota.',
      testCases: [
        { input: '[10.0, 12.0], now=15.0, limit=2, window=10.0', expected: 'False' },
        { input: '[1.0, 12.0], now=15.0, limit=2, window=10.0', expected: 'True' },
      ],
      hints: ['recent = [t for t in timestamps if (now - t) < window]', 'return len(recent) < limit'],
      lessonId: 'p8-docker-deploy-prod',
      phaseId: 'phase-8',
    },
    quiz: [
      {
        id: 'q8-ddp-1',
        lessonId: 'p8-docker-deploy-prod',
        phaseId: 'phase-8',
        topic: 'Docker Caching',
        type: 'mcq',
        question: 'In a Dockerfile, why copy and install `requirements.txt` BEFORE `COPY . .`?',
        options: ['Docker requires alphabetical order', 'So dependency installation stays cached when only source code changes', 'To encrypt Python code', 'It reduces container RAM'],
        correctIndex: 1,
        explanation: 'Layer caching skips reinstalling all packages unless requirements.txt actually changed.',
        wrongOptionExplanations: ['No alphabetical rule.', 'Correct.', 'Does not encrypt.', 'Does not affect runtime RAM.'],
        difficulty: 2,
      },
      {
        id: 'q8-ddp-2',
        lessonId: 'p8-docker-deploy-prod',
        phaseId: 'phase-8',
        topic: 'Docker Secrets',
        type: 'true_false',
        question: 'True or False: Copying your `.env` file into a Docker image via `COPY . .` is safe as long as the image is private.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. Secrets baked into image layers leak if the image is ever shared or inspected; inject secrets at runtime.',
        wrongOptionExplanations: ['Never bake .env into Docker images.', 'Correct.'],
        difficulty: 2,
      },
      {
        id: 'q8-ddp-3',
        lessonId: 'p8-docker-deploy-prod',
        phaseId: 'phase-8',
        topic: 'Networking',
        type: 'debugging',
        question: 'Your FastAPI app runs inside Docker on `127.0.0.1:8080`, yet Cloud Run / host curl gets "Connection Refused". Why?',
        options: ['Python 3.12 broke HTTP', 'Inside a container, apps must listen on `0.0.0.0` to accept external traffic', 'Missing Matplotlib', 'Need higher temperature'],
        correctIndex: 1,
        explanation: '127.0.0.1 listens only inside the container’s private loopback interface.',
        wrongOptionExplanations: ['Unrelated.', 'Correct.', 'Unrelated.', 'Unrelated.'],
        difficulty: 2,
      },
      {
        id: 'q8-ddp-4',
        lessonId: 'p8-docker-deploy-prod',
        phaseId: 'phase-8',
        topic: 'Rate Limiting',
        type: 'mcq',
        question: 'What is the main purpose of rate limiting an AI backend endpoint?',
        options: ['Make responses longer', 'Protect against abuse, DoS, and runaway LLM API costs', 'Improve model accuracy', 'Bypass authentication'],
        correctIndex: 1,
        explanation: 'Rate limiting caps per-user/IP request frequency to protect uptime and budget.',
        wrongOptionExplanations: ['Does not lengthen outputs.', 'Correct.', 'Does not alter weights.', 'Complements authentication.'],
        difficulty: 1,
      },
      {
        id: 'q8-ddp-5',
        lessonId: 'p8-docker-deploy-prod',
        phaseId: 'phase-8',
        topic: 'Observability',
        type: 'mcq',
        question: 'Which should NEVER appear in plain-text production server logs?',
        options: ['HTTP status code', 'Latency in milliseconds', 'API keys, passwords, or raw Authorization tokens', 'Endpoint path'],
        correctIndex: 2,
        explanation: 'Secrets and credentials must always be redacted from logs.',
        wrongOptionExplanations: ['Safe and useful.', 'Safe and useful.', 'Correct.', 'Safe (without secret query params).'],
        difficulty: 1,
      },
    ],
    projectApplication: 'Completes the Production Full-Stack AI Application capstone deployment.',
    youtubeResources: [
      ytSearch('yt-p8-ddp', 'Docker Tutorial for Beginners', 'freeCodeCamp', 'freeCodeCamp Docker tutorial for beginners', 'Practical containerization guide for Python and web apps.', 'Beginner', '2h 10m', 'Docker & deployment'),
    ],
    documentationResources: [
      docLink('doc-p8-ddp', 'Docker Get Started Guide', 'Docker Docs', 'https://docs.docker.com/get-started/', 'documentation', 'Official Docker containerization documentation.'),
    ],
    relatedLessonIds: ['p8-git-linux-backend', 'p1-intro-programming'],
    skillTags: ['deployment', 'backend', 'apis'],
  },
];
