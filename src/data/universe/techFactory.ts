import {
  FutureTechQuestion,
  TechImplementationStatus,
  TechKnowledgeLevel,
  TechMaturityLevel,
  UniverseCatalogEntry,
  UniverseCurriculumStage,
  UniverseDomainId,
  UniverseLabType,
  UniverseLearningModule,
  UniverseProjectItem,
  UniverseTechnology,
} from '../../types/academy';
import { UNIVERSE_DOMAIN_MAP, UNIVERSE_STAGES } from './domains';

export interface CuratedTechSeed {
  id: string;
  domainId: UniverseDomainId;
  subcategoryId: string;
  title: string;
  tagline: string;
  maturityLevel: TechMaturityLevel;
  implementationStatus: TechImplementationStatus;
  maturitySummary: string;
  lastVerified: string;
  sources: { title: string; publisher: string; publishedOrUpdated: string; url: string }[];
  simpleExplanation: string;
  technicalDefinition: string;
  historyAndEvolution: string;
  howItWorks: string;
  whyItMatters: string;
  architectureTitle: string;
  architectureCaption: string;
  architectureNodes: { id: string; label: string; role: string; layer: 'input' | 'core' | 'store' | 'output' }[];
  flowSteps: string[];
  importantComponents: { name: string; role: string; detail: string }[];
  toolsAndFrameworks: { name: string; role: string; licenseOrType: string; url: string }[];
  prerequisites: string[];
  relatedTechIds: string[];
  skillsGained: string[];
  applications: string[];
  industryAdoption: { sector: string; scenario: string; impact: string }[];
  advantages: string[];
  limitations: string[];
  officialDocs: { title: string; publisher: string; publishedOrUpdated: string; url: string; note: string }[];
  researchPapers: { title: string; authorsOrVenue: string; year: string; url: string; claimVsResultNote: string }[];
  youtubeResources: { title: string; channel: string; searchQuery: string; difficulty: TechKnowledgeLevel; note: string }[];
  freeResources: { title: string; source: string; type: string; url: string; note: string }[];
  careerOpportunities: { role: string; focus: string; demandNote: string }[];
  codeExample: { language: string; code: string; explanation: string };
  lab: {
    type: UniverseLabType;
    title: string;
    description: string;
    executionKind: 'real_execution' | 'mathematical_simulation' | 'live_ai';
    limitationNotice?: string;
    starterPrompt?: string;
  };
  projects: {
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Research' | 'Industry';
    title: string;
    objective: string;
    architecture: string;
    requiredTools: string[];
    implementationSteps: string[];
    codeSnippet: string;
  }[];
  assessment: FutureTechQuestion[];
}

