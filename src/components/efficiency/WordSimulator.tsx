import React, { useState, useEffect, useMemo } from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  Indent,
  Highlighter,
  Search,
  CheckCircle2,
  Circle,
  Clock,
  RotateCcw,
  Send,
  ArrowLeft,
  HelpCircle,
  CaseUpper,
  CaseLower,
} from 'lucide-react';
import {
  EfficiencyMode,
  WordAlign,
  WordFontFamily,
  WordPaper,
} from '../../data/efficiencyPapers';
import {
  createInitialWordState,
  EfficiencyEvaluationResult,
  evaluateWordPaper,
  WordParagraphState,
} from '../../engine/efficiencyEvaluator';

interface WordSimulatorProps {
  paper: WordPaper;
  mode: EfficiencyMode;
  onModeChange: (mode: EfficiencyMode) => void;
  onSubmit: (result: EfficiencyEvaluationResult, elapsedSeconds: number) => void;
  onExit: () => void;
}

const FONT_FAMILIES: WordFontFamily[] = ['Calibri', 'Times New Roman', 'Arial', 'Georgia'];
const FONT_SIZES = [11, 12, 14, 16, 18];
const LINE_SPACINGS = [1.0, 1.15, 1.5, 2.0];

const FONT_FAMILY_CLASS: Record<WordFontFamily, string> = {
  Calibri: 'font-sans',
  Arial: 'font-sans tracking-normal',
  'Times New Roman': 'font-serif',
  Georgia: 'font-serif tracking-wide',
};

const FONT_SIZE_CLASS: Record<number, string> = {
  11: 'text-[13px]',
  12: 'text-[15px]',
  14: 'text-[17px]',
  16: 'text-[20px]',
  18: 'text-[23px]',
};

const LINE_SPACING_CLASS: Record<number, string> = {
  1.0: 'leading-none',
  1.15: 'leading-snug',
  1.5: 'leading-relaxed',
  2.0: 'leading-loose',
};

