import { FontEncoding, HindiKeyboardLayout } from '../types';

export interface KeyMapEntry {
  normal: string;
  shift: string;
}

export type HindiLayoutId = HindiKeyboardLayout | 'devlys_010' | 'krutidev_010';

export interface HindiLayoutMetadata {
  id: HindiLayoutId;
  displayName: string;
  shortLabel: string;
  encoding: FontEncoding;
  encodingLabel: string;
  typingOrder: 'visual_pre_i' | 'logical';
  verified: boolean;
  availability: 'active' | 'pending_verification';
  examNotes: string;
  statusNote: string;
}

/**
 * Separated Font Encoding / Keyboard Layout / Verification Registry.
 * Honesty Rule: Only layouts whose keymaps AND encoding behavior pass deterministic
 * unit tests are marked `verified: true` & `availability: 'active'`.
 * Kruti Dev 010 key positions are active with Mangal Unicode output, derived from
 * the verified converter mapping (round-trip tested). DevLys 010 remains gated
 * until its separate Alt-code table is verified.
 */
export const HINDI_LAYOUT_REGISTRY: HindiLayoutMetadata[] = [
  {
    id: 'remington_gail',
    displayName: 'Remington GAIL (Mangal Unicode)',
    shortLabel: 'Remington GAIL',
    encoding: 'unicode_mangal',
    encodingLabel: 'Mangal Unicode (UTF-8 / NFC)',
    typingOrder: 'visual_pre_i',
    verified: true,
    availability: 'active',
    examNotes: 'MP CPCT, SSC, High Court, BSSC',
    statusNote: 'Verified: supports visual ि (f + consonant) & र् reph ordering plus logical fallback.'
  },
  {
    id: 'remington_cbi',
    displayName: 'Remington CBI (Mangal Unicode)',
    shortLabel: 'Remington CBI',
    encoding: 'unicode_mangal',
    encodingLabel: 'Mangal Unicode (UTF-8 / NFC)',
    typingOrder: 'logical',
    verified: true,
    availability: 'active',
    examNotes: 'UPSSSC, Central/State Indic Input 3',
    statusNote: 'Verified: identical typewriter keys to GAIL with strict logical order (consonant + ि).'
  },
  {
    id: 'inscript',
    displayName: 'InScript (BIS IS 13194 Mangal)',
    shortLabel: 'InScript',
    encoding: 'unicode_mangal',
    encodingLabel: 'Mangal Unicode (UTF-8 / NFC)',
    typingOrder: 'logical',
    verified: true,
    availability: 'active',
    examNotes: 'MP CPCT, Govt of India Standard',
    statusNote: 'Verified: official BIS IS 13194 phonetic layout (vowels left hand, consonants right hand).'
  },
  {
    id: 'krutidev',
    displayName: 'Kruti Dev 010 (Unicode output)',
    shortLabel: 'Kruti Dev 010',
    encoding: 'unicode_mangal',
    encodingLabel: 'Mangal Unicode (UTF-8 / NFC)',
    typingOrder: 'visual_pre_i',
    verified: true,
    availability: 'active',
    examNotes: 'High Court / state clerical exams using Kruti Dev positions',
    statusNote:
      'Verified: Kruti Dev 010 key positions from the converter mapping, output is Mangal Unicode (not legacy ANSI). Visual \u093f (f + consonant) & reph (Shift+z) ordering.'
  },
  {
    id: 'devlys_010',
    displayName: 'DevLys 010 (Legacy ANSI)',
    shortLabel: 'DevLys 010',
    encoding: 'legacy_ansi_devlys',
    encodingLabel: 'Legacy ANSI (Non-Unicode)',
    typingOrder: 'visual_pre_i',
    verified: false,
    availability: 'pending_verification',
    examNotes: 'Select Rajasthan / UP exams',
    statusNote:
      'Blocked from active release: requires verified single-stroke ANSI variant table separate from Kruti Dev 010 & safe licensed font rendering.'
  }
];

export function getActiveHindiLayouts(): HindiLayoutMetadata[] {
  return HINDI_LAYOUT_REGISTRY.filter((item) => item.verified && item.availability === 'active');
}

export function getHindiLayoutMeta(layout: HindiLayoutId): HindiLayoutMetadata | undefined {
  return HINDI_LAYOUT_REGISTRY.find((item) => item.id === layout);
}

