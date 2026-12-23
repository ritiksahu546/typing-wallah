import { ExamId, HindiKeyboardLayout, Language, Passage } from '../types';

function splitWords(content: string): string[] {
  return content.trim().split(/\s+/).filter(Boolean);
}

export const USER_PASTED_PASSAGE_PREFIX = 'user-paste-';
export const MIN_PASTED_PASSAGE_WORDS = 20;
export const MAX_PASTED_PASSAGE_CHARS = 50000;

export interface CustomPastePreset {
  id: string;
  label: string;
  sublabel?: string;
  durationSeconds: number;
  examId?: ExamId;
}

export const CUSTOM_PASTE_TIME_PRESETS: CustomPastePreset[] = [
  { id: '1m', label: '1 min', durationSeconds: 60 },
  { id: '2m', label: '2 min', durationSeconds: 120 },
  { id: '5m', label: '5 min', durationSeconds: 300 },
  { id: '10m-ssc', label: '10 min', sublabel: 'SSC Preset', durationSeconds: 600, examId: 'ssc-chsl' },
  { id: '15m-cpct', label: '15 min', sublabel: 'CPCT Preset', durationSeconds: 900, examId: 'cpct' }
];

export interface PastedPassageValidation {
  valid: boolean;
  wordCount: number;
  charCount: number;
  normalizedText: string;
  error?: string;
}

/**
 * Checks whether a passageId belongs to a locally pasted custom user passage.
 * Used as a privacy guard so pasted text and its results stay strictly in localStorage.
 */
export function isUserPastedPassageId(passageId?: string): boolean {
  return Boolean(passageId && passageId.startsWith(USER_PASTED_PASSAGE_PREFIX));
}

/**
 * Detects whether the given text contains Hindi Devanagari Unicode characters.
 */
export function detectDevanagariScript(text: string): boolean {
  if (!text) return false;
  const matches = text.match(/[\u0900-\u097F]/g);
  return Boolean(matches && matches.length >= 3);
}

/**
 * Validates user-pasted passage text before launching typing practice.
 * - Normalizes Windows/Mac line breaks into clean single spaces while preserving Hindi matras/conjuncts.
 * - Rejects empty text and passages shorter than 20 words with a clear message.
 * - Caps extremely large clipboard dumps (>50,000 chars) to protect localStorage quota.
 */
export function validatePastedPassage(rawText: string): PastedPassageValidation {
  const cleaned = String(rawText || '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\n\f\v]+/g, ' ')
    .trim();

  if (!cleaned) {
    return {
      valid: false,
      wordCount: 0,
      charCount: 0,
      normalizedText: '',
      error: 'Kripya apna passage paste karein. Khali text se test shuru nahi ho sakta.'
    };
  }

  if (cleaned.length > MAX_PASTED_PASSAGE_CHARS) {
    return {
      valid: false,
      wordCount: splitWords(cleaned).length,
      charCount: cleaned.length,
      normalizedText: cleaned,
      error: `Passage bahut lamba hai (${cleaned.length.toLocaleString()} characters). Browser storage limit ke liye kripya ${MAX_PASTED_PASSAGE_CHARS.toLocaleString()} characters se kam text paste karein.`
    };
  }

  const words = splitWords(cleaned);
  const wordCount = words.length;

  if (wordCount < MIN_PASTED_PASSAGE_WORDS) {
    return {
      valid: false,
      wordCount,
      charCount: cleaned.length,
      normalizedText: cleaned,
      error: `Passage bahut chhota hai (${wordCount} shabd). Practice shuru karne ke liye kam se kam ${MIN_PASTED_PASSAGE_WORDS} shabd paste karein.`
    };
  }

  return {
    valid: true,
    wordCount,
    charCount: cleaned.length,
    normalizedText: cleaned
  };
}

export interface BuildUserPastedPassageInput {
  text: string;
  language: Language;
  title?: string;
  examId?: ExamId;
  layout?: HindiKeyboardLayout;
}

/**
 * Builds a local-only Passage object ready to be passed into AuthenticExamTyping.
 */
export function buildUserPastedPassage(input: BuildUserPastedPassageInput): Passage {
  const validation = validatePastedPassage(input.text);
  if (!validation.valid) {
    throw new Error(validation.error || 'Invalid pasted passage');
  }

  const defaultTitle =
    input.language === 'hindi'
      ? 'Apna Hindi Passage (Mangal)'
      : 'Apna English Passage';
  const trimmedTitle = input.title?.trim();

  return {
    id: `${USER_PASTED_PASSAGE_PREFIX}${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: trimmedTitle ? trimmedTitle.slice(0, 80) : defaultTitle,
    language: input.language,
    difficulty: 'medium',
    content: validation.normalizedText,
    examId: input.examId,
    category: 'My Paste',
    domain: 'Custom User Passage',
    wordCount: validation.wordCount,
    charCount: validation.charCount,
    isPro: false,
    isUserPasted: true
  };
}
