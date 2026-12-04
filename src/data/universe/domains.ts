import {
  TechImplementationStatus,
  TechMaturityLevel,
  UniverseCurriculumStage,
  UniverseDomain,
  UniverseDomainId,
} from '../../types/academy';

export interface MaturityMeta {
  id: TechMaturityLevel;
  label: string;
  shortLabel: string;
  ringIndex: number;
  toneClass: string;
  guidance: string;
}

export const MATURITY_LEVELS: MaturityMeta[] = [
  {
    id: 'established',
    label: 'Established',
    shortLabel: 'Established',
    ringIndex: 0,
    toneClass: 'text-emerald-300',
    guidance: 'Foundational standard with decades of industrial deployment and formal curricula.',
  },
  {
    id: 'production_ready',
    label: 'Production-ready',
    shortLabel: 'Production',
    ringIndex: 1,
    toneClass: 'text-teal-300',
    guidance: 'Proven tooling, reliable SLAs, and active enterprise production deployments.',
  },
  {
    id: 'growing_adoption',
    label: 'Growing adoption',
    shortLabel: 'Growing',
    ringIndex: 2,
    toneClass: 'text-sky-300',
    guidance: 'Rapidly maturing standards, frameworks, and architectures entering mainstream engineering.',
  },
  {
    id: 'emerging',
    label: 'Emerging',
    shortLabel: 'Emerging',
    ringIndex: 3,
    toneClass: 'text-amber-300',
    guidance: 'Early commercial products or ratified drafts; expect rapid spec evolution.',
  },
  {
    id: 'experimental',
    label: 'Experimental',
    shortLabel: 'Experimental',
    ringIndex: 4,
    toneClass: 'text-orange-300',
    guidance: 'Active engineering prototypes in specialized labs; validate trade-offs carefully.',
  },
  {
    id: 'research_stage',
    label: 'Research-stage',
    shortLabel: 'Research',
    ringIndex: 5,
    toneClass: 'text-violet-300',
    guidance: 'Academic and frontier R&D; study core papers and small-scale models before production bets.',
  },
];

export const MATURITY_META_MAP: Record<TechMaturityLevel, MaturityMeta> = Object.fromEntries(
  MATURITY_LEVELS.map((m) => [m.id, m])
) as Record<TechMaturityLevel, MaturityMeta>;

export const IMPLEMENTATION_STATUS_META: Record<
  TechImplementationStatus,
  { label: string; toneClass: string; note: string }
> = {
  working_product: {
    label: 'Working Product / Standard',
    toneClass: 'text-emerald-300',
    note: 'Available in real shipping products, compilers, clouds, or commercial hardware.',
  },
  research_prototype: {
    label: 'Research Prototype / Pilot',
    toneClass: 'text-amber-300',
    note: 'Demonstrated in reproducible benchmarks, open-source labs, or pilot hardware.',
  },
  theoretical_concept: {
    label: 'Theoretical / Frontier Concept',
    toneClass: 'text-violet-300',
    note: 'Active mathematical or physical formulation not yet proven at commercial scale.',
  },
};

export const UNIVERSE_STAGES: UniverseCurriculumStage[] = [
  'Introduction',
  'Fundamentals',
  'Core concepts',
  'Technical architecture',
  'Practical implementation',
  'Advanced concepts',
  'Real-world applications',
  'Expert topics',
  'Research directions',
];

