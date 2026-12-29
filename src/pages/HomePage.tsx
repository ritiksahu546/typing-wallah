import React, { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import { ActivePage, DailyChallengeContext, ExamCategory, ExamId, HindiKeyboardLayout } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { HOME_FAQS } from '../data/seoContent';
import { getPathForRoute } from '../utils/seo';
import {
  HOME_GUIDE_PREVIEWS,
  TOTAL_BUILTIN_LESSONS,
  TOTAL_BUILTIN_PASSAGES
} from '../data/homeSummary';
import {
  Play,
  ArrowRight,
  Keyboard,
  Globe,
  Hand,
  FileSpreadsheet,
  ClipboardPaste,
  Search,
  CheckCircle2,
  Clock,
  BarChart3,
  Target,
  Zap,
  Trophy,
  BookOpen,
  ChevronDown,
  Lock,
  Flame,
  Calculator,
  Plus
} from 'lucide-react';
import { getDailyChallenge, getTodayDateString } from '../utils/dailyChallenge';
import { getExamBenchmarkLabel, getExamNativeLabels } from '../data/examNativeLabels';
import { DAILY_PASSAGE_INDEX } from '../data/dailyPassageIndex';
import { StorageService } from '../services/storageService';
import { SPEED_LAB_SECONDS_KEY } from '../utils/speedLab';
import {
  ALL_COUNTRIES,
  countryDisplayName,
  countryNameForExam,
  countryPath,
  countrySlug,
  examsForCountryAll,
  filterExamsByCountryAndSearch,
  matchesCountryRegion,
  matchesCountrySearch,
  popularHomeExams
} from '../data/globalCountries';

const PastePassageModal = lazy(() =>
  import('../components/PastePassageModal').then((m) => ({ default: m.PastePassageModal }))
);

interface HomePageProps {
  onStartTest: (
    examId?: ExamId,
    lang?: 'english' | 'hindi',
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string,
    challengeContext?: DailyChallengeContext
  ) => void;
  onNavigate: (page: ActivePage, examId?: ExamId, countrySlug?: string) => void;
}

const EXAM_CATEGORY_FILTERS: { id: 'all' | ExamCategory; label: string }[] = [
  { id: 'all', label: 'All Exams' },
  { id: 'central_gov', label: 'Central Govt' },
  { id: 'railways', label: 'Railways' },
  { id: 'courts', label: 'Courts' },
  { id: 'state_gov', label: 'State Govt' },
  { id: 'delhi', label: 'Delhi' },
  { id: 'autonomous', label: 'Autonomous' },
  { id: 'international', label: 'International 🌍' }
];

/** Prototype homepage country grid order (pehle 12), real data se. */
const PROTOTYPE_COUNTRY_ORDER = [
  'USA',
  'UK',
  'India',
  'Indonesia',
  'Germany',
  'France',
  'Nepal',
  'Australia',
  'Philippines',
  'Sri Lanka',
  'South Africa',
  'Singapore'
];

const REGION_OPTIONS = ['All regions', 'Asia', 'Europe', 'Americas', 'Africa', 'Oceania'];

/** Prototype "Practice exams" cards, real EXAMS_DATA profiles. */
const PROTOTYPE_EXAM_IDS: ExamId[] = ['usa-federal-clerk', 'cpct', 'nepal-lok-sewa'];

const EXAM_CATEGORY_LABELS: Record<ExamCategory, string> = {
  central_gov: 'Central government',
  railways: 'Railways',
  state_gov: 'State government',
  courts: 'Courts',
  delhi: 'Delhi government',
  autonomous: 'Autonomous body',
  international: 'International'
};

/** Local lesson progress (guest/account cache) — heavy learning
 * service homepage bundle me nahi, sirf localStorage summary. */
function readLocalLessonProgress(): { currentLesson: number; completed: number } {
  let currentLesson = 1;
  let completed = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith('tw_learning_progress_')) continue;
      const parsed = JSON.parse(window.localStorage.getItem(key) || '{}') as {
        currentLessonNumber?: number;
        completedLessonIds?: unknown[];
      };
      if (typeof parsed.currentLessonNumber === 'number') {
        currentLesson = Math.max(currentLesson, parsed.currentLessonNumber);
      }
      if (Array.isArray(parsed.completedLessonIds)) {
        completed = Math.max(completed, parsed.completedLessonIds.length);
      }
    }
  } catch {
    // Progress summary kabhi homepage ko block nahi kare.
  }
  return { currentLesson, completed };
}

