import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  Check,
  Pencil,
  Plus,
  Save,
  Settings as SettingsIcon,
  Trash2,
  X,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { ExplanationStyle, LearningLevel } from '../types/academy';
import { ThemeSettingsPanel } from '../components/ThemeSettingsPanel';

type MemoryListField =
  | 'weakTopics'
  | 'strongTopics'
  | 'codingWeaknesses'
  | 'confidenceNotes'
  | 'topicAssessments'
  | 'recentDoubts'
  | 'recentMistakes';

interface MemoryBucketConfig {
  field: MemoryListField;
  label: string;
  placeholder: string;
  accentClass: string;
  emptyText: string;
}

const MEMORY_BUCKETS: MemoryBucketConfig[] = [
  {
    field: 'weakTopics',
    label: 'Struggling & Weak Topics',
    placeholder: 'e.g., Backpropagation chain rule',
    accentClass: 'bg-amber-500/10 border-amber-500/25 text-amber-200',
    emptyText: 'No weak topics stored.',
  },
  {
    field: 'strongTopics',
    label: 'Strong & Mastered Topics',
    placeholder: 'e.g., Python dictionaries & list comprehensions',
    accentClass: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200',
    emptyText: 'No strong topics recorded yet.',
  },
  {
    field: 'codingWeaknesses',
    label: 'Coding & Debugging Weaknesses',
    placeholder: 'e.g., Off-by-one loop bounds or missing base cases',
    accentClass: 'bg-rose-500/10 border-rose-500/25 text-rose-200',
    emptyText: 'No recurring coding weaknesses logged.',
  },
  {
    field: 'confidenceNotes',
    label: 'Confidence & Learning Preferences Notes',
    placeholder: 'e.g., Prefer visual tensor shape traces before math',
    accentClass: 'bg-sky-500/10 border-sky-500/25 text-sky-200',
    emptyText: 'No confidence notes saved.',
  },
  {
    field: 'topicAssessments',
    label: 'Per-Topic Understanding Assessments',
    placeholder: 'e.g., Attention & Q/K/V: Developing',
    accentClass: 'bg-violet-500/10 border-violet-500/25 text-violet-200',
    emptyText: 'No per-topic assessments recorded yet.',
  },
];