export function buildCuratedUniverseTech(seed: CuratedTechSeed): UniverseTechnology {
  const stageLevels: TechKnowledgeLevel[] = [
    'Beginner',
    'Beginner',
    'Intermediate',
    'Intermediate',
    'Intermediate',
    'Advanced',
    'Advanced',
    'Expert',
    'Research',
  ];

  const stageDefs: {
    stage: UniverseCurriculumStage;
    title: string;
    summary: string;
    explanationMarkdown: string;
    keyConcepts: string[];
    codeExample?: { language: string; code: string; explanation: string };
    exercise: { prompt: string; hint: string; solution: string };
    flashcard: { front: string; back: string };
  }[] = [
    {
      stage: 'Introduction',
      title: `What is ${seed.title}?`,
      summary: seed.simpleExplanation,
      explanationMarkdown: `### Plain-English Overview\n${seed.simpleExplanation}\n\n### Why It Matters\n${seed.whyItMatters}`,
      keyConcepts: seed.skillsGained.slice(0, 3),
      exercise: {
        prompt: `Summarize in 2 sentences what problem ${seed.title} solves and who relies on it.`,
        hint: seed.whyItMatters,
        solution: seed.simpleExplanation,
      },
      flashcard: { front: `Core purpose of ${seed.title}`, back: seed.simpleExplanation },
    },
    {
      stage: 'Fundamentals',
      title: `Foundations & Prerequisites`,
      summary: `Historical evolution and essential prerequisites: ${seed.prerequisites.join(', ')}.`,
      explanationMarkdown: `### Historical Evolution\n${seed.historyAndEvolution}\n\n### Core Prerequisites\n${seed.prerequisites
        .map((p) => `- ${p}`)
        .join('\n')}`,
      keyConcepts: seed.prerequisites,
      exercise: {
        prompt: `Identify which prerequisite from [${seed.prerequisites.join(', ')}] underpins reliability in ${seed.title}.`,
        hint: seed.historyAndEvolution,
        solution: seed.prerequisites.join(' -> '),
      },
      flashcard: { front: `Prerequisites for ${seed.title}`, back: seed.prerequisites.join(', ') },
    },
    {
      stage: 'Core concepts',
      title: `Technical Definition & Mechanics`,
      summary: seed.technicalDefinition,
      explanationMarkdown: `### Formal Definition\n${seed.technicalDefinition}\n\n### Internal Mechanism\n${seed.howItWorks}`,
      keyConcepts: seed.importantComponents.map((c) => c.name),
      exercise: {
        prompt: `Describe step-by-step how ${seed.title} transforms inputs or constraints into verifiable system behavior.`,
        hint: seed.flowSteps[0] || seed.howItWorks,
        solution: seed.howItWorks,
      },
      flashcard: { front: `Technical definition of ${seed.title}`, back: seed.technicalDefinition },
    },
    {
      stage: 'Technical architecture',
      title: seed.architectureTitle,
      summary: seed.architectureCaption,
      explanationMarkdown: `### Architectural Layers\n${seed.architectureNodes
        .map((n) => `- **${n.label}** (${n.layer.toUpperCase()}): ${n.role}`)
        .join('\n')}\n\n### Execution Flow\n${seed.flowSteps.map((s) => `- ${s}`).join('\n')}`,
      keyConcepts: seed.architectureNodes.map((n) => `${n.label} [${n.layer}]`),
      exercise: {
        prompt: `Trace a single failure across ${seed.architectureTitle} and explain which component isolates or detects it.`,
        hint: seed.importantComponents[0]?.detail || seed.architectureCaption,
        solution: seed.flowSteps.join('\n'),
      },
      flashcard: {
        front: `Primary components of ${seed.title}`,
        back: seed.importantComponents.map((c) => `${c.name}: ${c.role}`).join(' · '),
      },
    },
    {
      stage: 'Practical implementation',
      title: `Reference Implementation & Tooling`,
      summary: `Hands-on engineering pattern using ${seed.toolsAndFrameworks.map((t) => t.name).slice(0, 3).join(', ')}.`,
      explanationMarkdown: `### Implementation Walkthrough\n${seed.codeExample.explanation}\n\n### Standard Ecosystem Tools\n${seed.toolsAndFrameworks
        .map((t) => `- **${t.name}** (${t.licenseOrType}): ${t.role}`)
        .join('\n')}`,
      keyConcepts: seed.toolsAndFrameworks.map((t) => t.name),
      codeExample: seed.codeExample,
      exercise: {
        prompt: `Modify the ${seed.title} reference code to emit structured telemetry or boundary checks for invalid input.`,
        hint: seed.codeExample.explanation,
        solution: seed.codeExample.code,
      },
      flashcard: {
        front: `Key frameworks for ${seed.title}`,
        back: seed.toolsAndFrameworks.map((t) => `${t.name} (${t.role})`).join(', '),
      },
    },
    {
      stage: 'Advanced concepts',
      title: `Scaling, Bottlenecks & Physics/Math Limits`,
      summary: `Engineering trade-offs between throughput, latency, cost, and safety.`,
      explanationMarkdown: `### Key Engineering Components\n${seed.importantComponents
        .map((c) => `- **${c.name}** — ${c.detail}`)
        .join('\n')}\n\n### Operational Limitations\n${seed.limitations.map((l) => `- ${l}`).join('\n')}`,
      keyConcepts: seed.limitations.slice(0, 3),
      exercise: {
        prompt: `Explain which constraint is hardest to relax when scaling ${seed.title} by 100x.`,
        hint: seed.limitations[0] || seed.howItWorks,
        solution: seed.limitations.join('; '),
      },
      flashcard: {
        front: `Primary limitation of ${seed.title}`,
        back: seed.limitations[0] || seed.maturitySummary,
      },
    },
    {
      stage: 'Real-world applications',
      title: `Production Adoption & Case Studies`,
      summary: `Where ${seed.title} creates measurable real-world impact.`,
      explanationMarkdown: `### Applications\n${seed.applications
        .map((a) => `- ${a}`)
        .join('\n')}\n\n### Industry Deployments\n${seed.industryAdoption
        .map((s) => `- **${s.sector}**: ${s.scenario} — *Impact:* ${s.impact}`)
        .join('\n')}`,
      keyConcepts: seed.industryAdoption.map((s) => `${s.sector}: ${s.impact}`),
      exercise: {
        prompt: `Pick one sector adopting ${seed.title} and define two verifiable SLA or physical KPIs.`,
        hint: seed.industryAdoption[0]?.impact || 'Specify quantitative accuracy, uptime, or cost bounds.',
        solution: seed.industryAdoption.map((s) => `${s.sector}: ${s.impact}`).join(' | '),
      },
      flashcard: {
        front: `Real-world sectors deploying ${seed.title}`,
        back: seed.industryAdoption.map((s) => s.sector).join(', '),
      },
    },
    {
      stage: 'Expert topics',
      title: `Architectural Decision Matrix & Trade-offs`,
      summary: `When to adopt ${seed.title} vs simpler proven alternatives.`,
      explanationMarkdown: `### Strengths\n${seed.advantages.map((a) => `- ${a}`).join('\n')}\n\n### Risks & Anti-Patterns\n${seed.limitations
        .map((l) => `- ${l}`)
        .join('\n')}`,
      keyConcepts: [...seed.advantages.slice(0, 2), ...seed.limitations.slice(0, 2)],
      exercise: {
        prompt: `Draft an Architecture Decision Record (ADR) arguing when NOT to deploy ${seed.title}.`,
        hint: seed.limitations.join('; '),
        solution: `Avoid when: ${seed.limitations.join('; ')}`,
      },
      flashcard: {
        front: `Core trade-off when adopting ${seed.title}`,
        back: `Gain: ${seed.advantages[0] || 'High capability'} vs Cost: ${seed.limitations[0] || 'Operational complexity'}`,
      },
    },
    {
      stage: 'Research directions',
      title: `Frontier Research & Claims vs Evidence`,
      summary: `Distinguishing peer-reviewed breakthroughs from open scientific bottlenecks.`,
      explanationMarkdown: `### Current Maturity (${seed.lastVerified})\n${seed.maturitySummary}\n\n### Tracked Literature\n${seed.researchPapers
        .map((p) => `- **${p.title}** (${p.authorsOrVenue}, ${p.year}) — ${p.claimVsResultNote}`)
        .join('\n')}`,
      keyConcepts: seed.researchPapers.map((p) => p.title),
      exercise: {
        prompt: `Read a primary paper note for ${seed.title} and separate an experimental lab claim from validated production conditions.`,
        hint: seed.researchPapers[0]?.claimVsResultNote || seed.maturitySummary,
        solution: seed.maturitySummary,
      },
      flashcard: {
        front: `Maturity & status of ${seed.title} (${seed.lastVerified})`,
        back: seed.maturitySummary,
      },
    },
  ];

  const learningStages: UniverseLearningModule[] = stageDefs.map((d, idx) => ({
    id: `${seed.id}-stage-${idx + 1}`,
    stage: UNIVERSE_STAGES[idx],
    level: stageLevels[idx],
    title: d.title,
    durationMinutes: idx < 3 ? 20 : idx < 6 ? 25 : 30,
    summary: d.summary,
    keyConcepts: d.keyConcepts,
    explanationMarkdown: d.explanationMarkdown,
    codeExample: d.codeExample,
    exercise: d.exercise,
    flashcard: d.flashcard,
  }));

  const projects: UniverseProjectItem[] = seed.projects.map((p, idx) => ({
    id: `${seed.id}-proj-${idx + 1}`,
    level: p.level,
    title: p.title,
    objective: p.objective,
    architecture: p.architecture,
    requirements: p.implementationSteps.slice(0, 3),
    requiredTools: p.requiredTools,
    implementationSteps: p.implementationSteps,
    codeSnippet: p.codeSnippet,
    codeExplanation: p.objective,
    testingGuide: `Verify core invariants, boundary cases, and reproducible metrics for ${p.title}.`,
    deploymentGuide: `Package dependencies reproducibly, document assumptions, and benchmark against baseline constraints.`,
    portfolioDocTemplate: `# ${p.title}\n\n## Objective\n${p.objective}\n\n## Architecture\n${p.architecture}\n\n## Verified Metrics & Limitations\n- Document measured throughput, error bounds, and reproducibility environment.`,
  }));

  return {
    id: seed.id,
    domainId: seed.domainId,
    subcategoryId: seed.subcategoryId,
    title: seed.title,
    tagline: seed.tagline,
    maturityLevel: seed.maturityLevel,
    implementationStatus: seed.implementationStatus,
    maturitySummary: seed.maturitySummary,
    lastVerified: seed.lastVerified,
    sources: seed.sources,
    simpleExplanation: seed.simpleExplanation,
    technicalDefinition: seed.technicalDefinition,
    historyAndEvolution: seed.historyAndEvolution,
    howItWorks: seed.howItWorks,
    whyItMatters: seed.whyItMatters,
    architectureDiagram: {
      title: seed.architectureTitle,
      caption: seed.architectureCaption,
      nodes: seed.architectureNodes,
      flowSteps: seed.flowSteps,
    },
    importantComponents: seed.importantComponents,
    toolsAndFrameworks: seed.toolsAndFrameworks,
    prerequisites: seed.prerequisites,
    relatedTechIds: seed.relatedTechIds,
    skillsGained: seed.skillsGained,
    applications: seed.applications,
    industryAdoption: seed.industryAdoption,
    advantages: seed.advantages,
    limitations: seed.limitations,
    officialDocs: seed.officialDocs,
    researchPapers: seed.researchPapers,
    youtubeResources: seed.youtubeResources,
    freeResources: seed.freeResources,
    careerOpportunities: seed.careerOpportunities,
    learningStages,
    lab: seed.lab,
    projects,
    assessment: seed.assessment,
    sourceOrigin: 'curated',
  };
}

