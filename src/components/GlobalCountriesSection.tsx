import React, { useMemo, useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { GLOBAL_COUNTRIES, INDIA_COUNTRY, examsForCountry, matchesCountrySearch, filterExamsByCountryAndSearch } from '../data/globalCountries';
import { TOTAL_BUILTIN_PASSAGES } from '../data/homeSummary';
import { getExamBenchmarkLabel, getExamNativeLabels } from '../data/examNativeLabels';
import { getPathForRoute } from '../utils/seo';
import { ArrowRight, Clock, Globe, Play, Search } from 'lucide-react';

interface GlobalCountriesSectionProps {
  onStartTest: (
    examId?: ExamId,
    lang?: 'english' | 'hindi',
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string
  ) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
}

/**
 * TypingWallah Global on the homepage: country search/selector, the
 * 30-country grid, and the selected country's international exams.
 * Additive only — Indian exam sections, hero and SEO copy stay untouched.
 */
// Popular countries first; the rest stay behind View All so the
// homepage stays short. Search always searches every country.
const POPULAR_COUNTRIES = [
  'India', 'Nepal', 'Pakistan', 'Bangladesh', 'USA', 'UK',
  'Canada', 'Australia', 'UAE', 'Philippines', 'Sri Lanka', 'Malaysia'
];

export const GlobalCountriesSection: React.FC<GlobalCountriesSectionProps> = ({
  onStartTest,
  onNavigate,
  selectedCountry,
  onSelectCountry
}) => {
  const [countrySearch, setCountrySearch] = useState<string>('');
  const setSelectedCountry = onSelectCountry;
  const [showAllCountries, setShowAllCountries] = useState<boolean>(false);

  const allExams = useMemo(() => Object.values(EXAMS_DATA), []);
  const internationalExams = useMemo(
    () => allExams.filter((exam) => exam.category === 'international'),
    [allExams]
  );

  const countriesWithExams = useMemo(
    () => [
      // India first: home country, its 15 exams are the
      // non-international profiles. Then the 30 international.
      {
        country: INDIA_COUNTRY,
        exams: allExams.filter((exam) => exam.category !== 'international')
      },
      ...GLOBAL_COUNTRIES.map((country) => ({
        country,
        exams: examsForCountry(country, allExams)
      }))
    ],
    [allExams]
  );

  const orderedCountries = useMemo(() => {
    const rank = (name: string) => {
      const i = POPULAR_COUNTRIES.indexOf(name);
      return i === -1 ? POPULAR_COUNTRIES.length : i;
    };
    return [...countriesWithExams].sort((a, b) => rank(a.country.name) - rank(b.country.name));
  }, [countriesWithExams]);

  const visibleCountries = useMemo(() => {
    if (countrySearch.trim()) {
      return orderedCountries.filter(({ country, exams }) =>
        matchesCountrySearch(country, exams, countrySearch)
      );
    }
    if (showAllCountries) return orderedCountries;
    // Collapsed: popular only, but never hide the selected country.
    return orderedCountries.filter(
      ({ country }) =>
        POPULAR_COUNTRIES.includes(country.name) || country.name === selectedCountry
    );
  }, [orderedCountries, countrySearch, showAllCountries, selectedCountry]);

  // Filter sync: selected country ke sirf usi ke exams; search usi
  // selection ke andar filter karta hai, purane exams stale nahi rehte.
  const selectedExams = useMemo(() => {
    if (selectedCountry === 'all' && !countrySearch.trim()) {
      return internationalExams.slice(0, 3);
    }
    return filterExamsByCountryAndSearch(allExams, selectedCountry, countrySearch);
  }, [selectedCountry, countrySearch, internationalExams, allExams]);

  const handleAnchorNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: ActivePage,
    examId?: ExamId
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate(page, examId);
    }
  };

  return (
    <section id="global-countries-section" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="tw-eyebrow uppercase text-indigo-600 dark:text-indigo-300 inline-flex items-center gap-1.5">
            <Globe className="w-4 h-4" aria-hidden="true" />
            TypingWallah Global
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#141c33] dark:text-white tracking-tight mt-1">
            Choose your country
          </h2>
          <p className="text-base font-bold text-indigo-700 dark:text-indigo-300 mt-1">
            Your Country. Your Exam. Your Success.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5 max-w-2xl">
            India ke saath ab {GLOBAL_COUNTRIES.length} international countries ke government
            typing exams — {internationalExams.length} international profiles, kul{' '}
            {allExams.length} exams aur {TOTAL_BUILTIN_PASSAGES} passages, sab free practice,
            bina login.
          </p>
        </div>
        <a
          href={getPathForRoute('exams')}
          onClick={(e) => handleAnchorNav(e, 'exams')}
          className="px-4 py-2.5 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-indigo-700 dark:text-indigo-300 tw-card inline-flex items-center gap-1 shrink-0"
        >
          <span>View All {allExams.length} Exams</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>

      {/* Country search + selector */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center">
        <div className="relative w-full md:max-w-xl">
          <Search
            className="w-5 h-5 text-indigo-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="home-country-search-input"
            type="search"
            value={countrySearch}
            onChange={(e) => setCountrySearch(e.target.value)}
            placeholder="Search country or exam — India, Nepal, USA, FPSC..."
            aria-label="Search countries and international typing exams"
            className="tw-card w-full pl-11 pr-4 py-2.5 rounded-full bg-white dark:bg-slate-900 border border-[#e2e7f3] dark:border-slate-700 text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-indigo-500"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
          <span className="whitespace-nowrap">Country:</span>
          <select
            id="home-country-selector"
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            aria-label="Select a country to see its typing exams"
            className="tw-card py-2.5 px-4 rounded-full bg-white dark:bg-slate-900 border border-[#e2e7f3] dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-hidden focus:border-indigo-500 cursor-pointer"
          >
            <option value="all">🌍 All Countries (India + {GLOBAL_COUNTRIES.length})</option>
            {countriesWithExams.map(({ country }) => (
              <option key={country.name} value={country.name}>
                {country.flag} {country.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* India + 30-country grid */}
      {visibleCountries.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No country matched &ldquo;{countrySearch}&rdquo;. Try Nepal, Pakistan, USA or UK.
        </div>
      ) : (
        <div
          id="global-country-grid"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2"
        >
          {visibleCountries.map(({ country, exams }) => {
            const isSelected = selectedCountry === country.name;
            return (
              <button
                key={country.name}
                id={`home-country-${country.name.toLowerCase().replace(/\s+/g, '-')}`}
                type="button"
                onClick={() => setSelectedCountry(isSelected ? 'all' : country.name)}
                aria-pressed={isSelected}
                className={`tw-card rounded-xl border px-2.5 py-2 text-left transition-all hover:-translate-y-0.5 cursor-pointer flex items-center gap-2 min-w-0 ${
                  isSelected
                    ? 'tw-primary border-transparent text-white'
                    : 'bg-white dark:bg-slate-900 border-[#e2e7f3] dark:border-slate-800 hover:border-indigo-400 text-[#141c33] dark:text-white'
                }`}
              >
                <span className="text-lg leading-none shrink-0" aria-hidden="true">
                  {country.flag}
                </span>
                <span className="min-w-0">
                  <span className="font-bold text-xs block leading-tight truncate">
                    {country.name}
                  </span>
                  <span
                    className={`text-[10px] block tabular-nums ${
                      isSelected ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {exams.length} {exams.length === 1 ? 'exam' : 'exams'}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {!countrySearch.trim() && (
        <div className="flex justify-center">
          <button
            id="home-country-view-all"
            type="button"
            onClick={() => setShowAllCountries((v) => !v)}
            aria-expanded={showAllCountries}
            className="px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-xs font-bold text-indigo-700 dark:text-indigo-300 tw-card inline-flex items-center gap-1 cursor-pointer"
          >
            {showAllCountries
              ? 'Show Popular Countries Only'
              : `View All ${countriesWithExams.length} Countries`}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* International exams for the selected country */}
      <div className="space-y-3">
        <h3 className="font-black text-lg text-[#0b1f3a] dark:text-white tracking-tight">
          {selectedCountry !== 'all'
            ? `${selectedCountry} Typing Exams (${selectedExams.length})`
            : countrySearch.trim()
              ? `Search Results (${selectedExams.length})`
              : `Popular International Exams (${internationalExams.length} total)`}
        </h3>
        {selectedExams.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {selectedCountry !== 'all'
              ? `${selectedCountry} me "${countrySearch}" se koi exam nahi mila.`
              : `No exams matched "${countrySearch}".`}{' '}
            <button
              type="button"
              onClick={() => { setCountrySearch(''); setSelectedCountry('all'); }}
              className="font-bold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
            >
              Filter clear karo
            </button>
          </div>
        ) : null}
        <div id="global-international-exams" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedExams.map((exam) => {
            const defaultLang: 'english' | 'hindi' = exam.qualifyingEnglishWpm
              ? 'english'
              : 'hindi';
            return (
              <article
                key={exam.id}
                className="tw-card rounded-[18px] bg-white dark:bg-slate-900 border border-[#e2e7f3] dark:border-slate-800 p-4 flex flex-col justify-between gap-3 hover:border-indigo-400 hover:-translate-y-0.5 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-full font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 truncate">
                      {exam.shortTag}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 tabular-nums shrink-0">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {exam.durationMinutes} min
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-[#0b1f3a] dark:text-white leading-snug">
                    {exam.name}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {exam.state} • {getExamNativeLabels(exam).primaryLanguage}
                    {exam.qualifyingHindiWpm
                      ? ` / ${getExamNativeLabels(exam).devanagariLanguage ?? 'Hindi'}`
                      : ''}
                    {` • ${getExamBenchmarkLabel(exam)}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onStartTest(exam.id, defaultLang, exam.durationMinutes * 60)}
                    className="tw-primary flex-1 py-2.5 px-3 rounded-full hover:opacity-95 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>Practice Free</span>
                  </button>
                  <a
                    href={getPathForRoute('exam-detail', exam.id)}
                    onClick={(e) => handleAnchorNav(e, 'exam-detail', exam.id)}
                    className="py-2.5 px-3 rounded-full border border-indigo-200 dark:border-slate-700 hover:bg-indigo-50 dark:hover:bg-slate-800 text-indigo-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    Exam Pattern
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Har desh ke exact rules usi ke official advertisement/notice se verify karo — practice
          benchmark har exam page par saaf likha hai. TypingWallah kisi government body se
          affiliated nahi hai.
        </p>
      </div>
    </section>
  );
};
