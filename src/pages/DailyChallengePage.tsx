import React, { useEffect, useMemo, useState } from 'react';
import { ActivePage, DailyChallengeContext, ExamId, HindiKeyboardLayout } from '../types';
import { PageHead } from '../components/PageHead';
import { StorageService } from '../services/storageService';
import { trackEvent } from '../services/analytics';
import {
  getDailyChallenge,
  getTodayDateString,
  getYesterdayDateString
} from '../utils/dailyChallenge';
import { DAILY_PASSAGE_INDEX } from '../data/dailyPassageIndex';
import { parseFriendChallenge } from '../utils/friendChallenge';
import {
  Calendar,
  Flame,
  Trophy,
  CheckCircle2,
  Clock,
  ArrowRight,
  Play,
  Award,
  Globe,
  Keyboard,
  HelpCircle,
  ChevronDown
} from 'lucide-react';

interface DailyChallengePageProps {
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

export const DailyChallengePage: React.FC<DailyChallengePageProps> = ({
  onStartTest,
  onNavigate
}) => {
  const [selectedHindiLayout, setSelectedHindiLayout] =
    useState<HindiKeyboardLayout>('remington_gail');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const friendChallenge = useMemo(
    () => (typeof window === 'undefined' ? null : parseFriendChallenge(window.location.search)),
    []
  );

  const [todayStr, setTodayStr] = useState<string>(() => getTodayDateString());
  const todayChallenge = useMemo(() => getDailyChallenge(todayStr, DAILY_PASSAGE_INDEX), [todayStr]);

  const [challengeState, setChallengeState] = useState(() =>
    StorageService.getDailyChallengeState()
  );

  useEffect(() => {
    const refresh = () => {
      const currentDay = getTodayDateString();
      setTodayStr((prev) => (prev !== currentDay ? currentDay : prev));
      setChallengeState(StorageService.getDailyChallengeState());
    };
    refresh();
    const interval = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    window.addEventListener('visibilitychange', refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('tw:daily-challenge-updated', refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('tw:daily-challenge-updated', refresh);
    };
  }, []);

  const todayEnglishCompleted = useMemo(() => {
    return challengeState.history.find(
      (h) => h.date === todayStr && h.language === 'english'
    );
  }, [challengeState, todayStr]);

  const todayHindiCompleted = useMemo(() => {
    return challengeState.history.find(
      (h) => h.date === todayStr && h.language === 'hindi'
    );
  }, [challengeState, todayStr]);

  // Last 7 days calendar strip
  const recentDays = useMemo(() => {
    const list: { dateStr: string; label: string; isToday: boolean; completed: boolean }[] = [];
    const todayParts = todayStr.split('-').map(Number);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayParts[0], todayParts[1] - 1, todayParts[2] - i);
      const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const hasCompleted = challengeState.history.some((h) => h.date === str);
      list.push({
        dateStr: str,
        label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
        isToday: i === 0,
        completed: hasCompleted
      });
    }
    return list;
  }, [todayStr, challengeState]);