export const SettingsView: React.FC = () => {
  const {
    learnerMemory,
    updateMemoryProfile,
    clearTutorHistory,
    resetProgress,
  } = useAcademy();

  const [preferredName, setPreferredName] = useState(learnerMemory?.preferredName || 'Student');
  const [learningLevel, setLearningLevel] = useState<LearningLevel>(
    learnerMemory?.learningLevel || 'absolute_beginner'
  );
  const [explanationStyle, setExplanationStyle] = useState<ExplanationStyle>(
    learnerMemory?.explanationStyle || 'simple_analogies'
  );
  const [currentGoal, setCurrentGoal] = useState(learnerMemory?.currentGoal || '');
  const [dailyTarget, setDailyTarget] = useState(learnerMemory?.dailyStudyTargetMinutes || 45);
  const [saving, setSaving] = useState(false);

  // Memory Center CRUD state
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});
  const [editingTarget, setEditingTarget] = useState<{
    field: MemoryListField;
    index: number;
    value: string;
  } | null>(null);

  const [confirmAction, setConfirmAction] = useState<'history' | 'reset' | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    if (!learnerMemory) return;
    setPreferredName(learnerMemory.preferredName || 'Student');
    setLearningLevel(learnerMemory.learningLevel || 'absolute_beginner');
    setExplanationStyle(learnerMemory.explanationStyle || 'simple_analogies');
    setCurrentGoal(learnerMemory.currentGoal || '');
    setDailyTarget(learnerMemory.dailyStudyTargetMinutes || 45);
  }, [learnerMemory]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMemoryProfile({
        preferredName: preferredName.trim() || 'Student',
        learningLevel,
        explanationStyle,
        currentGoal: currentGoal.trim(),
        dailyStudyTargetMinutes: Number(dailyTarget) || 45,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddMemoryItem = async (field: MemoryListField) => {
    const val = (draftInputs[field] || '').trim();
    if (!val) return;
    const current = learnerMemory?.[field] || [];
    if (current.includes(val)) return;
    await updateMemoryProfile({
      [field]: [...current, val].slice(0, 30),
    });
    setDraftInputs((prev) => ({ ...prev, [field]: '' }));
  };

  const handleRemoveMemoryItem = async (field: MemoryListField, index: number) => {
    const current = learnerMemory?.[field] || [];
    await updateMemoryProfile({
      [field]: current.filter((_, i) => i !== index),
    });
  };

  const handleSaveEditMemoryItem = async () => {
    if (!editingTarget) return;
    const trimmed = editingTarget.value.trim();
    if (!trimmed) return;
    const current = [...(learnerMemory?.[editingTarget.field] || [])];
    current[editingTarget.index] = trimmed;
    await updateMemoryProfile({
      [editingTarget.field]: current,
    });
    setEditingTarget(null);
  };

  const handleClearBucket = async (field: MemoryListField) => {
    await updateMemoryProfile({ [field]: [] });
  };

  const handleConfirmDanger = async () => {
    if (!confirmAction) return;
    setConfirmBusy(true);
    try {
      if (confirmAction === 'history') {
        await clearTutorHistory();
      } else {
        await resetProgress();
      }
      setConfirmAction(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="glass-panel-elevated rounded-2xl p-6">
        <h1 className="text-xl font-display font-bold text-white flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-sky-400" />
          Appearance, Memory Center &amp; Academy Settings
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Customize your visual theme and appearance mode, and view, add, edit, or delete
          everything your AI Tutor remembers about your learning.
        </p>
      </div>

      {/* Appearance & Multi-Theme Studio */}
      <ThemeSettingsPanel />

      {/* Learner Profile Form */}
      <form onSubmit={handleSaveProfile} className="glass-panel rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-display font-semibold text-white">
          Student Profile & Teaching Style
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">Preferred Name</label>
            <input
              type="text"
              value={preferredName}
              onChange={(e) => setPreferredName(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">Daily Study Target (Minutes)</label>
            <input
              type="number"
              min={5}
              max={480}
              value={dailyTarget}
              onChange={(e) => setDailyTarget(Number(e.target.value))}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">Current Knowledge Level</label>
            <select
              value={learningLevel}
              onChange={(e) => setLearningLevel(e.target.value as LearningLevel)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
            >
              <option value="absolute_beginner">Absolute Beginner</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">Preferred Tutor Explanation Style</label>
            <select
              value={explanationStyle}
              onChange={(e) => setExplanationStyle(e.target.value as ExplanationStyle)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
            >
              <option value="simple_analogies">Simple & Analogy-First</option>
              <option value="balanced">Balanced (Intuition + Engineering)</option>
              <option value="technical_first">Technical & Formal First</option>
              <option value="code_heavy">Code-Heavy Examples</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-slate-400">Learning Goal</label>
          <textarea
            rows={2}
            value={currentGoal}
            onChange={(e) => setCurrentGoal(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-sm text-white"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {/* Memory Center CRUD Workspace */}
      <div className="glass-panel rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-violet-400" />
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                Memory Center (Retrieved Before Every AI Answer)
              </h2>
              <p className="text-xs text-slate-400">
                Add, edit, or delete structured memories. The AI never invents memories outside this
                record.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MEMORY_BUCKETS.map((bucket) => {
            const items = learnerMemory?.[bucket.field] || [];
            return (
              <div
                key={bucket.field}
                className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{bucket.label}</span>
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {items.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draftInputs[bucket.field] || ''}
                    onChange={(e) =>
                      setDraftInputs((prev) => ({ ...prev, [bucket.field]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddMemoryItem(bucket.field);
                      }
                    }}
                    placeholder={bucket.placeholder}
                    className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddMemoryItem(bucket.field)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                {items.length === 0 ? (
                  <p className="text-xs text-slate-500">{bucket.emptyText}</p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {items.map((item, idx) => {
                      const isEditing =
                        editingTarget?.field === bucket.field && editingTarget.index === idx;
                      return (
                        <div
                          key={`${bucket.field}-${idx}`}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${bucket.accentClass}`}
                        >
                          {isEditing ? (
                            <div className="flex items-center gap-1.5 flex-1">
                              <input
                                type="text"
                                value={editingTarget.value}
                                onChange={(e) =>
                                  setEditingTarget({
                                    ...editingTarget,
                                    value: e.target.value,
                                  })
                                }
                                className="flex-1 rounded bg-slate-950 border border-slate-700 px-2 py-1 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={handleSaveEditMemoryItem}
                                className="text-emerald-300 hover:text-white cursor-pointer"
                                aria-label="Save edit"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingTarget(null)}
                                className="text-slate-400 hover:text-white cursor-pointer"
                                aria-label="Cancel edit"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="truncate">{item}</span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingTarget({ field: bucket.field, index: idx, value: item })
                                  }
                                  className="opacity-70 hover:opacity-100 cursor-pointer"
                                  aria-label={`Edit ${item}`}
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMemoryItem(bucket.field, idx)}
                                  className="opacity-70 hover:opacity-100 cursor-pointer"
                                  aria-label={`Remove ${item}`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Recent Doubts & Recent Mistakes Logs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-800/80">
          {(
            [
              {
                field: 'recentDoubts' as const,
                title: 'Recent Doubts Logged by Tutor',
                empty: 'No recent doubts stored.',
              },
              {
                field: 'recentMistakes' as const,
                title: 'Previous Mistakes & Misconceptions',
                empty: 'No recent mistakes logged.',
              },
            ] as const
          ).map((log) => {
            const entries = learnerMemory?.[log.field] || [];
            return (
              <div key={log.field} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    {log.title}
                  </span>
                  {entries.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleClearBucket(log.field)}
                      className="text-[11px] text-rose-300 hover:text-rose-200 cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                {entries.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {entries.map((d, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/70 border border-slate-800 px-3 py-1.5"
                      >
                        <span className="truncate">{d}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMemoryItem(log.field, i)}
                          className="text-slate-400 hover:text-white shrink-0 cursor-pointer"
                          aria-label={`Remove ${d}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">{log.empty}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Data Reset Controls */}
      <div className="glass-panel rounded-2xl p-6 space-y-4 border border-rose-500/20">
        <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          History & Progress Management
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('history')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear AI Tutor Chat History
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-xs font-semibold text-rose-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Reset All Curriculum Progress
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="max-w-md w-full glass-panel-elevated rounded-2xl p-6 space-y-4 border border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-display font-bold text-white">
              {confirmAction === 'history'
                ? 'Clear AI Tutor History?'
                : 'Reset All Learning Progress?'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {confirmAction === 'history'
                ? 'This deletes all saved AI Tutor conversation threads and recent doubt summaries. Your personal Notes and Lesson Progress remain intact.'
                : 'This resets lesson completions, quiz attempts, coding solutions, project steps, and your spaced-repetition queue back to zero.'}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={handleConfirmDanger}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-50 text-white font-semibold text-xs cursor-pointer"
              >
                {confirmBusy ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
