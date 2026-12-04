import {
  TechImplementationStatus,
  TechKnowledgeLevel,
  TechMaturityLevel,
  UniverseCatalogEntry,
  UniverseDomainId,
  UniverseTechnology,
} from '../../types/academy';
import { BRIDGED_FUTURE_TECHS } from './bridgeFutureTech';
import { CURATED_TECHS_PART1 } from './curatedTechsPart1';
import { CURATED_TECHS_PART2 } from './curatedTechsPart2';
import { buildSyntheticUniverseTech } from './techFactory';

export const ALL_CURATED_UNIVERSE_TECHS: UniverseTechnology[] = [
  ...CURATED_TECHS_PART1,
  ...CURATED_TECHS_PART2,
  ...BRIDGED_FUTURE_TECHS,
];

export const CURATED_UNIVERSE_TECH_MAP: Record<string, UniverseTechnology> = Object.fromEntries(
  ALL_CURATED_UNIVERSE_TECHS.map((t) => [t.id, t])
);

const CURATED_CATALOG_ENTRIES: UniverseCatalogEntry[] = ALL_CURATED_UNIVERSE_TECHS.map((t) => ({
  id: t.id,
  title: t.title,
  domainId: t.domainId,
  subcategoryId: t.subcategoryId,
  tagline: t.tagline,
  maturityLevel: t.maturityLevel,
  implementationStatus: t.implementationStatus,
  highestLevel: 'Research',
  skills: t.skillsGained,
  prerequisites: t.prerequisites,
  relatedTechIds: t.relatedTechIds,
  hasCuratedDetail: true,
}));

type RawCatalogTuple = [
  id: string,
  title: string,
  domainId: UniverseDomainId,
  subcategoryId: string,
  tagline: string,
  maturityLevel: TechMaturityLevel,
  implementationStatus: TechImplementationStatus,
  highestLevel: TechKnowledgeLevel,
  skills: string[],
  prerequisites: string[],
  relatedTechIds: string[]
];

