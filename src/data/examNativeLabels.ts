import { ExamId, ExamInfo, Language } from '../types';

/**
 * Display labels for the practice language actually used by each exam.
 *
 * The typing engine still stores most non-Devanagari passages under its
 * internal `english` bucket and Nepali Devanagari under `hindi`. Those
 * internal names must never leak into an international simulator: a German
 * passage is German, a Japanese passage is Japanese, and Nepal's Devanagari
 * section is Nepali, not Hindi.
 */
export interface ExamNativeLabels {
  /** Label for the engine's `english` bucket for this exam. */
  primaryLanguage: string;
  /** Label for the engine's `hindi` bucket, when this exam uses it. */
  devanagariLanguage?: string;
  keyboard: string;
  /** Human benchmark when WPM alone would be misleading. */
  benchmark?: string;
  /** Character-count exams must use the whole passage, never word repeats. */
  fullPassageOnly?: boolean;
}

const ENGLISH_QWERTY: ExamNativeLabels = {
  primaryLanguage: 'English',
  keyboard: 'English QWERTY'
};

export const EXAM_NATIVE_LABELS: Partial<Record<ExamId, ExamNativeLabels>> = {
  'nepal-lok-sewa': {
    primaryLanguage: 'English',
    devanagariLanguage: 'Nepali (Devanagari)',
    keyboard: 'English QWERTY / Devanagari Unicode'
  },
  'pakistan-fpsc': ENGLISH_QWERTY,
  'pakistan-ppsc': ENGLISH_QWERTY,
  'bangladesh-bpsc': ENGLISH_QWERTY,
  'usa-federal-clerk': ENGLISH_QWERTY,
  'usa-california': ENGLISH_QWERTY,
  'sri-lanka-stenographer': ENGLISH_QWERTY,
  'canada-federal-secretary': ENGLISH_QWERTY,
  'uk-nhs-medical-secretary': { primaryLanguage: 'English', keyboard: 'UK English QWERTY' },
  'uk-police-call-handler': { primaryLanguage: 'English', keyboard: 'UK English QWERTY' },
  'australia-aps-admin': ENGLISH_QWERTY,
  'australia-court-transcription': ENGLISH_QWERTY,
  'philippines-govt-clerk': ENGLISH_QWERTY,
  'philippines-bpo': ENGLISH_QWERTY,
  'uae-admin-document-controller': ENGLISH_QWERTY,
  'malaysia-spa-pembantu-tadbir': {
    primaryLanguage: 'Bahasa Melayu / English',
    keyboard: 'Latin QWERTY'
  },
  'south-africa-dpsa-admin': ENGLISH_QWERTY,
  'south-africa-ocj-court-typist': ENGLISH_QWERTY,
  'singapore-public-service-admin': ENGLISH_QWERTY,
  'singapore-banking-customer-ops': ENGLISH_QWERTY,
  'ireland-public-service-clerical': { primaryLanguage: 'English', keyboard: 'Irish English QWERTY' },
  'ireland-hse-medical-legal-secretary': {
    primaryLanguage: 'English',
    keyboard: 'Irish English QWERTY'
  },
  'new-zealand-public-service-admin': ENGLISH_QWERTY,
  'new-zealand-health-medical-secretary': ENGLISH_QWERTY,
  'saudi-admin-data-entry': ENGLISH_QWERTY,
  'saudi-bilingual-secretary-document-controller': ENGLISH_QWERTY,
  'germany-ihk-tastschreiben': {
    primaryLanguage: 'German (Deutsch)',
    keyboard: 'German QWERTZ',
    benchmark: '200 Anschläge/min (40 WPM equivalent)'
  },
  'germany-justiz-schreibkraft': {
    primaryLanguage: 'German (Deutsch)',
    keyboard: 'German QWERTZ',
    benchmark: '250 Anschläge/min (50 WPM equivalent)'
  },
  'france-adjoint-administratif': {
    primaryLanguage: 'French (Français)',
    keyboard: 'French AZERTY',
    benchmark: '40 WPM French practice benchmark'
  },
  'france-greffier-secretariat': {
    primaryLanguage: 'French (Français)',
    keyboard: 'French AZERTY',
    benchmark: '50 WPM French practice benchmark'
  },
  'japan-nihongo-wapro-kentei': {
    primaryLanguage: 'Japanese (日本語)',
    keyboard: 'Japanese IME',
    benchmark: '500 Japanese characters in 10 minutes',
    fullPassageOnly: true
  },
  'japan-bunsho-nyuryoku-speed': {
    primaryLanguage: 'Japanese (日本語)',
    keyboard: 'Japanese IME',
    benchmark: '600 net Japanese characters in 10 minutes',
    fullPassageOnly: true
  },
  'korea-word-processor': {
    primaryLanguage: 'Korean (한국어)',
    keyboard: 'Korean Dubeolsik IME',
    benchmark: '350 keystrokes/min (타수; 35 WPM equivalent)'
  },
  'korea-itq-hangul': {
    primaryLanguage: 'Korean (한국어)',
    keyboard: 'Korean Dubeolsik IME',
    benchmark: '400 keystrokes/min (타수; 40 WPM equivalent)'
  },
  'indonesia-cpns-admin': {
    primaryLanguage: 'Bahasa Indonesia',
    keyboard: 'Latin QWERTY',
    benchmark: '35 WPM Bahasa Indonesia practice benchmark'
  },
  'indonesia-court-transcriber': {
    primaryLanguage: 'Bahasa Indonesia',
    keyboard: 'Latin QWERTY',
    benchmark: '350 characters/min (about 70 WPM)'
  },
  'italy-concorso-amministrativo': {
    primaryLanguage: 'Italian (Italiano)',
    keyboard: 'Italian QWERTY',
    benchmark: '200 battute/min (40 WPM equivalent)'
  },
  'italy-assemblea-segreteria': {
    primaryLanguage: 'Italian (Italiano)',
    keyboard: 'Italian QWERTY',
    benchmark: '275 battute/min (55 WPM equivalent)'
  },
  'spain-cortes-generales': {
    primaryLanguage: 'Spanish (Español)',
    keyboard: 'Spanish QWERTY',
    benchmark: '250 pulsaciones netas/min (50 WPM equivalent)'
  },
  'spain-auxiliar-administrativo': {
    primaryLanguage: 'Spanish (Español)',
    keyboard: 'Spanish QWERTY',
    benchmark: '225 pulsaciones/min (45 WPM equivalent)'
  },
  'brazil-concurso-administrativo': {
    primaryLanguage: 'Portuguese (Português)',
    keyboard: 'Brazilian ABNT2',
    benchmark: '120 toques líquidos/min (24 WPM equivalent)'
  },
  'brazil-escrivao-policia-civil': {
    primaryLanguage: 'Portuguese (Português)',
    keyboard: 'Brazilian ABNT2',
    benchmark: '140 toques líquidos/min (28 WPM equivalent)'
  },
  'thailand-clerical-officer': {
    primaryLanguage: 'Thai (ไทย)',
    keyboard: 'Thai Kedmanee',
    benchmark: 'Thai 25 net words/min published example'
  },
  'thailand-meeting-report-officer': {
    primaryLanguage: 'Thai (ไทย)',
    keyboard: 'Thai Kedmanee',
    benchmark: 'Thai 35 net words/min published example'
  },
  'vietnam-van-thu-hanh-chinh': {
    primaryLanguage: 'Vietnamese (Tiếng Việt)',
    keyboard: 'Vietnamese Telex / UniKey',
    benchmark: '40 WPM Vietnamese practice benchmark'
  },
  'vietnam-thu-ky-y-khoa': {
    primaryLanguage: 'Vietnamese (Tiếng Việt)',
    keyboard: 'Vietnamese Telex / UniKey',
    benchmark: '50 WPM Vietnamese practice benchmark'
  },
  'kenya-psc-office-administrator': ENGLISH_QWERTY,
  'kenya-secretary-copy-typist': ENGLISH_QWERTY,
  'nigeria-confidential-secretary': ENGLISH_QWERTY,
  'nigeria-typist-secretariat-assistant': ENGLISH_QWERTY,
  'ghana-civil-service-secretary': ENGLISH_QWERTY,
  'ghana-typist-records-assistant': ENGLISH_QWERTY,
  'egypt-admin-data-entry': ENGLISH_QWERTY,
  'egypt-bilingual-secretary-executive-assistant': ENGLISH_QWERTY,
  'usa-911-dispatcher': ENGLISH_QWERTY,
  'uk-legal-secretary': ENGLISH_QWERTY,
  'canada-911-call-taker': ENGLISH_QWERTY,
  'canada-medical-transcriptionist': ENGLISH_QWERTY,
  'australia-triple-zero-call-taker': ENGLISH_QWERTY,
  'pakistan-court-stenographer': ENGLISH_QWERTY,
  'pakistan-data-entry-operator': ENGLISH_QWERTY,
  'bangladesh-data-entry-operator': ENGLISH_QWERTY,
  'bangladesh-stenographer-computer-operator': ENGLISH_QWERTY,
  'nepal-computer-operator': { primaryLanguage: 'English', devanagariLanguage: 'Nepali (Devanagari)', keyboard: 'English QWERTY / Devanagari Unicode (GAIL / InScript)' },
  'nepal-rastra-bank-typist': { primaryLanguage: 'English', devanagariLanguage: 'Nepali (Devanagari)', keyboard: 'English QWERTY / Devanagari Unicode (GAIL / InScript)' },
  'philippines-court-stenographer': ENGLISH_QWERTY
};

