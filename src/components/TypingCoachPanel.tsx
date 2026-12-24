import React, { useMemo, useState } from 'react';
import {
  CoachPreferences,
  ResumePracticeDraft,
  SessionDiagnostics,
  TestResultRecord
} from '../types';
import { StorageService } from '../services/storageService';
import { THIRTY_DAY_TRAINING_PLAN } from '../data/trainingPlan';
import { KeyboardErrorHeatmap } from './KeyboardErrorHeatmap';
import { getTodayDateString } from '../utils/dailyChallenge';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  Crosshair,
  Play,
  RotateCcw,
  Target,
  TrendingUp
} from 'lucide-react';

interface TypingCoachPanelProps {
  history: TestResultRecord[];
  latestDiagnostics: SessionDiagnostics | null;
  resumeDraft: ResumePracticeDraft | null;
  onResumeDraft: (draft: ResumePracticeDraft) => void;
  onDiscardDraft: () => void;
  onStartMistakeDrill: () => void;
}

export const TypingCoachPanel: React.FC<TypingCoachPanelProps> = ({
  history,
  latestDiagnostics,
  resumeDraft,
  onResumeDraft,
  onDiscardDraft,
  onStartMistakeDrill
}) => {
  const [prefs, setPrefs] = useState<CoachPreferences>(() =>
    StorageService.getCoachPreferences()
  );
  const [activeWeek, setActiveWeek] = useState<1 | 2 | 3 | 4>(1);

  const todayStr = useMemo(() => getTodayDateString(), []);

  // Compute today's real progress against Daily Goals
  const todayStats = useMemo(() => {
    const todaysTests = history.filter((t) => {
      const d = new Date(t.timestamp);
      const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return s === todayStr;
    });
    const minutesPracticed = Math.round(
      todaysTests.reduce((sum, t) => sum + (t.metrics.elapsedSeconds || t.durationSeconds), 0) / 60
    );
    return {
      testsDone: todaysTests.length,
      minutesPracticed
    };
  }, [history, todayStr]);

  // Accuracy improvement benchmark: recent 3 vs earlier average
  const accuracyBenchmark = useMemo(() => {
    if (history.length === 0) return null;
    const recent = history.slice(0, 3);
    const older = history.slice(3, 10);
    const recentAvg = Number(
      (recent.reduce((s, t) => s + t.metrics.accuracy, 0) / recent.length).toFixed(1)
    );
    const olderAvg =
      older.length > 0
        ? Number((older.reduce((s, t) => s + t.metrics.accuracy, 0) / older.length).toFixed(1))
        : null;
    const delta = olderAvg !== null ? Number((recentAvg - olderAvg).toFixed(1)) : null;
    const gapToTarget = Number((prefs.targetAccuracy - recentAvg).toFixed(1));
    return { recentAvg, olderAvg, delta, gapToTarget };
  }, [history, prefs.targetAccuracy]);

  const updatePref = <K extends keyof CoachPreferences>(key: K, value: CoachPreferences[K]) => {
    const next: CoachPreferences = { ...prefs, [key]: value };
    setPrefs(next);
    StorageService.saveCoachPreferences(next);
  };

  const togglePlanDay = (day: number) => {
    const exists = prefs.completedPlanDays.includes(day);
    const completedPlanDays = exists
      ? prefs.completedPlanDays.filter((d) => d !== day)
      : [...prefs.completedPlanDays, day].sort((a, b) => a - b);
    updatePref('completedPlanDays', completedPlanDays);
  };

  const weekDays = useMemo(
    () => THIRTY_DAY_TRAINING_PLAN.filter((d) => d.week === activeWeek),
    [activeWeek]
  );

  const minutesPct = Math.min(100, Math.round((todayStats.minutesPracticed / prefs.dailyGoalMinutes) * 100));
  const testsPct = Math.min(100, Math.round((todayStats.testsDone / prefs.dailyGoalTests) * 100));
  const planPct = Math.round((prefs.completedPlanDays.length / 30) * 100);

  return (
    <section id="typing-coach-panel" className="space-y-6">
      {/* Resume Practice Banner (if an unfinished session draft exists) */}
      {resumeDraft && (
        <div
          id="resume-practice-card"
          className="rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-300 dark:border-blue-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-300">
              Unfinished Practice Draft Saved Locally
            </span>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Resume: {resumeDraft.passageTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {resumeDraft.language.toUpperCase()} • {resumeDraft.typedText.trim().split(/\s+/).length} words typed •{' '}
              {Math.floor(resumeDraft.elapsedSeconds / 60)}m {resumeDraft.elapsedSeconds % 60}s elapsed
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="resume-practice-btn"
              type="button"
              onClick={() => onResumeDraft(resumeDraft)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Resume Practice</span>
            </button>
            <button
              id="discard-draft-btn"
              type="button"
              onClick={onDiscardDraft}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>
          </div>
        </div>
      )}

      {/* Daily Goals & Accuracy Benchmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Daily Practice Goals
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-500">Saved locally</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400 font-semibold">Minutes / day</span>
              <input
                id="coach-goal-minutes"
                type="number"
                min={5}
                max={180}
                value={prefs.dailyGoalMinutes}
                onChange={(e) => updatePref('dailyGoalMinutes', Math.max(5, Math.min(180, Number(e.target.value) || 15)))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-bold text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400 font-semibold">Tests / day</span>
              <input
                id="coach-goal-tests"
                type="number"
                min={1}
                max={20}
                value={prefs.dailyGoalTests}
                onChange={(e) => updatePref('dailyGoalTests', Math.max(1, Math.min(20, Number(e.target.value) || 2)))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-bold text-slate-900 dark:text-white"
              />
            </label>
          </div>

          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold tabular-nums">
                <span>Today&apos;s Minutes</span>
                <span className="text-blue-600 dark:text-blue-400">
                  {todayStats.minutesPracticed} / {prefs.dailyGoalMinutes} min ({minutesPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-blue-600 transition-all" style={{ width: `${minutesPct}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold tabular-nums">
                <span>Today&apos;s Tests</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {todayStats.testsDone} / {prefs.dailyGoalTests} tests ({testsPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${testsPct}%` }} />
              </div>
            </div>
          </div>

          {accuracyBenchmark && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span>
                  Recent Accuracy: <strong>{accuracyBenchmark.recentAvg}%</strong>
                </span>
              </div>
              <span className="font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                {accuracyBenchmark.delta !== null
                  ? `${accuracyBenchmark.delta >= 0 ? '+' : ''}${accuracyBenchmark.delta}% vs earlier avg`
                  : accuracyBenchmark.gapToTarget > 0
                    ? `${accuracyBenchmark.gapToTarget}% to ${prefs.targetAccuracy}% goal`
                    : `Target ${prefs.targetAccuracy}% reached`}
              </span>
            </div>
          )}
        </div>

        {/* Keyboard Error Heatmap & Mistake-Specific Drill */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Crosshair className="w-5 h-5 text-rose-500" />
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Weak Keys &amp; Heatmap
              </h2>
            </div>
            {latestDiagnostics && latestDiagnostics.weakWords.length > 0 && (
              <button
                id="coach-mistake-drill-btn"
                type="button"
                onClick={onStartMistakeDrill}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Practice Weak Words
              </button>
            )}
          </div>

          <KeyboardErrorHeatmap weakKeys={latestDiagnostics?.weakKeys || []} />

          {(!latestDiagnostics || latestDiagnostics.weakKeys.length === 0) && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete a typing test to illuminate your personal error heatmap and generate mistake-specific drills.
            </p>
          )}
        </div>
      </div>

      {/* 30-Day Training Plan */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                30-Day Exam Typing Training Plan
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {prefs.completedPlanDays.length} / 30 days completed ({planPct}%) • Stored privately in your browser
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {([1, 2, 3, 4] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setActiveWeek(w)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeWeek === w
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Week {w}
              </button>
            ))}
          </div>
        </div>

        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${planPct}%` }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {weekDays.map((item) => {
            const done = prefs.completedPlanDays.includes(item.day);
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => togglePlanDay(item.day)}
                className={`text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                  done
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <span>Day {item.day}: {item.title}</span>
                    <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                      {item.durationMinutes}m • {item.targetAccuracy}%+
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.focus}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