const EXTRA_RAW: RawCatalogTuple[] = [
  // 1. Computer Science and Computing
  ['linux-kernel-cgroups', 'Linux Kernel Namespaces & cgroups v2', 'cs-computing', 'cs-os', 'Process isolation primitives powering containers & microVMs', 'established', 'working_product', 'Expert', ['OS Scheduling', 'Memory Control'], ['C & POSIX Systems'], ['kubernetes-microvms']],
  ['llvm-wasm-compilers', 'LLVM SSA IR & WebAssembly Runtimes', 'cs-computing', 'cs-compilers', 'Portable sandboxed compilation targets from edge workers to browsers', 'production_ready', 'working_product', 'Expert', ['SSA Optimization', 'WASM Sandboxing'], ['Assembly Basics'], ['rust-memory-safety']],
  ['tla-plus-verification', 'TLA+ & Z3 Formal Verification', 'cs-computing', 'cs-theory', 'Mathematically proving distributed concurrency & protocol invariants', 'established', 'working_product', 'Research', ['Temporal Logic', 'State Exploration'], ['Discrete Math'], ['raft-distributed-consensus']],
  ['crdt-local-first', 'CRDTs & Conflict-Free Local-First Sync', 'cs-computing', 'cs-distributed', 'Strong eventual consistency enabling offline collaborative apps', 'growing_adoption', 'working_product', 'Advanced', ['Lattice Merges', 'Vector Clocks'], ['Data Structures'], ['local-first-sync']],
  ['cache-oblivious-algos', 'B+Trees, LSM-Trees & Cache-Oblivious Algos', 'cs-computing', 'cs-algorithms', 'Storage-engine index structures optimizing disk IOPS & CPU caches', 'established', 'working_product', 'Advanced', ['Write Amplification', 'Compaction'], ['Big-O & Memory Hierarchy'], ['apache-iceberg-sql']],

  // 2. Software Engineering
  ['event-driven-cqrs', 'Event-Driven CQRS & Outbox Pattern', 'software-engineering', 'se-architecture', 'Decoupling transactional writes from asynchronous read projections', 'established', 'working_product', 'Advanced', ['Transactional Outbox', 'Idempotent Consumers'], ['SQL Transactions'], ['hexagonal-grpc-systems', 'kafka-flink-streaming']],
  ['graphql-federation', 'GraphQL Subgraphs & Typed APIs', 'software-engineering', 'se-apis', 'Declarative schema composition across distributed domain services', 'production_ready', 'working_product', 'Intermediate', ['Schema Federation', 'N+1 DataLoader'], ['HTTP & JSON'], ['hexagonal-grpc-systems']],
  ['chaos-fuzz-testing', 'Property-Based Testing & Continuous Fuzzing', 'software-engineering', 'se-testing', 'Discovering silent corner-case bugs via randomized invariant shrinking', 'production_ready', 'working_product', 'Advanced', ['Coverage-Guided Fuzzing', 'Invariants'], ['Unit Testing'], ['rust-memory-safety']],
  ['otel-observability', 'OpenTelemetry Traces, Metrics & SLOs', 'software-engineering', 'se-devops', 'Vendor-neutral distributed context propagation & error-budget alerting', 'production_ready', 'working_product', 'Intermediate', ['W3C TraceContext', 'SLO Burn Rates'], ['HTTP Middleware'], ['llmops-langfuse-evals']],
  ['local-first-sync', 'Local-First Reactive Sync Engines', 'software-engineering', 'se-web', 'Instant 0ms UI updates backed by IndexedDB/SQLite replication', 'growing_adoption', 'working_product', 'Advanced', ['Optimistic UI', 'Rebase Conflict Rules'], ['React & IndexedDB'], ['crdt-local-first']],

  // 3. Artificial Intelligence (extending 24 curated AI modules)
  ['moe-sparse-transformers', 'Mixture-of-Experts (MoE) Sparse Routing', 'artificial-intelligence', 'ai-llms', 'Scaling model parameter capacity cleanly without linear FLOP explosion', 'production_ready', 'working_product', 'Research', ['Top-K Router Balancing', 'All-to-All Comm'], ['Transformers & Attention'], ['deepseek-r1-grpo']],
  ['mechanistic-interp-sae', 'Sparse Autoencoders & Mechanistic Interpretability', 'artificial-intelligence', 'ai-safety', 'Decomposing polysemantic LLM activations into human-auditable concepts', 'research_stage', 'research_prototype', 'Research', ['Dictionary Learning', 'Feature Steering'], ['Linear Algebra & PyTorch'], ['world-models-inference-compute']],

  // 4. Data Engineering & Data Science
  ['duckdb-embedded-olap', 'DuckDB Vectorized Embedded OLAP', 'data-engineering', 'de-sql', 'Zero-server columnar analytics querying Parquet & Arrow in-process', 'production_ready', 'working_product', 'Advanced', ['SIMD Vector Execution', 'Zero-Copy Arrow'], ['Relational SQL'], ['apache-iceberg-sql']],
  ['kafka-flink-streaming', 'Apache Kafka & Stateful Flink Streaming', 'data-engineering', 'de-streaming', 'Low-latency watermarked event windows & CDC pipelines', 'established', 'working_product', 'Expert', ['Watermarks', 'RocksDB Checkpoints'], ['Distributed Queues'], ['event-driven-cqrs']],
  ['causal-inference-uplift', 'Causal Inference, Do-Calculus & Cuped A/B Tests', 'data-engineering', 'de-analytics', 'Isolating true treatment effects from observational confounding bias', 'established', 'working_product', 'Research', ['DAG Confounders', 'Variance Reduction'], ['Probability & Regression'], ['apache-iceberg-sql']],
  ['feast-feature-stores', 'Real-Time ML Feature Stores', 'data-engineering', 'de-streaming', 'Guaranteeing online/offline feature parity avoiding training-serving skew', 'production_ready', 'working_product', 'Advanced', ['Point-in-Time Joins', 'Online Redis Sync'], ['SQL & Python'], ['llmops-langfuse-evals']],

  // 5. Cloud Computing & Infrastructure
  ['terraform-gitops', 'OpenTofu / Terraform & ArgoCD GitOps', 'cloud-infrastructure', 'cloud-iac', 'Reproducible immutable infrastructure state graphs & drift remediation', 'established', 'working_product', 'Intermediate', ['DAG State Plans', 'GitOps Drift Sync'], ['Linux & Cloud IAM'], ['kubernetes-microvms']],
  ['cloudflare-edge-isolates', 'V8 Isolates & Serverless Edge Compute', 'cloud-infrastructure', 'cloud-serverless', 'Sub-millisecond multi-tenant JavaScript/Wasm sandboxes at PoPs', 'production_ready', 'working_product', 'Advanced', ['Zero Cold-Start Isolates', 'KV Edge Consistency'], ['HTTP & DNS'], ['llvm-wasm-compilers']],
  ['cilium-service-mesh', 'Sidecarless eBPF Service Mesh', 'cloud-infrastructure', 'cloud-containers', 'Zero-trust mTLS & L7 routing directly inside Linux socket hooks', 'growing_adoption', 'working_product', 'Expert', ['mTLS Identity', 'Socket-Level LB'], ['Kubernetes & eBPF'], ['ebpf-quic-networking']],

  // 6. Cybersecurity
  ['webauthn-spiffe-zerotrust', 'WebAuthn Passkeys & SPIFFE Workload Identity', 'cybersecurity', 'sec-zerotrust', 'Phishing-resistant hardware crypto auth replacing shared static secrets', 'production_ready', 'working_product', 'Advanced', ['FIDO2 Attestation', 'Short-Lived SVIDs'], ['OAuth2 / PKI'], ['post-quantum-cryptography']],
  ['slsa-sbom-supplychain', 'SLSA Provenance & Signed SBOM Supply Chains', 'cybersecurity', 'sec-appsec', 'Verifiable build attestations blocking dependency & CI poisoning attacks', 'growing_adoption', 'working_product', 'Advanced', ['Sigstore Cosign', 'Hermetic Builds'], ['CI/CD Pipelines'], ['rust-memory-safety']],
  ['confidential-compute-tee', 'Hardware TEEs (AMD SEV-SNP & Intel TDX)', 'cybersecurity', 'sec-cloud', 'Encrypting active VM RAM against malicious cloud hosts & co-tenants', 'growing_adoption', 'working_product', 'Research', ['Remote Attestation', 'Encrypted Memory Pages'], ['Virtualization & PKI'], ['kubernetes-microvms']],
  ['rust-memory-safety', 'Memory-Safe Systems & Rust Ownership', 'cybersecurity', 'sec-appsec', 'Eliminating use-after-free & buffer overflow CVEs at compile time', 'production_ready', 'working_product', 'Expert', ['Borrow Checker', 'Zero-Cost Abstractions'], ['C Pointers & Stack/Heap'], ['llvm-wasm-compilers']],

  // 7. Networking & Connectivity
  ['bgp-anycast-dnssec', 'BGP Anycast Routing & RPKI Route Security', 'networking-connectivity', 'net-protocols', 'Global autonomous-system internet routing & hijack validation', 'established', 'working_product', 'Expert', ['AS Path Selection', 'ROA Cryptographic Validation'], ['CIDR & IP'], ['ebpf-quic-networking']],
  ['rdma-rocev2-fabrics', 'RDMA / RoCEv2 & Ultra Ethernet AI Fabrics', 'networking-connectivity', 'net-sdn', 'Bypassing OS kernels for microsecond multi-GPU gradient AllReduce', 'production_ready', 'working_product', 'Expert', ['Zero-Copy NIC Verbs', 'PFC / ECN Congestion'], ['Ethernet & NCCL'], ['vllm-paged-attention']],
  ['openran-wifi7-wireless', '5G OpenRAN, Network Slicing & Wi-Fi 7 MLO', 'networking-connectivity', 'net-wireless', 'Disaggregated virtualized RAN & multi-link deterministic wireless channels', 'growing_adoption', 'working_product', 'Advanced', ['OFDMA', 'Multi-Link Operation'], ['RF Modulation Basics'], ['optical-isl-satlinks']],
  ['optical-isl-satlinks', 'Coherent DWDM Fiber & Laser Inter-Satellite Links', 'networking-connectivity', 'net-optical', 'Terabit coherent optical modulation across oceans & orbital laser meshes', 'production_ready', 'working_product', 'Expert', ['QAM Coherent Light', 'Pointing Acquisition Tracking'], ['Optics & Link Budgets'], ['reusable-launch-propulsion']],

  // 8. Robotics and Automation
  ['lidar-slam-av', 'Visual-Inertial & LiDAR Factor-Graph SLAM', 'robotics-automation', 'rob-perception', 'Real-time 6DoF localization & 3D occupancy mapping in GPS-denied worlds', 'established', 'working_product', 'Expert', ['IMU Preintegration', 'Loop Closure Graphs'], ['Kalman Filters & SE(3)'], ['ros2-kinematics-control']],
  ['sim2real-legged-rl', 'Sim-to-Real Legged Locomotion RL', 'robotics-automation', 'rob-mobile', 'Domain-randomized GPU physics policies driving quadrupedal & bipedal robots', 'growing_adoption', 'working_product', 'Research', ['Domain Randomization', 'PPO Proprioception'], ['Isaac/MuJoCo & RL'], ['vla-physical-ai']],
  ['optical-tactile-skin', 'Visuotactile Skins & Slip-Preventing Grippers', 'robotics-automation', 'rob-manipulation', 'High-resolution silicone elastomer deformation sensing for fragile objects', 'emerging', 'research_prototype', 'Research', ['Force-Torque Shear', 'Delicate Grasp Control'], ['Computer Vision & Control'], ['ros2-kinematics-control']],

  // 9. Semiconductors and Hardware
  ['euv-gaafet-nodes', 'High-NA EUV Lithography & GAAFET Nanosheets', 'semiconductors-hardware', 'semi-fab', 'Sub-2nm 13.5nm plasma lithography & all-around gate electrostatic channels', 'production_ready', 'working_product', 'Research', ['Backside Power BSPDN', 'Stochastic Defect Budgets'], ['Solid-State Physics'], ['riscv-chiplet-accelerators']],
  ['silicon-photonics-io', 'Co-Packaged Silicon Photonics Interconnects', 'semiconductors-hardware', 'semi-edge', 'Replacing copper chip-to-rack links with micrometer laser waveguides', 'emerging', 'working_product', 'Research', ['MRR Modulators', 'Thermal Tuning'], ['Optics & SerDes'], ['riscv-chiplet-accelerators']],
  ['fpga-hls-rtl', 'FPGA Hardware Acceleration & High-Level Synthesis', 'semiconductors-hardware', 'semi-edge', 'Deterministic nanosecond custom datapaths for HFT, radar & telecom DSP', 'established', 'working_product', 'Expert', ['LUT/BRAM Pipelining', 'Clock Domain Crossing'], ['Verilog/Digital Logic'], ['riscv-chiplet-accelerators']],

  // 10. Quantum Technologies
  ['trapped-ion-neutral-atoms', 'Trapped-Ion & Rydberg Neutral-Atom Qubits', 'quantum-technologies', 'q-computing', 'All-to-all reconfigurable optical tweezer qubit arrays with high coherence', 'experimental', 'research_prototype', 'Research', ['Optical Tweezers', 'Laser Shuttle Gates'], ['Quantum Mechanics Basics'], ['quantum-surface-code']],
  ['qkd-quantum-networks', 'BB84 Quantum Key Distribution & Entanglement Repeaters', 'quantum-technologies', 'q-comms', 'Information-theoretic photon polarization key distribution over fiber', 'emerging', 'working_product', 'Research', ['No-Cloning Eavesdrop Detection', 'Decoy States'], ['Optics & Crypto'], ['post-quantum-cryptography']],
  ['nv-diamond-quantum-sensing', 'NV-Diamond Magnetometers & Optical Atomic Clocks', 'quantum-technologies', 'q-sensing', 'GPS-denied quantum inertial navigation & nanoscale NMR imaging', 'emerging', 'research_prototype', 'Research', ['Spin Readout ODMR', 'Femtosecond Combs'], ['Atomic Spin Physics'], ['quantum-surface-code']],

  // 11. Blockchain and Decentralized Systems
  ['bft-rollups-das', 'Data Availability Sampling & Modular Rollups', 'blockchain-decentralized', 'bc-consensus', 'Scaling decentralized settlement throughput via 2D Reed-Solomon erasure coding', 'growing_adoption', 'working_product', 'Expert', ['KZG/Erasure Sampling', 'Fraud vs Validity Proofs'], ['Distributed Consensus'], ['zk-snarks-zkvms']],
  ['move-formal-smart-contracts', 'Resource-Safe Smart Contracts & Static Audits', 'blockchain-decentralized', 'bc-smart', 'Linear asset ownership semantics eliminating reentrancy vulnerabilities', 'production_ready', 'working_product', 'Advanced', ['Linear Types', 'Invariant Fuzzing'], ['State Machines'], ['zk-snarks-zkvms']],
  ['w3c-did-ipfs', 'W3C Verifiable Credentials & Content-Addressed Merkle DAGs', 'blockchain-decentralized', 'bc-identity', 'Self-sovereign cryptographic attestations & immutable CID storage', 'growing_adoption', 'working_product', 'Advanced', ['DID Resolution', 'Selective Disclosure'], ['Public-Key Crypto'], ['webauthn-spiffe-zerotrust']],

  // 12. AR, VR, MR and Spatial Computing
  ['pancake-waveguide-optics', 'MicroOLED Pancake Lenses & Diffractive Waveguides', 'spatial-computing', 'xr-optics', 'Folding millimeter optical paths & solving vergence-accommodation conflict', 'production_ready', 'working_product', 'Expert', ['Polarization Folding', 'Mtf Contrast'], ['Geometric & Wave Optics'], ['openxr-gaussian-splatting']],
  ['foveated-6dof-tracking', 'Eye-Tracked Foveated Rendering & 6DoF Hand Pose', 'spatial-computing', 'xr-tracking', 'Focusing full shader density strictly within the user’s ~2-degree fovea', 'production_ready', 'working_product', 'Advanced', ['Gaze Latency <15ms', 'Variable Rate Shading'], ['3D Graphics & Tracking'], ['openxr-gaussian-splatting']],
  ['hrtf-spatial-haptics', 'HRTF Binaural Audio & Force-Feedback Haptics', 'spatial-computing', 'xr-haptics', 'Simulating acoustic pinna reflections & compliant virtual surface stiffness', 'established', 'working_product', 'Intermediate', ['Head-Related Impulse', 'Impedance Control'], ['Audio DSP'], ['openxr-gaussian-splatting']],

  // 13. Biotechnology and Bioengineering
  ['alphafold-protein-design', 'De Novo Protein Diffusion & Structure Folding', 'biotech-bioengineering', 'bio-protein', 'Generative SE(3) diffusion synthesizing novel enzyme & binder backbones', 'emerging', 'research_prototype', 'Research', ['MSA Co-evolution', 'Inverse Folding'], ['Amino Acid Chemistry'], ['crispr-prime-editing']],
  ['cellfree-synbio-bioreactors', 'Programmable Genetic Circuits & Precision Fermentation', 'biotech-bioengineering', 'bio-synbio', 'Engineering microbial chassis with toggle switches & continuous bioreactor telemetry', 'growing_adoption', 'working_product', 'Advanced', ['Metabolic Flux Balance', 'Dissolved O2 Control'], ['Biochemistry'], ['precision-agronomy-cea']],
  ['nanopore-spatial-omics', 'Real-Time Nanopore Sequencing & Spatial Transcriptomics', 'biotech-bioengineering', 'bio-genomics', 'Reading native modified long DNA strands alongside tissue mRNA locations', 'production_ready', 'working_product', 'Research', ['Ionic Current Basecalling', 'Tissue Registration'], ['Genomics & Signal ML'], ['crispr-prime-editing']],

  // 14. Healthcare Technologies
  ['ecg-ppg-cgm-biosensors', 'Wearable ECG/PPG Signal Processing & Closed-Loop CGM', 'healthcare-technologies', 'hc-wearables', 'Motion-artifact-resistant arterial pulse & interstitial glucose feedback loops', 'production_ready', 'working_product', 'Advanced', ['Adaptive Kalman Motion Denoise', 'Insulin PID/MPC'], ['DSP & Physiology'], ['surgical-robotics-dicom']],
  ['fhir-federated-trials', 'HL7 FHIR Clinical Graphs & Federated Privacy', 'healthcare-technologies', 'hc-interop', 'Training clinical outcome models across hospitals without exporting raw PHI', 'growing_adoption', 'working_product', 'Advanced', ['FHIR Resource Bundles', 'Differential Privacy'], ['Clinical Data Privacy'], ['surgical-robotics-dicom']],

  // 15. Space Technologies
  ['sar-earth-constellations', 'Synthetic Aperture Radar (SAR) Earth Observation', 'space-technologies', 'space-sat', 'All-weather cloud-penetrating microwave phase imaging from LEO satellites', 'established', 'working_product', 'Expert', ['Doppler Range Compression', 'Interferometric InSAR'], ['RF Signal Processing'], ['climate-dac-weather']],
  ['eclss-lunar-isru', 'Closed-Loop ECLSS Life Support & Lunar ISRU', 'space-technologies', 'space-habitats', 'Sabatier CO2-to-water recovery and regolith oxygen extraction physics', 'growing_adoption', 'working_product', 'Expert', ['Electrolysis Loops', 'Cryogenic Regolith Sintering'], ['Chemical Engineering'], ['reusable-launch-propulsion']],

  // 16. Energy Technologies
  ['perovskite-tandem-solar', 'Perovskite-Silicon Tandem PV & Enhanced Geothermal', 'energy-technologies', 'en-renewables', 'Dual-bandgap solar cells passing 30% efficiency & closed-loop hot-rock geothermal', 'emerging', 'research_prototype', 'Expert', ['Shockley-Queisser Multi-Junction', 'Moisture Encapsulation'], ['Semiconductor Junctions'], ['solid-state-fusion-energy']],
  ['hvdc-grid-inverters', 'HVDC Transmission & Grid-Forming SiC Inverters', 'energy-technologies', 'en-grid', 'Synchronizing 100% inverter-based wind/solar grids with virtual synchronous inertia', 'production_ready', 'working_product', 'Expert', ['Virtual Oscillator Control', 'Low-Loss HVDC'], ['Three-Phase AC Power'], ['solid-state-fusion-energy']],

  // 17. Automotive and Mobility
  ['zonal-sdv-c-v2x', 'Zonal Ethernet Software-Defined Vehicles & C-V2X', 'automotive-mobility', 'auto-sdv', 'Consolidating 100+ legacy ECUs onto redundant regional Ethernet gateways', 'growing_adoption', 'working_product', 'Advanced', ['TSN Deterministic Ethernet', 'OTA Rollback Partitions'], ['Embedded C & CAN'], ['autonomous-driving-ev']],
  ['evtol-distributed-prop', 'eVTOL Distributed Electric Propulsion & Acoustic Design', 'automotive-mobility', 'auto-transit', 'Tilting multi-rotor redundancy bounded strictly by pack Wh/kg energy density', 'emerging', 'research_prototype', 'Expert', ['Hover-to-Cruise Transition', 'Certification Triple Redundancy'], ['Aerodynamics & Batteries'], ['solid-state-fusion-energy']],

  // 18. Manufacturing and Industrial Technologies
  ['metal-dmls-additive', 'Metal Laser Powder-Bed Fusion & Melt-Pool Vision', 'manufacturing-industrial', 'mfg-additive', 'Topology-optimized aerospace titanium/Inconel printing with closed-loop thermal cameras', 'production_ready', 'working_product', 'Expert', ['Thermal Warpage Stress', 'Photodiode Defect Capture'], ['Materials & CAD'], ['digital-twins-opcua']],
  ['automated-xray-qc', 'High-Speed Line-Scan Vision & X-Ray PCB Inspection', 'manufacturing-industrial', 'mfg-qc', 'Zero-false-escape defect classification across gigafactories & SMT lines', 'established', 'working_product', 'Advanced', ['Telecentric Lighting', 'X-Ray Void Segmentation'], ['Computer Vision'], ['digital-twins-opcua']],

  // 19. Financial Technologies
  ['realtime-graph-fraud', 'Sub-50ms Real-Time Fraud & Graph Anomaly Scoring', 'financial-technologies', 'fin-risk', 'Detecting mule rings & account takeovers dynamically at authorization swipe time', 'production_ready', 'working_product', 'Expert', ['Streaming Velocity Features', 'GNN Ring Scoring'], ['ML Calibration & Kafka'], ['iso20022-ledgers']],
  ['low-jitter-matching-engines', 'L2 Order Matching & Deterministic Ring-Buffer Engines', 'financial-technologies', 'fin-markets', 'Zero-GC lock-free price-time priority matching at microsecond tail stability', 'established', 'working_product', 'Expert', ['LMAX Disruptor', 'Kernel-Bypass Solarflare'], ['Concurrency & Memory Layout'], ['iso20022-ledgers']],
  ['zk-aml-regtech', 'Automated Sanctions Screening & Privacy-Preserving AML', 'financial-technologies', 'fin-compliance', 'Fuzzy entity resolution & cryptographic multi-bank fraud intelligence sharing', 'growing_adoption', 'working_product', 'Advanced', ['Phonetic Graph Matching', 'False-Positive Tuning'], ['Graph Search & Regs'], ['zk-snarks-zkvms']],

  // 20. Agriculture and Food Technologies
  ['autonomous-laser-weeding', 'RTK-Guided Vision Weeding & Soft-Fruit Harvesters', 'agriculture-food', 'ag-robotics', 'Sub-centimeter CO2 laser weeding eliminating herbicide resistance cleanly', 'growing_adoption', 'working_product', 'Advanced', ['Real-Time Weed vs Crop Seg', 'Rough-Terrain Stabilization'], ['ROS 2 & Edge Vision'], ['precision-agronomy-cea']],
  ['precision-fermentation-coldchain', 'Bioprocessed Proteins & Cold-Chain IoT Spoilage Twins', 'agriculture-food', 'ag-food', 'Continuous bioreactor kinetics & Arrhenius shelf-life telemetry across logistics', 'growing_adoption', 'working_product', 'Advanced', ['Arrhenius Decay Curves', 'LoRaWAN Pallet Probes'], ['Thermodynamics & Sensors'], ['precision-agronomy-cea']],

  // 21. Environmental and Climate Technologies
  ['electrochemical-ro-water', 'Energy-Recovery Reverse Osmosis & Brine Mining', 'climate-environmental', 'env-water', 'Isobaric pressure exchangers cutting seawater desalination energy + extracting lithium', 'production_ready', 'working_product', 'Expert', ['Membrane Fouling Control', 'Selective Electrodialysis'], ['Fluid Pressure Physics'], ['climate-dac-weather']],
  ['hydromet-battery-recycling', 'Automated Battery Black-Mass Hydrometallurgy & Optical Sorting', 'climate-environmental', 'env-circular', 'Closed-loop Li/Co/Ni mineral recovery alongside near-infrared plastic sorters', 'growing_adoption', 'working_product', 'Advanced', ['Hyperspectral Polymer ID', 'Solvent Extraction'], ['Process Chemistry'], ['solid-state-fusion-energy']],

  // 22. Human-Computer Interaction
  ['cognitive-command-palettes', 'Cognitive Ergonomics, Command Palettes & Canvas UX', 'human-computer-interaction', 'hci-ux', 'Sub-16ms direct manipulation spatial tools grounded in Hick’s & Fitts’s laws', 'established', 'working_product', 'Intermediate', ['Keyboard Shortcut Grammars', '60fps Pan/Zoom Transforms'], ['UI Architecture'], ['bci-accessibility-hci']],
  ['duplex-gaze-voice-ui', 'Full-Duplex Conversational & Eye-Gaze Interaction', 'human-computer-interaction', 'hci-voice', 'Natural barge-in voice turn-taking & dwell-free gaze+pinch selection', 'growing_adoption', 'working_product', 'Advanced', ['End-of-Turn VAD', 'Midas Touch Prevention'], ['Audio Streaming & UX'], ['bci-accessibility-hci']],

  // 23. Scientific Research Technologies
  ['cryo-em-adaptive-optics', 'Cryo-EM Tomography & Adaptive-Optics Telescopes', 'scientific-research', 'sci-imaging', 'Reconstructing atomic protein complexes & de-blurring atmospheric starlight at kHz', 'production_ready', 'working_product', 'Research', ['Fourier 3D Reconstruction', 'Deformable Mirror Control'], ['Signal FFT & Optics'], ['hpc-cfd-self-driving-labs']],
  ['dft-gnn-potentials', 'Density Functional Theory & Machine-Learned Interatomic Potentials', 'scientific-research', 'sci-materials', 'Accelerating ab-initio quantum atomic force relaxation by 10,000x via E(3) equivariant GNNs', 'emerging', 'working_product', 'Research', ['E(3) Equivariance', 'Energy-Force Conservation'], ['Quantum Chemistry Basics'], ['hpc-cfd-self-driving-labs']],

  // 24. Emerging and Experimental Technologies
  ['photonic-matrix-compute', 'Optical Mach-Zehnder Matrix Interferometers', 'emerging-experimental', 'em-photonic', 'Executing linear matrix multiplications via coherent light interference waves', 'research_stage', 'research_prototype', 'Research', ['Phase-Shifter Meshes', 'ADC/DAC Bottlenecks'], ['Linear Optics'], ['neuromorphic-dna-storage']],
  ['programmable-metamaterials', 'Programmable Acoustic & Electromagnetic Metamaterials', 'emerging-experimental', 'em-meta', 'Sub-wavelength periodic lattices routing waves around obstacles passively', 'research_stage', 'research_prototype', 'Research', ['Negative Refractive Geometries', 'Piezoelectric Tuning'], ['Wave Electromagnetics'], ['neuromorphic-dna-storage']],
];

