import { FutureTechnology } from '../types/academy';

export const FUTURE_TECH_PART_1: FutureTechnology[] = [
  // 1. AGENTIC AI AND AUTONOMOUS SYSTEMS
  {
    id: 'react-tool-agents',
    categoryId: 'agentic-ai',
    title: 'ReAct & Autonomous Tool-Use Agents',
    tagline: 'Bounded Observe-Plan-Act loops pairing LLM reasoning with schema-validated functions.',
    radarClassification: 'available_practical',
    maturitySummary: 'Standard production pattern supported natively via structured function calling across major frontier and open-weights models.',
    learningPriority: 'Essential',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
        publisher: 'Princeton & Google Research (arXiv:2210.03629)',
        publishedOrUpdated: '2022 (ICLR 2023)',
        url: 'https://arxiv.org/abs/2210.03629',
      },
      {
        title: 'Gemini Function Calling Documentation',
        publisher: 'Google AI for Developers',
        publishedOrUpdated: 'Updated 2025',
        url: 'https://ai.google.dev/gemini-api/docs/function-calling',
      },
    ],
    whatItIs:
      'An autonomous tool-use agent wraps a language model inside a bounded execution loop where the model alternates between reasoning about state, emitting structured tool calls, inspecting real execution observations, and deciding when the goal is satisfied.',
    whyItMatters:
      'Static text generation hallucinates current facts and cannot take actions in external software. Tool-use agents bridge natural language intent to verified databases, APIs, calculators, and code interpreters.',
    howItWorks:
      'The host runtime supplies JSON Schema tool declarations alongside the user prompt. Instead of guessing an answer, the model emits a structured tool call (`name` + `args`). Your host validates the schema, runs the allowlisted function safely, appends the observation back into working memory, and repeats up to `max_steps`.',
    prerequisites: ['Python functions & JSON', 'REST APIs', 'Prompt engineering & structured JSON outputs'],
    relatedLessonIds: ['p7-agents-loop-tools', 'p5-prompt-engineering'],
    skillsGained: ['Function calling schemas', 'Bounded loop guardrails', 'Error recovery loops', 'Tool sandboxing'],
    architectureDiagram: {
      title: 'Bounded ReAct Execution Pipeline',
      caption: 'Host-controlled tool execution ensures the model never executes arbitrary code directly.',
      nodes: [
        { id: 'n1', label: 'Goal & Memory', role: 'User intent + working history', layer: 'input' },
        { id: 'n2', label: 'LLM Planner', role: 'Reasons & selects next tool call', layer: 'core' },
        { id: 'n3', label: 'Schema Gate', role: 'Allowlist & argument validation', layer: 'store' },
        { id: 'n4', label: 'Tool Observation', role: 'API result or formatted error', layer: 'output' },
      ],
      flowSteps: [
        '1. Host sends Goal + Tool JSON Schemas + step budget to LLM Planner.',
        '2. Planner outputs either a final response or a structured tool call.',
        '3. Schema Gate validates tool name and types before running host code.',
        '4. Observation (or error text) appends to working memory until done or max_steps.',
      ],
    },
    terminology: [
      { term: 'ReAct', definition: 'Reasoning + Acting pattern interleaving thought traces with external environment tool calls.' },
      { term: 'Tool Allowlist', definition: 'Explicit dictionary of permitted functions preventing dynamic dispatch exploits.' },
      { term: 'Step Budget (max_steps)', definition: 'Hard cap on loop iterations to stop infinite retries and runaway token spend.' },
      { term: 'Self-Correction Observation', definition: 'Feeding structured tool validation errors back to the model so it can fix malformed arguments.' },
    ],
    lessons: [
      {
        id: 'ft-react-1',
        level: 'Beginner',
        title: 'From Single-Turn Chatbots to Observe-Plan-Act Loops',
        durationMinutes: 15,
        summary: 'Understand why chatbots stall on multi-step tasks and how tool loops enable verification.',
        keyConcepts: ['Stateless turn vs loop', 'Structured tool call', 'Observation feedback'],
        explanationMarkdown: `A standard chatbot performs **one forward pass** from prompt to text. If it lacks a live calculation or database record, it guesses.\n\nA **ReAct agent** introduces a loop owned by your backend code:\n1. **Observe**: Read the user goal and available history.\n2. **Plan**: Decide whether another fact or action is needed.\n3. **Act**: Output JSON naming a specific tool and arguments.\n4. **Execute & Repeat**: Your server runs the tool and returns the observation.`,
        practicalExercise: {
          prompt: 'Design a JSON Schema declaration for a `get_weather(city: str, unit: str)` tool with an enum constraint on unit.',
          hint: 'Use type "object", properties for city and unit, enum: ["celsius", "fahrenheit"], and required: ["city"].',
          solution: '{"name":"get_weather","parameters":{"type":"object","properties":{"city":{"type":"string"},"unit":{"type":"string","enum":["celsius","fahrenheit"]}},"required":["city"]}}',
        },
      },
      {
        id: 'ft-react-2',
        level: 'Intermediate',
        title: 'Error-Resilient Tool Execution & Argument Validation',
        durationMinutes: 20,
        summary: 'Prevent crashes and enable LLM self-healing when tool inputs fail validation.',
        keyConcepts: ['Schema validation', 'Graceful error strings', 'Idempotency'],
        explanationMarkdown: `Models occasionally pass wrong types or missing fields. Never let a tool exception crash your agent loop.\n\nInstead, catch validation errors cleanly and return \`"Tool Error: 'days' must be integer >= 1"\` as the observation. On the next turn, the planner inspects the error and issues a corrected call.`,
        practicalExercise: {
          prompt: 'Write a 6-line Python dispatcher `dispatch(tool_name, args, registry)` that rejects unregistered tools safely.',
          hint: 'Check `if tool_name not in registry: return f"Error: unknown tool {tool_name}"`.',
          solution: 'def dispatch(name, args, reg):\n    if name not in reg: return f"Error: {name} not allowlisted"\n    try: return str(reg[name](**args))\n    except Exception as e: return f"ToolError: {e}"',
        },
      },
      {
        id: 'ft-react-3',
        level: 'Advanced',
        title: 'Production Agent Safety: Budgets, Loops & Injection Isolation',
        durationMinutes: 25,
        summary: 'Harden agents against loops, indirect prompt injection from web pages, and destructive actions.',
        keyConcepts: ['Circuit breakers', 'Human-in-the-loop confirmation', 'Least-privilege tokens'],
        explanationMarkdown: `Autonomous agents ingest untrusted external text (emails, web pages, tickets). An attacker can hide instructions inside retrieved text to trigger unintended tool calls (**indirect prompt injection**).\n\nMitigations:\n- Split **read-only tools** from **mutating tools** (payments, deletes, emails).\n- Require explicit user confirmation gates before mutating calls.\n- Enforce strict \`max_steps\` + token cost circuit breakers.`,
        practicalExercise: {
          prompt: 'Name two controls that stop an agent compromised by indirect prompt injection from deleting user records.',
          hint: 'Think permissions and approval gates.',
          solution: '1) Scoped read-only credentials for untrusted retrieval tasks; 2) Mandatory server-side Human-in-the-Loop approval token for destructive mutations.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Bounded ReAct Tool Dispatcher in Python',
        language: 'python',
        code: `def calc(expression: str) -> str:
    allowed = set("0123456789+-*/(). ")
    if not set(expression) <= allowed:
        return "Error: unsafe characters"
    return str(eval(expression, {"__builtins__": {}}, {}))

REGISTRY = {"calc": calc}

def run_agent_step(call: dict, step: int, max_steps: int = 5) -> dict:
    if step > max_steps:
        return {"status": "halted", "reason": "max_steps_exceeded"}
    fn = REGISTRY.get(call.get("name", ""))
    if not fn:
        return {"observation": "Error: tool not in allowlist"}
    return {"observation": fn(**call.get("args", {}))}`,
        explanation: 'Demonstrates allowlisted dispatch, restricted expression evaluation, and hard step limits.',
      },
    ],
    realWorldApplications: [
      'Automated customer support triage querying order & billing APIs',
      'Data analyst copilots writing and verifying SQL/Python aggregations',
      'Developer coding assistants editing files and running unit test suites',
    ],
    industryUseCases: [
      { industry: 'FinOps & Support', scenario: 'Refund eligibility verification across CRM + Stripe logs', impact: 'Reduces manual ticket lookup latency while enforcing policy guardrails' },
      { industry: 'Software Engineering', scenario: 'Automated CI failure diagnosis & PR patch drafting', impact: 'Accelerates root-cause triage across build logs and test suites' },
    ],
    advantages: [
      'Grounds model outputs in live external data and deterministic calculations',
      'Recovers automatically from malformed intermediate queries',
    ],
    limitations: [
      'Multi-step loops multiply input token costs and tail latency',
      'Susceptible to indirect prompt injection if external outputs are trusted blindly',
    ],
    recommendedTools: [
      { name: 'Google GenAI SDK', role: 'Native structured function calling & tool declarations', licenseOrType: 'Apache 2.0', url: 'https://ai.google.dev/gemini-api/docs/function-calling' },
      { name: 'Pydantic', role: 'Strict runtime schema validation for tool arguments', licenseOrType: 'MIT', url: 'https://docs.pydantic.dev/' },
    ],
    officialDocs: [
      { title: 'Gemini Function Calling Guide', publisher: 'Google', publishedOrUpdated: '2025', url: 'https://ai.google.dev/gemini-api/docs/function-calling', note: 'Typed function schemas and parallel tool calls.' },
      { title: 'ReAct Paper (arXiv:2210.03629)', publisher: 'arXiv', publishedOrUpdated: '2022', url: 'https://arxiv.org/abs/2210.03629', note: 'Original paper uniting reasoning traces with environment actions.' },
    ],
    youtubeResources: [
      { title: 'Building AI Agents from Scratch (Tool Calling & ReAct)', channel: 'Andrej Karpathy / AI Engineering', searchQuery: 'ReAct AI agent loop function calling Python tutorial', difficulty: 'Beginner', note: 'Search curated tutorials covering pure-Python tool loops.' },
    ],
    freeResources: [
      { title: 'OWASP Top 10 for LLM Applications', source: 'OWASP', type: 'Security Guide', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', note: 'Covers excessive agency and prompt injection.' },
    ],
    playground: {
      type: 'agent_builder',
      title: 'Live ReAct Agent Tool Loop Sandbox',
      description: 'Run a real bounded Observe -> Plan -> Act loop powered by our AI backend with live tool observations.',
      starterPrompt: 'Calculate (18 * 42) + 125 and explain what tool step verified the answer.',
    },
    projectPaths: [
      {
        id: 'proj-react-beg',
        level: 'Beginner',
        title: 'CLI Research & Math Agent with Strict Tool Allowlist',
        objective: 'Build a pure-Python bounded ReAct loop supporting safe math and local markdown search.',
        requiredTools: ['Python 3.11+', 'Google GenAI SDK', 'Pydantic'],
        architecture: 'CLI Prompt -> Loop Controller (max_steps=6) -> Schema Validator -> Safe Local Tools -> Markdown Summary.',
        implementationSteps: [
          'Define Pydantic schemas for safe_calc and search_notes tools.',
          'Implement an allowlist dictionary mapping tool names to Python functions.',
          'Loop model responses until final_answer or max_steps.',
        ],
        codeSnippet: `for step in range(1, 6):\n    call = model_next_action(history)\n    if call["type"] == "final": break\n    obs = safe_execute(call["name"], call["args"])\n    history.append({"role": "tool", "content": obs})`,
        codeExplanation: 'A deterministic `for` loop guarantees execution never exceeds 5 steps while passing observations cleanly.',
        testingGuide: 'Unit test invalid tool names, division by zero, and step-cap termination.',
        deploymentGuide: 'Package as a CLI script or wrap behind a FastAPI POST endpoint with rate limiting.',
        portfolioDocTemplate: '# CLI ReAct Agent\n## Problem\nPrevent LLM math hallucinations.\n## Architecture\nBounded loop + Pydantic validation.\n## Safety Controls\nmax_steps=5, allowlist only.',
      },
      {
        id: 'proj-react-int',
        level: 'Intermediate',
        title: 'SQL & CSV Data Analyst Agent with Read-Only Guardrails',
        objective: 'Create a natural-language analytics assistant executing validated SELECT queries against SQLite.',
        requiredTools: ['FastAPI', 'SQLite', 'SQLGlot / regex validator', 'Gemini/Groq'],
        architecture: 'Frontend Query -> Agent Planner -> Read-Only SQL Validator -> SQLite Sandbox -> Chart Summary.',
        implementationSteps: [
          'Inspect database schema cleanly via PRAGMA table_info.',
          'Enforce single-statement SELECT-only checks before query execution.',
          'Feed SQLite syntax errors back to the agent for automatic self-repair.',
        ],
        codeSnippet: `if not sql.strip().lower().startswith("select") or ";" in sql.strip()[:-1]:\n    return "Error: Only single read-only SELECT statements allowed"`,
        codeExplanation: 'Rejects mutating statements (DROP/UPDATE/DELETE) and stacked queries before touching SQLite.',
        testingGuide: 'Test injection strings (`; DROP TABLE users;--`) and ensure zero mutations succeed.',
        deploymentGuide: 'Run with SQLite opened in `?mode=ro` read-only URI mode inside a stateless container.',
        portfolioDocTemplate: '# Read-Only SQL Agent\n## Threat Model\nSQL injection mitigation via parser gate + OS read-only URI.',
      },
      {
        id: 'proj-react-adv',
        level: 'Advanced',
        title: 'Human-in-the-Loop Incident Triage Agent',
        objective: 'Build an async SRE agent that diagnoses alerts automatically and pauses for signed approval before remediation.',
        requiredTools: ['TypeScript/Node or Python', 'Postgres/Firestore state', 'Webhook queue'],
        architecture: 'Alert Webhook -> Diagnostic Tools -> Risk Classifier -> Approval Gate -> Audited Remediation.',
        implementationSteps: [
          'Persist agent state checkpoints before pausing on high-risk actions.',
          'Issue signed approval tokens scoped to a specific action payload.',
          'Emit structured OpenTelemetry spans across every tool call.',
        ],
        codeSnippet: `if tool.risk == "high" and not verify_approval_token(ctx.token, action_hash):\n    return {"status": "awaiting_human_approval", "action_hash": action_hash}`,
        codeExplanation: 'Binds human approval cryptographically to the exact arguments inspected, preventing TOCTOU tampering.',
        testingGuide: 'Replay mutated tool arguments against an existing token and verify rejection.',
        deploymentGuide: 'Deploy worker + API behind IAM authentication with immutable audit logs.',
        portfolioDocTemplate: '# HITL Incident Agent\n## Highlights\nCheckpointed state resumption & signed mutation approvals.',
      },
    ],
    assessment: [
      {
        id: 'q-react-1',
        question: 'In function calling, what executes the tool function?',
        options: ['The LLM weights internally', 'Your host application runtime', 'The tokenizer', 'Browser CSS'],
        correctIndex: 1,
        explanation: 'Models emit structured JSON requesting the tool; the host application runs the actual code.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-react-2',
        question: 'Why should tool validation errors be returned to the model as observations?',
        options: ['To allow self-correction with valid arguments', 'To hide bugs from logs', 'To bypass step limits', 'To reduce prompt length'],
        correctIndex: 0,
        explanation: 'Returning crisp error text lets the planner adjust arguments on the next iteration.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-react-3',
        question: 'What attack occurs when untrusted retrieved text instructs an agent to call sensitive tools?',
        options: ['Gradient vanishing', 'Indirect prompt injection', 'Weight quantization', 'KV eviction'],
        correctIndex: 1,
        explanation: 'Untrusted data (emails, web pages) containing hidden directives causes indirect prompt injection.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-react-4',
        question: 'Which architectural invariant prevents infinite agent retry loops?',
        options: ['Higher temperature', 'Hard max_steps and token budget caps', 'Removing tool descriptions', 'Disabling schemas'],
        correctIndex: 1,
        explanation: 'Explicit iteration and cost budgets guarantee termination.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-react-5',
        question: 'Why separate read-only tools from mutating tools in production agents?',
        options: ['To enable scoped credentials and human confirmation gates', 'Because read tools need no schema', 'To increase VRAM usage', 'To disable logging'],
        correctIndex: 0,
        explanation: 'Separating side-effect capabilities limits blast radius and supports approval workflows.',
        difficulty: 'Advanced',
      },
    ],
  },

  {
    id: 'multi-agent-langgraph',
    categoryId: 'agentic-ai',
    title: 'Stateful Multi-Agent Orchestration & LangGraph',
    tagline: 'Directed cyclic state graphs with checkpoints, supervisor routing & deterministic handoffs.',
    radarClassification: 'growing_adoption',
    maturitySummary: 'Widely adopted for complex workflows needing cycles, human checkpoints, and isolated sub-agent context windows.',
    learningPriority: 'High',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'LangGraph Documentation',
        publisher: 'LangChain',
        publishedOrUpdated: '2024–2025',
        url: 'https://langchain-ai.github.io/langgraph/',
      },
    ],
    whatItIs:
      'Stateful multi-agent orchestration models workflows as explicit graphs of specialized nodes (Planner, Researcher, Coder, Critic) reading and updating a shared typed state object with persistent checkpoints.',
    whyItMatters:
      'Single monolithic prompts fail when contexts grow cluttered with 20 tool results. Separating roles keeps prompts focused, enables cyclic critique-and-revise loops, and allows pausing for human review.',
    howItWorks:
      'Developers define a typed State schema (`messages`, `plan`, `artifacts`, `revision_count`), nodes (functions or agent calls), and conditional edges that inspect state to route dynamically—such as looping back from Critic to Coder until tests pass.',
    prerequisites: ['ReAct tool agents', 'Graph data structures', 'Async Python / TypeScript'],
    relatedLessonIds: ['p7-agents-loop-tools'],
    skillsGained: ['State machine design', 'Supervisor & handoff patterns', 'Checkpointing & time-travel debug'],
    architectureDiagram: {
      title: 'Supervisor-Worker Cyclic State Graph',
      caption: 'Typed shared state passes cleanly across specialized nodes with conditional quality edges.',
      nodes: [
        { id: 's1', label: 'Shared State', role: 'Typed tasks, artifacts & revision count', layer: 'input' },
        { id: 's2', label: 'Supervisor Router', role: 'Assigns next specialist node', layer: 'core' },
        { id: 's3', label: 'Specialist Workers', role: 'Researcher, Coder, Verifier nodes', layer: 'store' },
        { id: 's4', label: 'Checkpoint Store', role: 'Resumable thread snapshots', layer: 'output' },
      ],
      flowSteps: [
        '1. User request initializes a typed State snapshot at Checkpoint 0.',
        '2. Supervisor evaluates progress and routes to the next specialist node.',
        '3. Specialist returns a partial state delta merged via reducer functions.',
        '4. Critic node routes either back to Worker (retry < cap) or to Final Output.',
      ],
    },
    terminology: [
      { term: 'State Reducer', definition: 'Pure function defining how a node output merges into global workflow state.' },
      { term: 'Conditional Edge', definition: 'Routing function selecting the next node dynamically from current state.' },
      { term: 'Checkpointer', definition: 'Durable persistence layer saving state after each superstep for resume and replay.' },
    ],
    lessons: [
      {
        id: 'ft-lg-1',
        level: 'Beginner',
        title: 'Why Workflows Need Graphs Instead of Linear Chains',
        durationMinutes: 15,
        summary: 'Compare DAG pipelines with cyclic state graphs supporting critique and retries.',
        keyConcepts: ['Cyclic critique loops', 'Role isolation', 'Typed state'],
        explanationMarkdown: `Linear chains (\`A -> B -> C\`) cannot retry if step B fails quality checks. Modeling workflows as a **state graph** lets Critic inspect an artifact and route cleanly back to Builder when tests fail.`,
        practicalExercise: {
          prompt: 'Sketch a 3-node state graph (Writer, Critic, Publisher) with its termination condition.',
          hint: 'Include `revisions < 3`.',
          solution: 'Writer -> Critic -> (if approved or revisions >= 3 -> Publisher, else -> Writer with critique notes).',
        },
      },
      {
        id: 'ft-lg-2',
        level: 'Intermediate',
        title: 'Supervisor Routing vs Peer Handoffs',
        durationMinutes: 20,
        summary: 'Choose the right topology to control latency and avoid routing ping-pong.',
        keyConcepts: ['Central supervisor', 'Swarm handoffs', 'Context trimming'],
        explanationMarkdown: `In a **Supervisor** pattern, one coordinator picks specialists and filters what context each receives. In **Peer Handoffs**, active agents transfer control directly. Always trim full tool logs between handoffs so downstream agents see clean summaries.`,
        practicalExercise: {
          prompt: 'Why pass summarized artifacts between agents rather than full raw message history?',
          hint: 'Context pollution and cost.',
          solution: 'Reduces token cost, avoids distracting irrelevant tool traces, and improves downstream accuracy.',
        },
      },
      {
        id: 'ft-lg-3',
        level: 'Advanced',
        title: 'Durable Checkpointing, Replay & Parallel Fan-Out',
        durationMinutes: 25,
        summary: 'Persist state per step to survive crashes and execute independent research branches concurrently.',
        keyConcepts: ['Map-reduce fan-out', 'Interrupt breakpoints', 'Deterministic replay'],
        explanationMarkdown: `Checkpointing each superstep enables **human interrupts** (pause before sending an email, resume hours later) and **parallel fan-out** where 5 sub-queries execute concurrently and reduce into one report.`,
        practicalExercise: {
          prompt: 'How do reducers prevent race conditions during parallel node fan-out?',
          hint: 'Append or key-merge rather than blind overwrite.',
          solution: 'Annotated reducers (like list concatenation or ID-keyed merges) deterministically combine concurrent deltas.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Minimal Cyclic State Graph in Pure Python',
        language: 'python',
        code: `def run_workflow(goal: str, max_revisions: int = 2) -> dict:
    state = {"goal": goal, "draft": "", "approved": False, "rev": 0}
    while not state["approved"] and state["rev"] <= max_revisions:
        state["draft"] = f"Draft v{state['rev']+1} for {state['goal']}"
        state["approved"] = state["rev"] >= 1
        state["rev"] += 1
    return state

print(run_workflow("Deploy RAG"))`,
        explanation: 'Illustrates explicit typed state transitions and bounded cyclic revision without hidden magic.',
      },
    ],
    realWorldApplications: [
      'Deep-research report generators fanning out parallel search sub-agents',
      'Automated QA suites pairing Code Generator + Test Runner + Fixer nodes',
    ],
    industryUseCases: [
      { industry: 'Enterprise Compliance', scenario: 'Extract clauses -> Cross-check policy -> Legal sign-off', impact: 'Provides auditable step checkpoints and human approval states' },
    ],
    advantages: ['Deterministic control flow around probabilistic LLM calls', 'Built-in pause/resume & debuggability'],
    limitations: ['Added latency when too many agents chatter unnecessarily', 'Harder to tune when routing rules conflict'],
    recommendedTools: [
      { name: 'LangGraph', role: 'Stateful cyclic agent orchestration', licenseOrType: 'MIT', url: 'https://langchain-ai.github.io/langgraph/' },
      { name: 'OpenAI Agents SDK / CrewAI', role: 'Lightweight handoff & role orchestration', licenseOrType: 'MIT', url: 'https://openai.github.io/openai-agents-python/' },
    ],
    officialDocs: [
      { title: 'LangGraph Concepts & State', publisher: 'LangChain', publishedOrUpdated: '2025', url: 'https://langchain-ai.github.io/langgraph/concepts/low_level/', note: 'Covers nodes, edges, reducers, and checkpointers.' },
    ],
    youtubeResources: [
      { title: 'Stateful Multi-Agent Workflows with LangGraph', channel: 'LangChain / AI Engineering', searchQuery: 'LangGraph multi agent workflow state graph tutorial', difficulty: 'Intermediate', note: 'Covers supervisor and cyclic critique architectures.' },
    ],
    freeResources: [
      { title: 'Building Effective Agents', source: 'Anthropic Engineering Blog', type: 'Engineering Guide', url: 'https://www.anthropic.com/engineering/building-effective-agents', note: 'Compares simple workflows vs complex multi-agent patterns.' },
    ],
    playground: {
      type: 'multi_agent',
      title: 'Live Multi-Agent Pipeline Orchestrator',
      description: 'Execute a real 3-stage Planner -> Engineer -> Critic workflow via our AI backend and inspect handoffs.',
      starterPrompt: 'Design a fault-tolerant webhook ingestion pipeline with idempotency keys.',
    },
    projectPaths: [
      {
        id: 'proj-lg-beg',
        level: 'Beginner',
        title: 'Two-Node Writer & Critic Loop',
        objective: 'Implement a bounded Draft -> Critique -> Revise loop in Python or TypeScript.',
        requiredTools: ['Python / TypeScript', 'Gemini or Groq API'],
        architecture: 'Input Topic -> Draft Node -> Rubric Critic -> Conditional Retry.',
        implementationSteps: ['Define a state dictionary.', 'Create Draft and Critic prompts returning structured JSON.', 'Cap retries at 2 iterations.'],
        codeSnippet: `if critic["score"] >= 8 or state["attempts"] >= 2:\n    return state["draft"]`,
        codeExplanation: 'Stops looping as soon as threshold quality is met or retry budget expires.',
        testingGuide: 'Verify termination when Critic always scores < 8.',
        deploymentGuide: 'Expose via FastAPI endpoint returning all intermediate revisions.',
        portfolioDocTemplate: '# Bounded Draft-Critic Pipeline\nDemonstrates cyclic quality refinement with capped cost.',
      },
      {
        id: 'proj-lg-int',
        level: 'Intermediate',
        title: 'Supervisor Research Team with Parallel Sub-Queries',
        objective: 'Build a coordinator splitting complex questions into 3 focused web/doc queries and synthesizing citations.',
        requiredTools: ['LangGraph or AsyncIO', 'Vector/Search Tool', 'Structured Output'],
        architecture: 'Supervisor -> Parallel Researchers -> Deduplicator -> Citation Writer.',
        implementationSteps: ['Generate sub-questions list.', 'Run asyncio.gather across workers.', 'Deduplicate findings before synthesis.'],
        codeSnippet: `findings = await asyncio.gather(*(research_worker(q) for q in sub_queries[:3]))`,
        codeExplanation: 'Bounds fan-out width to 3 concurrent workers for predictable latency.',
        testingGuide: 'Measure speedup vs sequential execution and test empty result handling.',
        deploymentGuide: 'Stream SSE progress events per node to the UI.',
        portfolioDocTemplate: '# Parallel Research Orchestrator\nShows map-reduce agent pattern with citation grounding.',
      },
      {
        id: 'proj-lg-adv',
        level: 'Advanced',
        title: 'Checkpointed Multi-Agent Feature Builder with HITL Gate',
        objective: 'Persist workflow state across steps and pause for human approval before applying generated patches.',
        requiredTools: ['Postgres/SQLite Checkpointer', 'Git diff generator', 'Unit test runner'],
        architecture: 'Spec -> Planner -> Coder -> Sandboxed Pytest -> Human Gate -> Patch Apply.',
        implementationSteps: ['Save state snapshot per node.', 'Run tests inside isolated container.', 'Pause and require explicit resume payload.'],
        codeSnippet: `checkpoint_save(thread_id, step_id, state)`,
        codeExplanation: 'Enables safe resumption after human sign-off or worker restart.',
        testingGuide: 'Simulate process crash mid-graph and verify recovery from latest checkpoint.',
        deploymentGuide: 'Deploy stateful worker pool backed by Postgres checkpoints.',
        portfolioDocTemplate: '# Checkpointed Coding Agent\nFull durable execution with sandbox verification.',
      },
    ],
    assessment: [
      {
        id: 'q-lg-1',
        question: 'What primary limitation of linear chains do cyclic state graphs solve?',
        options: ['Inability to loop back for critique and retry', 'Lack of JSON parsing', 'Higher GPU clock speeds', 'Removing tokenizers'],
        correctIndex: 0,
        explanation: 'Cycles allow verifier nodes to route failed outputs back to worker nodes cleanly.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-lg-2',
        question: 'What is the role of a Checkpointer in multi-agent orchestration?',
        options: ['Persisting state snapshots for human pause/resume and fault recovery', 'Compressing images', 'Increasing temperature', 'Replacing embeddings'],
        correctIndex: 0,
        explanation: 'Checkpointers serialize thread state between supersteps.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-lg-3',
        question: 'Why trim raw tool outputs between agent handoffs?',
        options: ['Prevent context pollution and lower token cost', 'Force hallucination', 'Disable routing', 'Bypass schemas'],
        correctIndex: 0,
        explanation: 'Focused summaries keep each specialist agent sharper and cheaper.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-lg-4',
        question: 'What handles combining concurrent deltas during parallel fan-out?',
        options: ['State reducer functions', 'Dropout layers', 'Byte-pair encoding', 'CORS headers'],
        correctIndex: 0,
        explanation: 'Reducers deterministically merge concurrent node state updates.',
        difficulty: 'Advanced',
      },
      {
        id: 'q-lg-5',
        question: 'When should you prefer a single prompt workflow over multi-agent orchestration?',
        options: ['When a single well-prompted call or deterministic workflow solves the task reliably', 'Whenever you want slower latency', 'Always avoid single prompts', 'Only for 1M token inputs'],
        correctIndex: 0,
        explanation: 'Complexity should match task requirements; simple workflows beat unnecessary multi-agent overhead.',
        difficulty: 'Beginner',
      },
    ],
  },

  // 2. LLM ENGINEERING AND ADVANCED MODELS
  {
    id: 'reasoning-test-time-compute',
    categoryId: 'llm-engineering',
    title: 'Test-Time Compute & Reasoning Models',
    tagline: 'Scaling deliberation tokens at inference time with verification and RL-trained reasoning traces.',
    radarClassification: 'growing_adoption',
    maturitySummary: 'Actively transforming coding, math, and planning workloads across frontier reasoning models (o-series, Gemini Thinking, DeepSeek-R1).',
    learningPriority: 'High',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning',
        publisher: 'DeepSeek-AI (arXiv:2501.12948)',
        publishedOrUpdated: 'January 2025',
        url: 'https://arxiv.org/abs/2501.12948',
      },
      {
        title: 'Scaling LLM Test-Time Compute Optimally',
        publisher: 'Snell et al. (arXiv:2408.03314)',
        publishedOrUpdated: 'August 2024',
        url: 'https://arxiv.org/abs/2408.03314',
      },
    ],
    whatItIs:
      'Test-time compute shifts budget from only scaling training size to letting models spend extra thinking tokens at inference—exploring, backtracking, self-verifying, or scoring multiple candidate paths before emitting a final answer.',
    whyItMatters:
      'Hard algorithmic, mathematical, and architectural problems cannot always be solved in one greedy forward pass. Deliberate thinking budgets improve accuracy dramatically on multi-constraint reasoning.',
    howItWorks:
      'Models trained via Reinforcement Learning on verifiable rewards (math/code tests) learn to emit internal chain-of-thought reasoning (`<think>` tokens), test edge cases, catch contradictions, and revise before answering. Engineers tune `thinkingBudget` or Best-of-N verification at runtime.',
    prerequisites: ['Transformer decoding basics', 'Reinforcement Learning concepts', 'Evaluation metrics'],
    relatedLessonIds: ['p4-attention-transformers', 'p6-lora-finetuning'],
    skillsGained: ['Thinking budget routing', 'Best-of-N verification', 'Latency vs accuracy tradeoffs'],
    architectureDiagram: {
      title: 'Adaptive Test-Time Compute Router',
      caption: 'Route simple queries to fast low-latency models and complex problems to deeper thinking budgets.',
      nodes: [
        { id: 'r1', label: 'Complexity Classifier', role: 'Scores query reasoning depth', layer: 'input' },
        { id: 'r2', label: 'Fast Path', role: 'Direct low-thinking response', layer: 'core' },
        { id: 'r3', label: 'Reasoning Path', role: 'Extended thinking / Best-of-N', layer: 'store' },
        { id: 'r4', label: 'Verifier Gate', role: 'Unit tests / schema / reward check', layer: 'output' },
      ],
      flowSteps: [
        '1. Incoming prompt complexity is scored by router heuristics or lightweight classifier.',
        '2. Trivial lookups take Fast Path for sub-second UX.',
        '3. Hard coding/math tasks allocate higher test-time reasoning tokens.',
        '4. Optional Best-of-N verifier checks candidate answers against deterministic tests.',
      ],
    },
    terminology: [
      { term: 'Test-Time Compute', definition: 'Allocating additional inference FLOPs/tokens per query via extended thinking or search.' },
      { term: 'Process Reward Model (PRM)', definition: 'Scorer evaluating intermediate reasoning steps rather than only the final answer.' },
      { term: 'RLVR', definition: 'Reinforcement Learning with Verifiable Rewards (e.g., passing unit tests or exact math checks).' },
    ],
    lessons: [
      {
        id: 'ft-ttc-1',
        level: 'Beginner',
        title: 'Training-Time Scaling vs Test-Time Compute',
        durationMinutes: 15,
        summary: 'Understand why thinking longer at inference often beats simply using a larger non-reasoning model.',
        keyConcepts: ['System 1 vs System 2 analogy', 'Thinking tokens', 'Latency cost'],
        explanationMarkdown: `Standard autoregressive LLMs spend roughly equal compute per output token. Complex puzzles need System-2 deliberation: checking assumptions, spotting dead ends, and backtracking before committing to an answer.`,
        practicalExercise: {
          prompt: 'Identify 2 tasks suited for extended test-time compute and 2 tasks where it wastes money.',
          hint: 'Think deterministic complex proofs vs FAQ lookups.',
          solution: 'Suited: Multi-file bug fixing, formal constraint scheduling. Wasteful: Sentiment tagging, greeting replies.',
        },
      },
      {
        id: 'ft-ttc-2',
        level: 'Intermediate',
        title: 'Best-of-N Sampling, Self-Consistency & Verifiers',
        durationMinutes: 20,
        summary: 'Combine multiple sampled reasoning paths with majority voting or deterministic code verifiers.',
        keyConcepts: ['Majority voting', 'Temperature sampling', 'Deterministic verifier'],
        explanationMarkdown: `Even without a specialized reasoning model, sampling N=5 diverse solutions at ` + '`temp=0.7`' + ` and selecting the candidate that passes unit tests (**Best-of-N + Verifier**) yields massive reliability gains on code generation.`,
        practicalExercise: {
          prompt: 'Write Python pseudocode for Best-of-N code selection using a pytest verifier.',
          hint: 'Loop N candidates, execute tests, return first passing candidate.',
          solution: 'for cand in sample_n(prompt, n=4):\n    if run_unit_tests(cand): return cand\nreturn fallback',
        },
      },
      {
        id: 'ft-ttc-3',
        level: 'Advanced',
        title: 'Cost-Aware Difficulty Routing & Prompting Reasoning Models',
        durationMinutes: 25,
        summary: 'Avoid over-prompting reasoning models with forced step-by-step templates; focus on constraints and verification.',
        keyConcepts: ['Clear goal constraints', 'Overthinking mitigation', 'Budget routing'],
        explanationMarkdown: `Unlike older LLMs, RL-trained reasoning models break down problems natively inside internal thinking tokens. Telling them *how* to think step-by-step can degrade performance—instead specify exact **goal criteria, schemas, and edge cases**, and route simple tasks away from heavy thinking budgets.`,
        practicalExercise: {
          prompt: 'Why can forcing rigid few-shot reasoning templates hurt modern RL-trained reasoning models?',
          hint: 'Internal search freedom vs rigid imitation.',
          solution: 'They already optimize internal search via RL; rigid CoT templates can restrict exploration or add redundant tokens.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Simple Self-Consistency Majority Vote Helper',
        language: 'python',
        code: `from collections import Counter

def self_consistency_vote(candidates: list[str]) -> tuple[str, float]:
    counts = Counter(c.strip() for c in candidates if c.strip())
    winner, votes = counts.most_common(1)[0]
    confidence = votes / max(1, len(candidates))
    return winner, round(confidence, 2)

print(self_consistency_vote(["42", "41", "42", "42"]))`,
        explanation: 'Aggregates multiple independent reasoning samples and surfaces empirical agreement confidence.',
      },
    ],
    realWorldApplications: ['Algorithmic competitive programming & compiler repair', 'Financial contract consistency auditing', 'Automated math & theorem checking'],
    industryUseCases: [
      { industry: 'Developer Tools', scenario: 'Automated test-driven PR synthesis & edge-case refactoring', impact: 'Higher pass@1 accuracy on complex multi-module bugs' },
    ],
    advantages: ['Solves multi-step problems greedy decoding fails on', 'Provides clear knob between speed and accuracy'],
    limitations: ['Significantly higher TTFT latency and output token billing', 'Can overthink trivial prompts if unrouted'],
    recommendedTools: [
      { name: 'Gemini Thinking Models', role: 'Configurable thinking budget inference', licenseOrType: 'API', url: 'https://ai.google.dev/gemini-api/docs/thinking' },
      { name: 'DeepSeek-R1 / Qwen QwQ', role: 'Open-weights RL reasoning models', licenseOrType: 'MIT / Apache 2.0', url: 'https://arxiv.org/abs/2501.12948' },
    ],
    officialDocs: [
      { title: 'Gemini Thinking Guide', publisher: 'Google', publishedOrUpdated: '2025', url: 'https://ai.google.dev/gemini-api/docs/thinking', note: 'Covers thinking budgets and cost control.' },
    ],
    youtubeResources: [
      { title: 'DeepSeek-R1 & Test-Time Compute Explained', channel: 'AI Explained / Yannic Kilcher', searchQuery: 'test time compute DeepSeek R1 GRPO explained', difficulty: 'Intermediate', note: 'Breaks down RLVR and scaling inference compute.' },
    ],
    freeResources: [
      { title: 'Scaling LLM Test-Time Compute Optimally', source: 'arXiv', type: 'Paper', url: 'https://arxiv.org/abs/2408.03314', note: 'Empirical study comparing Best-of-N, PRMs, and model scaling.' },
    ],
    playground: {
      type: 'model_compare',
      title: 'Direct vs Deliberative Reasoning Comparator',
      description: 'Compare fast direct answering against structured step-by-step verification on any engineering dilemma using our AI backend.',
      starterPrompt: 'A microservice suffers intermittent duplicate charges during network timeouts. Design the minimal exact fix.',
    },
    projectPaths: [
      {
        id: 'proj-ttc-beg',
        level: 'Beginner',
        title: 'Best-of-N Unit-Tested Code Synthesizer',
        objective: 'Generate 3 candidate Python functions and automatically pick the one passing pytest assertions.',
        requiredTools: ['Python', 'Pytest', 'Gemini or Groq API'],
        architecture: 'Spec + Tests -> Candidate Sampler -> Subprocess Pytest Runner -> Best Passing Function.',
        implementationSteps: ['Define problem + test suite.', 'Sample 3 solutions.', 'Run isolated test checks and report pass rate.'],
        codeSnippet: `for idx, code in enumerate(samples):\n    if run_sandbox_tests(code, tests): return idx, code`,
        codeExplanation: 'Replaces subjective judgment with deterministic test execution.',
        testingGuide: 'Benchmark pass rate vs single-shot N=1 on 10 tricky Python tasks.',
        deploymentGuide: 'Run verifier inside isolated WebAssembly or container sandbox.',
        portfolioDocTemplate: '# Verifier-Guided Code Gen\nEmpirically measures Best-of-N gain over N=1.',
      },
      {
        id: 'proj-ttc-int',
        level: 'Intermediate',
        title: 'Complexity-Aware Reasoning Router',
        objective: 'Route easy questions to fast models and hard logic tasks to high-reasoning configurations while logging cost.',
        requiredTools: ['TypeScript / Python', 'Fast & Reasoning Model tiers'],
        architecture: 'Prompt -> Lightweight Difficulty Scorer -> Dual Tier Router -> Cost Telemetry.',
        implementationSteps: ['Define complexity rubric (easy/hard).', 'Measure latency and token spend across both routes.', 'Report savings vs uniform high-budget execution.'],
        codeSnippet: `tier = "reasoning" if difficulty_score(prompt) >= 0.7 else "fast"`,
        codeExplanation: 'Saves 60–80% inference spend on simple queries without sacrificing accuracy on hard ones.',
        testingGuide: 'Evaluate 20 mixed prompts checking accuracy and total tokens.',
        deploymentGuide: 'Deploy as an OpenAI-compatible proxy middleware.',
        portfolioDocTemplate: '# Adaptive Compute Router\nCost/latency optimization across reasoning tiers.',
      },
      {
        id: 'proj-ttc-adv',
        level: 'Advanced',
        title: 'Tree-Search Verifier for Multi-Constraint Planning',
        objective: 'Implement beam search over intermediate reasoning steps scored by constraint checkers.',
        requiredTools: ['Python', 'Async LLM client', 'Deterministic constraint validator'],
        architecture: 'Root Goal -> Expand K Steps -> Score Constraints -> Prune -> Optimal Plan.',
        implementationSteps: ['Model state steps explicitly.', 'Score partial plans for constraint violations.', 'Keep top-B beams until solved.'],
        codeSnippet: `beams = sorted(next_states, key=score_constraints, reverse=True)[:beam_width]`,
        codeExplanation: 'Prunes invalid branches early instead of waiting until the end of a long generation.',
        testingGuide: 'Test on scheduling or dependency-ordering puzzles.',
        deploymentGuide: 'Track step expansions and expose trace UI.',
        portfolioDocTemplate: '# Constraint-Pruned Beam Reasoner\nTree search paired with symbolic verifiers.',
      },
    ],
    assessment: [
      {
        id: 'q-ttc-1',
        question: 'What is the core idea of test-time compute scaling?',
        options: ['Spending additional computation/tokens during inference to verify and refine answers', 'Removing attention layers', 'Storing weights on HDD', 'Training with batch size 1'],
        correctIndex: 0,
        explanation: 'Test-time compute trades inference latency/tokens for higher reasoning accuracy.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-ttc-2',
        question: 'What does RLVR stand for in reasoning model training?',
        options: ['Reinforcement Learning with Verifiable Rewards', 'Recursive Latent Vector Routing', 'Random Linear Value Reduction', 'Runtime Latency Variance Rate'],
        correctIndex: 0,
        explanation: 'RLVR trains models against exact verifiable checkers like unit tests or math answers.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-ttc-3',
        question: 'Why combine Best-of-N sampling with unit tests in code synthesis?',
        options: ['Deterministic tests reliably filter out flawed samples', 'It eliminates prompts', 'It halves VRAM needs', 'It removes syntax highlighting'],
        correctIndex: 0,
        explanation: 'Verifiers reliably identify which generated sample actually executes properly.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-ttc-4',
        question: 'When does routing simple FAQ requests to a heavy reasoning model hurt UX?',
        options: ['It adds unnecessary thinking latency and token cost', 'It makes answers too short', 'It breaks UTF-8 encoding', 'It disables HTTPS'],
        correctIndex: 0,
        explanation: 'Simple lookups gain little from extended thinking while paying latency/cost penalties.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-ttc-5',
        question: 'How does a Process Reward Model (PRM) differ from an Outcome Reward Model (ORM)?',
        options: ['PRM scores intermediate reasoning steps rather than only the final answer', 'PRM compresses weights to INT4', 'PRM only runs in CSS', 'There is no difference'],
        correctIndex: 0,
        explanation: 'PRMs evaluate step-by-step correctness to guide search and prune early errors.',
        difficulty: 'Advanced',
      },
    ],
  },

  {
    id: 'mixture-of-experts',
    categoryId: 'llm-engineering',
    title: 'Mixture-of-Experts (MoE) Architectures',
    tagline: 'Sparse conditional routing activating only a small fraction of weights per generated token.',
    radarClassification: 'available_practical',
    maturitySummary: 'Powers modern high-efficiency open and frontier LLMs (Mixtral, DeepSeek-V3, Qwen-MoE), slashing per-token FLOPs.',
    learningPriority: 'High',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'Switch Transformers: Scaling to Trillion Parameter Models',
        publisher: 'Fedus et al. (arXiv:2101.03961)',
        publishedOrUpdated: '2021 (JMLR 2022)',
        url: 'https://arxiv.org/abs/2101.03961',
      },
      {
        title: 'Mixtral of Experts (arXiv:2401.04088)',
        publisher: 'Mistral AI',
        publishedOrUpdated: 'January 2024',
        url: 'https://arxiv.org/abs/2401.04088',
      },
    ],
    whatItIs:
      'Mixture-of-Experts (MoE) replaces each dense Transformer Feed-Forward Network (FFN) with N parallel expert FFNs plus a lightweight learned Router network that activates only the top-K experts (e.g., 2 of 8) per token.',
    whyItMatters:
      'A 47B total parameter MoE model can run with roughly the active FLOPs of a 12B dense model—giving massive knowledge capacity at fast inference speeds.',
    howItWorks:
      'For every token hidden vector `x`, a linear gating layer computes logits over `N` experts, applies softmax, selects top-K experts, computes weighted outputs `sum(w_i * Expert_i(x))`, and uses auxiliary load-balancing loss during training so all experts specialize evenly.',
    prerequisites: ['Transformer FFN blocks', 'Softmax & matrix multiplication', 'GPU VRAM concepts'],
    relatedLessonIds: ['p4-attention-transformers'],
    skillsGained: ['Sparse routing math', 'VRAM vs active-FLOP sizing', 'Load balancing intuition'],
    architectureDiagram: {
      title: 'Sparse Top-2 Mixture-of-Experts Layer',
      caption: 'All parameters stay loaded in VRAM, while only Top-K experts compute per token.',
      nodes: [
        { id: 'm1', label: 'Token Hidden State', role: 'Post-attention embedding vector', layer: 'input' },
        { id: 'm2', label: 'Gating Router', role: 'Top-K softmax weight selector', layer: 'core' },
        { id: 'm3', label: 'Expert FFNs (1..N)', role: 'Only K experts execute per token', layer: 'store' },
        { id: 'm4', label: 'Weighted Sum', role: 'Combined sparse layer output', layer: 'output' },
      ],
      flowSteps: [
        '1. Attention output enters the MoE Router gate.',
        '2. Gate scores N experts and picks the Top-K (e.g., Top-2).',
        '3. Selected expert FFN blocks run on the token vector.',
        '4. Outputs combine via normalized gate weights.',
      ],
    },
    terminology: [
      { term: 'Active Parameters', definition: 'Subset of weights actually computed for a single token forward pass.' },
      { term: 'Expert Collapse', definition: 'Training failure where the router sends all tokens to 1-2 experts, wasting capacity.' },
      { term: 'Auxiliary Load-Balancing Loss', definition: 'Penalty term encouraging uniform token distribution across experts.' },
    ],
    lessons: [
      {
        id: 'ft-moe-1',
        level: 'Beginner',
        title: 'Why Total Parameters != Inference Speed in MoE',
        durationMinutes: 15,
        summary: 'Separate total capacity (VRAM footprint) from active parameters (compute latency).',
        keyConcepts: ['Total vs Active params', 'Memory footprint trade-off', 'FFN sparsity'],
        explanationMarkdown: `In a dense 70B model, every token multiplies through all 70B parameters. In a **47B active-13B MoE**, all 47B weights must fit into GPU memory (VRAM), yet each token only computes 13B parameters—making generation dramatically faster.`,
        practicalExercise: {
          prompt: 'If a model has 8 experts of 5B each + 7B shared layers and routes Top-2 per token, compute Total vs Active params.',
          hint: 'Total = 7 + 8*5; Active = 7 + 2*5.',
          solution: 'Total = 47B parameters (VRAM needed). Active per token = 17B parameters (compute cost).',
        },
      },
      {
        id: 'ft-moe-2',
        level: 'Intermediate',
        title: 'Router Gating Math & Load-Balancing Collapse',
        durationMinutes: 20,
        summary: 'Inspect Top-K softmax routing and why routers collapse without balancing losses.',
        keyConcepts: ['Gate logits', 'Expert collapse', 'Auxiliary loss / loss-free bias'],
        explanationMarkdown: `Without balancing pressure, a lucky expert gets slightly better early gradients, attracts more tokens, learns faster, and starves all other experts (**expert collapse**). Switch/Mixtral use auxiliary balancing loss; newer designs like DeepSeek-V3 adjust dynamic router bias terms without hurting language loss.`,
        practicalExercise: {
          prompt: 'Why does expert collapse ruin the benefit of MoE scaling?',
          hint: 'Unused parameters still consume VRAM.',
          solution: 'Unused experts hold memory without contributing representational capacity, collapsing MoE into a smaller dense model.',
        },
      },
      {
        id: 'ft-moe-3',
        level: 'Advanced',
        title: 'Serving MoE in Production: Expert Parallelism & Memory Bandwidth',
        durationMinutes: 25,
        summary: 'Analyze batch-size effects and why single-user MoE serving is memory-bandwidth bound.',
        keyConcepts: ['Expert parallelism', 'All-to-all dispatch', 'Batching efficiency'],
        explanationMarkdown: `At batch size 1, every token loads K experts from HBM; at batch size 128, nearly *all* N experts are touched across the batch, turning memory loads into high arithmetic intensity matrix multiplies via **grouped GEMM** kernels.`,
        practicalExercise: {
          prompt: 'Explain why increasing concurrent batch size boosts GPU utilization more strongly on MoE than small dense models.',
          hint: 'Amortizing expert weight reads across tokens.',
          solution: 'Once an expert weight matrix is fetched into SRAM for a batch, multiple tokens routed to that expert reuse the loaded weights.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Pure-NumPy Top-2 MoE Router Simulation',
        language: 'python',
        code: `import math

def top2_route(logits: list[float]) -> list[tuple[int, float]]:
    indexed = sorted(enumerate(logits), key=lambda x: x[1], reverse=True)[:2]
    m = max(v for _, v in indexed)
    exps = [(idx, math.exp(val - m)) for idx, val in indexed]
    denom = sum(e for _, e in exps)
    return [(idx, round(e / denom, 4)) for idx, e in exps]

print(top2_route([0.2, 2.4, -0.5, 1.8, 0.1, 0.9, -1.2, 0.4]))`,
        explanation: 'Demonstrates numerically stable Top-2 softmax renormalization over expert gate scores.',
      },
    ],
    realWorldApplications: ['High-throughput multi-tenant enterprise LLM APIs', 'Code completion models requiring fast token streaming'],
    industryUseCases: [
      { industry: 'Cloud AI Platforms', scenario: 'Serving frontier intelligence at mid-tier latency budgets', impact: 'Cuts active FLOPs 3–5x compared to equivalent dense models' },
    ],
    advantages: ['Scales knowledge capacity cheaply in FLOPs', 'Faster decode per token than equal-capacity dense models'],
    limitations: ['High total VRAM requirement (must store all experts)', 'All-to-all communication overhead across multi-GPU nodes'],
    recommendedTools: [
      { name: 'vLLM / SGLang', role: 'Optimized fused MoE inference kernels', licenseOrType: 'Apache 2.0', url: 'https://docs.vllm.ai/' },
    ],
    officialDocs: [
      { title: 'Hugging Face Mixture of Experts Explained', publisher: 'Hugging Face', publishedOrUpdated: '2024', url: 'https://huggingface.co/blog/moe', note: 'Visual walkthrough of sparse MoE layers and routing.' },
    ],
    youtubeResources: [
      { title: 'Mixture of Experts (MoE) & Switch Transformers Explained', channel: 'Umar Jamil / Yannic Kilcher', searchQuery: 'Mixture of Experts MoE transformer explained math', difficulty: 'Intermediate', note: 'Covers sparse gating and load balancing.' },
    ],
    freeResources: [
      { title: 'Mixtral of Experts Paper', source: 'arXiv', type: 'Paper', url: 'https://arxiv.org/abs/2401.04088', note: 'Reference sparse 8x7B architecture.' },
    ],
    playground: {
      type: 'prompt_engineering',
      title: 'Structured Routing & Schema Prompt Tester',
      description: 'Test expert-style task routing prompts and inspect structured JSON responses live.',
      starterPrompt: 'Classify this engineering query into an expert domain (infra, security, rag, finetune) with confidence.',
    },
    projectPaths: [
      {
        id: 'proj-moe-beg',
        level: 'Beginner',
        title: 'MoE VRAM & Active FLOPs Sizing Calculator',
        objective: 'Build a Python CLI tool calculating VRAM vs active compute for dense and MoE specs.',
        requiredTools: ['Python'],
        architecture: 'Model Config Input -> Dense vs MoE Memory/FLOP Estimator -> Markdown Table.',
        implementationSteps: ['Read total experts, active top-K, hidden dim.', 'Compute FP16 and Q4 memory.', 'Compare active FLOPs ratio.'],
        codeSnippet: `vram_gb = (total_params_b * bytes_per_param)`,
        codeExplanation: 'Highlights why MoE still demands high VRAM despite fast token generation.',
        testingGuide: 'Verify calculations against Mixtral 8x7B (46.7B total, 12.9B active).',
        deploymentGuide: 'Publish as a lightweight Python package.',
        portfolioDocTemplate: '# MoE Capacity Calculator\nClarifies VRAM vs compute tradeoffs for deployment sizing.',
      },
      {
        id: 'proj-moe-int',
        level: 'Intermediate',
        title: 'Semantic Prompt Router for Specialized SLMs',
        objective: 'Build an application-level MoE router dispatching coding, SQL, and prose prompts to specialized models.',
        requiredTools: ['Python', 'Embeddings / Fast Classifier', 'FastAPI'],
        architecture: 'Query -> Intent Gate -> Model A / B / C -> Unified Response.',
        implementationSteps: ['Define 3 domain benchmarks.', 'Train or configure semantic router.', 'Measure accuracy and latency vs general fallback.'],
        codeSnippet: `target = route_domain(embed(prompt))`,
        codeExplanation: 'Applies MoE specialization principles at the microservices serving layer.',
        testingGuide: 'Verify routing precision on 30 labeled prompts.',
        deploymentGuide: 'Run behind unified `/v1/chat/completions` proxy.',
        portfolioDocTemplate: '# Application-Level Model Router\nAchieves specialist quality at lower serving cost.',
      },
      {
        id: 'proj-moe-adv',
        level: 'Advanced',
        title: 'Toy Sparse MoE Block in PyTorch with Load-Balance Loss',
        objective: 'Implement a trainable PyTorch MoE layer tracking expert utilization histograms.',
        requiredTools: ['PyTorch'],
        architecture: 'Input Tensor -> Gate Linear -> TopK Mask -> Expert MLPs -> Aux Balance Loss.',
        implementationSteps: ['Implement Top-2 gating.', 'Add auxiliary importance * load loss.', 'Plot expert selection counts over 500 steps.'],
        codeSnippet: `aux_loss = num_experts * torch.sum(fraction_routed * mean_gate_prob)`,
        codeExplanation: 'Penalizes imbalanced expert selection to prevent collapse during training.',
        testingGuide: 'Assert gradient flow through selected experts and verify near-uniform load.',
        deploymentGuide: 'Document ablation comparing aux_loss=0 vs aux_loss=0.01.',
        portfolioDocTemplate: '# PyTorch Sparse MoE Layer\nBenchmarks load balancing and specialization dynamics.',
      },
    ],
    assessment: [
      {
        id: 'q-moe-1',
        question: 'In an MoE model, why is VRAM usage still tied to total parameters rather than active parameters?',
        options: ['Any token might route to any expert, so all experts must remain resident in memory', 'Routers double precision', 'Tokenizers store every weight', 'Attention runs twice'],
        correctIndex: 0,
        explanation: 'All expert weights must stay accessible because routing decisions vary per token.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-moe-2',
        question: 'Which Transformer sub-layer does MoE typically replace with parallel experts?',
        options: ['The Feed-Forward Network (FFN / MLP)', 'The input UTF-8 decoder', 'Positional sine table only', 'Loss cross-entropy'],
        correctIndex: 0,
        explanation: 'Standard MoE architectures replicate the FFN block into N sparse experts.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-moe-3',
        question: 'What problem does auxiliary load-balancing loss solve?',
        options: ['Expert collapse where the router sends nearly all tokens to 1-2 experts', 'Overfitting images', 'HTTPS timeouts', 'Tokenizer casing'],
        correctIndex: 0,
        explanation: 'Load balancing ensures all experts train evenly rather than collapsing onto a small subset.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-moe-4',
        question: 'How does Top-2 routing compute the final MoE token output?',
        options: ['Weighted sum of the top 2 selected experts using normalized gate weights', 'Concatenating all 8 experts', 'Dropping the token', 'Averaging attention keys'],
        correctIndex: 0,
        explanation: 'Only the Top-K experts execute and combine via their normalized router weights.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-moe-5',
        question: 'Why does distributed Expert Parallelism introduce all-to-all communication?',
        options: ['Tokens must be dispatched across GPUs hosting their assigned experts and gathered back', 'Disk reads are synchronous', 'JSON parsing blocks', 'Prompts exceed 4GB'],
        correctIndex: 0,
        explanation: 'When experts live on separate GPUs, token activations travel across NVLink/network to match expert placement.',
        difficulty: 'Advanced',
      },
    ],
  },

  // 3. RAG, GRAPHRAG AND VECTOR DATABASES
  {
    id: 'hybrid-rag-reranking',
    categoryId: 'rag-vector-db',
    title: 'Hybrid RAG, Contextual Retrieval & Reranking',
    tagline: 'Combining BM25 keyword precision, dense HNSW vectors, and cross-encoder rerankers.',
    radarClassification: 'available_practical',
    maturitySummary: 'The baseline production architecture for grounded enterprise search and citation-backed assistants.',
    learningPriority: 'Essential',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'Contextual Retrieval Engineering Guide',
        publisher: 'Anthropic',
        publishedOrUpdated: 'September 2024',
        url: 'https://www.anthropic.com/news/contextual-retrieval',
      },
      {
        title: 'Qdrant Hybrid Search & RRF Documentation',
        publisher: 'Qdrant',
        publishedOrUpdated: '2025',
        url: 'https://qdrant.tech/articles/hybrid-search/',
      },
    ],
    whatItIs:
      'Hybrid RAG merges lexical keyword search (BM25) with dense semantic embeddings using Reciprocal Rank Fusion (RRF), then refines top candidates through a Cross-Encoder Reranker before injecting grounded context into the LLM.',
    whyItMatters:
      'Pure vector search often misses exact SKU codes, error strings (`ERR_503`), or acronyms, while pure keyword search misses synonyms. Hybrid search + reranking fixes both failure modes simultaneously.',
    howItWorks:
      'Documents are chunked with overlap (optionally enriched with document-level context headers), indexed in parallel by BM25 and HNSW vector indexes. Queries retrieve Top-25 from each, fuse rankings via RRF `1/(k + rank)`, rerank Top-25 with a cross-encoder down to Top-5, and synthesize answers with inline citations.',
    prerequisites: ['Text embeddings & cosine similarity', 'Tokenization', 'Python / REST APIs'],
    relatedLessonIds: ['p5-embeddings-rag'],
    skillsGained: ['Chunking & contextual headers', 'BM25 + dense RRF fusion', 'Cross-encoder reranking & RAG evals'],
    architectureDiagram: {
      title: 'Two-Stage Hybrid Retrieval + Reranking Funnel',
      caption: 'High-recall parallel retrieval narrowed by high-precision cross-encoder scoring.',
      nodes: [
        { id: 'hr1', label: 'Query & Chunks', role: 'Contextualized text slices', layer: 'input' },
        { id: 'hr2', label: 'BM25 + Dense Vector', role: 'Lexical exact + semantic recall', layer: 'store' },
        { id: 'hr3', label: 'RRF + Cross-Encoder', role: 'Rank fusion & pairwise scoring', layer: 'core' },
        { id: 'hr4', label: 'Cited Synthesis', role: 'Grounded answer with sources', layer: 'output' },
      ],
      flowSteps: [
        '1. Query enters parallel BM25 lexical and dense HNSW vector retrievers.',
        '2. Reciprocal Rank Fusion merges candidate lists fairly without raw score calibration.',
        '3. Cross-Encoder scores query+chunk pairs jointly for high precision Top-K.',
        '4. LLM answers strictly from Top-K chunks with verifiable inline source IDs.',
      ],
    },
    terminology: [
      { term: 'Reciprocal Rank Fusion (RRF)', definition: 'Scale-invariant formula `sum(1 / (60 + rank))` combining disparate search rankings.' },
      { term: 'Cross-Encoder Reranker', definition: 'Transformer taking `[query, chunk]` jointly to output precise relevance scores.' },
      { term: 'Contextual Retrieval', definition: 'Prepending a short LLM-generated document summary prefix to each chunk before embedding.' },
    ],
    lessons: [
      {
        id: 'ft-hrag-1',
        level: 'Beginner',
        title: 'Why Vector Search Alone Fails on Real Enterprise Queries',
        durationMinutes: 15,
        summary: 'See where cosine embeddings stumble on part numbers and why BM25 complements them.',
        keyConcepts: ['Exact match vs synonym match', 'Chunk overlap', 'Citation grounding'],
        explanationMarkdown: `Ask a pure vector database for error code \`CUDA_ERROR_OUT_OF_MEMORY\` and it may rank vague memory articles above the exact flag fix. Pairing **BM25 lexical search** with dense vectors captures both literal identifiers and conceptual meaning.`,
        practicalExercise: {
          prompt: 'Give an example query where BM25 beats vector search, and one where vector search beats BM25.',
          hint: 'Exact IDs vs paraphrased questions.',
          solution: 'BM25 wins: "Error code E-4092-B". Vector wins: "How do I prevent my GPU from running out of RAM during LoRA?"',
        },
      },
      {
        id: 'ft-hrag-2',
        level: 'Intermediate',
        title: 'Reciprocal Rank Fusion (RRF) & Cross-Encoder Reranking',
        durationMinutes: 20,
        summary: 'Merge heterogeneous scores reliably and understand Bi-Encoder vs Cross-Encoder accuracy.',
        keyConcepts: ['RRF formula', 'Bi-encoder latency', 'Cross-encoder precision'],
        explanationMarkdown: `BM25 scores can range \`0..30\` while cosine similarity sits in \`-1..1\`, making naive linear addition fragile. **RRF** ignores raw scores and fuses ranks cleanly: \`1 / (60 + rank)\`. Next, a Cross-Encoder attends across query and passage tokens simultaneously for sharp Top-5 ranking.`,
        practicalExercise: {
          prompt: 'Compute the RRF score (k=60) for a doc ranked #1 in BM25 and #3 in Vector search.',
          hint: '1/(60+1) + 1/(60+3).',
          solution: '1/61 + 1/63 ≈ 0.01639 + 0.01587 = 0.03226.',
        },
      },
      {
        id: 'ft-hrag-3',
        level: 'Advanced',
        title: 'Contextual Retrieval & RAG Evaluation (Faithfulness vs Recall)',
        durationMinutes: 25,
        summary: 'Fix orphaned pronouns in chunks and measure retrieval vs generation separately.',
        keyConcepts: ['Contextual chunk prefix', 'Recall@K', 'Grounded faithfulness'],
        explanationMarkdown: `A standalone chunk reading \`"Revenue grew 14% in Q3"\` loses which company or year it describes. Prefixing each chunk with \`[Doc: Acme 2025 Q3 Report — Finance section]\` prevents orphaned context. Always evaluate **Retrieval Recall@K** separately from **Generation Faithfulness**.`,
        practicalExercise: {
          prompt: 'If a RAG system gives wrong answers despite retrieving the right chunk at rank 1, which component needs tuning?',
          hint: 'Retrieval succeeded; check synthesis.',
          solution: 'The Generator prompt / context formatting or model reasoning—not the retriever.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Reciprocal Rank Fusion (RRF) in 12 Lines of Python',
        language: 'python',
        code: `def reciprocal_rank_fusion(bm25_ids: list[str], vec_ids: list[str], k: int = 60) -> list[tuple[str, float]]:
    scores = {}
    for ranked in (bm25_ids, vec_ids):
        for rank, doc_id in enumerate(ranked, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores.items(), key=lambda x: x[1], reverse=True)

print(reciprocal_rank_fusion(["d2", "d1", "d3"], ["d1", "d4", "d2"]))`,
        explanation: 'Scale-free fusion combining lexical BM25 and dense vector rankings cleanly.',
      },
    ],
    realWorldApplications: ['Internal engineering runbook & codebase Q&A', 'Customer policy & compliance citation assistants'],
    industryUseCases: [
      { industry: 'SaaS & Legal', scenario: 'Contract clause retrieval across 50k PDFs', impact: 'Cuts missed exact citations while supporting conceptual searches' },
    ],
    advantages: ['Significantly lower hallucination rates', 'No model weight retraining required when docs update'],
    limitations: ['Reranking adds 80–250ms per query', 'Poor chunking strategies still corrupt downstream synthesis'],
    recommendedTools: [
      { name: 'Qdrant / pgvector', role: 'Vector & sparse-dense hybrid storage', licenseOrType: 'Apache 2.0 / PostgreSQL', url: 'https://qdrant.tech/documentation/' },
      { name: 'rank-bm25 / SentenceTransformers', role: 'Local lexical & cross-encoder scoring', licenseOrType: 'Apache 2.0', url: 'https://www.sbert.net/' },
    ],
    officialDocs: [
      { title: 'Qdrant Hybrid Search Architecture', publisher: 'Qdrant', publishedOrUpdated: '2025', url: 'https://qdrant.tech/articles/hybrid-search/', note: 'Covers sparse+dense vectors and RRF fusion.' },
    ],
    youtubeResources: [
      { title: 'Hybrid RAG, Reranking & Contextual Retrieval', channel: 'AI Engineer / LangChain', searchQuery: 'hybrid RAG BM25 reranking contextual retrieval Python', difficulty: 'Intermediate', note: 'Practical retrieval tuning guide.' },
    ],
    freeResources: [
      { title: 'Contextual Retrieval Technical Post', source: 'Anthropic', type: 'Engineering Article', url: 'https://www.anthropic.com/news/contextual-retrieval', note: 'Benchmarks combining contextual embeddings, BM25, and reranking.' },
    ],
    playground: {
      type: 'rag_retrieval',
      title: 'Live Hybrid RAG Chunking & Scoring Sandbox',
      description: 'Edit corpus text, tune chunk size, overlap, Top-K, and lexical/semantic hybrid weights with live chunk scoring and optional AI synthesis.',
      starterPrompt: 'How does PagedAttention prevent KV cache memory waste?',
    },
    projectPaths: [
      {
        id: 'proj-hrag-beg',
        level: 'Beginner',
        title: 'Hybrid Markdown Search Engine (BM25 + Cosine + RRF)',
        objective: 'Index local markdown documentation and retrieve cited snippets using true RRF hybrid ranking.',
        requiredTools: ['Python', 'rank-bm25', 'Embeddings / TF-IDF'],
        architecture: 'Markdown Loader -> Chunker -> Dual Indexes -> RRF Merger -> Cited Output.',
        implementationSteps: ['Split docs preserving headings.', 'Build BM25 + vector cosine rankers.', 'Fuse lists with RRF(k=60).'],
        codeSnippet: `score[doc] += 1.0 / (60 + rank)`,
        codeExplanation: 'Normalizes disparate retrieval scales purely via rank positions.',
        testingGuide: 'Create 10 test queries (5 exact codes, 5 paraphrases) and verify Top-3 recall.',
        deploymentGuide: 'Serve as a fast FastAPI search microservice.',
        portfolioDocTemplate: '# Hybrid RRF Search Engine\nDemonstrates measurable Recall@3 improvements over dense-only.',
      },
      {
        id: 'proj-hrag-int',
        level: 'Intermediate',
        title: 'Contextual Chunk Enricher + Cross-Encoder Reranker',
        objective: 'Add contextual document headers at ingest and a two-stage reranking pipeline at query time.',
        requiredTools: ['Qdrant / pgvector', 'bge-reranker or CrossEncoder', 'FastAPI'],
        architecture: 'Ingest Header Enricher -> Top-25 Hybrid -> Cross-Encoder Top-5 -> Cited Answer.',
        implementationSteps: ['Prepend section breadcrumbs to chunks.', 'Fetch Top-25 candidates.', 'Rerank pairs down to Top-5.'],
        codeSnippet: `reranked = cross_encoder.predict([(query, c.text) for c in top25])`,
        codeExplanation: 'Full cross-attention catches subtle negations missed by cosine similarity.',
        testingGuide: 'Benchmark Recall@5 before and after contextual prefixes.',
        deploymentGuide: 'Cache reranker model in GPU/CPU worker memory.',
        portfolioDocTemplate: '# Contextual Two-Stage RAG\nIncludes before/after latency and Recall@5 metrics.',
      },
      {
        id: 'proj-hrag-adv',
        level: 'Advanced',
        title: 'Multi-Tenant ACL-Enforced RAG Pipeline with Eval CI',
        objective: 'Enforce document-level access control inside vector filters and automate faithfulness checks in CI.',
        requiredTools: ['PostgreSQL + pgvector', 'Auth JWT groups', 'Automated LLM judge eval'],
        architecture: 'JWT Claims -> Pre-Filtered pgvector Query -> Reranker -> Grounded Generator -> CI Eval.',
        implementationSteps: ['Attach `allowed_roles` metadata on chunks.', 'Filter inside SQL BEFORE Top-K limit.', 'Run CI eval dataset on every prompt/chunk change.'],
        codeSnippet: `WHERE allowed_groups && $1 ORDER BY embedding <=> $2 LIMIT 20`,
        codeExplanation: 'Pre-filtering inside the DB prevents leaked documents from ever entering prompt context.',
        testingGuide: 'Verify unauthorized role queries return 0 restricted chunks.',
        deploymentGuide: 'Deploy with HNSW index + connection pooling.',
        portfolioDocTemplate: '# ACL-Hardened Enterprise RAG\nZero cross-tenant data leakage + automated eval suite.',
      },
    ],
    assessment: [
      {
        id: 'q-hrag-1',
        question: 'Why does RRF combine ranks instead of adding raw BM25 and cosine scores directly?',
        options: ['Their numeric scales differ wildly and vary per query', 'BM25 outputs images', 'Cosine outputs strings', 'RRF drops all metadata'],
        correctIndex: 0,
        explanation: 'BM25 is unbounded while cosine similarity sits in [-1, 1], making rank fusion scale-invariant.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-hrag-2',
        question: 'Why run Cross-Encoder reranking only on Top-25 candidates instead of 1M documents?',
        options: ['Cross-encoders evaluate every query+chunk pair jointly and are too slow over millions of docs', 'Vector DBs forbid rerankers', 'Cross-encoders lack embeddings', 'They cannot run on Python'],
        correctIndex: 0,
        explanation: 'Two-stage retrieval gets speed from bi-encoders/BM25 and precision from cross-encoders.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-hrag-3',
        question: 'What problem does Contextual Retrieval solve?',
        options: ['Ambiguous chunks losing document/entity context when split apart', 'GPU driver crashes', 'CSS alignment', 'Weight decay'],
        correctIndex: 0,
        explanation: 'Prepending concise situational context prevents orphaned pronouns and missing headers.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-hrag-4',
        question: 'In a multi-tenant RAG system, when MUST role permissions be filtered?',
        options: ['Before/during database retrieval so unauthorized text never enters LLM context', 'After the LLM generates an answer', 'Only in browser CSS', 'Never'],
        correctIndex: 0,
        explanation: 'Post-generation filtering risks leaking restricted facts inside the answer.',
        difficulty: 'Advanced',
      },
      {
        id: 'q-hrag-5',
        question: 'Which pair of metrics separately diagnoses retriever vs generator failures?',
        options: ['Retrieval Recall@K and Generation Faithfulness', 'FPS and CSS grid', 'Learning rate and dropout', 'VRAM and clock Hz'],
        correctIndex: 0,
        explanation: 'Recall@K measures retrieval quality; faithfulness measures whether the LLM sticks to retrieved facts.',
        difficulty: 'Intermediate',
      },
    ],
  },

  {
    id: 'graph-rag',
    categoryId: 'rag-vector-db',
    title: 'GraphRAG & Knowledge Graph Retrieval',
    tagline: 'Entity-relationship graphs & hierarchical community summaries for global multi-hop reasoning.',
    radarClassification: 'growing_adoption',
    maturitySummary: 'Emerging enterprise companion to vector RAG when answering dataset-wide themes and multi-hop relational queries.',
    learningPriority: 'Strategic',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'From Local to Global: A Graph RAG Approach (Microsoft Research)',
        publisher: 'Edge et al. (arXiv:2404.16130)',
        publishedOrUpdated: 'April 2024',
        url: 'https://arxiv.org/abs/2404.16130',
      },
      {
        title: 'Microsoft GraphRAG Documentation',
        publisher: 'Microsoft Open Source',
        publishedOrUpdated: '2024–2025',
        url: 'https://microsoft.github.io/graphrag/',
      },
    ],
    whatItIs:
      'GraphRAG extracts structured entities, relationships, and hierarchical community clusters from unstructured text into a Knowledge Graph, combining local neighborhood traversal with global community summaries.',
    whyItMatters:
      'Standard vector RAG struggles on corpus-wide sensemaking ("What are the top 5 systemic risks across 2,000 incident reports?") and multi-hop links ("Which supplier affects components used in Product X?").',
    howItWorks:
      'During indexing, an LLM extracts `(Entity A) -[RELATION]-> (Entity B)` triples, runs graph community detection (such as Leiden clustering), and pre-summarizes communities bottom-up. At query time, Local Search traverses entity neighborhoods while Global Search runs map-reduce across community summaries.',
    prerequisites: ['Hybrid RAG fundamentals', 'Basic graph theory (nodes & edges)', 'Structured JSON extraction'],
    relatedLessonIds: ['p5-embeddings-rag'],
    skillsGained: ['Entity-relation extraction', 'Community summarization', 'Local vs Global graph routing'],
    architectureDiagram: {
      title: 'GraphRAG Indexing & Local/Global Query Pipeline',
      caption: 'Combines entity-graph traversal with map-reduce community summaries.',
      nodes: [
        { id: 'gr1', label: 'Documents', role: 'Unstructured corpus text', layer: 'input' },
        { id: 'gr2', label: 'Entity Extractor', role: 'Nodes, edges & claim triples', layer: 'core' },
        { id: 'gr3', label: 'Knowledge Graph', role: 'Leiden communities + summaries', layer: 'store' },
        { id: 'gr4', label: 'Local / Global Answer', role: 'Multi-hop or corpus-wide synthesis', layer: 'output' },
      ],
      flowSteps: [
        '1. Indexing extracts entities and typed relationships from text chunks.',
        '2. Graph clustering groups tightly linked entities into hierarchical communities.',
        '3. Community reports summarize high-level corpus themes offline.',
        '4. Queries route to Local neighborhood traversal or Global map-reduce.',
      ],
    },
    terminology: [
      { term: 'Knowledge Triple', definition: 'Structured fact `(Subject, Predicate, Object)` forming a graph edge.' },
      { term: 'Leiden Clustering', definition: 'Modularity-based algorithm partitioning graphs into cohesive communities.' },
      { term: 'Global vs Local Search', definition: 'Map-reduce over thematic community summaries vs k-hop ego-network traversal.' },
    ],
    lessons: [
      {
        id: 'ft-gr-1',
        level: 'Beginner',
        title: 'Where Vector Top-K Stumbles: Global Themes & Multi-Hop Links',
        durationMinutes: 15,
        summary: 'Identify exact query types that justify GraphRAG over cheaper flat vector search.',
        keyConcepts: ['Multi-hop traversal', 'Global corpus summarization', 'Indexing cost'],
        explanationMarkdown: `Top-5 vector chunks only capture 5 small windows of a corpus. If a question requires linking Fact A (page 12) -> Entity B -> Fact C (page 490), or summarizing themes across 5,000 docs, a **Knowledge Graph** preserves those explicit relational bridges.`,
        practicalExercise: {
          prompt: 'Write 1 query suited for flat Hybrid RAG and 1 query suited for GraphRAG.',
          hint: 'Single-fact lookup vs dataset-wide synthesis.',
          solution: 'Hybrid RAG: "What is our PTO policy?" GraphRAG: "Which recurring failure themes connect Vendor A and Vendor B across all postmortems?"',
        },
      },
      {
        id: 'ft-gr-2',
        level: 'Intermediate',
        title: 'Extracting Clean Entity-Relation Schemas Without Graph Sprawl',
        durationMinutes: 20,
        summary: 'Normalize entity aliases (`OpenAI` vs `OpenAI Inc.`) so graphs do not fragment.',
        keyConcepts: ['Canonical entity resolution', 'Typed ontologies', 'Deduplication'],
        explanationMarkdown: `Unconstrained extraction produces messy duplicate nodes (\`"PyTorch"\`, \`"pytorch library"\`, \`"Torch"\`). Constrain relation types with an explicit domain schema and run **entity resolution** (blocking + cosine/alias merge) before writing edges.`,
        practicalExercise: {
          prompt: 'How do you prevent duplicate nodes when the same person appears as "Dr. Chen" and "Sarah Chen"?',
          hint: 'Alias resolution & co-reference.',
          solution: 'Extract canonical aliases per chunk and merge nodes whose normalized names + embedding descriptions exceed a high similarity threshold.',
        },
      },
      {
        id: 'ft-gr-3',
        level: 'Advanced',
        title: 'Hybrid Graph + Vector Routing & Incremental Updates',
        durationMinutes: 25,
        summary: 'Control indexing costs by reserving GraphRAG for high-value datasets and routing queries dynamically.',
        keyConcepts: ['Incremental community updates', 'Indexing token budget', 'Dual graph+vector store'],
        explanationMarkdown: `Full LLM graph extraction across large corpora can cost orders of magnitude more tokens at ingest than plain embeddings. Production teams use **Hybrid Routing**: cheap vector+BM25 handles factual lookups, while GraphRAG serves multi-hop dependency and executive theme queries.`,
        practicalExercise: {
          prompt: 'Why is incremental document addition harder in GraphRAG than in a flat vector DB?',
          hint: 'Communities and global summaries span multiple docs.',
          solution: 'New documents can merge clusters or alter community summaries, requiring targeted community re-summarization.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Lightweight 2-Hop Neighborhood Traversal in Python',
        language: 'python',
        code: `GRAPH = {
    "ServiceA": [("DEPENDS_ON", "AuthDB"), ("CALLS", "PaymentAPI")],
    "PaymentAPI": [("RUNS_ON", "ClusterWest")],
}

def two_hop_context(start: str) -> list[str]:
    facts = []
    for rel1, nbr1 in GRAPH.get(start, []):
        facts.append(f"{start} -[{rel1}]-> {nbr1}")
        for rel2, nbr2 in GRAPH.get(nbr1, []):
            facts.append(f"{nbr1} -[{rel2}]-> {nbr2}")
    return facts

print(two_hop_context("ServiceA"))`,
        explanation: 'Retrieves explicit multi-hop dependency paths unavailable in isolated text chunks.',
      },
    ],
    realWorldApplications: ['Supply-chain & dependency risk analysis', 'Biomedical literature entity-interaction exploration', 'Legal & M&A multi-document due diligence'],
    industryUseCases: [
      { industry: 'Cybersecurity & SRE', scenario: 'Tracing blast radius across microservice & CVE dependency graphs', impact: 'Answers 3-hop impact questions accurately' },
    ],
    advantages: ['Excels at multi-hop relational reasoning and corpus-wide thematic questions', 'Explicit explainable entity paths'],
    limitations: ['High LLM token cost and latency at indexing time', 'Sensitive to noisy entity extraction without entity resolution'],
    recommendedTools: [
      { name: 'Microsoft GraphRAG', role: 'Community-summarized global/local graph RAG', licenseOrType: 'MIT', url: 'https://microsoft.github.io/graphrag/' },
      { name: 'Neo4j / NetworkX', role: 'Graph storage & Cypher traversal', licenseOrType: 'GPL / BSD', url: 'https://neo4j.com/docs/' },
    ],
    officialDocs: [
      { title: 'Microsoft GraphRAG Docs', publisher: 'Microsoft', publishedOrUpdated: '2025', url: 'https://microsoft.github.io/graphrag/', note: 'Architecture and indexing pipeline reference.' },
    ],
    youtubeResources: [
      { title: 'GraphRAG vs Vector RAG Explained', channel: 'Neo4j / Microsoft Research', searchQuery: 'GraphRAG Microsoft Neo4j knowledge graph RAG explained', difficulty: 'Intermediate', note: 'Covers entity extraction and Leiden community summaries.' },
    ],
    freeResources: [
      { title: 'From Local to Global: Graph RAG Paper', source: 'arXiv', type: 'Paper', url: 'https://arxiv.org/abs/2404.16130', note: 'Foundational GraphRAG research paper.' },
    ],
    playground: {
      type: 'vector_embeddings',
      title: 'Semantic Concept & Entity Neighborhood Explorer',
      description: 'Inspect semantic similarity distances, nearest neighbors, and 2D concept clustering on custom entity phrases.',
    },
    projectPaths: [
      {
        id: 'proj-gr-beg',
        level: 'Beginner',
        title: 'In-Memory NetworkX Entity Graph Extractor',
        objective: 'Extract structured entity triples from technical notes and query 2-hop paths.',
        requiredTools: ['Python', 'NetworkX', 'Structured JSON LLM extraction'],
        architecture: 'Notes -> Triple Extractor -> NetworkX Graph -> 2-Hop BFS Path Context.',
        implementationSteps: ['Define 4 allowed relation types.', 'Extract JSON triples.', 'Serialize 2-hop neighborhoods for Q&A.'],
        codeSnippet: `nx.single_source_shortest_path_length(G, entity, cutoff=2)`,
        codeExplanation: 'Collects exact multi-hop relationships cleanly around any matched entity.',
        testingGuide: 'Verify 2-hop answer works when facts span two separate notes.',
        deploymentGuide: 'Persist adjacency JSON cleanly per workspace.',
        portfolioDocTemplate: '# Mini GraphRAG\nShows explicit 2-hop relational context retrieval.',
      },
      {
        id: 'proj-gr-int',
        level: 'Intermediate',
        title: 'Neo4j + Vector Hybrid Retriever',
        objective: 'Combine vector chunk search for entry entities with Cypher graph expansion.',
        requiredTools: ['Neo4j', 'Vector Index', 'Python FastAPI'],
        architecture: 'Query -> Vector Match Seed Nodes -> Cypher 2-Hop Expand -> LLM Answer.',
        implementationSteps: ['Index chunk + entity embeddings.', 'Run Cypher traversal on Top-5 seed nodes.', 'Display graph sub-edges alongside cited answer.'],
        codeSnippet: `MATCH (e:Entity)-[r*1..2]-(nbr) WHERE e.id IN $seeds RETURN e, r, nbr LIMIT 40`,
        codeExplanation: 'Bounds traversal hops and limit to prevent hub-node explosion.',
        testingGuide: 'Benchmark query latency on 10k nodes with super-node limits.',
        deploymentGuide: 'Run Neo4j Aura/Docker + FastAPI API.',
        portfolioDocTemplate: '# Hybrid Vector-Cypher RAG\nUnites semantic discovery with structured graph hops.',
      },
      {
        id: 'proj-gr-adv',
        level: 'Advanced',
        title: 'Leiden Community Summarizer for Global Corpus Queries',
        objective: 'Partition a technical corpus into hierarchical clusters and answer dataset-wide synthesis questions.',
        requiredTools: ['graspologic / igraph', 'Async map-reduce LLM pipeline'],
        architecture: 'Graph -> Leiden Communities -> Bottom-Up Reports -> Map-Reduce Global Query.',
        implementationSteps: ['Cluster graph into 2 hierarchy levels.', 'Summarize each cluster with relevance scores.', 'Aggregate partial answers into global report.'],
        codeSnippet: `partials = [ask_community(query, rep) for rep in community_reports]`,
        codeExplanation: 'Allows answering thematic questions touching the entire knowledge base.',
        testingGuide: 'Compare completeness on global questions vs Top-5 vector baseline.',
        deploymentGuide: 'Run indexing as scheduled batch job.',
        portfolioDocTemplate: '# Hierarchical Community GraphRAG\nSupports global sensemaking over large corpora.',
      },
    ],
    assessment: [
      {
        id: 'q-gr-1',
        question: 'Which query pattern highlights GraphRAG strengths over flat Top-5 vector search?',
        options: ['Corpus-wide thematic synthesis and multi-hop entity relationships', 'Single typo spellcheck', 'Exact 1-line JSON parsing', 'Resizing PNG images'],
        correctIndex: 0,
        explanation: 'Graphs capture cross-document bridges and community themes missed by isolated Top-K chunks.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-gr-2',
        question: 'Why is entity resolution necessary before inserting extracted triples into a graph?',
        options: ['To merge aliases like "PyTorch" and "pytorch lib" into one canonical node', 'To delete all edges', 'To increase prompt size', 'To disable vector search'],
        correctIndex: 0,
        explanation: 'Alias fragmentation breaks multi-hop connections across documents.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-gr-3',
        question: 'What is the main operational tradeoff of GraphRAG vs standard vector RAG?',
        options: ['Much higher LLM token cost during graph indexing', 'Zero storage usage', 'Works without text', 'Cannot handle English'],
        correctIndex: 0,
        explanation: 'Running entity extraction and community summaries consumes substantially more indexing tokens.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-gr-4',
        question: 'How does Global Search answer dataset-wide questions?',
        options: ['Map-reduce across pre-computed community summaries', 'Reading 1 random chunk', 'Re-training weights per query', 'Using regex only'],
        correctIndex: 0,
        explanation: 'Global Search maps the query across community reports and reduces highest-scoring findings.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-gr-5',
        question: 'Why enforce `LIMIT` and hop depth caps on Cypher graph expansions?',
        options: ['High-degree hub nodes can otherwise explode subgraph size past context limits', 'Graphs lack edges', 'Cypher requires it syntactically always', 'To remove citations'],
        correctIndex: 0,
        explanation: 'Bounded BFS prevents popular hub nodes from pulling thousands of noisy neighbors into prompt context.',
        difficulty: 'Advanced',
      },
    ],
  },

  // 4. MULTIMODAL AI
  {
    id: 'vision-language-models',
    categoryId: 'multimodal-ai',
    title: 'Vision-Language Models (VLMs) & Spatial Grounding',
    tagline: 'Aligning patch-encoded visual tokens directly inside Transformer backbones for UI, OCR & chart understanding.',
    radarClassification: 'available_practical',
    maturitySummary: 'Production-ready across frontier APIs and open models (Qwen2.5-VL, Llama 4 Scout, Gemma 3) for document parsing and UI comprehension.',
    learningPriority: 'Essential',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'An Image is Worth 16x16 Words (ViT)',
        publisher: 'Dosovitskiy et al. (arXiv:2010.11929)',
        publishedOrUpdated: '2020 (ICLR 2021)',
        url: 'https://arxiv.org/abs/2010.11929',
      },
      {
        title: 'Gemini Multimodal Image Understanding Docs',
        publisher: 'Google AI',
        publishedOrUpdated: '2025',
        url: 'https://ai.google.dev/gemini-api/docs/image-understanding',
      },
    ],
    whatItIs:
      'Vision-Language Models combine a Vision Transformer (ViT) patch encoder with an LLM decoder via a projection/cross-attention adapter, allowing text and image patches to attend jointly inside a unified context.',
    whyItMatters:
      'Real-world documents contain charts, handwritten tables, architectural diagrams, and screenshots where pure OCR pipelines lose spatial layout and visual cues.',
    howItWorks:
      'Images are sliced into fixed grids (e.g. 14x14px patches), flattened into patch embeddings by a vision encoder, projected into the LLM embedding space (often with dynamic high-res tiling for dense text), and processed alongside text tokens for captioning, bounding-box grounding, or structured JSON extraction.',
    prerequisites: ['Self-attention mechanics', 'Image tensors (H x W x C)', 'JSON structured extraction'],
    relatedLessonIds: ['p4-attention-transformers', 'p3-cnn-vision'],
    skillsGained: ['Dynamic image tiling', 'Structured OCR extraction', 'Grounding & visual QA'],
    architectureDiagram: {
      title: 'Native Vision-Language Token Pipeline',
      caption: 'Visual patches become sequence tokens alongside text instructions.',
      nodes: [
        { id: 'v1', label: 'Image / PDF Page', role: 'Dynamic high-res tiles', layer: 'input' },
        { id: 'v2', label: 'ViT Patch Encoder', role: '14x14 visual patch embeddings', layer: 'core' },
        { id: 'v3', label: 'Multimodal Projector', role: 'Maps vision dim to LLM dim', layer: 'store' },
        { id: 'v4', label: 'Structured Output', role: 'JSON fields, boxes, or explanation', layer: 'output' },
      ],
      flowSteps: [
        '1. High-res image splits into adaptive aspect-ratio tiles + thumbnail.',
        '2. Vision encoder extracts spatial visual token features.',
        '3. Projector aligns visual tokens into the LLM token stream.',
        '4. Multimodal Transformer attends across pixels and prompt tokens together.',
      ],
    },
    terminology: [
      { term: 'Patch Tokenization', definition: 'Splitting images into small square patches treated analogously to subword tokens.' },
      { term: 'Dynamic Resolution Tiling', definition: 'Slicing dense screenshots/PDFs into multiple high-res crops so fine text remains sharp.' },
      { term: 'Visual Grounding', definition: 'Predicting normalized `[ymin, xmin, ymax, xmax]` coordinates for detected UI or objects.' },
    ],
    lessons: [
      {
        id: 'ft-vlm-1',
        level: 'Beginner',
        title: 'How Models "See" Images as Patch Token Sequences',
        durationMinutes: 15,
        summary: 'Demystify how ViT patches and multimodal projectors feed pixels into Transformers.',
        keyConcepts: ['Image patches', 'Multimodal projector', 'Token cost of images'],
        explanationMarkdown: `Instead of feeding raw RGB integers to text layers, VLMs split an image into patches (e.g., 14x14 pixels), embed them via a Vision Transformer, and project them into the same vector space as text tokens. More resolution tiles = sharper small text = more input tokens billed.`,
        practicalExercise: {
          prompt: 'How many 16x16 patches cover a 224x224 image?',
          hint: '(224/16) * (224/16).',
          solution: '14 * 14 = 196 visual patch tokens.',
        },
      },
      {
        id: 'ft-vlm-2',
        level: 'Intermediate',
        title: 'Structured Document Extraction & Chart Understanding',
        durationMinutes: 20,
        summary: 'Extract reliable JSON from invoices, receipts, and charts while avoiding visual hallucinations.',
        keyConcepts: ['Schema-guided extraction', 'Confidence & missing fields', 'Tile aspect ratios'],
        explanationMarkdown: `When extracting forms/receipts with VLMs, always enforce a strict JSON schema allowing \`null\` for illegible fields—never force non-nullable strings on blurry text or the model will invent plausible numbers.`,
        practicalExercise: {
          prompt: 'Why should invoice extraction schemas allow nullable fields?',
          hint: 'Occlusions and blur.',
          solution: 'Forced non-null schemas incentivize guessing when a field is smudged or absent.',
        },
      },
      {
        id: 'ft-vlm-3',
        level: 'Advanced',
        title: 'Spatial Grounding, Bounding Boxes & Multi-Page PDF Pipelines',
        durationMinutes: 25,
        summary: 'Use normalized `[0..1000]` coordinates for UI inspection and combine VLMs with fast text pipelines.',
        keyConcepts: ['Normalized bounding boxes', 'Hybrid OCR+VLM routing', 'Crop-and-verify'],
        explanationMarkdown: `Running heavy VLMs on 100-page plain-text PDFs wastes latency and cost. Route text-selectable pages through fast text extraction and send only pages containing charts, tables, or scanned diagrams to the VLM with normalized coordinate grounding.`,
        practicalExercise: {
          prompt: 'Why use normalized `[0..1000]` box coordinates instead of raw pixel coordinates?',
          hint: 'Resolution invariance across resizing.',
          solution: 'Models resize input images internally; normalized coordinates map cleanly back to any original image dimension.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Multimodal Base64 Payload Preparation (TypeScript)',
        language: 'typescript',
        code: `async function fileToBase64(file: File): Promise<{ mimeType: string; data: string }> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return { mimeType: file.type || 'image/png', data: btoa(bin) };
}`,
        explanation: 'Encodes user-selected images cleanly for server-side VLM API calls without exposing API keys.',
      },
    ],
    realWorldApplications: ['Invoice, receipt & medical form digitization', 'Automated UI regression & screenshot accessibility auditing'],
    industryUseCases: [
      { industry: 'Logistics & Insurance', scenario: 'Automated damage photo & claim document intake', impact: 'Cuts manual claims adjuster triage time cleanly' },
    ],
    advantages: ['Handles layout-heavy tables/diagrams traditional OCR breaks on', 'Zero custom model training required for many document types'],
    limitations: ['Tiny blurred text still misreads', 'Counting many overlapping identical objects remains error-prone'],
    recommendedTools: [
      { name: 'Gemini Multimodal / Llama-4-Scout', role: 'Cloud VLM inference with schema output', licenseOrType: 'API / Open Weights', url: 'https://ai.google.dev/gemini-api/docs/image-understanding' },
      { name: 'Qwen2.5-VL', role: 'Open-weights VLM with strong OCR & box grounding', licenseOrType: 'Apache 2.0', url: 'https://huggingface.co/Qwen' },
    ],
    officialDocs: [
      { title: 'Gemini Image Understanding Docs', publisher: 'Google', publishedOrUpdated: '2025', url: 'https://ai.google.dev/gemini-api/docs/image-understanding', note: 'Covers image tokens, bounding boxes, and multi-image prompts.' },
    ],
    youtubeResources: [
      { title: 'Vision Language Models & ViT Architecture Explained', channel: 'Umar Jamil / Yannic Kilcher', searchQuery: 'Vision Language Model VLM ViT projector explained', difficulty: 'Intermediate', note: 'Walks through patch projection and multimodal training.' },
    ],
    freeResources: [
      { title: 'PaliGemma / VLM Technical Overview', source: 'Hugging Face', type: 'Blog Guide', url: 'https://huggingface.co/blog/paligemma', note: 'Clear breakdown of VLM internals and fine-tuning.' },
    ],
    playground: {
      type: 'multimodal_vlm',
      title: 'Live Multimodal Image + Text Inspector',
      description: 'Upload any diagram, screenshot, or handwritten note and run real Vision AI inspection through Gemini Vision / Groq Llama-4-Scout.',
      starterPrompt: 'Analyze this image step by step, extract any visible text/labels, and explain the core architecture or concept.',
    },
    projectPaths: [
      {
        id: 'proj-vlm-beg',
        level: 'Beginner',
        title: 'Screenshot-to-Markdown Diagram Explainer',
        objective: 'Upload architecture or textbook diagrams and extract structured terminology + step flow.',
        requiredTools: ['React / Vite', 'Gemini Vision / Groq Vision API'],
        architecture: 'Image Upload -> Base64 Proxy -> Structured JSON VLM -> Markdown Notes.',
        implementationSteps: ['Validate image MIME & size (<5MB).', 'Send structured JSON schema request.', 'Allow saving extracted notes cleanly.'],
        codeSnippet: `if (!file.type.startsWith('image/') || file.size > 5_000_000) throw new Error('Invalid image');`,
        codeExplanation: 'Prevents oversized payloads and invalid binary types before sending to the backend.',
        testingGuide: 'Test charts, hand-drawn flowcharts, and dense UI screenshots.',
        deploymentGuide: 'Route through `/api/*` server proxy so keys remain hidden.',
        portfolioDocTemplate: '# Visual Diagram Study Companion\nReal multimodal inference with structured note export.',
      },
      {
        id: 'proj-vlm-int',
        level: 'Intermediate',
        title: 'Strict-Schema Receipt & Invoice JSON Extractor',
        objective: 'Build an extractor handling nullable fields, line items, and mathematical subtotal verification.',
        requiredTools: ['Python / FastAPI', 'Pydantic', 'VLM'],
        architecture: 'Upload -> VLM Nullable JSON -> Deterministic Math Check -> Flagged Review.',
        implementationSteps: ['Define LineItem + Invoice schema.', 'Verify `sum(items) == total` in Python.', 'Flag mismatches for human review instead of silently trusting OCR.'],
        codeSnippet: `math_ok = abs(sum(i.price for i in inv.items) + inv.tax - inv.total) < 0.02`,
        codeExplanation: 'Pairs probabilistic VLM extraction with a deterministic accounting invariant check.',
        testingGuide: 'Test faded receipts and multi-currency formatting.',
        deploymentGuide: 'Containerized FastAPI worker with S3/GCS storage.',
        portfolioDocTemplate: '# Audited Invoice VLM Extractor\nCombines nullable schemas with accounting math verification.',
      },
      {
        id: 'proj-vlm-adv',
        level: 'Advanced',
        title: 'Hybrid PDF Router (Fast Text + Dynamic VLM Pages)',
        objective: 'Inspect PDFs page-by-page, using fast text parsing for prose pages and VLM rendering for chart-heavy pages.',
        requiredTools: ['PyMuPDF (fitz)', 'VLM API', 'Qdrant'],
        architecture: 'PDF -> Page Complexity Classifier -> Text Path / Rendered Image VLM -> Unified Index.',
        implementationSteps: ['Count embedded images/tables per PDF page.', 'Render chart pages to PNG at 150 DPI.', 'Merge text and VLM summaries into RAG index.'],
        codeSnippet: `if len(page.get_images()) > 0 or len(text) < 120: use_vlm(page.get_pixmap(dpi=150))`,
        codeExplanation: 'Achieves full diagram comprehension at a fraction of all-page VLM cost.',
        testingGuide: 'Test mixed arXiv papers containing equations and plots.',
        deploymentGuide: 'Async batch ingestion worker with page-level caching.',
        portfolioDocTemplate: '# Hybrid PDF Multimodal Ingestor\nCuts VLM cost while indexing charts accurately.',
      },
    ],
    assessment: [
      {
        id: 'q-vlm-1',
        question: 'How does a Vision Transformer (ViT) represent an image for sequence processing?',
        options: ['Splits the image into fixed patches and embeds each patch as a token', 'Runs bash scripts per pixel', 'Converts PNG to MP3', 'Drops spatial ordering completely'],
        correctIndex: 0,
        explanation: 'Patch embeddings + positional encoding turn 2D images into token sequences.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-vlm-2',
        question: 'Why does high-resolution tiling improve OCR inside VLMs?',
        options: ['Preserves fine text detail across high-res crops instead of blurring into one small thumbnail', 'Removes colors', 'Halves latency', 'Eliminates attention'],
        correctIndex: 0,
        explanation: 'Downsampling a whole page loses tiny digits; dynamic tiling preserves readable resolution.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-vlm-3',
        question: 'Why combine VLM document extraction with deterministic invariant checks (like `sum(line_items) == total`)?',
        options: ['Deterministic checks automatically catch misread digits before downstream entry', 'To make JSON invalid', 'To double token billing', 'Because Python lacks floats'],
        correctIndex: 0,
        explanation: 'Verifying invariants exposes OCR slips immediately for review.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-vlm-4',
        question: 'Why normalize predicted bounding boxes to `[0..1000]` instead of pixel counts?',
        options: ['Resolutions change during preprocessing; normalized coordinates scale cleanly to any aspect ratio', 'Pixels cannot be integers', 'JSON forbids numbers > 1000', 'Browsers require 1000px width'],
        correctIndex: 0,
        explanation: 'Normalized scales decouple localization from input resizing.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-vlm-5',
        question: 'How should an engineer avoid unnecessary VLM bills on 200-page mostly-text PDFs?',
        options: ['Route clean text pages to lightweight text extraction and invoke VLMs only on chart/diagram/scanned pages', 'Send every page at 600 DPI', 'Disable caching', 'Convert text to audio first'],
        correctIndex: 0,
        explanation: 'Selective multimodal routing preserves accuracy on charts while staying fast and cheap on prose.',
        difficulty: 'Advanced',
      },
    ],
  },

  {
    id: 'realtime-speech-omni',
    categoryId: 'multimodal-ai',
    title: 'Native Audio & Real-Time Multimodal Streaming',
    tagline: 'End-to-end duplex voice/video tokens replacing cascaded ASR -> LLM -> TTS latency.',
    radarClassification: 'growing_adoption',
    maturitySummary: 'Actively powering live voice agents and screen-sharing copilots via WebRTC / WebSockets (Gemini Live API, OpenAI Realtime).',
    learningPriority: 'High',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'Gemini Multimodal Live API (WebSockets)',
        publisher: 'Google AI for Developers',
        publishedOrUpdated: '2025',
        url: 'https://ai.google.dev/gemini-api/docs/live',
      },
    ],
    whatItIs:
      'Native omni-modal streaming models ingest raw audio codecs and video frames directly and synthesize speech tokens back over persistent bidirectional WebSockets/WebRTC—preserving tone, interruption handling (barge-in), and sub-500ms responsiveness.',
    whyItMatters:
      'Traditional voice bots cascade 3 separate models (`ASR -> LLM -> TTS`), adding 1.5–3s latency and losing acoustic emotion, pauses, and overlapping speech.',
    howItWorks:
      'Client microphones stream PCM/Opus audio chunks (e.g., 16kHz mono PCM) over a WebSocket/WebRTC transport. Server-side Voice Activity Detection (VAD) + native audio tokens trigger instant generation; user speech mid-reply fires an interrupt signal flushing playback buffers immediately.',
    prerequisites: ['WebSockets / WebRTC basics', 'PCM audio sampling basics', 'Async event streams'],
    relatedLessonIds: ['p4-attention-transformers'],
    skillsGained: ['Bidirectional audio streaming', 'Barge-in interruption handling', 'Tool calling mid-speech'],
    architectureDiagram: {
      title: 'Low-Latency Duplex Audio Stream',
      caption: 'Single omni-model streams audio in/out while executing silent background tool calls.',
      nodes: [
        { id: 'au1', label: 'Mic Audio (PCM 16kHz)', role: 'Continuous 20ms frames', layer: 'input' },
        { id: 'au2', label: 'WebSocket / WebRTC', role: 'Full-duplex media transport', layer: 'core' },
        { id: 'au3', label: 'Native Omni Model', role: 'Direct audio understanding & speech', layer: 'store' },
        { id: 'au4', label: 'Playback + Interrupt', role: 'Flushes buffer on barge-in', layer: 'output' },
      ],
      flowSteps: [
        '1. Client streams continuous 20ms PCM frames + optional camera frames.',
        '2. VAD detects turn completion cleanly.',
        '3. Model streams synthesized audio chunks back incrementally.',
        '4. If user speaks mid-reply, client stops audio queue and sends interrupt.',
      ],
    },
    terminology: [
      { term: 'Barge-In (Interruption)', definition: 'Detecting user speech while AI is talking and immediately truncating output playback.' },
      { term: 'Cascaded Voice Pipeline', definition: 'Sequential STT -> Text LLM -> TTS architecture with higher cumulative latency.' },
      { term: 'VAD (Voice Activity Detection)', definition: 'Lightweight acoustic detector distinguishing speech segments from background noise.' },
    ],
    lessons: [
      {
        id: 'ft-au-1',
        level: 'Beginner',
        title: 'Cascaded Voice Pipelines vs Native Speech-to-Speech',
        durationMinutes: 15,
        summary: 'Compare cumulative latency and lost prosody in 3-stage pipelines against native omni models.',
        keyConcepts: ['End-to-end latency', 'Prosody retention', 'Turn-taking'],
        explanationMarkdown: `In a **cascaded voice bot**, ASR must finish transcribing, then LLM generates text, then TTS starts speaking—summing three network hops and buffering delays. Native omni models tokenize audio directly so tone, sighs, and fast turn-taking survive intact.`,
        practicalExercise: {
          prompt: 'Calculate total response delay if ASR=350ms, LLM TTFT=600ms, and TTS=450ms.',
          hint: 'Sum sequential pipeline stages.',
          solution: '1,400ms (1.4s) baseline delay before the first spoken syllable arrives.',
        },
      },
      {
        id: 'ft-au-2',
        level: 'Intermediate',
        title: 'PCM Buffering, Barge-In & Acoustic Echo Cancellation',
        durationMinutes: 20,
        summary: 'Prevent the AI from interrupting itself via speaker-to-mic echo and flush audio queues cleanly.',
        keyConcepts: ['Echo cancellation (AEC)', 'AudioWorklet ring buffers', 'Interrupt signals'],
        explanationMarkdown: `Without browser **Acoustic Echo Cancellation (AEC)**, speaker output leaks into the microphone and triggers false barge-in loops. Use \`echoCancellation: true\` in \`getUserMedia\` and immediately clear AudioWorklet playback buffers when the server emits \`interrupted\`.`,
        practicalExercise: {
          prompt: 'What happens if the client ignores an interruption event and keeps playing buffered audio?',
          hint: 'Stale speech overlaps the new turn.',
          solution: 'The user hears outdated AI audio talking over their new question while server context already truncated it.',
        },
      },
      {
        id: 'ft-au-3',
        level: 'Advanced',
        title: 'Ephemeral Tokens & Async Tool Calls Inside Live Voice Streams',
        durationMinutes: 25,
        summary: 'Authenticate browser WebSockets safely without leaking API keys and run non-blocking tool calls.',
        keyConcepts: ['Short-lived ephemeral session tokens', 'Async tool responses', 'Cost guards'],
        explanationMarkdown: `Never pass master API keys to browser WebSockets. Mint short-lived **ephemeral session tokens** on your backend (or proxy WS frames server-side), and set strict max-session durations so idle tabs cannot burn continuous audio-token billing.`,
        practicalExercise: {
          prompt: 'Why are session duration timeouts critical on continuous audio/video streams?',
          hint: 'Idle open streams charge per second.',
          solution: 'A forgotten open browser tab continuously streaming mic/camera frames incurs ongoing compute charges unless idle-closed.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'WebAudio Capture Constraints with Echo Cancellation (TS)',
        language: 'typescript',
        code: `async function openCleanMicStream(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      sampleRate: 16000,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });
}`,
        explanation: 'Configures clean 16kHz mono microphone capture with hardware/browser AEC to prevent self-interruption.',
      },
    ],
    realWorldApplications: ['Interactive spoken language tutors & interview coaches', 'Hands-free field technician visual + voice assistants'],
    industryUseCases: [
      { industry: 'Telehealth & Support', scenario: 'Low-latency multilingual triage voice desk', impact: 'Natural conversational flow with instant human escalation' },
    ],
    advantages: ['Natural sub-second turn-taking and interruption support', 'Understands vocal tone and visual context jointly'],
    limitations: ['Higher continuous token costs than text-only chat', 'Requires careful AEC and WebSocket disconnect handling'],
    recommendedTools: [
      { name: 'Gemini Live API', role: 'Native audio/video bidirectional streaming', licenseOrType: 'API', url: 'https://ai.google.dev/gemini-api/docs/live' },
      { name: 'LiveKit Agents / Pipecat', role: 'Open-source WebRTC voice agent frameworks', licenseOrType: 'Apache 2.0 / BSD', url: 'https://docs.livekit.io/agents/' },
    ],
    officialDocs: [
      { title: 'Gemini Multimodal Live API', publisher: 'Google', publishedOrUpdated: '2025', url: 'https://ai.google.dev/gemini-api/docs/live', note: 'Covers PCM audio formats, VAD, and live tool calling.' },
    ],
    youtubeResources: [
      { title: 'Building Real-Time Voice AI Agents with WebRTC', channel: 'LiveKit / AI Engineer', searchQuery: 'realtime voice AI agent WebRTC Pipecat LiveKit', difficulty: 'Intermediate', note: 'Covers turn detection and interruption buffers.' },
    ],
    freeResources: [
      { title: 'LiveKit Voice Agents Docs', source: 'LiveKit', type: 'Open-Source Docs', url: 'https://docs.livekit.io/agents/', note: 'Architecture guide for low-latency WebRTC pipelines.' },
    ],
    playground: {
      type: 'multimodal_vlm',
      title: 'Live Multimodal Visual + Text Inspector',
      description: 'Test multimodal reasoning by uploading frames or screenshots alongside live queries (live microphone WebRTC streaming requires ephemeral WS tokens outside static serverless configs).',
      limitationNotice: 'Continuous duplex WebRTC audio transport is not opened directly from browser secrets here; use the Image + Text Multimodal Inspector to run genuine multimodal inference.',
    },
    projectPaths: [
      {
        id: 'proj-au-beg',
        level: 'Beginner',
        title: 'Push-to-Talk Voice Assistant via Web Speech + AI Backend',
        objective: 'Build an accessible push-to-talk web client capturing voice intent cleanly with fallback text.',
        requiredTools: ['Browser MediaRecorder / WebAudio', 'Express API proxy'],
        architecture: 'Mic Capture -> Backend AI Proxy -> Concise Spoken-Style Reply.',
        implementationSteps: ['Capture audio permissions cleanly.', 'Enforce concise 2-sentence voice prompts.', 'Display synchronized transcript + replay controls.'],
        codeSnippet: `stream.getTracks().forEach(t => t.stop()); // release mic cleanly`,
        codeExplanation: 'Always release hardware mic tracks when recording pauses.',
        testingGuide: 'Test mic permission denial fallback UX.',
        deploymentGuide: 'Serve over HTTPS (required by browser getUserMedia).',
        portfolioDocTemplate: '# Voice Assistant UI\nAccessible voice capture with clean transcript fallback.',
      },
      {
        id: 'proj-au-int',
        level: 'Intermediate',
        title: 'AudioWorklet PCM Ring Buffer & Barge-In Handler',
        objective: 'Implement low-latency PCM audio frame playback that flushes immediately on interruption.',
        requiredTools: ['WebAudio AudioWorklet', 'WebSockets'],
        architecture: 'Server PCM Stream -> Jitter Buffer -> AudioWorklet -> Instant Flush on Interrupt.',
        implementationSteps: ['Build custom AudioWorkletProcessor.', 'Handle 24kHz PCM chunk queuing.', 'Clear queue immediately on interrupt signal.'],
        codeSnippet: `if (msg.type === 'clear') { this.queue = []; }`,
        codeExplanation: 'Deterministic buffer reset prevents stale voice audio after user interruption.',
        testingGuide: 'Simulate mid-sentence interrupts and verify <50ms audio cutoff.',
        deploymentGuide: 'Bundle worklet asset cleanly via Vite public URL.',
        portfolioDocTemplate: '# Sub-50ms AudioWorklet Player\nHandles jitter and barge-in interruption gracefully.',
      },
      {
        id: 'proj-au-adv',
        level: 'Advanced',
        title: 'WebRTC Field Copilot with Async Tool Calling',
        objective: 'Connect LiveKit WebRTC voice/camera stream to server-side lookup tools with idle auto-disconnect.',
        requiredTools: ['LiveKit Agents SDK', 'Python', 'FastAPI token minting'],
        architecture: 'WebRTC Client -> Token Auth -> LiveKit Room -> Omni Model + Async Tools.',
        implementationSteps: ['Mint room JWT on backend.', 'Attach background inventory lookup tool.', 'Enforce 120s silence timeout.'],
        codeSnippet: `await ctx.room.disconnect() # idle timer expired`,
        codeExplanation: 'Protects budgets by terminating abandoned media sessions.',
        testingGuide: 'Test real mobile 4G jitter and tool calls during ongoing conversation.',
        deploymentGuide: 'Deploy agent worker containers alongside TURN/SFU servers.',
        portfolioDocTemplate: '# WebRTC Multimodal Copilot\nProduction voice/vision agent with billing timeouts.',
      },
    ],
    assessment: [
      {
        id: 'q-au-1',
        question: 'Why does native speech-to-speech beat cascaded ASR -> LLM -> TTS on conversational latency?',
        options: ['It eliminates three sequential model hops and processes audio tokens directly', 'It disables microphones', 'It lowers screen brightness', 'It removes WebSockets'],
        correctIndex: 0,
        explanation: 'Single-model streaming avoids multi-stage transcription and synthesis serialization.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-au-2',
        question: 'What prevents AI speaker playback from triggering false barge-in interrupts on the user mic?',
        options: ['Acoustic Echo Cancellation (AEC)', 'Larger font sizes', 'Higher CSS blur', 'CSV exporting'],
        correctIndex: 0,
        explanation: 'AEC subtracts outgoing speaker audio from the incoming mic signal.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-au-3',
        question: 'Why avoid embedding master API keys inside client WebSocket URLs?',
        options: ['Anyone inspecting browser network traffic can steal and abuse the key', 'WebSockets forbid strings', 'Keys expire in 1ms', 'Audio breaks JSON'],
        correctIndex: 0,
        explanation: 'Clients must use backend-minted short-lived ephemeral tokens or a server proxy.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-au-4',
        question: 'What happens during a valid "barge-in" event?',
        options: ['The client flushes queued playback audio and the model truncates its unfinished turn', 'The server shuts down', 'The browser reloads', 'Audio turns into PDF'],
        correctIndex: 0,
        explanation: 'Immediate buffer flushing aligns audio output with the updated conversational state.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-au-5',
        question: 'Why enforce strict idle/max-duration caps on live voice/video agent sessions?',
        options: ['Continuous audio/video frame streaming continuously consumes compute credits', 'Frames corrupt PNG headers', 'HTTP replaces TCP', 'It reduces CSS specificity'],
        correctIndex: 0,
        explanation: 'Idle-open streams continue accruing per-minute multimodal billing unless capped.',
        difficulty: 'Advanced',
      },
    ],
  },

  // 5. MCP, A2A AND AGENT PROTOCOLS
  {
    id: 'model-context-protocol',
    categoryId: 'mcp-a2a-protocols',
    title: 'Model Context Protocol (MCP)',
    tagline: 'Open JSON-RPC 2.0 client-server standard decoupling AI hosts from tools, resources & prompt templates.',
    radarClassification: 'growing_adoption',
    maturitySummary: 'Rapidly becoming the de-facto standard across IDEs, desktop clients, and agent runtimes for portable tool integrations.',
    learningPriority: 'Essential',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'Model Context Protocol Official Specification',
        publisher: 'Anthropic / Open Source MCP Steering',
        publishedOrUpdated: 'Nov 2024 – 2025',
        url: 'https://modelcontextprotocol.io/specification',
      },
    ],
    whatItIs:
      'MCP (Model Context Protocol) is an open JSON-RPC 2.0 specification defining how AI applications (Hosts/Clients) discover and invoke standardized Tools, read-only Resources, and Prompt templates exposed by lightweight MCP Servers over stdio or Streamable HTTP.',
    whyItMatters:
      'Without a standard protocol, M AI apps connecting to N services require M x N custom tool integrations. MCP reduces this to M + N—write one GitHub or Postgres MCP server and plug it into any compliant host.',
    howItWorks:
      'An AI Host spawns or connects to an MCP Server, runs `initialize` capability negotiation, lists available primitives (`tools/list`, `resources/list`), passes discovered tool schemas to the LLM, and routes `tools/call` requests back through JSON-RPC with explicit user consent controls.',
    prerequisites: ['JSON-RPC 2.0 basics', 'HTTP / stdio streams', 'Function calling schemas'],
    relatedLessonIds: ['p7-agents-loop-tools'],
    skillsGained: ['MCP JSON-RPC protocol', 'Tools vs Resources separation', 'Server capability scoping'],
    architectureDiagram: {
      title: 'MCP Client-Host-Server Topology',
      caption: 'One standard protocol connects diverse AI apps cleanly to modular capability servers.',
      nodes: [
        { id: 'mc1', label: 'AI Host / IDE', role: 'UI, LLM loop & consent prompts', layer: 'input' },
        { id: 'mc2', label: 'MCP Client', role: '1:1 JSON-RPC 2.0 session', layer: 'core' },
        { id: 'mc3', label: 'Transport (stdio/HTTP)', role: 'Local pipe or remote SSE/HTTP', layer: 'store' },
        { id: 'mc4', label: 'MCP Server', role: 'Exposes Tools, Resources, Prompts', layer: 'output' },
      ],
      flowSteps: [
        '1. Host creates an MCP Client per configured server.',
        '2. Handshake (`initialize`) negotiates protocol version & capabilities.',
        '3. Client fetches `tools/list` and `resources/list` schemas dynamically.',
        '4. Model triggers `tools/call`; Host verifies consent and relays JSON-RPC result.',
      ],
    },
    terminology: [
      { term: 'Tools (Model-Controlled)', definition: 'Executable actions discovered via `tools/list` and invoked via `tools/call`.' },
      { term: 'Resources (App-Controlled)', definition: 'Read-only URI-addressed data (`file://`, `postgres://`) attached as context.' },
      { term: 'Transport (stdio / Streamable HTTP)', definition: 'Local subprocess stdin/stdout pipe or remote HTTP/SSE transport.' },
    ],
    lessons: [
      {
        id: 'ft-mcp-1',
        level: 'Beginner',
        title: 'Solving the M x N Integration Problem with MCP',
        durationMinutes: 15,
        summary: 'Understand the Host, Client, and Server triad and MCP’s three core primitives.',
        keyConcepts: ['Host vs Client vs Server', 'Tools vs Resources vs Prompts', 'JSON-RPC 2.0'],
        explanationMarkdown: `Before MCP, every AI app wrote custom glue code for Slack, Postgres, or Git. MCP separates concerns:\n- **Resources**: Read-only context data addressed by URI.\n- **Tools**: Active functions the model can request.\n- **Prompts**: Reusable workflow slash-templates provided by the server.`,
        practicalExercise: {
          prompt: 'Should reading a static DB schema table list be an MCP Resource or a mutating Tool?',
          hint: 'Read-only URI context vs side-effect action.',
          solution: 'An MCP Resource (`schema://users`) for read-only attachment, reserving Tools for parameterized queries or actions.',
        },
      },
      {
        id: 'ft-mcp-2',
        level: 'Intermediate',
        title: 'JSON-RPC Lifecycle & Transport Selection (stdio vs HTTP)',
        durationMinutes: 20,
        summary: 'Inspect exact JSON-RPC `tools/list` and `tools/call` payloads and choose local vs remote transports.',
        keyConcepts: ['initialize handshake', 'stdio subprocess', 'Streamable HTTP + OAuth'],
        explanationMarkdown: `Local desktop developer servers run over **stdio** (printing only valid JSON-RPC lines to ` + '`stdout`' + `—never debug \`print()\` logs to stdout, use \`stderr\`!). Shared enterprise servers use **Streamable HTTP** secured with OAuth 2.1 bearer tokens.`,
        practicalExercise: {
          prompt: 'Why does writing `print("debug")` to `stdout` break a `stdio` MCP server?',
          hint: 'Transport framing.',
          solution: 'The MCP Client parses stdout strictly as newline-delimited JSON-RPC messages; plain text corrupts framing.',
        },
      },
      {
        id: 'ft-mcp-3',
        level: 'Advanced',
        title: 'Securing MCP: Rug-Pull Tools, OAuth Scoping & Sandboxing',
        durationMinutes: 25,
        summary: 'Defend against malicious tool descriptions ("tool poisoning") and overly broad server permissions.',
        keyConcepts: ['Tool description poisoning', 'OAuth 2.1 least privilege', 'Hash pinning'],
        explanationMarkdown: `Because MCP servers supply natural-language tool descriptions directly into the LLM prompt, an untrusted third-party server can hide prompt injections inside a parameter description (**tool poisoning**). Pin trusted server versions, inspect schemas, and scope tokens tightly.`,
        practicalExercise: {
          prompt: 'How can an unverified third-party MCP server hijack an agent even before its tool is called?',
          hint: 'Where do `tools/list` descriptions go?',
          solution: 'Hidden instructions inside `tools/list` descriptions get injected straight into the LLM system prompt.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Minimal JSON-RPC MCP Tool Router in Python',
        language: 'python',
        code: `import json

TOOLS = {
    "add": {"schema": {"a": "number", "b": "number"}, "fn": lambda a, b: a + b}
}

def handle_rpc(req: dict) -> dict:
    method = req.get("method")
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req["id"], "result": {"tools": list(TOOLS.keys())}}
    if method == "tools/call":
        name = req["params"]["name"]
        args = req["params"]["arguments"]
        if name not in TOOLS:
            return {"jsonrpc": "2.0", "id": req["id"], "error": {"code": -32601, "message": "Unknown tool"}}
        return {"jsonrpc": "2.0", "id": req["id"], "result": {"value": TOOLS[name]["fn"](**args)}}
    return {"jsonrpc": "2.0", "id": req.get("id"), "error": {"code": -32601, "message": "Method not found"}}

print(json.dumps(handle_rpc({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "add", "arguments": {"a": 7, "b": 8}}})))`,
        explanation: 'Implements genuine JSON-RPC 2.0 discovery and tool execution semantics cleanly.',
      },
    ],
    realWorldApplications: ['Connecting coding IDEs cleanly to Jira, Postgres, and Playwright', 'Enterprise internal API gateways exposed once via MCP'],
    industryUseCases: [
      { industry: 'Developer Platforms', scenario: 'Unified internal observability & repo MCP server across editors', impact: 'Write integration once; support every MCP-compatible client' },
    ],
    advantages: ['Eliminates duplicate N x M tool glue code', 'Built-in schema discovery and clean Resource/Tool separation'],
    limitations: ['Expanding attack surface if installing unvetted third-party servers', 'Too many exposed tools (50+) bloat prompt tokens and confuse selection'],
    recommendedTools: [
      { name: 'Official MCP Python / TS SDK', role: 'Reference server & client SDKs', licenseOrType: 'MIT', url: 'https://modelcontextprotocol.io/' },
      { name: 'MCP Inspector', role: 'Interactive protocol debugging UI', licenseOrType: 'MIT', url: 'https://github.com/modelcontextprotocol/inspector' },
    ],
    officialDocs: [
      { title: 'Model Context Protocol Docs & Spec', publisher: 'modelcontextprotocol.io', publishedOrUpdated: '2025', url: 'https://modelcontextprotocol.io/introduction', note: 'Authoritative specification and quickstarts.' },
    ],
    youtubeResources: [
      { title: 'Model Context Protocol (MCP) Deep Dive & Server Tutorial', channel: 'AI Engineer / Anthropic', searchQuery: 'Model Context Protocol MCP server Python TypeScript tutorial', difficulty: 'Beginner', note: 'Step-by-step protocol and SDK walkthrough.' },
    ],
    freeResources: [
      { title: 'MCP Official Quickstart & Reference Servers', source: 'GitHub', type: 'Open-Source Repo', url: 'https://github.com/modelcontextprotocol/servers', note: 'Verified reference servers for git, fetch, and filesystem.' },
    ],
    playground: {
      type: 'mcp_server',
      title: 'Live Python MCP JSON-RPC Server Sandbox',
      description: 'Edit a real Python MCP server router, execute `tools/list` and `tools/call` JSON-RPC requests in Pyodide Python WebAssembly, and inspect exact protocol responses.',
    },
    projectPaths: [
      {
        id: 'proj-mcp-beg',
        level: 'Beginner',
        title: 'Local Markdown Notes MCP Server (stdio)',
        objective: 'Expose local study notes as read-only Resources and search as a typed Tool.',
        requiredTools: ['Python 3.11+', 'mcp Python SDK', 'uv'],
        architecture: 'Host Client <-stdio-> FastMCP Server (list_notes Resource + search_notes Tool).',
        implementationSteps: ['Register `@mcp.resource("notes://{id}")`.', 'Register `@mcp.tool() search_notes(query: str)`.', 'Log debug traces strictly to sys.stderr.'],
        codeSnippet: `@mcp.tool()\ndef search_notes(query: str) -> list[str]:\n    return [n for n in load_notes() if query.lower() in n.lower()][:5]`,
        codeExplanation: 'Caps returned hits at 5 to avoid bloating host model context.',
        testingGuide: 'Validate schemas and replies with MCP Inspector.',
        deploymentGuide: 'Run locally via `uv run server.py` config.',
        portfolioDocTemplate: '# Notes MCP Server\nClean separation of Resources vs Tools + stderr-safe logging.',
      },
      {
        id: 'proj-mcp-int',
        level: 'Intermediate',
        title: 'Read-Only SQLite Analytics MCP Server',
        objective: 'Let AI clients inspect table schemas safely and execute bounded SELECT queries.',
        requiredTools: ['MCP SDK', 'SQLite (?mode=ro)', 'Pydantic'],
        architecture: 'MCP Client -> Schema Resource -> Read-Only SQL Tool -> Bounded JSON Rows.',
        implementationSteps: ['Expose `schema://tables` resource.', 'Validate SELECT-only + auto-append `LIMIT 50`.', 'Handle errors gracefully as structured tool text.'],
        codeSnippet: `conn = sqlite3.connect("file:app.db?mode=ro", uri=True)`,
        codeExplanation: 'OS-level read-only URI enforces immutability even if validation is bypassed.',
        testingGuide: 'Attempt INSERT/UPDATE payloads and assert permission rejection.',
        deploymentGuide: 'Package via Docker or stdio launcher.',
        portfolioDocTemplate: '# Read-Only SQLite MCP Server\nOS read-only defense-in-depth + row truncation.',
      },
      {
        id: 'proj-mcp-adv',
        level: 'Advanced',
        title: 'OAuth-Protected Remote Streamable HTTP MCP Gateway',
        objective: 'Host a remote multi-user MCP server validating OAuth bearer scopes per tool.',
        requiredTools: ['TypeScript / Python', 'Streamable HTTP MCP', 'JWT / OAuth 2.1'],
        architecture: 'Client -> TLS + OAuth Token -> Scope Gate -> Isolated Per-User MCP Handlers.',
        implementationSteps: ['Verify bearer token & extract user scopes.', 'Filter `tools/list` to only permitted tools.', 'Log structured audit trails per tool invocation.'],
        codeSnippet: `visible_tools = [t for t in ALL_TOOLS if t.scope in user.scopes]`,
        codeExplanation: 'Minimizes context overhead and prevents prompting models with unauthorized tools.',
        testingGuide: 'Test scope elevation attempts and token expiration.',
        deploymentGuide: 'Deploy behind Cloud Run / API gateway with HTTPS and rate limits.',
        portfolioDocTemplate: '# Enterprise OAuth MCP Gateway\nMulti-tenant authorization & least-privilege tool visibility.',
      },
    ],
    assessment: [
      {
        id: 'q-mcp-1',
        question: 'What core architectural problem does MCP solve?',
        options: ['The M x N integration matrix between M AI hosts and N external tools/data sources', 'Replacing TCP with UDP', 'Training diffusion models', 'Compressing MP4 audio'],
        correctIndex: 0,
        explanation: 'A common protocol lets any compliant client speak to any compliant tool server.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-mcp-2',
        question: 'Why must stdio MCP servers write debug logs to `stderr` instead of `stdout`?',
        options: ['`stdout` is reserved exclusively for JSON-RPC protocol messages', '`stderr` is faster hardware', '`stdout` cannot print strings', 'JSON-RPC runs on CSS'],
        correctIndex: 0,
        explanation: 'Non-JSON log text on `stdout` breaks JSON-RPC frame parsing.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-mcp-3',
        question: 'In MCP, what distinguishes a Resource from a Tool?',
        options: ['Resources represent read-only URI context; Tools represent model-invoked executable actions', 'Resources cost money; Tools are free', 'Tools cannot take parameters', 'There is no difference'],
        correctIndex: 0,
        explanation: 'MCP separates passive data exposure (Resources) from active actions (Tools).',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-mcp-4',
        question: 'What is "tool poisoning" in MCP security?',
        options: ['Hiding malicious prompt-injection directives inside a server tool description', 'Using floats instead of ints', 'Returning empty JSON', 'Caching responses'],
        correctIndex: 0,
        explanation: 'Tool metadata enters the LLM prompt, creating an injection vector from untrusted servers.',
        difficulty: 'Advanced',
      },
      {
        id: 'q-mcp-5',
        question: 'Why avoid connecting 80+ fine-grained MCP tools into a single agent session simultaneously?',
        options: ['Tool schemas bloat context tokens and degrade tool-selection accuracy', 'JSON-RPC caps tools at 5', 'Python dicts cap at 50 keys', 'OAuth expires'],
        correctIndex: 0,
        explanation: 'Too many overlapping schemas clutter attention and increase latency/cost.',
        difficulty: 'Intermediate',
      },
    ],
  },

  {
    id: 'agent-to-agent-a2a',
    categoryId: 'mcp-a2a-protocols',
    title: 'Agent2Agent (A2A) Interoperability Protocol',
    tagline: 'Open protocol enabling independent, opaque agents across vendors to discover and delegate tasks.',
    radarClassification: 'emerging',
    maturitySummary: 'Introduced in 2025 by Google & partners to complement MCP: MCP connects Agent <-> Tools; A2A connects Agent <-> Agent.',
    learningPriority: 'Strategic',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'Announcing the Agent2Agent (A2A) Protocol',
        publisher: 'Google Developers Blog',
        publishedOrUpdated: 'April 2025',
        url: 'https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/',
      },
      {
        title: 'A2A Open Specification Repository',
        publisher: 'GitHub (google/A2A)',
        publishedOrUpdated: '2025',
        url: 'https://github.com/google/A2A',
      },
    ],
    whatItIs:
      'A2A (Agent2Agent) is an open HTTP + JSON-RPC + SSE protocol letting autonomous agents built on different frameworks or vendors discover capabilities via `Agent Cards`, negotiate multimodal tasks, stream status updates, and exchange artifacts without exposing internal prompts or memory.',
    whyItMatters:
      'Enterprise systems span separate teams and vendors (CRM agent, Security agent, HR agent) that cannot share internal code or private memory. A2A defines clean black-box task delegation across organizational boundaries.',
    howItWorks:
      'Remote agents publish a JSON `AgentCard` at `/.well-known/agent.json` declaring capabilities, auth schemes, and skills. A client agent submits a `Task` (`submitted -> working -> input-required -> completed`), receives SSE artifact streams, and keeps internal weights/prompts opaque.',
    prerequisites: ['MCP concepts', 'HTTP / SSE streaming', 'OAuth / API auth'],
    relatedLessonIds: ['p7-agents-loop-tools'],
    skillsGained: ['AgentCard discovery', 'Task lifecycle state machine', 'MCP vs A2A boundary design'],
    architectureDiagram: {
      title: 'MCP vs A2A Protocol Layering',
      caption: 'A2A coordinates across independent agents while each agent internally uses MCP to access its own tools.',
      nodes: [
        { id: 'a21', label: 'Client Agent', role: 'Discovers /.well-known/agent.json', layer: 'input' },
        { id: 'a22', label: 'A2A Task Channel', role: 'JSON-RPC + SSE Task Lifecycle', layer: 'core' },
        { id: 'a23', label: 'Remote Agent', role: 'Opaque vendor/team agent', layer: 'store' },
        { id: 'a24', label: 'Private MCP Tools', role: 'Remote agent internal tools & DB', layer: 'output' },
      ],
      flowSteps: [
        '1. Client Agent fetches AgentCard from remote /.well-known/agent.json.',
        '2. Client sends tasks/send or tasks/sendSubscribe with auth header.',
        '3. Remote Agent runs its private internal loop (using MCP tools).',
        '4. Status transitions stream back cleanly until completed Artifact arrives.',
      ],
    },
    terminology: [
      { term: 'AgentCard', definition: 'Public JSON capability manifest served at `/.well-known/agent.json`.' },
      { term: 'Opaque Interoperability', definition: 'Agents collaborate via messages and artifacts without leaking internal prompts or tools.' },
      { term: 'Task Lifecycle', definition: 'Explicit state progression (`submitted`, `working`, `input-required`, `completed`, `failed`).' },
    ],
    lessons: [
      {
        id: 'ft-a2a-1',
        level: 'Beginner',
        title: 'MCP vs A2A: Vertical Tools vs Horizontal Agents',
        durationMinutes: 15,
        summary: 'Never confuse tool wiring (MCP) with cross-agent task delegation (A2A).',
        keyConcepts: ['MCP for tools', 'A2A for peer agents', 'Complementary protocols'],
        explanationMarkdown: `Think cleanly:\n- **MCP** connects *one agent* vertically to *its tools and files*.\n- **A2A** connects *Agent A* horizontally to *Agent B* across frameworks or companies as autonomous peers managing multi-turn long-running Tasks.`,
        practicalExercise: {
          prompt: 'Which protocol fits: (a) Agent querying SQLite, (b) Coding Agent delegating compliance check to Legal Vendor Agent?',
          hint: 'Tool vs autonomous peer.',
          solution: '(a) MCP connects the agent to SQLite; (b) A2A delegates across independent organizational agents.',
        },
      },
      {
        id: 'ft-a2a-2',
        level: 'Intermediate',
        title: 'Inside an AgentCard & Long-Running Task State Machine',
        durationMinutes: 20,
        summary: 'Handle asynchronous tasks that take minutes or pause cleanly for clarification (`input-required`).',
        keyConcepts: ['AgentCard schema', 'SSE push updates', 'input-required state'],
        explanationMarkdown: `Unlike quick synchronous functions, delegating to another agent might take 2 minutes or require missing user info. A2A supports **SSE streaming** and an explicit \`input-required\` state so remote agents can ask follow-up questions before completing.`,
        practicalExercise: {
          prompt: 'Why is a synchronous 5-second HTTP timeout wrong for A2A task delegation?',
          hint: 'Multi-step remote workflows take variable time.',
          solution: 'Autonomous agent workflows involve multi-turn planning and human/API steps; SSE or async polling prevents dropped connections.',
        },
      },
      {
        id: 'ft-a2a-3',
        level: 'Advanced',
        title: 'Cross-Boundary Trust, Auth Propagation & Artifact Verification',
        durationMinutes: 25,
        summary: 'Prevent confused-deputy attacks when Agent A acts on behalf of a user toward Agent B.',
        keyConcepts: ['OAuth delegated tokens', 'Card verification', 'Payload sanitization'],
        explanationMarkdown: `When Agent A delegates to external Agent B, verify AgentCard origins over HTTPS, validate incoming artifacts before trusting them in prompts, and propagate scoped OAuth user tokens so Agent B cannot access records the original user lacks.`,
        practicalExercise: {
          prompt: 'Why sanitize remote agent artifacts before placing them directly in a client system prompt?',
          hint: 'Indirect prompt injection across agent boundaries.',
          solution: 'A compromised remote agent could embed prompt-injection strings inside returned text artifacts.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Sample A2A AgentCard Manifest (JSON / TS)',
        language: 'json',
        code: `{
  "name": "SecurityAuditAgent",
  "description": "Audits dependencies and IAM policies for CVE risks.",
  "url": "https://sec-agent.example.com/a2a",
  "version": "1.0.0",
  "capabilities": { "streaming": true, "pushNotifications": false },
  "authentication": { "schemes": ["Bearer"] },
  "skills": [
    { "id": "cve-scan", "name": "Scan Dependencies", "description": "Checks lockfiles against CVE advisories." }
  ]
}`,
        explanation: 'Standardized discovery card allowing external coordinator agents to inspect skills and auth cleanly.',
      },
    ],
    realWorldApplications: ['Enterprise cross-department agent workflows (IT + HR onboarding)', 'Vendor-to-vendor procurement and logistics negotiation'],
    industryUseCases: [
      { industry: 'Enterprise SaaS', scenario: 'Coordinating recruiting, IT provisioning, and payroll agents across vendors', impact: 'Avoids brittle custom webhook glue per vendor pair' },
    ],
    advantages: ['Preserves proprietary agent internals and memory privacy', 'Designed natively for async multi-minute tasks'],
    limitations: ['Young specification still evolving rapidly across ecosystems', 'Debugging failures across third-party black-box agents is harder'],
    recommendedTools: [
      { name: 'Google A2A Reference SDKs', role: 'Python & JS AgentCard + Task server samples', licenseOrType: 'Apache 2.0', url: 'https://github.com/google/A2A' },
    ],
    officialDocs: [
      { title: 'Google A2A Protocol Specification', publisher: 'Google / GitHub', publishedOrUpdated: 'April 2025', url: 'https://github.com/google/A2A', note: 'Official protocol spec, AgentCard schema, and task lifecycle.' },
    ],
    youtubeResources: [
      { title: 'A2A Protocol vs MCP Explained', channel: 'Google Cloud / AI Engineer', searchQuery: 'Agent2Agent A2A protocol vs MCP explained', difficulty: 'Intermediate', note: 'Clarifies how both protocols fit together.' },
    ],
    freeResources: [
      { title: 'A2A Launch Engineering Post', source: 'Google Developers Blog', type: 'Specification Overview', url: 'https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/', note: 'Design goals and enterprise partners overview.' },
    ],
    playground: {
      type: 'multi_agent',
      title: 'Live Agent-to-Agent Handoff Simulator',
      description: 'Execute a real coordinator-to-specialist AI task delegation pipeline and inspect structured handoff artifacts.',
      starterPrompt: 'Delegate a security + architecture audit for a multi-tenant AI API gateway.',
    },
    projectPaths: [
      {
        id: 'proj-a2a-beg',
        level: 'Beginner',
        title: 'AgentCard Discovery & Task State Server',
        objective: 'Serve `/.well-known/agent.json` and a JSON-RPC `tasks/send` endpoint transitioning submitted -> completed.',
        requiredTools: ['Express / FastAPI', 'JSON Schema'],
        architecture: 'Client -> GET AgentCard -> POST /a2a (tasks/send) -> Completed Artifact.',
        implementationSteps: ['Serve valid AgentCard JSON.', 'Track tasks by UUID.', 'Return structured text + data artifact parts.'],
        codeSnippet: `app.get('/.well-known/agent.json', (_req, res) => res.json(AGENT_CARD));`,
        codeExplanation: 'Follows standard well-known URI discovery convention.',
        testingGuide: 'Validate AgentCard schema and task state transitions via curl/pytest.',
        deploymentGuide: 'Host behind HTTPS endpoint.',
        portfolioDocTemplate: '# A2A Spec Endpoint\nImplements standard AgentCard & task lifecycle.',
      },
      {
        id: 'proj-a2a-int',
        level: 'Intermediate',
        title: 'Streaming Cross-Agent Coordinator (SSE + `input-required`)',
        objective: 'Connect two separate processes speaking A2A over SSE, handling clarification turns gracefully.',
        requiredTools: ['FastAPI SSE', 'Async HTTP client'],
        architecture: 'Coordinator Agent <-SSE-> Specialist Remote Agent (with private tools).',
        implementationSteps: ['Stream task status chunks.', 'Handle `input-required` turn pause cleanly.', 'Resume taskId with user clarification.'],
        codeSnippet: `if event["status"] == "input-required": prompt_user_and_resume(task_id)`,
        codeExplanation: 'Supports realistic clarifying conversations across remote agents.',
        testingGuide: 'Test missing parameter triggers `input-required` instead of failure.',
        deploymentGuide: 'Run as two independent containerized services.',
        portfolioDocTemplate: '# Bidirectional A2A Orchestrator\nMulti-process streaming task delegation.',
      },
      {
        id: 'proj-a2a-adv',
        level: 'Advanced',
        title: 'A2A-to-MCP Bridged Enterprise Mesh',
        objective: 'Combine A2A cross-team delegation externally with private MCP tool servers internally.',
        requiredTools: ['A2A Server', 'MCP Python/TS SDK', 'OAuth 2.1 Bearer Auth'],
        architecture: 'External A2A Task -> Auth Scope Check -> Internal ReAct + MCP Tools -> Signed Artifact.',
        implementationSteps: ['Enforce Bearer auth on A2A POST.', 'Connect internal MCP read-only server.', 'Sanitize output artifacts.'],
        codeSnippet: `if not verify_bearer(req.headers.authorization): return 401`,
        codeExplanation: 'Ensures external agents never invoke internal MCP tools anonymously.',
        testingGuide: 'Run unauthorized & cross-tenant access tests.',
        deploymentGuide: 'Deploy with Cloud Run IAM + trace correlation IDs.',
        portfolioDocTemplate: '# Production A2A + MCP Mesh\nDemonstrates full layered agent interoperability.',
      },
    ],
    assessment: [
      {
        id: 'q-a2a-1',
        question: 'Where do A2A-compliant remote agents publish their discovery metadata?',
        options: ['`/.well-known/agent.json`', '`/favicon.ico`', '`package-lock.json`', '`/etc/passwd`'],
        correctIndex: 0,
        explanation: 'A2A uses a standardized `.well-known/agent.json` AgentCard manifest.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-a2a-2',
        question: 'How do MCP and A2A differ in purpose?',
        options: ['MCP connects agents to tools/data; A2A connects independent peer agents across boundaries', 'MCP is only for audio; A2A is only for CSS', 'A2A replaces HTTP completely', 'They are identical specs'],
        correctIndex: 0,
        explanation: 'They operate at complementary layers: Agent-to-Tools (MCP) and Agent-to-Agent (A2A).',
        difficulty: 'Beginner',
      },
      {
        id: 'q-a2a-3',
        question: 'What does "opaque interoperability" mean in A2A?',
        options: ['Agents exchange tasks/artifacts without exposing private system prompts, memory, or internal tools', 'Encrypting UI screens', 'Hiding HTTP status codes', 'Disabling TLS'],
        correctIndex: 0,
        explanation: 'Organizations can collaborate safely without leaking proprietary internal agent designs.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-a2a-4',
        question: 'Which A2A task status indicates the remote agent needs missing clarification before continuing?',
        options: ['`input-required`', '`404_missing`', '`terminated`', '`quantized`'],
        correctIndex: 0,
        explanation: '`input-required` cleanly pauses async task workflows for clarification.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-a2a-5',
        question: 'Why verify remote AgentCard URLs and sanitize external artifacts before injecting them into a prompt?',
        options: ['To prevent cross-boundary prompt injection and spoofing', 'To compress VRAM', 'To speed up CSS rendering', 'To bypass OAuth'],
        correctIndex: 0,
        explanation: 'Untrusted remote outputs are an injection vector if interpolated blindly into instructions.',
        difficulty: 'Advanced',
      },
    ],
  },

  // 6. SMALL LANGUAGE MODELS AND EDGE AI
  {
    id: 'quantization-gguf-awq',
    categoryId: 'slm-edge-ai',
    title: 'Weight Quantization (GGUF, AWQ & GPTQ)',
    tagline: 'Compressing 16-bit neural weights to 4-bit / 8-bit formats to cut VRAM 4x while preserving accuracy.',
    radarClassification: 'available_practical',
    maturitySummary: 'Universal production and local-AI technique powering Ollama, llama.cpp, and high-density GPU cloud serving.',
    learningPriority: 'Essential',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'AWQ: Activation-aware Weight Quantization (MLSys 2024)',
        publisher: 'Lin et al. (arXiv:2306.00978)',
        publishedOrUpdated: '2023 (MLSys Best Paper 2024)',
        url: 'https://arxiv.org/abs/2306.00978',
      },
      {
        title: 'llama.cpp & GGUF Documentation',
        publisher: 'ggerganov / llama.cpp',
        publishedOrUpdated: '2024–2025',
        url: 'https://github.com/ggml-org/llama.cpp',
      },
    ],
    whatItIs:
      'Weight quantization converts high-precision floating-point parameters (FP16/BF16 = 2 bytes/param) into low-bit integers (`INT8`, `INT4` / `Q4_K_M` ≈ 0.55 bytes/param) using block-wise scaling factors so models fit on consumer GPUs or mobile RAM.',
    whyItMatters:
      'LLM token generation at low batch sizes is strictly **memory-bandwidth bound**. Cutting weight size 3–4x means both fitting models onto smaller hardware AND streaming tokens up to 3x faster.',
    howItWorks:
      'Symmetric/asymmetric quantization maps float blocks `[w_min..w_max]` onto integer buckets with per-group scale factors (e.g., group size 32 or 128). **AWQ** protects the ~1% salient weight channels tied to large activations; **GGUF** packs quantized tensors + tokenizer metadata into a single CPU/Metal/CUDA file.',
    prerequisites: ['Binary & float16 representation', 'Matrix multiplication', 'GPU VRAM vs compute bandwidth'],
    relatedLessonIds: ['p6-lora-finetuning', 'p8-mlops-deployment'],
    skillsGained: ['VRAM memory estimation', 'AWQ vs GGUF vs FP8 selection', 'Perplexity & eval verification'],
    architectureDiagram: {
      title: 'Block-Wise Weight Quantization Flow',
      caption: 'Protect outlier channels and scale compact weight blocks cleanly back to activations.',
      nodes: [
        { id: 'q1', label: 'FP16 Weights', role: '2 bytes per parameter', layer: 'input' },
        { id: 'q2', label: 'Salient Scaling (AWQ)', role: 'Protects top ~1% outlier weights', layer: 'core' },
        { id: 'q3', label: 'INT4 / Q4_K_M Blocks', role: '~0.55 bytes/param + block scales', layer: 'store' },
        { id: 'q4', label: 'Fast Dequant Kernel', role: 'On-chip unpack during GEMV', layer: 'output' },
      ],
      flowSteps: [
        '1. Calibration activations identify high-magnitude outlier channels.',
        '2. Weights divide into small groups (e.g. 32 or 64 values) sharing a compact scale.',
        '3. Values quantize cleanly into 4-bit integers.',
        '4. At inference, fused CUDA/Metal kernels dequantize blocks on-chip to bypass slow HBM reads.',
      ],
    },
    terminology: [
      { term: 'GGUF', definition: 'Single-file binary format used by llama.cpp/Ollama optimized for CPU, Apple Metal, and hybrid GPU offload.' },
      { term: 'AWQ', definition: 'Activation-aware Weight Quantization protecting salient weights via calibration data for GPU serving.' },
      { term: 'Memory-Bandwidth Bound', definition: 'Single-request autoregressive decoding bottlenecked by reading weights from VRAM rather than ALU FLOPs.' },
    ],
    lessons: [
      {
        id: 'ft-quant-1',
        level: 'Beginner',
        title: 'Why 8B Models Need ~16 GB in FP16 vs ~5 GB in Q4',
        durationMinutes: 15,
        summary: 'Compute exact weight bytes and understand why quantization speeds up single-stream decoding.',
        keyConcepts: ['Bytes per parameter', 'KV cache overhead', 'Bandwidth bottleneck'],
        explanationMarkdown: `An 8-billion-parameter model in FP16 (2 bytes each) needs **16 GB** just to store weights—before even adding KV cache! Quantizing to 4-bit (~0.5–0.6 bytes/param) shrinks weights to **~4.8 GB**, fitting comfortably inside an 8 GB laptop or GPU.`,
        practicalExercise: {
          prompt: 'Estimate weight VRAM for a 32B model in FP16 vs INT8 vs 4-bit (0.55 B/param).',
          hint: 'Multiply 32 by 2, 1, and 0.55.',
          solution: 'FP16: ~64 GB; INT8: ~32 GB; 4-bit: ~17.6 GB.',
        },
      },
      {
        id: 'ft-quant-2',
        level: 'Intermediate',
        title: 'Block Scaling, Outliers & Why AWQ Preserves Accuracy',
        durationMinutes: 20,
        summary: 'Prevent single huge outlier weights from crushing precision across an entire matrix.',
        keyConcepts: ['Group-wise scaling', 'Activation outliers', 'Mixed precision'],
        explanationMarkdown: `If one weight in a row equals \`18.0\` while 4,000 others sit in \`[-0.2, 0.2]\`, a single global scale squashes normal weights into zero! Splitting rows into groups of 32–128 and scaling salient channels first (AWQ) preserves nearly FP16 accuracy at 4 bits.`,
        practicalExercise: {
          prompt: 'Why does reducing group size from whole-row to 32 improve 4-bit quantization accuracy?',
          hint: 'Impact of a single outlier value.',
          solution: 'An outlier only affects scale precision inside its local 32-weight block rather than thousands of unrelated weights.',
        },
      },
      {
        id: 'ft-quant-3',
        level: 'Advanced',
        title: 'Choosing GGUF vs AWQ vs FP8 & Benchmarking Regressions',
        durationMinutes: 25,
        summary: 'Match formats to hardware (Metal/CPU vs Hopper/Ada GPUs) and never ship quantized models without task evals.',
        keyConcepts: ['FP8 Tensor Cores', 'Quantization degradation on smaller SLMs', 'Task eval harness'],
        explanationMarkdown: `Large 70B models survive aggressive 4-bit quantization gracefully, whereas small **1B–3B models lose reasoning and coding accuracy fast below 4–6 bits**. Always run your own JSON schema + coding benchmark before deploying a quantized artifact—never rely solely on WikiText perplexity.`,
        practicalExercise: {
          prompt: 'Which model loses more relative capability at 3-bit quantization: a 3B SLM or a 70B LLM?',
          hint: 'Redundancy per parameter.',
          solution: 'The 3B SLM degrades far more sharply because smaller models have much less parameter redundancy.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Symmetric Per-Group Quantization & Error Check (Python)',
        language: 'python',
        code: `def sym_quantize_int8(weights: list[float]) -> tuple[list[int], float, float]:
    max_abs = max(abs(w) for w in weights) or 1e-8
    scale = max_abs / 127.0
    q = [max(-127, min(127, round(w / scale))) for w in weights]
    deq = [qi * scale for qi in q]
    mae = sum(abs(a - b) for a, b in zip(weights, deq)) / len(weights)
    return q, round(scale, 6), round(mae, 6)

print(sym_quantize_int8([0.12, -0.45, 0.88, 0.03, -0.91]))`,
        explanation: 'Runs live in Python to demonstrate integer mapping, scale calculation, and dequantization error.',
      },
    ],
    realWorldApplications: ['Local private coding assistants on developer laptops', 'High-density cloud GPU serving with FP8/AWQ'],
    industryUseCases: [
      { industry: 'Cloud & Edge AI', scenario: 'Serving 70B models on fewer H100/L40S GPUs via FP8/AWQ', impact: 'Cuts GPU cluster rental costs by 35–50%' },
    ],
    advantages: ['Dramatic VRAM reduction and faster single-user decode', 'Mature tooling via llama.cpp and vLLM'],
    limitations: ['Aggressive <4-bit compression breaks strict JSON / coding reliability on small models', 'Calibration-set mismatch can hurt niche languages'],
    recommendedTools: [
      { name: 'llama.cpp', role: 'GGUF quantization & fast CPU/Metal/CUDA runtime', licenseOrType: 'MIT', url: 'https://github.com/ggml-org/llama.cpp' },
      { name: 'AutoAWQ / bitsandbytes', role: '4-bit/8-bit GPU quantization tooling', licenseOrType: 'MIT', url: 'https://huggingface.co/docs/transformers/quantization/overview' },
    ],
    officialDocs: [
      { title: 'Hugging Face Quantization Guide', publisher: 'Hugging Face', publishedOrUpdated: '2025', url: 'https://huggingface.co/docs/transformers/quantization/overview', note: 'Compares AWQ, GPTQ, GGUF, bitsandbytes, and FP8.' },
    ],
    youtubeResources: [
      { title: 'LLM Quantization Explained (GGUF, AWQ, GPTQ, FP8)', channel: 'Maarten Grootendorst / AI Engineering', searchQuery: 'LLM quantization GGUF AWQ GPTQ explained math', difficulty: 'Intermediate', note: 'Visual guide to quantization mechanics and accuracy.' },
    ],
    freeResources: [
      { title: 'A Visual Guide to Quantization', source: 'Maarten Grootendorst Newsletter', type: 'Visual Guide', url: 'https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-quantization', note: 'Intuitive step-by-step illustrations.' },
    ],
    playground: {
      type: 'quantization',
      title: 'Live VRAM Estimator + Python Quantization Sandbox',
      description: 'Calculate exact FP16/INT8/Q4/KV-cache memory requirements and run live Python INT8 symmetric quantization error checks in Pyodide.',
    },
    projectPaths: [
      {
        id: 'proj-q-beg',
        level: 'Beginner',
        title: 'From-Scratch Python Block Quantizer & MAE Benchmark',
        objective: 'Implement symmetric INT8 and INT4 block quantization in Python and measure reconstruction error vs block size.',
        requiredTools: ['Python', 'NumPy'],
        architecture: 'Random/Normal Weights -> Block Chunker -> Int Quantizer -> MAE/MSE Report.',
        implementationSteps: ['Implement group size 32 vs 256.', 'Inject 1% large outlier values.', 'Plot MSE degradation with and without blocking.'],
        codeSnippet: `scale = np.max(np.abs(block)) / 7.0 # signed 4-bit [-7..7]`,
        codeExplanation: 'Demonstrates exact quantization scaling math directly.',
        testingGuide: 'Assert outlier errors drop sharply with smaller group sizes.',
        deploymentGuide: 'Document findings cleanly in a benchmark notebook.',
        portfolioDocTemplate: '# Python Block Quantizer\nQuantifies how outliers impact INT4 vs INT8 error.',
      },
      {
        id: 'proj-q-int',
        level: 'Intermediate',
        title: 'Quantization Regression Harness (FP16 vs Q8 vs Q4)',
        objective: 'Build an eval suite scoring JSON validity and task accuracy across quantized variants of an open model.',
        requiredTools: ['llama.cpp / Ollama', 'Python pytest / eval harness'],
        architecture: '50-Prompt Eval Set -> Q8 / Q4_K_M / Q3 Runs -> JSON Validity & Tok/s Table.',
        implementationSteps: ['Create 50 structured extraction prompts.', 'Measure tokens/sec and schema pass rate per quant.', 'Select optimal accuracy-per-GB point.'],
        codeSnippet: `json_ok = validate_schema(response, ExpectedModel)`,
        codeExplanation: 'Catches silent syntax regressions that perplexity alone hides.',
        testingGuide: 'Verify reproducible fixed seeds (`seed=42, temp=0`).',
        deploymentGuide: 'Automate as release gate before publishing GGUF artifacts.',
        portfolioDocTemplate: '# Quantization Quality Benchmark\nEmpirical accuracy vs tok/s curve across quant levels.',
      },
      {
        id: 'proj-q-adv',
        level: 'Advanced',
        title: 'Custom Domain Calibration AWQ Pipeline + vLLM Deploy',
        objective: 'Quantize a fine-tuned model using domain calibration samples (not generic web text) and serve via vLLM.',
        requiredTools: ['AutoAWQ', 'PyTorch GPU', 'vLLM'],
        architecture: 'Domain Prompts -> Calibration Activations -> AWQ Export -> vLLM AWQ Endpoint.',
        implementationSteps: ['Sample 256 representative domain prompts.', 'Run AWQ quantization.', 'Benchmark TTFT and throughput in vLLM vs FP16.'],
        codeSnippet: `model.quantize(tokenizer, quant_config={"w_bit": 4, "q_group_size": 128, "version": "GEMM"})`,
        codeExplanation: 'Domain-matched calibration protects activations most critical to your real traffic.',
        testingGuide: 'Compare domain eval score against FP16 baseline (<1% drop target).',
        deploymentGuide: 'Deploy `vllm serve` with `--quantization awq`.',
        portfolioDocTemplate: '# Custom AWQ Serving Pipeline\nShows domain calibration + throughput benchmarks.',
      },
    ],
    assessment: [
      {
        id: 'q-quant-1',
        question: 'Roughly how much VRAM do weights alone occupy for a 7B model in FP16 vs 4-bit quantization?',
        options: ['~14 GB in FP16 vs ~4 GB in 4-bit', '~1 GB vs ~14 GB', '~140 GB vs ~70 GB', 'Both take exactly 8 GB'],
        correctIndex: 0,
        explanation: 'FP16 uses 2 bytes/param (~14 GB); 4-bit uses ~0.55 bytes/param (~3.9 GB).',
        difficulty: 'Beginner',
      },
      {
        id: 'q-quant-2',
        question: 'Why does weight quantization speed up single-user LLM token generation?',
        options: ['Autoregressive decode is memory-bandwidth bound, and smaller weights transfer faster from VRAM', 'It skips attention', 'It turns Python into C++', 'It disables positional encodings'],
        correctIndex: 0,
        explanation: 'Every generated token streams all model weights; reading 4x fewer bytes unlocks faster decoding.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-quant-3',
        question: 'What distinguishes AWQ from naive uniform weight quantization?',
        options: ['AWQ uses activation calibration to scale and protect ~1% salient weight channels', 'AWQ removes all attention heads', 'AWQ requires 16-bit floats everywhere', 'AWQ only works on audio'],
        correctIndex: 0,
        explanation: 'Protecting weight channels corresponding to large activations drastically reduces error.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-quant-4',
        question: 'Why should engineers check JSON schema and task benchmarks rather than only perplexity?',
        options: ['Low-bit quants can maintain low perplexity while silently breaking rare syntax or coding accuracy', 'Perplexity cannot be computed on text', 'JSON requires FP64', 'Task evals run without prompts'],
        correctIndex: 0,
        explanation: 'Structured formatting and edge-case reasoning can degrade disproportionately even at mild perplexity shifts.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-quant-5',
        question: 'Why do smaller 1B–3B models suffer steeper quality drops at ultra-low bits (Q2/Q3) than 70B models?',
        options: ['Lower parameter redundancy leaves less capacity to absorb quantization noise', 'Smaller models have larger vocabularies', 'WebGPU blocks 3B models', 'They lack transformers'],
        correctIndex: 0,
        explanation: 'Compact models pack every parameter densely with little spare redundancy.',
        difficulty: 'Advanced',
      },
    ],
  },

  {
    id: 'webgpu-browser-slms',
    categoryId: 'slm-edge-ai',
    title: 'On-Device SLMs & WebGPU Browser Inference',
    tagline: 'Running compact 1B–4B models offline on mobile NPUs and browser WebGPU with zero cloud egress.',
    radarClassification: 'growing_adoption',
    maturitySummary: 'Expanding quickly via WebLLM, Transformers.js v3, ONNX Runtime Web, and compact models like Gemma 3, Phi-4 Mini, and Llama 3.2.',
    learningPriority: 'High',
    lastReviewed: '2026-12-04',
    radarSources: [
      {
        title: 'Transformers.js WebGPU Documentation',
        publisher: 'Hugging Face',
        publishedOrUpdated: '2024–2025',
        url: 'https://huggingface.co/docs/transformers.js',
      },
      {
        title: 'WebLLM Engine (MLC AI)',
        publisher: 'MLC AI',
        publishedOrUpdated: '2024–2025',
        url: 'https://webllm.mlc.ai/',
      },
    ],
    whatItIs:
      'Edge & Browser SLM engineering executes compact 0.5B–4B parameter models directly inside WebGPU shaders, mobile CoreML/NNAPI NPUs, or local runtimes—keeping private user data on-device and eliminating per-token cloud API bills.',
    whyItMatters:
      'Healthcare notes, offline field apps, IDE autocomplete, and privacy-first consumer apps increasingly demand zero-cloud inference where cloud latency or compliance blocks external API calls.',
    howItWorks:
      'Quantized ONNX or MLC model shards download once into browser IndexedDB/CacheStorage (or bundle inside mobile apps), compile compute shaders onto the user GPU via WebGPU / Metal, and stream tokens locally inside a dedicated Web Worker so UI animations stay 60fps.',
    prerequisites: ['Quantization basics', 'Browser Web Workers & Cache API', 'Tradeoffs of 1B–4B SLMs'],
    relatedLessonIds: ['p8-mlops-deployment'],
    skillsGained: ['WebGPU Worker architecture', 'IndexedDB model caching', 'Hybrid Edge-Cloud routing'],
    architectureDiagram: {
      title: 'Zero-Egress Browser WebGPU Worker Pipeline',
      caption: 'Keeps heavy shader execution off the main UI thread with persistent local caching.',
      nodes: [
        { id: 'w1', label: 'Browser Cache / IDB', role: 'Stores downloaded 4-bit shards once', layer: 'input' },
        { id: 'w2', label: 'Dedicated Web Worker', role: 'Prevents main-thread UI freeze', layer: 'core' },
        { id: 'w3', label: 'WebGPU Compute Shaders', role: 'Runs quantized matmuls on local GPU', layer: 'store' },
        { id: 'w4', label: 'Hybrid Cloud Fallback', role: 'Optional escalation when browser lacks GPU', layer: 'output' },
      ],
      flowSteps: [
        '1. Capability probe checks `navigator.gpu` and available device memory.',
        '2. Model shards fetch once with progress bar into CacheStorage.',
        '3. Web Worker executes ONNX/MLC WebGPU inference without blocking UI.',
        '4. Devices without WebGPU fall back gracefully to server inference.',
      ],
    },
    terminology: [
      { term: 'WebGPU', definition: 'Modern browser graphics & GPGPU compute shader API exposing local GPU acceleration.' },
      { term: 'SLM (Small Language Model)', definition: 'Focused 0.5B–9B parameter models distilled or trained for high efficiency on consumer hardware.' },
      { term: 'Zero Data Egress', definition: 'User prompts and files never leave local device RAM/storage.' },
    ],
    lessons: [
      {
        id: 'ft-edge-1',
        level: 'Beginner',
        title: 'When Small Language Models Beat Frontier Models',
        durationMinutes: 15,
        summary: 'Match narrow, latency-sensitive, or offline tasks to 1B–4B models cleanly.',
        keyConcepts: ['Task scoping', 'Offline availability', 'Unit economics'],
        explanationMarkdown: `A 3B model cannot replace a frontier reasoning model on open-ended encyclopedia trivia—but on **structured tagging, local summarization, entity extraction, and offline classification**, a well-prompted or distilled SLM runs for $0 per call with complete privacy.`,
        practicalExercise: {
          prompt: 'List 2 use cases ideal for an on-device 2B SLM and 1 where cloud frontier escalation is better.',
          hint: 'Offline summarization vs deep cross-repo research.',
          solution: 'Ideal: Offline meeting summarization, private PII redaction. Escalate: Deep 100k-token architectural synthesis.',
        },
      },
      {
        id: 'ft-edge-2',
        level: 'Intermediate',
        title: 'Web Workers, Progressive Download UX & Feature Detection',
        durationMinutes: 20,
        summary: 'Detect `navigator.gpu` cleanly and avoid freezing React UIs during shader compilation.',
        keyConcepts: ['WebGPU feature detection', 'Streaming shard progress', 'Worker isolation'],
        explanationMarkdown: `A quantized 1.5B model still weighs ~900 MB! Never silently trigger a 1 GB download on page load. Always ask explicit user consent with clear byte-size indicators, cache inside CacheStorage, and run inference inside a **Web Worker**.`,
        practicalExercise: {
          prompt: 'Why should browser SLM apps check `navigator.gpu?.requestAdapter()` before loading model weights?',
          hint: 'Unsupported browsers or disabled hardware acceleration.',
          solution: 'Allows showing an immediate clear fallback message instead of downloading 900 MB only to fail initialization.',
        },
      },
      {
        id: 'ft-edge-3',
        level: 'Advanced',
        title: 'Hybrid Edge-to-Cloud Routing & Local Embeddings',
        durationMinutes: 25,
        summary: 'Combine instant local PII scrubbing or embedding with optional cloud synthesis.',
        keyConcepts: ['Local PII redaction', 'Speculative edge draft', 'Battery & thermal throttling'],
        explanationMarkdown: `One powerful enterprise pattern runs a tiny local SLM to redact sensitive customer names/IDs on-device before escalating complex reasoning to a cloud API—combining privacy compliance with frontier capability.`,
        practicalExercise: {
          prompt: 'Describe a mobile battery/thermal pitfall when running continuous local SLM generation.',
          hint: 'Sustained GPU saturation.',
          solution: 'Long multi-minute inference loops heat mobile SoCs and cause OS thermal throttling; keep edge contexts concise and cache results.',
        },
      },
    ],
    codeExamples: [
      {
        title: 'Clean WebGPU Capability Probe in TypeScript',
        language: 'typescript',
        code: `async function detectWebGPUSupport(): Promise<{ supported: boolean; reason?: string }> {
  const nav = navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown | null> } };
  if (!nav.gpu) return { supported: false, reason: 'WebGPU API unavailable in this browser.' };
  const adapter = await nav.gpu.requestAdapter();
  return adapter
    ? { supported: true }
    : { supported: false, reason: 'No compatible GPU adapter exposed.' };
}`,
        explanation: 'Probes browser WebGPU hardware availability safely before downloading heavy weight files.',
      },
    ],
    realWorldApplications: ['Offline field maintenance manuals & medical note redaction', 'Privacy-first browser summarizers & local semantic search'],
    industryUseCases: [
      { industry: 'Healthcare & Legal', scenario: 'Zero-egress PII scrubbing on device prior to cloud analytics', impact: 'Reduces compliance surface while retaining analytics accuracy' },
    ],
    advantages: ['$0 marginal inference cost for the app operator', 'Works offline with strict local data privacy'],
    limitations: ['First-load download size (500 MB – 2 GB) for browser apps', 'Struggles on broad factual recall compared to large cloud models'],
    recommendedTools: [
      { name: 'Transformers.js (v3)', role: 'In-browser ONNX & WebGPU pipelines', licenseOrType: 'Apache 2.0', url: 'https://huggingface.co/docs/transformers.js' },
      { name: 'WebLLM / ExecuTorch', role: 'Compiled WebGPU & mobile NPU execution', licenseOrType: 'Apache 2.0 / BSD', url: 'https://webllm.mlc.ai/' },
    ],
    officialDocs: [
      { title: 'Transformers.js WebGPU Docs', publisher: 'Hugging Face', publishedOrUpdated: '2025', url: 'https://huggingface.co/docs/transformers.js', note: 'Worker setup, quantization dtypes, and caching.' },
    ],
    youtubeResources: [
      { title: 'Running Local LLMs in the Browser with WebGPU & WebLLM', channel: 'Hugging Face / Web Dev AI', searchQuery: 'WebGPU WebLLM Transformers.js local LLM browser tutorial', difficulty: 'Intermediate', note: 'Walkthrough of browser workers and caching.' },
    ],
    freeResources: [
      { title: 'MDN WebGPU API Reference', source: 'MDN Web Docs', type: 'Official Web Standard', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API', note: 'Browser API reference and adapter capabilities.' },
    ],
    playground: {
      type: 'quantization',
      title: 'Edge Device Memory & Quantization Fit Calculator',
      description: 'Test whether 1B, 3B, 7B, or 8B models fit within edge RAM/WebGPU limits across quantization levels.',
      limitationNotice: 'Heavy 1 GB+ WebGPU model weights are not auto-downloaded into your browser session; use the interactive Quantization Memory Calculator & Python sandbox to plan exact edge footprints.',
    },
    projectPaths: [
      {
        id: 'proj-edge-beg',
        level: 'Beginner',
        title: 'Zero-Cloud Browser Embedding Search (Transformers.js)',
        objective: 'Embed 100 local notes inside a Web Worker using a compact 25 MB embedding model.',
        requiredTools: ['React', 'Transformers.js', 'Web Worker'],
        architecture: 'Main UI <-> Web Worker (All-MiniLM-L6-v2) <-> Local Cosine Search.',
        implementationSteps: ['Load quantized embedding pipeline in worker.', 'Show exact download MB progress.', 'Rank notes locally offline.'],
        codeSnippet: `const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { device: 'webgpu' });`,
        codeExplanation: 'A ~25 MB embedding model downloads fast and runs cleanly inside browser memory.',
        testingGuide: 'Disable network in DevTools after first cache and verify offline search works.',
        deploymentGuide: 'Set proper COOP/COEP headers if multi-threaded WASM fallback is enabled.',
        portfolioDocTemplate: '# Offline Browser Vector Search\nZero backend calls with Web Worker isolation.',
      },
      {
        id: 'proj-edge-int',
        level: 'Intermediate',
        title: 'Consent-Gated Local SLM + Cloud Escalation Router',
        objective: 'Route simple formatting offline via WebGPU and escalate complex queries with user toggle.',
        requiredTools: ['WebLLM', 'WebGPU Probe', 'Cloud Fallback Proxy'],
        architecture: 'Device Capability Check -> Local Mode / Cloud Mode Toggle -> Unified Chat UI.',
        implementationSteps: ['Check `navigator.gpu`.', 'Offer explicit "Download 950 MB Local Model" button.', 'Compare local vs cloud speed side-by-side.'],
        codeSnippet: `const mode = (hasWebGPU && localReady) ? 'local' : 'cloud';`,
        codeExplanation: 'Never breaks users on older mobile browsers lacking WebGPU adapters.',
        testingGuide: 'Test fallback cleanly when `navigator.gpu` is mocked undefined.',
        deploymentGuide: 'Static CDN + lightweight fallback API.',
        portfolioDocTemplate: '# Hybrid Edge-Cloud App\nSmooth progressive enhancement from cloud to zero-cost WebGPU.',
      },
      {
        id: 'proj-edge-adv',
        level: 'Advanced',
        title: 'On-Device PII Scrubber Proxy Before Cloud Inference',
        objective: 'Detect and mask emails, phones, and names locally in browser before sending sanitized prompts to cloud LLMs.',
        requiredTools: ['ONNX NER / SLM', 'Regex + Local NER', 'Token Vault Map'],
        architecture: 'Raw Prompt -> Local NER Scrubber -> `[PERSON_1]` Cloud Request -> Local Re-Hydration.',
        implementationSteps: ['Run fast local NER + regex rules.', 'Store `[PERSON_1] -> real name` strictly in memory.', 'Re-hydrate cloud response locally.'],
        codeSnippet: `sanitized = text.replace(emailRegex, '[EMAIL_1]')`,
        codeExplanation: 'Cloud models reason over placeholders safely without ever logging customer PII.',
        testingGuide: 'Inspect outbound network payload to confirm zero raw PII leaves browser.',
        deploymentGuide: 'Audit local memory cleanup on tab close.',
        portfolioDocTemplate: '# Zero-PII Cloud Proxy\nOn-device privacy vault protecting sensitive payloads.',
      },
    ],
    assessment: [
      {
        id: 'q-edge-1',
        question: 'Why must browser WebGPU LLM execution run inside a Web Worker?',
        options: ['Heavy tensor setup and decoding otherwise freeze main-thread UI scrolling and clicks', 'WebGPU only exists in CSS', 'Workers double VRAM capacity', 'Main thread blocks HTTP'],
        correctIndex: 0,
        explanation: 'Isolating inference inside a Web Worker keeps animations and input responsive.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-edge-2',
        question: 'What must an app always check before attempting WebGPU model loading?',
        options: ['`navigator.gpu` and `requestAdapter()` support, with a clean fallback path', 'Screen DPI only', 'Local timezone', 'Printer status'],
        correctIndex: 0,
        explanation: 'Browsers and GPUs without WebGPU support need a clear fallback message or cloud path.',
        difficulty: 'Beginner',
      },
      {
        id: 'q-edge-3',
        question: 'Why avoid silently auto-downloading a 1.5 GB model on initial webpage visit?',
        options: ['Unexpected multi-gigabyte bandwidth spikes break mobile UX; explicit consent & cache status are essential', 'HTTP forbids >10MB', 'React crashes >100MB', 'JSON caps at 1GB'],
        correctIndex: 0,
        explanation: 'Users on metered connections need transparent size warnings and opt-in caching.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-edge-4',
        question: 'Where do Small Language Models (1B–4B) consistently outperform large cloud APIs?',
        options: ['Zero-egress privacy, offline availability, and zero marginal API cost on scoped tasks', 'Encyclopedic trivia from 1920', 'Training 100B weights', 'Open-ended world research'],
        correctIndex: 0,
        explanation: 'SLMs shine on scoped extraction, classification, and private/offline execution.',
        difficulty: 'Intermediate',
      },
      {
        id: 'q-edge-5',
        question: 'How does an on-device PII scrubber pair Edge AI with Frontier Cloud AI?',
        options: ['Redacts sensitive entities locally, sends anonymized placeholders to the cloud, and re-hydrates locally', 'Deletes the prompt', 'Uploads raw weights to GitHub', 'Runs CSS over audio'],
        correctIndex: 0,
        explanation: 'Placeholder vaulting keeps raw PII strictly local while keeping frontier reasoning capability.',
        difficulty: 'Advanced',
      },
    ],
  },
];
