import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Atom,
  Bot,
  Cpu,
  Database,
  GitBranch,
  Image as ImageIcon,
  Layers,
  Lock,
  Network,
  Play,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { PlaygroundType, UniverseLabType } from '../../types/academy';
import { runCodeInSandbox } from '../../utils/pythonSandbox';
import { FutureTechPlaygrounds } from '../futureTech/FutureTechPlaygrounds';

interface LabDirectoryEntry {
  type: UniverseLabType;
  label: string;
  shortDesc: string;
  executionKind: 'real_execution' | 'mathematical_simulation' | 'live_ai';
  icon: React.ComponentType<{ className?: string }>;
}

export const UNIVERSE_LAB_DIRECTORY: LabDirectoryEntry[] = [
  { type: 'sqlite_sql', label: 'SQLite Relational Engine', shortDesc: 'Real Pyodide WASM SQL execution', executionKind: 'real_execution', icon: Database },
  { type: 'quantum_circuit', label: 'Quantum Statevector', shortDesc: 'H/X/Z/CNOT complex amplitudes & shots', executionKind: 'mathematical_simulation', icon: Atom },
  { type: 'network_subnet', label: 'CIDR & Packet Latency', shortDesc: 'IPv4 subnet math & TCP/QUIC hops', executionKind: 'real_execution', icon: Network },
  { type: 'cloud_queue', label: 'Cloud Queue / M/M/c', shortDesc: 'Little’s Law utilization & p99 cliff', executionKind: 'mathematical_simulation', icon: Activity },
  { type: 'blockchain_merkle', label: 'SHA-256 Merkle & PoW', shortDesc: 'WebCrypto hashing & nonce mining', executionKind: 'real_execution', icon: Lock },
  { type: 'robotics_kinematics', label: '2-Link Arm Kinematics', shortDesc: 'Interactive SVG Inverse Kinematics', executionKind: 'mathematical_simulation', icon: Wrench },
  { type: 'agent_builder', label: 'AI Agent Loop', shortDesc: 'Bounded ReAct tool-calling trace', executionKind: 'live_ai', icon: Bot },
  { type: 'rag_retrieval', label: 'Hybrid RAG Retrieval', shortDesc: 'BM25 + Cosine + RRF scoring', executionKind: 'real_execution', icon: Database },
  { type: 'vector_embeddings', label: 'Vector Embeddings', shortDesc: '2D similarity & cosine matrix', executionKind: 'real_execution', icon: Layers },
  { type: 'prompt_engineering', label: 'Prompt Engineering', shortDesc: 'System constraints & temperature', executionKind: 'live_ai', icon: Sparkles },
  { type: 'model_compare', label: 'Response Comparator', shortDesc: 'Baseline vs structured reasoning', executionKind: 'live_ai', icon: GitBranch },
  { type: 'mcp_server', label: 'MCP Server (Pyodide)', shortDesc: 'Python JSON-RPC 2.0 handler', executionKind: 'real_execution', icon: Server },
  { type: 'multimodal_vlm', label: 'Multimodal Vision', shortDesc: 'Image upload VLM inspection', executionKind: 'live_ai', icon: ImageIcon },
  { type: 'quantization', label: 'Quantization & VRAM', shortDesc: 'INT4/INT8 memory & error benchmark', executionKind: 'real_execution', icon: Cpu },
  { type: 'multi_agent', label: 'Multi-Agent Pipeline', shortDesc: 'Planner -> Builder -> Critic handoff', executionKind: 'live_ai', icon: Terminal },
];

const AI_PLAYGROUND_SET = new Set<string>([
  'agent_builder',
  'rag_retrieval',
  'vector_embeddings',
  'prompt_engineering',
  'model_compare',
  'mcp_server',
  'multimodal_vlm',
  'quantization',
  'multi_agent',
]);

function executionBadgeLabel(kind: 'real_execution' | 'mathematical_simulation' | 'live_ai') {
  if (kind === 'real_execution') return 'Real Execution Runtime';
  if (kind === 'mathematical_simulation') return 'Mathematical Simulator';
  return 'Live AI Model';
}