const EXTRA_CATALOG_ENTRIES: UniverseCatalogEntry[] = EXTRA_RAW.map(
  ([
    id,
    title,
    domainId,
    subcategoryId,
    tagline,
    maturityLevel,
    implementationStatus,
    highestLevel,
    skills,
    prerequisites,
    relatedTechIds,
  ]) => ({
    id,
    title,
    domainId,
    subcategoryId,
    tagline,
    maturityLevel,
    implementationStatus,
    highestLevel,
    skills,
    prerequisites,
    relatedTechIds,
    hasCuratedDetail: false,
  })
);

export const UNIVERSE_CATALOG: UniverseCatalogEntry[] = [
  ...CURATED_CATALOG_ENTRIES,
  ...EXTRA_CATALOG_ENTRIES,
];

export const UNIVERSE_CATALOG_MAP: Record<string, UniverseCatalogEntry> = Object.fromEntries(
  UNIVERSE_CATALOG.map((e) => [e.id, e])
);

export function resolveUniverseTechnology(
  techId: string,
  hydratedMap?: Record<string, UniverseTechnology>
): UniverseTechnology | null {
  if (hydratedMap && hydratedMap[techId]) return hydratedMap[techId];
  if (CURATED_UNIVERSE_TECH_MAP[techId]) return CURATED_UNIVERSE_TECH_MAP[techId];
  const entry = UNIVERSE_CATALOG_MAP[techId];
  if (!entry) return null;
  return buildSyntheticUniverseTech(entry);
}

