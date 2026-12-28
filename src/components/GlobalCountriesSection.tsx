import React, { useMemo, useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { GLOBAL_COUNTRIES, examsForCountry } from '../data/globalCountries';
import { TOTAL_BUILTIN_PASSAGES } from '../data/homeSummary';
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
}

/**
 * TypingWallah Global on the homepage: country search/selector, the
 * 30-country grid, and the selected country's international exams.
 * Additive only — Indian exam sections, hero and SEO copy stay untouched.
 */
export const GlobalCountriesSection: React.FC<GlobalCountriesSectionProps> = ({
  onStartTest,
  onNavigate
}) => {
  const [countrySearch, setCountrySearch] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');

  const allExams = useMemo(() => Object.values(EXAMS_DATA), []);
  const internationalExams = useMemo(
    () => allExams.filter((exam) => exam.category === 'international'),
    [allExams]
  );

  const countriesWithExams = useMemo(
    () =>
      GLOBAL_COUNTRIES.map((country) => ({
        country,
        exams: examsForCountry(country, allExams)
      })),
    [allExams]
  );

  const visibleCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return countriesWithExams;
    return countriesWithExams.filter(
      ({ country, exams }) =>
        country.name.toLowerCase().includes(q) ||
        exams.some(
          (exam) =>
            exam.name.toLowerCase().includes(q) || exam.fullName.toLowerCase().includes(q)
        )
    );
  }, [countriesWithExams, countrySearch]);

  const selectedExams = useMemo(() => {
    if (selectedCountry === 'all') return internationalExams.slice(0, 6);
    const found = countriesWithExams.find(({ country }) => country.name === selectedCountry);
    return found ? found.exams : [];
  }, [selectedCountry, internationalExams, countriesWithExams]);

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
    <section id="global-countries-section" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 inline-flex items-center gap-1.5">
            <Globe className="w-4 h-4" aria-hidden="true" />
            TypingWallah Global
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
            Your Country. Your Exam. Your Success.
          </h2>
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
          className="text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 shrink-0"
        >
          <span>View All {allExams.length} Exams</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>

      {/* Country search + selector */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center">
        <div className="relative w-full md:max-w-sm">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="home-country-search-input"
            type="search"
            value={countrySearch}
            onChange={(e) => setCountrySearch(e.target.value)}
            placeholder="Search country or exam — Nepal, USA, FPSC..."
            aria-label="Search countries and international typing exams"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-blue-600"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
          <span className="whitespace-nowrap">Country:</span>
          <select
            id="home-country-selector"
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            aria-label="Select a country to see its typing exams"
            className="py-2.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-600 cursor-pointer"
          >
            <option value="all">🌍 All {GLOBAL_COUNTRIES.length} Countries</option>
            {GLOBAL_COUNTRIES.map((country) => (
              <option key={country.name} value={country.name}>
                {country.flag} {country.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* 30-country grid */}
      {visibleCountries.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No country matched &ldquo;{countrySearch}&rdquo;. Try Nepal, Pakistan, USA or UK.
        </div>
      ) : (
        <div
          id="global-country-grid"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5"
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
                className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-700 border-blue-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400 text-[#0b1f3a] dark:text-white'
                }`}
              >
                <span className="text-xl leading-none block" aria-hidden="true">
                  {country.flag}
                </span>
                <span className="font-bold text-xs sm:text-sm block mt-1.5 leading-tight">
                  {country.name}
                </span>
                <span
                  className={`text-[11px] block mt-0.5 tabular-nums ${
                    isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {exams.length} {exams.length === 1 ? 'exam' : 'exams'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* International exams for the selected country */}
      <div className="space-y-3">
        <h3 className="font-black text-lg text-[#0b1f3a] dark:text-white tracking-tight">
          {selectedCountry === 'all'
            ? `Popular International Exams (${internationalExams.length} total)`
            : `${selectedCountry} Typing Exams`}
        </h3>
        <div id="global-international-exams" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedExams.map((exam) => {
            const defaultLang: 'english' | 'hindi' = exam.qualifyingEnglishWpm
              ? 'english'
              : 'hindi';
            return (
              <article
                key={exam.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-blue-400 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded font-bold bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 truncate">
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
                    {exam.state}
                    {exam.qualifyingEnglishWpm
                      ? ` • ${exam.qualifyingEnglishWpm} WPM English`
                      : ''}
                    {exam.qualifyingHindiWpm ? ` • ${exam.qualifyingHindiWpm} WPM Hindi` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onStartTest(exam.id, defaultLang, exam.durationMinutes * 60)}
                    className="flex-1 py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>Practice Free</span>
                  </button>
                  <a
                    href={getPathForRoute('exam-detail', exam.id)}
                    onClick={(e) => handleAnchorNav(e, 'exam-detail', exam.id)}
                    className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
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
