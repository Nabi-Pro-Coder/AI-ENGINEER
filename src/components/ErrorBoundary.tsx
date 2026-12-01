import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  firestoreDetails: { operationType?: string; path?: string; error?: string } | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '', firestoreDetails: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let parsed: { operationType?: string; path?: string; error?: string } | null = null;
    try {
      const candidate = JSON.parse(error.message);
      if (candidate && typeof candidate === 'object' && 'operationType' in candidate) {
        parsed = candidate;
      }
    } catch {
      // Standard non-JSON error
    }
    return {
      hasError: true,
      errorMessage: parsed?.error || error.message || 'An unexpected application error occurred.',
      firestoreDetails: parsed,
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-strong)] flex items-center justify-center p-6">
          <div className="max-w-lg w-full glass-panel-elevated rounded-2xl p-7 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg font-semibold text-white">Academy Workspace Interrupted</h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {this.state.firestoreDetails
                    ? 'A database permission or connectivity check failed while syncing your learning profile.'
                    : 'Something went wrong while rendering this view.'}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 text-xs font-mono text-rose-300 break-words space-y-1">
              {this.state.firestoreDetails && (
                <div className="text-slate-400">
                  Operation: {this.state.firestoreDetails.operationType} · Path:{' '}
                  {this.state.firestoreDetails.path || 'unknown'}
                </div>
              )}
              <div>{this.state.errorMessage}</div>
            </div>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Learning OS
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
