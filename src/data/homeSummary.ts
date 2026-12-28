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
export const TOTAL_BUILTIN_PASSAGES = 257;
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
    wordCount: 427,
    category: 'Daily',
    preview:
      'Typing speed is not an innate talent, but a technical skill honed through consistent and structured practice. When beginners embark on touch typing, their primary focus must remain steadfastly on accuracy rather than rushing for raw velocity.'
  },
  {
    id: 'eng-free-02',
    title: 'Micro, Small and Medium Enterprises',
    language: 'english',
    wordCount: 425,
    category: 'Daily',
    examId: 'patna-hc',
    preview:
      'Small firms are the quiet engine of the Indian economy. They are known as micro, small and medium units. Most of them are tiny. A single owner, a few workers, one shed or one shop.'
  },
  {
    id: 'eng-free-03',
    title: 'Urbanisation and Smart Cities',
    language: 'english',
    wordCount: 282,
    category: 'Daily',
    examId: 'patna-hc',
    preview:
      'Urbanisation across Indian states represents a defining socio-economic transformation of the twenty-first century. As towns expand into burgeoning metropolises, municipal authorities are adopting smart city frameworks.'
  },
  {
    id: 'eng-pro-04',
    title: 'Pollution and its Effects',
    language: 'english',
    wordCount: 250,
    category: 'Current Affairs',
    examId: 'patna-hc',
    preview:
      'Environmental degradation and atmospheric pollution pose acute challenges to public health and economic productivity. Industrial emissions, vehicular exhaust, and agricultural crop residue burning contribute to elevated particulate matter.'
  },
  {
    id: 'eng-pro-05',
    title: 'The Green Revolution',
    language: 'english',
    wordCount: 230,
    category: 'Current Affairs',
    examId: 'patna-hc',
    preview:
      'The Green Revolution transformed India from a food-deficient nation into a self-reliant agricultural producer through the introduction of high-yielding crop varieties, expansive canal irrigation, and balanced chemical fertilizers.'
  },
  {
    id: 'eng-pro-06',
    title: 'Artificial Intelligence and Employment',
    language: 'english',
    wordCount: 230,
    category: 'Current Affairs',
    examId: 'patna-hc',
    preview:
      'The proliferation of artificial intelligence and machine learning algorithms is restructuring workforce demands across industrial sectors. While repetitive administrative tasks undergo automated processing, emerging domains require skilled oversight.'
  }
];

export const QUICK_TEST_SAMPLE_PREVIEWS: Record<'english' | 'hindi', string> = {
  english:
    'Typing speed is built through steady accuracy and calm rhythm. Keep your fingers on the home row, look at the passage instead of the keyboard, and maintain clean keystrokes under timed exam pressure.',
  hindi:
    'नियमित अभ्यास और शुद्धता से ही हिंदी टाइपिंग की गति बढ़ती है। अपनी उंगलियाँ होम रो पर रखें, मात्राओं और संयुक्त अक्षरों का सही अभ्यास करें और शांत मन से परीक्षा की तैयारी करें।'
};

export interface HomeGuidePreview {
  slug: string;
  title: string;
  tag: string;
  summary: string;
}

export const HOME_GUIDE_PREVIEWS: HomeGuidePreview[] = [
  {
    slug: 'inscript-vs-remington-gail-hindi-typing-guide',
    title: 'InScript vs Remington GAIL: Which Hindi Layout Fits Your Exam?',
    tag: 'Hindi Layouts',
    summary:
      'Clear comparison of InScript and Remington GAIL on Mangal Unicode for MP CPCT, UPSSSC, and High Court exams.'
  },
  {
    slug: 'ssc-cgl-dest-2000-key-depressions-strategy',
    title: 'SSC CGL DEST: 2,000 Key Depressions in 15 Minutes Strategy',
    tag: 'SSC Exams',
    summary:
      'Understand KDPH pacing, error percentage limits, and calm accuracy habits for DEST qualification.'
  },
  {
    slug: 'mp-cpct-typing-scorecard-validity-and-qualifying-speed',
    title: 'MP CPCT Typing Test: Qualifying Speed & Preparation Guide',
    tag: 'MP CPCT',
    summary:
      'English (30 WPM) and Hindi Mangal (20 WPM) benchmarks, section structure, and scorecard validity explained.'
  },
  {
    slug: 'backspace-penalty-rules-in-government-typing-exams',
    title: 'Backspace Rules in Indian Government Typing Exams',
    tag: 'Exam Rules',
    summary:
      'Verified differences in backspace handling across SSC, RRB NTPC, MP CPCT, and High Court typing tests.'
  }
];

