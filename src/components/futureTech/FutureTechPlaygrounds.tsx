import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Cpu,
  Database,
  GitBranch,
  Image as ImageIcon,
  Layers,
  Play,
  RefreshCw,
  Server,
  Sliders,
  Sparkles,
  Terminal,
  Upload,
} from 'lucide-react';
import { PlaygroundType } from '../../types/academy';
import {
  FutureTechPlaygroundRunResponse,
  runFutureTechPlayground,
} from '../../services/geminiClient';
import { runCodeInSandbox } from '../../utils/pythonSandbox';
import { MarkdownRenderer } from '../MarkdownRenderer';

export const PLAYGROUND_DIRECTORY: {
  type: PlaygroundType;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: 'agent_builder', label: 'AI Agent Loop', shortDesc: 'Bounded Observe-Plan-Act with real server tools', icon: Bot },
  { type: 'rag_retrieval', label: 'Hybrid RAG Retrieval', shortDesc: 'Real BM25 + Cosine Vector + RRF scoring', icon: Database },
  { type: 'vector_embeddings', label: 'Vector Embeddings', shortDesc: '2D similarity scatter & cosine matrix math', icon: Layers },
  { type: 'prompt_engineering', label: 'Prompt Engineering', shortDesc: 'System constraints & temperature testing', icon: Sparkles },
  { type: 'model_compare', label: 'Response Comparator', shortDesc: 'Baseline vs structured reasoning latency bench', icon: GitBranch },
  { type: 'mcp_server', label: 'MCP Server (Pyodide)', shortDesc: 'Real Python JSON-RPC 2.0 handler in WASM', icon: Server },
  { type: 'multimodal_vlm', label: 'Multimodal Vision', shortDesc: 'Upload an image for live VLM inspection', icon: ImageIcon },
  { type: 'quantization', label: 'Quantization & VRAM', shortDesc: 'Memory planner + live Python INT8 error run', icon: Cpu },
  { type: 'multi_agent', label: 'Multi-Agent Pipeline', shortDesc: 'Live Planner -> Builder -> QA Critic handoff', icon: Terminal },
];