// Verified Remington GAIL (Mangal Unicode / Hindi Indic Input 3 / MP CPCT) mapping for US QWERTY physical keys
export const REMINGTON_GAIL_KEYMAP: Record<string, KeyMapEntry> = {
  // Number row
  '`': { normal: '़', shift: 'द्य' },
  '1': { normal: '१', shift: '!' },
  '2': { normal: '२', shift: '/' },
  '3': { normal: '३', shift: ':' },
  '4': { normal: '४', shift: '*' },
  '5': { normal: '५', shift: '-' },
  '6': { normal: '६', shift: '‘' },
  '7': { normal: '७', shift: '’' },
  '8': { normal: '८', shift: 'द्ध' },
  '9': { normal: '९', shift: 'त्र' },
  '0': { normal: '०', shift: 'ऋ' },
  '-': { normal: '-', shift: 'ृ' },
  '=': { normal: '्', shift: 'क्ष' },

  // Top row (QWERTYUIOP[]\)
  'q': { normal: 'ु', shift: 'फ' },
  'w': { normal: 'ू', shift: 'ॅ' },
  'e': { normal: 'म', shift: 'म्' },
  'r': { normal: 'त', shift: 'त्' },
  't': { normal: 'ज', shift: 'ज्' },
  'y': { normal: 'ल', shift: 'ल्' },
  'u': { normal: 'न', shift: 'न्' },
  'i': { normal: 'प', shift: 'प्' },
  'o': { normal: 'व', shift: 'व्' },
  'p': { normal: 'च', shift: 'च्' },
  '[': { normal: 'ख्', shift: 'क्ष्' },
  ']': { normal: ',', shift: 'द्व' },
  '\\': { normal: '।', shift: '।' },

  // Home row (ASDFGHJKL;')
  'a': { normal: 'ं', shift: '।' },
  's': { normal: 'े', shift: 'ै' },
  'd': { normal: 'क', shift: 'क्' },
  'f': { normal: 'ि', shift: 'थ्' },
  'g': { normal: 'ह', shift: 'ळ' },
  'h': { normal: 'ी', shift: 'भ्' },
  'j': { normal: 'र', shift: 'श्र' },
  'k': { normal: 'ा', shift: 'ज्ञ' },
  'l': { normal: 'स', shift: 'स्' },
  ';': { normal: 'य', shift: 'रू' },
  "'": { normal: 'श', shift: 'ष्' },

  // Bottom row (ZXCVBNM,./)
  'z': { normal: '्र', shift: 'र्' },
  'x': { normal: 'ग', shift: 'ग्' },
  'c': { normal: 'ब', shift: 'ब्' },
  'v': { normal: 'अ', shift: 'ट' },
  'b': { normal: 'इ', shift: 'ठ' },
  'n': { normal: 'द', shift: 'छ' },
  'm': { normal: 'उ', shift: 'ड' },
  ',': { normal: 'ए', shift: 'ढ' },
  '.': { normal: 'ण', shift: 'झ' },
  '/': { normal: 'ध्', shift: 'घ्' }
};

// Verified Remington CBI (Mangal Unicode / Hindi Indic Input 3):
// Identical key positions to Remington GAIL; differs in typing order (strictly logical: consonant then `ि`).
export const REMINGTON_CBI_KEYMAP: Record<string, KeyMapEntry> = REMINGTON_GAIL_KEYMAP;

