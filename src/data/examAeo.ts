import { ExamInfo } from '../types';
import { getExamBenchmarkLabel, getExamNativeLabels } from './examNativeLabels';

/**
 * AEO/GEO direct-answer layer for every exam page.
 *
 * Answer engines (Google AI Overviews, ChatGPT Search, Perplexity) lift
 * short, self-contained answers to standard questions. These builders turn
 * the verified exam record into six direct answers plus a pattern table,
 * using only fields already disclosed on the page (benchmark, duration,
 * accuracy rule, keyboard, scoring method, official source). Nothing here
 * invents a cutoff: where the benchmark is advert/notice-set, the exam
 * record itself says so and the answer repeats that disclosure.
 */
export interface ExamDirectAnswer {
  question: string;
  answer: string;
}

export interface ExamPatternRow {
  label: string;
  value: string;
}

function keyboardLabel(exam: ExamInfo): string {
  if (exam.category === 'international') return getExamNativeLabels(exam).keyboard;
  return exam.supportedKeyboards
    .map((k) =>
      k === 'standard'
        ? 'Standard English QWERTY'
        : k === 'remington_gail'
          ? 'Remington GAIL (Mangal Unicode)'
          : k === 'inscript'
            ? 'InScript (Mangal Unicode)'
            : k.replace(/_/g, ' ')
    )
    .join(', ');
}

function scoringLabel(exam: ExamInfo): string {
  if (exam.scoringMethod) return exam.scoringMethod;
  if (exam.allowedErrorPercent !== undefined) {
    return `Standard 5-character word count with a ${exam.allowedErrorPercent}% error allowance`;
  }
  return 'Net speed (NWPM) scoring with no separate error limit';
}

export function buildExamDirectAnswers(exam: ExamInfo): ExamDirectAnswer[] {
  const labels = getExamNativeLabels(exam);
  const benchmark = getExamBenchmarkLabel(exam);
  return [
    {
      question: `What typing speed is required for the ${exam.name} typing test?`,
      answer: `The ${exam.name} typing benchmark is ${benchmark} over ${exam.durationMinutes} minutes. ${exam.accuracyRequirement}. Always confirm the exact standard in your official advertisement or notice at ${exam.officialSource} (last verified ${exam.lastVerified}).`
    },
    {
      question: `What is the duration of the ${exam.name} typing test?`,
      answer: `The ${exam.name} typing test runs for ${exam.durationMinutes} minutes in ${labels.primaryLanguage}${labels.devanagariLanguage ? ` and ${labels.devanagariLanguage}` : ''}. TypingWallah's free simulator uses the same ${exam.durationMinutes}-minute timer so you can practise at real exam pace.`
    },
    {
      question: `What accuracy is required to pass the ${exam.name} typing test?`,
      answer: `${exam.accuracyRequirement}. Scoring method: ${scoringLabel(exam)}.`
    },
    {
      question: `Which keyboard layout is used in the ${exam.name} typing test?`,
      answer: `The ${exam.name} typing test uses ${keyboardLabel(exam)}. Select the same layout in the TypingWallah simulator before you start so your practice matches exam-day conditions.`
    },
    {
      question: `How can I practise the ${exam.name} typing test for free?`,
      answer: `Open the free ${exam.name} simulator on TypingWallah, choose ${labels.primaryLanguage}${labels.devanagariLanguage ? ` or ${labels.devanagariLanguage}` : ''}, and type the passage against the ${exam.durationMinutes}-minute timer. No login or payment is needed for guest practice, and every attempt shows gross WPM, net WPM, accuracy and a mistake breakdown.`
    },
    {
      question: `How are typing mistakes calculated in the ${exam.name} typing test?`,
      answer: `Mistakes are scored as follows: ${scoringLabel(exam)}. ${exam.accuracyRequirement}. The simulator applies the same rule and shows full and half mistakes separately after each attempt.`
    }
  ];
}

export function buildExamPatternRows(exam: ExamInfo): ExamPatternRow[] {
  const labels = getExamNativeLabels(exam);
  const rows: ExamPatternRow[] = [
    { label: 'Exam', value: `${exam.name} — ${exam.fullName}` },
    { label: 'Conducted by', value: exam.conductedBy },
    { label: 'Skill test', value: exam.skillTestType },
    {
      label: 'Language',
      value: labels.devanagariLanguage
        ? `${labels.primaryLanguage} and ${labels.devanagariLanguage}`
        : exam.category === 'international'
          ? labels.primaryLanguage
          : `${labels.primaryLanguage} only`
    },
    { label: 'Typing speed benchmark', value: getExamBenchmarkLabel(exam) },
    { label: 'Test duration', value: `${exam.durationMinutes} minutes` },
    { label: 'Accuracy / error rule', value: exam.accuracyRequirement },
    { label: 'Keyboard layout', value: keyboardLabel(exam) },
    { label: 'Scoring method', value: scoringLabel(exam) }
  ];
  if (exam.keyDepressionsTarget) {
    rows.push({
      label: 'Key depressions target',
      value: `${exam.keyDepressionsTarget.toLocaleString('en-IN')} key depressions`
    });
  }
  if (exam.posts.length) {
    rows.push({ label: 'Posts covered', value: exam.posts.join(', ') });
  }
  rows.push(
    { label: 'Official source', value: exam.officialSource },
    { label: 'Last verified', value: exam.lastVerified }
  );
  return rows;
}

/**
 * Visible FAQ list = AEO direct answers first, then the exam's own FAQs
 * that are not already covered by a direct answer. The same merged list
 * feeds the page, the FAQPage JSON-LD and the prerendered HTML so all
 * three always match.
 */
export function mergeExamFaqs(exam: ExamInfo): ExamDirectAnswer[] {
  const direct = buildExamDirectAnswers(exam);
  const covered = [
    /typing speed|qualifying.*speed|speed.*required/i,
    /duration|how long/i,
    /accuracy|error.*(limit|allow|percent)/i,
    /keyboard layout/i,
    /practise|practice.*free|free.*practice/i,
    /mistakes? (are )?calculated|how.*scored|scoring/i
  ];
  const extra = exam.faqs.filter(
    (faq) => !covered.some((pattern) => pattern.test(faq.question))
  );
  return [...direct, ...extra];
}
