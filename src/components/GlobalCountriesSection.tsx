import React, { useMemo } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { GLOBAL_COUNTRIES, INDIA_COUNTRY, examsForCountry, filterExamsByCountryAndSearch } from '../data/globalCountries';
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
  /** Homepage ke neeche wale exam search se shared — dono sync rahen. */
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

/**
 * TypingWallah Global: sirf country dropdown + search (cards nahi,
 * Ritik ka faisla 29 Dec — select option already hai, cards jagah
 * le rahe the). Filter sync: selected country ke sirf usi ke exams.
 */

export const GlobalCountriesSection: React.FC<GlobalCountriesSectionProps> = ({
  onStartTest,
  onNavigate,
  selectedCountry,
  onSelectCountry,
  searchQuery: countrySearch,
  onSearchChange: setCountrySearch
}) => {
  const setSelectedCountry = onSelectCountry;

  const allExams = useMemo(() => Object.values(EXAMS_DATA), []);
  const internationalExams = useMemo(
    () => allExams.filter((exam) => exam.category === 'international'),
    [allExams]
  );

  const countriesWithExams = useMemo(
    () => [
      // India first: home country, its 15 exams are the
      // non-international profiles. Then the 41 international.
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
            Government typing exams from India and {GLOBAL_COUNTRIES.length} countries
            worldwide — {internationalExams.length} international profiles,{' '}
            {allExams.length} exams and {TOTAL_BUILTIN_PASSAGES} passages in total, all free
            to practice with no sign-up.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
        <a
          href={getPathForRoute('countries')}
          onClick={(e) => handleAnchorNav(e, 'countries')}
          className="px-4 py-2.5 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-indigo-700 dark:text-indigo-300 tw-card inline-flex items-center gap-1"
        >
          <span>All Countries</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
        <a
          href={getPathForRoute('exams')}
          onClick={(e) => handleAnchorNav(e, 'exams')}
          className="px-4 py-2.5 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-indigo-700 dark:text-indigo-300 tw-card inline-flex items-center gap-1 shrink-0"
        >
          <span>View All {allExams.length} Exams</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
        </div>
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
            className="tw-card w-full pl-11 pr-4 py-2.5 rounded-full bg-white dark:bg-slate-900 border border-[#e2e7f3] dark:border-slate-700 text-base text-slate-900 dark:text-white placeholder-slate-600 dark:placeholder-slate-400 focus:outline-hidden focus:border-indigo-500"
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
              ? `No exam in ${selectedCountry} matched "${countrySearch}".`
              : `No exams matched "${countrySearch}".`}{' '}
            <button
              type="button"
              onClick={() => { setCountrySearch(''); setSelectedCountry('all'); }}
              className="font-bold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
            >
              Clear filter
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
          Always verify the exact rules in your official advertisement or notice — the practice
          benchmark is clearly stated on every exam page. TypingWallah is not affiliated with
          any government body.
        </p>
      </div>
    </section>
  );
};
