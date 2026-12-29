import React, { useMemo, useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout, Language } from '../types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { getCpctScaledScorePercent } from '../engine/examScoring';
import {
  Calculator,
  CheckCircle2,
  HelpCircle,
  Info,
  Play,
  Sliders,
  XCircle
} from 'lucide-react';

interface WpmCalculatorPageProps {
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
  onStartTest: (
    examId?: ExamId,
    lang?: Language,
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string
  ) => void;
}

export type ExamCalculatorPreset =
  | 'general'
  | 'ssc-chsl'
  | 'ssc-cgl-dest'
  | 'cpct'
  | 'rrb-ntpc'
  | 'high-court';

interface ExamRuleConfig {
  id: ExamCalculatorPreset;
  examId?: ExamId;
  name: string;
  defaultDurationMin: number;
  targetWpm: number;
  targetKdph: number;
  allowedErrorPercent?: number;
  language: Language;
  hasHalfMistakes: boolean;
  description: string;
  officialFormulaNote: string;
}

const EXAM_PRESETS: ExamRuleConfig[] = [
  {
    id: 'general',
    name: 'General / Standard WPM',
    defaultDurationMin: 5,
    targetWpm: 35,
    targetKdph: 10500,
    allowedErrorPercent: 5,
    language: 'english',
    hasHalfMistakes: false,
    description: 'Standard internationally recognized typing speed formula: 5 keystrokes = 1 word.',
    officialFormulaNote: 'Gross WPM = Total Words / Time. Net WPM = Gross WPM - (Errors / Time).'
  },
  {
    id: 'ssc-chsl',
    examId: 'ssc-chsl',
    name: 'SSC CHSL (LDC / JSA)',
    defaultDurationMin: 10,
    targetWpm: 35,
    targetKdph: 10500,
    allowedErrorPercent: 7, // 7% UR, 10% Reserved
    language: 'english',
    hasHalfMistakes: true,
    description: '10-minute test. 35 WPM (English) or 30 WPM (Hindi). Evaluated on Full & Half mistakes.',
    officialFormulaNote:
      'Total Mistakes = Full Mistakes + (Half Mistakes × 0.5). Error % = (Total Mistakes / Total Words) × 100.'
  },
  {
    id: 'ssc-cgl-dest',
    examId: 'ssc-cgl-dest',
    name: 'SSC CGL DEST',
    defaultDurationMin: 15,
    targetWpm: 27,
    targetKdph: 8000,
    allowedErrorPercent: 5, // 5% UR, 7% Reserved
    language: 'english',
    hasHalfMistakes: true,
    description: '15-minute DEST. Target: 2000 key depressions (approx 8000 KDPH). Max 5% errors (UR).',
    officialFormulaNote:
      'KDPH = (Keystrokes / Minutes) × 60. Evaluated against 2000 key depression benchmark.'
  },
  {
    id: 'cpct',
    examId: 'cpct',
    name: 'MP CPCT (MAP_IT)',
    defaultDurationMin: 15,
    targetWpm: 20, // Hindi qualifying NWPM (English: 30 NWPM)
    targetKdph: 6000,
    language: 'hindi',
    hasHalfMistakes: false,
    description: '15-minute Hindi (Mangal — Remington GAIL/InScript) qualifying speed 20 NWPM = 50% scaled score. English qualifying speed is 30 NWPM. No separate accuracy/error % cutoff.',
    officialFormulaNote:
      'Official MAP_IT formula: NWPM = Correct Words / Time Taken (min); GWPM = (Correct + Incorrect Words) / Time Taken; Accuracy = NWPM x 100 / GWPM (reference only). Hindi scaled: 20-25 NWPM = 50%, 26-30 = 60%, 31-35 = 70%, 36-40 = 80%, 41-50 = 90%, 51+ = 100%. English scaled: 30-40 = 50% up to 81+ = 100%. Backspace is allowed.'
  },
  {
    id: 'rrb-ntpc',
    examId: 'rrb-ntpc',
    name: 'RRB NTPC (Typing Skill Test)',
    defaultDurationMin: 10,
    targetWpm: 30, // 30 English / 25 Hindi
    targetKdph: 9000,
    allowedErrorPercent: 5, // 5% mistake rebate
    language: 'english',
    hasHalfMistakes: false,
    description: '10-minute test. 5% mistake rebate allowed. Penalized 10 words for every extra mistake!',
    officialFormulaNote:
      'Rebate: 5% of total words typed. Extra Mistakes = Total Mistakes - Rebate. Net WPM = (Total Words Typed - (Extra Mistakes × 10)) / 10.'
  },
  {
    id: 'high-court',
    examId: 'high-court',
    name: 'High Court RO / ARO / Steno',
    defaultDurationMin: 10,
    targetWpm: 30,
    targetKdph: 9000,
    allowedErrorPercent: 5,
    language: 'hindi',
    hasHalfMistakes: true,
    description: 'Strict evaluation with 0.5 mark deduction per mistake or speed penalty.',
    officialFormulaNote:
      'Full Mistakes + (0.5 × Half Mistakes). Deductions applied directly from gross speed or total marks.'
  }
];

