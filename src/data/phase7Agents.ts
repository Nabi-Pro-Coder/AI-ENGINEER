import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE7_AGENTS_LESSONS: Lesson[] = [
  {
    id: 'p7-agents-loop-tools',
    phaseId: 'phase-7',
    moduleId: 'p7-m1',
    order: 1,
    title: 'Agent Architecture, Observe-Plan-Act Loop, Memory & Tool Calling',
    description: 'Move from static chatbots to autonomous agents with goals, planning, Observe-Plan-Act loops, short/long-term memory, and typed function calling.',
    difficulty: 'Intermediate',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: [
      'Chatbots vs agents', 'Agent architecture', 'Goals', 'Planning', 'Tool calling',
      'Function calling', 'Agent memory', 'Short-term memory', 'Long-term memory',
      'Agent loop', 'Observe', 'Plan', 'Act', 'Tool integration', 'Web search', 'File tools', 'API tools',
    ],
    objectives: [
      'Contrast single-turn chatbots with iterative goal-driven Observe-Plan-Act agents',
      'Define typed tool schemas for function calling (web search, file tools, API tools)',
      'Combine short-term working context with persistent long-term memory',
    ],
    prerequisites: ['LoRA, QLoRA, PEFT, Training Loops, Evaluation & Deployment'],
    simpleExplanation:
      'A standard **chatbot** answers once from its static text window and stops. An **AI Agent** receives a goal, reasons step by step in an **Observe -> Plan -> Act** loop, calls real **tools** (web search, calculators, file readers, APIs), inspects the results, remembers context across short-term and long-term **memory**, and repeats until the goal is verified complete.',
    realLifeAnalogy:
      'A chatbot is like a knowledgeable friend answering trivia from memory. An AI agent is like a research intern with a laptop, notebook (memory), browser (web tool), and calculator—checking facts, running tests, noticing an error, adjusting their plan, and delivering a verified final report.',
    technicalExplanation:
      'Modern LLMs implement **Function Calling** by accepting JSON Schema declarations of available Python/TS functions (`name`, `description`, `parameters`). Instead of writing prose, the model emits a structured `tool_call` payload; your host runtime executes the tool safely, appends the `tool_response` observation back into short-term message state, and re-invokes the LLM until a terminal answer or `max_steps` limit is reached. Long-term memory persists user facts/episodic summaries in Firestore or vector stores.',
    vocabulary: [
      { term: 'Tool / Function Calling', definition: 'Structured model output requesting execution of a declared external function with typed arguments.' },
      { term: 'Agent Loop (ReAct)', definition: 'Iterative cycle: Observe state -> Plan next action -> Act via tool -> Observe result.' },
      { term: 'Short-Term Memory', definition: 'Active scratchpad and conversation turns inside the current context window.' },
      { term: 'Long-Term Memory', definition: 'Persistent cross-session profile, preferences, or vector knowledge stored in a database.' },
    ],
    examples: [
      {
        title: 'Declaring a typed Python tool for Gemini',
        explanation: 'Type hints + docstrings inform the LLM how to invoke your tool.',
        code: `def search_docs(topic: str, max_results: int = 3) -> list[str]:
    """Search academy curriculum notes for a given topic."""
    return [f"Lesson match for {topic}"]`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `def tool_add(a: float, b: float) -> float:
    return a + b

TOOLS = {"add": tool_add}

def execute_tool_call(call: dict) -> str:
    name = call.get("name")
    args = call.get("args", {})
    if name not in TOOLS:
        return f"Error: Unknown tool '{name}'"
    try:
        result = TOOLS[name](**args)
        return f"Observation: {result}"
    except Exception as err:
        return f"Tool Error: {err}"

print(execute_tool_call({"name": "add", "args": {"a": 12, "b": 30}}))`,
      lineByLine: [
        { lines: 'Lines 1-4', explanation: 'Registers deterministic Python functions inside an explicit allowlisted TOOLS map.' },
        { lines: 'Lines 6-10', explanation: 'Validates tool name against allowlist (never eval() arbitrary strings!).' },
        { lines: 'Lines 11-15', explanation: 'Executes tool safely and returns error text as an observation so the agent can self-correct.' },
      ],
    },
    diagram: {
      type: 'image',
      src: '/src/assets/images/diagram_ai_agent_loop_1796136798968.jpg',
      caption: 'Autonomous Agent Cycle: Observe State -> Plan Step -> Act via Tools -> Update Memory',
    },
    commonMistakes: [
      {
        mistake: 'Executing raw LLM-generated code with `eval()` or unsandboxed shell access',
        why: 'Prompt injection or hallucinations can delete files or leak secrets.',
        fix: 'Expose strict allowlisted functions with validated schemas and path/network sandboxing.',
      },
    ],
    whyItMattersInAI:
      'Agents turn LLMs from passive text generators into active software engineers, research assistants, and workflow automators.',
    summary:
      'Agents pair an LLM planner with typed tool calling, short/long-term memory, and an Observe-Plan-Act loop bounded by safety limits.',
    importantPoints: [
      'Always return tool errors back to the agent as observations so it can recover.',
      'Separate fast working memory (context) from persistent DB memory.',
      'Never let an agent run an unbounded `while True` loop without `max_steps`.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Explain the core difference between a chatbot and an AI agent.', hint: 'Single turn vs iterative tool-using loop.', solution: 'A chatbot generates a single reply from context; an agent plans, invokes tools iteratively, observes results, and adapts until the goal is met.' },
      { id: 'ex2', prompt: 'What are the 3 phases of the Agent Loop?', hint: 'O-P-A.', solution: 'Observe -> Plan -> Act (repeat).' },
      { id: 'ex3', prompt: 'Why should tool exceptions be returned as text observations instead of crashing the agent?', hint: 'Self-correction.', solution: 'The LLM can read the error message (e.g., invalid date format) and retry with corrected arguments.' },
      { id: 'ex4', prompt: 'Give one example each of short-term and long-term agent memory.', hint: 'Thread turns vs DB profile.', solution: 'Short-term: current conversation scratchpad. Long-term: user weak topics & preferences saved in Firestore.' },
      { id: 'ex5', prompt: 'Why is an explicit tool allowlist dictionary safer than dynamic dispatch?', hint: 'Security.', solution: 'Prevents an LLM from invoking unintended internal functions.' },
    ],
    challenge: {
      id: 'ch-p7-agent',
      title: 'Bounded ReAct Step Executor',
      difficulty: 'Intermediate',
      prompt: 'Write `run_bounded_loop(steps: list[str], max_steps: int) -> tuple[str, int]` that processes actions up to `max_steps`, stopping early and returning `("done", count)` if an action equals `"FINAL_ANSWER"`, else `("limit_reached", max_steps)`.',
      starterCode: `def run_bounded_loop(steps: list[str], max_steps: int) -> tuple[str, int]:
    # Iterate up to max_steps and stop cleanly on FINAL_ANSWER
    pass
`,
      expectedBehavior: 'Enforces max_steps cap and terminates immediately on FINAL_ANSWER.',
      testCases: [
        { input: '["search", "FINAL_ANSWER", "extra"], 5', expected: "('done', 2)" },
        { input: '["a", "b", "c"], 2', expected: "('limit_reached', 2)" },
      ],
      hints: ['for idx, action in enumerate(steps[:max_steps], start=1):'],
      lessonId: 'p7-agents-loop-tools',
      phaseId: 'phase-7',
    },
    quiz: [
      {
        id: 'q7-alt-1',
        lessonId: 'p7-agents-loop-tools',
        phaseId: 'phase-7',
        topic: 'Function Calling',
        type: 'mcq',
        question: 'During LLM function calling, what actually executes the Python/API function?',
        options: ['The LLM weights execute it inside the GPU', 'Your host application runtime executes the function and feeds the output back to the model', 'The browser CSS engine', 'The tokenizer'],
        correctIndex: 1,
        explanation: 'The LLM only emits structured JSON requesting the call; your backend code runs the tool safely.',
        wrongOptionExplanations: ['Models only emit tokens/JSON.', 'Correct.', 'Unrelated.', 'Tokenizers only split text.'],
        difficulty: 2,
      },
      {
        id: 'q7-alt-2',
        lessonId: 'p7-agents-loop-tools',
        phaseId: 'phase-7',
        topic: 'Guardrails',
        type: 'true_false',
        question: 'True or False: Every production agent loop needs a hard `max_steps` limit to prevent infinite loops and runaway API bills.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Without step/token budgets, stuck agents can loop indefinitely.',
        wrongOptionExplanations: ['Correct.', 'Unbounded agent loops are dangerous in production.'],
        difficulty: 1,
      },
      {
        id: 'q7-alt-3',
        lessonId: 'p7-agents-loop-tools',
        phaseId: 'phase-7',
        topic: 'Memory',
        type: 'mcq',
        question: 'Storing a student’s weak topics across weeks in Firestore is an example of:',
        options: ['Short-term context memory', 'Long-term persistent memory', 'Positional encoding', 'Softmax'],
        correctIndex: 1,
        explanation: 'Database-backed cross-session memory is long-term memory.',
        wrongOptionExplanations: ['Short-term is per-session context.', 'Correct.', 'Transformer layer.', 'Activation function.'],
        difficulty: 1,
      },
      {
        id: 'q7-alt-4',
        lessonId: 'p7-agents-loop-tools',
        phaseId: 'phase-7',
        topic: 'Security',
        type: 'debugging',
        question: 'Why should you NEVER pass LLM-generated tool arguments straight into `eval()` or `shell=True`?',
        options: ['It slows down JSON', 'Prompt injection could cause arbitrary remote code execution', 'eval() only supports ints', 'Python forbids it'],
        correctIndex: 1,
        explanation: 'Untrusted inputs or injected web pages could trick the agent into executing malicious commands.',
        wrongOptionExplanations: ['Not a speed issue.', 'Correct.', 'eval executes arbitrary Python.', 'Python allows it, which is why engineers must block it.'],
        difficulty: 2,
      },
      {
        id: 'q7-alt-5',
        lessonId: 'p7-agents-loop-tools',
        phaseId: 'phase-7',
        topic: 'Agent Loop',
        type: 'mcq',
        question: 'In the ReAct pattern, what happens immediately after a tool returns an error string?',
        options: ['The server shuts down', 'The error string is appended as an observation so the agent can adjust its next step', 'The model weights reset', 'Temperature becomes 2.0'],
        correctIndex: 1,
        explanation: 'Feeding observations back lets the planner retry with fixed parameters.',
        wrongOptionExplanations: ['Never crash the server on recoverable tool errors.', 'Correct.', 'Weights are frozen.', 'Unrelated.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Powers AI Research Assistant, AI Study Planner, and Tool-Using Agent.',
    youtubeResources: [
      ytSearch('yt-p7-alt', 'AI Agents & Function Calling Deep Dive', 'Google Developers', 'AI Agents ReAct function calling tutorial', 'Comprehensive guide to building reliable tool-using agents.', 'Intermediate', '35m', 'Agents and function calling'),
    ],
    documentationResources: [
      docLink('doc-p7-alt', 'ReAct: Synergizing Reasoning and Acting Paper', 'arXiv', 'https://arxiv.org/pdf/2210.03629', 'pdf', 'The foundational ReAct agent paper.'),
      docLink('doc-p7-alt2', 'Function Calling with Gemini API', 'Google AI for Developers', 'https://ai.google.dev/gemini-api/docs/function-calling', 'documentation', 'Official Gemini function calling guide.'),
    ],
    relatedLessonIds: ['p6-finetuning-lora', 'p7-multiagent-guardrails'],
    skillTags: ['agents', 'apis', 'llms'],
  },
  {
    id: 'p7-multiagent-guardrails',
    phaseId: 'phase-7',
    moduleId: 'p7-m2',
    order: 2,
    title: 'Multi-Agent Orchestration, Guardrails, Failure Handling & Evaluation',
    description: 'Design multi-agent workflows (supervisor, planner/executor/critic), enforce input/output guardrails, handle failures, and evaluate agent trajectories.',
    difficulty: 'Advanced',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: ['Multi-agent systems', 'Agent orchestration', 'Guardrails', 'Failure handling', 'Agent evaluation', 'AI automation projects'],
    objectives: [
      'Decide when a single agent with clean tools beats multi-agent complexity',
      'Design Supervisor and Planner-Executor-Critic orchestration patterns',
      'Implement deterministic guardrails, human-in-the-loop gates, and trajectory evaluation',
    ],
    prerequisites: ['Agent Architecture, Observe-Plan-Act Loop, Memory & Tool Calling'],
    simpleExplanation:
      'When one giant prompt tries to research, write code, and review security all at once, quality drops. **Multi-agent orchestration** splits complex work among focused specialists—like a Researcher, a Coder, and a Critic—passing structured handoffs between them. **Guardrails** enforce hard rules in code (budgets, safe file paths, confirmation before deleting/sending emails), and **Agent Evaluation** grades both the final output AND the steps taken.',
    realLifeAnalogy:
      'Think of building software at a studio: a Product Planner breaks down tasks, an Engineer writes code, and a QA Reviewer checks tests before shipping—while automated CI/CD guardrails block anyone from pushing secrets or deleting production.',
    technicalExplanation:
      'Start with a single well-tooled agent; introduce multi-agent graphs only when distinct roles need separate prompts, tools, or isolated context windows. Orchestration patterns include Sequential Pipelines, Router -> Specialist, and Generator + Verifier loops. Never rely on prompting alone for security—enforce path confinement, schema validation, rate/step caps, and human approval gates deterministically in code.',
    vocabulary: [
      { term: 'Orchestration', definition: 'Coordinating execution order, handoffs, and shared state across multiple agents or steps.' },
      { term: 'Guardrail', definition: 'Deterministic code/policy check validating inputs, tool actions, budgets, or outputs.' },
      { term: 'Trajectory Evaluation', definition: 'Measuring whether an agent chose the right tools, sequence, and step count—not just final text.' },
    ],
    examples: [
      {
        title: 'Deterministic Path Confinement Guardrail',
        explanation: 'Never let an agent read/write files outside its sandbox folder.',
        code: `from pathlib import Path
BASE = Path("./workspace").resolve()
target = (BASE / user_rel_path).resolve()
assert str(target).startswith(str(BASE) + "/")`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `def run_with_critic(draft_fn, critic_fn, task: str, max_revisions: int = 2) -> dict:
    draft = draft_fn(task)
    for attempt in range(max_revisions):
        verdict = critic_fn(draft)
        if verdict["approved"]:
            return {"status": "approved", "output": draft, "revisions": attempt}
        draft = draft_fn(f"{task}\\nFix feedback: {verdict['feedback']}")
    return {"status": "needs_human_review", "output": draft, "revisions": max_revisions}`,
      lineByLine: [
        { lines: 'Line 2', explanation: 'Generator agent produces initial solution draft.' },
        { lines: 'Lines 3-7', explanation: 'Critic agent evaluates against criteria; loops back with concrete feedback if rejected.' },
        { lines: 'Line 8', explanation: 'Safe fallback escalation instead of infinite looping or shipping unverified output.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Creating 6 conversational agents chatting freely in a loop when 1 structured pipeline works faster',
        why: 'Every extra agent hop multiplies latency, cost, and compounding error probability.',
        fix: 'Keep workflows as simple and deterministic as possible; only split agents when context/tool isolation genuinely helps.',
      },
    ],
    whyItMattersInAI:
      'Production AI automation succeeds or fails on reliability, deterministic guardrails, and clear evaluation harnesses.',
    summary:
      'Use focused multi-agent handoffs (Planner/Executor/Critic) only when helpful, enforce hard guardrails in code, and evaluate full tool trajectories.',
    importantPoints: [
      'Deterministic code guardrails always beat "please don’t do X" prompt pleas.',
      'Compounding error: 90% per-step reliability over 10 steps = 35% end-to-end reliability!',
      'Require human confirmation before high-stakes external side effects.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'If each agent step has 90% reliability, what is the chance a 5-step sequential pipeline succeeds without retries?', hint: '0.9^5', solution: '~59% (0.9^5 = 0.59049) — proving why retries and guardrails matter!' },
      { id: 'ex2', prompt: 'Name 3 deterministic guardrails for a file-editing coding agent.', hint: 'Paths, size, approval.', solution: '1. Path traversal confinement, 2. Max diff/file size cap, 3. Human approval before destructive deletes.' },
      { id: 'ex3', prompt: 'Why evaluate tool trajectory in addition to final answer?', hint: 'Efficiency & safety.', solution: 'An agent might stumble onto the right answer after 12 wasted/expensive or unsafe tool calls.' },
      { id: 'ex4', prompt: 'When should you prefer a single agent over a 4-agent crew?', hint: 'Latency and simplicity.', solution: 'When one context window and 3–5 clean tools can solve the task in fewer hops.' },
      { id: 'ex5', prompt: 'What is a Circuit Breaker in agent failure handling?', hint: 'Repeated tool errors.', solution: 'Stopping retries after N consecutive failures and returning a clear fallback message.' },
    ],
    challenge: {
      id: 'ch-p7-guard',
      title: 'Action Policy Guardrail',
      difficulty: 'Intermediate',
      prompt: 'Write `check_tool_policy(tool: str, args: dict) -> str` returning `"ALLOW"`, `"REQUIRE_APPROVAL"` (if `tool == "delete_file"` or `tool == "send_email"`), or `"DENY"` (if `tool == "run_shell"` or `".." in str(args)`).',
      starterCode: `def check_tool_policy(tool: str, args: dict) -> str:
    # Enforce DENY, REQUIRE_APPROVAL, or ALLOW policy
    pass
`,
      expectedBehavior: 'Blocks shell/traversal, gates destructive tools, allows safe tools.',
      testCases: [
        { input: '"run_shell", {}', expected: 'DENY' },
        { input: '"read_file", {"path": "../secret"}', expected: 'DENY' },
        { input: '"send_email", {"to": "a@b.com"}', expected: 'REQUIRE_APPROVAL' },
      ],
      hints: ['Check DENY conditions first before REQUIRE_APPROVAL'],
      lessonId: 'p7-multiagent-guardrails',
      phaseId: 'phase-7',
    },
    quiz: [
      {
        id: 'q7-mg-1',
        lessonId: 'p7-multiagent-guardrails',
        phaseId: 'phase-7',
        topic: 'Guardrails',
        type: 'mcq',
        question: 'What is the most reliable way to prevent an agent from deleting files outside a sandbox folder?',
        options: ['Ask politely in the system prompt', 'Validate resolved file paths in backend code before executing any file operation', 'Increase temperature', 'Add more agents'],
        correctIndex: 1,
        explanation: 'Deterministic code enforcement guarantees security even if the LLM is tricked by prompt injection.',
        wrongOptionExplanations: ['Prompts can be bypassed.', 'Correct.', 'Makes behavior less predictable.', 'Does not enforce file boundaries.'],
        difficulty: 2,
      },
      {
        id: 'q7-mg-2',
        lessonId: 'p7-multiagent-guardrails',
        phaseId: 'phase-7',
        topic: 'Compounding Errors',
        type: 'mcq',
        question: 'If an agent has 95% accuracy per step, what happens over a rigid 15-step chain with no checks?',
        options: ['Accuracy rises to 99%', 'Success drops to ~46% (0.95^15)', 'Cost drops to zero', 'Steps execute in parallel'],
        correctIndex: 1,
        explanation: 'Errors compound multiplicatively across sequential unverified steps.',
        wrongOptionExplanations: ['Cannot exceed single-step accuracy without verification.', 'Correct.', 'More steps cost more.', 'Sequential dependencies cannot parallelize.'],
        difficulty: 3,
      },
      {
        id: 'q7-mg-3',
        lessonId: 'p7-multiagent-guardrails',
        phaseId: 'phase-7',
        topic: 'Evaluation',
        type: 'true_false',
        question: 'True or False: Agent evaluation should measure tool-selection accuracy, latency, and cost—not only final answer phrasing.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Trajectory metrics catch wasteful loops and wrong tool arguments.',
        wrongOptionExplanations: ['Correct.', 'Trajectory evaluation is crucial for production agents.'],
        difficulty: 1,
      },
      {
        id: 'q7-mg-4',
        lessonId: 'p7-multiagent-guardrails',
        phaseId: 'phase-7',
        topic: 'Architecture',
        type: 'scenario',
        question: 'Your single agent handles 4 tools cleanly in 2 seconds. Should you split it into 5 communicating agents?',
        options: ['Yes, more agents is always better', 'No—keep the simpler single-agent design unless isolation or specialization measurably improves quality', 'Yes, to increase token spend', 'Only if using K-Means'],
        correctIndex: 1,
        explanation: 'Avoid unnecessary multi-agent overhead when a single well-designed loop performs better.',
        wrongOptionExplanations: ['Adds latency and failure modes.', 'Correct.', 'Higher cost is a downside.', 'Unrelated.'],
        difficulty: 2,
      },
      {
        id: 'q7-mg-5',
        lessonId: 'p7-multiagent-guardrails',
        phaseId: 'phase-7',
        topic: 'Human-in-the-Loop',
        type: 'mcq',
        question: 'Which agent action warrants a mandatory human confirmation step before execution?',
        options: ['Counting words in a note', 'Sending an external email or transferring money', 'Formatting a Python string', 'Reading a public doc'],
        correctIndex: 1,
        explanation: 'Irreversible external side effects require human-in-the-loop approval.',
        wrongOptionExplanations: ['Read-only local math.', 'Correct.', 'Harmless formatting.', 'Read-only operation.'],
        difficulty: 1,
      },
    ],
    projectApplication: 'Powers Tool-Using Agent sandboxing and Multi-Agent Orchestration.',
    youtubeResources: [
      ytSearch('yt-p7-mg', 'Building Effective AI Agents', 'Anthropic', 'Building effective AI agents workflows guardrails', 'Practical engineering lessons on workflows, orchestrators, and guardrails.', 'Intermediate', '25m', 'Orchestration & guardrails'),
    ],
    documentationResources: [
      docLink('doc-p7-mg', 'Building Effective Agents Engineering Guide', 'Anthropic', 'https://www.anthropic.com/engineering/building-effective-agents', 'documentation', 'Industry blueprint on workflows vs autonomous agents.'),
    ],
    relatedLessonIds: ['p7-agents-loop-tools', 'p8-git-linux-backend'],
    skillTags: ['agents', 'backend', 'deployment'],
  },
];