export const UNIVERSE_DOMAINS: UniverseDomain[] = [
  {
    id: 'cs-computing',
    number: 1,
    title: 'Computer Science and Computing',
    subtitle: 'Algorithms, operating systems, compilers & distributed theory',
    description:
      'Mathematical and systems foundations of computation: asymptotic complexity, concurrency, virtual memory, programming language semantics, and fault-tolerant consensus.',
    subcategories: [
      { id: 'cs-algorithms', domainId: 'cs-computing', title: 'Algorithms & Data Structures', summary: 'Graph theory, dynamic programming, randomized & cache-oblivious structures.' },
      { id: 'cs-os', domainId: 'cs-computing', title: 'Operating Systems & Kernels', summary: 'Process scheduling, virtual memory, filesystems, and eBPF kernel hooks.' },
      { id: 'cs-compilers', domainId: 'cs-computing', title: 'Compilers & Language Runtimes', summary: 'SSA IR, LLVM optimization passes, JIT compilation, and WebAssembly.' },
      { id: 'cs-distributed', domainId: 'cs-computing', title: 'Distributed Systems Theory', summary: 'Raft/Paxos consensus, logical clocks, CRDTs, and CAP trade-offs.' },
      { id: 'cs-theory', domainId: 'cs-computing', title: 'Computability & Formal Verification', summary: 'Type theory, TLA+, SMT solvers, and formal correctness proofs.' },
    ],
  },
  {
    id: 'software-engineering',
    number: 2,
    title: 'Software Engineering',
    subtitle: 'System architecture, APIs, testing, DevOps & reliability engineering',
    description:
      'Disciplined engineering of maintainable software systems: clean domain boundaries, API contracts, CI/CD automation, observability, and high-availability patterns.',
    subcategories: [
      { id: 'se-architecture', domainId: 'software-engineering', title: 'System & Domain Architecture', summary: 'Modular monoliths, event-driven architecture, CQRS, and hexagonal design.' },
      { id: 'se-apis', domainId: 'software-engineering', title: 'APIs & RPC Protocols', summary: 'REST, GraphQL, gRPC, WebSockets, and schema evolution.' },
      { id: 'se-testing', domainId: 'software-engineering', title: 'Testing & Chaos Engineering', summary: 'Property-based testing, contract tests, fuzzing, and fault injection.' },
      { id: 'se-devops', domainId: 'software-engineering', title: 'CI/CD & Platform Tooling', summary: 'Build pipelines, artifact signing, canary rollouts, and feature flags.' },
      { id: 'se-web', domainId: 'software-engineering', title: 'Modern Frontend & Systems Apps', summary: 'Reactive rendering, local-first sync engines, and low-latency UI engines.' },
    ],
  },
  {
    id: 'artificial-intelligence',
    number: 3,
    title: 'Artificial Intelligence',
    subtitle: 'Foundation models, agentic loops, RAG, alignment & inference',
    description:
      'Statistical learning, deep neural architectures, large multimodal foundation models, retrieval-augmented synthesis, agent protocols, and inference optimization.',
    subcategories: [
      { id: 'ai-agents', domainId: 'artificial-intelligence', title: 'Agentic AI & Multi-Agent Loops', summary: 'ReAct loops, tool invocation, memory graphs, and agent orchestration.' },
      { id: 'ai-llms', domainId: 'artificial-intelligence', title: 'LLMs & Reasoning Architectures', summary: 'Transformers, Mixture-of-Experts, test-time compute, and alignment.' },
      { id: 'ai-rag', domainId: 'artificial-intelligence', title: 'RAG, GraphRAG & Vector Search', summary: 'Hybrid retrieval, reranking, HNSW indices, and community knowledge graphs.' },
      { id: 'ai-protocols', domainId: 'artificial-intelligence', title: 'MCP, A2A & Inference Systems', summary: 'Model Context Protocol, PagedAttention, FlashAttention, and edge quantization.' },
      { id: 'ai-safety', domainId: 'artificial-intelligence', title: 'AI Security, Evals & Post-Training', summary: 'DPO/GRPO, prompt-injection defense, mechanistic interpretability & world models.' },
    ],
  },
  {
    id: 'data-engineering',
    number: 4,
    title: 'Data Engineering and Data Science',
    subtitle: 'Lakehouses, streaming pipelines, OLAP & causal inference',
    description:
      'End-to-end data lifecycles: transactional SQL engines, Apache Iceberg lakehouses, Kafka stream processing, statistical experimentation, and feature stores.',
    subcategories: [
      { id: 'de-sql', domainId: 'data-engineering', title: 'Relational & Embedded SQL Engines', summary: 'B-trees, MVCC transactions, DuckDB/SQLite vectorized execution.' },
      { id: 'de-lakehouse', domainId: 'data-engineering', title: 'Data Lakehouses & Open Table Formats', summary: 'Apache Iceberg, Delta Lake, Parquet columnar compression & partitioning.' },
      { id: 'de-streaming', domainId: 'data-engineering', title: 'Real-Time Streaming & CDC', summary: 'Kafka, Apache Flink, Debezium CDC, and exactly-once semantics.' },
      { id: 'de-analytics', domainId: 'data-engineering', title: 'Causal Inference & Experimentation', summary: 'A/B testing rigor, Bayesian inference, uplift modeling, and telemetry.' },
    ],
  },
  {
    id: 'cloud-infrastructure',
    number: 5,
    title: 'Cloud Computing and Infrastructure',
    subtitle: 'Kubernetes, IaC, serverless microVMs & multi-region resilience',
    description:
      'Elastic compute and control planes: Linux namespaces, Kubernetes orchestration, Firecracker microVMs, Terraform IaC, and distributed observability.',
    subcategories: [
      { id: 'cloud-containers', domainId: 'cloud-infrastructure', title: 'Containers & Kubernetes', summary: 'cgroups, container runtimes, kube-scheduler, and service meshes.' },
      { id: 'cloud-serverless', domainId: 'cloud-infrastructure', title: 'MicroVMs & Serverless Edge', summary: 'Firecracker, WebAssembly Workers, cold-start elimination, and isolates.' },
      { id: 'cloud-iac', domainId: 'cloud-infrastructure', title: 'Infrastructure as Code & GitOps', summary: 'Terraform/OpenTofu state graphs, Pulumi, and ArgoCD reconciliation.' },
      { id: 'cloud-sre', domainId: 'cloud-infrastructure', title: 'SRE, Queuing & Observability', summary: 'OpenTelemetry traces, Little’s Law capacity modeling, SLO error budgets.' },
    ],
  },
  {
    id: 'cybersecurity',
    number: 6,
    title: 'Cybersecurity',
    subtitle: 'Zero-trust identity, cryptography, AppSec & post-quantum defense',
    description:
      'Protecting confidentiality, integrity, and availability across software supply chains, networks, hardware enclaves, and cryptographic protocols.',
    subcategories: [
      { id: 'sec-crypto', domainId: 'cybersecurity', title: 'Applied & Post-Quantum Cryptography', summary: 'TLS 1.3, AEAD, ML-KEM/ML-DSA lattice schemes, and hardware HSMs.' },
      { id: 'sec-zerotrust', domainId: 'cybersecurity', title: 'Zero-Trust & Identity Systems', summary: 'OIDC/OAuth2, WebAuthn/Passkeys, SPIFFE workload identity, and RBAC.' },
      { id: 'sec-appsec', domainId: 'cybersecurity', title: 'Vulnerability & Supply Chain Security', summary: 'Memory safety, SBOM/SLSA provenance, fuzzing, and runtime sandboxing.' },
      { id: 'sec-cloud', domainId: 'cybersecurity', title: 'Threat Detection & Confidential Compute', summary: 'SIEM correlation, TEE hardware enclaves (SEV-SNP/TDX), and red-teaming.' },
    ],
  },
  {
    id: 'networking-connectivity',
    number: 7,
    title: 'Networking and Connectivity',
    subtitle: 'TCP/QUIC, BGP routing, SDN, 5G/6G & satellite links',
    description:
      'Global packet transport from physical RF/fiber layers to BGP internet routing, QUIC/HTTP3 congestion control, programmable switches, and non-terrestrial networks.',
    subcategories: [
      { id: 'net-protocols', domainId: 'networking-connectivity', title: 'Core Internet Protocols & QUIC', summary: 'IPv6 CIDR, BGP anycast, DNSSEC, BBR congestion control, and HTTP/3.' },
      { id: 'net-sdn', domainId: 'networking-connectivity', title: 'SDN & Programmable Data Planes', summary: 'P4 switches, eBPF XDP packet filtering, RDMA/RoCEv2 AI fabrics.' },
      { id: 'net-wireless', domainId: 'networking-connectivity', title: '5G OpenRAN, Wi-Fi 7 & Mesh', summary: 'Massive MIMO, network slicing, LoRaWAN IoT, and UWB ranging.' },
      { id: 'net-optical', domainId: 'networking-connectivity', title: 'Optical & Satellite Connectivity', summary: 'Coherent DWDM fiber, optical laser inter-satellite links, and delay-tolerant routing.' },
    ],
  },
  {
    id: 'robotics-automation',
    number: 8,
    title: 'Robotics and Automation',
    subtitle: 'ROS 2, kinematics, SLAM, tactile manipulation & humanoids',
    description:
      'Embodied intelligent machines: forward/inverse kinematics, state estimation, visual-inertial SLAM, whole-body MPC control, and factory automation.',
    subcategories: [
      { id: 'rob-middleware', domainId: 'robotics-automation', title: 'ROS 2 & Real-Time Control', summary: 'DDS deterministic messaging, PID/LQR/MPC loops, and hardware abstraction.' },
      { id: 'rob-perception', domainId: 'robotics-automation', title: 'SLAM, LiDAR & Tactile Sensing', summary: 'Sensor fusion, factor graphs, 3D occupancy grids, and optical tactile skins.' },
      { id: 'rob-manipulation', domainId: 'robotics-automation', title: 'Dexterous Manipulation & VLA', summary: 'Grasp synthesis, imitation learning, sim-to-real transfer, and soft grippers.' },
      { id: 'rob-mobile', domainId: 'robotics-automation', title: 'Legged Locomotion & Cobots', summary: 'Reinforcement-learned bipedal gaits, warehouse AMRs, and compliant actuators.' },
    ],
  },
  {
    id: 'semiconductors-hardware',
    number: 9,
    title: 'Semiconductors and Hardware',
    subtitle: 'EUV lithography, RISC-V, chiplets, HBM & AI accelerators',
    description:
      'Silicon physics to system-on-chip design: FinFET/GAAFET transistors, RISC-V open ISA, UCIe chiplet packaging, HBM3E memory stacks, and tensor accelerators.',
    subcategories: [
      { id: 'semi-arch', domainId: 'semiconductors-hardware', title: 'CPU, GPU & RISC-V Architectures', summary: 'Out-of-order execution, vector extensions, SIMT warps, and systolic arrays.' },
      { id: 'semi-fab', domainId: 'semiconductors-hardware', title: 'EUV Lithography & GAAFET Nodes', summary: '3nm/2nm Gate-All-Around nanosheets, backside power delivery, and EDA.' },
      { id: 'semi-packaging', domainId: 'semiconductors-hardware', title: '2.5D/3D Chiplets & HBM Memory', summary: 'CoWoS interposers, UCIe interconnects, hybrid bonding, and HBM bandwidth.' },
      { id: 'semi-edge', domainId: 'semiconductors-hardware', title: 'FPGAs, NPUs & Silicon Photonics', summary: 'RTL synthesis, optical chip-to-chip I/O, and ultra-low-power microcontrollers.' },
    ],
  },
  {
    id: 'quantum-technologies',
    number: 10,
    title: 'Quantum Technologies',
    subtitle: 'Superconducting & trapped-ion qubits, QEC, QKD & sensing',
    description:
      'Harnessing superposition and entanglement for quantum algorithms, fault-tolerant surface codes, quantum key distribution, and atomic magnetometry.',
    subcategories: [
      { id: 'q-computing', domainId: 'quantum-technologies', title: 'Quantum Circuits & Hardware', summary: 'Transmon superconducting qubits, trapped ions, neutral atoms & gate fidelity.' },
      { id: 'q-qec', domainId: 'quantum-technologies', title: 'Quantum Error Correction', summary: 'Surface codes, LDPC quantum codes, magic state distillation, and logical qubits.' },
      { id: 'q-comms', domainId: 'quantum-technologies', title: 'Quantum Cryptography & Networks', summary: 'BB84/E91 Quantum Key Distribution and entanglement-swapping repeaters.' },
      { id: 'q-sensing', domainId: 'quantum-technologies', title: 'Quantum Sensing & Metrology', summary: 'NV-diamond magnetometers, optical atomic clocks, and quantum gravimetry.' },
    ],
  },
  {
    id: 'blockchain-decentralized',
    number: 11,
    title: 'Blockchain and Decentralized Systems',
    subtitle: 'Zero-knowledge proofs, L2 rollups, consensus & verifiable compute',
    description:
      'Cryptographic state machines: Merkle/Verkle authenticated storage, Proof-of-Stake BFT finality, zk-SNARK/zk-STARK succinct proofs, and decentralized identity.',
    subcategories: [
      { id: 'bc-zkp', domainId: 'blockchain-decentralized', title: 'Zero-Knowledge Proofs & zkVMs', summary: 'SNARKs, STARKs, arithmetic circuits, and verifiable off-chain execution.' },
      { id: 'bc-consensus', domainId: 'blockchain-decentralized', title: 'BFT Consensus & Rollups', summary: 'Optimistic/ZK rollups, data availability sampling, and state channels.' },
      { id: 'bc-smart', domainId: 'blockchain-decentralized', title: 'Smart Contracts & Formal Security', summary: 'EVM/Move/Solana execution safety, reentrancy invariants, and static analyzers.' },
      { id: 'bc-identity', domainId: 'blockchain-decentralized', title: 'Verifiable Credentials & IPFS', summary: 'W3C DIDs, content-addressed Merkle DAGs, and cryptographic attestation.' },
    ],
  },
  {
    id: 'spatial-computing',
    number: 12,
    title: 'AR, VR, MR and Spatial Computing',
    subtitle: 'Passthrough optics, SLAM tracking, OpenXR & Gaussian splatting',
    description:
      'Blending digital geometry seamlessly with physical space using pancake/waveguide optics, 6DoF inside-out tracking, eye-gaze rendering, and 3D reconstruction.',
    subcategories: [
      { id: 'xr-optics', domainId: 'spatial-computing', title: 'MicroOLED & Waveguide Displays', summary: 'Pancake lenses, diffractive waveguides, vergence-accommodation cues.' },
      { id: 'xr-tracking', domainId: 'spatial-computing', title: '6DoF Spatial Mapping & Hand Tracking', summary: 'Foveated rendering, optical hand pose, and low-latency reprojection.' },
      { id: 'xr-rendering', domainId: 'spatial-computing', title: '3D Gaussian Splatting & OpenXR', summary: 'Real-time radiance fields, PBR spatial shaders, and cross-device OpenXR.' },
      { id: 'xr-haptics', domainId: 'spatial-computing', title: 'Spatial Audio & Haptic Feedback', summary: 'HRTF binaural rendering, ultrasonic haptics, and force-feedback exoskeletons.' },
    ],
  },
  {
    id: 'biotech-bioengineering',
    number: 13,
    title: 'Biotechnology and Bioengineering',
    subtitle: 'CRISPR gene editing, protein design, synthetic biology & mRNA',
    description:
      'Programming biological systems: Cas9/prime base editing, de novo protein structure prediction, lipid nanoparticle delivery, and microfluidic biomanufacturing.',
    subcategories: [
      { id: 'bio-crispr', domainId: 'biotech-bioengineering', title: 'CRISPR, Base & Prime Editing', summary: 'Guide-RNA targeting, Cas effectors, epigenetic modulation, and off-target assays.' },
      { id: 'bio-protein', domainId: 'biotech-bioengineering', title: 'Computational Protein Design', summary: 'Diffusion fold generation, molecular dynamics, and enzyme engineering.' },
      { id: 'bio-synbio', domainId: 'biotech-bioengineering', title: 'Synthetic Biology & Bioreactors', summary: 'Genetic logic circuits, cell-free synthesis, and precision fermentation.' },
      { id: 'bio-genomics', domainId: 'biotech-bioengineering', title: 'Long-Read Sequencing & Spatial Omics', summary: 'Nanopore real-time basecalling and single-cell spatial transcriptomics.' },
    ],
  },
  {
    id: 'healthcare-technologies',
    number: 14,
    title: 'Healthcare Technologies',
    subtitle: 'Medical imaging AI, surgical robotics, wearables & digital therapeutics',
    description:
      'Clinical engineering transforming diagnosis and care: MRI/CT reconstruction, minimally invasive surgical teleoperation, continuous biosensors, and FHIR interoperability.',
    subcategories: [
      { id: 'hc-imaging', domainId: 'healthcare-technologies', title: 'Diagnostic Imaging & Pathology', summary: 'DICOM triage pipelines, whole-slide digital pathology, and MRI acceleration.' },
      { id: 'hc-surgery', domainId: 'healthcare-technologies', title: 'Surgical Robotics & Navigation', summary: 'Endoscopic kinematics, optical tissue tracking, and stereotactic guidance.' },
      { id: 'hc-wearables', domainId: 'healthcare-technologies', title: 'Continuous Biosensors & MedTech', summary: 'ECG/PPG signal processing, interstitial CGM sensing, and remote telemetry.' },
      { id: 'hc-interop', domainId: 'healthcare-technologies', title: 'Clinical Informatics & FHIR', summary: 'HL7 FHIR data exchange, privacy-preserving federated clinical trials.' },
    ],
  },
  {
    id: 'space-technologies',
    number: 15,
    title: 'Space Technologies',
    subtitle: 'Reusable rockets, ion propulsion, Earth observation & orbital robotics',
    description:
      'Access and operations beyond Earth: methalox staged-combustion engines, propulsive landing guidance, SAR Earth observation, and in-orbit servicing.',
    subcategories: [
      { id: 'space-launch', domainId: 'space-technologies', title: 'Reusable Launch & Propulsive Landing', summary: 'TVCs, full-flow staged combustion, convex guidance, and heat shields.' },
      { id: 'space-sat', domainId: 'space-technologies', title: 'Earth Observation & SAR Constellations', summary: 'Synthetic Aperture Radar, multispectral imaging, and edge orbital compute.' },
      { id: 'space-propulsion', domainId: 'space-technologies', title: 'Electric & Nuclear Space Propulsion', summary: 'Hall-effect thrusters, xenon/krypton ionization, and deep-space trajectories.' },
      { id: 'space-habitats', domainId: 'space-technologies', title: 'ECLSS Life Support & ISRU', summary: 'Closed-loop oxygen/water recovery and lunar regolith resource extraction.' },
    ],
  },
  {
    id: 'energy-technologies',
    number: 16,
    title: 'Energy Technologies',
    subtitle: 'Solid-state batteries, smart grids, perovskites & fusion energy',
    description:
      'Generation, storage, and balancing of clean dense power: lithium/sodium/solid-state electrochemistry, grid inverters, geothermal, fission SMRs, and tokamak fusion.',
    subcategories: [
      { id: 'en-storage', domainId: 'energy-technologies', title: 'Next-Gen Batteries & Grid Storage', summary: 'Solid-state electrolytes, silicon anodes, LFP/sodium-ion, and thermal BMS.' },
      { id: 'en-grid', domainId: 'energy-technologies', title: 'Smart Grids & Power Electronics', summary: 'Grid-forming SiC/GaN inverters, HVDC transmission, and VPP dispatch.' },
      { id: 'en-renewables', domainId: 'energy-technologies', title: 'Tandem Solar, Wind & Geothermal', summary: 'Perovskite-silicon tandem cells, enhanced geothermal, and offshore turbines.' },
      { id: 'en-nuclear', domainId: 'energy-technologies', title: 'Advanced Fission & Fusion Systems', summary: 'HTS tokamak magnets, plasma feedback control, and small modular reactors.' },
    ],
  },
  {
    id: 'automotive-mobility',
    number: 17,
    title: 'Automotive and Mobility',
    subtitle: 'EV powertrains, autonomous driving stacks, ADAS & V2X',
    description:
      'Modern connected and autonomous vehicles: 800V SiC traction inverters, bird’s-eye-view perception, trajectory planners, OTA zonal E/E architectures, and eVTOLs.',
    subcategories: [
      { id: 'auto-adas', domainId: 'automotive-mobility', title: 'Autonomous Driving & ADAS Stacks', summary: 'BEV sensor fusion, occupancy networks, trajectory planning, and ISO 26262.' },
      { id: 'auto-ev', domainId: 'automotive-mobility', title: '800V EV Powertrains & Thermal Systems', summary: 'SiC inverters, permanent-magnet/reluctance motors, and heat-pump loops.' },
      { id: 'auto-sdv', domainId: 'automotive-mobility', title: 'Software-Defined Vehicles & V2X', summary: 'Zonal Ethernet gateways, AUTOSAR/QNX, and cellular V2X safety messaging.' },
      { id: 'auto-transit', domainId: 'automotive-mobility', title: 'Electric Aviation & Rail Automation', summary: 'Distributed electric propulsion, battery energy-density budgets, and CBTC.' },
    ],
  },
  {
    id: 'manufacturing-industrial',
    number: 18,
    title: 'Manufacturing and Industrial Technologies',
    subtitle: 'Digital twins, additive manufacturing, PLC/SCADA & predictive ops',
    description:
      'Precision physical production: physics-synced factory digital twins, metal laser powder-bed fusion, CNC toolpaths, OPC-UA industrial networks, and defect vision.',
    subcategories: [
      { id: 'mfg-twins', domainId: 'manufacturing-industrial', title: 'Industrial Digital Twins & Simulation', summary: 'USD/FMI co-simulation, real-time telemetry replay, and bottleneck optimization.' },
      { id: 'mfg-additive', domainId: 'manufacturing-industrial', title: 'Metal & Polymer Additive Manufacturing', summary: 'DMLS laser sintering, topology optimization, and inline melt-pool monitoring.' },
      { id: 'mfg-ot', domainId: 'manufacturing-industrial', title: 'PLC/SCADA & Industrial IIoT', summary: 'OPC-UA, MQTT Sparkplug, deterministic EtherCAT, and predictive vibration analytics.' },
      { id: 'mfg-qc', domainId: 'manufacturing-industrial', title: 'Automated Optical & X-Ray Inspection', summary: 'High-speed line-scan cameras, anomaly detection, and closed-loop tolerances.' },
    ],
  },
  {
    id: 'financial-technologies',
    number: 19,
    title: 'Financial Technologies',
    subtitle: 'Real-time payment rails, double-entry ledgers, fraud ML & RegTech',
    description:
      'High-integrity financial infrastructure: idempotent double-entry ledgers, ISO 20022 instant clearing, real-time graph fraud scoring, and risk modeling.',
    subcategories: [
      { id: 'fin-payments', domainId: 'financial-technologies', title: 'Instant Payment Rails & Ledgers', summary: 'Immutable double-entry accounting, ISO 20022 messaging, and idempotency keys.' },
      { id: 'fin-risk', domainId: 'financial-technologies', title: 'Real-Time Fraud & Risk Scoring', summary: 'Sub-50ms feature stores, graph anomaly networks, and explainable underwriting.' },
      { id: 'fin-markets', domainId: 'financial-technologies', title: 'Order Matching & Settlement Engines', summary: 'Low-jitter L2 order books, FIX protocol, and atomic clearing systems.' },
      { id: 'fin-compliance', domainId: 'financial-technologies', title: 'RegTech, AML & Privacy Analytics', summary: 'Automated sanctions screening, federated AML pattern detection, and audit trails.' },
    ],
  },
  {
    id: 'agriculture-food',
    number: 20,
    title: 'Agriculture and Food Technologies',
    subtitle: 'Precision agriculture, vertical hydroponics, autonomous tractors & drones',
    description:
      'Sustainable food production engineering: RTK-guided field robotics, variable-rate hyperspectral spraying, controlled-environment vertical farming, and cold-chain telemetry.',
    subcategories: [
      { id: 'ag-precision', domainId: 'agriculture-food', title: 'Precision Agronomy & Hyperspectral Drones', summary: 'NDVI/NDRE vegetation indices, variable-rate fertilizer maps, and soil probes.' },
      { id: 'ag-cea', domainId: 'agriculture-food', title: 'Controlled-Environment & Hydroponics', summary: 'Closed-loop EC/pH dosing, PAR spectrum LEDs, and HVAC transpiration control.' },
      { id: 'ag-robotics', domainId: 'agriculture-food', title: 'Autonomous Harvesting & Weeding', summary: 'Laser/mechanical precision weeding, RTK-GPS path following, and fruit picking.' },
      { id: 'ag-food', domainId: 'agriculture-food', title: 'Bioprocessed Proteins & Cold Chain', summary: 'Precision fermentation bioreactors and IoT spoilage prediction.' },
    ],
  },
  {
    id: 'climate-environmental',
    number: 21,
    title: 'Environmental and Climate Technologies',
    subtitle: 'Direct air capture, atmospheric modeling, water desalination & circularity',
    description:
      'Technologies mitigating and adapting to planetary climate shifts: chemical CO2 sorbents, neural weather forecasting, membrane desalination, and wildfire sensing.',
    subcategories: [
      { id: 'env-carbon', domainId: 'climate-environmental', title: 'Direct Air Capture & Mineralization', summary: 'Solid amine/liquid solvent capture, basalt mineralization, and MRV accounting.' },
      { id: 'env-modeling', domainId: 'climate-environmental', title: 'Earth System & Weather Modeling', summary: 'Physics-informed neural weather models, flood twins, and methane plume tracking.' },
      { id: 'env-water', domainId: 'climate-environmental', title: 'Water Desalination & Reuse Tech', summary: 'Reverse osmosis energy recovery, electrochemical brine mining, and leak acoustics.' },
      { id: 'env-circular', domainId: 'climate-environmental', title: 'Materials Recycling & Grid Decarbonization', summary: 'Hydrometallurgical battery recovery and optical automated sorting.' },
    ],
  },
  {
    id: 'human-computer-interaction',
    number: 22,
    title: 'Human-Computer Interaction',
    subtitle: 'Multimodal UX, accessibility engineering, voice interfaces & BCIs',
    description:
      'Designing natural, inclusive, and high-bandwidth interfaces between humans and machines: Fitts’s Law ergonomics, screen-reader semantics, gaze UI, and neural interfaces.',
    subcategories: [
      { id: 'hci-ux', domainId: 'human-computer-interaction', title: 'Cognitive Ergonomics & Adaptive UI', summary: 'Command palettes, direct manipulation, low-latency canvas interaction.' },
      { id: 'hci-a11y', domainId: 'human-computer-interaction', title: 'Assistive & Accessibility Tech', summary: 'ARIA semantics, screen-reader automation, live captioning, and switch control.' },
      { id: 'hci-voice', domainId: 'human-computer-interaction', title: 'Conversational & Gaze Interfaces', summary: 'Duplex turn-taking audio UX, eye-tracking dwell selection, and gesture grammar.' },
      { id: 'hci-bci', domainId: 'human-computer-interaction', title: 'Brain-Computer Interfaces (BCI)', summary: 'Non-invasive EEG motor imagery, intracortical Utah/flexible thread arrays.' },
    ],
  },
  {
    id: 'scientific-research',
    number: 23,
    title: 'Scientific Research Technologies',
    subtitle: 'High-performance computing, CFD/FEM, cryo-EM & self-driving labs',
    description:
      'Instrumentation and compute accelerating fundamental science: exascale MPI/GPU solvers, computational fluid dynamics, cryo-EM tomography, and robotic chemistry.',
    subcategories: [
      { id: 'sci-hpc', domainId: 'scientific-research', title: 'HPC, CFD & Finite Element Solvers', summary: 'MPI domain decomposition, Navier-Stokes meshes, and adjoint optimization.' },
      { id: 'sci-labs', domainId: 'scientific-research', title: 'Autonomous Self-Driving Labs', summary: 'Bayesian experimental design, liquid-handling robotics, and XRD characterization.' },
      { id: 'sci-imaging', domainId: 'scientific-research', title: 'Cryo-EM, Synchrotrons & Telescopes', summary: 'Electron tomography, adaptive optics, and petabyte radio interferometry.' },
      { id: 'sci-materials', domainId: 'scientific-research', title: 'Computational Materials & DFT', summary: 'Density Functional Theory, GNN interatomic potentials, and crystal screening.' },
    ],
  },
  {
    id: 'emerging-experimental',
    number: 24,
    title: 'Emerging and Experimental Technologies',
    subtitle: 'Neuromorphic chips, DNA storage, photonic compute & programmable matter',
    description:
      'Speculative and early-stage breakthroughs reshaping computing and engineering horizons over the next 5–20 years—explicitly labeled by physical readiness.',
    subcategories: [
      { id: 'em-neuromorphic', domainId: 'emerging-experimental', title: 'Neuromorphic & Event-Based Compute', summary: 'Spiking neural hardware (Loihi/TrueNorth), memristor crossbars, event cameras.' },
      { id: 'em-dna', domainId: 'emerging-experimental', title: 'DNA & Molecular Data Storage', summary: 'Base-pair fountain coding, oligo synthesis density, and enzymatic readback.' },
      { id: 'em-photonic', domainId: 'emerging-experimental', title: 'Optical & Analog Matrix Compute', summary: 'Mach-Zehnder interferometers for O(1) optical matrix multiplication.' },
      { id: 'em-meta', domainId: 'emerging-experimental', title: 'Metamaterials & Biocomputing', summary: 'Programmable acoustic/EM metamaterials and organoid compute experiments.' },
    ],
  },
];

export const UNIVERSE_DOMAIN_MAP: Record<UniverseDomainId, UniverseDomain> = Object.fromEntries(
  UNIVERSE_DOMAINS.map((d) => [d.id, d])
) as Record<UniverseDomainId, UniverseDomain>;
