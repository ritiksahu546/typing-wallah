export type WordLimitOption = 'all' | '100' | '200' | '300' | '420';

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
export function getRecommendedWordLimitForDuration(durationSeconds: number): WordLimitOption {
  if (durationSeconds <= 60) return '100';
  if (durationSeconds <= 180) return '200';
  if (durationSeconds <= 300) return '300';
  if (durationSeconds <= 600) return '420';
  return 'all';
}
