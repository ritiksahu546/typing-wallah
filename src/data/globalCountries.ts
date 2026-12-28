import { ExamInfo } from '../types';

/**
 * The 30 international countries live on TypingWallah (plus India).
 * `stateMatch` is matched against ExamInfo.state for international exams,
 * e.g. "Punjab, Pakistan" and "California, United States" end with the
 * country name, so an endsWith check groups every profile exactly once.
 */
export interface GlobalCountry {
  name: string;
  flag: string;
  stateMatch: string;
}

export const GLOBAL_COUNTRIES: GlobalCountry[] = [
  { name: 'Nepal', flag: '🇳🇵', stateMatch: 'Nepal' },
  { name: 'Pakistan', flag: '🇵🇰', stateMatch: 'Pakistan' },
  { name: 'Bangladesh', flag: '🇧🇩', stateMatch: 'Bangladesh' },
  { name: 'USA', flag: '🇺🇸', stateMatch: 'United States' },
  { name: 'Sri Lanka', flag: '🇱🇰', stateMatch: 'Sri Lanka' },
  { name: 'Canada', flag: '🇨🇦', stateMatch: 'Canada' },
  { name: 'UK', flag: '🇬🇧', stateMatch: 'United Kingdom' },
  { name: 'Australia', flag: '🇦🇺', stateMatch: 'Australia' },
  { name: 'Philippines', flag: '🇵🇭', stateMatch: 'Philippines' },
  { name: 'UAE', flag: '🇦🇪', stateMatch: 'UAE' },
  { name: 'Malaysia', flag: '🇲🇾', stateMatch: 'Malaysia' },
  { name: 'South Africa', flag: '🇿🇦', stateMatch: 'South Africa' },
  { name: 'Singapore', flag: '🇸🇬', stateMatch: 'Singapore' },
  { name: 'Ireland', flag: '🇮🇪', stateMatch: 'Ireland' },
  { name: 'New Zealand', flag: '🇳🇿', stateMatch: 'New Zealand' },
  { name: 'Saudi Arabia', flag: '🇸🇦', stateMatch: 'Saudi Arabia' },
  { name: 'Germany', flag: '🇩🇪', stateMatch: 'Germany' },
  { name: 'France', flag: '🇫🇷', stateMatch: 'France' },
  { name: 'Japan', flag: '🇯🇵', stateMatch: 'Japan' },
  { name: 'Korea', flag: '🇰🇷', stateMatch: 'Korea' },
  { name: 'Indonesia', flag: '🇮🇩', stateMatch: 'Indonesia' },
  { name: 'Italy', flag: '🇮🇹', stateMatch: 'Italy' },
  { name: 'Spain', flag: '🇪🇸', stateMatch: 'Spain' },
  { name: 'Brazil', flag: '🇧🇷', stateMatch: 'Brazil' },
  { name: 'Thailand', flag: '🇹🇭', stateMatch: 'Thailand' },
  { name: 'Vietnam', flag: '🇻🇳', stateMatch: 'Vietnam' },
  { name: 'Kenya', flag: '🇰🇪', stateMatch: 'Kenya' },
  { name: 'Nigeria', flag: '🇳🇬', stateMatch: 'Nigeria' },
  { name: 'Ghana', flag: '🇬🇭', stateMatch: 'Ghana' },
  { name: 'Egypt', flag: '🇪🇬', stateMatch: 'Egypt' }
];

export function examsForCountry(country: GlobalCountry, exams: ExamInfo[]): ExamInfo[] {
  return exams.filter(
    (exam) => exam.category === 'international' && exam.state.endsWith(country.stateMatch)
  );
}

function searchWords(text: string): string[] {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * Country/exam search for the homepage grid.
 *
 * Every query word must be the start of a word in the country name, its
 * stateMatch alias (e.g. "United States" for USA) or an exam name.
 * Plain substring matching is wrong here: searching "USA" also matched
 * Malaysia because its exam full name contains "Setiausaha"
 * (Setia-usa-ha). Word-start matching keeps partial searches working
 * ("nep", "fpsc", "federal clerk") without those false positives.
 */
export function matchesCountrySearch(
  country: GlobalCountry,
  exams: ExamInfo[],
  query: string
): boolean {
  const queryWords = searchWords(query);
  if (queryWords.length === 0) return true;
  const words = [
    ...searchWords(country.name),
    ...searchWords(country.stateMatch),
    ...exams.flatMap((exam) => [
      ...searchWords(exam.name),
      ...searchWords(exam.fullName),
      ...searchWords(exam.shortTag)
    ])
  ];
  return queryWords.every((q) => words.some((word) => word.startsWith(q)));
}
