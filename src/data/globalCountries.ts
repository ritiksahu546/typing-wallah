import { ExamInfo } from '../types';

/**
 * The 41 international countries live on TypingWallah (plus India).
 * `stateMatch` is matched against ExamInfo.state for international exams,
 * e.g. "Punjab, Pakistan" and "California, United States" end with the
 * country name, so an endsWith check groups every profile exactly once.
 */
export interface GlobalCountry {
  name: string;
  flag: string;
  stateMatch: string;
  aliases?: string[];
}

/** India is the home country: shown first in the grid, but not counted
 * in the 41 international countries. Its exams are the non-international
 * profiles. */
export const INDIA_COUNTRY: GlobalCountry = {
  name: 'India',
  flag: '🇮🇳',
  stateMatch: 'India',
  aliases: ['Bharat']
};

export const GLOBAL_COUNTRIES: GlobalCountry[] = [
  { name: 'Nepal', flag: '🇳🇵', stateMatch: 'Nepal' },
  { name: 'Pakistan', flag: '🇵🇰', stateMatch: 'Pakistan' },
  { name: 'Bangladesh', flag: '🇧🇩', stateMatch: 'Bangladesh' },
  { name: 'USA', flag: '🇺🇸', stateMatch: 'United States', aliases: ['America', 'United States of America'] },
  { name: 'Sri Lanka', flag: '🇱🇰', stateMatch: 'Sri Lanka' },
  { name: 'Canada', flag: '🇨🇦', stateMatch: 'Canada' },
  { name: 'UK', flag: '🇬🇧', stateMatch: 'United Kingdom', aliases: ['Britain', 'England'] },
  { name: 'Australia', flag: '🇦🇺', stateMatch: 'Australia' },
  { name: 'Philippines', flag: '🇵🇭', stateMatch: 'Philippines' },
  { name: 'UAE', flag: '🇦🇪', stateMatch: 'UAE', aliases: ['United Arab Emirates', 'Emirates'] },
  { name: 'Malaysia', flag: '🇲🇾', stateMatch: 'Malaysia' },
  { name: 'South Africa', flag: '🇿🇦', stateMatch: 'South Africa' },
  { name: 'Singapore', flag: '🇸🇬', stateMatch: 'Singapore' },
  { name: 'Ireland', flag: '🇮🇪', stateMatch: 'Ireland' },
  { name: 'New Zealand', flag: '🇳🇿', stateMatch: 'New Zealand' },
  { name: 'Saudi Arabia', flag: '🇸🇦', stateMatch: 'Saudi Arabia' },
  { name: 'Germany', flag: '🇩🇪', stateMatch: 'Germany' },
  { name: 'France', flag: '🇫🇷', stateMatch: 'France' },
  { name: 'Japan', flag: '🇯🇵', stateMatch: 'Japan' },
  { name: 'Korea', flag: '🇰🇷', stateMatch: 'Korea', aliases: ['South Korea'] },
  { name: 'Indonesia', flag: '🇮🇩', stateMatch: 'Indonesia' },
  { name: 'Italy', flag: '🇮🇹', stateMatch: 'Italy' },
  { name: 'Spain', flag: '🇪🇸', stateMatch: 'Spain' },
  { name: 'Brazil', flag: '🇧🇷', stateMatch: 'Brazil' },
  { name: 'Thailand', flag: '🇹🇭', stateMatch: 'Thailand' },
  { name: 'Vietnam', flag: '🇻🇳', stateMatch: 'Vietnam' },
  { name: 'Kenya', flag: '🇰🇪', stateMatch: 'Kenya' },
  { name: 'Nigeria', flag: '🇳🇬', stateMatch: 'Nigeria' },
  { name: 'Ghana', flag: '🇬🇭', stateMatch: 'Ghana' },
  { name: 'Egypt', flag: '🇪🇬', stateMatch: 'Egypt' },
  { name: 'Türkiye', flag: '🇹🇷', stateMatch: 'Türkiye', aliases: ['Turkey'] },
  { name: 'Hong Kong', flag: '🇭🇰', stateMatch: 'Hong Kong' },
  { name: 'Mauritius', flag: '🇲🇺', stateMatch: 'Mauritius' },
  { name: 'Trinidad and Tobago', flag: '🇹🇹', stateMatch: 'Trinidad and Tobago' },
  { name: 'Jamaica', flag: '🇯🇲', stateMatch: 'Jamaica' },
  { name: 'Fiji', flag: '🇫🇯', stateMatch: 'Fiji' },
  { name: 'Zambia', flag: '🇿🇲', stateMatch: 'Zambia' },
  { name: 'Uganda', flag: '🇺🇬', stateMatch: 'Uganda' },
  { name: 'Tanzania', flag: '🇹🇿', stateMatch: 'Tanzania' },
  { name: 'Guyana', flag: '🇬🇾', stateMatch: 'Guyana' },
  { name: 'Seychelles', flag: '🇸🇨', stateMatch: 'Seychelles' }
];

export function examsForCountry(country: GlobalCountry, exams: ExamInfo[]): ExamInfo[] {
  return exams.filter(
    (exam) => exam.category === 'international' && exam.state.endsWith(country.stateMatch)
  );
}

/** India + the 41 international countries, India first. */
export const ALL_COUNTRIES: GlobalCountry[] = [INDIA_COUNTRY, ...GLOBAL_COUNTRIES];

