import React, { useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { EXAM_DETAILED_GUIDES } from '../data/examSeoGuides';
import { EXAM_SCORING_RULES } from '../data/examScoringRules';
import { PASSAGES_DATA } from '../data/passages';
import { VirtualKeyboardMap } from '../components/VirtualKeyboardMap';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ExamScoringRulesCard } from '../components/ExamScoringRulesCard';
import { getPathForRoute } from '../utils/seo';
import { mergeExamFaqs } from '../data/examAeo';
import { getCpctScaledScorePercent, CPCT_QUALIFYING_NWPM } from '../engine/examScoring';
import { DAILY_PASSAGE_INDEX } from '../data/dailyPassageIndex';
import { getDailyFreePassage, getTodayDateString } from '../utils/dailyChallenge';
import {
  Keyboard,
  Clock,
  Play,
  CheckCircle2,
  AlertTriangle,
  FileText,
  HelpCircle,
  Award,
  Globe,
  Settings,
  ChevronDown,
  Calendar,
  ArrowRight
} from 'lucide-react';

interface CpctPortalPageProps {
  onStartTest: (examId: ExamId, lang: 'english' | 'hindi', duration: number, layout?: HindiKeyboardLayout, passageId?: string, challengeContext?: undefined, mode?: 'exam' | 'practice') => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const CpctPortalPage: React.FC<CpctPortalPageProps> = ({
  onStartTest,
  onNavigate
}) => {
  const [selectedSubTab, setSelectedSubTab] = useState<'overview' | 'hindi' | 'english' | 'practice' | 'mock'>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (['overview', 'hindi', 'english', 'practice', 'mock'].includes(hash)) {
        return hash as any;
      }
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab')?.toLowerCase();
      if (tab && ['overview', 'hindi', 'english', 'practice', 'mock'].includes(tab)) {
        return tab as any;
      }
    }
    return 'overview';
  });
  const [hindiLayout, setHindiLayout] = useState<HindiKeyboardLayout>('remington_gail');
  const [selectedDuration, setSelectedDuration] = useState<number>(900); // 15 mins default
  const [showKeyboardMap, setShowKeyboardMap] = useState(false);

  // CPCT Score Calculator local state
  const [calcLang, setCalcLang] = useState<'hindi' | 'english'>('hindi');
  const [calcWordsTyped, setCalcWordsTyped] = useState<number>(360);
  const [calcMistakes, setCalcMistakes] = useState<number>(12);
  const [calcDurationMin, setCalcDurationMin] = useState<number>(15);

  // Aaj ka free CPCT passage (roz date ke hisaab se badalta hai, free pool se)
  const todayStr = getTodayDateString();
  const dailyHindiPassage = getDailyFreePassage(DAILY_PASSAGE_INDEX, 'hindi', todayStr, 'cpct', 500, 400);
  const dailyEnglishPassage = getDailyFreePassage(DAILY_PASSAGE_INDEX, 'english', todayStr, 'cpct', 750, 600);

  const cpctInfo = EXAMS_DATA['cpct'];
  const cpctPassages = PASSAGES_DATA.filter(
    (p) =>
      p.examId === 'cpct' ||
      p.targetExams?.includes('cpct') ||
      p.category.includes('CPCT') ||
      p.category.includes('प्रशासन')
  );

  return (
    <div id="cpct-portal-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Govt Exams', page: 'exams' },
          { label: 'MP CPCT Typing Test' }
        ]}
        onNavigate={onNavigate}
      />
      {/* January 2027 Schedule Banner */}
      <div
        id="cpct-jan-2027-banner"
        className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-slate-950 rounded-2xl p-4 sm:p-5 shadow-md border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 rounded-xl bg-slate-950/10 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5 text-slate-950" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-900">
              Upcoming Exam Cycle • Madhya Pradesh
            </p>
            <p className="text-sm sm:text-base font-black text-slate-950">
              MP CPCT January 2027 Exam Dates: 8-10 January 2027
            </p>
            <p className="text-xs text-slate-900/80">
              Verify final shift timings, admit card instructions, and official notifications directly at <strong>cpct.mp.gov.in</strong>.
              {' '}Exam date aur admit card updates ke liye{' '}
              <a
                href="https://www.mpexamupdates.in/job/mp-cpct-registration-january-2027"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline underline-offset-2 hover:text-slate-950"
              >
                MPExamUpdates par MP CPCT January 2027 post dekhein
              </a>.
            </p>
          </div>
        </div>
        <a
          href="#cpct-official-rules-table"
          className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-bold whitespace-nowrap hover:bg-slate-800 transition-colors self-start sm:self-center"
        >
          View Rules Table
        </a>
      </div>

      {/* Official CPCT Banner Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-start space-x-3 text-amber-900 text-xs sm:text-sm">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold text-amber-800">
            Official CPCT Rule Verification Reminder:
          </p>
          <p className="leading-relaxed text-amber-700">
            Typing Wallah is an independent mock simulator. Official CPCT examination notifications, passing score weights, and scorecard validity regulations are administered by <strong>MAP_IT, Government of Madhya Pradesh</strong>. Candidates should regularly check <strong>cpct.mp.gov.in</strong> for official updates.
          </p>
        </div>
      </div>

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-xs font-bold uppercase tracking-wider">
          <Award className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>Special Exam Hub • 8-10 January 2027</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
          MP CPCT Typing Test January 2027
        </h1>

        <p className="text-sm sm:text-base text-blue-100 max-w-3xl leading-relaxed">
          The comprehensive preparation suite for the Madhya Pradesh Computer Proficiency Certification Test scheduled for <strong>8-10 January 2027</strong>. Practice English (30 WPM minimum) and Hindi (20 WPM minimum on Mangal font with Remington GAIL or InScript) in realistic 15-minute exam mock sessions.
        </p>

        {/* Quick Launch Buttons */}
        <div className="pt-3 flex flex-wrap items-center gap-3">
          <button
            id="cpct-launch-hindi-mock"
            type="button"
            onClick={() => onStartTest('cpct', 'hindi', 900, hindiLayout)}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all flex items-center space-x-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch 15-Min Hindi Mock (Mangal)</span>
          </button>

          <button
            id="cpct-launch-english-mock"
            type="button"
            onClick={() => onStartTest('cpct', 'english', 900)}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center space-x-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch 15-Min English Mock</span>
          </button>

          <button
            id="cpct-toggle-keyboard-ref"
            type="button"
            onClick={() => setShowKeyboardMap(!showKeyboardMap)}
            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-colors flex items-center space-x-1.5"
          >
            <Keyboard className="w-4 h-4" />
            <span>{showKeyboardMap ? 'Hide Layout Map' : 'View Keyboard Layout'}</span>
          </button>
        </div>
      </div>

      {/* CPCT Exact Mode + Aaj Ka Free Passage */}
      <section
        id="cpct-exact-mode"
        className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-500/40 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-black uppercase tracking-wider text-amber-400">
              CPCT Exact Mode · Bilkul Exam Jaisa
            </p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              15-Minute Official CPCT Mock — Aaj Ke Free Passage Ke Saath
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Wahi rules jo asli CPCT me hote hain: poora passage ya time khatm hone par hi submit,
              beech me layout change nahi, aur result official NWPM + scaled score me.
              Roz ek naya free passage — bina login, bina paise.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-bold whitespace-nowrap">
            Free · No Login
          </span>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          {[
            '15 minute fixed timer (Hindi + English alag-alag)',
            'Hindi Mangal 20 NWPM · English 30 NWPM qualify',
            'Early submit band — poora passage ya timeout par hi final',
            'Layout running test me lock · Backspace allowed',
            'NWPM = sahi shabd / laga samay (MAP_IT formula)',
            'Scaled score 50%-100% bracket, accuracy cutoff nahi',
            'Galti par aadha number nahi — shabd sahi ya galat',
            'Result card WhatsApp par share kar sakte ho'
          ].map((rule) => (
            <li key={rule} className="flex items-start gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-slate-200 leading-relaxed">{rule}</span>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/5 border border-amber-500/30 rounded-2xl p-5 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Aaj Ka Free Hindi Passage
            </p>
            <h3 className="font-bold text-base leading-snug">{dailyHindiPassage?.title}</h3>
            <p className="text-xs text-slate-400">
              {dailyHindiPassage?.wordCount} words · {dailyHindiPassage?.category} · Mangal Unicode · Target 20 NWPM
            </p>
            <button
              id="cpct-exact-hindi-btn"
              type="button"
              onClick={() => onStartTest('cpct', 'hindi', 900, hindiLayout, dailyHindiPassage?.id)}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Hindi Exact Mode Shuru Karo (15 Min)</span>
            </button>
          </div>

          <div className="bg-white/5 border border-blue-500/30 rounded-2xl p-5 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
              Aaj Ka Free English Passage
            </p>
            <h3 className="font-bold text-base leading-snug">{dailyEnglishPassage?.title}</h3>
            <p className="text-xs text-slate-400">
              {dailyEnglishPassage?.wordCount} words · {dailyEnglishPassage?.category} · QWERTY · Target 30 NWPM
            </p>
            <button
              id="cpct-exact-english-btn"
              type="button"
              onClick={() => onStartTest('cpct', 'english', 900, undefined, dailyEnglishPassage?.id)}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>English Exact Mode Shuru Karo (15 Min)</span>
            </button>
          </div>
        </div>
      </section>

      {/* Layout Reference Viewer */}
      {showKeyboardMap && (
        <VirtualKeyboardMap
          layout={hindiLayout}
          onClose={() => setShowKeyboardMap(false)}
        />
      )}

      {/* Sub-Navigation Tabs (Phase 6 Requirements) */}
      <div className="flex border-b border-slate-200 overflow-x-auto text-xs sm:text-sm font-bold gap-1 pb-1">
        <button
          id="cpct-subtab-overview"
          type="button"
          onClick={() => setSelectedSubTab('overview')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            selectedSubTab === 'overview'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          CPCT Overview & Pattern
        </button>
        <button
          id="cpct-subtab-hindi"
          type="button"
          onClick={() => setSelectedSubTab('hindi')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            selectedSubTab === 'hindi'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          CPCT Hindi Typing (20 WPM)
        </button>
        <button
          id="cpct-subtab-english"
          type="button"
          onClick={() => setSelectedSubTab('english')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            selectedSubTab === 'english'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          CPCT English Typing (30 WPM)
        </button>
        <button
          id="cpct-subtab-practice"
          type="button"
          onClick={() => setSelectedSubTab('practice')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            selectedSubTab === 'practice'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          CPCT Practice Passages
        </button>
        <button
          id="cpct-subtab-mock"
          type="button"
          onClick={() => setSelectedSubTab('mock')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            selectedSubTab === 'mock'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Full CPCT Mock Test
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {selectedSubTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-xl font-bold text-slate-900">
                About MP CPCT Examination
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                The Computer Proficiency Certification Test (CPCT) is mandatory in Madhya Pradesh for recruitment into various clerical posts like Assistant Grade-3, Steno-Typist, Data Entry Operator, and Patwari across state government departments, secretariats, and autonomous boards.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-xs font-bold text-slate-400 uppercase">English Typing Norm</span>
                  <div className="text-xl font-bold text-blue-700">30 WPM (Net Speed)</div>
                  <p className="text-xs text-slate-500">15 Minutes test time</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-xs font-bold text-slate-400 uppercase">Hindi Typing Norm</span>
                  <div className="text-xl font-bold text-amber-700">20 WPM (Net Speed)</div>
                  <p className="text-xs text-slate-500">15 Minutes on Mangal font</p>
                </div>
              </div>
            </div>

            <ExamScoringRulesCard examName={cpctInfo.name} rule={EXAM_SCORING_RULES.cpct} />

            {/* Pattern & Guidelines */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                CPCT Exam Structure &amp; Timing Sequence
              </h3>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Section 1:</strong> Multiple Choice Computer Proficiency (75 Questions, 75 Minutes).</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Section 2:</strong> English Typing Mock trial (5 mins) followed by actual English Typing Test (15 minutes).</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Section 3:</strong> Hindi Typing Mock trial (10 mins) followed by actual Hindi Typing Test (15 minutes).</span>
                </li>
              </ul>
            </div>

            {/* Interactive MP CPCT Score Calculator */}
            <div
              id="cpct-score-calculator"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs"
            >
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  MAP_IT Official Formula
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  CPCT Typing Score &amp; Scaled Score Calculator
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Official formula: NWPM = correct words ÷ time taken. English 30 NWPM / Hindi 20 NWPM
                  qualifies at a 50% scaled score; there is no separate accuracy or error % cutoff.
                </p>
              </div>

              {/* Calculator Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Language Medium
                  </label>
                  <select
                    value={calcLang}
                    onChange={(e) => {
                      const l = e.target.value as 'hindi' | 'english';
                      setCalcLang(l);
                      setCalcWordsTyped(l === 'hindi' ? 360 : 510);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    <option value="hindi">Hindi Mangal (20 WPM Cutoff)</option>
                    <option value="english">English QWERTY (30 WPM Cutoff)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Total Words Typed
                  </label>
                  <input
                    id="cpct-calc-words"
                    type="number"
                    min={0}
                    max={1200}
                    value={calcWordsTyped}
                    onChange={(e) => {
                      const w = Math.max(0, Number(e.target.value) || 0);
                      setCalcWordsTyped(w);
                      // Incorrect words total words se zyada nahi ho sakte
                      setCalcMistakes((prev) => Math.min(prev, w));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-mono font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Incorrect Words
                  </label>
                  <input
                    id="cpct-calc-mistakes"
                    type="number"
                    min={0}
                    max={calcWordsTyped}
                    value={calcMistakes}
                    onChange={(e) =>
                      setCalcMistakes(Math.min(calcWordsTyped, Math.max(0, Number(e.target.value) || 0)))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-mono font-bold text-rose-600 dark:text-rose-400"
                  />
                </div>
              </div>

              {/* Calculator Results */}
              {(() => {
                const correctWords = Math.max(0, calcWordsTyped - Math.min(calcMistakes, calcWordsTyped));
                const exactNetWpm = calcDurationMin > 0 ? correctWords / calcDurationMin : 0;
                const netWpm = Math.floor(exactNetWpm * 10) / 10;
                const grossWpm = calcDurationMin > 0 ? Math.floor((calcWordsTyped / calcDurationMin) * 10) / 10 : 0;
                const accuracy = calcWordsTyped > 0 ? Math.round((correctWords / calcWordsTyped) * 1000) / 10 : 100;
                const qualifyingCutoff = CPCT_QUALIFYING_NWPM[calcLang];
                const isPassed = exactNetWpm >= qualifyingCutoff;
                const scaledScore = getCpctScaledScorePercent(exactNetWpm, calcLang);
                const scaledLabel = scaledScore !== null ? `${scaledScore}% Scaled Score` : 'Not Qualified (below 50% scaled)';

                return (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums">
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <span className="text-[10px] text-slate-500 block uppercase font-semibold">Net Speed (NWPM)</span>
                        <strong className="text-lg font-black text-blue-700 dark:text-blue-400">{netWpm} NWPM</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <span className="text-[10px] text-slate-500 block uppercase font-semibold">Gross Speed (GWPM)</span>
                        <strong className="text-lg font-bold text-slate-800 dark:text-slate-200">{grossWpm} GWPM</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <span className="text-[10px] text-slate-500 block uppercase font-semibold">Accuracy</span>
                        <strong className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{accuracy}%</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <span className="text-[10px] text-slate-500 block uppercase font-semibold">Status</span>
                        <strong className={`text-xs font-black uppercase ${isPassed ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isPassed ? 'QUALIFIED' : 'NOT QUALIFIED'}
                        </strong>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-700">
                      <span>Qualifying Cutoff: <strong>{qualifyingCutoff} NWPM = 50% scaled</strong></span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">{scaledLabel}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Sidebar Configurator */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center space-x-2">
                <Settings className="w-5 h-5 text-blue-600" />
                <h4 className="font-bold text-slate-900 text-base">Test Configuration</h4>
              </div>

              {/* Layout selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Hindi Keyboard Layout:
                </label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="cpct-layout"
                      checked={hindiLayout === 'remington_gail'}
                      onChange={() => setHindiLayout('remington_gail')}
                      className="text-blue-600"
                    />
                    <span>Remington GAIL (Visual order 'f + d = कि')</span>
                  </label>
                  <label className="flex items-center space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="cpct-layout"
                      checked={hindiLayout === 'remington_cbi'}
                      onChange={() => setHindiLayout('remington_cbi')}
                      className="text-blue-600"
                    />
                    <span>Remington CBI (Logical order 'd + f = कि')</span>
                  </label>
                  <label className="flex items-center space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="cpct-layout"
                      checked={hindiLayout === 'inscript'}
                      onChange={() => setHindiLayout('inscript')}
                      className="text-blue-600"
                    />
                    <span>InScript (Govt of India BIS IS 13194 standard)</span>
                  </label>
                </div>
              </div>

              {/* Duration selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Practice Duration:
                </label>
                <select
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value={900}>15 Minutes (Official CPCT)</option>
                  <option value={600}>10 Minutes (Standard)</option>
                  <option value={300}>5 Minutes (Sprint)</option>
                  <option value={180}>3 Minutes (Warm up)</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onStartTest(
                      'cpct',
                      'hindi',
                      selectedDuration,
                      hindiLayout,
                      undefined,
                      undefined,
                      // 15 min = Official CPCT; shorter configured
                      // durations are practice (warm up/sprint), pehle
                      // ye bhi Official mode me khul jate the.
                      selectedDuration === 900 ? 'exam' : 'practice'
                    )
                  }
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-sm flex items-center justify-center space-x-2"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Configured Test</span>
                </button>
                <p id="cpct-configured-mode-note" className="mt-2 text-[11px] leading-relaxed text-slate-500">
                  {selectedDuration === 900
                    ? 'Official mode: pause disabled, early submit band — poora passage ya time khatam hone par hi final.'
                    : 'Practice mode: pause allowed. 15 seconds se kam type karne par result provisional hoga — speed minimum 15 seconds par score hoti hai taaki chhota attempt WPM inflate na kare.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HINDI TYPING SPECIFIC */}
      {selectedSubTab === 'hindi' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-amber-600 uppercase">CPCT Section 3</span>
              <h3 className="text-2xl font-black text-slate-900">CPCT Hindi Typing Practice</h3>
              <p className="text-xs text-slate-500 mt-1">
                Mangal Unicode Font • Qualifying speed: 20 Net WPM • Remington GAIL or InScript
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartTest('cpct', 'hindi', 900, hindiLayout)}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-sm flex items-center space-x-1.5"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch 15m Hindi Test</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 text-sm">Remington GAIL Key Bindings</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Traditional Hindi typewriter key positions on Mangal Unicode. Standard matras are keyed using:
                <br />• <strong>k</strong> for 'ा' (aa matra)
                <br />• <strong>e</strong> for 'म'
                <br />• <strong>u</strong> for 'न'
                <br />• <strong>j</strong> for 'र'
              </p>
              <button
                type="button"
                onClick={() => {
                  setHindiLayout('remington_gail');
                  setShowKeyboardMap(true);
                }}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                View Full Remington GAIL Chart →
              </button>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 text-sm">InScript Key Bindings</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Phonetic C-DAC standard layout:
                <br />• Left hand keys vowels & matras: <strong>e</strong> for 'ा', <strong>r</strong> for 'ी'
                <br />• Right hand keys consonants: <strong>k</strong> for 'क', <strong>j</strong> for 'र'
                <br />• Press <strong>d</strong> (halant) between two letters to generate conjuncts.
              </p>
              <button
                type="button"
                onClick={() => {
                  setHindiLayout('inscript');
                  setShowKeyboardMap(true);
                }}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                View Full InScript Chart →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ENGLISH TYPING SPECIFIC */}
      {selectedSubTab === 'english' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase">CPCT Section 2</span>
              <h3 className="text-2xl font-black text-slate-900">CPCT English Typing Practice</h3>
              <p className="text-xs text-slate-500 mt-1">
                Standard QWERTY • Qualifying speed: 30 Net WPM • 15 Minutes evaluation
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartTest('cpct', 'english', 900)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center space-x-1.5"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch 15m English Test</span>
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 text-xs text-blue-900 space-y-2">
            <h4 className="font-bold text-blue-800 text-sm">English Test Success Strategy for CPCT</h4>
            <p className="leading-relaxed">
              In the 15-minute English typing session, candidates must type approximately 450 words (2,250 characters) to reach 30 WPM. The test passage contains capital letters, commas, and periods. To ensure a passing score, prioritize typing rhythm over fast bursts.
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: PRACTICE PASSAGES */}
      {selectedSubTab === 'practice' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-lg">CPCT Pattern Passages</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cpctPassages.map((pass) => (
              <div
                key={pass.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-700 uppercase">
                        {pass.language}
                      </span>
                      <span className="px-2 py-0.5 rounded font-semibold bg-blue-50 text-blue-700 capitalize">
                        {pass.difficulty === 'exam_level' ? 'Hard' : pass.difficulty}
                      </span>
                      {pass.syllabusTopic && (
                        <span className="px-2 py-0.5 rounded font-semibold bg-indigo-50 text-indigo-700">
                          {pass.syllabusTopic}
                        </span>
                      )}
                    </div>
                    <span className="text-slate-400 shrink-0 tabular-nums">{pass.wordCount} words</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-2">{pass.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-3">{pass.content}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onStartTest('cpct', pass.language, 900, hindiLayout, pass.id, undefined, 'practice')}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-1"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Practice Passage</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: MOCK TEST */}
      {selectedSubTab === 'mock' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-2xl mx-auto space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Clock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900">Full Official CPCT Mock Simulator</h3>
            <p className="text-xs text-slate-500">
              Includes full 15-minute timing, strict error scoring, and official scorecard evaluation.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => onStartTest('cpct', 'hindi', 900, hindiLayout)}
              className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 hover:bg-amber-100/50 text-amber-900 font-bold text-xs space-y-1"
            >
              <div className="text-lg font-black">15m Hindi</div>
              <div className="text-[10px] text-amber-700">Target: 20 Net WPM</div>
            </button>
            <button
              type="button"
              onClick={() => onStartTest('cpct', 'english', 900)}
              className="p-4 rounded-xl border border-blue-300 bg-blue-50/50 hover:bg-blue-100/50 text-blue-900 font-bold text-xs space-y-1"
            >
              <div className="text-lg font-black">15m English</div>
              <div className="text-[10px] text-blue-700">Target: 30 Net WPM</div>
            </button>
          </div>
        </div>
      )}

      {/* Official CPCT Rules Table (Always Visible) */}
      <section
        id="cpct-official-rules-table"
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs"
      >
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            MP CPCT Official Rules &amp; Qualifying Speed Table
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Verified MP CPCT rule summary referenced from MAP_IT guidelines (cpct.mp.gov.in). Always confirm updates on the official portal.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
                <th className="py-3 px-4 font-bold text-slate-900 dark:text-white">Rule / Component</th>
                <th className="py-3 px-4 font-bold text-slate-900 dark:text-white">Official Specification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3 px-4 font-semibold">Conducting Body</td>
                <td className="py-3 px-4">MAP_IT, Government of Madhya Pradesh (cpct.mp.gov.in)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">January 2027 Exam Dates</td>
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">8-10 January 2027</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">English Typing Qualifying Speed</td>
                <td className="py-3 px-4 font-bold text-blue-700 dark:text-blue-400">30 WPM (Net Speed) — 15 Minutes (5-min mock trial + 15-min test)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Hindi Typing Qualifying Speed</td>
                <td className="py-3 px-4 font-bold text-amber-700 dark:text-amber-400">20 WPM (Net Speed) — 15 Minutes on Mangal Unicode (10-min mock trial + 15-min test)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Supported Hindi Layouts</td>
                <td className="py-3 px-4">Remington GAIL and InScript (Mangal Unicode font)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">MCQ Section (Section 1)</td>
                <td className="py-3 px-4">75 Multiple Choice Computer Proficiency Questions (75 Minutes)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Backspace Rule</td>
                <td className="py-3 px-4">Allowed — Backspace works in official MP CPCT typing software to edit typed text</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Speed Formula (Official)</td>
                <td className="py-3 px-4">NWPM = Correct Words ÷ Time Taken (min); GWPM = (Correct + Incorrect Words) ÷ Time Taken; Accuracy = NWPM x 100 ÷ GWPM (reference only, no accuracy/error % cutoff)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Scaled Score Brackets</td>
                <td className="py-3 px-4">English: 30–40 NWPM = 50%, 41–50 = 60%, 51–60 = 70%, 61–70 = 80%, 71–80 = 90%, 81+ = 100%. Hindi: 20–25 NWPM = 50%, 26–30 = 60%, 31–35 = 70%, 36–40 = 80%, 41–50 = 90%, 51+ = 100%. Below qualifying NWPM = Not Qualified.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Distinct Hindi & English Practice Sections (Always Visible with Real Internal Links) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          id="cpct-hindi-practice-section"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-200 dark:border-amber-800/60 p-6 space-y-4 shadow-xs"
        >
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Section 3 • 20 WPM Target
            </span>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              MP CPCT Hindi Typing Practice (Mangal)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Prepare for the 15-minute MP CPCT Hindi typing section (20 Net WPM minimum) using verified Mangal Unicode keyboard layouts right in your browser.
            </p>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm font-semibold">
            <li>
              <a
                href={getPathForRoute('remington-gail-typing')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('remington-gail-typing');
                  }
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                Remington GAIL Hindi Typing Practice (Mangal Unicode)
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={getPathForRoute('inscript-typing')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('inscript-typing');
                  }
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                InScript (BIS IS 13194) Hindi Typing Practice
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={getPathForRoute('hindi-typing')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('hindi-typing');
                  }
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                Hindi Typing Test Hub (All Verified Layouts)
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={getPathForRoute('font-converter')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('font-converter');
                  }
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                Kruti Dev 010 to Mangal Unicode Converter
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => onStartTest('cpct', 'hindi', 900, hindiLayout)}
            className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Start 15-Min CPCT Hindi Test</span>
          </button>
        </div>

        <div
          id="cpct-english-practice-section"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-blue-200 dark:border-blue-800/60 p-6 space-y-4 shadow-xs"
        >
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Section 2 • 30 WPM Target
            </span>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              MP CPCT English Typing Practice (QWERTY)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Build steady rhythm for the 15-minute MP CPCT English typing section (30 Net WPM minimum) with realistic paragraphs, WPM/accuracy scoring, and custom passage practice.
            </p>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm font-semibold">
            <li>
              <a
                href={getPathForRoute('english-typing')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('english-typing');
                  }
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                English Typing Test Hub (1–15 Min Timers)
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={getPathForRoute('typing-test')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('typing-test');
                  }
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                Online Typing Test Simulator (Practice &amp; Exam Mode)
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={getPathForRoute('custom-typing-test')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('custom-typing-test');
                  }
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                Custom Typing Test (Paste Your Own Passage)
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={getPathForRoute('lessons')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('lessons');
                  }
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                All 92 Touch Typing Lessons by Level
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => onStartTest('cpct', 'english', 900)}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Start 15-Min CPCT English Test</span>
          </button>
        </div>
      </section>

      {/* Detailed MP CPCT Rules, Scoring Breakdown & Frequently Asked Questions */}
      {EXAM_DETAILED_GUIDES.cpct && (
        <section className="space-y-4 pt-2">
          {EXAM_DETAILED_GUIDES.cpct.sections.map((sec, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">{sec.heading}</h2>
              {sec.paragraphs.map((para, pIdx) => (
                <p key={pIdx} className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {para}
                </p>
              ))}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start space-x-2 text-xs sm:text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {mergeExamFaqs(cpctInfo).length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            MP CPCT Typing Test Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mergeExamFaqs(cpctInfo).map((faq, idx) => (
              <article
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-xs"
              >
                <h3 className="text-sm font-bold text-slate-900">{faq.question}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
