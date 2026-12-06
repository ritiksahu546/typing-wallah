import React from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Clock,
  Award,
  FileText,
  Table2,
} from 'lucide-react';
import { EfficiencyEvaluationResult } from '../../engine/efficiencyEvaluator';
import { EfficiencyMode, EfficiencyPaper } from '../../data/efficiencyPapers';

interface EfficiencyResultSummaryProps {
  paper: EfficiencyPaper;
  mode: EfficiencyMode;
  result: EfficiencyEvaluationResult;
  elapsedSeconds: number;
  onRetry: () => void;
  onSwitchMode: (mode: EfficiencyMode) => void;
  onBackToHub: () => void;
  nextPaper?: EfficiencyPaper | null;
  onOpenNextPaper?: (paper: EfficiencyPaper) => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export const EfficiencyResultSummary: React.FC<EfficiencyResultSummaryProps> = ({
  paper,
  mode,
  result,
  elapsedSeconds,
  onRetry,
  onSwitchMode,
  onBackToHub,
  nextPaper,
  onOpenNextPaper,
}) => {
  const passedTasks = result.taskResults.filter((t) => t.status === 'passed').length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="rounded-xl bg-[#18191d] border border-slate-800 overflow-hidden shadow-xl">
        {/* Header Summary */}
        <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
              {paper.kind === 'word' ? (
                <FileText className="w-3.5 h-3.5 text-sky-400" />
              ) : (
                <Table2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span className="uppercase tracking-wider font-semibold">
                {paper.kind === 'word' ? 'MS Word Efficiency' : 'MS Excel Efficiency'} • Paper #{paper.paperNumber}
              </span>
              <span className="text-slate-600">|</span>
              <span className="uppercase font-semibold text-slate-300">
                {mode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">{paper.title}</h2>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-semibold self-start sm:self-center ${
              result.passed
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {result.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400" />
            )}
            <span>
              {result.passed ? 'QUALIFIED' : 'NEEDS PRACTICE'} ({result.passThresholdPercent}% cutoff)
            </span>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800 border-b border-slate-800 bg-[#121316]">
          <div className="p-5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Marks Scored</div>
            <div className="mt-1 text-2xl font-bold text-white tabular-nums">
              {result.totalMarks}{' '}
              <span className="text-sm font-normal text-slate-500">/ {result.maxMarks}</span>
            </div>
          </div>
          <div className="p-5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Percentage</div>
            <div className="mt-1 text-2xl font-bold text-amber-400 tabular-nums">{result.percentage}%</div>
          </div>
          <div className="p-5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Tasks Completed</div>
            <div className="mt-1 text-2xl font-bold text-white tabular-nums">
              {passedTasks}{' '}
              <span className="text-sm font-normal text-slate-500">/ {result.taskResults.length}</span>
            </div>
          </div>
          <div className="p-5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
              <Clock className="w-3 h-3" /> Time Taken
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-200 tabular-nums">
              {formatDuration(elapsedSeconds)}
            </div>
          </div>
        </div>

        {/* Task-wise Marks Breakdown */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              Task-Wise Marks Breakdown
            </h3>
            <span className="text-xs text-slate-400 tabular-nums">
              {result.taskResults.length} evaluated tasks
            </span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#121316] text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <th className="py-3 px-4 font-semibold">Task</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Marks</th>
                  <th className="py-3 px-4 font-semibold">Evaluation Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {result.taskResults.map((task, idx) => (
                  <tr key={task.taskId} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-slate-100">
                        {idx + 1}. {task.title}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 max-w-md">{task.instruction}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      {task.status === 'passed' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Full Marks
                        </span>
                      )}
                      {task.status === 'partial' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                          <AlertCircle className="w-3.5 h-3.5" /> Partial
                        </span>
                      )}
                      {task.status === 'failed' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums font-semibold text-slate-100 whitespace-nowrap">
                      {task.earnedMarks} / {task.maxMarks}
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs text-slate-300">
                      {task.feedback}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#121316] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-300 bg-[#18191d] border border-slate-700 hover:border-slate-500 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Papers
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retry Paper
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode(mode === 'exam' ? 'practice' : 'exam')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              Try in {mode === 'exam' ? 'Practice Mode' : 'Exam Mode'}
            </button>
          </div>

          {nextPaper && onOpenNextPaper && (
            <button
              type="button"
              onClick={() => onOpenNextPaper(nextPaper)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              <span>
                Next: {nextPaper.kind === 'word' ? 'Word' : 'Excel'} #{nextPaper.paperNumber}
                {nextPaper.tier === 'pro' ? ' (Pro)' : ''}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
