import React, { useMemo, useState } from 'react';
import { ActivePage, ExamCategory, ExamId } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { getExamBenchmarkLabel, getExamNativeLabels } from '../data/examNativeLabels';
import {
  ALL_COUNTRIES,
  countryDisplayName,
  countryNameForExam,
  matchesExamSearch
} from '../data/globalCountries';
import { PageHead } from '../components/PageHead';
import { getPathForRoute } from '../utils/seo';

interface ExamsListPageProps {
  onStartTest: (examId: ExamId, lang?: 'english' | 'hindi', duration?: number) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

/** Prototype card ke right side wala category label. */
const CATEGORY_LABELS: Record<ExamCategory, string> = {
  central_gov: 'Central government',
  railways: 'Railways',
  state_gov: 'State government',
  courts: 'Courts',
  delhi: 'Delhi government',
  autonomous: 'Autonomous body',
  international: 'International'
};

const ALL_EXAMS = Object.values(EXAMS_DATA);

/** Card par dikhne wali language line: "English", "English · Hindi",
 * "German (Deutsch)" — native label se, engine bucket se nahi. */
function examLanguageLine(exam: (typeof ALL_EXAMS)[number]): string {
  const labels = getExamNativeLabels(exam);
  return labels.devanagariLanguage
    ? `${labels.primaryLanguage} · ${labels.devanagariLanguage}`
    : labels.primaryLanguage;
}

/** Language filter ke options asli data se: har exam ke native
 * language label ka pehla shabd (English, Hindi, Nepali, German...). */
const LANGUAGE_OPTIONS: string[] = Array.from(
  new Set(
    ALL_EXAMS.flatMap((exam) => {
      const labels = getExamNativeLabels(exam);
      const names = [labels.primaryLanguage, labels.devanagariLanguage ?? '']
        .flatMap((label) => label.split('/'))
        .map((label) => label.trim().split(/[\s(]/)[0])
        .filter(Boolean);
      return names;
    })
  )
).sort((a, b) => (a === 'English' ? -1 : b === 'English' ? 1 : a.localeCompare(b)));

export const ExamsListPage: React.FC<ExamsListPageProps> = ({
  onStartTest,
  onNavigate
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [country, setCountry] = useState('All countries');
  const [language, setLanguage] = useState('All languages');
  // Pagination: 142 cards ek saath render karne se page ~14,364px lamba tha.
  const EXAMS_PER_PAGE = 24;
  const [examPage, setExamPage] = useState(1);

  const exams = useMemo(
    () =>
      ALL_EXAMS.filter((exam) => {
        // Word-start matching (not substring): "USA" must not return
        // Malaysia's Setiausaha exam; "South Korea" must find Korea.
        if (!matchesExamSearch(exam, searchTerm)) return false;
        if (country !== 'All countries' && countryNameForExam(exam) !== country) return false;
        if (language !== 'All languages' && !examLanguageLine(exam).includes(language)) return false;
        return true;
      }),
    [searchTerm, country, language]
  );

  const totalExamPages = Math.max(1, Math.ceil(exams.length / EXAMS_PER_PAGE));
  const safeExamPage = Math.min(examPage, totalExamPages);
  const pagedExams = exams.slice(
    (safeExamPage - 1) * EXAMS_PER_PAGE,
    safeExamPage * EXAMS_PER_PAGE
  );
  const goToExamPage = (page: number) => {
    setExamPage(Math.min(Math.max(1, page), totalExamPages));
    document.getElementById('exams-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const controlClass =
    'w-full min-h-[46px] rounded-[11px] border border-[#dfe5ee] dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-[#14233b] dark:text-white placeholder-[#53637a] dark:placeholder-slate-400 focus:outline-hidden focus:border-[#3155cb]';
  const labelClass = 'block text-[13px] font-bold text-[#14233b] dark:text-slate-200 mb-1.5';

  return (
    <div id="exams-list-root" className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PageHead title="Find your typing exam" crumb="Exam practice" desc="Browse recruitment and workplace typing practice by country, language or exam name." onNavigate={onNavigate} />

      {/* Prototype filters: search + country + language */}
      <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-3.5 items-end rounded-[15px] border border-[#dfe5ee] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 mb-4">
        <div>
          <label htmlFor="examsearch" className={labelClass}>Search exam or country</label>
          <input
            id="examsearch"
            type="search"
            placeholder="Search Federal Clerk, CPCT, Lok Sewa…"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setExamPage(1); }}
            className={`${controlClass} text-slate-900 dark:text-white`}
          />
        </div>
        <div>
          <label htmlFor="examcountry" className={labelClass}>Country</label>
          <select
            id="examcountry"
            value={country}
            onChange={(e) => { setCountry(e.target.value); setExamPage(1); }}
            className={controlClass}
          >
            <option>All countries</option>
            {ALL_COUNTRIES.map((c) => (
              <option key={c.name} value={c.name}>{countryDisplayName(c)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="examlang" className={labelClass}>Language</label>
          <select
            id="examlang"
            value={language}
            onChange={(e) => { setLanguage(e.target.value); setExamPage(1); }}
            className={controlClass}
          >
            <option>All languages</option>
            {LANGUAGE_OPTIONS.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>
      </div>

      <p id="exams-grid" className="text-[13px] text-[#53637a] dark:text-slate-400 my-3" aria-live="polite">
        {exams.length} matching profiles · {ALL_EXAMS.length} available on live platform
        {exams.length > 0 && (
          <> · Showing {(safeExamPage - 1) * EXAMS_PER_PAGE + 1}–{Math.min(safeExamPage * EXAMS_PER_PAGE, exams.length)}</>
        )}
      </p>

      {exams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#dfe5ee] dark:border-slate-700 p-10 text-center text-sm text-[#53637a] dark:text-slate-400 space-y-3">
          <p>No matching exam profiles.</p>
          <button
            type="button"
            onClick={() => { setSearchTerm(''); setCountry('All countries'); setLanguage('All languages'); setExamPage(1); }}
            className="px-4 py-2 rounded-[11px] border border-[#dfe5ee] dark:border-slate-700 font-bold text-[#3155cb] dark:text-blue-400"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[17px]">
          {pagedExams.map((exam) => {
            const examCountry = ALL_COUNTRIES.find((c) => c.name === countryNameForExam(exam));
            const benchmark = exam.qualifyingEnglishWpm
              ? `${exam.qualifyingEnglishWpm} WPM`
              : getExamBenchmarkLabel(exam);
            return (
              <article
                key={exam.id}
                className="flex flex-col gap-3 rounded-[18px] border border-[#dfe5ee] dark:border-slate-800 bg-white dark:bg-slate-900 p-[22px] shadow-xs hover:shadow-md hover:border-[#3155cb] hover:-translate-y-0.5 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0f3fa] dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-[#53637a] dark:text-slate-300">
                    {examCountry?.flag} {examCountry ? countryDisplayName(examCountry) : 'International'}
                  </span>
                  <span className="text-[13px] text-[#53637a] dark:text-slate-400 text-right">
                    {CATEGORY_LABELS[exam.category]}
                  </span>
                </div>

                <h3 className="text-lg font-bold tracking-[-0.45px] text-[#14233b] dark:text-white m-0">
                  {exam.name}
                </h3>
                <p className="text-[13px] text-[#53637a] dark:text-slate-400 m-0 flex-1">
                  {examLanguageLine(exam)}
                </p>

                <div className="grid grid-cols-2 gap-2.5 rounded-[11px] bg-[#f0f3fa] dark:bg-slate-800 p-3">
                  <div>
                    <small className="block text-xs text-[#53637a] dark:text-slate-400">Practice duration*</small>
                    <b className="block text-[15px] text-[#14233b] dark:text-white">{exam.durationMinutes} min</b>
                  </div>
                  <div>
                    <small className="block text-xs text-[#53637a] dark:text-slate-400">Benchmark*</small>
                    <b className="block text-[15px] text-[#14233b] dark:text-white">{benchmark}</b>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={getPathForRoute('exam-detail', exam.id)}
                    onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) { e.preventDefault(); onNavigate('exam-detail', exam.id); } }}
                    className="px-4 py-2.5 min-h-[40px] inline-flex items-center rounded-[11px] bg-[#3155cb] hover:bg-[#2747ad] text-white font-bold text-sm transition-colors"
                  >
                    View test
                  </a>
                  <button
                    type="button"
                    onClick={() => onStartTest(exam.id, exam.qualifyingEnglishWpm ? 'english' : 'hindi', exam.durationMinutes * 60)}
                    className="px-4 py-2.5 rounded-[11px] border border-[#dfe5ee] dark:border-slate-700 hover:bg-[#f0f3fa] dark:hover:bg-slate-800 text-[#14233b] dark:text-slate-200 font-bold text-sm transition-colors"
                  >
                    Practice
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {totalExamPages > 1 && (
        <nav id="exams-pagination" aria-label="Exam pages" className="flex items-center justify-center gap-3 text-sm font-bold mt-6">
          <button
            type="button"
            disabled={safeExamPage <= 1}
            onClick={() => goToExamPage(safeExamPage - 1)}
            className="px-4 py-2 min-h-[44px] rounded-[11px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-700 text-[#14233b] dark:text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            ← Previous
          </button>
          <span className="tabular-nums text-[#53637a] dark:text-slate-300">
            Page {safeExamPage} of {totalExamPages}
          </span>
          <button
            type="button"
            disabled={safeExamPage >= totalExamPages}
            onClick={() => goToExamPage(safeExamPage + 1)}
            className="px-4 py-2 min-h-[44px] rounded-[11px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-700 text-[#14233b] dark:text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            Next →
          </button>
        </nav>
      )}
    </div>
  );
};
