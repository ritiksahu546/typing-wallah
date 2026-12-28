import {
  ExamId,
  ExamTargetGap,
  Language,
  MistakeCategory,
  MistakeDetailEntry,
  SessionDiagnostics,
  SpeedSnapshot,
  TypingMetrics,
  WeakKeyStat
} from '../types';
import { EXAMS_DATA } from '../data/exams';
import { splitGraphemes } from './examScoring';

const PUNCTUATION_RE = /[.,/#!$%^&*;:{}=\-_`~()?"'‘’“”–—।॥]/g;

function normalizeWord(word: string): string {
  return word.normalize('NFC');
}

function classifyWordMistake(targetWord: string, typedWord: string): { category: MistakeCategory; severity: 'full' | 'half' } {
  if (targetWord.toLowerCase() === typedWord.toLowerCase()) {
    return { category: 'capitalization', severity: 'half' };
  }
  const cleanTgt = targetWord.replace(PUNCTUATION_RE, '');
  const cleanTyp = typedWord.replace(PUNCTUATION_RE, '');
  if (cleanTgt.length > 0 && cleanTgt.toLowerCase() === cleanTyp.toLowerCase()) {
    return { category: 'punctuation', severity: 'half' };
  }

  const tgtG = splitGraphemes(targetWord);
  const typG = splitGraphemes(typedWord);
  const maxLen = Math.max(tgtG.length, typG.length);
  const minLen = Math.min(tgtG.length, typG.length);
  let mismatches = maxLen - minLen;
  for (let i = 0; i < minLen; i++) {
    if (tgtG[i] !== typG[i]) mismatches++;
  }
  if (mismatches <= 1 || (mismatches <= 2 && tgtG.length >= 4)) {
    return { category: 'spelling', severity: 'half' };
  }
  return { category: 'substituted', severity: 'full' };
}

/**
 * Computes word-by-word mistake entries and weak target words aligned identically
 * to the official exam scoring engine (omission/extra lookahead of 1).
 */
export function extractMistakeEntries(
  typedText: string,
  targetText: string
): { mistakes: MistakeDetailEntry[]; weakWords: string[] } {
  const normTarget = normalizeWord(targetText || '');
  const normTyped = normalizeWord(typedText || '');

  const targetWords = normTarget.trim().split(/\s+/).filter(Boolean);
  const typedWords = normTyped.trim().split(/\s+/).filter(Boolean);

  const mistakes: MistakeDetailEntry[] = [];
  const weakWordCounts = new Map<string, number>();

  const recordWeakWord = (w: string) => {
    const clean = w.trim();
    if (!clean) return;
    weakWordCounts.set(clean, (weakWordCounts.get(clean) || 0) + 1);
  };

  let tgtIdx = 0;
  for (let i = 0; i < typedWords.length; i++) {
    const typ = typedWords[i];
    const tgt = targetWords[tgtIdx];

    if (tgt === undefined) {
      mistakes.push({
        index: i + 1,
        targetWord: '—',
        typedWord: typ,
        category: 'extra',
        severity: 'full'
      });
      continue;
    }

    if (tgt === typ) {
      tgtIdx++;
      continue;
    }

    if (tgtIdx + 1 < targetWords.length && targetWords[tgtIdx + 1] === typ) {
      mistakes.push({
        index: tgtIdx + 1,
        targetWord: tgt,
        typedWord: '— (omitted)',
        category: 'omitted',
        severity: 'full'
      });
      recordWeakWord(tgt);
      tgtIdx += 2;
      continue;
    }

    if (i + 1 < typedWords.length && typedWords[i + 1] === tgt) {
      mistakes.push({
        index: tgtIdx + 1,
        targetWord: '—',
        typedWord: typ,
        category: 'extra',
        severity: 'full'
      });
      continue;
    }

    const { category, severity } = classifyWordMistake(tgt, typ);
    mistakes.push({
      index: tgtIdx + 1,
      targetWord: tgt,
      typedWord: typ,
      category,
      severity
    });
    recordWeakWord(tgt);
    tgtIdx++;
  }

  const weakWords = Array.from(weakWordCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([w]) => w);

  return { mistakes: mistakes.slice(0, 120), weakWords };
}

/**
 * Analyzes grapheme-level expected keys/characters across typed words to pinpoint
 * the user's highest-error keys honestly from the completed session.
 */
export function extractWeakKeys(typedText: string, targetText: string): WeakKeyStat[] {
  const normTarget = normalizeWord(targetText || '').trim().split(/\s+/).filter(Boolean);
  const normTyped = normalizeWord(typedText || '').trim().split(/\s+/).filter(Boolean);

  const stats = new Map<string, { expected: number; errors: number }>();

  const bump = (rawKey: string, isError: boolean) => {
    const key = rawKey.length === 0 ? '' : rawKey;
    if (!key || /\s/.test(key)) return;
    const prev = stats.get(key) || { expected: 0, errors: 0 };
    prev.expected += 1;
    if (isError) prev.errors += 1;
    stats.set(key, prev);
  };

  let tgtIdx = 0;
  for (let i = 0; i < normTyped.length; i++) {
    const typ = normTyped[i];
    const tgt = normTarget[tgtIdx];
    if (!tgt) break;

    if (tgt === typ) {
      for (const g of splitGraphemes(tgt)) bump(g, false);
      tgtIdx++;
      continue;
    }

    if (tgtIdx + 1 < normTarget.length && normTarget[tgtIdx + 1] === typ) {
      for (const g of splitGraphemes(tgt)) bump(g, true);
      for (const g of splitGraphemes(normTarget[tgtIdx + 1])) bump(g, false);
      tgtIdx += 2;
      continue;
    }

    if (i + 1 < normTyped.length && normTyped[i + 1] === tgt) {
      continue;
    }

    const tgtG = splitGraphemes(tgt);
    const typG = splitGraphemes(typ);
    for (let gIdx = 0; gIdx < tgtG.length; gIdx++) {
      bump(tgtG[gIdx], typG[gIdx] !== tgtG[gIdx]);
    }
    tgtIdx++;
  }

  return Array.from(stats.entries())
    .filter(([, s]) => s.errors > 0)
    .map(([key, s]) => ({
      key,
      displayKey: key === ' ' ? 'Space' : key,
      expectedCount: s.expected,
      errorCount: s.errors,
      missRate: Number(((s.errors / Math.max(1, s.expected)) * 100).toFixed(1))
    }))
    .sort((a, b) => b.errorCount - a.errorCount || b.missRate - a.missRate)
    .slice(0, 8);
}

/**
 * Generates deterministic, rule-based improvement tips strictly from real test metrics.
 */
export function buildRuleBasedRecommendations(params: {
  metrics: TypingMetrics;
  weakKeys: WeakKeyStat[];
  mistakes: MistakeDetailEntry[];
  language: Language;
  examTargetGap?: ExamTargetGap;
}): string[] {
  const tips: string[] = [];
  const { metrics, weakKeys, mistakes, language, examTargetGap } = params;

  if (examTargetGap && examTargetGap.wpmGap > 0) {
    tips.push(
      `Speed Gap: You need +${examTargetGap.wpmGap} Net WPM to reach the ${examTargetGap.examName} qualifying benchmark (${examTargetGap.requiredWpm} WPM). Focus on consistent rhythm over rushing.`
    );
  } else if (
    examTargetGap &&
    examTargetGap.wpmGap <= 0 &&
    (examTargetGap.requiredAccuracy === undefined ||
      metrics.accuracy >= examTargetGap.requiredAccuracy)
  ) {
    tips.push(
      examTargetGap.requiredAccuracy === undefined
        ? `Qualifying pace achieved for ${examTargetGap.examName}! This exam qualifies on net speed alone, so keep correct-word speed above ${examTargetGap.requiredWpm} NWPM on full-duration mocks to lock in a safe margin.`
        : `Qualifying pace achieved for ${examTargetGap.examName}! Maintain ${Math.max(95, examTargetGap.requiredAccuracy)}%+ accuracy on full-duration mocks to lock in a safe margin.`
    );
  }

  if (metrics.accuracy < 90) {
    tips.push(
      `Accuracy Priority (${metrics.accuracy}%): Slow down by 4–6 WPM and aim for 94%+ accuracy before pushing top speed. Errors penalize Net WPM heavily.`
    );
  }

  if (metrics.backspaceCount >= Math.max(10, Math.round(metrics.totalChars / 18))) {
    tips.push(
      `High Backspace Usage (${metrics.backspaceCount}): Try typing 3–5 minute sessions with Backspace Lock enabled to build first-stroke accuracy.`
    );
  }

  const capErrors = mistakes.filter((m) => m.category === 'capitalization').length;
  const punctErrors = mistakes.filter((m) => m.category === 'punctuation').length;
  const omittedErrors = mistakes.filter((m) => m.category === 'omitted').length;

  if (omittedErrors >= 2) {
    tips.push(
      `Avoid Word Skips: ${omittedErrors} omitted word(s) detected. Track the highlighted word before pressing Space.`
    );
  }
  if (capErrors >= 2) {
    tips.push(
      `Shift/Capitalization Discipline: ${capErrors} capitalization half-mistakes occurred. Hold opposite-hand Shift cleanly.`
    );
  }
  if (punctErrors >= 2) {
    tips.push(
      `Punctuation Check: ${punctErrors} punctuation half-mistakes detected${language === 'hindi' ? ' (including Purna Viram ।)' : ''}.`
    );
  }

  if (weakKeys.length > 0) {
    const topKeys = weakKeys
      .slice(0, 4)
      .map((k) => `"${k.displayKey}"`)
      .join(', ');
    tips.push(`Weak Keys Drill: Practice ${topKeys} slowly to eliminate recurring character slips.`);
  }

  if (tips.length === 0) {
    tips.push(
      'Strong clean run! Try a longer exam-duration mock test or higher difficulty syllabus passage next.'
    );
  }

  return tips.slice(0, 5);
}

export function buildSessionDiagnostics(params: {
  typedText: string;
  targetText: string;
  metrics: TypingMetrics;
  speedSnapshots: SpeedSnapshot[];
  examId: ExamId | 'general';
  language: Language;
}): SessionDiagnostics {
  const { typedText, targetText, metrics, speedSnapshots, examId, language } = params;
  const { mistakes, weakWords } = extractMistakeEntries(typedText, targetText);
  const weakKeys = extractWeakKeys(typedText, targetText);

  let examTargetGap: ExamTargetGap | undefined;
  const examConfig = examId !== 'general' ? EXAMS_DATA[examId] : null;
  if (examConfig) {
    const requiredWpm =
      language === 'hindi'
        ? examConfig.qualifyingHindiWpm || 25
        : examConfig.qualifyingEnglishWpm || 30;
    // CPCT qualifies on NWPM alone; it has no accuracy/error cutoff to gap against.
    const requiredAccuracy =
      examId === 'cpct'
        ? undefined
        : Math.max(80, 100 - (examConfig.allowedErrorPercent ?? 10));
    const kdphTarget = metrics.usesKdph ? metrics.kdphTarget : undefined;
    examTargetGap = {
      examName: examConfig.name,
      requiredWpm,
      actualWpm: metrics.netWpm,
      wpmGap: Number((requiredWpm - metrics.netWpm).toFixed(1)),
      requiredAccuracy,
      actualAccuracy: metrics.accuracy,
      accuracyGap:
        requiredAccuracy !== undefined
          ? Number((requiredAccuracy - metrics.accuracy).toFixed(1))
          : undefined,
      kdphTarget,
      actualKdph: kdphTarget ? metrics.kdph : undefined,
      kdphGap: kdphTarget ? Math.round(kdphTarget - (metrics.kdph || 0)) : undefined
    };
  }

  const timeline = [...speedSnapshots];
  if (
    timeline.length === 0 ||
    timeline[timeline.length - 1].elapsedSeconds < Math.floor(metrics.elapsedSeconds)
  ) {
    timeline.push({
      elapsedSeconds: Math.max(1, Math.round(metrics.elapsedSeconds)),
      grossWpm: metrics.grossWpm,
      netWpm: metrics.netWpm,
      accuracy: metrics.accuracy
    });
  }

  const recommendations = buildRuleBasedRecommendations({
    metrics,
    weakKeys,
    mistakes,
    language,
    examTargetGap
  });

  return {
    speedTimeline: timeline,
    weakKeys,
    weakWords,
    mistakes,
    examTargetGap,
    recommendations
  };
}

/**
 * Generates a focused local-only practice drill repeating the candidate's real weak words
 * (minimum 20 words so it works directly inside the typing test engine).
 */
export function buildMistakePracticeText(weakWords: string[]): string {
  const unique = Array.from(new Set(weakWords.map((w) => w.trim()).filter(Boolean)));
  if (unique.length === 0) return '';
  const result: string[] = [];
  let idx = 0;
  const targetCount = Math.max(24, unique.length * 3);
  while (result.length < targetCount) {
    result.push(unique[idx % unique.length]);
    idx++;
  }
  return result.join(' ');
}
