import React, { useMemo, useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout, Language } from '../types';
import { PageHead } from '../components/PageHead';
import { EXAM_PRESETS, ExamCalculatorPreset, CpctCalculatorLanguage, calculateWpmBenchmark } from '../utils/wpmCalculator';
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

export const WpmCalculatorPage: React.FC<WpmCalculatorPageProps> = ({
  onNavigate,
  onStartTest
}) => {
  const [selectedPreset, setSelectedPreset] = useState<ExamCalculatorPreset>('general');
  // CPCT ke dono section ke cutoff alag hain (English 30 NWPM,
  // Hindi 20 NWPM) — language saaf chunna zaroori hai, default English.
  const [cpctLanguage, setCpctLanguage] = useState<CpctCalculatorLanguage>('english');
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
      const targetForEstimate = cfg.id === 'cpct'
        ? (cpctLanguage === 'english' ? 30 : 20)
        : cfg.targetWpm;
      const estWords = Math.round(targetForEstimate * cfg.defaultDurationMin * 1.05);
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

  const calculations = useMemo(
    () => calculateWpmBenchmark(presetConfig, {
      durationMinutes, wordsTyped, keyDepressions, fullMistakes, halfMistakes,
    }, cpctLanguage),
    [durationMinutes, wordsTyped, keyDepressions, fullMistakes, halfMistakes, presetConfig, cpctLanguage]
  );

  const handleLaunchExamSimulator = () => {
    if (presetConfig.examId) {
      const launchLanguage = presetConfig.id === 'cpct' ? cpctLanguage : presetConfig.language;
      onStartTest(
        presetConfig.examId,
        launchLanguage,
        durationMinutes * 60,
        launchLanguage === 'hindi' ? 'remington_gail' : undefined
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

      {/* Header Banner */}
      <PageHead title="Typing speed &amp; accuracy calculator" desc="Calculate standard WPM, accuracy and characters per hour. Exam-specific penalty formulas belong to each exam profile." onNavigate={onNavigate} />
      <div className="tw-section-band space-y-4">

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
                    : 'bg-[#f0f3fa] hover:bg-[#edf1ff] text-[#53637a] hover:text-[#14233b] dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        {/* CPCT language selector: English/Hindi cutoff alag hai */}
        {selectedPreset === 'cpct' && (
          <div id="cpct-language-selector" className="pt-3 flex flex-wrap items-center gap-2" role="group" aria-label="CPCT typing language">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              CPCT Language:
            </span>
            {([
              { id: 'english', label: 'English — 30 NWPM cutoff' },
              { id: 'hindi', label: 'Hindi — 20 NWPM cutoff' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                id={`cpct-language-${opt.id}`}
                type="button"
                aria-pressed={cpctLanguage === opt.id}
                onClick={() => setCpctLanguage(opt.id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  cpctLanguage === opt.id
                    ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-400/40'
                    : 'bg-[#f0f3fa] hover:bg-[#edf1ff] text-[#53637a] hover:text-[#14233b] dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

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
                    {presetConfig.id === 'general'
                      ? calculations.qualifyingStatus === 'qualified'
                        ? 'GENERAL TARGET MET'
                        : 'BELOW GENERAL TARGET'
                      : calculations.qualifyingStatus === 'qualified'
                        ? 'BENCHMARK MET'
                        : 'BELOW BENCHMARK'}
                  </h3>
                  <p className="text-xs mt-0.5">
                    {calculations.qualifyingStatus === 'qualified'
                      ? presetConfig.id === 'cpct'
                        ? `Meets ${presetConfig.name} benchmark: ${calculations.benchmarkConditions.join(', ')} (${calculations.netWpm} NWPM = ${calculations.cpctScaledScore}% scaled score; no separate error % limit)`
                        : `Meets ${presetConfig.name} benchmark: ${calculations.benchmarkConditions.join(', ')}`
                      : calculations.disqualificationReason}
                    {presetConfig.id === 'general' && (
                      <> This is a general practice target only — every exam has its own cutoff, so this is not a qualification for any exam.</>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Single benchmark statement: yahi ek target display hai aur
                comparator bhi yahi benchmarkConditions check karta hai —
                alag-alag cards par alag benchmark labels nahi. */}
            <p id="calc-benchmark-statement" className="text-center text-sm font-bold text-slate-800 dark:text-slate-100">
              Benchmark: {calculations.benchmarkConditions.join(', ')}
            </p>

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
                  After errors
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
                    presetConfig.id === 'rrb-ntpc' ||
                    presetConfig.allowedErrorPercent === undefined ||
                    calculations.errorPercent <= presetConfig.allowedErrorPercent
                      ? 'text-emerald-600'
                      : 'text-rose-600'
                  }`}
                >
                  {calculations.errorPercent}%
                </span>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  {presetConfig.id === 'rrb-ntpc'
                    ? '5% rebate, then 10-word penalty'
                    : presetConfig.allowedErrorPercent !== undefined
                      ? 'Mistake rate'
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
              Gross WPM aapki total typing speed hoti hai bina galtiyon ko minus kiye (Total Words / Minutes). Net WPM me aapki galtiyon ki penalty minus ki jaati hai. Har exam ka apna rule hota hai — kuch Net WPM par, kuch KDPH ya error % par bhi cut-off rakhte hain, isliye upar apna exam preset chunein.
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
