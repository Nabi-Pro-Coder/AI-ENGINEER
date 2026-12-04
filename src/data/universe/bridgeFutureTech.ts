import { FUTURE_TECHNOLOGIES } from '../futureTechnologies';
import {
  FutureTechCategoryId,
  FutureTechnology,
  RadarClassification,
  TechImplementationStatus,
  TechMaturityLevel,
  UniverseCurriculumStage,
  UniverseDomainId,
  UniverseLearningModule,
  UniverseTechnology,
} from '../../types/academy';
import { UNIVERSE_STAGES } from './domains';

const CATEGORY_TO_UNIVERSE: Record<
  FutureTechCategoryId,
  { domainId: UniverseDomainId; subcategoryId: string }
> = {
  'agentic-ai': { domainId: 'artificial-intelligence', subcategoryId: 'ai-agents' },
  'llm-engineering': { domainId: 'artificial-intelligence', subcategoryId: 'ai-llms' },
  'rag-vector-db': { domainId: 'artificial-intelligence', subcategoryId: 'ai-rag' },
  'multimodal-ai': { domainId: 'artificial-intelligence', subcategoryId: 'ai-llms' },
  'mcp-a2a-protocols': { domainId: 'artificial-intelligence', subcategoryId: 'ai-protocols' },
  'slm-edge-ai': { domainId: 'artificial-intelligence', subcategoryId: 'ai-protocols' },
  'ai-infra-inference': { domainId: 'artificial-intelligence', subcategoryId: 'ai-protocols' },
  'llmops-observability': { domainId: 'artificial-intelligence', subcategoryId: 'ai-safety' },
  'cv-physical-ai': { domainId: 'robotics-automation', subcategoryId: 'rob-manipulation' },
  'ai-security-governance': { domainId: 'artificial-intelligence', subcategoryId: 'ai-safety' },
  'finetuning-synthetic-data': { domainId: 'artificial-intelligence', subcategoryId: 'ai-safety' },
  'emerging-research': { domainId: 'artificial-intelligence', subcategoryId: 'ai-safety' },
};

function mapMaturity(r: RadarClassification): {
  maturityLevel: TechMaturityLevel;
  implementationStatus: TechImplementationStatus;
} {
  switch (r) {
    case 'available_practical':
      return { maturityLevel: 'production_ready', implementationStatus: 'working_product' };
    case 'growing_adoption':
      return { maturityLevel: 'growing_adoption', implementationStatus: 'working_product' };
    case 'emerging':
      return { maturityLevel: 'emerging', implementationStatus: 'working_product' };
    case 'experimental_research':
      return { maturityLevel: 'experimental', implementationStatus: 'research_prototype' };
  }
}