export interface UniversePathTemplate {
  id: string;
  title: string;
  goal: string;
  targetLevel: TechKnowledgeLevel;
  techIds: string[];
}

export const UNIVERSE_PATH_TEMPLATES: UniversePathTemplate[] = [
  {
    id: 'tpl-robotics-spatial',
    title: 'Robotics + Spatial AI Engineer',
    goal: 'Master ROS 2 kinematics, 3D Gaussian Splatting, BEV sensor fusion, and Vision-Language-Action control.',
    targetLevel: 'Expert',
    techIds: ['ros2-kinematics-control', 'openxr-gaussian-splatting', 'autonomous-driving-ev', 'vla-physical-ai'],
  },
  {
    id: 'tpl-cloud-security',
    title: 'Cloud + Post-Quantum Security Architect',
    goal: 'Combine Raft consensus, Kubernetes/Firecracker isolation, eBPF networking, and NIST FIPS 203 post-quantum crypto.',
    targetLevel: 'Expert',
    techIds: ['raft-distributed-consensus', 'kubernetes-microvms', 'ebpf-quic-networking', 'post-quantum-cryptography'],
  },
  {
    id: 'tpl-quantum-biotech',
    title: 'Computational Science, Quantum & Biotech Frontier',
    goal: 'Connect quantum error correction, autonomous self-driving synthesis labs, CRISPR prime editing, and biomolecular research.',
    targetLevel: 'Research',
    techIds: ['quantum-surface-code', 'hpc-cfd-self-driving-labs', 'crispr-prime-editing', 'neuromorphic-dna-storage'],
  },
  {
    id: 'tpl-data-fintech',
    title: 'High-Integrity Data & FinTech Systems',
    goal: 'Engineer hexagonal gRPC boundaries, Apache Iceberg lakehouses, zero-float double-entry ledgers, and verifiable ZK proofs.',
    targetLevel: 'Advanced',
    techIds: ['hexagonal-grpc-systems', 'apache-iceberg-sql', 'iso20022-ledgers', 'zk-snarks-zkvms'],
  },
];

export function getNextStepRecommendations(
  exploredOrCompletedIds: string[],
  limit = 6
): UniverseCatalogEntry[] {
  const seen = new Set(exploredOrCompletedIds);
  const scored: { entry: UniverseCatalogEntry; score: number }[] = [];

  for (const entry of UNIVERSE_CATALOG) {
    if (seen.has(entry.id)) continue;
    let score = entry.hasCuratedDetail ? 2 : 0;
    for (const rel of entry.relatedTechIds) {
      if (seen.has(rel)) score += 5;
    }
    if (entry.maturityLevel === 'established' || entry.maturityLevel === 'production_ready') {
      score += 1;
    }
    scored.push({ entry, score });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry);
}