  const handleLaunchChallenge = (language: 'english' | 'hindi') => {
    const item = language === 'english' ? todayChallenge.english : todayChallenge.hindi;
    trackEvent('daily_challenge_start', {
      typing_language: language,
      keyboard_layout: language === 'hindi' ? selectedHindiLayout : 'standard',
      challenge_date: todayStr,
      streak_count: challengeState.currentStreak,
      exam_type: item.examId,
      test_duration: item.durationSeconds
    });

    onStartTest(
      item.examId,
      language,
      item.durationSeconds,
      language === 'hindi' ? selectedHindiLayout : undefined,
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

  const FAQS = [
    {
      q: 'Why should I practice the Daily Typing Challenge every day?',
      a: 'Typing speed in government recruitment exams (MP CPCT, SSC CHSL, CGL DEST, RRB NTPC, High Court) relies heavily on muscle memory and rhythm under timed exam conditions. Practicing a fresh 5-minute timed set each day prevents finger fatigue, keeps your hands familiar with diverse administrative vocabulary, and builds consistency.'
    },
    {
      q: 'How is the daily streak calculated?',
      a: 'Your streak increases by 1 each calendar day you complete at least one Hindi or English daily challenge. If you complete both in a single day, your streak counts once for that day. If you miss a day, the streak resets to 1 on your next completed test, while your all-time best streak is preserved in your browser.'
    },
    {
      q: 'Can I retry today’s daily challenge if I made too many mistakes?',
      a: 'Yes, you can retry today’s challenge as many times as you like. Your highest accuracy and speed will update in your local record, and your streak status remains active.'
    },
    {
      q: 'Which Hindi keyboard layouts are supported for the daily challenge?',
      a: 'The Hindi daily challenge fully supports verified Mangal Unicode layouts: Remington GAIL (typewriter visual order), Remington CBI (logical order), and InScript (BIS IS 13194). You can switch between layouts before starting your test.'
    },
    {
      q: 'Is my daily challenge progress saved on a server?',
      a: 'Streaks stay in your browser and guest play is always free with no registration. If you sign in, your score is recomputed on our server against the official passage and only then published to the Daily Competition leaderboard — unverified or guest scores are never ranked, and no fake entries are shown.'
    }
  ];

  return (
    <div id="daily-challenge-root" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Hero Header Banner */}
      <PageHead title="Daily typing challenge" desc="Practise a shared passage, build a habit and review your progress. Choose your language." onNavigate={onNavigate} />
      {friendChallenge && (
        <section id="friend-challenge-banner" className="rounded-[18px] bg-[#edf1ff] dark:bg-blue-950/60 border border-[#c7d2f5] dark:border-blue-800 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <p className="text-base font-extrabold text-[#14233b] dark:text-white">
            Friend challenge: beat {friendChallenge.netWpm} Net WPM
            {friendChallenge.accuracy != null ? ` at ${friendChallenge.accuracy}% accuracy` : ''}
          </p>
          <p className="text-sm text-[#53637a] dark:text-slate-300">
            Same daily passage for everyone — start below, free, no sign-up. Practice target, not a verified ranking.
          </p>
        </section>
      )}
      <section id="daily-challenge-hero" className="tw-section-band space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="tw-pill blue">Daily practice</span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#14233b] dark:text-white">Five minutes for better typing.</h2>
            <p className="text-sm text-[#53637a] dark:text-slate-300">Today: {todayChallenge.formattedDate} — date-specific Hindi (Mangal Unicode) and English passages, same for everyone.</p>
          </div>

          {/* Streak Counter Card */}
          <div className="bg-[#f0f3fa] dark:bg-slate-800 rounded-2xl p-5 border border-[#dfe5ee] dark:border-slate-700 flex items-center gap-6 shrink-0 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center shrink-0">
                <Flame className="w-7 h-7 fill-current" aria-hidden="true" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#53637a] dark:text-blue-200 block">
                  Current Streak
                </span>
                <div className="text-2xl sm:text-3xl font-black text-[#14233b] dark:text-white tabular-nums">
                  {challengeState.currentStreak}{' '}
                  <span className="text-sm font-semibold text-[#53637a] dark:text-blue-200">
                    {challengeState.currentStreak === 1 ? 'Day' : 'Days'}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-l border-[#dfe5ee] dark:border-white/20 pl-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#53637a] dark:text-blue-200 block">
                Best Streak
              </span>
              <div className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-300 tabular-nums">
                {challengeState.bestStreak}{' '}
                <span className="text-xs font-semibold text-[#53637a] dark:text-blue-200">Days</span>
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Activity Strip */}
        <div className="border-t border-[#dfe5ee] dark:border-white/15 pt-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#53637a] dark:text-blue-200 font-semibold">
            <span>Last 7 Days Activity</span>
            <span>{challengeState.history.length} Total Challenges Completed</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {recentDays.map((day) => (
              <div
                key={day.dateStr}
                className={`p-2.5 rounded-xl border text-center transition-colors ${
                  day.isToday
                    ? 'bg-blue-600 border-blue-600 text-white font-bold'
                    : day.completed
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/50 text-emerald-800 dark:text-emerald-200'
                    : 'bg-[#f0f3fa] dark:bg-white/5 border-[#dfe5ee] dark:border-white/10 text-[#53637a] dark:text-slate-300'
                }`}
              >
                <div className="text-[10px] sm:text-xs font-semibold uppercase">{day.label}</div>
                <div className="mt-1 flex items-center justify-center">
                  {day.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-slate-500 inline-block" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-gradient-to-r from-amber-500 to-orange-600 text-white p-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">🏆 Daily Competition</h2>
          <p className="text-sm text-white/90">Today's passage is the same for everyone. Guests play free; leaderboard ranking uses server-verified scores only.</p>
        </div>
        <button type="button" onClick={() => onNavigate('leaderboard')} className="px-5 py-2.5 rounded-xl bg-white text-[#2342ad] font-black text-sm cursor-pointer">View today’s ranking →</button>
      </section>

      {/* Two Challenge Cards: Hindi & English */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Hindi Daily Challenge */}
        <article
          id="daily-hindi-card"
          className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm hover:border-amber-500/60 transition-colors"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                Hindi Daily Challenge
              </span>
              {todayHindiCompleted ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Done: {todayHindiCompleted.netWpm} WPM</span>
                </span>
              ) : (
                <span className="text-xs text-slate-500 font-semibold">Today's Set Pending</span>
              )}
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-hindi">
                {todayChallenge.hindi.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {todayChallenge.hindi.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-center text-xs tabular-nums">
              <div>
                <span className="text-[10px] text-slate-500 block">Exam</span>
                <strong className="text-slate-900 dark:text-white font-bold">{todayChallenge.hindi.examName}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Target Speed</span>
                <strong className="text-amber-600 dark:text-amber-400 font-bold">{todayChallenge.hindi.targetWpm} WPM</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Time</span>
                <strong className="text-slate-900 dark:text-white font-bold">{todayChallenge.hindi.durationSeconds / 60} Min</strong>
              </div>
            </div>

            {/* Hindi Layout Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                <span>Select Mangal Layout</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setSelectedHindiLayout('remington_gail')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    selectedHindiLayout === 'remington_gail'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                  }`}
                >
                  Rem. GAIL
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedHindiLayout('remington_cbi')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    selectedHindiLayout === 'remington_cbi'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                  }`}
                >
                  Rem. CBI
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedHindiLayout('inscript')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    selectedHindiLayout === 'inscript'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                  }`}
                >
                  InScript
                </button>
              </div>
            </div>
          </div>

          <button
            id="start-hindi-daily-challenge-btn"
            type="button"
            onClick={() => handleLaunchChallenge('hindi')}
            className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>
              {todayHindiCompleted ? 'Practice Hindi Set Again' : 'Start Hindi Challenge (5 Min)'}
            </span>
          </button>
        </article>

        {/* 2. English Daily Challenge */}
        <article
          id="daily-english-card"
          className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm hover:border-blue-500/60 transition-colors"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                English Daily Challenge
              </span>
              {todayEnglishCompleted ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Done: {todayEnglishCompleted.netWpm} WPM</span>
                </span>
              ) : (
                <span className="text-xs text-slate-500 font-semibold">Today's Set Pending</span>
              )}
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {todayChallenge.english.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {todayChallenge.english.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-center text-xs tabular-nums">
              <div>
                <span className="text-[10px] text-slate-500 block">Exam</span>
                <strong className="text-slate-900 dark:text-white font-bold">{todayChallenge.english.examName}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Target Speed</span>
                <strong className="text-blue-600 dark:text-blue-400 font-bold">{todayChallenge.english.targetWpm} WPM</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Time</span>
                <strong className="text-slate-900 dark:text-white font-bold">{todayChallenge.english.durationSeconds / 60} Min</strong>
              </div>
            </div>

            {/* Layout Notice */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
              <span>Keyboard Layout:</span>
              <strong className="text-slate-900 dark:text-white font-bold">Standard US QWERTY</strong>
            </div>
          </div>

          <button
            id="start-english-daily-challenge-btn"
            type="button"
            onClick={() => handleLaunchChallenge('english')}
            className="w-full py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>
              {todayEnglishCompleted ? 'Practice English Set Again' : 'Start English Challenge (5 Min)'}
            </span>
          </button>
        </article>
      </section>

      {/* Recent History Table */}
      {challengeState.history.length > 0 && (
        <section
          id="daily-challenge-history"
          className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Recent Daily Challenge Attempts ({challengeState.history.length})
            </h3>
            <span className="text-xs text-slate-500">Saved locally in browser</span>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Language</th>
                  <th className="px-4 py-2.5">Net Speed</th>
                  <th className="px-4 py-2.5">Accuracy</th>
                  <th className="px-4 py-2.5">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {challengeState.history.slice(0, 10).map((h, i) => (
                  <tr key={`${h.date}-${h.language}-${i}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{h.date}</td>
                    <td className="px-4 py-2.5 capitalize">{h.language}</td>
                    <td className="px-4 py-2.5 font-bold text-blue-600 dark:text-blue-400">{h.netWpm} WPM</td>
                    <td className="px-4 py-2.5 font-bold text-emerald-600 dark:text-emerald-400">{h.accuracy}%</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        h.passed ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      }`}>
                        {h.passed ? 'Qualified' : 'Practiced'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Structured FAQs */}
      <section id="daily-challenge-faqs" className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Frequently Asked Questions
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Daily Typing Challenge Guidelines
          </h2>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 pt-2">
          {FAQS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div key={index} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between text-left text-sm font-bold text-slate-900 dark:text-white cursor-pointer gap-4"
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default DailyChallengePage;