const ALIGN_CLASS: Record<WordAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
  justify: 'text-justify',
};

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const WordSimulator: React.FC<WordSimulatorProps> = ({
  paper,
  mode,
  onModeChange,
  onSubmit,
  onExit,
}) => {
  const [paragraphs, setParagraphs] = useState<WordParagraphState[]>(() =>
    createInitialWordState(paper.initialParagraphs)
  );
  const [selectedId, setSelectedId] = useState<string>(paper.initialParagraphs[0]?.id ?? 'p1');
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [replaceNotice, setReplaceNotice] = useState<string | null>(null);
  const [openHintTaskId, setOpenHintTaskId] = useState<string | null>(null);

  const totalDurationSeconds = paper.durationMinutes * 60;
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setParagraphs(createInitialWordState(paper.initialParagraphs));
    setSelectedId(paper.initialParagraphs[0]?.id ?? 'p1');
    setElapsedSeconds(0);
    setSubmitted(false);
    setReplaceNotice(null);
  }, [paper, mode]);

  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  const liveEval = useMemo(() => evaluateWordPaper(paper, paragraphs), [paper, paragraphs]);

  const remainingSeconds = Math.max(0, totalDurationSeconds - elapsedSeconds);

  useEffect(() => {
    if (mode === 'exam' && remainingSeconds === 0 && !submitted) {
      setSubmitted(true);
      onSubmit(evaluateWordPaper(paper, paragraphs), elapsedSeconds);
    }
  }, [mode, remainingSeconds, submitted, paper, paragraphs, elapsedSeconds, onSubmit]);

  const activeParagraph = paragraphs.find((p) => p.id === selectedId) ?? paragraphs[0];

  const updateActiveParagraph = (patch: Partial<WordParagraphState>) => {
    setParagraphs((prev) =>
      prev.map((p) => (p.id === activeParagraph.id ? { ...p, ...patch } : p))
    );
  };

  const handleReplaceAll = (e: React.FormEvent) => {
    e.preventDefault();
    const needle = findText.trim();
    if (!needle) return;
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    let count = 0;
    setParagraphs((prev) =>
      prev.map((p) => {
        const matches = p.text.match(regex);
        if (matches) {
          count += matches.length;
          return { ...p, text: p.text.replace(regex, replaceText) };
        }
        return p;
      })
    );
    setReplaceNotice(
      count > 0
        ? `Replaced ${count} occurrence${count === 1 ? '' : 's'}.`
        : `No matches found for "${needle}".`
    );
  };

  const handleReset = () => {
    setParagraphs(createInitialWordState(paper.initialParagraphs));
    setElapsedSeconds(0);
    setReplaceNotice(null);
  };

  const handleManualSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    onSubmit(evaluateWordPaper(paper, paragraphs), elapsedSeconds);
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
            <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
              MS Word Paper #{paper.paperNumber}
            </div>
            <h1 className="text-sm sm:text-base font-bold text-white leading-tight">
              {paper.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Toggle */}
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
            title="Reset Document"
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
        {/* Left: Word Ribbon + Document Canvas */}
        <div className="lg:col-span-8 bg-[#18191d] border border-slate-800 rounded-xl overflow-hidden">
          {/* Formatting Ribbon */}
          <div className="px-3.5 py-2.5 bg-[#121316] border-b border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
              Selected: <span className="text-amber-400">{activeParagraph?.label}</span>
            </span>

            {/* Font Family */}
            <select
              aria-label="Font Family"
              value={activeParagraph?.fontFamily ?? 'Calibri'}
              onChange={(e) =>
                updateActiveParagraph({ fontFamily: e.target.value as WordFontFamily })
              }
              className="bg-[#18191d] border border-slate-700 text-slate-200 text-xs rounded-md px-2 py-1 focus:outline-none focus:border-amber-400"
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            {/* Font Size */}
            <select
              aria-label="Font Size"
              value={activeParagraph?.fontSize ?? 12}
              onChange={(e) => updateActiveParagraph({ fontSize: Number(e.target.value) })}
              className="bg-[#18191d] border border-slate-700 text-slate-200 text-xs rounded-md px-2 py-1 focus:outline-none focus:border-amber-400 tabular-nums"
            >
              {FONT_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}pt
                </option>
              ))}
            </select>

            <span className="h-4 w-px bg-slate-800" />

            {/* B / I / U */}
            <button
              type="button"
              onClick={() => updateActiveParagraph({ bold: !activeParagraph.bold })}
              aria-label="Bold"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeParagraph?.bold
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
              title="Bold"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateActiveParagraph({ italic: !activeParagraph.italic })}
              aria-label="Italic"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeParagraph?.italic
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
              title="Italic"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateActiveParagraph({ underline: !activeParagraph.underline })}
              aria-label="Underline"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeParagraph?.underline
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
              title="Underline"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>

            <span className="h-4 w-px bg-slate-800" />

            {/* Alignment */}
            {(
              [
                ['left', AlignLeft, 'Align Left'],
                ['center', AlignCenter, 'Align Center'],
                ['right', AlignRight, 'Align Right'],
                ['justify', AlignJustify, 'Justify'],
              ] as const
            ).map(([alignKey, Icon, label]) => (
              <button
                key={alignKey}
                type="button"
                onClick={() => updateActiveParagraph({ align: alignKey })}
                aria-label={label}
                title={label}
                className={`p-1.5 rounded border text-xs transition-colors ${
                  activeParagraph?.align === alignKey
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}

            <span className="h-4 w-px bg-slate-800" />

            {/* Line Spacing */}
            <select
              aria-label="Line Spacing"
              value={activeParagraph?.lineSpacing ?? 1.15}
              onChange={(e) => updateActiveParagraph({ lineSpacing: Number(e.target.value) })}
              className="bg-[#18191d] border border-slate-700 text-slate-200 text-xs rounded-md px-2 py-1 focus:outline-none focus:border-amber-400 tabular-nums"
              title="Line Spacing"
            >
              {LINE_SPACINGS.map((ls) => (
                <option key={ls} value={ls}>
                  Spacing {ls}
                </option>
              ))}
            </select>

            {/* Bullet / Indent / Highlight / Case */}
            <button
              type="button"
              onClick={() =>
                updateActiveParagraph({
                  listStyle: activeParagraph.listStyle === 'bullet' ? 'none' : 'bullet',
                })
              }
              aria-label="Bullet List"
              title="Bullet List"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeParagraph?.listStyle === 'bullet'
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateActiveParagraph({ indent: !activeParagraph.indent })}
              aria-label="Paragraph Indent"
              title="First-line Indent"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeParagraph?.indent
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Indent className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateActiveParagraph({ highlight: !activeParagraph.highlight })}
              aria-label="Highlight"
              title="Highlight"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeParagraph?.highlight
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateActiveParagraph({
                  textTransform:
                    activeParagraph.textTransform === 'uppercase' ? 'none' : 'uppercase',
                })
              }
              aria-label="Uppercase"
              title="Uppercase"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeParagraph?.textTransform === 'uppercase'
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <CaseUpper className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateActiveParagraph({
                  textTransform:
                    activeParagraph.textTransform === 'lowercase' ? 'none' : 'lowercase',
                })
              }
              aria-label="Lowercase"
              title="Lowercase"
              className={`p-1.5 rounded border text-xs transition-colors ${
                activeParagraph?.textTransform === 'lowercase'
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <CaseLower className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setShowFindReplace((v) => !v)}
              className={`ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold transition-colors ${
                showFindReplace
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-[#18191d] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Search className="w-3.5 h-3.5" /> Find & Replace
            </button>
          </div>

          {/* Find & Replace Drawer */}
          {showFindReplace && (
            <form
              onSubmit={handleReplaceAll}
              className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="Find text..."
                className="bg-[#121316] border border-slate-700 rounded-md px-2.5 py-1 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <input
                type="text"
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                placeholder="Replace with..."
                className="bg-[#121316] border border-slate-700 rounded-md px-2.5 py-1 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-3 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors"
              >
                Replace All
              </button>
              {replaceNotice && (
                <span className="text-xs text-slate-300 ml-1">{replaceNotice}</span>
              )}
            </form>
          )}

          {/* Printable Document Canvas */}
          <div className="p-4 sm:p-6 bg-[#0e0f12]">
            <div className="bg-white text-slate-900 rounded-lg shadow-inner border border-slate-300 p-6 sm:p-8 min-h-[460px] space-y-4">
              {paragraphs.map((p, idx) => {
                const isSelected = p.id === activeParagraph?.id;
                const formatClasses = [
                  FONT_FAMILY_CLASS[p.fontFamily],
                  FONT_SIZE_CLASS[p.fontSize] ?? 'text-[15px]',
                  LINE_SPACING_CLASS[p.lineSpacing] ?? 'leading-snug',
                  ALIGN_CLASS[p.align],
                  p.bold ? 'font-bold' : 'font-normal',
                  p.italic ? 'italic' : 'not-italic',
                  p.underline ? 'underline underline-offset-4' : 'no-underline',
                  p.textTransform === 'uppercase'
                    ? 'uppercase'
                    : p.textTransform === 'lowercase'
                      ? 'lowercase'
                      : 'normal-case',
                  p.indent ? 'indent-8' : 'indent-0',
                  p.highlight ? 'bg-amber-200/80 px-1.5 py-0.5 rounded' : '',
                ].join(' ');

                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`rounded-md p-2.5 transition-all cursor-text border ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20'
                        : 'border-transparent hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 select-none">
                        P{idx + 1} • {p.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 select-none">
                        {p.fontFamily}, {p.fontSize}pt, {p.align}, {p.lineSpacing}x
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      {p.listStyle === 'bullet' && (
                        <span className="text-slate-900 font-bold select-none pt-0.5">•</span>
                      )}
                      <textarea
                        rows={Math.max(1, Math.ceil(p.text.length / 72))}
                        value={p.text}
                        onFocus={() => setSelectedId(p.id)}
                        onChange={(e) => {
                          const value = e.target.value;
                          setParagraphs((prev) =>
                            prev.map((item) =>
                              item.id === p.id ? { ...item, text: value } : item
                            )
                          );
                        }}
                        aria-label={`Paragraph ${idx + 1}: ${p.label}`}
                        className={`w-full resize-none bg-transparent focus:outline-none text-slate-900 ${formatClasses}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Task Instructions Panel */}
        <div className="lg:col-span-4 bg-[#18191d] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#121316] border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                Formatting & Typing Tasks
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {mode === 'practice'
                  ? 'Live verification & hints active'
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
                    <div className="ml-6 p-2.5 rounded-lg bg-[#121316] border border-slate-800 text-[11px] text-slate-300">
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
