import React, { useState } from 'react';
import { ArrowRight, BookOpen, BrainCircuit, Code2, Cpu, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';

export const AuthGate: React.FC = () => {
  const { signInWithGoogle } = useAcademy();
  const [signingIn, setSigningIn] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-strong)] flex flex-col justify-between relative overflow-hidden">
      {/* Subtle atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at top right, color-mix(in srgb, var(--theme-accent) 14%, transparent), transparent 48%), radial-gradient(ellipse at bottom left, color-mix(in srgb, var(--theme-secondary) 12%, transparent), transparent 50%)',
        }}
      />

      <header className="relative z-10 border-b border-slate-800/70 bg-[var(--theme-glass-bg)] backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-semibold text-white tracking-tight">
                AI Engineer Academy
              </span>
              <span className="hidden sm:inline text-xs text-slate-400 ml-3">
                Personal AI Learning OS
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {signingIn ? 'Connecting...' : 'Sign in with Google'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center py-12 px-6">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">
              8-Phase Mastery · Zero-to-Production Curriculum
            </p>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-white leading-[1.1] tracking-tight">
              Your private AI research lab and engineering academy.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              Master Python, Machine Learning, Deep Learning, Transformers, Prompt Engineering, RAG,
              Fine-Tuning, AI Agents, and Production Deployment inside one structured workspace with
              persistent memory, spaced repetition, and an adaptive AI Tutor.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <div className="glass-panel rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-sky-400 text-sm font-semibold">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  33 Complete Preloaded Lessons
                </div>
                <p className="text-xs text-slate-400">
                  Analogies, line-by-line code walkthroughs, exercises, and curated docs.
                </p>
              </div>
              <div className="glass-panel rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-violet-400 text-sm font-semibold">
                  <BrainCircuit className="w-4 h-4 shrink-0" />
                  Persistent Tutor Memory
                </div>
                <p className="text-xs text-slate-400">
                  Remembers weak topics, preferred explanation style, and study goals.
                </p>
              </div>
              <div className="glass-panel rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-cyan-400 text-sm font-semibold">
                  <Code2 className="w-4 h-4 shrink-0" />
                  Coding Lab & Training Center
                </div>
                <p className="text-xs text-slate-400">
                  33 Python challenges with AI code analysis plus adaptive multi-mode exams.
                </p>
              </div>
              <div className="glass-panel rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                  <Layers className="w-4 h-4 shrink-0" />
                  22 Guided Portfolio Projects
                </div>
                <p className="text-xs text-slate-400">
                  Architecture specs, step checklists, starter code, and verification tests.
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-all shadow-lg shadow-sky-500/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {signingIn ? 'Opening Google Sign-In...' : 'Launch Learning OS'}
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                Progress synced privately to your Firebase workspace
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="glass-panel-elevated rounded-2xl overflow-hidden border border-slate-800">
              <div className="relative aspect-video bg-slate-900">
                {!imgError ? (
                  <img
                    src="/src/assets/images/academy_hero_lab_1796136798766.jpg"
                    alt="AI Engineer Academy workstation laboratory"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-sky-950/40 p-8 text-center">
                    <Cpu className="w-12 h-12 text-sky-400 mb-3" />
                    <p className="text-sm font-semibold text-white">AI Engineer Workstation</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Curriculum · Coding Lab · Tutor · Skill Map
                    </p>
                  </div>
                )}
              </div>
              <div className="p-5 grid grid-cols-3 gap-4 border-t border-slate-800/80 text-center">
                <div>
                  <div className="text-xl font-display font-bold text-white tabular-nums">8</div>
                  <div className="text-xs text-slate-400 mt-0.5">Learning Phases</div>
                </div>
                <div>
                  <div className="text-xl font-display font-bold text-sky-400 tabular-nums">16</div>
                  <div className="text-xs text-slate-400 mt-0.5">Tracked AI Skills</div>
                </div>
                <div>
                  <div className="text-xl font-display font-bold text-violet-400 tabular-nums">22</div>
                  <div className="text-xs text-slate-400 mt-0.5">Capstone Projects</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-slate-800/60 py-4 px-6 text-center text-xs text-slate-500">
        AI Engineer Academy · Built for deep structured engineering mastery
      </footer>
    </div>
  );
};
