import React, { useState } from 'react';
import { ActivePage, ExamId } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { EXAM_SCORING_RULES } from '../data/examScoringRules';
import { getExamBenchmarkLabel, getExamNativeLabels } from '../data/examNativeLabels';
import { matchesExamSearch } from '../data/globalCountries';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  Search,
  Clock,
  Play,
  ArrowRight,
  CheckCircle2,
  Filter,
  Award,
  ShieldCheck,
  Gauge
} from 'lucide-react';

interface ExamsListPageProps {
  onStartTest: (examId: ExamId, lang?: 'english' | 'hindi', duration?: number) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const ExamsListPage: React.FC<ExamsListPageProps> = ({
  onStartTest,
  onNavigate
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'central' | 'state' | 'court' | 'international'>('all');

  const exams = Object.values(EXAMS_DATA).filter((e) => {
    // Word-start matching (not substring): "USA" must not return
    // Malaysia's Setiausaha exam; "South Korea" must find Korea.
    const matchesSearch = matchesExamSearch(e, searchTerm);

    if (filterType === 'central') {
      return (
        matchesSearch &&
        (e.category === 'central_gov' ||
          e.category === 'railways' ||
          e.id.includes('ssc') ||
          e.id.includes('rrb') ||
          e.id.includes('delhi') ||
          e.id.includes('crpf') ||
          e.id.includes('kvs'))
      );
    }
    if (filterType === 'state') {
      return (
        matchesSearch &&
        (e.category === 'state_gov' ||
          e.id.includes('cpct') ||
          e.id.includes('upsssc') ||
          e.id.includes('bssc') ||
          e.id.includes('state'))
      );
    }
    if (filterType === 'court') {
      return (
        matchesSearch &&
        (e.category === 'courts' || e.id.includes('court') || e.id.includes('hc') || e.id.includes('supreme'))
      );
    }
    if (filterType === 'international') {
      return matchesSearch && e.category === 'international';
    }
    return matchesSearch;
  });

  return (
    <div id="exams-list-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Government Typing Exams' }
        ]}
        onNavigate={onNavigate}
      />
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold uppercase tracking-wider">
          <Award className="w-3.5 h-3.5 text-blue-300" />
          <span>Complete Examination Directory</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
          Government Typing Exam Simulators
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Select any official central, state or international government typing recruitment examination to view its syllabus, qualifying WPM requirements, and launch dedicated mock tests.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold w-full md:w-auto">
          {(['all', 'central', 'state', 'court', 'international'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={`flex-1 md:flex-none px-4 py-2 rounded-lg capitalize transition-all ${
                filterType === tab ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              {tab === 'all' ? 'All Exams' : `${tab} Exams`}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search exam (e.g. CPCT, SSC, RRB)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-600 dark:placeholder-slate-400 focus:outline-hidden focus:border-blue-600"
          />
        </div>
      </div>

      {/* Exam Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => {
          const rule = EXAM_SCORING_RULES[exam.id];
          const hasKdph = rule?.usesKdph && rule?.kdphTargetEnglish;
          return (
            <div
              key={exam.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-blue-300 transition-all space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full font-bold bg-blue-50 text-blue-700 text-xs">
                      {exam.shortTag}
                    </span>
                    {hasKdph && (
                      <span className="px-2 py-0.5 rounded-md font-bold bg-purple-50 text-purple-700 text-[10px] tracking-wide border border-purple-200">
                        {rule.kdphTargetEnglish?.toLocaleString()} KDPH
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-slate-400">
                    {exam.durationMinutes} Minutes
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">
                    {exam.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{exam.conductedBy}</p>
                </div>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {exam.overview}
                </p>

                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span>{getExamNativeLabels(exam).primaryLanguage} Benchmark:</span>
                    <strong className="text-blue-700 text-right">
                      {getExamBenchmarkLabel(exam)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>{getExamNativeLabels(exam).devanagariLanguage ?? (exam.category === 'international' ? 'Native Script' : 'Hindi')} Benchmark:</span>
                    <strong className="text-amber-700">
                      {exam.qualifyingHindiWpm ? `${exam.qualifyingHindiWpm} WPM` : exam.category === 'international' ? 'See pattern' : 'N/A'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Error Limit:</span>
                    <strong className="text-rose-600">
                      {exam.allowedErrorPercent !== undefined
                        ? `≤ ${exam.allowedErrorPercent}%`
                        : 'None (NWPM only)'}
                    </strong>
                  </div>
                  {rule && (
                    <div className="flex justify-between text-[11px] pt-1 border-t border-slate-50 text-slate-500">
                      <span>Backspace:</span>
                      <strong className={rule.backspaceAllowed ? 'text-emerald-600' : 'text-rose-600'}>
                        {rule.backspaceAllowed ? 'Allowed' : 'Disabled in Exam'}
                      </strong>
                    </div>
                  )}
                </div>
              </div>

            <div className="pt-4 border-t border-slate-100 flex items-center space-x-2">
              <button
                type="button"
                onClick={() => onStartTest(exam.id, 'english', exam.durationMinutes * 60)}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Mock</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('exam-detail', exam.id)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs"
              >
                Pattern
              </button>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
};