// ======================================================
// CLIENT-SIDE REAL MATH ENGINE FOR RAG & EMBEDDINGS
// ======================================================
const DEFAULT_RAG_CORPUS = [
  {
    id: 'doc-1',
    title: 'Hybrid Search & RRF Spec',
    text: 'Reciprocal Rank Fusion (RRF) merges BM25 lexical rankings and dense vector rankings using score = sum(1 / (k + rank)) with k=60 without needing score calibration.',
  },
  {
    id: 'doc-2',
    title: 'PagedAttention KV Blocks',
    text: 'vLLM PagedAttention stores Transformer Key-Value caches in non-contiguous physical GPU memory blocks mapped via block tables, eliminating internal VRAM fragmentation.',
  },
  {
    id: 'doc-3',
    title: 'MCP JSON-RPC 2.0 Standard',
    text: 'Model Context Protocol exposes tools/list, tools/call, and resources/read endpoints over stdio or Streamable HTTP with JSON Schema parameter validation.',
  },
  {
    id: 'doc-4',
    title: 'AWQ 4-Bit Quantization',
    text: 'Activation-aware Weight Quantization preserves top ~1% salient weight channels in higher precision scaling, cutting 7B model weights from 14GB FP16 to ~4GB INT4.',
  },
  {
    id: 'doc-5',
    title: 'Prompt Injection Defense',
    text: 'Prevent indirect prompt injection by isolating untrusted external text inside a zero-tool quarantined model and enforcing server-side RBAC for sensitive tools.',
  },
  {
    id: 'doc-6',
    title: 'GRPO Post-Training Math',
    text: 'Group Relative Policy Optimization samples G candidate completions per prompt, grades them with verifiable tests, and computes normalized group advantages without a Critic network.',
  },
];

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function charTrigramVector(text: string, dims = 96): number[] {
  const vec = new Array(dims).fill(0);
  const clean = ` ${text.toLowerCase().replace(/\s+/g, ' ').trim()} `;
  for (let i = 0; i < clean.length - 2; i++) {
    const tri = clean.slice(i, i + 3);
    let hash = 2166136261;
    for (let j = 0; j < tri.length; j++) {
      hash ^= tri.charCodeAt(j);
      hash = Math.imul(hash, 16777619);
    }
    const idx = Math.abs(hash) % dims;
    vec[idx] += 1;
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

function cosineSim(a: number[], b: number[]): number {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return Math.max(-1, Math.min(1, dot));
}

function projectTo2D(vectors: number[][]): { x: number; y: number }[] {
  if (vectors.length === 0) return [];
  const dims = vectors[0].length;
  const mean = new Array(dims).fill(0);
  vectors.forEach((v) => v.forEach((val, i) => (mean[i] += val / vectors.length)));
  const centered = vectors.map((v) => v.map((val, i) => val - mean[i]));

  // Deterministic two-axis basis projection for reproducible spatial inspection
  const proj = centered.map((v) => {
    let x = 0;
    let y = 0;
    for (let i = 0; i < dims; i++) {
      x += v[i] * Math.cos((i + 1) * 0.73);
      y += v[i] * Math.sin((i + 1) * 1.19);
    }
    return { x, y };
  });

  const maxAbsX = Math.max(...proj.map((p) => Math.abs(p.x)), 0.01);
  const maxAbsY = Math.max(...proj.map((p) => Math.abs(p.y)), 0.01);
  return proj.map((p) => ({
    x: Number((p.x / maxAbsX).toFixed(3)),
    y: Number((p.y / maxAbsY).toFixed(3)),
  }));
}

const DEFAULT_MCP_PY = `import json

TOOLS = [
    {
        "name": "estimate_kv_mb",
        "description": "Compute FP16 KV cache MB for a Transformer sequence",
        "inputSchema": {
            "type": "object",
            "properties": {
                "layers": {"type": "integer"},
                "kv_heads": {"type": "integer"},
                "seq_len": {"type": "integer"}
            },
            "required": ["layers", "kv_heads", "seq_len"]
        }
    }
]

def handle_json_rpc(req: dict) -> dict:
    rpc_id = req.get("id")
    method = req.get("method")
    params = req.get("params", {})

    if method == "initialize":
        return {"jsonrpc": "2.0", "id": rpc_id, "result": {"protocolVersion": "2025-03-26", "capabilities": {"tools": {}}}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": rpc_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        name = params.get("name")
        args = params.get("arguments", {})
        if name == "estimate_kv_mb":
            mb = (2 * args["layers"] * args["kv_heads"] * 128 * args["seq_len"] * 2) / (1024 ** 2)
            return {"jsonrpc": "2.0", "id": rpc_id, "result": {"content": [{"type": "text", "text": f"Estimated KV cache: {mb:.2f} MB"}]}}
        return {"jsonrpc": "2.0", "id": rpc_id, "error": {"code": -32601, "message": f"Unknown tool: {name}"}}

    return {"jsonrpc": "2.0", "id": rpc_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}

# Test multiple JSON-RPC requests cleanly
for req in [
    {"jsonrpc": "2.0", "id": 1, "method": "initialize"},
    {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
    {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "estimate_kv_mb", "arguments": {"layers": 32, "kv_heads": 8, "seq_len": 4096}}}
]:
    print(json.dumps(handle_json_rpc(req), indent=2))
`;

const DEFAULT_QUANT_PY = `import math

weights = [0.42, -1.18, 0.05, 0.87, -0.63, 1.45, -0.19, 0.31]

def quantize_symmetric(vals, bits=4):
    qmax = (1 << (bits - 1)) - 1
    scale = max(abs(v) for v in vals) / qmax
    q = [max(-qmax, min(qmax, round(v / scale))) for v in vals]
    deq = [round(qi * scale, 4) for qi in q]
    mse = sum((a - b) ** 2 for a, b in zip(vals, deq)) / len(vals)
    return q, deq, scale, mse

for bits in [8, 4, 2]:
    q, deq, scale, mse = quantize_symmetric(weights, bits=bits)
    print(f"INT{bits} | scale={scale:.4f} | quantized={q} | MSE={mse:.6f}")
`;

export const FutureTechPlaygrounds: React.FC<{
  initialType: PlaygroundType;
  starterPrompt?: string;
  techTitle?: string;
  limitationNotice?: string;
  allowSwitch?: boolean;
}> = ({ initialType, starterPrompt, techTitle, limitationNotice, allowSwitch = true }) => {
  const [activeType, setActiveType] = useState<PlaygroundType>(initialType);

  // Cloud AI playground state
  const [systemPrompt, setSystemPrompt] = useState(
    'You are an exact, concise AI engineering runtime. Return verified structure without fluff.'
  );
  const [userPrompt, setUserPrompt] = useState(
    starterPrompt ||
      (initialType === 'agent_builder'
        ? 'Calculate (48 * 16) + 104 and look up what spec says about ReAct.'
        : initialType === 'multi_agent'
        ? 'Design a safe PII-redacting document Q&A pipeline with strict citation IDs.'
        : 'Explain the core trade-off of this technique in 4 concrete engineering bullets.')
  );
  const [temperature, setTemperature] = useState(0.3);
  const [runningAi, setRunningAi] = useState(false);
  const [aiResult, setAiResult] = useState<FutureTechPlaygroundRunResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Multimodal image upload state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ mimeType: string; data: string } | null>(null);

  // RAG state
  const [ragQuery, setRagQuery] = useState('How does RRF fuse BM25 and dense vectors without calibration?');
  const [ragTopK, setRagTopK] = useState(3);
  const [ragAlpha, setRagAlpha] = useState(0.5);
  const [ragCorpusText, setRagCorpusText] = useState(
    DEFAULT_RAG_CORPUS.map((d) => `${d.title}:: ${d.text}`).join('\n')
  );

  // Vector embeddings state
  const [phrasesText, setPhrasesText] = useState(
    'PagedAttention KV cache blocks\nContinuous batching GPU VRAM\nReciprocal Rank Fusion BM25 retrieval\nHybrid dense cosine vector search\nPrompt injection dual-LLM quarantine'
  );

  // MCP Pyodide state
  const [mcpCode, setMcpCode] = useState(DEFAULT_MCP_PY);
  const [pyStdout, setPyStdout] = useState('');
  const [pyStderr, setPyStderr] = useState('');
  const [pyRunning, setPyRunning] = useState(false);
  const [pyDuration, setPyDuration] = useState<number | null>(null);

  // Quantization state
  const [paramsB, setParamsB] = useState(8);
  const [precisionBits, setPrecisionBits] = useState<16 | 8 | 4>(4);
  const [ctxLen, setCtxLen] = useState(8192);
  const [concurrency, setConcurrency] = useState(16);
  const [quantCode, setQuantCode] = useState(DEFAULT_QUANT_PY);

  // Compute RAG scores deterministically
  const ragResults = useMemo(() => {
    const docs = ragCorpusText
      .split('\n')
      .map((line, idx) => {
        const [titlePart, ...rest] = line.split('::');
        const body = rest.length > 0 ? rest.join('::').trim() : titlePart.trim();
        return {
          id: `chunk-${idx + 1}`,
          title: rest.length > 0 ? titlePart.trim() : `Chunk #${idx + 1}`,
          text: body,
        };
      })
      .filter((d) => d.text.length > 0);

    const qTokens = tokenizeWords(ragQuery);
    const qVec = charTrigramVector(ragQuery);
    const avgDocLen =
      docs.reduce((sum, d) => sum + tokenizeWords(d.text).length, 0) / Math.max(1, docs.length);

    // Compute BM25-like + cosine scores
    const scored = docs.map((d) => {
      const dTokens = tokenizeWords(d.text);
      const tfMap: Record<string, number> = {};
      dTokens.forEach((t) => (tfMap[t] = (tfMap[t] || 0) + 1));

      let bm25 = 0;
      const k1 = 1.5;
      const b = 0.75;
      qTokens.forEach((qt) => {
        const tf = tfMap[qt] || 0;
        if (tf === 0) return;
        const df = docs.filter((other) => tokenizeWords(other.text).includes(qt)).length;
        const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
        const denom = tf + k1 * (1 - b + b * (dTokens.length / Math.max(1, avgDocLen)));
        bm25 += idf * ((tf * (k1 + 1)) / denom);
      });

      const dense = cosineSim(qVec, charTrigramVector(`${d.title} ${d.text}`));
      return { ...d, bm25, dense };
    });

    const byBm25 = [...scored].sort((a, b) => b.bm25 - a.bm25);
    const byDense = [...scored].sort((a, b) => b.dense - a.dense);

    const rrfK = 60;
    return scored
      .map((item) => {
        const rankLex = byBm25.findIndex((x) => x.id === item.id) + 1;
        const rankDense = byDense.findIndex((x) => x.id === item.id) + 1;
        const rrf = (1 - ragAlpha) * (1 / (rrfK + rankLex)) + ragAlpha * (1 / (rrfK + rankDense));
        return { ...item, rankLex, rankDense, rrf };
      })
      .sort((a, b) => b.rrf - a.rrf)
      .slice(0, ragTopK);
  }, [ragCorpusText, ragQuery, ragTopK, ragAlpha]);

  // Compute Embeddings 2D + Cosine Matrix
  const embeddingAnalysis = useMemo(() => {
    const phrases = phrasesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    const vectors = phrases.map((p) => charTrigramVector(p));
    const coords = projectTo2D(vectors);
    const matrix = vectors.map((va) => vectors.map((vb) => Number(cosineSim(va, vb).toFixed(2))));
    return { phrases, coords, matrix };
  }, [phrasesText]);

  // Compute Quantization VRAM breakdown
  const quantStats = useMemo(() => {
    const weightGb = (paramsB * (precisionBits / 8)) * 1.06; // ~6% metadata/scaling overhead
    // Assume ~8B reference ratio: 32 layers * 8 GQA KV heads * 128 dim * 2 * FP16(2B) = 131 KB/tok
    const kvBytesPerTok = Math.max(65536, Math.round(paramsB * 16384));
    const kvGb = (kvBytesPerTok * ctxLen * concurrency) / 1024 ** 3;
    const activationOverheadGb = 1.5;
    const totalGb = weightGb + kvGb + activationOverheadGb;
    return {
      weightGb: Number(weightGb.toFixed(2)),
      kvGb: Number(kvGb.toFixed(2)),
      totalGb: Number(totalGb.toFixed(2)),
      fits24Gb: totalGb <= 24,
      fits80Gb: totalGb <= 80,
    };
  }, [paramsB, precisionBits, ctxLen, concurrency]);

  const handleRunCloudPlayground = async () => {
    if (
      activeType !== 'agent_builder' &&
      activeType !== 'prompt_engineering' &&
      activeType !== 'model_compare' &&
      activeType !== 'multi_agent' &&
      activeType !== 'multimodal_vlm'
    ) {
      return;
    }

    setRunningAi(true);
    setAiError(null);
    try {
      const res = await runFutureTechPlayground({
        playgroundType: activeType,
        userPrompt,
        systemPrompt,
        temperature,
        techContext: techTitle,
        imageAttachment: activeType === 'multimodal_vlm' ? imagePayload : null,
      });
      setAiResult(res);
    } catch (err) {
      setAiError((err as Error).message || 'Playground run failed.');
    } finally {
      setRunningAi(false);
    }
  };

  const handleRunPython = async (codeToRun: string) => {
    setPyRunning(true);
    setPyStdout('');
    setPyStderr('');
    setPyDuration(null);
    try {
      const res = await runCodeInSandbox({
        language: 'python',
        code: codeToRun,
        timeoutMs: 25000,
      });
      setPyStdout(res.stdout || (res.notice ? res.notice : '(no stdout)'));
      setPyStderr(res.stderr || '');
      setPyDuration(res.durationMs);
    } catch (err) {
      setPyStderr((err as Error).message || 'Python sandbox failed.');
    } finally {
      setPyRunning(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setAiError('Please choose an image smaller than 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      setImagePreview(resultStr);
      const base64 = resultStr.split(',')[1] || '';
      setImagePayload({ mimeType: file.type || 'image/png', data: base64 });
      setAiError(null);
    };
    reader.readAsDataURL(file);
  };

  const activeMeta = PLAYGROUND_DIRECTORY.find((p) => p.type === activeType)!;

  return (
    <div className="space-y-4">
      {/* Switcher Header */}
      {allowSwitch && (
        <div className="glass-panel rounded-2xl p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
              <Sliders className="w-3.5 h-3.5" style={{ color: 'var(--theme-accent)' }} />
              <span>Interactive Lab Environments (9 Working Sandboxes)</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Real WASM Python, TypeScript math & Gemini/Groq API execution
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {PLAYGROUND_DIRECTORY.map((pg) => {
              const Icon = pg.icon;
              const selected = activeType === pg.type;
              return (
                <button
                  key={pg.type}
                  type="button"
                  onClick={() => {
                    setActiveType(pg.type);
                    setAiResult(null);
                    setAiError(null);
                    setPyStdout('');
                    setPyStderr('');
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs border transition-all cursor-pointer ${
                    selected
                      ? 'font-medium text-white'
                      : 'border-[var(--theme-border)] bg-black/15 text-slate-400 hover:text-white'
                  }`}
                  style={
                    selected
                      ? {
                          backgroundColor: 'color-mix(in srgb, var(--theme-accent) 18%, transparent)',
                          borderColor: 'color-mix(in srgb, var(--theme-accent) 45%, transparent)',
                        }
                      : undefined
                  }
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{pg.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Honest Runtime Notice */}
      {limitationNotice && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 flex items-start gap-2.5 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{limitationNotice}</p>
        </div>
      )}

      {/* Main Active Sandbox Surface */}
      <div className="glass-panel-elevated rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-3">
          <div>
            <h3 className="font-display font-semibold text-base text-white">{activeMeta.label}</h3>
            <p className="text-xs text-slate-400">{activeMeta.shortDesc}</p>
          </div>
          {aiResult?.latencyMs && (
            <div className="text-xs font-mono text-slate-400 tabular-nums">
              {aiResult.provider?.toUpperCase()} · {aiResult.latencyMs} ms
            </div>
          )}
        </div>

        {/* 1. RAG RETRIEVAL SANDBOX (Real Browser Math) */}
        {activeType === 'rag_retrieval' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Search Query
                </label>
                <input
                  type="text"
                  value={ragQuery}
                  onChange={(e) => setRagQuery(e.target.value)}
                  className="w-full glass-input rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="glass-subpanel rounded-xl p-3">
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Dense Weight (alpha)</span>
                    <span className="font-mono text-white tabular-nums">{ragAlpha.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={ragAlpha}
                    onChange={(e) => setRagAlpha(Number(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>BM25 Only</span>
                    <span>Cosine Only</span>
                  </div>
                </div>

                <div className="glass-subpanel rounded-xl p-3">
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Top-K Returned</span>
                    <span className="font-mono text-white tabular-nums">{ragTopK}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={ragTopK}
                    onChange={(e) => setRagTopK(Number(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Editable Knowledge Chunks (`Title:: Content` per line)
                </label>
                <textarea
                  rows={7}
                  value={ragCorpusText}
                  onChange={(e) => setRagCorpusText(e.target.value)}
                  className="w-full glass-input rounded-xl px-3 py-2 text-xs font-mono text-slate-200 leading-relaxed"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Live Hybrid RRF Ranked Results (k = 60)
              </div>
              {ragResults.map((chunk, idx) => (
                <div key={chunk.id} className="glass-subpanel rounded-xl p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-medium text-sm text-white">
                      #{idx + 1} · {chunk.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                      BM25: {chunk.bm25.toFixed(2)} (#{chunk.rankLex}) · Cosine: {chunk.dense.toFixed(2)} (#{chunk.rankDense}) · RRF:{' '}
                      <span className="text-emerald-400 font-semibold">{chunk.rrf.toFixed(4)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{chunk.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. VECTOR EMBEDDINGS SANDBOX */}
        {activeType === 'vector_embeddings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-3">
              <label className="block text-xs font-medium text-slate-300">
                Enter up to 6 phrases (one per line) to vectorize & measure cosine geometry
              </label>
              <textarea
                rows={6}
                value={phrasesText}
                onChange={(e) => setPhrasesText(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2 text-xs font-mono text-white leading-relaxed"
              />
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Uses deterministic L2-normalized character 3-gram feature hashing in 96 dimensions
                so geometric clustering reacts instantaneously as you edit terms.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {/* 2D SVG Scatter */}
              <div className="glass-subpanel rounded-xl p-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                  2D Latent Projection Map
                </div>
                <svg viewBox="-125 -85 250 170" className="w-full h-48 rounded-lg bg-black/25 border border-[var(--theme-border)]">
                  <line x1="-120" y1="0" x2="120" y2="0" stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" />
                  <line x1="0" y1="-80" x2="0" y2="80" stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" />
                  {embeddingAnalysis.coords.map((pt, idx) => {
                    const cx = pt.x * 95;
                    const cy = -pt.y * 60;
                    const colors = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#f97316'];
                    const col = colors[idx % colors.length];
                    return (
                      <g key={idx}>
                        <circle cx={cx} cy={cy} r={5} fill={col} />
                        <text x={cx + 7} y={cy + 3} fontSize="7" fill="currentColor" className="text-slate-200">
                          P{idx + 1}: {embeddingAnalysis.phrases[idx].slice(0, 18)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Cosine Matrix */}
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] font-mono tabular-nums border-collapse">
                  <thead>
                    <tr className="text-slate-400">
                      <th className="p-1.5 text-left">Cosine</th>
                      {embeddingAnalysis.phrases.map((_, i) => (
                        <th key={i} className="p-1.5 text-center">P{i + 1}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {embeddingAnalysis.matrix.map((row, r) => (
                      <tr key={r} className="border-t border-[var(--theme-border)]">
                        <td className="p-1.5 text-slate-300">P{r + 1}</td>
                        {row.map((val, c) => (
                          <td
                            key={c}
                            className="p-1.5 text-center rounded"
                            style={{
                              backgroundColor:
                                r === c
                                  ? 'rgba(56, 189, 248, 0.16)'
                                  : `rgba(16, 185, 129, ${Math.max(0, val * 0.45)})`,
                            }}
                          >
                            {val.toFixed(2)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. MCP SERVER (PYODIDE WASM) */}
        {activeType === 'mcp_server' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-300">
                Real Python 3.12 WebAssembly execution (`Pyodide`) running JSON-RPC 2.0 MCP server methods
              </span>
              <button
                type="button"
                disabled={pyRunning}
                onClick={() => handleRunPython(mcpCode)}
                className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {pyRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>{pyRunning ? 'Running Python WASM...' : 'Run MCP Server Test'}</span>
              </button>
            </div>
            <textarea
              rows={13}
              value={mcpCode}
              onChange={(e) => setMcpCode(e.target.value)}
              spellCheck={false}
              className="w-full glass-input rounded-xl p-3 text-xs font-mono text-slate-100 leading-relaxed"
            />
            {(pyStdout || pyStderr) && (
              <div className="glass-subpanel rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Pyodide JSON-RPC Output</span>
                  {pyDuration !== null && <span>{pyDuration} ms</span>}
                </div>
                {pyStdout && (
                  <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap overflow-x-auto">{pyStdout}</pre>
                )}
                {pyStderr && (
                  <pre className="text-xs font-mono text-rose-300 whitespace-pre-wrap overflow-x-auto">{pyStderr}</pre>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. QUANTIZATION & VRAM SANDBOX */}
        {activeType === 'quantization' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="glass-subpanel rounded-xl p-3">
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Model Size (B)</span>
                  <span className="font-mono text-white tabular-nums">{paramsB}B</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={70}
                  step={1}
                  value={paramsB}
                  onChange={(e) => setParamsB(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
              <div className="glass-subpanel rounded-xl p-3">
                <div className="text-[11px] text-slate-400 mb-1.5">Weight Precision</div>
                <div className="flex gap-1.5">
                  {([16, 8, 4] as const).map((bits) => (
                    <button
                      key={bits}
                      type="button"
                      onClick={() => setPrecisionBits(bits)}
                      className={`flex-1 py-1 rounded-lg text-xs font-mono border cursor-pointer ${
                        precisionBits === bits
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : 'border-[var(--theme-border)] text-slate-400'
                      }`}
                    >
                      {bits === 16 ? 'FP16' : `INT${bits}`}
                    </button>
                  ))}
                </div>
              </div>
              <div className="glass-subpanel rounded-xl p-3">
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Context Tokens</span>
                  <span className="font-mono text-white tabular-nums">{ctxLen}</span>
                </div>
                <input
                  type="range"
                  min={1024}
                  max={32768}
                  step={1024}
                  value={ctxLen}
                  onChange={(e) => setCtxLen(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
              <div className="glass-subpanel rounded-xl p-3">
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Concurrent Requests</span>
                  <span className="font-mono text-white tabular-nums">{concurrency}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={64}
                  step={1}
                  value={concurrency}
                  onChange={(e) => setConcurrency(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="glass-subpanel rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Weights Footprint</div>
                <div className="font-display font-bold text-lg text-white tabular-nums">{quantStats.weightGb} GB</div>
              </div>
              <div className="glass-subpanel rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Active KV Cache</div>
                <div className="font-display font-bold text-lg text-sky-300 tabular-nums">{quantStats.kvGb} GB</div>
              </div>
              <div className="glass-subpanel rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Total Required VRAM</div>
                <div className="font-display font-bold text-lg text-white tabular-nums">{quantStats.totalGb} GB</div>
              </div>
              <div className="glass-subpanel rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Hardware Fit</div>
                <div className={`text-xs font-medium mt-1 ${quantStats.fits24Gb ? 'text-emerald-300' : quantStats.fits80Gb ? 'text-amber-300' : 'text-rose-300'}`}>
                  {quantStats.fits24Gb ? 'Fits 24 GB Consumer GPU' : quantStats.fits80Gb ? 'Requires 80 GB A100/H100' : 'Requires Multi-GPU Tensor Parallel'}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--theme-border)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">
                  Real Python Quantization Error Experiment (INT8 vs INT4 vs INT2)
                </span>
                <button
                  type="button"
                  disabled={pyRunning}
                  onClick={() => handleRunPython(quantCode)}
                  className="theme-btn-primary inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {pyRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  <span>Run Quantization Math</span>
                </button>
              </div>
              <textarea
                rows={7}
                value={quantCode}
                onChange={(e) => setQuantCode(e.target.value)}
                spellCheck={false}
                className="w-full glass-input rounded-xl p-3 text-xs font-mono text-slate-100"
              />
              {pyStdout && (
                <pre className="glass-subpanel rounded-xl p-3 text-xs font-mono text-emerald-300 whitespace-pre-wrap">{pyStdout}</pre>
              )}
              {pyStderr && (
                <pre className="glass-subpanel rounded-xl p-3 text-xs font-mono text-rose-300 whitespace-pre-wrap">{pyStderr}</pre>
              )}
            </div>
          </div>
        )}

        {/* 5. CLOUD AI PLAYGROUNDS (agent_builder, prompt_engineering, model_compare, multi_agent, multimodal_vlm) */}
        {(activeType === 'agent_builder' ||
          activeType === 'prompt_engineering' ||
          activeType === 'model_compare' ||
          activeType === 'multi_agent' ||
          activeType === 'multimodal_vlm') && (
          <div className="space-y-3">
            {activeType === 'multimodal_vlm' && (
              <div className="glass-subpanel rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Uploaded preview" className="w-16 h-16 object-cover rounded-lg border border-[var(--theme-border)] shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-lg border border-dashed border-slate-600 flex items-center justify-center text-slate-500 shrink-0">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-white">Upload an image for real Vision-Language inspection</div>
                    <div className="text-[11px] text-slate-400">PNG, JPEG, or WebP up to 4 MB</div>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-input text-xs font-medium text-white cursor-pointer hover:bg-white/10">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Image</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            )}

            {(activeType === 'prompt_engineering' || activeType === 'model_compare') && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-9">
                  <label className="block text-xs text-slate-400 mb-1">System Instruction</label>
                  <input
                    type="text"
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="md:col-span-3">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Temperature</span>
                    <span className="font-mono text-white tabular-nums">{temperature.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.1}
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer mt-1.5"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {activeType === 'agent_builder'
                  ? 'Agent Goal (try arithmetic or asking about react/mcp/rag/quantization/vllm)'
                  : activeType === 'multi_agent'
                  ? 'Goal for Planner -> Builder -> Critic Multi-Agent Pipeline'
                  : 'User Input Prompt'}
              </label>
              <textarea
                rows={3}
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={runningAi}
                onClick={handleRunCloudPlayground}
                className="theme-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {runningAi ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>{runningAi ? 'Executing Live AI...' : `Run ${activeMeta.label}`}</span>
              </button>
            </div>

            {aiError && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200">
                {aiError}
              </div>
            )}

            {/* Render live outputs per mode */}
            {aiResult && aiResult.mode === 'agent_builder' && (
              <div className="space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Live Execution Trace ({aiResult.steps?.length || 0} steps)
                </div>
                {aiResult.steps?.map((s) => (
                  <div key={s.stepNumber} className="glass-subpanel rounded-xl p-3 space-y-1.5 text-xs">
                    <div className="font-mono text-sky-300">
                      Step {s.stepNumber} · Tool: {s.toolName}({s.toolArgs})
                    </div>
                    <div className="text-slate-300">Thought: {s.thought}</div>
                    <div className="text-emerald-300 font-mono bg-black/25 rounded-lg p-2">
                      Observation: {s.observation}
                    </div>
                  </div>
                ))}
                {aiResult.finalAnswer && (
                  <div className="glass-panel rounded-xl p-4 border border-emerald-500/30">
                    <div className="text-[11px] font-mono uppercase text-emerald-400 mb-1">Final Agent Output</div>
                    <MarkdownRenderer content={aiResult.finalAnswer} />
                  </div>
                )}
              </div>
            )}

            {aiResult && aiResult.mode === 'model_compare' && aiResult.variantA && aiResult.variantB && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glass-subpanel rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs border-b border-[var(--theme-border)] pb-2">
                    <span className="font-semibold text-white">{aiResult.variantA.label}</span>
                    <span className="font-mono text-sky-300 tabular-nums">{aiResult.variantA.latencyMs} ms</span>
                  </div>
                  <MarkdownRenderer content={aiResult.variantA.output} />
                </div>
                <div className="glass-subpanel rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs border-b border-[var(--theme-border)] pb-2">
                    <span className="font-semibold text-white">{aiResult.variantB.label}</span>
                    <span className="font-mono text-violet-300 tabular-nums">{aiResult.variantB.latencyMs} ms</span>
                  </div>
                  {aiResult.variantB.reasoningTrace && (
                    <details className="text-xs text-slate-400 bg-black/20 rounded-lg p-2">
                      <summary className="cursor-pointer font-medium text-slate-300">Reasoning Trace</summary>
                      <p className="mt-1.5 whitespace-pre-wrap">{aiResult.variantB.reasoningTrace}</p>
                    </details>
                  )}
                  <MarkdownRenderer content={aiResult.variantB.output} />
                </div>
              </div>
            )}

            {aiResult && aiResult.mode === 'multi_agent' && aiResult.stages && (
              <div className="space-y-3">
                {aiResult.stages.map((st, idx) => (
                  <div key={idx} className="glass-subpanel rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-2">
                      <span className="text-xs font-semibold text-white">{st.agentRole}</span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">{st.latencyMs} ms</span>
                    </div>
                    <div className="text-xs text-sky-300">{st.summary}</div>
                    <MarkdownRenderer content={st.outputMarkdown} />
                  </div>
                ))}
              </div>
            )}

            {aiResult && (aiResult.mode === 'prompt_engineering' || aiResult.mode === 'multimodal_vlm') && aiResult.output && (
              <div className="glass-subpanel rounded-xl p-4 space-y-3">
                {aiResult.detectedElements && aiResult.detectedElements.length > 0 && (
                  <div className="text-xs text-slate-300">
                    <span className="font-mono text-slate-400 mr-2">Detected:</span>
                    {aiResult.detectedElements.join(' · ')}
                  </div>
                )}
                <MarkdownRenderer content={aiResult.output} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
