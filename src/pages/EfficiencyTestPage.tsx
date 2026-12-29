import React, { useState } from 'react';
import {
  FileText,
  Table2,
  Lock,
  Play,
  Clock,
  CheckCircle2,
  Award,
  Sparkles,
} from 'lucide-react';
import {
  ALL_EFFICIENCY_PAPERS,
  EFFICIENCY_EXCEL_PAPERS,
  EFFICIENCY_WORD_PAPERS,
  EfficiencyMode,
  EfficiencyPaper,
  EfficiencyPaperKind,
} from '../data/efficiencyPapers';
import { EfficiencyEvaluationResult } from '../engine/efficiencyEvaluator';
import { WordSimulator } from '../components/efficiency/WordSimulator';
import { ExcelSimulator } from '../components/efficiency/ExcelSimulator';
import { EfficiencyResultSummary } from '../components/efficiency/EfficiencyResultSummary';
import { SubscriptionModal } from '../components/SubscriptionModal';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ActivePage } from '../types';

interface EfficiencyTestPageProps {
  onNavigate?: (page: ActivePage) => void;
}

export const EfficiencyTestPage: React.FC<EfficiencyTestPageProps> = ({ onNavigate }) => {
  const [selectedKind, setSelectedKind] = useState<'all' | EfficiencyPaperKind>('all');
  const [defaultMode, setDefaultMode] = useState<EfficiencyMode>('practice');
  const [activePaper, setActivePaper] = useState<EfficiencyPaper | null>(null);
  const [activeMode, setActiveMode] = useState<EfficiencyMode>('practice');
  const [resultState, setResultState] = useState<{
    result: EfficiencyEvaluationResult;
    elapsedSeconds: number;
  } | null>(null);
  const [showProModal, setShowProModal] = useState(false);

  const visiblePapers =
    selectedKind === 'word'
      ? EFFICIENCY_WORD_PAPERS
      : selectedKind === 'excel'
        ? EFFICIENCY_EXCEL_PAPERS
        : ALL_EFFICIENCY_PAPERS;

  const handleSelectPaper = (paper: EfficiencyPaper, modeOverride?: EfficiencyMode) => {
    if (paper.tier === 'pro') {
      setShowProModal(true);
      return;
    }
    setActivePaper(paper);
    setActiveMode(modeOverride ?? defaultMode);
    setResultState(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Active Result Summary View
  if (activePaper && resultState) {
    const sameKindList =
      activePaper.kind === 'word' ? EFFICIENCY_WORD_PAPERS : EFFICIENCY_EXCEL_PAPERS;
    const currentIdx = sameKindList.findIndex((p) => p.id === activePaper.id);
    const nextPaper =
      currentIdx >= 0 && currentIdx + 1 < sameKindList.length
        ? sameKindList[currentIdx + 1]
        : null;

    return (
      <div className="min-h-screen bg-[#121316] text-slate-100">
        <EfficiencyResultSummary
          paper={activePaper}
          mode={activeMode}
          result={resultState.result}
          elapsedSeconds={resultState.elapsedSeconds}
          onRetry={() => setResultState(null)}
          onSwitchMode={(nextMode) => {
            setActiveMode(nextMode);
            setResultState(null);
          }}
          onBackToHub={() => {
            setActivePaper(null);
            setResultState(null);
          }}
          nextPaper={nextPaper}
          onOpenNextPaper={(paper) => {
            if (paper.tier === 'pro') {
              setShowProModal(true);
            } else {
              handleSelectPaper(paper, activeMode);
            }
          }}
        />
        <SubscriptionModal isOpen={showProModal} onClose={() => setShowProModal(false)} />
      </div>
    );
  }

  // Active Simulator View
  if (activePaper) {
    return (
      <div className="min-h-screen bg-[#121316] text-slate-100">
        {activePaper.kind === 'word' ? (
          <WordSimulator
            paper={activePaper}
            mode={activeMode}
            onModeChange={setActiveMode}
            onSubmit={(result, elapsedSeconds) => setResultState({ result, elapsedSeconds })}
            onExit={() => {
              setActivePaper(null);
              setResultState(null);
            }}
          />
        ) : (
          <ExcelSimulator
            paper={activePaper}
            mode={activeMode}
            onModeChange={setActiveMode}
            onSubmit={(result, elapsedSeconds) => setResultState({ result, elapsedSeconds })}
            onExit={() => {
              setActivePaper(null);
              setResultState(null);
            }}
          />
        )}
      </div>
    );
  }

  // Efficiency Test Hub View
  return (
    <div className="min-h-screen bg-[#121316] text-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {onNavigate && (
          <Breadcrumbs
            items={[
              { label: 'Home', page: 'home' },
              { label: 'Efficiency Test' }
            ]}
            onNavigate={onNavigate}
          />
        )}
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#3155cb] dark:text-[#9aafff] mb-2">
              Computer Efficiency Test Simulator
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Office efficiency practice
            </h1>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Practice document formatting, Find &amp; Replace, spreadsheet data entry, and Excel
              formulas with instant task-wise marking. Built for Rajasthan High Court, RSSB LDC,
              CPCT, and state clerical skill tests.
            </p>
          </div>

          {/* Default Mode Selector */}
          <div className="bg-[#18191d] border border-slate-800 rounded-xl p-3 flex flex-col gap-1.5 min-w-[230px]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Start Papers In
            </span>
            <div className="grid grid-cols-2 gap-1 bg-[#121316] p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setDefaultMode('practice')}
                className={`py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors ${
                  defaultMode === 'practice'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Practice Mode
              </button>
              <button
                type="button"
                onClick={() => setDefaultMode('exam')}
                className={`py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors ${
                  defaultMode === 'exam'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Exam Mode
              </button>
            </div>
            <span className="text-[11px] text-slate-500">
              {defaultMode === 'practice'
                ? 'Live task checks & hints enabled'
                : 'Countdown timer, marks after submit'}
            </span>
          </div>
        </div>

        {/* Filter Tabs & Quick Stats */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1.5 bg-[#18191d] border border-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setSelectedKind('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedKind === 'all'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Papers ({ALL_EFFICIENCY_PAPERS.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedKind('word')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedKind === 'word'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> MS Word ({EFFICIENCY_WORD_PAPERS.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedKind('excel')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedKind === 'excel'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" /> MS Excel ({EFFICIENCY_EXCEL_PAPERS.length})
            </button>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Paper #1 of Word &amp; Excel Free
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Papers #2–#5 Pro (Coming Soon)
            </span>
          </div>
        </div>

        {/* Papers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visiblePapers.map((paper) => {
            const isPro = paper.tier === 'pro';
            const isWord = paper.kind === 'word';

            return (
              <div
                key={paper.id}
                className={`rounded-xl bg-[#18191d] border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isPro
                    ? 'border-slate-800/80 hover:border-amber-500/40'
                    : 'border-slate-700 hover:border-amber-400/60'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      {isWord ? (
                        <FileText className="w-4 h-4 text-sky-400" />
                      ) : (
                        <Table2 className="w-4 h-4 text-emerald-400" />
                      )}
                      <span className={isWord ? 'text-sky-400' : 'text-emerald-400'}>
                        {isWord ? 'MS Word' : 'MS Excel'} • Paper #{paper.paperNumber}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400 capitalize">{paper.difficulty}</span>
                    </div>

                    {isPro ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                        <Lock className="w-3 h-3" /> Pro • Coming Soon
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3" /> Free
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-white">{paper.title}</h2>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{paper.subtitle}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" /> {paper.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-slate-500" /> {paper.maxMarks} marks
                    </span>
                    <span>{paper.tasks.length} tasks</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-slate-500">{paper.examTags.join(', ')}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                  {isPro ? (
                    <button
                      type="button"
                      onClick={() => setShowProModal(true)}
                      className="w-full py-2 px-4 rounded-lg bg-[#121316] border border-slate-700 hover:border-amber-400/50 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" /> Included in Pro (Coming Soon) — View Plans
                    </button>
                  ) : (
                    <div className="w-full flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectPaper(paper, defaultMode)}
                        className="flex-1 py-2 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Start in {defaultMode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectPaper(paper, defaultMode === 'exam' ? 'practice' : 'exam')
                        }
                        className="py-2 px-3 rounded-lg bg-[#121316] border border-slate-700 hover:border-slate-500 text-slate-300 text-xs font-semibold transition-colors"
                      >
                        {defaultMode === 'exam' ? 'Practice' : 'Exam'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <SubscriptionModal isOpen={showProModal} onClose={() => setShowProModal(false)} />
    </div>
  );
};

export default EfficiencyTestPage;