export function getExamNativeLabels(exam: ExamInfo): ExamNativeLabels {
  return (
    EXAM_NATIVE_LABELS[exam.id] ?? {
      primaryLanguage: 'English',
      devanagariLanguage: 'Hindi',
      keyboard: 'English QWERTY / Hindi Mangal Unicode'
    }
  );
}

export function getExamLanguageLabel(exam: ExamInfo, language: Language): string {
  const labels = getExamNativeLabels(exam);
  return language === 'hindi'
    ? labels.devanagariLanguage ?? 'Hindi'
    : labels.primaryLanguage;
}

export function getExamBenchmarkLabel(exam: ExamInfo): string {
  const labels = getExamNativeLabels(exam);
  if (labels.benchmark) return labels.benchmark;
  const parts: string[] = [];
  if (exam.qualifyingEnglishWpm) {
    parts.push(`${exam.qualifyingEnglishWpm} WPM ${labels.primaryLanguage}`);
  }
  if (exam.qualifyingHindiWpm) {
    parts.push(
      `${exam.qualifyingHindiWpm} WPM ${labels.devanagariLanguage ?? 'Hindi'}`
    );
  }
  return parts.join(' • ') || `${exam.durationMinutes}-minute skill test`;
}

export function examUsesFullPassageOnly(examId: ExamId): boolean {
  return Boolean(EXAM_NATIVE_LABELS[examId]?.fullPassageOnly);
}