// InScript (Mangal Unicode Standard / BIS IS 13194) mapping for standard US QWERTY physical keys
export const INSCRIPT_KEYMAP: Record<string, KeyMapEntry> = {
  // Number row
  '`': { normal: '`', shift: '~' },
  '1': { normal: '१', shift: '!' },
  '2': { normal: '२', shift: '@' },
  '3': { normal: '३', shift: '#' },
  '4': { normal: '४', shift: '$' },
  '5': { normal: '५', shift: '%' },
  '6': { normal: '६', shift: '^' },
  '7': { normal: '७', shift: '&' },
  '8': { normal: '८', shift: '*' },
  '9': { normal: '९', shift: '(' },
  '0': { normal: '०', shift: ')' },
  '-': { normal: '-', shift: '_' },
  '=': { normal: 'ृ', shift: 'ऋ' },

  // Top row
  'q': { normal: 'ौ', shift: 'औ' },
  'w': { normal: 'ै', shift: 'ऐ' },
  'e': { normal: 'ा', shift: 'आ' },
  'r': { normal: 'ी', shift: 'ई' },
  't': { normal: 'ू', shift: 'ऊ' },
  'y': { normal: 'ब', shift: 'भ' },
  'u': { normal: 'ह', shift: 'ङ' },
  'i': { normal: 'ग', shift: 'घ' },
  'o': { normal: 'द', shift: 'ध' },
  'p': { normal: 'ज', shift: 'झ' },
  '[': { normal: 'ड', shift: 'ढ' },
  ']': { normal: '़', shift: 'ञ' },
  '\\': { normal: '।', shift: '।' },

  // Home row
  'a': { normal: 'ो', shift: 'ओ' },
  's': { normal: 'े', shift: 'ए' },
  'd': { normal: '्', shift: 'अ' },
  'f': { normal: 'ि', shift: 'इ' },
  'g': { normal: 'ु', shift: 'उ' },
  'h': { normal: 'प', shift: 'फ' },
  'j': { normal: 'र', shift: 'र्' },
  'k': { normal: 'क', shift: 'ख' },
  'l': { normal: 'त', shift: 'थ' },
  ';': { normal: 'च', shift: 'छ' },
  "'": { normal: 'ट', shift: 'ठ' },

  // Bottom row (Official BIS IS 13194 / Windows Hindi Traditional InScript)
  'z': { normal: 'ॆ', shift: 'ऎ' },
  'x': { normal: 'ं', shift: 'ँ' },
  'c': { normal: 'म', shift: 'ण' },
  'v': { normal: 'न', shift: 'ऩ' },
  'b': { normal: 'व', shift: 'ऴ' },
  'n': { normal: 'ल', shift: 'ळ' },
  'm': { normal: 'स', shift: 'श' },
  ',': { normal: ',', shift: 'ष' },
  '.': { normal: '.', shift: '।' },
  '/': { normal: 'य', shift: 'य़' }
};

// Kruti Dev 010 key positions with Mangal Unicode output.
// Derived from the verified Kruti Dev 010 <-> Unicode converter mapping
// (src/utils/hindiFontConverter.ts): each physical key produces the Unicode
// character the converter assigns to that Kruti Dev glyph. Visual order:
// f = \u093f typed before the consonant, Shift+z = reph typed after it,
// half letter + k forms the full letter (e.g. [ + k = \u0916, [ + k + k = \u0916\u093e).
export const KRUTIDEV_KEYMAP: Record<string, KeyMapEntry> = {
  '`': { normal: '\u0943', shift: '\u094d' },
  '1': { normal: '\u0967', shift: '!' },
  '2': { normal: '\u0968', shift: '@' },
  '3': { normal: '\u0969', shift: '#' },
  '4': { normal: '\u096a', shift: '$' },
  '5': { normal: '\u096b', shift: '\u0903' },
  '6': { normal: '\u096c', shift: '^' },
  '7': { normal: '\u096d', shift: '&' },
  '8': { normal: '\u096e', shift: '*' },
  '9': { normal: '\u096f', shift: '(' },
  '0': { normal: '\u0966', shift: '\u0926\u094d\u0927' },
  '-': { normal: '-', shift: '_' },
  '=': { normal: '=', shift: '\u093c' },

  'q': { normal: '\u0941', shift: '\u092b' },
  'w': { normal: '\u0942', shift: '\u0901' },
  'e': { normal: '\u092e', shift: '\u092e\u094d' },
  'r': { normal: '\u0924', shift: '\u0924\u094d' },
  't': { normal: '\u091c', shift: '\u091c\u094d' },
  'y': { normal: '\u0932', shift: '\u0932\u094d' },
  'u': { normal: '\u0928', shift: '\u0928\u094d' },
  'i': { normal: '\u092a', shift: '\u092a\u094d' },
  'o': { normal: '\u0935', shift: '\u0935\u094d' },
  'p': { normal: '\u091a', shift: '\u091a\u094d' },
  '[': { normal: '\u0916\u094d', shift: '\u0915\u094d\u0937\u094d' },
  ']': { normal: ',', shift: '}' },
  '\\\\': { normal: '\u090b', shift: '|' },

  'a': { normal: '\u0902', shift: '\u0964' },
  's': { normal: '\u0947', shift: '\u0948' },
  'd': { normal: '\u0915', shift: '\u0915\u094d' },
  'f': { normal: '\u093f', shift: '\u0925\u094d' },
  'g': { normal: '\u0939', shift: '\u0939\u094d' },
  'h': { normal: '\u0940', shift: '\u092d\u094d' },
  'j': { normal: '\u0930', shift: '\u0936\u094d\u0930' },
  'k': { normal: '\u093e', shift: '\u091c\u094d\u091e' },
  'l': { normal: '\u0938', shift: '\u0938\u094d' },
  ';': { normal: '\u092f', shift: ':' },
  "'": { normal: '\u0936\u094d', shift: '\u0937\u094d' },

  'z': { normal: '\u094d\u0930', shift: '\u0930\u094d' },
  'x': { normal: '\u0917', shift: '\u0917\u094d' },
  'c': { normal: '\u092c', shift: '\u092c\u094d' },
  'v': { normal: '\u0905', shift: '\u091f' },
  'b': { normal: '\u0907', shift: '\u0920' },
  'n': { normal: '\u0926', shift: '\u091b' },
  'm': { normal: '\u0909', shift: '\u0921' },
  ',': { normal: '\u090f', shift: '\u0922' },
  '.': { normal: '\u0923\u094d', shift: '>' },
  '/': { normal: '\u0927\u094d', shift: '\u0918\u094d' }
};

