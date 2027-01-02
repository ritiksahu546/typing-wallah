import { ExamId, Language } from '../types';
import { CPCT_QUALIFYING_NWPM, getCpctScaledScorePercent } from '../engine/examScoring';

/**
 * WPM calculator presets + benchmark evaluation.
 * Ek hi target metric (benchmarkLabel, e.g. "35 Net WPM") display aur
 * pass/fail comparator dono me use hota hai — pehle badge kuch aur
 * shartein dikhata tha aur comparator kuch aur check karta tha
 * (RRB par error limit dikhta tha jo check hi nahi hota tha, DEST par
 * KDPH check hota tha jo dikhta nahi tha). Exam benchmarks unchanged:
 * jahan exam ki asli shart error %/KDPH bhi hai, wo benchmarkConditions
 * me saaf likhi hai aur comparator wahi check karta hai.
 */

export type ExamCalculatorPreset =
  | 'general'
  | 'ssc-chsl'
  | 'ssc-cgl-dest'
  | 'cpct'
  | 'rrb-ntpc'
  | 'high-court';

export interface ExamRuleConfig {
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

export const EXAM_PRESETS: ExamRuleConfig[] = [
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

export interface WpmCalculatorInputs {
  durationMinutes: number;
  wordsTyped: number;
  keyDepressions: number;
  fullMistakes: number;
  halfMistakes: number;
}

export type CpctCalculatorLanguage = 'english' | 'hindi';

export function calculateWpmBenchmark(
  presetConfig: ExamRuleConfig,
  inputs: WpmCalculatorInputs,
  cpctLanguage: CpctCalculatorLanguage = presetConfig.language === 'english' ? 'english' : 'hindi'
) {
  const mins = Math.max(0.1, inputs.durationMinutes);
  const totalWords = Math.max(0, inputs.wordsTyped);
  const totalChars = Math.max(0, inputs.keyDepressions);
  const equivalentMistakes = Math.min(
    totalWords,
    presetConfig.hasHalfMistakes ? inputs.fullMistakes + inputs.halfMistakes * 0.5 : inputs.fullMistakes
  );
  const grossWpm = Math.round((totalWords / mins) * 10) / 10;
  const kdph = Math.round((totalChars / mins) * 60);
  const errorPercent = totalWords > 0
    ? Math.min(100, Math.round((equivalentMistakes / totalWords) * 1000) / 10)
    : 0;
  const accuracy = Math.max(0, Math.round((100 - errorPercent) * 10) / 10);

  // Single target metric: yahi label page par dikhta hai aur yahi
  // comparator ka target hai.
  // CPCT cutoff language-specific hai (official: English 30 NWPM,
  // Hindi 20 NWPM — CPCT_QUALIFYING_NWPM, examScoring). Pehle preset
  // Hindi par fixed tha, isliye 25 NWPM English par bhi Benchmark Met
  // dikhta tha. Ab chuni hui language ka cutoff hi label + comparator
  // dono me jata hai (single source).
  const cpctTargetWpm = CPCT_QUALIFYING_NWPM[cpctLanguage];
  const effectiveTargetWpm = presetConfig.id === 'cpct' ? cpctTargetWpm : presetConfig.targetWpm;
  const benchmarkLabel = presetConfig.id === 'cpct'
    ? `${cpctTargetWpm} NWPM (${cpctLanguage === 'english' ? 'English' : 'Hindi'})`
    : `${presetConfig.targetWpm} Net WPM`;
  const benchmarkConditions: string[] = [`${benchmarkLabel} or more`];
  if (presetConfig.id === 'ssc-cgl-dest') benchmarkConditions.push(`${presetConfig.targetKdph.toLocaleString()} KDPH or more`);
  if (presetConfig.id !== 'cpct' && presetConfig.id !== 'rrb-ntpc' && presetConfig.allowedErrorPercent !== undefined) {
    benchmarkConditions.push(`errors ${presetConfig.allowedErrorPercent}% or less`);
  }
  if (presetConfig.id === 'rrb-ntpc') benchmarkConditions.push('after 5% mistake rebate (10-word penalty per extra mistake)');

  let netWpm = 0;
  let qualifyingStatus: 'qualified' | 'disqualified' = 'qualified';
  let disqualificationReason = '';

  if (presetConfig.id === 'rrb-ntpc') {
    const allowedRebate = Math.round(totalWords * 0.05);
    const penaltyWords = Math.max(0, equivalentMistakes - allowedRebate) * 10;
    netWpm = Math.round((Math.max(0, totalWords - penaltyWords) / mins) * 10) / 10;
    if (netWpm < presetConfig.targetWpm) {
      qualifyingStatus = 'disqualified';
      disqualificationReason = `Net WPM (${netWpm}) is below the benchmark of ${benchmarkLabel}.`;
    }
  } else if (presetConfig.id === 'cpct') {
    const correctWords = Math.max(0, totalWords - equivalentMistakes);
    netWpm = Math.round((correctWords / mins) * 10) / 10;
    if (netWpm < effectiveTargetWpm) {
      qualifyingStatus = 'disqualified';
      disqualificationReason = `Net WPM (${netWpm}) is below the CPCT ${cpctLanguage === 'english' ? 'English' : 'Hindi'} benchmark of ${benchmarkLabel}.`;
    }
  } else {
    netWpm = Math.max(0, Math.round((grossWpm - equivalentMistakes / mins) * 10) / 10);
    if (netWpm < presetConfig.targetWpm) {
      qualifyingStatus = 'disqualified';
      disqualificationReason = `Net WPM (${netWpm}) is below the benchmark of ${benchmarkLabel}.`;
    } else if (presetConfig.id === 'ssc-cgl-dest' && kdph < presetConfig.targetKdph) {
      qualifyingStatus = 'disqualified';
      disqualificationReason = `KDPH (${kdph.toLocaleString()}) is below the benchmark of ${presetConfig.targetKdph.toLocaleString()} KDPH.`;
    } else if (
      presetConfig.allowedErrorPercent !== undefined &&
      errorPercent > presetConfig.allowedErrorPercent
    ) {
      qualifyingStatus = 'disqualified';
      disqualificationReason = `Error rate (${errorPercent}%) exceeds the benchmark limit of ${presetConfig.allowedErrorPercent}%.`;
    }
  }

  const cpctScaledScore = presetConfig.id === 'cpct'
    ? getCpctScaledScorePercent(netWpm, cpctLanguage)
    : undefined;

  return {
    grossWpm, netWpm, kdph, errorPercent, accuracy, equivalentMistakes,
    qualifyingStatus, disqualificationReason, cpctScaledScore,
    benchmarkLabel, benchmarkConditions,
    cpctLanguage: presetConfig.id === 'cpct' ? cpctLanguage : undefined,
    effectiveTargetWpm,
  };
}
