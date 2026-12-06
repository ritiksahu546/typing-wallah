import React, { useState, useEffect, useMemo } from 'react';
import {
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  CheckCircle2,
  Circle,
  Clock,
  RotateCcw,
  Send,
  ArrowLeft,
  HelpCircle,
  PaintBucket,
  IndianRupee,
  Percent,
  Hash,
} from 'lucide-react';
import {
  EfficiencyMode,
  ExcelAlign,
  ExcelNumberFormat,
  ExcelPaper,
} from '../../data/efficiencyPapers';
import {
  createInitialExcelState,
  EfficiencyEvaluationResult,
  evaluateExcelPaper,
  evaluateExcelSheet,
  ExcelCellState,
  formatExcelDisplayValue,
} from '../../engine/efficiencyEvaluator';

interface ExcelSimulatorProps {
  paper: ExcelPaper;
  mode: EfficiencyMode;
  onModeChange: (mode: EfficiencyMode) => void;
  onSubmit: (result: EfficiencyEvaluationResult, elapsedSeconds: number) => void;
  onExit: () => void;
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ExcelSimulator: React.FC<ExcelSimulatorProps> = ({
  paper,
  mode,
  onModeChange,
  onSubmit,
  onExit,
}) => {
  const [cells, setCells] = useState<Record<string, ExcelCellState>>(() =>
    createInitialExcelState(paper)
  );
  const [selectedRef, setSelectedRef] = useState<string>('E2');
  const [openHintTaskId, setOpenHintTaskId] = useState<string | null>(null);

  const totalDurationSeconds = paper.durationMinutes * 60;
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const initial = createInitialExcelState(paper);
    setCells(initial);
    setSelectedRef(initial['E2'] ? 'E2' : `${paper.columns[0]}1`);
    setElapsedSeconds(0);
    setSubmitted(false);
  }, [paper, mode]);

  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  const evaluatedSheet = useMemo(() => evaluateExcelSheet(cells), [cells]);
  const liveEval = useMemo(() => evaluateExcelPaper(paper, cells), [paper, cells]);
  const remainingSeconds = Math.max(0, totalDurationSeconds - elapsedSeconds);

  useEffect(() => {
    if (mode === 'exam' && remainingSeconds === 0 && !submitted) {
      setSubmitted(true);
      onSubmit(evaluateExcelPaper(paper, cells), elapsedSeconds);
    }
  }, [mode, remainingSeconds, submitted, paper, cells, elapsedSeconds, onSubmit]);

  const activeCell = cells[selectedRef];

  const updateCell = (ref: string, patch: Partial<ExcelCellState>) => {
    setCells((prev) => {
      const current = prev[ref];
      if (!current) return prev;
      return {
        ...prev,
        [ref]: { ...current, ...patch },
      };
    });
  };

  const handleCellRawChange = (ref: string, value: string) => {
    const current = cells[ref];
    if (!current || current.readOnly) return;
    updateCell(ref, { raw: value });
  };

  const moveSelection = (colIdx: number, rowNum: number) => {
    const clampedCol = Math.max(0, Math.min(paper.columns.length - 1, colIdx));
    const clampedRow = Math.max(1, Math.min(paper.rowCount, rowNum));
    setSelectedRef(`${paper.columns[clampedCol]}${clampedRow}`);
  };

  const handleReset = () => {
    setCells(createInitialExcelState(paper));
    setElapsedSeconds(0);
  };

  const handleManualSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    onSubmit(evaluateExcelPaper(paper, cells), elapsedSeconds);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-4">
      {/* Top Session Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#18191d] border border-slate-800 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Hub
          </button>
          <span className="text-slate-700">|</span>
          <div>
            <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              MS Excel Paper #{paper.paperNumber}
            </div>
            <h1 className="text-sm sm:text-base font-bold text-white leading-tight">
              {paper.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg bg-[#121316] p-0.5 border border-slate-800">
            <button
              type="button"
              onClick={() => onModeChange('practice')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                mode === 'practice'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Practice
            </button>
            <button
              type="button"
              onClick={() => onModeChange('exam')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                mode === 'exam'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Exam
            </button>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold tabular-nums ${
              mode === 'exam' && remainingSeconds <= 60
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                : 'bg-[#121316] border-slate-800 text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {mode === 'exam' ? formatClock(remainingSeconds) : formatClock(elapsedSeconds)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>

          <button
            type="button"
            onClick={handleManualSubmit}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors"
          >
            <Send className="w-3.5 h-3.5" /> Submit Paper
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Ribbon + Formula Bar + Spreadsheet Grid */}
        <div className="lg:col-span-8 bg-[#18191d] border border-slate-800 rounded-xl overflow-hidden">
          {/* Cell Formatting Ribbon */}
          <div className="px-3.5 py-2.5 bg-[#121316] border-b border-slate-800 flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-mono text-xs font-bold">
              {selectedRef}
            </span>

            <button
              type="button"
              onClick={() => activeCell && updateCell(selectedRef, { bold: !activeCell.bold })}
              aria-label="Bold cell"
              title="Bold"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeCell?.bold
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Bold className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => activeCell && updateCell(selectedRef, { italic: !activeCell.italic })}
              aria-label="Italic cell"
              title="Italic"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeCell?.italic
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                activeCell && updateCell(selectedRef, { headerFill: !activeCell.headerFill })
              }
              aria-label="Header Fill"
              title="Toggle Header Fill"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-xs font-semibold transition-colors ${
                activeCell?.headerFill
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <PaintBucket className="w-3.5 h-3.5" /> Fill
            </button>

            <span className="h-4 w-px bg-slate-800" />

            {(
              [
                ['left', AlignLeft, 'Align Left'],
                ['center', AlignCenter, 'Align Center'],
                ['right', AlignRight, 'Align Right'],
              ] as const
            ).map(([alignKey, Icon, label]) => (
              <button
                key={alignKey}
                type="button"
                onClick={() => activeCell && updateCell(selectedRef, { align: alignKey as ExcelAlign })}
                aria-label={label}
                title={label}
                className={`p-1.5 rounded border text-xs transition-colors ${
                  activeCell?.align === alignKey
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}

            <span className="h-4 w-px bg-slate-800" />

            {(
              [
                ['general', Hash, 'General'],
                ['currency', IndianRupee, '₹ Currency'],
                ['percent', Percent, '% Percent'],
              ] as const
            ).map(([fmtKey, Icon, label]) => (
              <button
                key={fmtKey}
                type="button"
                onClick={() =>
                  activeCell && updateCell(selectedRef, { format: fmtKey as ExcelNumberFormat })
                }
                aria-label={`Format ${label}`}
                title={label}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-xs font-semibold transition-colors ${
                  activeCell?.format === fmtKey
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                <Icon className="w-3 h-3" /> {label}
              </button>
            ))}
          </div>

          {/* Formula Bar */}
          <div className="px-3.5 py-2 bg-[#16171b] border-b border-slate-800 flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-400 px-2 py-1 bg-[#121316] border border-slate-800 rounded">
              fx
            </span>
            <input
              type="text"
              aria-label="Formula Bar"
              value={activeCell?.raw ?? ''}
              readOnly={Boolean(activeCell?.readOnly)}
              onChange={(e) => handleCellRawChange(selectedRef, e.target.value)}
              placeholder={
                activeCell?.readOnly
                  ? 'Label cell (formatting allowed; text locked)'
                  : 'Type number, text, or formula e.g. =SUM(E2:E6)'
              }
              className="flex-1 bg-[#121316] border border-slate-700 rounded-md px-3 py-1.5 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Interactive Spreadsheet Grid */}
          <div className="p-4 bg-[#0e0f12] overflow-x-auto">
            <table className="w-full border-collapse bg-white text-slate-900 rounded-md overflow-hidden shadow-inner text-xs">
              <thead>
                <tr className="bg-slate-200 text-slate-700 border-b border-slate-300">
                  <th className="w-10 py-1.5 px-2 text-center font-mono font-semibold border-r border-slate-300">
                    #
                  </th>
                  {paper.columns.map((col) => (
                    <th
                      key={col}
                      className="py-1.5 px-3 text-center font-mono font-bold border-r border-slate-300 last:border-r-0 min-w-[110px]"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: paper.rowCount }, (_, rowIdx) => {
                  const rowNum = rowIdx + 1;
                  return (
                    <tr key={rowNum} className="border-b border-slate-200 last:border-b-0">
                      <td className="py-1.5 px-2 text-center font-mono text-slate-500 bg-slate-100 border-r border-slate-300 select-none">
                        {rowNum}
                      </td>
                      {paper.columns.map((col, colIdx) => {
                        const ref = `${col}${rowNum}`;
                        const cell = cells[ref];
                        const isSelected = ref === selectedRef;
                        const evaluated = evaluatedSheet[ref];
                        const displayValue = isSelected
                          ? cell?.raw ?? ''
                          : formatExcelDisplayValue(evaluated, cell?.format ?? 'general');

                        const alignClass =
                          cell?.align === 'center'
                            ? 'text-center'
                            : cell?.align === 'right'
                              ? 'text-right'
                              : 'text-left';

                        return (
                          <td
                            key={ref}
                            onClick={() => setSelectedRef(ref)}
                            className={`p-0 border-r border-slate-200 last:border-r-0 transition-colors ${
                              cell?.headerFill ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'
                            } ${isSelected ? 'ring-2 ring-inset ring-indigo-600 z-10 relative' : ''}`}
                          >
                            <input
                              type="text"
                              aria-label={`Cell ${ref}`}
                              value={displayValue}
                              readOnly={Boolean(cell?.readOnly)}
                              onFocus={() => setSelectedRef(ref)}
                              onChange={(e) => handleCellRawChange(ref, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  moveSelection(colIdx, rowNum + 1);
                                } else if (e.key === 'Tab') {
                                  e.preventDefault();
                                  moveSelection(colIdx + (e.shiftKey ? -1 : 1), rowNum);
                                }
                              }}
                              className={`w-full px-2.5 py-2 bg-transparent focus:outline-none tabular-nums ${alignClass} ${
                                cell?.bold ? 'font-bold' : 'font-normal'
                              } ${cell?.italic ? 'italic' : ''} ${
                                evaluated?.error && !isSelected ? 'text-rose-600 font-mono' : ''
                              }`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>
                Supported formulas:{' '}
                <code className="text-slate-300">=SUM()</code>,{' '}
                <code className="text-slate-300">=AVERAGE()</code>,{' '}
                <code className="text-slate-300">=MIN()</code>,{' '}
                <code className="text-slate-300">=MAX()</code>,{' '}
                <code className="text-slate-300">=COUNT()</code>,{' '}
                <code className="text-slate-300">=IF()</code>, arithmetic (+ - * /).
              </span>
              <span>Click a cell to view/edit its formula</span>
            </div>
          </div>
        </div>

        {/* Right: Task Panel */}
        <div className="lg:col-span-4 bg-[#18191d] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#121316] border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                Spreadsheet Tasks
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {mode === 'practice'
                  ? 'Live formula checks & hints active'
                  : 'Exam mode: marks shown after submission'}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <div className="text-xs font-bold text-amber-400">
                {mode === 'practice'
                  ? `${liveEval.totalMarks} / ${paper.maxMarks}`
                  : `${paper.maxMarks} Marks`}
              </div>
              <div className="text-[10px] text-slate-500">Cutoff {paper.passThresholdPercent}%</div>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80 max-h-[560px] overflow-y-auto">
            {paper.tasks.map((task, idx) => {
              const evalItem = liveEval.taskResults[idx];
              const isDone = mode === 'practice' && evalItem?.status === 'passed';
              const isHintOpen = openHintTaskId === task.id;

              return (
                <div key={task.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      {mode === 'practice' ? (
                        isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                        )
                      ) : (
                        <span className="text-xs font-mono font-bold text-slate-500 mt-0.5">
                          {idx + 1}.
                        </span>
                      )}
                      <div>
                        <div className="text-xs font-bold text-slate-100">{task.title}</div>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                          {task.instruction}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
                      {task.marks}m
                    </span>
                  </div>

                  {mode === 'practice' && (
                    <div className="flex items-center justify-between pl-6">
                      <span
                        className={`text-[11px] font-medium ${
                          isDone ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {isDone
                          ? 'Verified'
                          : `${evalItem?.passedChecks ?? 0}/${evalItem?.totalChecks ?? 0} checks`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenHintTaskId(isHintOpen ? null : task.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300"
                      >
                        <HelpCircle className="w-3 h-3" /> {isHintOpen ? 'Hide Hint' : 'Hint'}
                      </button>
                    </div>
                  )}

                  {mode === 'practice' && isHintOpen && (
                    <div className="ml-6 p-2.5 rounded-lg bg-[#121316] border border-slate-800 text-[11px] text-slate-300 font-mono">
                      {task.hint}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