export const HomePage: React.FC<HomePageProps> = ({ onStartTest, onNavigate }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [quickSeconds, setQuickSeconds] = useState<number>(30);
  const [countrySearch, setCountrySearch] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<string>('All regions');
  const [examSearch, setExamSearch] = useState<string>('');
  const [examCategory, setExamCategory] = useState<'all' | ExamCategory>('all');
  const [showAllHomeExams, setShowAllHomeExams] = useState<boolean>(false);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState<boolean>(false);
  const [lessonProgress] = useState(readLocalLessonProgress);

  // Daily passage date ke saath refresh ho (midnight rollover) — pehle
  // useMemo [] ki wajah se khula homepage kal ka passage dikhata rehta
  // tha, Daily page se mismatch hota tha.
  const [todayStr, setTodayStr] = useState<string>(() => getTodayDateString());
  useEffect(() => {
    const refreshDay = () => {
      const currentDay = getTodayDateString();
      setTodayStr((prev) => (prev !== currentDay ? currentDay : prev));
    };
    const interval = window.setInterval(refreshDay, 60_000);
    window.addEventListener('focus', refreshDay);
    document.addEventListener('visibilitychange', refreshDay);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshDay);
      document.removeEventListener('visibilitychange', refreshDay);
    };
  }, []);
  const todayChallenge = useMemo(() => getDailyChallenge(todayStr, DAILY_PASSAGE_INDEX), [todayStr]);
  // Homepage se bhi wahi Daily Competition context jaye jo Daily page
  // bhejta hai — bina context ke simulator passage ko 300 words tak
  // repeat/truncate kar deta tha aur card se mismatch hota tha.
  const launchDaily = (language: 'english' | 'hindi') => {
    const item = language === 'english' ? todayChallenge.english : todayChallenge.hindi;
    onStartTest(
      item.examId,
      language,
      item.durationSeconds,
      language === 'hindi' ? 'remington_gail' : undefined,
      item.passageId,
      {
        challengeId: item.id,
        date: todayStr,
        language,
        passageId: item.passageId,
        examId: item.examId,
        durationSeconds: item.durationSeconds,
        targetWpm: item.targetWpm
      }
    );
  };
  const dailyStreak = useMemo(() => StorageService.getDailyChallengeState().currentStreak, []);

  const allExams = useMemo(() => Object.values(EXAMS_DATA), []);

  const countriesWithExams = useMemo(
    () =>
      ALL_COUNTRIES.map((country) => ({
        country,
        exams: examsForCountryAll(country, allExams)
      })),
    [allExams]
  );

  const isCountryFilterActive = countrySearch.trim() !== '' || regionFilter !== 'All regions';
  const visibleCountries = useMemo(() => {
    if (!isCountryFilterActive) {
      return PROTOTYPE_COUNTRY_ORDER.map((name) =>
        countriesWithExams.find((entry) => entry.country.name === name)
      ).filter((entry): entry is (typeof countriesWithExams)[number] => Boolean(entry));
    }
    return countriesWithExams.filter(
      ({ country, exams }) =>
        matchesCountryRegion(country, regionFilter) &&
        matchesCountrySearch(country, exams, countrySearch)
    );
  }, [countriesWithExams, countrySearch, regionFilter, isCountryFilterActive]);

  const prototypeExams = useMemo(
    () => PROTOTYPE_EXAM_IDS.map((id) => EXAMS_DATA[id]).filter(Boolean),
    []
  );

  const filteredExams = useMemo(() => {
    return filterExamsByCountryAndSearch(allExams, 'all', examSearch).filter(
      (exam) => examCategory === 'all' || exam.category === examCategory
    );
  }, [allExams, examSearch, examCategory]);

  // Kuch select na ho to sirf popular 12 exam — saare cards ek saath
  // page ko bahut lamba kar dete the. Search/category chunte hi usi
  // ke poore results dikhte hain; "View All" se sab khulta hai.
  const isDefaultExamView = !examSearch.trim() && examCategory === 'all';
  const visibleExams = useMemo(() => {
    if (isDefaultExamView && !showAllHomeExams) return popularHomeExams(allExams);
    return filteredExams;
  }, [isDefaultExamView, showAllHomeExams, allExams, filteredExams]);

  const handleAnchorNav = (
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

  const sectionHeading = (
    title: string,
    description: string,
    link?: { page: ActivePage; label: string }
  ) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
      <div>
        <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#14233b] dark:text-white tracking-tight leading-tight">
          {title}
        </h2>
        <p className="text-sm text-[#53637a] dark:text-slate-400 mt-1">{description}</p>
      </div>
      {link && (
        <a
          href={getPathForRoute(link.page)}
          onClick={(e) => handleAnchorNav(e, link.page)}
          className="text-sm font-bold text-[#3155cb] dark:text-blue-300 hover:underline shrink-0"
        >
          {link.label} →
        </a>
      )}
    </div>
  );

  const featureCard = (
    Icon: React.FC<{ className?: string }>,
    title: string,
    description: string,
    page: ActivePage,
    cta: string
  ) => (
    <div className="rounded-[18px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-800 p-5 sm:p-6 flex flex-col hover:shadow-[0_12px_36px_rgba(21,35,66,0.08)] hover:border-[#3155cb] hover:-translate-y-0.5 transition-all">
      <div className="w-[43px] h-[43px] rounded-xl bg-[#edf1ff] dark:bg-blue-950/70 text-[#3155cb] dark:text-blue-300 flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="font-bold text-lg text-[#14233b] dark:text-white tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-[#53637a] dark:text-slate-400 leading-relaxed flex-1 mb-3">{description}</p>
      <a
        href={getPathForRoute(page)}
        onClick={(e) => handleAnchorNav(e, page)}
        className="text-sm font-bold text-[#3155cb] dark:text-blue-300 hover:underline"
      >
        {cta} →
      </a>
    </div>
  );

  return (
    <div
      id="homepage-root"
      className="w-full max-w-full overflow-x-hidden tw-page-bg dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16 lg:pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 space-y-12 sm:space-y-14">
        {/* 1. PROTOTYPE HERO — TypingWallah-Global-Frontend.html home() */}
        <section id="hero-section">
          <div className="tw-hero relative overflow-hidden rounded-[24px] text-white px-5 py-8 sm:px-10 sm:py-11 lg:px-[42px]">
            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-[42px] items-center relative z-10">
              <div>
                <p className="tw-eyebrow uppercase text-[#aebeff] mb-2.5">Learn. Practice. Perform.</p>
                <h1 className="tw-hero-title text-[41px] sm:text-6xl lg:text-[65px] font-extrabold text-white leading-[1.04] tracking-tight mb-5">
                  Type with confidence.
                  <br />
                  <em className="tw-hl not-italic">Anywhere.</em>
                </h1>
                <p className="text-[15px] sm:text-[17px] text-[#d3deef] leading-relaxed max-w-[520px] mb-6">
                  Free typing tests, guided lessons, and country-specific exam practice. Build real speed and accuracy on your own terms.
                </p>
                <div className="flex flex-wrap items-stretch sm:items-center gap-2.5">
                  <a
                    id="hero-start-typing-cta"
                    href={getPathForRoute('typing-speed-test')}
                    onClick={(e) => handleAnchorNav(e, 'typing-speed-test')}
                    className="flex-1 sm:flex-none px-[17px] py-3 rounded-[11px] bg-white hover:bg-[#edf1ff] text-[#173477] font-bold text-sm text-center transition-colors"
                  >
                    Start free speed test →
                  </a>
                  <a
                    id="hero-explore-exams-cta"
                    href={getPathForRoute('exams')}
                    onClick={(e) => handleAnchorNav(e, 'exams')}
                    className="flex-1 sm:flex-none px-[17px] py-3 rounded-[11px] bg-white/5 hover:bg-white/15 text-white font-bold text-sm border border-white/35 text-center transition-colors"
                  >
                    Find my exam
                  </a>
                </div>
                <p className="text-[13px] text-[#b9c7e2] mt-4">No account required for core practice.</p>
              </div>

              {/* Hero demo card — Start typing asli speed test kholta hai */}
              <div
                id="quick-typing-test-card"
                className="rounded-[19px] bg-[#fdfdff] text-[#14233b] border border-white/35 p-4 sm:p-6 shadow-[0_15px_45px_rgba(0,0,0,0.2)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg sm:text-xl font-bold">Quick speed test</h2>
                  <span className="px-2.5 py-1 rounded-full bg-[#e6f7ef] text-[#13735b] text-xs font-bold shrink-0">
                    Free
                  </span>
                </div>
                <p className="text-[13px] text-[#54647a] mt-1 mb-3">English · Standard QWERTY</p>
                <div
                  className="flex gap-1 p-1 rounded-[11px] bg-[#f2f5fb] border border-[#dce3ef]"
                  role="group"
                  aria-label="Quick test duration"
                >
                  {[15, 30, 60].map((seconds) => (
                    <button
                      key={seconds}
                      id={`quick-dur-${seconds}`}
                      type="button"
                      aria-pressed={quickSeconds === seconds}
                      onClick={() => setQuickSeconds(seconds)}
                      className={`flex-1 min-h-9 px-3 py-2 rounded-lg text-[13px] font-bold tabular-nums transition-colors cursor-pointer ${
                        quickSeconds === seconds
                          ? 'bg-[#3155cb] text-white'
                          : 'text-[#43526b] hover:text-[#14233b]'
                      }`}
                    >
                      {seconds} sec
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2.5 border-y border-[#e6eaf2] py-4 my-4">
                  <div>
                    <b className="block text-2xl font-extrabold tracking-tight tabular-nums">{quickSeconds}s</b>
                    <small className="text-xs text-[#65758d]">Time</small>
                  </div>
                  <div>
                    <b className="block text-2xl font-extrabold tracking-tight tabular-nums">0</b>
                    <small className="text-xs text-[#65758d]">WPM</small>
                  </div>
                  <div>
                    <b className="block text-2xl font-extrabold tracking-tight">—</b>
                    <small className="text-xs text-[#65758d]">Accuracy</small>
                  </div>
                </div>
                <div className="font-mono text-base sm:text-[19px] leading-[1.65] bg-[#f0f3fa] text-[#40516a] p-3 sm:p-4 rounded-xl mb-4">
                  <span className="text-[#16866d]">The</span>{' '}
                  <span className="bg-[#dbe3ff] text-[#233fa5] px-[3px] py-0.5 border-b-2 border-[#3155cb]">best</span>{' '}
                  way to build speed is through steady and accurate practice.
                </div>
                <a
                  id="quick-start-test-btn"
                  href={`${getPathForRoute('typing-speed-test')}?seconds=${quickSeconds}`}
                  onClick={(e) => {
                    try { window.sessionStorage.setItem(SPEED_LAB_SECONDS_KEY, String(quickSeconds)); } catch { /* non-fatal */ }
                    handleAnchorNav(e, 'typing-speed-test');
                  }}
                  className="tw-primary block w-full py-3 px-[17px] rounded-[11px] hover:opacity-95 text-white font-bold text-sm text-center transition-opacity"
                >
                  Start typing →
                </a>
                <p className="text-[13px] text-[#54647a] text-center mt-2.5">
                  Want an exam timer?{' '}
                  <a
                    href={getPathForRoute('exams')}
                    onClick={(e) => handleAnchorNav(e, 'exams')}
                    className="font-bold text-[#3155cb] hover:underline"
                  >
                    Choose an exam
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Metrics strip — saare counts real data se, hardcoded nahi */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center py-5 mt-4 border-b border-[#dfe5ee] dark:border-slate-800">
            <div className="sm:border-r sm:border-[#dfe5ee] dark:sm:border-slate-800">
              <dd className="text-2xl sm:text-[27px] font-extrabold tracking-tight text-[#14233b] dark:text-white tabular-nums">
                {ALL_COUNTRIES.length}
              </dd>
              <dt className="text-[13px] text-[#53637a] dark:text-slate-400">Countries</dt>
            </div>
            <div className="sm:border-r sm:border-[#dfe5ee] dark:sm:border-slate-800">
              <dd className="text-2xl sm:text-[27px] font-extrabold tracking-tight text-[#14233b] dark:text-white tabular-nums">
                {allExams.length}
              </dd>
              <dt className="text-[13px] text-[#53637a] dark:text-slate-400">Exam profiles</dt>
            </div>
            <div className="sm:border-r sm:border-[#dfe5ee] dark:sm:border-slate-800">
              <dd className="text-2xl sm:text-[27px] font-extrabold tracking-tight text-[#14233b] dark:text-white tabular-nums">
                {TOTAL_BUILTIN_PASSAGES}
              </dd>
              <dt className="text-[13px] text-[#53637a] dark:text-slate-400">Practice passages</dt>
            </div>
            <div>
              <dd className="text-2xl sm:text-[27px] font-extrabold tracking-tight text-[#14233b] dark:text-white tabular-nums">
                {TOTAL_BUILTIN_LESSONS}
              </dd>
              <dt className="text-[13px] text-[#53637a] dark:text-slate-400">Guided lessons</dt>
            </div>
          </dl>
        </section>

        {/* 2. WHAT WOULD YOU LIKE TO DO? */}
        <section id="goal-section">
          {sectionHeading('What would you like to do?', 'Start with your goal.')}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featureCard(
              Keyboard,
              'Test your speed',
              'See your WPM and accuracy in a short, distraction-free test.',
              'typing-speed-test',
              'Start speed test'
            )}
            {featureCard(
              Target,
              'Prepare for an exam',
              'Find the right country, language and recruitment exam format.',
              'exams',
              'Explore exams'
            )}
            {featureCard(
              BookOpen,
              'Learn touch typing',
              'Improve finger placement and build confidence step by step.',
              'touch-typing',
              'Start learning'
            )}
          </div>
        </section>

        {/* 3. FIND TYPING EXAMS IN YOUR COUNTRY */}
        <section id="global-countries-section">
          {sectionHeading(
            'Find typing exams in your country',
            'Practice based on the requirements that matter to you.',
            { page: 'countries', label: `All ${ALL_COUNTRIES.length} countries` }
          )}
          <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-3 p-4 sm:p-5 bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-800 rounded-[15px] mb-4 items-end">
            <div>
              <label htmlFor="home-country-search-input" className="block text-[13px] font-bold text-[#14233b] dark:text-slate-100 mb-1.5">
                Search by country
              </label>
              <input
                id="home-country-search-input"
                type="search"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="e.g. United States, India, Germany"
                autoComplete="off"
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-[11px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-600 dark:placeholder-slate-400 focus:outline-hidden focus:border-[#3155cb]"
              />
            </div>
            <div>
              <label htmlFor="home-region-filter" className="block text-[13px] font-bold text-[#14233b] dark:text-slate-100 mb-1.5">
                Region
              </label>
              <select
                id="home-region-filter"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-[11px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:border-[#3155cb] cursor-pointer"
              >
                {REGION_OPTIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {visibleCountries.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-[#dfe5ee] dark:border-slate-700 p-8 text-center text-sm text-[#53637a] dark:text-slate-400">
              No country matched &ldquo;{countrySearch}&rdquo;. Try clearing your search filter.{' '}
              <button
                type="button"
                onClick={() => {
                  setCountrySearch('');
                  setRegionFilter('All regions');
                }}
                className="font-bold text-[#3155cb] dark:text-blue-300 hover:underline cursor-pointer"
              >
                Clear filter
              </button>
            </div>
          ) : (
            <div id="home-country-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {visibleCountries.map(({ country, exams }) => (
                <a
                  key={country.name}
                  href={countryPath(country)}
                  onClick={(e) => handleAnchorNav(e, 'country', undefined, countrySlug(country))}
                  className="flex items-center gap-3 min-h-[85px] p-3.5 rounded-[14px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-800 hover:border-[#3155cb] hover:bg-[#edf1ff] dark:hover:bg-blue-950/40 transition-colors min-w-0"
                >
                  <span className="text-[28px] leading-none shrink-0" aria-hidden="true">
                    {country.flag}
                  </span>
                  <span className="min-w-0">
                    <strong className="block text-sm text-[#14233b] dark:text-white truncate">
                      {countryDisplayName(country)}
                    </strong>
                    <span className="block text-xs text-[#53637a] dark:text-slate-400 tabular-nums">
                      {exams.length} exam {exams.length === 1 ? 'profile' : 'profiles'}
                    </span>
                  </span>
                  <span className="ml-auto text-lg text-[#3155cb] dark:text-blue-300 hidden sm:block" aria-hidden="true">
                    ›
                  </span>
                </a>
              ))}
            </div>
          )}
          <div className="mt-4">
            <a
              href={getPathForRoute('countries')}
              onClick={(e) => handleAnchorNav(e, 'countries')}
              className="text-sm font-bold text-[#3155cb] dark:text-blue-300 hover:underline"
            >
              Browse all countries →
            </a>
          </div>
        </section>

        {/* 4. PRACTICE EXAMS */}
        <section id="practice-exams-section">
          {sectionHeading('Practice exams', 'Country-specific benchmarks and test formats.', {
            page: 'exams',
            label: 'Full directory'
          })}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {prototypeExams.map((exam) => {
              const countryName = countryNameForExam(exam);
              const country = ALL_COUNTRIES.find((entry) => entry.name === countryName);
              const labels = getExamNativeLabels(exam);
              const languages = [labels.primaryLanguage];
              if (exam.qualifyingHindiWpm) languages.push(labels.devanagariLanguage ?? 'Hindi');
              const defaultLang: 'english' | 'hindi' = exam.qualifyingEnglishWpm ? 'english' : 'hindi';
              return (
                <article
                  key={exam.id}
                  className="rounded-[18px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-800 p-5 sm:p-6 flex flex-col gap-3 hover:shadow-[0_12px_36px_rgba(21,35,66,0.08)] hover:border-[#3155cb] hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#f0f3fa] dark:bg-slate-800 text-[#53637a] dark:text-slate-300 text-xs font-bold truncate">
                      {country?.flag} {country ? countryDisplayName(country) : countryName}
                    </span>
                    <span className="text-xs text-[#53637a] dark:text-slate-400 shrink-0">
                      {EXAM_CATEGORY_LABELS[exam.category]}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-[#14233b] dark:text-white tracking-tight">{exam.name}</h3>
                  <p className="text-[13px] text-[#53637a] dark:text-slate-400 flex-1">{languages.join(' / ')}</p>
                  <div className="grid grid-cols-2 gap-2.5 p-3 bg-[#f0f3fa] dark:bg-slate-800/70 rounded-[11px]">
                    <div>
                      <small className="block text-xs text-[#53637a] dark:text-slate-400">Practice duration*</small>
                      <b className="text-[15px] text-[#14233b] dark:text-white tabular-nums">{exam.durationMinutes} min</b>
                    </div>
                    <div>
                      <small className="block text-xs text-[#53637a] dark:text-slate-400">Benchmark*</small>
                      <b className="text-[15px] text-[#14233b] dark:text-white">{getExamBenchmarkLabel(exam)}</b>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={getPathForRoute('exam-detail', exam.id)}
                      onClick={(e) => handleAnchorNav(e, 'exam-detail', exam.id)}
                      className="tw-primary px-[17px] py-3 rounded-[11px] hover:opacity-95 text-white font-bold text-sm transition-opacity"
                    >
                      View test
                    </a>
                    <button
                      type="button"
                      onClick={() => onStartTest(exam.id, defaultLang, exam.durationMinutes * 60)}
                      className="px-[17px] py-3 rounded-[11px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-700 text-[#14233b] dark:text-slate-100 font-bold text-sm hover:border-[#3155cb] transition-colors cursor-pointer"
                    >
                      Practice
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="text-xs text-[#53637a] dark:text-slate-400 mt-3">
            * Benchmarks shown are practice targets; confirm official recruitment notices before preparing.
          </p>
        </section>

        {/* 5. DAILY + PERSONAL PRACTICE SPLIT */}
        <section id="daily-personal-section">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-[18px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-800 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#e4f7f1] dark:bg-emerald-950/60 text-[#0b866c] dark:text-emerald-300 text-xs font-bold">
                  Daily practice
                </span>
                <span className="text-[13px] text-[#53637a] dark:text-slate-400 inline-flex items-center gap-2">
                  {dailyStreak > 0 && (
                    <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300">
                      <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                      {dailyStreak} day streak
                    </span>
                  )}
                  5 minutes
                </span>
              </div>
              <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#14233b] dark:text-white tracking-tight mt-3 mb-2">
                A little better every day.
              </h2>
              <p className="text-sm text-[#53637a] dark:text-slate-400 leading-relaxed mb-4">
                Build consistency with a new daily typing passage and track your own progress.
              </p>
              <a
                id="home-open-daily-hub"
                href={getPathForRoute('daily-challenge')}
                onClick={(e) => handleAnchorNav(e, 'daily-challenge')}
                className="tw-primary inline-block px-[17px] py-3 rounded-[11px] hover:opacity-95 text-white font-bold text-sm transition-opacity"
              >
                Open today&apos;s challenge →
              </a>
              <p className="text-xs text-[#53637a] dark:text-slate-400 mt-3">
                {todayChallenge.formattedDate} ·{' '}
                <button
                  type="button"
                  id="home-start-daily-english"
                  onClick={() => launchDaily('english')}
                  className="font-bold text-[#3155cb] dark:text-blue-300 hover:underline cursor-pointer"
                >
                  English passage
                </button>{' '}
                ·{' '}
                <button
                  type="button"
                  id="home-start-daily-hindi"
                  onClick={() => launchDaily('hindi')}
                  className="font-bold text-[#3155cb] dark:text-blue-300 hover:underline cursor-pointer"
                >
                  Hindi passage
                </button>
              </p>
            </div>
            <div className="rounded-[18px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-800 p-6 sm:p-7">
              <span className="px-2.5 py-1 rounded-full bg-[#edf1ff] dark:bg-blue-950/70 text-[#3155cb] dark:text-blue-300 text-xs font-bold">
                Personal practice
              </span>
              <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#14233b] dark:text-white tracking-tight mt-3 mb-2">
                Continue learning.
              </h2>
              <p className="text-sm text-[#53637a] dark:text-slate-400 leading-relaxed mb-4">
                {lessonProgress.currentLesson > 1
                  ? `Resume Lesson ${lessonProgress.currentLesson} and keep building muscle memory.`
                  : 'Learn home-row keys and work through the guided course.'}
              </p>
              <div
                className="h-[7px] rounded-full bg-[#dfe5ee] dark:bg-slate-800 overflow-hidden mb-4"
                role="progressbar"
                aria-valuenow={lessonProgress.completed}
                aria-valuemin={0}
                aria-valuemax={TOTAL_BUILTIN_LESSONS}
                aria-label="Guided lessons completed"
              >
                <div
                  className="h-full bg-[#3155cb] transition-all"
                  style={{
                    width: `${Math.min(100, (lessonProgress.completed / TOTAL_BUILTIN_LESSONS) * 100)}%`
                  }}
                />
              </div>
              <a
                href={getPathForRoute('touch-typing')}
                onClick={(e) => handleAnchorNav(e, 'touch-typing')}
                className="inline-block px-[17px] py-3 rounded-[11px] bg-white dark:bg-slate-900 border border-[#dfe5ee] dark:border-slate-700 text-[#14233b] dark:text-slate-100 font-bold text-sm hover:border-[#3155cb] transition-colors"
              >
                {lessonProgress.currentLesson > 1 ? 'Continue lesson →' : 'Start lesson 1 →'}
              </a>
            </div>
          </div>
        </section>

        {/* 6. MORE WAYS TO PRACTICE */}
        <section id="more-ways-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#14233b] dark:text-white tracking-tight leading-tight">
                More ways to practice
              </h2>
              <p className="text-sm text-[#53637a] dark:text-slate-400 mt-1">Tools for every typing goal.</p>
            </div>
            <a
              href="#hindi-tools-section"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('hindi-tools-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-sm font-bold text-[#3155cb] dark:text-blue-300 hover:underline shrink-0"
            >
              All tools →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featureCard(BookOpen, 'Passages', 'Practice texts in multiple languages.', 'passages', 'Open library')}
            {featureCard(Plus, 'Custom passage', 'Use your own text privately.', 'custom-typing-test', 'Create test')}
            {featureCard(Calculator, 'WPM calculator', 'Understand speed and accuracy.', 'wpm-calculator', 'Calculate')}
            {featureCard(BarChart3, 'My progress', 'Review local results and weak keys.', 'dashboard', 'View progress')}
          </div>
        </section>

        {/* 4. EXAM SEARCH & COMPACT EXAM CARDS */}
        <section id="target-exams-section" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Government Exam Simulators
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
                Find Your Target Exam
              </h2>
            </div>
            <a
              href={getPathForRoute('exams')}
              onClick={(e) => handleAnchorNav(e, 'exams')}
              className="text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <span>View All {allExams.length} Exams</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>


          {/* Search & Category Filters */}
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="home-exam-search-input"
                type="search"
                value={examSearch}
                onChange={(e) => setExamSearch(e.target.value)}
                placeholder="Search CPCT, SSC, Nepal, USA, FPSC..."
                aria-label="Search government typing exams"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-600 dark:placeholder-slate-400 focus:outline-hidden focus:border-blue-600"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {EXAM_CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat.id}
                  id={`home-exam-cat-${cat.id}`}
                  type="button"
                  onClick={() => setExamCategory(cat.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    examCategory === cat.id
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {isDefaultExamView && !showAllHomeExams && (
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Popular exams — select a country or search to see yours, or view all {allExams.length}.
            </p>
          )}

          {visibleExams.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No exams matched &ldquo;{examSearch}&rdquo;. Try clearing your search filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleExams.map((exam) => {
                const langs: string[] = [];
                const nativeLabels = getExamNativeLabels(exam);
                if (exam.qualifyingEnglishWpm) langs.push(nativeLabels.primaryLanguage);
                if (exam.qualifyingHindiWpm) langs.push(nativeLabels.devanagariLanguage ?? 'Hindi');
                const defaultLang: 'english' | 'hindi' = exam.qualifyingEnglishWpm ? 'english' : 'hindi';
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

                      <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white leading-snug">
                        {exam.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span>Languages: {langs.join(' / ') || nativeLabels.primaryLanguage}</span>
                        <span className="tabular-nums">
                          {getExamBenchmarkLabel(exam)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => onStartTest(exam.id, defaultLang, exam.durationMinutes * 60)}
                        className="flex-1 py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>Practice</span>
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
          )}

          {isDefaultExamView && (
            <div className="text-center">
              <button
                type="button"
                id="home-view-all-exams"
                onClick={() => setShowAllHomeExams((prev) => !prev)}
                className="px-6 py-3 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:border-indigo-400 cursor-pointer inline-flex items-center gap-2"
              >
                <span>
                  {showAllHomeExams
                    ? 'Show Popular Exams Only'
                    : `View All ${allExams.length} Exams`}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showAllHomeExams ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </section>

        {/* 5. TOUCH TYPING COURSE */}
        <section
          id="touch-typing-course-section"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              <Hand className="w-4 h-4" aria-hidden="true" />
              <span>Touch Typing Course • {TOTAL_BUILTIN_LESSONS} Lessons</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
              Learn 10-Finger Typing Step by Step
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Structured 11-level curriculum covering home row, top row, bottom row, numbers, punctuation, sentences, and exam speed drills with a live visual hand guide.
            </p>
          </div>
          <a
            href={getPathForRoute('touch-typing')}
            onClick={(e) => handleAnchorNav(e, 'touch-typing')}
            className="px-6 py-3.5 rounded-xl bg-[#0b1f3a] hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Hand className="w-4 h-4" aria-hidden="true" />
            <span>Start Course Free</span>
          </a>
        </section>

        {/* 6. CUSTOM PASSAGE PRACTICE */}
        <section
          id="custom-passage-section"
          className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Private Browser-Local Practice</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
              Practice With Your Own Passage
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Paste your own Hindi Mangal Unicode or English text and take timed 1, 2, 5, 10 (SSC), or 15-minute (CPCT) tests. Your pasted text stays strictly in your browser (localStorage) and is never sent to any server.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              id="section-paste-passage-btn"
              type="button"
              onClick={() => setIsPasteModalOpen(true)}
              className="px-6 py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer font-hindi"
            >
              <ClipboardPaste className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>अपना Passage Paste करो</span>
            </button>
            <a
              id="section-custom-library-link"
              href={getPathForRoute('custom-typing-test')}
              onClick={(e) => handleAnchorNav(e, 'custom-typing-test')}
              className="px-4 py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 text-[#0b1f3a] dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <span>Open Saved Library</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* 7. HINDI KEYBOARD & FONT TOOLS */}
        <section id="hindi-tools-section" className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Hindi Keyboard &amp; Font Support
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
              Available Layouts &amp; Planned Tools
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-[#0b1f3a] dark:text-white">Available Today</h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Live &amp; Verified
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Mangal Unicode (Devanagari NFC normalization)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Remington GAIL keyboard mapping (visual ि &amp; र् reph order)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Remington CBI keyboard mapping (logical consonant + ि order)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>InScript (BIS IS 13194 Unicode standard) mapping &amp; key map</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Matra, halant &amp; conjunct grapheme evaluation</span>
                </li>
              </ul>
              <a
                href={getPathForRoute('hindi-typing')}
                onClick={(e) => handleAnchorNav(e, 'hindi-typing')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 hover:underline pt-1"
              >
                Open Hindi Typing Hub <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={getPathForRoute('hindi-typing')}
                onClick={(e) => handleAnchorNav(e, 'hindi-typing')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline pt-1 ml-4"
              >
                Practice Kruti Dev <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-lg text-[#0b1f3a] dark:text-white">Tools &amp; Hindi Layouts</h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  Kruti Dev Live
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li className="flex items-center justify-between gap-2">
                  <span>Kruti Dev 010 (verified layout, Mangal Unicode output)</span>
                  <span className="text-[10px] font-bold uppercase shrink-0 text-emerald-600 dark:text-emerald-400">Live</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>DevLys 010 (Legacy ANSI encoding &amp; variants)</span>
                  <span className="text-[10px] font-bold uppercase shrink-0">Pending Verify</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <a
                    href="/custom-typing-test"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        onNavigate('custom-typing-test');
                      }
                    }}
                    className="hover:underline text-blue-700 dark:text-blue-400 font-semibold"
                  >
                    TXT / PDF / DOCX custom passage import
                  </a>
                  <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 shrink-0">Live in Custom Test</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <a
                      href="/hindi-font-converter"
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                          e.preventDefault();
                          onNavigate('font-converter');
                        }
                      }}
                      className="hover:underline text-blue-700 dark:text-blue-400 font-semibold"
                    >
                      Hindi Font Converter
                    </a>
                    <span>&amp;</span>
                    <a
                      href="/wpm-calculator"
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                          e.preventDefault();
                          onNavigate('wpm-calculator');
                        }
                      }}
                      className="hover:underline text-blue-700 dark:text-blue-400 font-semibold"
                    >
                      WPM Calculator
                    </a>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 shrink-0">Active Tools</span>
                </li>
              </ul>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                We only mark a layout active after verified character-level mapping tests and safe rendering checks pass.
              </p>
            </div>
          </div>
        </section>

        {/* 8. EFFICIENCY TEST */}
        <section
          id="efficiency-test-home-banner"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              <span>Computer Efficiency Test Simulator</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
              MS Word &amp; MS Excel Practice Papers
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Prepare for state clerical and High Court efficiency tests with document formatting tasks, Find &amp; Replace drills, and Excel formula sheets (SUM, AVERAGE, MAX, IF) in Practice and Exam modes.
            </p>
          </div>
          <a
            id="home-open-efficiency-cta"
            href={getPathForRoute('efficiency-test')}
            onClick={(e) => handleAnchorNav(e, 'efficiency-test')}
            className="px-6 py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            <span>Open Efficiency Hub</span>
          </a>
        </section>

        {/* 9. PROGRESS TRACKING */}
        <section id="progress-features-section" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Progress Tracking
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
              Clear Diagnostics on Every Attempt
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <Zap className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Gross &amp; Net WPM</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Accurate elapsed-time speed calculation and KDPH benchmarks for every exam.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <Target className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Mistake Breakdown</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Separate Full Mistakes, Half Mistakes, Error %, and Backspace counts.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <BarChart3 className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">History &amp; Trends</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Compare each attempt against your real previous score in your browser or account.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <Trophy className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Exam Readiness</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Check verified official cutoffs and see whether a rule is official or site standard.
              </p>
            </div>
          </div>
        </section>

        {/* 10. EDUCATIONAL GUIDES */}
        <section id="educational-guides-section" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Educational Guides
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
                Exam Rules &amp; Typing Strategy
              </h2>
            </div>
            <a
              href={getPathForRoute('blog')}
              onClick={(e) => handleAnchorNav(e, 'blog')}
              className="text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <span>All Guides</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOME_GUIDE_PREVIEWS.map((guide) => (
              <a
                key={guide.slug}
                href={`/blog/${guide.slug}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    window.history.pushState({}, '', `/blog/${guide.slug}`);
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 p-5 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 dark:text-blue-400">
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    {guide.tag}
                  </span>
                  <h3 className="font-bold text-sm text-[#0b1f3a] dark:text-white leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {guide.summary}
                  </p>
                </div>
                <span className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1">
                  Read Guide <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* 11. FAQ ACCORDION */}
        <section id="homepage-faqs" className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Frequently Asked Questions
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white">
              Common Exam Typing Questions
            </h2>
          </div>

          <div className="space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 font-bold text-sm text-[#0b1f3a] dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-blue-700 dark:text-blue-400' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {isPasteModalOpen && (
        <Suspense fallback={null}>
          <PastePassageModal
            isOpen={isPasteModalOpen}
            initialLanguage="english"
            initialDurationSeconds={300}
            initialLayout="remington_gail"
            onClose={() => setIsPasteModalOpen(false)}
            onStartPractice={({ passage, language, durationSeconds, layout, examId }) => {
              onStartTest(examId, language, durationSeconds, layout, passage.id);
            }}
          />
        </Suspense>
      )}
    </div>
  );
};
