// Original TypingWallah Speed Lab helpers: clean speed test word stream,
// weak-key tracking and weak-key drill generation. No competitor code/text.
export const WEAK_KEYS_STORAGE_KEY = 'tw_weak_keys_v1';
export const SPEED_LAB_BEST_KEY = 'tw_speed_lab_best_v1';
/** Homepage Quick speed test se chuni duration Speed Lab tak le jaane ki key. */
export const SPEED_LAB_SECONDS_KEY = 'tw_speed_lab_seconds';
export const SPEED_LAB_DURATIONS = [15, 30, 60] as const;

/** Sirf 15/30/60 hi valid hai; kuch aur aaye to null (default 30 chalega). */
export function parseSpeedLabSeconds(raw: string | null | undefined): number | null {
  const n = Number(raw);
  return (SPEED_LAB_DURATIONS as readonly number[]).includes(n) ? n : null;
}

export const SPEED_WORDS = (
  'the of and a to in is you that it he was for on are as with his they i at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw left few while along might close something seem next hard open example begin life always those both paper together got group often run office letter report notice clerk court record file data entry speed accuracy practice keyboard finger home row daily result exam government service public general order department application candidate selection process training skill computer document quick quite question quality require square equal frequent request equipment quarter quiet size zone zero organize recognize citizen prize freeze breeze jazz puzzle quiz unique technique sequence consequence adequate liquid acquire'
).split(' ');

export type WeakKeyCounts = Record<string, number>;

export function parseWeakKeys(raw: string | null): WeakKeyCounts {
  if (!raw) return {};
  try {
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object') return {};
    const out: WeakKeyCounts = {};
    for (const [k, v] of Object.entries(obj)) {
      if (/^[a-z]$/.test(k) && typeof v === 'number' && v > 0) out[k] = Math.min(9999, Math.floor(v));
    }
    return out;
  } catch { return {}; }
}

export function recordWeakKey(counts: WeakKeyCounts, expected: string): WeakKeyCounts {
  const k = expected.toLowerCase();
  if (!/^[a-z]$/.test(k)) return counts;
  return { ...counts, [k]: (counts[k] || 0) + 1 };
}

export function topWeakKeys(counts: WeakKeyCounts, n = 5): string[] {
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
}

/** Words biased toward weak keys (original drill, not copied). */
export function buildWordStream(count: number, weakKeys: string[] = [], rand: () => number = Math.random): string[] {
  const weak = weakKeys.filter((k) => /^[a-z]$/.test(k));
  const biased = weak.length
    ? SPEED_WORDS.filter((w) => weak.some((k) => w.includes(k)))
    : [];
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const pool = biased.length && rand() < 0.65 ? biased : SPEED_WORDS;
    let w = pool[Math.floor(rand() * pool.length)];
    if (w === out[out.length - 1]) w = pool[(pool.indexOf(w) + 7) % pool.length];
    out.push(w);
  }
  return out;
}

export function speedStats(correctChars: number, totalTyped: number, elapsedSeconds: number) {
  const minutes = Math.max(elapsedSeconds, 1) / 60;
  const safeTotal = Math.max(0, totalTyped);
  const safeCorrect = Math.min(Math.max(0, correctChars), safeTotal);
  return {
    wpm: Math.round(safeCorrect / 5 / minutes),
    // 2 decimal tak: ek substitution 6/7 = 85.71% dikhe, 86 ya 71 nahi.
    accuracy: safeTotal ? Math.round((safeCorrect / safeTotal) * 10000) / 100 : 100,
  };
}

/**
 * Keystroke accuracy for one submitted word (separator space included
 * in BOTH numerator and denominator: pressing space to move to the
 * next word is a valid separator keystroke, so it always earns its
 * 1 correct character — freeze typed as frezze is one substitution,
 * 5 correct letters + 1 separator = 6/7 = 85.71%, never 5/7 = 71%).
 * Total = typed letters + the separator + any omitted expected
 * letters, so skipping letters with an early space cannot inflate
 * accuracy. Extra (inserted) letters count in the total with no
 * correct credit. Omitted/substituted expected letters are reported
 * as weak keys for the Weak-Key Drill.
 */
export function scoreTypedWord(word: string, typed: string) {
  let correct = 0;
  const weakExpected: string[] = [];
  [...typed].forEach((c, i) => {
    if (word[i] === c) correct++;
    else if (word[i]) weakExpected.push(word[i]);
  });
  const omitted = Math.max(0, word.length - typed.length);
  if (omitted) weakExpected.push(...word.slice(typed.length));
  return {
    correct: correct + 1, // valid separator space
    total: typed.length + 1 + omitted,
    weakExpected,
  };
}

/**
 * Live totals for the whole Speed Lab round: submitted words (scored
 * by scoreTypedWord, separator included) plus the in-progress word
 * (positional matches over typed letters; its separator is counted
 * only once space is actually pressed, and omitted letters are only
 * charged on submission). The same totals feed the live display and
 * the final result at timer expiry, so live and final accuracy/WPM
 * can never disagree. Backspace simply shortens `typed`, so a
 * corrected letter is scored on what remains typed.
 */
export function speedLabTotals(
  done: { correct: number; total: number }[],
  currentWord: string,
  typed: string,
) {
  let correct = done.reduce((s, d) => s + d.correct, 0);
  let total = done.reduce((s, d) => s + d.total, 0);
  [...typed].forEach((c, i) => { if (currentWord[i] === c) correct++; });
  total += typed.length;
  return { correct, total };
}
