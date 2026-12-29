import React, { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import { ActivePage, DailyChallengeContext, ExamCategory, ExamId, HindiKeyboardLayout } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { HOME_FAQS } from '../data/seoContent';
import { getPathForRoute } from '../utils/seo';
import {
  HOME_GUIDE_PREVIEWS,
  QUICK_TEST_SAMPLE_PREVIEWS,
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
  Calendar,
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
  Wrench,
  ShieldCheck,
  Flame
} from 'lucide-react';
import { getDailyChallenge, getTodayDateString } from '../utils/dailyChallenge';
import { getExamBenchmarkLabel, getExamNativeLabels } from '../data/examNativeLabels';
import { DAILY_PASSAGE_INDEX } from '../data/dailyPassageIndex';
import { StorageService } from '../services/storageService';
import { GlobalCountriesSection } from '../components/GlobalCountriesSection';
import { GLOBAL_COUNTRIES, filterExamsByCountryAndSearch, popularHomeExams } from '../data/globalCountries';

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
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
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

const QUICK_DURATIONS: { seconds: number; label: string }[] = [
  { seconds: 60, label: '1m' },
  { seconds: 180, label: '3m' },
  { seconds: 300, label: '5m' },
  { seconds: 600, label: '10m' },
  { seconds: 900, label: '15m' },
  { seconds: 1800, label: '30m' }
];

export const HomePage: React.FC<HomePageProps> = ({ onStartTest, onNavigate }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [quickLang, setQuickLang] = useState<'english' | 'hindi'>('english');
  const [quickHindiLayout, setQuickHindiLayout] = useState<HindiKeyboardLayout>('remington_gail');
  const [quickDuration, setQuickDuration] = useState<number>(300);
  const [examSearch, setExamSearch] = useState<string>('');
  const [examCategory, setExamCategory] = useState<'all' | ExamCategory>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [showAllHomeExams, setShowAllHomeExams] = useState<boolean>(false);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState<boolean>(false);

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

  // Country filter sync: jo desh upar select kiya, neeche sirf usi
  // ke exams; search usi selection ke andar chalta hai.
  const filteredExams = useMemo(() => {
    return filterExamsByCountryAndSearch(allExams, selectedCountry, examSearch).filter(
      (exam) => examCategory === 'all' || exam.category === examCategory
    );
  }, [allExams, examSearch, examCategory, selectedCountry]);

  // Kuch select na ho to sirf popular 12 exam — saare cards ek saath
  // page ko bahut lamba kar dete the. Country/search/category chunte
  // hi usi ke poore results dikhte hain; "View All" se sab khulta hai.
  const isDefaultExamView =
    selectedCountry === 'all' && !examSearch.trim() && examCategory === 'all';
  const visibleExams = useMemo(() => {
    if (isDefaultExamView && !showAllHomeExams) return popularHomeExams(allExams);
    return filteredExams;
  }, [isDefaultExamView, showAllHomeExams, allExams, filteredExams]);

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
    <div
      id="homepage-root"
      className="w-full max-w-full overflow-x-hidden tw-page-bg dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16 lg:pb-20"
    >
      {/* 1. HERO + INTERACTIVE QUICK TYPING TEST (RIGHT SIDE ON DESKTOP) */}
      <section
        id="hero-section"
        className="w-full pt-4 pb-10 sm:pt-6 sm:pb-12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <div className="tw-hero relative overflow-hidden rounded-[28px] text-white px-5 py-8 sm:px-10 sm:py-12 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Headline, Subheading, CTAs, Real Platform Highlights */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="tw-eyebrow inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-indigo-100 uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span>The Global Typing Exam Platform • India + {GLOBAL_COUNTRIES.length} countries</span>
              </div>

              <h1 className="tw-hero-title text-4xl sm:text-6xl font-black text-white leading-[1.12]">
                Type faster. <span className="tw-hl">Get exam-ready.</span>
                <span className="block text-lg sm:text-2xl font-bold text-indigo-100 mt-3">
                  Free Typing Tests for Government Exams Worldwide
                </span>
              </h1>

              <p className="text-base sm:text-lg text-indigo-100/90 leading-relaxed max-w-xl">
                Free typing practice for government exams in India and {GLOBAL_COUNTRIES.length} countries worldwide — English, Hindi Mangal and native-language tests for clerical, court, police and data-entry roles.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  id="hero-start-typing-cta"
                  type="button"
                  onClick={() =>
                    onStartTest(
                      undefined,
                      quickLang,
                      quickDuration,
                      quickLang === 'hindi' ? quickHindiLayout : undefined
                    )
                  }
                  className="px-6 py-3.5 rounded-full bg-white hover:bg-indigo-50 text-indigo-700 font-black text-sm sm:text-base shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                  <span>Start Free Test</span>
                </button>

                <a
                  id="hero-explore-exams-cta"
                  href={getPathForRoute('exams')}
                  onClick={(e) => handleAnchorNav(e, 'exams')}
                  className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm sm:text-base border border-white/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Explore Exams</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>

              {/* Honest built-in platform facts (zero fake user/rating numbers) */}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-xl">
                <div className="tw-stat rounded-2xl px-3 py-2.5 backdrop-blur-sm">
                  <dt className="text-[11px]">Exam Profiles</dt>
                  <dd className="text-2xl font-black text-white tabular-nums">{allExams.length}</dd>
                </div>
                <div className="tw-stat rounded-2xl px-3 py-2.5 backdrop-blur-sm">
                  <dt className="text-[11px]">Passages</dt>
                  <dd className="text-2xl font-black text-white tabular-nums">{TOTAL_BUILTIN_PASSAGES}</dd>
                </div>
                <div className="tw-stat rounded-2xl px-3 py-2.5 backdrop-blur-sm">
                  <dt className="text-[11px]">Countries</dt>
                  <dd className="text-2xl font-black text-white tabular-nums">{GLOBAL_COUNTRIES.length}+</dd>
                </div>
                <div className="tw-stat rounded-2xl px-3 py-2.5 backdrop-blur-sm">
                  <dt className="text-[11px]">Course Lessons</dt>
                  <dd className="text-2xl font-black text-white tabular-nums">{TOTAL_BUILTIN_LESSONS}</dd>
                </div>
              </dl>
            </div>

            {/* Right Column: Interactive Quick Typing Test Card */}
            <div className="lg:col-span-6">
              <div
                id="quick-typing-test-card"
                className="tw-card rounded-[18px] bg-white dark:bg-slate-950 border border-white/40 dark:border-slate-800 p-4 sm:p-6 space-y-4 text-slate-900 dark:text-slate-100"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-[#0b1f3a] dark:text-white">
                      Quick Typing Test
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Configure language, keyboard &amp; duration to start immediately.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 whitespace-nowrap shrink-0">
                    Guest Mode
                  </span>
                </div>

                {/* Language Selector */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Language
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="quick-lang-english"
                      type="button"
                      onClick={() => setQuickLang('english')}
                      className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                        quickLang === 'english'
                          ? 'bg-[#0b1f3a] dark:bg-blue-700 border-[#0b1f3a] dark:border-blue-600 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      English
                    </button>
                    <button
                      id="quick-lang-hindi"
                      type="button"
                      onClick={() => setQuickLang('hindi')}
                      className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                        quickLang === 'hindi'
                          ? 'bg-[#0b1f3a] dark:bg-blue-700 border-[#0b1f3a] dark:border-blue-600 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      Hindi (Mangal)
                    </button>
                  </div>
                </div>

                {/* Keyboard Selector */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Keyboard Layout
                  </span>
                  {quickLang === 'english' ? (
                    <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between">
                      <span>Standard US QWERTY</span>
                      <Keyboard className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuickHindiLayout('remington_gail')}
                        className={`py-2 px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors cursor-pointer ${
                          quickHindiLayout === 'remington_gail'
                            ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-600 text-blue-800 dark:text-blue-300'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Rem. GAIL
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickHindiLayout('remington_cbi')}
                        className={`py-2 px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors cursor-pointer ${
                          quickHindiLayout === 'remington_cbi'
                            ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-600 text-blue-800 dark:text-blue-300'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Rem. CBI
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickHindiLayout('inscript')}
                        className={`py-2 px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors cursor-pointer ${
                          quickHindiLayout === 'inscript'
                            ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-600 text-blue-800 dark:text-blue-300'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        InScript
                      </button>
                    </div>
                  )}
                </div>

                {/* Duration Selector: 1, 3, 5, 10, 15, 30 min */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Duration
                  </span>
                  <div className="grid grid-cols-6 gap-1.5">
                    {QUICK_DURATIONS.map((opt) => (
                      <button
                        key={opt.seconds}
                        id={`quick-dur-${opt.seconds}`}
                        type="button"
                        onClick={() => setQuickDuration(opt.seconds)}
                        className={`py-2 rounded-lg text-xs font-bold tabular-nums border transition-colors cursor-pointer ${
                          quickDuration === opt.seconds
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sample Passage Preview */}
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Sample Passage Preview
                  </span>
                  <p
                    className={`text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3 ${
                      quickLang === 'hindi' ? 'font-hindi' : 'font-sans'
                    }`}
                  >
                    {QUICK_TEST_SAMPLE_PREVIEWS[quickLang]}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    id="quick-start-test-btn"
                    type="button"
                    onClick={() =>
                      onStartTest(
                        undefined,
                        quickLang,
                        quickDuration,
                        quickLang === 'hindi' ? quickHindiLayout : undefined
                      )
                    }
                    className="tw-primary flex-1 py-3 px-4 rounded-full hover:opacity-95 text-white font-bold text-sm transition-opacity flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                    <span>Start {quickDuration / 60}-Min Test</span>
                  </button>

                  <button
                    id="home-paste-passage-btn"
                    type="button"
                    onClick={() => setIsPasteModalOpen(true)}
                    className="py-3 px-4 rounded-xl bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 text-[#0b1f3a] dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer font-hindi"
                  >
                    <ClipboardPaste className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    <span>अपना Passage Paste करो</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
         </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-20 pt-4 sm:pt-6">
        {/* 2. TYPINGWALLAH GLOBAL — 30 COUNTRIES */}
        <GlobalCountriesSection onStartTest={onStartTest} onNavigate={onNavigate} selectedCountry={selectedCountry} onSelectCountry={setSelectedCountry} searchQuery={examSearch} onSearchChange={setExamSearch} />

        {/* 3. PRACTICE OPTIONS CARDS (8 CARDS) */}
        <section id="practice-options-section" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Practice Options
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
                Choose How You Want to Practice
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* English Typing */}
            <a
              href={getPathForRoute('english-typing')}
              onClick={(e) => handleAnchorNav(e, 'english-typing')}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 p-5 space-y-2.5 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                  <Keyboard className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">English Typing</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  US QWERTY speed &amp; accuracy tests for SSC, Railway, and Court exams.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 pt-1">
                Open Hub <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>

            {/* Hindi Typing */}
            <a
              href={getPathForRoute('hindi-typing')}
              onClick={(e) => handleAnchorNav(e, 'hindi-typing')}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 p-5 space-y-2.5 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                  <Globe className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Hindi Typing</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Mangal Unicode practice with Devanagari matra &amp; conjunct scoring.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 pt-1">
                Open Hub <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>

            {/* Mangal Typing */}
            <button
              type="button"
              onClick={() => onStartTest('cpct', 'hindi', 900, 'remington_gail')}
              className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 p-5 space-y-2.5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Mangal Typing</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Verified Remington GAIL &amp; InScript layouts for MP CPCT, UPSSSC, BSSC.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 pt-1">
                Start 15m Mock <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>

            {/* Kruti Dev Typing (Live, Unicode output) */}
            <a
              href={getPathForRoute('hindi-typing')}
              onClick={(e) => handleAnchorNav(e, 'hindi-typing')}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 p-5 space-y-2.5 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center">
                    <Wrench className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    Live
                  </span>
                </div>
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">Kruti Dev Typing</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Verified Kruti Dev 010 layout — type in Kruti style and get clean Mangal Unicode output. The converter is free too.
                </p>
              </div>
              <span className="text-xs font-bold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1 pt-1">
                Practice Kruti Dev <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>

            {/* Learn Touch Typing */}
            <a
              href={getPathForRoute('touch-typing')}
              onClick={(e) => handleAnchorNav(e, 'touch-typing')}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 p-5 space-y-2.5 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                  <Hand className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Learn Touch Typing</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {TOTAL_BUILTIN_LESSONS} guided beginner-to-exam lessons with hand placement guide.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 pt-1">
                Start Course <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>

            {/* Custom Passage */}
            <button
              type="button"
              onClick={() => setIsPasteModalOpen(true)}
              className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 p-5 space-y-2.5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                  <ClipboardPaste className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Custom Passage</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Paste your own Hindi Mangal or English text privately in browser storage.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 pt-1">
                Paste Text <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>

            {/* Daily Challenge */}
            <a
              href={getPathForRoute('daily-challenge')}
              onClick={(e) => handleAnchorNav(e, 'daily-challenge')}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 p-5 space-y-2.5 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Calendar className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 flex items-center gap-1">
                    🔥 Daily
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Daily Challenge</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  5-minute daily Hindi &amp; English speed drills with private streak tracking.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 pt-1">
                Open Challenge <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>

            {/* Efficiency Test */}
            <a
              href={getPathForRoute('efficiency-test')}
              onClick={(e) => handleAnchorNav(e, 'efficiency-test')}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 p-5 space-y-2.5 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-base text-[#0b1f3a] dark:text-white">Efficiency Test</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  MS Word formatting &amp; MS Excel formula papers in Practice &amp; Exam modes.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 pt-1">
                Open Hub <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>
          </div>
        </section>

        {/* 3. DAILY TYPING CHALLENGE (LIVE INTERACTIVE 5-MINUTE SETS) */}
        <section
          id="daily-challenge-section"
          className="tw-banner rounded-[24px] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/20 text-white text-[11px] font-bold uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Today's Free Passage · {todayChallenge.formattedDate}</span>
              {dailyStreak > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold inline-flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-400" aria-hidden="true" />
                  {dailyStreak} Day Streak
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              A New Free Passage Every Day — 5-Minute Daily Drill
            </h2>
            <p className="text-sm text-orange-50/95 leading-relaxed">
              A new free Hindi and English passage every day, picked by date from the full free library — no sign-up, no payment. Practice daily, build your streak, and keep your data private in your browser.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-orange-50">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                English: {todayChallenge.english.title} · Target {todayChallenge.english.targetWpm} WPM
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                Hindi: {todayChallenge.hindi.title} · Target {todayChallenge.hindi.targetWpm} WPM
              </span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 shrink-0">
            <button
              type="button"
              id="home-start-daily-hindi"
              onClick={() => launchDaily('hindi')}
              className="px-5 py-3 rounded-xl bg-white hover:bg-blue-50 text-[#0b1f3a] font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Hindi Free Passage</span>
            </button>
            <button
              type="button"
              id="home-start-daily-english"
              onClick={() => launchDaily('english')}
              className="px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/40 font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>English Free Passage</span>
            </button>
            <a
              id="home-open-daily-hub"
              href={getPathForRoute('daily-challenge')}
              onClick={(e) => handleAnchorNav(e, 'daily-challenge')}
              className="px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/30 font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Full Hub</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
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

          {selectedCountry !== 'all' && (
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              <span className="px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800">
                Showing {filteredExams.length} exams for {selectedCountry}
              </span>
              <button
                type="button"
                onClick={() => setSelectedCountry('all')}
                className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 cursor-pointer"
              >
                Show all countries ✕
              </button>
            </div>
          )}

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
            initialLanguage={quickLang}
            initialDurationSeconds={quickDuration}
            initialLayout={quickHindiLayout}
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