export function bridgeFutureTechToUniverse(ft: FutureTechnology): UniverseTechnology {
  const mappedDomain =
    ft.id === 'sam2-open-vocab-vision'
      ? { domainId: 'artificial-intelligence' as UniverseDomainId, subcategoryId: 'ai-llms' }
      : CATEGORY_TO_UNIVERSE[ft.categoryId];

  const { maturityLevel, implementationStatus } = mapMaturity(ft.radarClassification);

  // Build full 9-stage curriculum incorporating all 3 existing curated lessons (preserving exact lesson IDs!)
  const l0 = ft.lessons[0];
  const l1 = ft.lessons[1];
  const l2 = ft.lessons[2];
  const code0 = ft.codeExamples[0];
  const code1 = ft.codeExamples[1];

  const stageSpecs: {
    stage: UniverseCurriculumStage;
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Research';
    id: string;
    title: string;
    summary: string;
    explanation: string;
    keyConcepts: string[];
    codeExample?: { language: string; code: string; explanation: string };
    exercise: { prompt: string; hint: string; solution: string };
    flashcard: { front: string; back: string };
  }[] = [
    {
      stage: 'Introduction',
      level: 'Beginner',
      id: `${ft.id}-stage-1-intro`,
      title: `Introduction to ${ft.title}`,
      summary: ft.whatItIs,
      explanation: `### What It Is\n${ft.whatItIs}\n\n### Why It Matters Today\n${ft.whyItMatters}`,
      keyConcepts: ft.terminology.slice(0, 2).map((t) => `${t.term}: ${t.definition}`),
      exercise: {
        prompt: `Explain in 2–3 sentences what engineering bottleneck ${ft.title} eliminates compared to prior approaches.`,
        hint: ft.whyItMatters,
        solution: ft.whatItIs,
      },
      flashcard: {
        front: `What core problem does ${ft.title} solve?`,
        back: ft.whyItMatters,
      },
    },
    {
      stage: 'Fundamentals',
      level: 'Beginner',
      id: l0 ? l0.id : `${ft.id}-stage-2-fundamentals`,
      title: l0 ? l0.title : `Fundamentals & Prerequisites of ${ft.title}`,
      summary: l0 ? l0.summary : `Prerequisites: ${ft.prerequisites.join(', ')}`,
      explanation: l0
        ? l0.explanationMarkdown
        : `Required prerequisites before building with ${ft.title}: ${ft.prerequisites.join(', ')}.`,
      keyConcepts: l0 ? l0.keyConcepts : ft.prerequisites,
      exercise: l0
        ? l0.practicalExercise
        : {
            prompt: `List the prerequisite mental models required before implementing ${ft.title}.`,
            hint: ft.prerequisites.join(', '),
            solution: `Prerequisites: ${ft.prerequisites.join('; ')}.`,
          },
      flashcard: {
        front: ft.terminology[0]?.term || `Key prerequisite for ${ft.title}`,
        back: ft.terminology[0]?.definition || ft.prerequisites.join(', '),
      },
    },
    {
      stage: 'Core concepts',
      level: 'Intermediate',
      id: `${ft.id}-stage-3-core`,
      title: `Core Mechanics & Vocabulary`,
      summary: ft.howItWorks,
      explanation: `### How It Works\n${ft.howItWorks}\n\n### Essential Terminology\n${ft.terminology
        .map((t) => `- **${t.term}**: ${t.definition}`)
        .join('\n')}`,
      keyConcepts: ft.terminology.map((t) => t.term),
      exercise: {
        prompt: `Trace how data flows through ${ft.title} from input signal to output action.`,
        hint: ft.architectureDiagram.flowSteps[0] || ft.howItWorks,
        solution: ft.architectureDiagram.flowSteps.join('\n'),
      },
      flashcard: {
        front: `How does ${ft.title} operate internally?`,
        back: ft.howItWorks,
      },
    },
    {
      stage: 'Technical architecture',
      level: 'Intermediate',
      id: l1 ? l1.id : `${ft.id}-stage-4-arch`,
      title: l1 ? l1.title : `Architecture of ${ft.title}`,
      summary: ft.architectureDiagram.caption,
      explanation: `${l1 ? `${l1.explanationMarkdown}\n\n` : ''}### System Pipeline (${
        ft.architectureDiagram.title
      })\n${ft.architectureDiagram.flowSteps.map((s) => `- ${s}`).join('\n')}`,
      keyConcepts: ft.architectureDiagram.nodes.map((n) => `${n.label} (${n.role})`),
      exercise: l1
        ? l1.practicalExercise
        : {
            prompt: `Identify each architectural node in ${ft.architectureDiagram.title} and state what failure occurs if it breaks.`,
            hint: ft.architectureDiagram.caption,
            solution: ft.architectureDiagram.nodes.map((n) => `${n.label}: ${n.role}`).join('; '),
          },
      flashcard: {
        front: `What are the core architectural layers in ${ft.title}?`,
        back: ft.architectureDiagram.nodes.map((n) => `${n.label} [${n.layer}]`).join(' -> '),
      },
    },
    {
      stage: 'Practical implementation',
      level: 'Intermediate',
      id: `${ft.id}-stage-5-impl`,
      title: `Hands-On Code & Tooling`,
      summary: code0 ? code0.title : `Production implementation patterns with ${ft.recommendedTools.map((t) => t.name).join(', ')}`,
      explanation: code0
        ? `### ${code0.title}\n${code0.explanation}\n\n**Recommended Tools:** ${ft.recommendedTools
            .map((t) => `${t.name} (${t.role})`)
            .join(', ')}`
        : ft.howItWorks,
      keyConcepts: ft.recommendedTools.map((t) => `${t.name}: ${t.role}`),
      codeExample: code0
        ? { language: code0.language, code: code0.code, explanation: code0.explanation }
        : undefined,
      exercise: {
        prompt: `Adapt the ${code0?.title || ft.title} pattern to handle validation errors and logging cleanly.`,
        hint: code0?.explanation || 'Add input validation and structured logging.',
        solution: code0?.code || ft.howItWorks,
      },
      flashcard: {
        front: `Which tools are most widely used to implement ${ft.title}?`,
        back: ft.recommendedTools.map((t) => `${t.name} (${t.licenseOrType})`).join(', '),
      },
    },
    {
      stage: 'Advanced concepts',
      level: 'Advanced',
      id: l2 ? l2.id : `${ft.id}-stage-6-advanced`,
      title: l2 ? l2.title : `Advanced Trade-offs & Optimization`,
      summary: l2 ? l2.summary : `Scaling, latency, and correctness boundaries of ${ft.title}.`,
      explanation: `${l2 ? `${l2.explanationMarkdown}\n\n` : ''}${
        code1 ? `### Advanced Implementation: ${code1.title}\n${code1.explanation}` : ''
      }`,
      keyConcepts: l2 ? l2.keyConcepts : ft.limitations,
      codeExample: code1
        ? { language: code1.language, code: code1.code, explanation: code1.explanation }
        : undefined,
      exercise: l2
        ? l2.practicalExercise
        : {
            prompt: `Analyze the key bottleneck or failure mode when scaling ${ft.title} 10x.`,
            hint: ft.limitations[0] || ft.howItWorks,
            solution: ft.limitations.join(' '),
          },
      flashcard: {
        front: `What is the main operational limitation of ${ft.title}?`,
        back: ft.limitations.slice(0, 2).join(' | '),
      },
    },
    {
      stage: 'Real-world applications',
      level: 'Advanced',
      id: `${ft.id}-stage-7-apps`,
      title: `Industry Adoption & Use Cases`,
      summary: `How production teams deploy ${ft.title} across sectors.`,
      explanation: `### Real-World Applications\n${ft.realWorldApplications
        .map((a) => `- ${a}`)
        .join('\n')}\n\n### Verified Industry Scenarios\n${ft.industryUseCases
        .map((u) => `- **${u.industry}**: ${u.scenario} (*Impact:* ${u.impact})`)
        .join('\n')}`,
      keyConcepts: ft.industryUseCases.map((u) => `${u.industry}: ${u.impact}`),
      exercise: {
        prompt: `Choose one industry scenario and define 2 quantitative metrics to verify production ROI.`,
        hint: ft.industryUseCases[0]?.impact || 'Measure latency, accuracy, and unit cost.',
        solution: ft.industryUseCases.map((u) => `${u.industry}: ${u.impact}`).join('; '),
      },
      flashcard: {
        front: `Name two production sectors adopting ${ft.title}.`,
        back: ft.industryUseCases.map((u) => `${u.industry} (${u.scenario})`).join(' · '),
      },
    },
    {
      stage: 'Expert topics',
      level: 'Expert',
      id: `${ft.id}-stage-8-expert`,
      title: `Advantages, Limitations & Decision Matrix`,
      summary: `Staff-level architectural trade-offs and security boundaries.`,
      explanation: `### Advantages\n${ft.advantages.map((a) => `- ${a}`).join('\n')}\n\n### Limitations & Pitfalls\n${ft.limitations
        .map((l) => `- ${l}`)
        .join('\n')}`,
      keyConcepts: [...ft.advantages.slice(0, 2), ...ft.limitations.slice(0, 2)],
      exercise: {
        prompt: `Write a brief ADR (Architecture Decision Record) explaining when NOT to adopt ${ft.title}.`,
        hint: ft.limitations.join('; '),
        solution: `Avoid when: ${ft.limitations.join('; ')}`,
      },
      flashcard: {
        front: `When should an architect avoid using ${ft.title}?`,
        back: ft.limitations.join('; '),
      },
    },
    {
      stage: 'Research directions',
      level: 'Research',
      id: `${ft.id}-stage-9-research`,
      title: `Open Research Problems & Evolution`,
      summary: `Active scientific questions and emerging specifications for ${ft.title}.`,
      explanation: `### Maturity Horizon\n${ft.maturitySummary}\n\n### Authoritative Sources Tracked\n${ft.radarSources
        .map((s) => `- **${s.title}** (${s.publisher}, ${s.publishedOrUpdated})`)
        .join('\n')}`,
      keyConcepts: ft.skillsGained,
      exercise: {
        prompt: `Propose a reproducible benchmark experiment comparing ${ft.title} against a baseline system.`,
        hint: 'Define fixed dataset, latency budget, cost metric, and failure cases.',
        solution: `Benchmark setup: fix workload & eval suite, measure quality vs p95 latency vs dollar cost, report failure modes honestly.`,
      },
      flashcard: {
        front: `What is the current maturity status of ${ft.title} (as of ${ft.lastReviewed})?`,
        back: ft.maturitySummary,
      },
    },
  ];

  const learningStages: UniverseLearningModule[] = stageSpecs.map((sp, i) => ({
    id: sp.id,
    stage: UNIVERSE_STAGES[i],
    level: sp.level,
    title: sp.title,
    durationMinutes: i < 3 ? 18 : i < 6 ? 25 : 30,
    summary: sp.summary,
    keyConcepts: sp.keyConcepts,
    explanationMarkdown: sp.explanation,
    codeExample: sp.codeExample,
    exercise: sp.exercise,
    flashcard: sp.flashcard,
  }));

  return {
    id: ft.id,
    domainId: mappedDomain.domainId,
    subcategoryId: mappedDomain.subcategoryId,
    title: ft.title,
    tagline: ft.tagline,
    maturityLevel,
    implementationStatus,
    maturitySummary: ft.maturitySummary,
    lastVerified: ft.lastReviewed,
    sources: ft.radarSources,
    simpleExplanation: ft.whatItIs,
    technicalDefinition: ft.howItWorks,
    historyAndEvolution: `Evolved from foundational deep learning and systems research into ${ft.title}. Current assessment (${ft.lastReviewed}): ${ft.maturitySummary}`,
    howItWorks: ft.howItWorks,
    whyItMatters: ft.whyItMatters,
    architectureDiagram: ft.architectureDiagram,
    importantComponents: ft.architectureDiagram.nodes.map((n) => ({
      name: n.label,
      role: n.layer.toUpperCase(),
      detail: n.role,
    })),
    toolsAndFrameworks: ft.recommendedTools,
    prerequisites: ft.prerequisites,
    relatedTechIds: [],
    skillsGained: ft.skillsGained,
    applications: ft.realWorldApplications,
    industryAdoption: ft.industryUseCases.map((u) => ({
      sector: u.industry,
      scenario: u.scenario,
      impact: u.impact,
    })),
    advantages: ft.advantages,
    limitations: ft.limitations,
    officialDocs: ft.officialDocs,
    researchPapers: ft.radarSources.map((src) => ({
      title: src.title,
      authorsOrVenue: src.publisher,
      year: src.publishedOrUpdated,
      url: src.url,
      claimVsResultNote: 'Primary documentation/paper reference; review reproducible ablations before production rollout.',
    })),
    youtubeResources: ft.youtubeResources,
    freeResources: ft.freeResources,
    careerOpportunities: [
      {
        role: 'AI Systems Engineer',
        focus: `Designing & operating production architectures utilizing ${ft.title}`,
        demandNote: ft.learningPriority === 'Essential' || ft.learningPriority === 'High'
          ? 'High demand across AI-native startups and enterprise platform teams'
          : 'Specialized R&D and frontier engineering demand',
      },
      {
        role: 'Applied ML / Research Engineer',
        focus: `Benchmarking, evaluating, and optimizing ${ft.skillsGained.slice(0, 2).join(' & ')}`,
        demandNote: 'Valued for measurable quality, cost, and safety improvements',
      },
    ],
    learningStages,
    lab: {
      type: ft.playground.type,
      title: ft.playground.title,
      description: ft.playground.description,
      executionKind:
        ft.playground.type === 'mcp_server' ||
        ft.playground.type === 'rag_retrieval' ||
        ft.playground.type === 'vector_embeddings' ||
        ft.playground.type === 'quantization'
          ? 'real_execution'
          : 'live_ai',
      limitationNotice: ft.playground.limitationNotice,
      starterPrompt: ft.playground.starterPrompt,
    },
    projects: ft.projectPaths.map((p) => ({
      id: p.id,
      level: p.level,
      title: p.title,
      objective: p.objective,
      architecture: p.architecture,
      requirements: p.implementationSteps.slice(0, 3),
      requiredTools: p.requiredTools,
      implementationSteps: p.implementationSteps,
      codeSnippet: p.codeSnippet,
      codeExplanation: p.codeExplanation,
      testingGuide: p.testingGuide,
      deploymentGuide: p.deploymentGuide,
      portfolioDocTemplate: p.portfolioDocTemplate,
    })),
    assessment: ft.assessment,
    sourceOrigin: 'curated',
  };
}

export const BRIDGED_FUTURE_TECHS: UniverseTechnology[] = FUTURE_TECHNOLOGIES.map(
  bridgeFutureTechToUniverse
);