/** URL slug for a country page: "South Africa" -> "south-africa", "USA" -> "usa". */
export function countrySlug(country: GlobalCountry): string {
  return country.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function countryPath(country: GlobalCountry): string {
  return `/country/${countrySlug(country)}`;
}

export function countryBySlug(slug: string): GlobalCountry | undefined {
  return ALL_COUNTRIES.find((country) => countrySlug(country) === slug);
}

/** Every exam of a country, India included (its profiles are the
 * non-international ones). Every exam belongs to exactly one country. */
export function examsForCountryAll(country: GlobalCountry, exams: ExamInfo[]): ExamInfo[] {
  if (country.name === INDIA_COUNTRY.name) {
    return exams.filter((exam) => exam.category !== 'international');
  }
  return examsForCountry(country, exams);
}

function searchWords(text: string): string[] {
  return text
    // Dotted abbreviations are one word: "U.S.A." -> "usa", "U.K." -> "uk".
    // Without this the query splits into u/s/a and word-start matching
    // returns unrelated countries (U.S.A. also matched UK).
    .replace(/(\p{L})\.(?=\p{L})/gu, '$1')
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
    ...(country.aliases ?? []).flatMap((alias) => searchWords(alias)),
    ...exams.flatMap((exam) => [
      ...searchWords(exam.name),
      ...searchWords(exam.fullName),
      ...searchWords(exam.shortTag)
    ])
  ];
  return queryWords.every((q) => words.some((word) => (q.length <= 2 ? word === q : word.startsWith(q))));
}

/** Extra search words so common country names find their exams even
 * when the exam data uses a shorter/different state label. */
function examAliasWords(exam: ExamInfo): string[] {
  const aliases: string[] = [];
  if (exam.category !== 'international') aliases.push('india', 'bharat');
  if (exam.state.endsWith('Korea')) aliases.push('south', 'korea');
  if (exam.state.endsWith('United States')) aliases.push('usa', 'america');
  if (exam.state.endsWith('United Kingdom')) aliases.push('uk', 'britain', 'england');
  if (exam.state.endsWith('UAE')) aliases.push('united', 'arab', 'emirates');
  return aliases;
}

/**
 * Exam directory search (/exams). Same word-start rule as the country
 * grid: substring matching made "USA" return Malaysia's
 * "Pembantu Setiausaha" exam. Every query word must start a word in
 * the exam name, full name, tag, state, conducting body or aliases,
 * so "South Korea", "USA" and "India" all resolve correctly.
 */
export function matchesExamSearch(exam: ExamInfo, query: string): boolean {
  const queryWords = searchWords(query);
  if (queryWords.length === 0) return true;
  const words = [
    ...searchWords(exam.name),
    ...searchWords(exam.fullName),
    ...searchWords(exam.shortTag),
    ...searchWords(exam.state),
    ...searchWords(exam.conductedBy),
    ...examAliasWords(exam)
  ];
  return queryWords.every((q) => words.some((word) => (q.length <= 2 ? word === q : word.startsWith(q))));
}

/** Country an exam belongs to: India for Indian profiles, else the
 * international country whose stateMatch ends the exam state. */
export function countryNameForExam(exam: ExamInfo): string {
  if (exam.category !== 'international') return INDIA_COUNTRY.name;
  const found = GLOBAL_COUNTRIES.find((c) => exam.state.endsWith(c.stateMatch));
  return found ? found.name : 'International';
}

/**
 * Homepage country filter + search, kept in sync: when a country is
 * selected, ONLY that country's exams show, and the search text then
 * filters inside that country (searching "Japan" while USA is
 * selected shows nothing instead of stale USA exams). With no country
 * selected ('all'), search runs across every exam.
 */
export function filterExamsByCountryAndSearch(
  exams: ExamInfo[],
  selectedCountry: string,
  query: string
): ExamInfo[] {
  const inCountry =
    selectedCountry === 'all'
      ? exams
      : exams.filter((exam) => countryNameForExam(exam) === selectedCountry);
  if (!query.trim()) return inCountry;
  return inCountry.filter((exam) => matchesExamSearch(exam, query));
}

/**
 * Homepage default (no country/search/category selected): sirf ye
 * 12 popular exam dikhte hain, warna 142 cards se page bahut lamba
 * ho jata tha (Ritik, 29 Dec). Baki "View All" se khulte hain.
 * Mix: India ke sabse zyada search hone wale + bade international.
 */
export const POPULAR_HOME_EXAM_IDS: string[] = [
  'cpct',
  'ssc-chsl',
  'rrb-ntpc',
  'delhi-police-hcm',
  'high-court',
  'upsssc',
  'nepal-lok-sewa',
  'pakistan-fpsc',
  'bangladesh-bpsc',
  'usa-federal-clerk',
  'uk-nhs-medical-secretary',
  'philippines-bpo'
];

/** Popular exams in the fixed order above; missing ids are skipped. */
export function popularHomeExams(exams: ExamInfo[]): ExamInfo[] {
  const byId = new Map<string, ExamInfo>(exams.map((exam) => [exam.id, exam]));
  return POPULAR_HOME_EXAM_IDS.map((id) => byId.get(id)).filter(
    (exam): exam is ExamInfo => Boolean(exam)
  );
}