const SHIFTED_SYMBOL_TO_BASE: Record<string, string> = {
  '~': '`',
  '!': '1',
  '@': '2',
  '#': '3',
  '$': '4',
  '%': '5',
  '^': '6',
  '&': '7',
  '*': '8',
  '(': '9',
  ')': '0',
  '_': '-',
  '+': '=',
  '{': '[',
  '}': ']',
  '|': '\\',
  ':': ';',
  '"': "'",
  '<': ',',
  '>': '.',
  '?': '/'
};

const DEVANAGARI_CONSONANT_RE = /^[\u0915-\u0939\u0958-\u095F]$/;
const HALANT = '\u094D';
const CHHOTI_I_MATRA = '\u093F';
const REPH_SEQ = '\u0930\u094D';

/**
 * Checks if a string contains Devanagari script characters
 */
export function isDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Applies deterministic Remington GAIL visual-to-logical Unicode reordering at the caret:
 * 1. Pre-base `ि` (f key): when the user types `f` before a consonant (`ि` + `क`),
 *    reorders to logical Unicode order (`क` + `ि` = `कि`).
 *    Also supports half-consonant clusters (e.g. `ि` + `क्` + `ष` -> `क्षि`).
 *    Logical typing (`क` + `ि`) stays untouched as `कि`.
 * 2. Post-syllable Reph `र्` (Shift+Z): when typed right after a consonant (optionally with matras/nukta),
 *    moves `र्` before that base consonant (e.g. `ध` + `म` + `र्` -> `धर्म`).
 */
