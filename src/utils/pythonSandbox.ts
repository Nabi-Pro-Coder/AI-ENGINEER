export type SandboxLanguage = 'python' | 'javascript' | 'sql';

export interface SandboxTestCase {
  input: string;
  expected: string;
}

export interface SandboxTestOutcome {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export interface SandboxExecutionResult {
  supported: boolean;
  runtimeLabel: string;
  success: boolean;
  stdout: string;
  stderr: string;
  durationMs: number;
  timedOut: boolean;
  testOutcomes: SandboxTestOutcome[];
  notice?: string;
}

const PYODIDE_WORKER_SOURCE = `
let pyodideInstance = null;

async function ensurePyodide() {
  if (pyodideInstance) return pyodideInstance;
  const mod = await import('https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.mjs');
  pyodideInstance = await mod.loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/'
  });
  return pyodideInstance;
}

self.onmessage = async (event) => {
  const { id, code, stdinText, testCases } = event.data;
  const start = performance.now();
  try {
    const pyodide = await ensurePyodide();
    const stdoutLines = [];
    const stderrLines = [];
    const stdinQueue = String(stdinText || '').split('\\n');
    let stdinIdx = 0;

    pyodide.setStdout({
      batched: (msg) => stdoutLines.push(msg),
    });
    pyodide.setStderr({
      batched: (msg) => stderrLines.push(msg),
    });
    pyodide.setStdin({
      stdin: () => {
        if (stdinIdx < stdinQueue.length) {
          return stdinQueue[stdinIdx++] + '\\n';
        }
        return '';
      },
    });

    await pyodide.runPythonAsync(code);

    const testOutcomes = [];
    if (Array.isArray(testCases) && testCases.length > 0) {
      for (const tc of testCases) {
        const inputStr = String(tc.input || '').trim();
        const expectedStr = String(tc.expected || '').trim();
        try {
          // If input looks like a Python call or expression, evaluate it; otherwise compare stdout
          const looksLikeExpr = /^[a-zA-Z_][a-zA-Z0-9_]*\\s*\\(.*\\)$/.test(inputStr);
          let actual = '';
          if (looksLikeExpr) {
            const val = await pyodide.runPythonAsync('repr(' + inputStr + ') if not isinstance(' + inputStr + ', str) else ' + inputStr);
            actual = String(val ?? '').trim();
          } else {
            actual = stdoutLines.join('\\n').trim();
          }
          const passed =
            actual === expectedStr ||
            actual.toLowerCase() === expectedStr.toLowerCase() ||
            actual.replace(/\\s+/g, '') === expectedStr.replace(/\\s+/g, '');
          testOutcomes.push({
            input: inputStr,
            expected: expectedStr,
            actual,
            passed,
          });
        } catch (tcErr) {
          testOutcomes.push({
            input: inputStr,
            expected: expectedStr,
            actual: 'Error: ' + (tcErr && tcErr.message ? tcErr.message : String(tcErr)),
            passed: false,
          });
        }
      }
    }

    self.postMessage({
      id,
      ok: true,
      stdout: stdoutLines.join('\\n'),
      stderr: stderrLines.join('\\n'),
      durationMs: Math.round(performance.now() - start),
      testOutcomes,
    });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      stdout: '',
      stderr: err && err.message ? err.message : String(err),
      durationMs: Math.round(performance.now() - start),
      testOutcomes: [],
    });
  }
};
`;

const JS_WORKER_SOURCE = `
self.onmessage = async (event) => {
  const { id, code } = event.data;
  const start = performance.now();
  const logs = [];
  const origLog = console.log;
  const origErr = console.error;
  console.log = (...args) => logs.push(args.map((a) => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
  console.error = (...args) => logs.push('[stderr] ' + args.map(String).join(' '));
  try {
    const fn = new Function(code);
    const res = fn();
    if (res !== undefined) logs.push(String(res));
    self.postMessage({
      id,
      ok: true,
      stdout: logs.join('\\n'),
      stderr: '',
      durationMs: Math.round(performance.now() - start),
      testOutcomes: [],
    });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      stdout: logs.join('\\n'),
      stderr: err && err.message ? err.message : String(err),
      durationMs: Math.round(performance.now() - start),
      testOutcomes: [],
    });
  } finally {
    console.log = origLog;
    console.error = origErr;
  }
};
`;

let activePyWorker: Worker | null = null;
let activePyWorkerUrl: string | null = null;

function getPyodideWorker(): Worker {
  if (activePyWorker) return activePyWorker;
  const blob = new Blob([PYODIDE_WORKER_SOURCE], { type: 'application/javascript' });
  activePyWorkerUrl = URL.createObjectURL(blob);
  activePyWorker = new Worker(activePyWorkerUrl, { type: 'module' });
  return activePyWorker;
}

function resetPyodideWorker() {
  if (activePyWorker) {
    activePyWorker.terminate();
    activePyWorker = null;
  }
  if (activePyWorkerUrl) {
    URL.revokeObjectURL(activePyWorkerUrl);
    activePyWorkerUrl = null;
  }
}

export async function runCodeInSandbox(params: {
  language: SandboxLanguage;
  code: string;
  stdin?: string;
  testCases?: SandboxTestCase[];
  timeoutMs?: number;
}): Promise<SandboxExecutionResult> {
  const { language, code, stdin = '', testCases = [], timeoutMs = 15000 } = params;

  if (language === 'sql') {
    return {
      supported: false,
      runtimeLabel: 'SQL Runtime Adapter',
      success: false,
      stdout: '',
      stderr: '',
      durationMs: 0,
      timedOut: false,
      testOutcomes: [],
      notice:
        'Browser SQL execution adapter is not bundled in this offline sandbox yet. Switch to Python (Pyodide WebAssembly) or JavaScript for live execution, or use the AI Debugging Lab tab for static SQL query analysis.',
    };
  }

  if (language === 'javascript') {
    return new Promise((resolve) => {
      const blob = new Blob([JS_WORKER_SOURCE], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      const id = Math.random().toString(36).slice(2);
      const timer = window.setTimeout(() => {
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({
          supported: true,
          runtimeLabel: 'Isolated Web Worker (JS)',
          success: false,
          stdout: '',
          stderr: `Execution timed out after ${Math.round(timeoutMs / 1000)}s (possible infinite loop).`,
          durationMs: timeoutMs,
          timedOut: true,
          testOutcomes: [],
        });
      }, timeoutMs);

      worker.onmessage = (e) => {
        window.clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({
          supported: true,
          runtimeLabel: 'Isolated Web Worker (JS)',
          success: Boolean(e.data.ok),
          stdout: e.data.stdout || '',
          stderr: e.data.stderr || '',
          durationMs: e.data.durationMs || 0,
          timedOut: false,
          testOutcomes: [],
        });
      };

      worker.onerror = (err) => {
        window.clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({
          supported: true,
          runtimeLabel: 'Isolated Web Worker (JS)',
          success: false,
          stdout: '',
          stderr: err.message || 'Worker execution failed.',
          durationMs: 0,
          timedOut: false,
          testOutcomes: [],
        });
      };

      worker.postMessage({ id, code });
    });
  }

  // Python 3 via Pyodide WebAssembly Worker
  return new Promise((resolve) => {
    const worker = getPyodideWorker();
    const id = Math.random().toString(36).slice(2);

    const timer = window.setTimeout(() => {
      resetPyodideWorker();
      resolve({
        supported: true,
        runtimeLabel: 'Pyodide Python 3 WebAssembly Worker',
        success: false,
        stdout: '',
        stderr: `Execution timed out after ${Math.round(timeoutMs / 1000)}s and the sandbox worker was terminated safely.`,
        durationMs: timeoutMs,
        timedOut: true,
        testOutcomes: [],
      });
    }, timeoutMs);

    const handleMessage = (e: MessageEvent) => {
      if (e.data?.id !== id) return;
      window.clearTimeout(timer);
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);

      const stderrText = String(e.data.stderr || '');
      const failedLoad = stderrText.includes('Failed to fetch') || stderrText.includes('import');

      resolve({
        supported: true,
        runtimeLabel: 'Pyodide Python 3 WebAssembly Worker',
        success: Boolean(e.data.ok),
        stdout: e.data.stdout || '',
        stderr: stderrText,
        durationMs: e.data.durationMs || 0,
        timedOut: false,
        testOutcomes: Array.isArray(e.data.testOutcomes) ? e.data.testOutcomes : [],
        notice: failedLoad
          ? 'Could not download Pyodide Python WebAssembly runtime (network or CSP blocked). Check internet access or use the AI Debugging Lab static analyzer.'
          : undefined,
      });
    };

    const handleError = (err: ErrorEvent) => {
      window.clearTimeout(timer);
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
      resetPyodideWorker();
      resolve({
        supported: false,
        runtimeLabel: 'Pyodide Python 3 WebAssembly Worker',
        success: false,
        stdout: '',
        stderr: err.message || 'Pyodide worker failed to initialize.',
        durationMs: 0,
        timedOut: false,
        testOutcomes: [],
        notice:
          'Pyodide WebAssembly runtime failed to load in this browser context. You can still use the AI Debugging Lab & Code Review tools.',
      });
    };

    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);
    worker.postMessage({ id, code, stdinText: stdin, testCases });
  });
}
