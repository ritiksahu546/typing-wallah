import React, { useMemo, useState } from 'react';
import { ActivePage, ExamId } from '../types';
import { EXAMS_DATA } from '../data/exams';
import {
  ALL_COUNTRIES,
  GLOBAL_COUNTRIES,
  countryBySlug,
  countryPath,
  countrySlug,
  examsForCountryAll,
  matchesCountrySearch
} from '../data/globalCountries';
import { getExamBenchmarkLabel, getExamErrorLimitLabel, getExamNativeLabels } from '../data/examNativeLabels';
import { getPathForRoute } from '../utils/seo';
import { getCountrySeoContent } from '../data/countrySeo';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHead } from '../components/PageHead';
import { ArrowRight, Clock, Globe, Play, Search, ShieldCheck } from 'lucide-react';

interface CountryPagesProps {
  onStartTest: (examId: ExamId, lang?: 'english' | 'hindi', duration?: number) => void;
  onNavigate: (page: ActivePage, examId?: ExamId, countrySlug?: string) => void;
}

function useAnchorNav(onNavigate: CountryPagesProps['onNavigate']) {
  return (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: ActivePage,
    examId?: ExamId,
    slug?: string
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate(page, examId, slug);
    }
  };
}

/** /countries — har desh ka page, ek jagah. */
export const CountriesPage: React.FC<CountryPagesProps> = ({ onNavigate }) => {
  const handleAnchorNav = useAnchorNav(onNavigate);
  const allExams = Object.values(EXAMS_DATA);
  const [countryQuery, setCountryQuery] = useState('');
  const visibleCountries = useMemo(
    () =>
      ALL_COUNTRIES.filter((country) =>
        matchesCountrySearch(country, examsForCountryAll(country, allExams), countryQuery)
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [countryQuery]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <PageHead title="Find typing exams in your country" crumb="Countries" desc={`Government typing exams from India and ${GLOBAL_COUNTRIES.length} countries worldwide — ${allExams.length} exam simulators, all free to practice with no sign-up.`} onNavigate={onNavigate} />

      <div className="space-y-2">
        <div className="relative max-w-xl">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="country-search-input"
            type="search"
            value={countryQuery}
            onChange={(e) => setCountryQuery(e.target.value)}
            placeholder="Search your country or exam — e.g. Nepal, USA, South Korea, FPSC..."
            aria-label="Search countries"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-600 dark:placeholder-slate-400 focus:outline-hidden focus:border-indigo-500"
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums" aria-live="polite">
          Showing {visibleCountries.length} of {ALL_COUNTRIES.length} countries
        </p>
      </div>

      {visibleCountries.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 space-y-3">
          <p>No country matches &ldquo;{countryQuery}&rdquo;. Try the country name or an exam name.</p>
          <button
            type="button"
            onClick={() => setCountryQuery('')}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {visibleCountries.map((country) => {
          const exams = examsForCountryAll(country, allExams);
          return (
            <a
              key={country.name}
              href={countryPath(country)}
              onClick={(e) => handleAnchorNav(e, 'country', undefined, countrySlug(country))}
              className="rounded-[18px] bg-white dark:bg-slate-900 border border-[#e2e7f3] dark:border-slate-800 p-4 flex flex-col gap-1 shadow-xs hover:shadow-md hover:border-indigo-400 hover:-translate-y-0.5 transition-all"
            >
              <span className="text-2xl" aria-hidden="true">{country.flag}</span>
              <span className="font-black text-base text-[#0b1f3a] dark:text-white">
                {country.name} Typing Tests
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {exams.length} exam{exams.length === 1 ? '' : 's'} • free practice
              </span>
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1 mt-1">
                View exams <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>
          );
        })}
      </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed inline-flex items-start gap-1.5">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        Always verify the exact rules in your official advertisement or notice — the practice
        benchmark is clearly stated on every exam page. TypingWallah is not affiliated with any
        government body.
      </p>
    </div>
  );
};

/** /country/<slug> — ek desh ke saare typing exams, ek page par. */
export const CountryPage: React.FC<CountryPagesProps & { slug: string }> = ({
  slug,
  onStartTest,
  onNavigate
}) => {
  const handleAnchorNav = useAnchorNav(onNavigate);
  const country = countryBySlug(slug) || ALL_COUNTRIES[0];
  const allExams = Object.values(EXAMS_DATA);
  const exams = examsForCountryAll(country, allExams);
  const otherCountries = ALL_COUNTRIES.filter((c) => c.name !== country.name);
  const seo = getCountrySeoContent(country, exams);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Countries', page: 'countries' },
          { label: `${country.name} Typing Tests` }
        ]}
        onNavigate={onNavigate}
      />
      <div className="bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-wider">
          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          <span>TypingWallah Global</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
          {country.flag} {country.name} Typing Tests
        </h1>
        <p className="text-sm sm:text-base text-indigo-100 max-w-3xl leading-relaxed">
          {exams.length} government typing exam profile{exams.length === 1 ? '' : 's'} for{' '}
          {country.name} — free practice with exam-pattern timers, speed benchmarks and mistake
          scoring, no sign-up needed. Choose your exam below and start a mock test right away.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => {
          const labels = getExamNativeLabels(exam);
          const defaultLang: 'english' | 'hindi' = exam.qualifyingEnglishWpm
            ? 'english'
            : 'hindi';
          return (
            <article
              key={exam.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-indigo-300 transition-all space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs truncate">
                    {exam.shortTag}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 inline-flex items-center gap-1 tabular-nums shrink-0">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {exam.durationMinutes} min
                  </span>
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white text-lg leading-snug">
                    {exam.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{exam.conductedBy}</p>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                  {exam.overview}
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                  <div className="flex justify-between gap-2">
                    <span>{labels.primaryLanguage} Benchmark:</span>
                    <strong className="text-indigo-700 dark:text-indigo-300 text-right">
                      {getExamBenchmarkLabel(exam)}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Keyboard:</span>
                    <strong className="text-right">{labels.keyboard}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Error Limit:</span>
                    <strong className="text-rose-600">
                      {getExamErrorLimitLabel(exam)}
                    </strong>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => onStartTest(exam.id, defaultLang, exam.durationMinutes * 60)}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Practice Free</span>
                </button>
                <a
                  href={getPathForRoute('exam-detail', exam.id)}
                  onClick={(e) => handleAnchorNav(e, 'exam-detail', exam.id)}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs"
                >
                  Exam Pattern
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <section lang={seo.lang} className="rounded-[18px] bg-white dark:bg-slate-900 border border-[#e2e7f3] dark:border-slate-800 p-6 space-y-3">
        <h2 className="font-black text-lg text-[#0b1f3a] dark:text-white tracking-tight">{seo.heading}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{seo.intro}</p>
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{seo.quickAnswer}</p>
        <div className="space-y-3 pt-2">
          {seo.faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">{faq.q}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
        {seo.officialLinks && (
          <p className="text-sm pt-2 flex flex-wrap gap-x-4 gap-y-1">
            {seo.officialLinks.map((link) => (
              <a key={link.href} href={link.href} rel="noopener" className="font-bold text-indigo-700 dark:text-indigo-300">{link.label}</a>
            ))}
          </p>
        )}
        {country.name === 'Nepal' && (
          <p className="text-sm pt-2 flex flex-wrap gap-x-4 gap-y-1">
            <a href="/exam/nepal-lok-sewa" className="font-bold text-indigo-700 dark:text-indigo-300">Nepal Lok Sewa typing test</a>
            <a href="/exam/nepal-computer-operator" className="font-bold text-indigo-700 dark:text-indigo-300">Nepal Computer Operator typing test</a>
            <a href="/exam/nepal-rastra-bank-typist" className="font-bold text-indigo-700 dark:text-indigo-300">Nepal Rastra Bank typist test</a>
            <a href="https://psc.gov.np" rel="noopener" className="font-bold text-indigo-700 dark:text-indigo-300">Verify at Lok Sewa Aayog (psc.gov.np)</a>
          </p>
        )}
        <p className="text-sm pt-2 flex flex-wrap gap-x-4 gap-y-1">
          <a href="/typing-speed-test" className="font-bold text-indigo-700 dark:text-indigo-300">Free typing speed test</a>
          <a href="/wpm-calculator" className="font-bold text-indigo-700 dark:text-indigo-300">WPM calculator</a>
          <a href="/daily-challenge" className="font-bold text-indigo-700 dark:text-indigo-300">Daily typing challenge</a>
          <a href="/blog/global-typing-exams-guide" className="font-bold text-indigo-700 dark:text-indigo-300">Global typing exams guide</a>
          <a href="/countries" className="font-bold text-indigo-700 dark:text-indigo-300">All countries</a>
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-black text-lg text-[#0b1f3a] dark:text-white tracking-tight">
          Other Countries
        </h2>
        <div className="flex flex-wrap gap-2">
          {otherCountries.map((other) => (
            <a
              key={other.name}
              href={countryPath(other)}
              onClick={(e) => handleAnchorNav(e, 'country', undefined, countrySlug(other))}
              className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-[#e2e7f3] dark:border-slate-700 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:border-indigo-400 transition-colors"
            >
              {other.flag} {other.name}
            </a>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed inline-flex items-start gap-1.5">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          Always verify the exact rules in your official advertisement or notice — where there is no
          single national standard, the benchmark is based on published adverts and notices and is
          clearly stated on the exam page. TypingWallah is not affiliated with any government body.
        </p>
      </section>
    </div>
  );
};
