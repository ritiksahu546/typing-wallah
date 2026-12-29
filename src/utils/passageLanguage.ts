import { Language } from '../types';

/**
 * Asli content language of a passage.
 *
 * Engine bucket (`language`) sirf 'english' | 'hindi' hai: German,
 * French, Malay aadi sab 'english' bucket me aur Nepali 'hindi' bucket
 * me rehte hain. Isi wajah se English Daily Challenge me Bahasa Melayu
 * passage aa gaya tha (29 Dec audit). Daily picks aur library filters
 * ko bucket nahi, ye asli language dekhni hai.
 */
export interface PassageLanguageSource {
  id: string;
  language: Language;
  examId?: string;
  contentLanguage?: string;
}

const EXAM_PREFIX_LANGUAGE: Array<[string, string]> = [
  ['germany-', 'German'],
  ['france-', 'French'],
  ['italy-', 'Italian'],
  ['spain-', 'Spanish'],
  ['brazil-', 'Portuguese'],
  ['japan-', 'Japanese'],
  ['korea-', 'Korean'],
  ['indonesia-', 'Bahasa Indonesia'],
  ['thailand-', 'Thai'],
  ['turkey-', 'Turkish'],
  ['turkiye-', 'Turkish']
];

export function getPassageContentLanguage(p: PassageLanguageSource): string {
  if (p.contentLanguage) return p.contentLanguage;
  const examId = p.examId || '';
  const id = p.id || '';

  // Nepali Devanagari 'hindi' bucket me hai, par Hindi nahi hai.
  if (examId.startsWith('nepal-') && p.language === 'hindi') return 'Nepali';
  if (id.startsWith('nepal-nep-')) return 'Nepali';

  // UAE Arabic legal passages Arabic hain, English Daily me nahi jayenge.
  if (id.includes('uae-arabic-legal-typist-ar-')) return 'Arabic';

  // Malaysia: Bahasa Melayu passages alag pehchane jate hain, baki English.
  if (id.includes('-bm-') || id.startsWith('malaysia-spa-bm')) return 'Bahasa Melayu';

  // Vietnam data-entry passages English hain, baki Vietnamese.
  if (examId === 'vietnam-data-entry-operator') return 'English';
  if (examId.startsWith('vietnam-')) return 'Vietnamese';

  for (const [prefix, label] of EXAM_PREFIX_LANGUAGE) {
    if (examId.startsWith(prefix)) return label;
  }
  // Exam tag na ho to id prefix se pehchano (batch2-germany-... aadi).
  for (const [prefix, label] of EXAM_PREFIX_LANGUAGE) {
    if (id.includes(`-${prefix}`) || id.startsWith(prefix)) return label;
  }
  if (id.includes('-indonesia-')) return 'Bahasa Indonesia';
  if (id.includes('-vietnam-health')) return 'Vietnamese';

  return p.language === 'hindi' ? 'Hindi' : 'English';
}

/** Daily English = sirf English content, Daily Hindi = sirf Hindi content. */
export function matchesDailyLanguage(p: PassageLanguageSource, language: Language): boolean {
  const content = getPassageContentLanguage(p);
  return language === 'english' ? content === 'English' : content === 'Hindi';
}
