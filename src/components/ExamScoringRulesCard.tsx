import React from 'react';
import {
  ShieldCheck,
  Info,
  Delete,
  Gauge,
  AlertCircle,
  Calculator,
  Award,
} from 'lucide-react';
import { ExamScoringRuleSpec, RuleSourceType } from '../data/examScoringRules';

interface ExamScoringRulesCardProps {
  examName: string;
  rule: ExamScoringRuleSpec;
}

const SourceTag: React.FC<{ source?: RuleSourceType }> = ({ source }) => {
  if (source === 'official') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
        <ShieldCheck className="w-3 h-3" /> Official Rule
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
      <Info className="w-3 h-3" /> Site Standard Rule
    </span>
  );
};

export const ExamScoringRulesCard: React.FC<ExamScoringRulesCardProps> = ({
  examName,
  rule,
}) => {
  return (
    <section
      aria-label={`${examName} Scoring & Evaluation Rules`}
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            {examName} Scoring &amp; Evaluation Rules
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Source: {rule.sourceReference}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <SourceTag source={rule.overallRuleSource} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
        {/* Net WPM & Qualifying Formula */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5 text-blue-600" />
              Net WPM &amp; Cutoff Formula
            </span>
            <SourceTag source={rule.netWpmSource} />
          </div>
          <p className="text-slate-700 leading-relaxed">{rule.netWpmFormula}</p>
          <p className="text-slate-500 leading-relaxed">{rule.qualifyingSummary}</p>
        </div>

        {/* Backspace & KDPH Policy */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Delete className="w-3.5 h-3.5 text-indigo-600" />
                Backspace Policy:{' '}
                <span className={rule.backspaceAllowed ? 'text-emerald-700' : 'text-rose-700'}>
                  {rule.backspaceAllowed ? 'Allowed' : 'Disabled in Exam Mode'}
                </span>
              </span>
              <SourceTag source={rule.backspaceSource} />
            </div>
            <p className="text-slate-600 leading-relaxed">{rule.backspaceSummary}</p>
          </div>

          {rule.usesKdph && rule.kdphSummary && (
            <div className="pt-2 border-t border-slate-200/80 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-purple-600" />
                  KDPH Benchmark (Key Depressions / Hr)
                </span>
                <SourceTag source={rule.kdphSource ?? rule.overallRuleSource} />
              </div>
              <p className="text-slate-600 leading-relaxed tabular-nums">{rule.kdphSummary}</p>
            </div>
          )}
        </div>

        {/* Full Mistakes */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
              Full Mistakes (1.0 Error)
            </span>
            <SourceTag source={rule.mistakeRuleSource} />
          </div>
          <p className="text-slate-600 leading-relaxed">{rule.fullMistakeRule}</p>
        </div>

        {/* Half Mistakes */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              Half Mistakes (0.5 Error)
            </span>
            <SourceTag source={rule.mistakeRuleSource} />
          </div>
          <p className="text-slate-600 leading-relaxed">{rule.halfMistakeRule}</p>
        </div>
      </div>

      {rule.meritMarksNote && (
        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex items-start gap-2">
          <Award className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Merit Marks Breakdown:</strong>{' '}
            <span className="tabular-nums">{rule.meritMarksNote}</span>
          </div>
        </div>
      )}
    </section>
  );
};