// ======================================================
// 1. REAL IN-BROWSER SQLITE SANDBOX (PYODIDE WASM)
// ======================================================
const SQL_PRESETS: { label: string; sql: string }[] = [
  {
    label: 'Domain Throughput & Latency',
    sql: `SELECT domain, COUNT(*) AS systems, ROUND(AVG(p95_ms), 2) AS avg_p95_ms, SUM(daily_events) AS total_events\nFROM telemetry_systems\nGROUP BY domain\nORDER BY avg_p95_ms ASC;`,
  },
  {
    label: 'Double-Entry Ledger Reconciliation',
    sql: `SELECT account_id, SUM(amount_cents) AS net_balance_cents, COUNT(*) AS postings\nFROM ledger_postings\nGROUP BY account_id\nUNION ALL\nSELECT 'GLOBAL_ZERO_SUM_CHECK', SUM(amount_cents), COUNT(*) FROM ledger_postings;`,
  },
  {
    label: 'SLO Error Budget Violations',
    sql: `SELECT system_name, domain, p95_ms, sla_target_ms\nFROM telemetry_systems\nWHERE p95_ms > sla_target_ms\nORDER BY (p95_ms - sla_target_ms) DESC;`,
  },
];

const SqliteLab: React.FC = () => {
  const [sqlText, setSqlText] = useState(SQL_PRESETS[0].sql);
  const [running, setRunning] = useState(false);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [durationMs, setDurationMs] = useState<number | null>(null);

  const runSql = async () => {
    setRunning(true);
    setStdout('');
    setStderr('');
    const pyScript = `import sqlite3, json
conn = sqlite3.connect(":memory:")
cur = conn.cursor()
cur.executescript("""
CREATE TABLE telemetry_systems (id INTEGER PRIMARY KEY, system_name TEXT, domain TEXT, p95_ms REAL, sla_target_ms REAL, daily_events INTEGER);
INSERT INTO telemetry_systems VALUES
  (1, 'etcd-quorum-east', 'cs-computing', 4.8, 10.0, 920000),
  (2, 'iceberg-rest-cat', 'data-engineering', 18.4, 25.0, 410000),
  (3, 'firecracker-pool', 'cloud-infrastructure', 124.0, 150.0, 180000),
  (4, 'xdp-edge-filter', 'networking-connectivity', 0.4, 2.0, 8400000),
  (5, 'ros2-arm-planner', 'robotics-automation', 14.2, 12.0, 620000),
  (6, 'pacs-dicom-triage', 'healthcare-technologies', 210.5, 180.0, 42000);
CREATE TABLE ledger_postings (id INTEGER PRIMARY KEY, tx_key TEXT, account_id TEXT, amount_cents INTEGER);
INSERT INTO ledger_postings VALUES
  (1, 'tx-100', 'treasury', -50000),
  (2, 'tx-100', 'merchant_a', 49500),
  (3, 'tx-100', 'fee_pool', 500),
  (4, 'tx-101', 'merchant_a', -12000),
  (5, 'tx-101', 'supplier_b', 12000);
""")
query = ${JSON.stringify(sqlText)}
cur.execute(query)
cols = [d[0] for d in cur.description] if cur.description else []
rows = cur.fetchall()
if not cols:
    print("Query executed successfully (rows affected:", cur.rowcount, ")")
else:
    widths = [max(len(str(c)), max([len(str(r[i])) for r in rows] + [0])) for i, c in enumerate(cols)]
    header = " | ".join(str(c).ljust(widths[i]) for i, c in enumerate(cols))
    sep = "-+-".join("-" * w for w in widths)
    print(header)
    print(sep)
    for r in rows[:100]:
        print(" | ".join(str(r[i]).ljust(widths[i]) for i in range(len(cols))))
    print(f"\\n({len(rows)} rows)")
`;
    try {
      const res = await runCodeInSandbox({ language: 'python', code: pyScript, timeoutMs: 25000 });
      setStdout(res.stdout || res.notice || '(empty output)');
      setStderr(res.stderr || '');
      setDurationMs(res.durationMs);
    } catch (e) {
      setStderr((e as Error).message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {SQL_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setSqlText(p.sql)}
              className="px-3 py-1.5 rounded-lg text-xs glass-subpanel text-slate-300 hover:text-white cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={runSql}
          disabled={running}
          className="theme-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60"
        >
          {running ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          <span>{running ? 'Running SQLite WASM...' : 'Execute Real SQL'}</span>
        </button>
      </div>

      <textarea
        rows={5}
        value={sqlText}
        onChange={(e) => setSqlText(e.target.value)}
        className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs font-mono text-white"
        spellCheck={false}
      />

      {(stdout || stderr) && (
        <div className="glass-subpanel rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>SQLite 3 In-Memory Output</span>
            {durationMs !== null && <span className="tabular-nums">{durationMs} ms</span>}
          </div>
          {stdout && (
            <pre className="text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre leading-relaxed">
              {stdout}
            </pre>
          )}
          {stderr && (
            <pre className="text-xs font-mono text-rose-300 overflow-x-auto whitespace-pre-wrap">{stderr}</pre>
          )}
        </div>
      )}
    </div>
  );
};

// ======================================================
// 2. QUANTUM CIRCUIT STATEVECTOR SIMULATOR
// ======================================================
interface ComplexAmp {
  re: number;
  im: number;
}

type QuantumGateStep =
  | { gate: 'H' | 'X' | 'Z'; target: number }
  | { gate: 'CNOT'; control: number; target: number };

const QuantumCircuitLab: React.FC = () => {
  const [numQubits, setNumQubits] = useState<2 | 3>(2);
  const [steps, setSteps] = useState<QuantumGateStep[]>([
    { gate: 'H', target: 0 },
    { gate: 'CNOT', control: 0, target: 1 },
  ]);
  const [shotsOutput, setShotsOutput] = useState<Record<string, number> | null>(null);

  const statevector = useMemo(() => {
    const dim = 1 << numQubits;
    let vec: ComplexAmp[] = Array.from({ length: dim }, (_, i) =>
      i === 0 ? { re: 1, im: 0 } : { re: 0, im: 0 }
    );
    const invSqrt2 = 1 / Math.sqrt(2);

    for (const op of steps) {
      if (op.target >= numQubits) continue;
      if (op.gate === 'CNOT' && op.control >= numQubits) continue;
      const next = vec.map((c) => ({ ...c }));

      if (op.gate === 'H') {
        const bit = 1 << (numQubits - 1 - op.target);
        for (let i = 0; i < dim; i++) {
          if ((i & bit) === 0) {
            const j = i | bit;
            const a = vec[i];
            const b = vec[j];
            next[i] = { re: (a.re + b.re) * invSqrt2, im: (a.im + b.im) * invSqrt2 };
            next[j] = { re: (a.re - b.re) * invSqrt2, im: (a.im - b.im) * invSqrt2 };
          }
        }
      } else if (op.gate === 'X') {
        const bit = 1 << (numQubits - 1 - op.target);
        for (let i = 0; i < dim; i++) {
          if ((i & bit) === 0) {
            const j = i | bit;
            next[i] = vec[j];
            next[j] = vec[i];
          }
        }
      } else if (op.gate === 'Z') {
        const bit = 1 << (numQubits - 1 - op.target);
        for (let i = 0; i < dim; i++) {
          if ((i & bit) !== 0) {
            next[i] = { re: -vec[i].re, im: -vec[i].im };
          }
        }
      } else if (op.gate === 'CNOT' && op.control !== op.target) {
        const ctrlBit = 1 << (numQubits - 1 - op.control);
        const tgtBit = 1 << (numQubits - 1 - op.target);
        for (let i = 0; i < dim; i++) {
          if ((i & ctrlBit) !== 0 && (i & tgtBit) === 0) {
            const j = i | tgtBit;
            next[i] = vec[j];
            next[j] = vec[i];
          }
        }
      }
      vec = next;
    }

    return vec.map((amp, idx) => {
      const label = idx.toString(2).padStart(numQubits, '0');
      const prob = amp.re * amp.re + amp.im * amp.im;
      return { label, amp, prob };
    });
  }, [numQubits, steps]);

  const sampleShots = () => {
    const counts: Record<string, number> = {};
    for (let s = 0; s < 1000; s++) {
      const r = Math.random();
      let acc = 0;
      for (const st of statevector) {
        acc += st.prob;
        if (r <= acc) {
          counts[st.label] = (counts[st.label] || 0) + 1;
          break;
        }
      }
    }
    setShotsOutput(counts);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Register:</span>
          {([2, 3] as const).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setNumQubits(q);
                setShotsOutput(null);
              }}
              className={`px-3 py-1 rounded-lg text-xs cursor-pointer ${
                numQubits === q ? 'theme-btn-primary' : 'glass-subpanel text-slate-300'
              }`}
            >
              {q} Qubits
            </button>
          ))}
          <span className="text-xs text-slate-500 mx-1">|</span>
          {Array.from({ length: numQubits }, (_, qIdx) => (
            <div key={qIdx} className="inline-flex items-center gap-1 glass-subpanel px-2 py-1 rounded-lg">
              <span className="text-[11px] font-mono text-slate-400">q{qIdx}:</span>
              {(['H', 'X', 'Z'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setSteps((p) => [...p, { gate: g, target: qIdx }]);
                    setShotsOutput(null);
                  }}
                  className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/15 text-[11px] font-mono text-white cursor-pointer"
                >
                  {g}
                </button>
              ))}
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setSteps((p) => [...p, { gate: 'CNOT', control: 0, target: 1 }]);
              setShotsOutput(null);
            }}
            className="px-2.5 py-1 rounded-lg text-xs font-mono glass-subpanel text-sky-300 hover:text-white cursor-pointer"
          >
            + CNOT(0→1)
          </button>
          {numQubits === 3 && (
            <button
              type="button"
              onClick={() => {
                setSteps((p) => [...p, { gate: 'CNOT', control: 1, target: 2 }]);
                setShotsOutput(null);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono glass-subpanel text-sky-300 hover:text-white cursor-pointer"
            >
              + CNOT(1→2)
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSteps([]);
              setShotsOutput(null);
            }}
            className="px-3 py-1.5 rounded-lg text-xs glass-subpanel text-slate-300 hover:text-white cursor-pointer"
          >
            Reset |0…0⟩
          </button>
          <button
            type="button"
            onClick={sampleShots}
            className="theme-btn-primary px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
          >
            Measure 1,000 Shots
          </button>
        </div>
      </div>

      {/* Circuit sequence readout */}
      <div className="glass-subpanel rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-300 flex flex-wrap items-center gap-2">
        <span className="text-slate-400">Gate sequence:</span>
        {steps.length === 0 ? (
          <span className="text-slate-500">Identity (initial state)</span>
        ) : (
          steps.map((s, idx) => (
            <span key={idx} className="text-sky-300">
              {s.gate === 'CNOT' ? `CNOT(q${s.control}→q${s.target})` : `${s.gate}(q${s.target})`}
              {idx < steps.length - 1 ? ' · ' : ''}
            </span>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {statevector.map((st) => {
          const pct = Math.round(st.prob * 1000) / 10;
          const shots = shotsOutput?.[st.label];
          return (
            <div key={st.label} className="glass-subpanel rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-white font-semibold">|{st.label}⟩</span>
                <span className="text-slate-400 tabular-nums">
                  amp: {st.amp.re.toFixed(3)} {st.amp.im >= 0 ? '+' : '-'} {Math.abs(st.amp.im).toFixed(3)}i ·{' '}
                  <span className="text-sky-300">{pct.toFixed(1)}%</span>
                  {shots !== undefined && <span className="text-emerald-300 ml-2">({shots} shots)</span>}
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/35 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{ width: `${Math.min(100, pct)}%`, backgroundColor: 'var(--theme-accent)' }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ======================================================
// 3. CIDR SUBNET & TCP/QUIC HOP LATENCY SIMULATOR
// ======================================================
function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let val = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    val = (val << 8) | n;
  }
  return val >>> 0;
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

const NetworkSubnetLab: React.FC = () => {
  const [ipStr, setIpStr] = useState('10.24.16.42');
  const [prefix, setPrefix] = useState(22);
  const [rttMs, setRttMs] = useState(40);
  const [lossPct, setLossPct] = useState(2);

  const subnetInfo = useMemo(() => {
    const ipInt = ipToInt(ipStr);
    if (ipInt === null) return null;
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const net = (ipInt & mask) >>> 0;
    const broadcast = (net | (~mask >>> 0)) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.max(0, total - 2);
    return {
      mask: intToIp(mask),
      network: intToIp(net),
      broadcast: intToIp(broadcast),
      firstHost: prefix >= 31 ? intToIp(net) : intToIp((net + 1) >>> 0),
      lastHost: prefix >= 31 ? intToIp(broadcast) : intToIp((broadcast - 1) >>> 0),
      total,
      usable,
    };
  }, [ipStr, prefix]);

  // Quantify TCP + TLS 1.3 vs QUIC 1-RTT + HoL loss penalty cleanly
  const tcpHandshakeMs = Math.round(rttMs * 2);
  const quicHandshakeMs = Math.round(rttMs * 1);
  const tcpHolStallFactor = 1 + (lossPct / 100) * 6.5;
  const quicIsolatedFactor = 1 + (lossPct / 100) * 1.4;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">IPv4 Address</label>
          <input
            type="text"
            value={ipStr}
            onChange={(e) => setIpStr(e.target.value)}
            className="w-full glass-input rounded-xl px-3 py-2 text-sm font-mono text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">CIDR Prefix: /{prefix}</label>
          <input
            type="range"
            min={8}
            max={32}
            value={prefix}
            onChange={(e) => setPrefix(Number(e.target.value))}
            className="w-full mt-2 accent-sky-400 cursor-pointer"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Base Path RTT: {rttMs} ms</label>
          <input
            type="range"
            min={5}
            max={250}
            step={5}
            value={rttMs}
            onChange={(e) => setRttMs(Number(e.target.value))}
            className="w-full mt-2 accent-sky-400 cursor-pointer"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Packet Loss: {lossPct}%</label>
          <input
            type="range"
            min={0}
            max={10}
            step={0.5}
            value={lossPct}
            onChange={(e) => setLossPct(Number(e.target.value))}
            className="w-full mt-2 accent-sky-400 cursor-pointer"
          />
        </div>
      </div>

      {subnetInfo ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          {[
            ['Network Address', subnetInfo.network],
            ['Subnet Mask', subnetInfo.mask],
            ['Broadcast Address', subnetInfo.broadcast],
            ['Usable Host Range', `${subnetInfo.firstHost} – ${subnetInfo.lastHost}`],
            ['Usable IPs', subnetInfo.usable.toLocaleString()],
            ['Total Address Block', subnetInfo.total.toLocaleString()],
          ].map(([k, v]) => (
            <div key={k} className="glass-subpanel rounded-xl p-3">
              <div className="text-slate-400">{k}</div>
              <div className="font-mono text-white font-semibold mt-1 tabular-nums">{v}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-xs text-rose-300">Enter a valid dotted IPv4 address (e.g., 10.24.16.42).</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="glass-subpanel rounded-xl p-3.5 space-y-1.5">
          <div className="font-semibold text-white">HTTP/2 over TCP + TLS 1.3</div>
          <div className="text-slate-400 tabular-nums">
            Initial Handshake: <span className="font-mono text-amber-300">{tcpHandshakeMs} ms</span> · Effective Stream Delay Multiplier:{' '}
            <span className="font-mono text-rose-300">{tcpHolStallFactor.toFixed(2)}x</span>
          </div>
          <p className="text-slate-400">Any dropped packet stalls every concurrent HTTP/2 stream awaiting single ordered byte recovery.</p>
        </div>
        <div className="glass-subpanel rounded-xl p-3.5 space-y-1.5">
          <div className="font-semibold text-white">HTTP/3 over QUIC (RFC 9000)</div>
          <div className="text-slate-400 tabular-nums">
            Initial Handshake: <span className="font-mono text-emerald-300">{quicHandshakeMs} ms</span> · Independent Stream Multiplier:{' '}
            <span className="font-mono text-emerald-300">{quicIsolatedFactor.toFixed(2)}x</span>
          </div>
          <p className="text-slate-400">Only the single stream owning the lost UDP frame waits while parallel streams proceed unaffected.</p>
        </div>
      </div>
    </div>
  );
};

// ======================================================
// 4. LITTLE'S LAW & M/M/c QUEUE SATURATION LAB
// ======================================================
const CloudQueueLab: React.FC = () => {
  const [arrivalRps, setArrivalRps] = useState(280);
  const [workers, setWorkers] = useState(8);
  const [workerServiceMs, setWorkerServiceMs] = useState(20);

  const metrics = useMemo(() => {
    const perWorkerRps = 1000 / workerServiceMs;
    const totalCapRps = workers * perWorkerRps;
    const rho = arrivalRps / totalCapRps;
    const saturated = rho >= 0.99;
    const queueFactor = saturated ? 40 : rho / (1 - rho);
    const estP50Ms = workerServiceMs + (queueFactor * workerServiceMs) / Math.max(1, workers * 0.5);
    const estP99Ms = estP50Ms * (saturated ? 8 : 2.2 + rho * 3.5);
    const activeConcurrency = arrivalRps * (estP50Ms / 1000);
    return { totalCapRps, rho, saturated, estP50Ms, estP99Ms, activeConcurrency };
  }, [arrivalRps, workers, workerServiceMs]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="glass-subpanel rounded-xl p-3">
          <label className="block text-xs text-slate-400">Arrival Rate: {arrivalRps} req/s</label>
          <input
            type="range"
            min={20}
            max={800}
            step={10}
            value={arrivalRps}
            onChange={(e) => setArrivalRps(Number(e.target.value))}
            className="w-full mt-2 accent-sky-400 cursor-pointer"
          />
        </div>
        <div className="glass-subpanel rounded-xl p-3">
          <label className="block text-xs text-slate-400">Replica Workers (c): {workers}</label>
          <input
            type="range"
            min={1}
            max={24}
            step={1}
            value={workers}
            onChange={(e) => setWorkers(Number(e.target.value))}
            className="w-full mt-2 accent-sky-400 cursor-pointer"
          />
        </div>
        <div className="glass-subpanel rounded-xl p-3">
          <label className="block text-xs text-slate-400">Service Time (1/μ): {workerServiceMs} ms</label>
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            value={workerServiceMs}
            onChange={(e) => setWorkerServiceMs(Number(e.target.value))}
            className="w-full mt-2 accent-sky-400 cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="glass-subpanel rounded-xl p-3">
          <div className="text-slate-400">Fleet Max Capacity</div>
          <div className="font-mono text-white font-semibold mt-1 tabular-nums">{Math.round(metrics.totalCapRps)} req/s</div>
        </div>
        <div className="glass-subpanel rounded-xl p-3">
          <div className="text-slate-400">Utilization (ρ)</div>
          <div className={`font-mono font-semibold mt-1 tabular-nums ${metrics.rho > 0.8 ? 'text-rose-300' : 'text-emerald-300'}`}>
            {(metrics.rho * 100).toFixed(1)}%
          </div>
        </div>
        <div className="glass-subpanel rounded-xl p-3">
          <div className="text-slate-400">Est. p99 Latency</div>
          <div className={`font-mono font-semibold mt-1 tabular-nums ${metrics.saturated ? 'text-rose-300' : 'text-sky-300'}`}>
            {metrics.saturated ? 'SATURATED (>2000 ms)' : `${Math.round(metrics.estP99Ms)} ms`}
          </div>
        </div>
        <div className="glass-subpanel rounded-xl p-3">
          <div className="text-slate-400">Little’s Law In-Flight (L)</div>
          <div className="font-mono text-white font-semibold mt-1 tabular-nums">{metrics.activeConcurrency.toFixed(1)} requests</div>
        </div>
      </div>
    </div>
  );
};

// ======================================================
// 5. SHA-256 MERKLE TREE & PROOF-OF-WORK SANDBOX
// ======================================================
async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const BlockchainMerkleLab: React.FC = () => {
  const [txLines, setTxLines] = useState('Alice->Bob:250\nCarol->Dave:120\nEve->Frank:90\nGrace->Heidi:410');
  const [merkleRoot, setMerkleRoot] = useState('');
  const [tamperedRoot, setTamperedRoot] = useState('');
  const [difficulty, setDifficulty] = useState(3);
  const [miningResult, setMiningResult] = useState<{ nonce: number; hash: string; elapsedMs: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const computeRoots = async () => {
      const leaves = txLines
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      if (leaves.length === 0) return;

      const buildRoot = async (arr: string[]) => {
        let hashes = await Promise.all(arr.map(sha256Hex));
        while (hashes.length > 1) {
          if (hashes.length % 2 === 1) hashes.push(hashes[hashes.length - 1]);
          const next: string[] = [];
          for (let i = 0; i < hashes.length; i += 2) {
            next.push(await sha256Hex(hashes[i] + hashes[i + 1]));
          }
          hashes = next;
        }
        return hashes[0] || '';
      };

      const r1 = await buildRoot(leaves);
      const tampered = [...leaves];
      tampered[0] = `${tampered[0]} `;
      const r2 = await buildRoot(tampered);
      if (!cancelled) {
        setMerkleRoot(r1);
        setTamperedRoot(r2);
      }
    };
    computeRoots();
    return () => {
      cancelled = true;
    };
  }, [txLines]);

  const mineNonce = async () => {
    const t0 = performance.now();
    const targetPrefix = '0'.repeat(difficulty);
    let nonce = 0;
    while (nonce < 60000) {
      const h = await sha256Hex(`${merkleRoot}:${nonce}`);
      if (h.startsWith(targetPrefix)) {
        setMiningResult({ nonce, hash: h, elapsedMs: Math.round(performance.now() - t0) });
        return;
      }
      nonce++;
    }
    setMiningResult({ nonce, hash: 'Bound reached (try lower difficulty)', elapsedMs: Math.round(performance.now() - t0) });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs text-slate-400 mb-1">Transactions (1 per line — hashed with real WebCrypto SHA-256)</label>
        <textarea
          rows={4}
          value={txLines}
          onChange={(e) => setTxLines(e.target.value)}
          className="w-full glass-input rounded-xl px-3 py-2 text-xs font-mono text-white"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="glass-subpanel rounded-xl p-3 space-y-1">
          <div className="text-slate-400">Genuine Merkle Root (SHA-256)</div>
          <div className="font-mono text-emerald-300 break-all tabular-nums">{merkleRoot || 'Computing...'}</div>
        </div>
        <div className="glass-subpanel rounded-xl p-3 space-y-1">
          <div className="text-slate-400">Root if Leaf 1 Shifts by 1 Space Character</div>
          <div className="font-mono text-rose-300 break-all tabular-nums">{tamperedRoot || 'Computing...'}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 glass-subpanel rounded-xl p-3">
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-300">PoW Difficulty (leading 0 hex chars):</span>
          {[2, 3, 4].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`px-2.5 py-1 rounded-lg font-mono cursor-pointer ${
                difficulty === d ? 'theme-btn-primary' : 'bg-white/5 text-slate-300'
              }`}
            >
              {'0'.repeat(d)}...
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={mineNonce}
          className="theme-btn-primary px-4 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
        >
          Mine Valid Nonce
        </button>
      </div>

      {miningResult && (
        <div className="glass-subpanel rounded-xl p-3 text-xs font-mono space-y-1">
          <div className="text-sky-300 tabular-nums">
            Found Nonce: {miningResult.nonce.toLocaleString()} ({miningResult.elapsedMs} ms)
          </div>
          <div className="text-slate-300 break-all">{miningResult.hash}</div>
        </div>
      )}
    </div>
  );
};

// ======================================================
// 6. 2-LINK ROBOTICS INVERSE KINEMATICS SIMULATOR
// ======================================================
const RoboticsKinematicsLab: React.FC = () => {
  const [targetX, setTargetX] = useState(1.25);
  const [targetY, setTargetY] = useState(0.85);
  const L1 = 1.1;
  const L2 = 0.95;

  const kinematics = useMemo(() => {
    const rawR = Math.hypot(targetX, targetY);
    const maxReach = L1 + L2 - 0.01;
    const minReach = Math.abs(L1 - L2) + 0.01;
    const clamped = rawR > maxReach || rawR < minReach;
    const scale = rawR > 0 ? Math.min(maxReach, Math.max(minReach, rawR)) / rawR : 1;
    const effX = targetX * scale;
    const effY = targetY * scale;

    const r2 = effX * effX + effY * effY;
    const cosQ2 = Math.max(-1, Math.min(1, (r2 - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
    const q2 = Math.acos(cosQ2);
    const q1 = Math.atan2(effY, effX) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));

    const elbowX = L1 * Math.cos(q1);
    const elbowY = L1 * Math.sin(q1);
    const tipX = elbowX + L2 * Math.cos(q1 + q2);
    const tipY = elbowY + L2 * Math.sin(q1 + q2);

    return {
      clamped,
      rawR,
      maxReach,
      q1Deg: (q1 * 180) / Math.PI,
      q2Deg: (q2 * 180) / Math.PI,
      elbowX,
      elbowY,
      tipX,
      tipY,
    };
  }, [targetX, targetY]);

  const toSvg = (wx: number, wy: number) => ({
    sx: 170 + wx * 68,
    sy: 170 - wy * 68,
  });

  const base = toSvg(0, 0);
  const elbow = toSvg(kinematics.elbowX, kinematics.elbowY);
  const tip = toSvg(kinematics.tipX, kinematics.tipY);
  const targetPt = toSvg(targetX, targetY);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      <div className="glass-subpanel rounded-xl p-3 flex items-center justify-center">
        <svg viewBox="0 0 340 340" className="w-full max-w-[300px] h-auto">
          <circle
            cx={base.sx}
            cy={base.sy}
            r={(L1 + L2) * 68}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeDasharray="4 4"
          />
          <line x1={base.sx} y1={base.sy} x2={elbow.sx} y2={elbow.sy} stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
          <line x1={elbow.sx} y1={elbow.sy} x2={tip.sx} y2={tip.sy} stroke="#a78bfa" strokeWidth="5" strokeLinecap="round" />
          <circle cx={base.sx} cy={base.sy} r="6" fill="#f8fafc" />
          <circle cx={elbow.sx} cy={elbow.sy} r="5" fill="#38bdf8" />
          <circle cx={tip.sx} cy={tip.sy} r="5" fill="#34d399" />
          <circle cx={targetPt.sx} cy={targetPt.sy} r="4" fill="none" stroke="#f59e0b" strokeWidth="2" />
        </svg>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <label className="block text-slate-400 mb-1">Target X: {targetX.toFixed(2)} m</label>
          <input
            type="range"
            min={-2.2}
            max={2.2}
            step={0.05}
            value={targetX}
            onChange={(e) => setTargetX(Number(e.target.value))}
            className="w-full accent-sky-400 cursor-pointer"
          />
        </div>
        <div>
          <label className="block text-slate-400 mb-1">Target Y: {targetY.toFixed(2)} m</label>
          <input
            type="range"
            min={-2.0}
            max={2.2}
            step={0.05}
            value={targetY}
            onChange={(e) => setTargetY(Number(e.target.value))}
            className="w-full accent-sky-400 cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-slate-400">Shoulder Joint θ₁</div>
            <div className="font-mono text-sky-300 font-semibold mt-1 tabular-nums">{kinematics.q1Deg.toFixed(1)}°</div>
          </div>
          <div className="glass-subpanel rounded-xl p-3">
            <div className="text-slate-400">Elbow Joint θ₂</div>
            <div className="font-mono text-violet-300 font-semibold mt-1 tabular-nums">{kinematics.q2Deg.toFixed(1)}°</div>
          </div>
        </div>

        {kinematics.clamped && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-950/30 px-3 py-2 text-amber-200">
            Target radius {kinematics.rawR.toFixed(2)}m exceeds physical workspace boundary ({kinematics.maxReach.toFixed(2)}m); clamped smoothly to avoid Jacobian singularity.
          </div>
        )}
      </div>
    </div>
  );
};

// ======================================================
// UNIFIED PRACTICAL ENGINEERING LABS WORKSPACE
// ======================================================
export const UniverseLabsPanel: React.FC<{
  initialLabType?: UniverseLabType;
  techTitle?: string;
  starterPrompt?: string;
  limitationNotice?: string;
  allowSwitch?: boolean;
}> = ({
  initialLabType = 'sqlite_sql',
  techTitle,
  starterPrompt,
  limitationNotice,
  allowSwitch = true,
}) => {
  const [selectedLab, setSelectedLab] = useState<UniverseLabType>(initialLabType);
  const currentMeta = UNIVERSE_LAB_DIRECTORY.find((l) => l.type === selectedLab) || UNIVERSE_LAB_DIRECTORY[0];

  if (AI_PLAYGROUND_SET.has(selectedLab)) {
    return (
      <div className="space-y-4">
        {allowSwitch && (
          <div className="glass-panel rounded-2xl p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--theme-accent)' }} />
                <span>Engineering & AI Labs ({UNIVERSE_LAB_DIRECTORY.length} Workbenches)</span>
              </div>
              <span className="text-[11px] text-slate-400">{executionBadgeLabel(currentMeta.executionKind)}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {UNIVERSE_LAB_DIRECTORY.map((lab) => {
                const Icon = lab.icon;
                const active = lab.type === selectedLab;
                return (
                  <button
                    key={lab.type}
                    type="button"
                    onClick={() => setSelectedLab(lab.type)}
                    className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                      active ? 'glass-panel-elevated text-white' : 'glass-subpanel text-slate-300 hover:text-white'
                    }`}
                    style={
                      active
                        ? {
                            borderColor: 'color-mix(in srgb, var(--theme-accent) 45%, transparent)',
                            backgroundColor: 'color-mix(in srgb, var(--theme-accent) 16%, transparent)',
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1.5 text-xs font-medium">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{lab.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <FutureTechPlaygrounds
          key={selectedLab}
          initialType={selectedLab as PlaygroundType}
          starterPrompt={starterPrompt}
          techTitle={techTitle}
          limitationNotice={limitationNotice}
          allowSwitch={false}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {allowSwitch && (
        <div className="glass-panel rounded-2xl p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--theme-accent)' }} />
              <span>Engineering & AI Labs ({UNIVERSE_LAB_DIRECTORY.length} Workbenches)</span>
            </div>
            <span className="text-[11px] text-slate-400">{executionBadgeLabel(currentMeta.executionKind)}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {UNIVERSE_LAB_DIRECTORY.map((lab) => {
              const Icon = lab.icon;
              const active = lab.type === selectedLab;
              return (
                <button
                  key={lab.type}
                  type="button"
                  onClick={() => setSelectedLab(lab.type)}
                  className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                    active ? 'glass-panel-elevated text-white' : 'glass-subpanel text-slate-300 hover:text-white'
                  }`}
                  style={
                    active
                      ? {
                          borderColor: 'color-mix(in srgb, var(--theme-accent) 45%, transparent)',
                          backgroundColor: 'color-mix(in srgb, var(--theme-accent) 16%, transparent)',
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{lab.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-3">
          <div>
            <h3 className="text-base font-display font-semibold text-white">
              {techTitle ? `${techTitle} — ${currentMeta.label}` : currentMeta.label}
            </h3>
            <p className="text-xs text-slate-400">{currentMeta.shortDesc}</p>
          </div>
          <span className="text-[11px] font-mono text-emerald-300">
            {executionBadgeLabel(currentMeta.executionKind)}
          </span>
        </div>

        {selectedLab === 'sqlite_sql' && <SqliteLab />}
        {selectedLab === 'quantum_circuit' && <QuantumCircuitLab />}
        {selectedLab === 'network_subnet' && <NetworkSubnetLab />}
        {selectedLab === 'cloud_queue' && <CloudQueueLab />}
        {selectedLab === 'blockchain_merkle' && <BlockchainMerkleLab />}
        {selectedLab === 'robotics_kinematics' && <RoboticsKinematicsLab />}
      </div>
    </div>
  );
};
