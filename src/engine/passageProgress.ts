// Shared passage-completion / progress counting.
//
// Auto-submit, the progress counter, the early-submit modal and the
// daily-challenge completion check must all agree on when a passage is
// finished. Pehle har jagah apni copy thi: auto-submit exact final word
// (bina trailing space) par submit kar deta tha, lekin progress counter
// in-progress word ko hamesha minus kar deta tha — isliye 20/20 exact
// words par bhi progress 19/20 dikhta tha (audit 1 Jan 2027).
//
// Rule: a word counts as completed when it is followed by whitespace,
// OR when it is the final target word typed exactly (passage complete,
// no trailing space needed). An incomplete final word never counts.

export function parseTypedWords(typedText: string): string[] {
  if (!typedText || typedText.trim().length === 0) return [];
  return typedText.trim().split(/\s+/);
}

export function isPassageComplete(typedText: string, targetWords: string[]): boolean {
  const totalWords = targetWords.length;
  if (totalWords === 0) return false;
  const typedWords = parseTypedWords(typedText);
  return (
    typedWords.length >= totalWords &&
    (typedText.endsWith(' ') || typedWords[totalWords - 1] === targetWords[totalWords - 1])
  );
}

export function countCompletedWords(typedText: string, targetWords: string[]): number {
  const totalWords = targetWords.length;
  const typedWords = parseTypedWords(typedText);
  if (typedWords.length === 0) return 0;
  if (isPassageComplete(typedText, targetWords)) return totalWords;
  if (/\s$/.test(typedText)) return Math.min(typedWords.length, totalWords);
  // Last word still in progress (and not the exact final word): not counted.
  return Math.max(0, Math.min(typedWords.length - 1, totalWords));
}