export const WpmCalculatorPage: React.FC<WpmCalculatorPageProps> = ({
  onNavigate,
  onStartTest
}) => {
  const [selectedPreset, setSelectedPreset] = useState<ExamCalculatorPreset>('general');
  const [durationMinutes, setDurationMinutes] = useState<number>(10);
  const [wordsTyped, setWordsTyped] = useState<number>(350);
  const [keyDepressions, setKeyDepressions] = useState<number>(1750);
  const [manualKeyDepressions, setManualKeyDepressions] = useState<boolean>(false);
  const [fullMistakes, setFullMistakes] = useState<number>(8);
  const [halfMistakes, setHalfMistakes] = useState<number>(4);

  const presetConfig = useMemo(
    () => EXAM_PRESETS.find((p) => p.id === selectedPreset) || EXAM_PRESETS[0],
    [selectedPreset]
  );

  const handlePresetSelect = (presetId: ExamCalculatorPreset) => {
    setSelectedPreset(presetId);
    const cfg = EXAM_PRESETS.find((p) => p.id === presetId);
    if (cfg) {
      setDurationMinutes(cfg.defaultDurationMin);
      const estWords = Math.round(cfg.targetWpm * cfg.defaultDurationMin * 1.05);
      setWordsTyped(estWords);
      setKeyDepressions(estWords * 5);
      setFullMistakes(Math.max(1, Math.round(estWords * 0.03)));
      setHalfMistakes(cfg.hasHalfMistakes ? 2 : 0);
      setManualKeyDepressions(false);
    }
  };

  const handleWordsChange = (val: number) => {
    const w = Math.max(0, Number.isFinite(val) ? val : 0);
    setWordsTyped(w);
    // Mistakes can never exceed the words typed
    setFullMistakes((prev) => Math.min(prev, w));
    setHalfMistakes((prev) => Math.min(prev, w));
    if (!manualKeyDepressions) {
      setKeyDepressions(w * 5);
    }
  };

  const handleKeyDepressionsChange = (val: number) => {
    setKeyDepressions(Math.max(0, val));
    setManualKeyDepressions(true);
  };

  // Calculations
  const calculations = useMemo(() => {
    const mins = Math.max(0.1, durationMinutes);
    const totalWords = Math.max(0, wordsTyped);
    const totalChars = Math.max(0, keyDepressions);

    // Total Mistakes (defensive clamp: mistakes cannot exceed words typed)
    const equivalentMistakes = Math.min(
      totalWords,
      presetConfig.hasHalfMistakes
        ? fullMistakes + halfMistakes * 0.5
        : fullMistakes
    );

    // Gross WPM
    const grossWpm = Math.round((totalWords / mins) * 10) / 10;

    // KDPH (Key Depressions Per Hour)
    const kdph = Math.round((totalChars / mins) * 60);

    // Error percentage
    const errorPercent =
      totalWords > 0
        ? Math.min(100, Math.round((equivalentMistakes / totalWords) * 1000) / 10)
        : 0;

    const accuracy = Math.max(0, Math.round((100 - errorPercent) * 10) / 10);

    // Exam-specific Net WPM
    let netWpm = 0;
    let qualifyingStatus: 'qualified' | 'disqualified' = 'qualified';
    let disqualificationReason = '';

    if (presetConfig.id === 'rrb-ntpc') {
      // RRB NTPC 5% mistake rebate formula
      const allowedRebate = Math.round(totalWords * 0.05);
      const penaltyMistakes = Math.max(0, equivalentMistakes - allowedRebate);
      const penaltyWords = penaltyMistakes * 10;
      const netWords = Math.max(0, totalWords - penaltyWords);
      netWpm = Math.round((netWords / mins) * 10) / 10;

      if (netWpm < presetConfig.targetWpm) {
        qualifyingStatus = 'disqualified';
        disqualificationReason = `Net WPM (${netWpm}) is below the qualifying cutoff of ${presetConfig.targetWpm} WPM.`;
      }
    } else if (presetConfig.id === 'cpct') {
      // MP CPCT formula: Net WPM = Correct Words / Time
      const correctWords = Math.max(0, totalWords - equivalentMistakes);
      netWpm = Math.round((correctWords / mins) * 10) / 10;

      if (netWpm < presetConfig.targetWpm) {
        qualifyingStatus = 'disqualified';
        disqualificationReason = `Net WPM (${netWpm}) is below the CPCT qualification cutoff of ${presetConfig.targetWpm} WPM.`;
      }
    } else if (presetConfig.id === 'ssc-cgl-dest') {
      // SSC CGL DEST: primarily key depressions & error %
      netWpm = Math.max(0, Math.round((grossWpm - equivalentMistakes / mins) * 10) / 10);
      if (netWpm < presetConfig.targetWpm) {
        qualifyingStatus = 'disqualified';
        disqualificationReason = `Net WPM (${netWpm}) is below the qualifying cutoff of ${presetConfig.targetWpm} WPM.`;
      } else if (kdph < presetConfig.targetKdph) {
        qualifyingStatus = 'disqualified';
        disqualificationReason = `KDPH (${kdph}) is below target 8000 KDPH.`;
      } else if (
        presetConfig.allowedErrorPercent !== undefined &&
        errorPercent > presetConfig.allowedErrorPercent
      ) {
        qualifyingStatus = 'disqualified';
        disqualificationReason = `Error rate (${errorPercent}%) exceeds maximum permissible ${presetConfig.allowedErrorPercent}%.`;
      }
    } else {
      // SSC CHSL & General formula
      netWpm = Math.max(0, Math.round((grossWpm - equivalentMistakes / mins) * 10) / 10);
      if (
        presetConfig.allowedErrorPercent !== undefined &&
        errorPercent > presetConfig.allowedErrorPercent
      ) {
        qualifyingStatus = 'disqualified';
        disqualificationReason = `Error rate (${errorPercent}%) exceeds permissible limit (${presetConfig.allowedErrorPercent}%).`;
      } else if (netWpm < presetConfig.targetWpm) {
        qualifyingStatus = 'disqualified';
        disqualificationReason = `Net WPM (${netWpm}) is below qualifying cutoff (${presetConfig.targetWpm} WPM).`;
      }
    }

    const cpctScaledScore =
      presetConfig.id === 'cpct'
        ? getCpctScaledScorePercent(netWpm, presetConfig.language)
        : undefined;

    return {
      grossWpm,
      netWpm,
      kdph,
      errorPercent,
      accuracy,
      equivalentMistakes,
      qualifyingStatus,
      disqualificationReason,
      cpctScaledScore
    };
  }, [durationMinutes, wordsTyped, keyDepressions, fullMistakes, halfMistakes, presetConfig]);

  const handleLaunchExamSimulator = () => {
    if (presetConfig.examId) {
      onStartTest(
        presetConfig.examId,
        presetConfig.language,
        durationMinutes * 60,
        presetConfig.language === 'hindi' ? 'remington_gail' : undefined
      );
    } else {
      onStartTest(undefined, 'english', durationMinutes * 60);
    }
  };

  return (
    <div
      id="wpm-calculator-page"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8"
    >
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'WPM & KDPH Calculator' }
        ]}
        onNavigate={onNavigate}
      />

      {/* Header Banner */}
      <header className="rounded-3xl bg-[#0b1f3a] text-white p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-500/20 border border-blue-400/30 text-xs font-bold uppercase tracking-wider text-blue-200">
          <Calculator className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>Official Typing Speed, KDPH & Mistake Deduction Calculator</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
          Typing Speed (WPM) & KDPH Calculator
        </h1>

        <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
          Calculate your Gross WPM, Net WPM, KDPH (Key Depressions Per Hour), Error Percentage, and qualification status according to official SSC CHSL, CGL DEST, MP CPCT, and RRB NTPC evaluation rules.
        </p>

        {/* Preset Selector Chips */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          {EXAM_PRESETS.map((p) => {
            const isSelected = selectedPreset === p.id;
            return (
              <button
                key={p.id}
                id={`preset-${p.id}`}
                type="button"
                onClick={() => handlePresetSelect(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-400/40'
                    : 'bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-bold text-base text-slate-900 dark:text-white">
                Test Inputs ({presetConfig.name})
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Duration: {durationMinutes} min
            </span>
          </div>

          <div className="space-y-4">
            {/* Duration Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="calc-duration-input"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between"
              >
                <span>Test Duration (Minutes)</span>
                <span className="text-blue-600 dark:text-blue-400 font-mono font-bold">
                  {durationMinutes} min
                </span>
              </label>
              <input
                id="calc-duration-input"
                type="range"
                min={1}
                max={30}
                step={1}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* Total Words Typed */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="calc-words-input"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block"
                >
                  Words Typed
                </label>
                <input
                  id="calc-words-input"
                  type="number"
                  min={0}
                  value={wordsTyped}
                  onChange={(e) => handleWordsChange(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 font-mono"
                />
              </div>

              {/* Total Key Depressions / Characters */}
              <div className="space-y-1.5">
                <label
                  htmlFor="calc-kd-input"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block"
                >
                  Key Depressions (Keystrokes)
                </label>
                <input
                  id="calc-kd-input"
                  type="number"
                  min={0}
                  value={keyDepressions}
                  onChange={(e) => handleKeyDepressionsChange(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 font-mono"
                />
              </div>
            </div>

            {/* Mistakes Section */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Mistakes Breakdown
                </span>
                <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                  {calculations.equivalentMistakes} Equivalent Mistakes
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="calc-full-mistakes-input"
                    className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block"
                  >
                    Full Mistakes (1.0 each)
                  </label>
                  <input
                    id="calc-full-mistakes-input"
                    type="number"
                    min={0}
                    max={wordsTyped}
                    value={fullMistakes}
                    onChange={(e) => setFullMistakes(Math.min(wordsTyped, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white font-mono"
                  />
                  <p className="text-[10px] text-slate-400">
                    Omissions, substitutions, added words
                  </p>
                </div>

                {presetConfig.hasHalfMistakes ? (
                  <div className="space-y-1">
                    <label
                      htmlFor="calc-half-mistakes-input"
                      className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block"
                    >
                      Half Mistakes (0.5 each)
                    </label>
                    <input
                      id="calc-half-mistakes-input"
                      type="number"
                      min={0}
                      max={wordsTyped}
                      value={halfMistakes}
                      onChange={(e) => setHalfMistakes(Math.min(wordsTyped, Math.max(0, Number(e.target.value) || 0)))}
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white font-mono"
                    />
                    <p className="text-[10px] text-slate-400">
                      Spelling, case, punctuation, spacing
                    </p>
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/50 text-[11px] text-slate-500 dark:text-slate-400 flex items-center">
                    This exam treats all incorrect words as full mistakes.
                  </div>
                )}
              </div>
            </div>

            {/* Official Formula Info */}
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">{presetConfig.name} Rule Note:</p>
                <p className="mt-0.5 text-[11px] text-blue-800 dark:text-blue-300 leading-relaxed">
                  {presetConfig.officialFormulaNote}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Outputs Card */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
            {/* Qualification Status Badge */}
            <div
              id="calc-qualification-badge"
              className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                calculations.qualifyingStatus === 'qualified'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {calculations.qualifyingStatus === 'qualified' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <h3 className="font-black text-base sm:text-lg">
                    {calculations.qualifyingStatus === 'qualified'
                      ? 'QUALIFIED / SPEED TARGET MET'
                      : 'NOT QUALIFIED / BELOW BENCHMARK'}
                  </h3>
                  <p className="text-xs mt-0.5">
                    {calculations.qualifyingStatus === 'qualified'
                      ? presetConfig.id === 'cpct'
                        ? `Meets ${presetConfig.name} qualifying speed (${calculations.netWpm} NWPM ≥ ${presetConfig.targetWpm} NWPM = ${calculations.cpctScaledScore}% scaled score; no separate error % limit)`
                        : `Meets ${presetConfig.name} standards (Net WPM ≥ ${presetConfig.targetWpm}, Errors ≤ ${presetConfig.allowedErrorPercent}%)`
                      : calculations.disqualificationReason}
                  </p>
                </div>
              </div>
            </div>

            {/* Big Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Net WPM
                </span>
                <span
                  id="calc-net-wpm"
                  className="block text-2xl sm:text-3xl font-black text-blue-700 dark:text-blue-400 font-mono mt-1"
                >
                  {calculations.netWpm}
                </span>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  Target: {presetConfig.targetWpm}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Gross WPM
                </span>
                <span
                  id="calc-gross-wpm"
                  className="block text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono mt-1"
                >
                  {calculations.grossWpm}
                </span>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  Raw speed
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  KDPH
                </span>
                <span
                  id="calc-kdph"
                  className="block text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 font-mono mt-1"
                >
                  {calculations.kdph.toLocaleString()}
                </span>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  Key Depressions/hr
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Error %
                </span>
                <span
                  id="calc-error-percent"
                  className={`block text-2xl sm:text-3xl font-black font-mono mt-1 ${
                    presetConfig.allowedErrorPercent === undefined ||
                    calculations.errorPercent <= presetConfig.allowedErrorPercent
                      ? 'text-emerald-600'
                      : 'text-rose-600'
                  }`}
                >
                  {calculations.errorPercent}%
                </span>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  {presetConfig.allowedErrorPercent !== undefined
                    ? `Allowed: ≤${presetConfig.allowedErrorPercent}%`
                    : 'No separate error limit (NWPM only)'}
                </span>
              </div>
            </div>

            {/* Step-by-Step Breakdown */}
            <div className="space-y-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-4">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Calculation Breakdown
              </h4>
              <div className="space-y-1.5 font-mono text-slate-600 dark:text-slate-300">
                <div className="flex flex-wrap justify-between gap-x-2 gap-y-0.5 py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Gross Words per Minute:</span>
                  <span className="font-bold">
                    {wordsTyped} words / {durationMinutes} min = {calculations.grossWpm} WPM
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-x-2 gap-y-0.5 py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Mistake Equivalent Deductions:</span>
                  <span className="font-bold text-rose-600">
                    {calculations.equivalentMistakes} mistakes
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-x-2 gap-y-0.5 py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Hourly Keystroke Rate (KDPH):</span>
                  <span className="font-bold">
                    ({keyDepressions} / {durationMinutes}) × 60 = {calculations.kdph.toLocaleString()} KDPH
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-x-2 gap-y-0.5 py-1">
                  <span>Accuracy:</span>
                  <span className="font-bold text-emerald-600">
                    {calculations.accuracy}%
                  </span>
                </div>
              </div>
            </div>

            {/* Action CTA */}
            <div className="pt-2">
              <button
                id="calc-practice-cta"
                type="button"
                onClick={handleLaunchExamSimulator}
                className="w-full py-3 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Practice {presetConfig.name} Exam Simulator</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FAQs and Guide Section */}
      <section className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
          <h2 className="text-xl sm:text-2xl font-black text-[#0b1f3a] dark:text-white">
            Typing Speed Calculation FAQ & Exam Standards
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white">Gross WPM vs Net WPM me kya antar hai?</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Gross WPM aapki total typing speed hoti hai bina galtiyon ko minus kiye (Total Words / Minutes). Net WPM me aapki galtiyon ki penalty minus ki jaati hai. Sarkari merit aur cut-offs sirf Net WPM par bante hain.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white">KDPH (Key Depressions Per Hour) kaise banta hai?</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Standard typing rules ke anusaar 5 key depressions = 1 word hota hai. Agar aap 30 WPM type karte hain, to 30 × 5 = 150 keystrokes per minute, yaani 150 × 60 = 9000 KDPH! SSC CGL DEST me 8000 KDPH target hota hai.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white">Full Mistakes vs Half Mistakes kya hote hain?</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              SSC aur High Court exams me shabdon ka choot jana (omission) ya galat shabd likhna Full Mistake (1 penalty) maana jata hai. Spelling galti, capital/small letter galti, ya space ki galti Half Mistake (0.5 penalty) hoti hai.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white">RRB NTPC ka 5% Mistake Rebate kaise kaam karta hai?</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Railway NTPC exam me aapke total words ka 5% galtiyan maaf hoti hain. Us 5% se upar har ek galti par 10 shabdon ki bhaari penalty lagti hai! Isliye Railway me accuracy sabse ahem hoti hai.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