export function applyRemingtonGailInsertion(
  beforeCaret: string,
  inserted: string,
  afterCaret: string
): { text: string; caretPos: number } {
  // Rule 0a: Half letter + k key = full letter; the k is the vertical bar and
  // is consumed (Kruti Dev converter: [k = \u0916, Hk = \u092d, {k = \u0915\u094d\u0937).
  // Typing k again adds the aa matra ([kk = \u0916\u093e). A pending visual
  // chhoti-i after the half letter stays after the completed letter (f[k = \u0916\u093f).
  if (inserted === '\u093e' && beforeCaret.endsWith(HALANT + CHHOTI_I_MATRA)) {
    const nextBefore = beforeCaret.slice(0, -2) + CHHOTI_I_MATRA;
    return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
  }
  if (inserted === '\u093e' && beforeCaret.endsWith(HALANT)) {
    const nextBefore = beforeCaret.slice(0, -1);
    return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
  }

  // Rule 0b: aa + e/ai matra merges into o/au (Kruti Dev ks = \u094b, kS = \u094c)
  if ((inserted === '\u0947' || inserted === '\u0948') && beforeCaret.endsWith('\u093e')) {
    const merged = inserted === '\u0947' ? '\u094b' : '\u094c';
    const nextBefore = beforeCaret.slice(0, -1) + merged;
    return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
  }

  // Rule 0c: Ra-padden (z key) joins before a pending chhoti-i (frz = \u0924\u094d\u0930\u093f)
  if (
    inserted === HALANT + '\u0930' &&
    beforeCaret.endsWith(CHHOTI_I_MATRA) &&
    beforeCaret.length >= 2 &&
    DEVANAGARI_CONSONANT_RE.test(beforeCaret[beforeCaret.length - 2])
  ) {
    const nextBefore = beforeCaret.slice(0, -1) + inserted + CHHOTI_I_MATRA;
    return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
  }

  // Rule 0d: Conjunct cluster continuing after a visual chhoti-i: the matra
  // moves after the whole cluster (O;fDr = \u0935\u094d\u092f\u0915\u094d\u0924\u093f).
  // Only while the cluster is open (half letter inserted, or halant before the
  // matra), so logical typing like \u0915\u093f + \u0924 stays \u0915\u093f\u0924.
  const matraBaseIdx = beforeCaret.length - 2;
  const matraIsPending =
    beforeCaret.endsWith(HALANT + CHHOTI_I_MATRA) ||
    matraBaseIdx < 0 ||
    /\s/.test(beforeCaret[matraBaseIdx]) ||
    beforeCaret[matraBaseIdx - 1] === HALANT;
  if (
    inserted.length > 0 &&
    DEVANAGARI_CONSONANT_RE.test(inserted[0]) &&
    beforeCaret.endsWith(CHHOTI_I_MATRA) &&
    matraIsPending &&
    (inserted.endsWith(HALANT) || beforeCaret.endsWith(HALANT + CHHOTI_I_MATRA))
  ) {
    const nextBefore = beforeCaret.slice(0, -1) + inserted + CHHOTI_I_MATRA;
    return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
  }

  // Rule 0e: Independent vowel merges (Kruti Dev vk = \u0906, ,s = \u0910,
  // vks = \u0913, vkS = \u0914, bZ = \u0908)
  const vowelMerge: Record<string, string> = {
    '\u0905\u093e': '\u0906',
    '\u090f\u0947': '\u0910',
    '\u0905\u094b': '\u0913',
    '\u0905\u094c': '\u0914',
    '\u0907\u0930\u094d': '\u0908',
    '\u0906\u0947': '\u0913',
    '\u0906\u0948': '\u0914'
  };
  const mergeKey = beforeCaret.slice(-1) + inserted;
  if (vowelMerge[mergeKey]) {
    const nextBefore = beforeCaret.slice(0, -1) + vowelMerge[mergeKey];
    return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
  }

  // Rule 1: Reph (`र्`) typed after a consonant / consonant+matra moves ahead of that consonant
  if (inserted === REPH_SEQ && beforeCaret.length > 0) {
    let idx = beforeCaret.length - 1;
    // Skip trailing dependent vowel matras / nukta / anusvara (keep them with the consonant)
    while (idx >= 0 && /[\u093C\u093E-\u094C\u0901-\u0903]/.test(beforeCaret[idx])) {
      idx--;
    }
    if (idx >= 0 && DEVANAGARI_CONSONANT_RE.test(beforeCaret[idx])) {
      const nextBefore = beforeCaret.slice(0, idx) + REPH_SEQ + beforeCaret.slice(idx);
      return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
    }
  }

  // Rule 2: Pre-base short-i matra (`ि`) typed before a consonant (e.g., `f` + `d` -> `कि`)
  if (
    inserted.length > 0 &&
    DEVANAGARI_CONSONANT_RE.test(inserted[0]) &&
    !inserted.endsWith(HALANT) &&
    beforeCaret.endsWith(CHHOTI_I_MATRA)
  ) {
    // Only reorder if the `ि` is standalone (at start, after whitespace, or after another non-consonant/non-nukta)
    const idxBeforeMatra = beforeCaret.length - 2;
    const charBeforeMatra = idxBeforeMatra >= 0 ? beforeCaret[idxBeforeMatra] : '';
    const isStandalonePreI =
      idxBeforeMatra < 0 ||
      /\s/.test(charBeforeMatra) ||
      (!DEVANAGARI_CONSONANT_RE.test(charBeforeMatra) && charBeforeMatra !== HALANT && charBeforeMatra !== '\u093C');

    if (isStandalonePreI) {
      const nextBefore = beforeCaret.slice(0, -1) + inserted + CHHOTI_I_MATRA;
      return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
    }
  }

  const nextBefore = beforeCaret + inserted;
  return { text: nextBefore + afterCaret, caretPos: nextBefore.length };
}

