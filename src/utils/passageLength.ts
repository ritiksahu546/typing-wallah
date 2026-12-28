export type WordLimitOption = 'all' | '100' | '200' | '300' | '420' | '450' | '650';

/**
 * Splits a passage into clean whitespace-delimited words.
 */
export function splitPassageWords(content: string): string[] {
  return content.trim().split(/\s+/).filter(Boolean);
}

/**
 * Returns the exact target word array for a passage and selected word limit.
 * - 'all' returns the full passage words as-is.
 * - Numeric limits ('100', '200', '300', '420', or a positive number) always produce
 *   that exact word count, cleanly continuing from the start of the passage if a
 *   custom or shorter passage has fewer base words than requested.
 */
export function buildPassageWords(
  content: string,
  wordLimit: WordLimitOption | number
): string[] {
  const baseWords = splitPassageWords(content);
  if (baseWords.length === 0) return [];
  if (wordLimit === 'all') return baseWords;

  const parsedLimit =
    typeof wordLimit === 'number' ? Math.floor(wordLimit) : parseInt(wordLimit, 10);
  if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
    return baseWords;
  }

  if (baseWords.length >= parsedLimit) {
    return baseWords.slice(0, parsedLimit);
  }

  const expanded: string[] = [];
  while (expanded.length < parsedLimit) {
    const remaining = parsedLimit - expanded.length;
    expanded.push(...baseWords.slice(0, Math.min(remaining, baseWords.length)));
  }
  return expanded;
}

/**
 * Maps a selected test duration (seconds) to an appropriate passage word count so
 * changing duration from 1 min up to 15 min scales the passage length realistically.
 */
export function getRecommendedWordLimitForDuration(
  durationSeconds: number,
  language?: string
): WordLimitOption {
  if (durationSeconds <= 60) return '100';
  if (durationSeconds <= 180) return '200';
  if (durationSeconds <= 300) return '300';
  if (durationSeconds <= 600) return '420';
  // 15-minute official tests (e.g. CPCT): English target 30 NWPM needs a
  // 600-750 word passage, Hindi target 20 NWPM needs 400-500 words, so the
  // passage does not run out before the timer.
  return language === 'hindi' ? '450' : '650';
}

/**
 * Typed/pending word counts for the live word counter.
 * A word counts as completed once a space follows it — except the final
 * passage word, which needs no trailing space: once it is typed in full it
 * is completed, so pending reaches 0 instead of sticking at 1.
 */
export function getWordCounterCounts(
  typedText: string,
  targetWords: string[]
): { completedWordsCount: number; pendingWordsCount: number; totalWordsCount: number } {
  const totalWordsCount = targetWords.length;
  const typedWords = splitPassageWords(typedText);
  let completedWordsCount = 0;
  if (typedWords.length > 0) {
    const finalWordTypedInFull =
      totalWordsCount > 0 &&
      typedWords.length >= totalWordsCount &&
      typedWords[totalWordsCount - 1] === targetWords[totalWordsCount - 1];
    completedWordsCount =
      /\s$/.test(typedText) || finalWordTypedInFull
        ? typedWords.length
        : typedWords.length - 1;
  }
  completedWordsCount = Math.min(Math.max(0, completedWordsCount), totalWordsCount);
  return {
    completedWordsCount,
    pendingWordsCount: totalWordsCount - completedWordsCount,
    totalWordsCount,
  };
}
