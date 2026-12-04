import { FutureTechCategory, RadarClassification } from '../types/academy';

export const FUTURE_TECH_CATEGORIES: FutureTechCategory[] = [
  {
    id: 'agentic-ai',
    number: 1,
    title: 'Agentic AI and Autonomous Systems',
    subtitle: 'Goal-driven planning, tool execution loops & multi-agent coordination',
    description:
      'Systems that iteratively observe state, reason over tools, recover from execution errors, and coordinate specialized sub-agents under strict safety budgets.',
  },
  {
    id: 'llm-engineering',
    number: 2,
    title: 'LLM Engineering and Advanced Models',
    subtitle: 'Test-time reasoning compute & sparse Mixture-of-Experts scaling',
    description:
      'Architectural and inference-time techniques that unlock deeper reasoning accuracy and multi-trillion parameter efficiency without linear compute blowups.',
  },
  {
    id: 'rag-vector-db',
    number: 3,
    title: 'RAG, GraphRAG and Vector Databases',
    subtitle: 'Hybrid lexical-dense retrieval, reranking & knowledge-graph memory',
    description:
      'Production retrieval engines combining BM25, HNSW embeddings, cross-encoder rerankers, and hierarchical community graphs for grounded synthesis.',
  },
  {
    id: 'multimodal-ai',
    number: 4,
    title: 'Multimodal AI',
    subtitle: 'Unified vision-language encoders & low-latency native audio streams',
    description:
      'Models trained natively across text, images, documents, video frames, and real-time duplex speech for richer perception and interaction.',
  },
  {
    id: 'mcp-a2a-protocols',
    number: 5,
    title: 'MCP, A2A and Agent Protocols',
    subtitle: 'Standardized context servers & cross-vendor agent interoperability',
    description:
      'Open wire protocols replacing brittle bespoke tool wrappers with discoverable JSON-RPC contracts, permissions, and Agent Cards.',
  },
  {
    id: 'slm-edge-ai',
    number: 6,
    title: 'Small Language Models and Edge AI',
    subtitle: '4-bit weight quantization & WebGPU/on-device private execution',
    description:
      'Compressing capable 1B–9B language models onto laptops, browsers, and mobile NPUs with zero cloud latency or external data egress.',
  },
  {
    id: 'ai-infra-inference',
    number: 7,
    title: 'AI Infrastructure and Inference Engineering',
    subtitle: 'PagedAttention, FlashAttention & speculative token decoding',
    description:
      'GPU memory-hierarchy engineering, continuous batching, and kernel fusion enabling high-throughput, low-latency LLM serving at scale.',
  },
  {
    id: 'llmops-observability',
    number: 8,
    title: 'LLMOps, MLOps and AI Observability',
    subtitle: 'Automated eval pipelines, OpenTelemetry traces & semantic caching',
    description:
      'Disciplined engineering practices for measuring regression quality, latency, token spend, and agent trace spans in production.',
  },
  {
    id: 'cv-physical-ai',
    number: 9,
    title: 'Computer Vision and Physical AI',
    subtitle: 'Promptable video segmentation & Vision-Language-Action robotics',
    description:
      'Spatial foundation models and embodied policies connecting semantic visual understanding to continuous physical manipulation.',
  },
  {
    id: 'ai-security-governance',
    number: 10,
    title: 'AI Security and Governance',
    subtitle: 'Prompt-injection defense, red-teaming & C2PA content provenance',
    description:
      'Defensive architectures, OWASP LLM threat mitigations, automated adversarial probes, and cryptographic provenance verification.',
  },
  {
    id: 'finetuning-synthetic-data',
    number: 11,
    title: 'Fine-Tuning and Synthetic Data',
    subtitle: 'DPO/GRPO alignment & verified synthetic data distillation',
    description:
      'Post-training algorithms and programmatic verification pipelines that shape model reasoning and distill frontier teachers into compact students.',
  },
  {
    id: 'emerging-research',
    number: 12,
    title: 'Emerging Research and Experimental Technologies',
    subtitle: 'State Space Models (Mamba), JEPA world models & mechanistic interp',
    description:
      'Frontier research directions tackling quadratic attention costs, abstract physical prediction, and reverse-engineering neural circuits.',
  },
];

export interface RadarClassificationMeta {
  id: RadarClassification;
  label: string;
  shortLabel: string;
  ringIndex: number;
  description: string;
  guidance: string;
}

export const RADAR_CLASSIFICATIONS: RadarClassificationMeta[] = [
  {
    id: 'available_practical',
    label: 'Available and practical',
    shortLabel: 'Practical Now',
    ringIndex: 0,
    description:
      'Battle-tested technologies with stable open-source ecosystems, clear ROI, and standard production playbooks.',
    guidance: 'Adopt directly in production systems and core engineering portfolios.',
  },
  {
    id: 'growing_adoption',
    label: 'Growing adoption',
    shortLabel: 'Growing Adoption',
    ringIndex: 1,
    description:
      'Rapidly maturing frameworks, protocols, and training techniques actively deploying across modern AI teams.',
    guidance: 'Prioritize learning and piloting in real engineering projects this year.',
  },
  {
    id: 'emerging',
    label: 'Emerging',
    shortLabel: 'Emerging',
    ringIndex: 2,
    description:
      'Early specifications and fast-moving architectures showing strong promise in focused domains or early specs.',
    guidance: 'Build focused prototypes and track spec changes before full standardization.',
  },
  {
    id: 'experimental_research',
    label: 'Experimental research',
    shortLabel: 'Experimental',
    ringIndex: 3,
    description:
      'Active academic and frontier lab research where architectures, safety, or benchmarks are still evolving.',
    guidance: 'Study foundational papers and small-scale experiments; avoid premature production bets.',
  },
];