export function buildSyntheticUniverseTech(entry: UniverseCatalogEntry): UniverseTechnology {
  const domain = UNIVERSE_DOMAIN_MAP[entry.domainId];
  const sub = domain?.subcategories.find((s) => s.id === entry.subcategoryId);

  const defaultLabByDomain: Record<UniverseDomainId, UniverseLabType> = {
    'cs-computing': 'sqlite_sql',
    'software-engineering': 'prompt_engineering',
    'artificial-intelligence': 'prompt_engineering',
    'data-engineering': 'sqlite_sql',
    'cloud-infrastructure': 'cloud_queue',
    cybersecurity: 'blockchain_merkle',
    'networking-connectivity': 'network_subnet',
    'robotics-automation': 'robotics_kinematics',
    'semiconductors-hardware': 'quantization',
    'quantum-technologies': 'quantum_circuit',
    'blockchain-decentralized': 'blockchain_merkle',
    'spatial-computing': 'vector_embeddings',
    'biotech-bioengineering': 'model_compare',
    'healthcare-technologies': 'multimodal_vlm',
    'space-technologies': 'robotics_kinematics',
    'energy-technologies': 'cloud_queue',
    'automotive-mobility': 'robotics_kinematics',
    'manufacturing-industrial': 'cloud_queue',
    'financial-technologies': 'blockchain_merkle',
    'agriculture-food': 'sqlite_sql',
    'climate-environmental': 'sqlite_sql',
    'human-computer-interaction': 'prompt_engineering',
    'scientific-research': 'quantum_circuit',
    'emerging-experimental': 'quantum_circuit',
  };

  const labType = defaultLabByDomain[entry.domainId] || 'prompt_engineering';
  const wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(entry.title.replace(/\s+/g, '_'))}`;
  const openAlexSearchUrl = `https://openalex.org/works?search=${encodeURIComponent(entry.title)}`;

  const seed: CuratedTechSeed = {
    id: entry.id,
    domainId: entry.domainId,
    subcategoryId: entry.subcategoryId,
    title: entry.title,
    tagline: entry.tagline,
    maturityLevel: entry.maturityLevel,
    implementationStatus: entry.implementationStatus,
    maturitySummary: `${entry.title} sits in the ${entry.maturityLevel.replace('_', ' ')} tier (${entry.implementationStatus.replace('_', ' ')}). Click "Deep-Enrich Live" on this page to hydrate verified Wikipedia & OpenAlex literature directly into a full custom module.`,
    lastVerified: '2026-04-01',
    sources: [
      { title: `${entry.title} Overview`, publisher: 'Wikipedia Encyclopedia', publishedOrUpdated: 'Reference', url: wikiUrl },
      { title: `${entry.title} Literature Index`, publisher: 'OpenAlex', publishedOrUpdated: 'Live Index', url: openAlexSearchUrl },
    ],
    simpleExplanation: `${entry.title} is an engineering technology inside ${domain?.title || entry.domainId} (${sub?.title || 'Core Track'}). ${entry.tagline}.`,
    technicalDefinition: `Formal discipline within ${sub?.title || domain?.title}: focuses on ${entry.skills.join(', ')}.`,
    historyAndEvolution: `Grew out of foundational ${entry.prerequisites.join(' and ') || domain?.subtitle} engineering to address reliability, scale, and capability limits.`,
    howItWorks: `Systems built with ${entry.title} combine domain-specific inputs, deterministic verification or physical models, structured storage/telemetry, and bounded control loops. Use "Deep-Enrich Live" above to pull fresh Wikipedia and OpenAlex references.`,
    whyItMatters: `Drives core capability across ${domain?.title}: ${entry.tagline}.`,
    architectureTitle: `${entry.title} Reference Architecture`,
    architectureCaption: `Conceptual pipeline mapping ${entry.title} components from signal acquisition to verified output.`,
    architectureNodes: [
      { id: 'in', label: 'Domain Input / Telemetry', role: 'Ingests structured signals, state, or specifications', layer: 'input' },
      { id: 'core', label: `${entry.title} Engine`, role: 'Executes core domain transformations and invariants', layer: 'core' },
      { id: 'store', label: 'State & Verification Store', role: 'Maintains parameters, schemas, and audit traces', layer: 'store' },
      { id: 'out', label: 'Actuation / Output Interface', role: 'Emits validated results, controls, or artifacts', layer: 'output' },
    ],
    flowSteps: [
      `1. Acquire domain inputs and validate against ${entry.prerequisites[0] || 'core constraints'}.`,
      `2. Process state inside the ${entry.title} core model or runtime.`,
      `3. Persist telemetry/checkpoints and enforce boundary tolerances.`,
      `4. Deliver verified outputs to downstream systems or operators.`,
    ],
    importantComponents: entry.skills.map((s) => ({
      name: s,
      role: 'Core Capability',
      detail: `Essential engineering skill required to design, verify, and operate ${entry.title}.`,
    })),
    toolsAndFrameworks: [
      { name: `${entry.title} Reference Standards`, role: 'Primary domain documentation & open tooling', licenseOrType: 'Open Reference', url: wikiUrl },
    ],
    prerequisites: entry.prerequisites,
    relatedTechIds: entry.relatedTechIds,
    skillsGained: entry.skills,
    applications: [
      `${domain?.title}: ${entry.tagline}`,
      `Cross-domain integration with ${entry.relatedTechIds.join(', ') || 'core computing'}`,
    ],
    industryAdoption: [
      {
        sector: domain?.title || 'Engineering',
        scenario: entry.tagline,
        impact: `Targeted maturity level: ${entry.maturityLevel.replace('_', ' ')}`,
      },
    ],
    advantages: [
      `Directly addresses key bottlenecks in ${sub?.title || domain?.title}`,
      `Builds transferable mastery in ${entry.skills.slice(0, 2).join(' and ')}`,
    ],
    limitations: [
      `Requires strong foundations in ${entry.prerequisites.join(', ') || 'domain fundamentals'}`,
      `Verify implementation readiness (${entry.implementationStatus.replace('_', ' ')}) before production commitments`,
    ],
    officialDocs: [
      { title: `${entry.title} — Reference Summary`, publisher: 'Wikipedia', publishedOrUpdated: 'Live', url: wikiUrl, note: 'Foundational encyclopedia overview' },
    ],
    researchPapers: [
      { title: `OpenAlex Works Search: ${entry.title}`, authorsOrVenue: 'OpenAlex Scholarly Graph', year: 'Live', url: openAlexSearchUrl, claimVsResultNote: 'Search peer-reviewed abstracts and citation counts directly.' },
    ],
    youtubeResources: [
      { title: `${entry.title} Engineering Lecture`, channel: 'University / Engineering Channels', searchQuery: `${entry.title} architecture tutorial engineering`, difficulty: 'Intermediate', note: 'Curated search query' },
    ],
    freeResources: [
      { title: `${entry.title} Technical Overview`, source: 'OpenAlex / Wikipedia', type: 'Reference', url: openAlexSearchUrl, note: 'Open scholarly metadata' },
    ],
    careerOpportunities: [
      { role: `${entry.title} Specialist`, focus: entry.tagline, demandNote: `Active career path in ${domain?.title}` },
    ],
    codeExample: {
      language: 'python',
      code: `# Conceptual invariant check for ${entry.title}\ndef verify_constraints(metrics: dict, limit: float) -> bool:\n    return all(isinstance(v, (int, float)) and v <= limit for v in metrics.values())\n\nprint(verify_constraints({"latency": 12.4, "error": 0.02}, 50.0))`,
      explanation: `Minimal invariant validation harness illustrating bounded verification for ${entry.title}.`,
    },
    lab: {
      type: labType,
      title: `${entry.title} Engineering Lab`,
      description: `Domain-matched interactive sandbox for testing core principles of ${entry.title}.`,
      executionKind: labType === 'prompt_engineering' || labType === 'model_compare' || labType === 'multimodal_vlm' ? 'live_ai' : 'mathematical_simulation',
      starterPrompt: `Explain the core engineering trade-offs, system architecture, and failure modes of ${entry.title} (${entry.tagline}).`,
    },
    projects: [
      {
        level: 'Beginner',
        title: `${entry.title} Prototype Harness`,
        objective: `Implement a minimal working prototype demonstrating ${entry.tagline}.`,
        architecture: `Input validator -> Core ${entry.title} module -> Telemetry reporter.`,
        requiredTools: entry.skills.slice(0, 3),
        implementationSteps: [
          `Review prerequisites: ${entry.prerequisites.join(', ') || 'foundations'}.`,
          `Implement the core ${entry.title} computation loop with explicit boundary assertions.`,
          `Benchmark accuracy/latency and document limitations.`,
        ],
        codeSnippet: `# Step 1: Initialize and test ${entry.title} parameters\nconfig = {"target": "${entry.id}", "strict": True}\nprint("Initialized:", config)`,
      },
      {
        level: 'Advanced',
        title: `${entry.title} Fault-Tolerant Benchmark Suite`,
        objective: `Stress-test ${entry.title} under realistic edge cases and measure failure bounds.`,
        architecture: `Synthetic load generator -> Isolated execution -> Automated invariant audit.`,
        requiredTools: entry.skills,
        implementationSteps: [
          `Define quantitative baseline vs target failure thresholds.`,
          `Simulate noisy, adversarial, or degraded operating conditions.`,
          `Publish reproducible architecture decision record.`,
        ],
        codeSnippet: `# Define regression metrics\nthresholds = {"max_error": 0.01, "p99_ms": 50}`,
      },
    ],
    assessment: [
      {
        id: `${entry.id}-q1`,
        question: `What is the primary domain focus of ${entry.title}?`,
        options: [
          entry.tagline,
          'Replacing all deterministic algorithms with random noise',
          'Removing input validation completely',
          'Disabling observability telemetry',
        ],
        correctIndex: 0,
        explanation: `${entry.title} focuses on: ${entry.tagline}.`,
        difficulty: 'Beginner',
      },
      {
        id: `${entry.id}-q2`,
        question: `Which maturity tier accurately classifies ${entry.title}?`,
        options: [
          entry.maturityLevel.replace('_', ' '),
          'Guaranteed risk-free magic technology',
          'Deprecated 1960s punch-card hardware only',
          'Untestable pure fiction',
        ],
        correctIndex: 0,
        explanation: `${entry.title} is classified as ${entry.maturityLevel.replace('_', ' ')} (${entry.implementationStatus.replace('_', ' ')}).`,
        difficulty: 'Intermediate',
      },
      {
        id: `${entry.id}-q3`,
        question: `Which prerequisite is critical before building systems with ${entry.title}?`,
        options: [
          entry.prerequisites[0] || 'Foundational engineering principles',
          'Ignoring physics and memory limits',
          'Hardcoding secrets in frontend source',
          'Skipping unit and integration verification',
        ],
        correctIndex: 0,
        explanation: `Mastering ${entry.prerequisites[0] || 'foundations'} ensures reliable design in ${entry.title}.`,
        difficulty: 'Beginner',
      },
    ],
  };

  return buildCuratedUniverseTech(seed);
}
