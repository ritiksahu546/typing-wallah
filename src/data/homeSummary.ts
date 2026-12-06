import { ExamId } from '../types';

export interface HomePassagePreview {
  id: string;
  title: string;
  language: 'english' | 'hindi';
  wordCount: number;
  category: string;
  examId?: ExamId;
  preview: string;
}

/**
 * Lightweight homepage metadata summary so HomePage.tsx does not eagerly import
 * the full 107 KB touch-typing curriculum or 40 KB full-text passage bank on first paint.
 */
export const TOTAL_BUILTIN_PASSAGES = 29;
export const TOTAL_BUILTIN_LESSONS = 92;

export const COURSE_LEVEL_SUMMARY_LABELS: string[] = [
  'Level 1: Home Row: Home Row Foundation',
  'Level 2: Top Row: Upper Row Mastery',
  'Level 3: Bottom Row: Lower Row & Alphabet',
  'Level 4: Complete Letters: Letter Combinations & Words',
  'Level 5: Capital Letters: Shift Keys & Proper Names',
  'Level 6: Numbers: Top Number Row',
  'Level 7: Special Keys: Punctuation & Syntax',
  'Level 8: Word Building: Vocabulary & Flow',
  'Level 9: Sentence Practice: Natural Prose & Punctuation',
  'Level 10: Speed Training: 20 to 50 WPM Ladder',
  'Level 11: Exam Preparation: Official Government Mock Tests'
];

export const FEATURED_HOME_PASSAGES: HomePassagePreview[] = [
  {
    id: 'eng-free-01',
    title: 'Welcome to Typing Wallah',
    language: 'english',
    wordCount: 220,
    category: 'Daily',
    preview:
      'Typing speed is not an innate talent, but a technical skill honed through consistent and structured practice. When beginners embark on touch typing, their primary focus must remain steadfastly on accuracy rather than rushing for raw velocity.'
  },
  {
    id: 'eng-free-02',
    title: 'Micro, Small and Medium Enterprises',
    language: 'english',
    wordCount: 420,
    category: 'Daily',
    examId: 'patna-hc',
    preview:
      'Small firms are the quiet engine of the Indian economy. They are known as micro, small and medium units. Most of them are tiny. A single owner, a few workers, one shed or one shop.'
  },
  {
    id: 'eng-free-03',
    title: 'Urbanisation and Smart Cities',
    language: 'english',
    wordCount: 310,
    category: 'Daily',
    examId: 'patna-hc',
    preview:
      'Urbanisation across Indian states represents a defining socio-economic transformation of the twenty-first century. As towns expand into burgeoning metropolises, municipal authorities are adopting smart city frameworks.'
  },
  {
    id: 'eng-pro-04',
    title: 'Pollution and its Effects',
    language: 'english',
    wordCount: 295,
    category: 'Current Affairs',
    examId: 'patna-hc',
    preview:
      'Environmental degradation and atmospheric pollution pose acute challenges to public health and economic productivity. Industrial emissions, vehicular exhaust, and agricultural crop residue burning contribute to elevated particulate matter.'
  },
  {
    id: 'eng-pro-05',
    title: 'The Green Revolution',
    language: 'english',
    wordCount: 305,
    category: 'Current Affairs',
    examId: 'patna-hc',
    preview:
      'The Green Revolution transformed India from a food-deficient nation into a self-reliant agricultural producer through the introduction of high-yielding crop varieties, expansive canal irrigation, and balanced chemical fertilizers.'
  },
  {
    id: 'eng-pro-06',
    title: 'Artificial Intelligence and Employment',
    language: 'english',
    wordCount: 320,
    category: 'Current Affairs',
    examId: 'patna-hc',
    preview:
      'The proliferation of artificial intelligence and machine learning algorithms is restructuring workforce demands across industrial sectors. While repetitive administrative tasks undergo automated processing, emerging domains require skilled oversight.'
  }
];