/**
 * Resolves the verified keymap for a given Hindi layout.
 */
function getVerifiedKeymap(layout: HindiKeyboardLayout): Record<string, KeyMapEntry> | null {
  if (layout === 'remington_gail') return REMINGTON_GAIL_KEYMAP;
  if (layout === 'remington_cbi') return REMINGTON_CBI_KEYMAP;
  if (layout === 'inscript') return INSCRIPT_KEYMAP;
  if (layout === 'krutidev') return KRUTIDEV_KEYMAP;
  return null;
}

/**
 * Translate a physical key press into corresponding Hindi Devanagari character
 * based on selected verified layout (Remington GAIL, Remington CBI, InScript, or Kruti Dev 010).
 */
export function translatePhysicalKeyToHindi(
  key: string,
  isShift: boolean,
  layout: HindiKeyboardLayout
): string | null {
  if (!key || key === ' ' || key === '\n' || key === '\t') {
    return null;
  }

  const map = getVerifiedKeymap(layout);
  if (!map) {
    return null;
  }

  // Handle shifted punctuation characters reported by browser KeyboardEvent.key
  if (SHIFTED_SYMBOL_TO_BASE[key]) {
    const baseKey = SHIFTED_SYMBOL_TO_BASE[key];
    const entry = map[baseKey];
    if (entry) {
      return entry.shift;
    }
  }

  const lowerKey = key.toLowerCase();
  const entry = map[lowerKey] || map[key];
  if (!entry) {
    return null;
  }

  return isShift ? entry.shift : entry.normal;
}

/**
 * Converts newly inserted ASCII characters in an input/textarea change event
 * into Hindi Devanagari characters (fallback for mobile/virtual keyboards where onKeyDown sends 'Unidentified').
 * Applies visual-order `ि`/`र्` reordering for `remington_gail` and `krutidev`.
 */
export function transliterateNewInputToHindi(
  prevText: string,
  nextText: string,
  layout: HindiKeyboardLayout
): string {
  if (nextText.length <= prevText.length) {
    return nextText;
  }
  if (!getVerifiedKeymap(layout)) {
    return nextText;
  }

  let prefixLen = 0;
  const minLen = Math.min(prevText.length, nextText.length);
  while (prefixLen < minLen && prevText[prefixLen] === nextText[prefixLen]) {
    prefixLen++;
  }

  let suffixLen = 0;
  while (
    suffixLen < minLen - prefixLen &&
    prevText[prevText.length - 1 - suffixLen] === nextText[nextText.length - 1 - suffixLen]
  ) {
    suffixLen++;
  }

  const inserted = nextText.slice(prefixLen, nextText.length - suffixLen);
  let before = nextText.slice(0, prefixLen);
  const after = nextText.slice(nextText.length - suffixLen);

  for (const ch of inserted) {
    if (ch === ' ' || ch === '\n' || ch === '\t' || isDevanagari(ch)) {
      if ((layout === 'remington_gail' || layout === 'krutidev') && isDevanagari(ch)) {
        const applied = applyRemingtonGailInsertion(before, ch, '');
        before = applied.text;
      } else {
        before += ch;
      }
      continue;
    }
    const isUpperAlpha = ch >= 'A' && ch <= 'Z';
    const isShiftedSym = Boolean(SHIFTED_SYMBOL_TO_BASE[ch]);
    const mapped = translatePhysicalKeyToHindi(ch, isUpperAlpha || isShiftedSym, layout);
    const out = mapped ?? ch;
    if ((layout === 'remington_gail' || layout === 'krutidev') && mapped) {
      const applied = applyRemingtonGailInsertion(before, out, '');
      before = applied.text;
    } else {
      before += out;
    }
  }

  return before + after;
}
