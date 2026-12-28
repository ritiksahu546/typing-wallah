import React, { useState, useEffect, useMemo } from 'react';
import { ActivePage, ExamId, LeaderboardItem, UserProfile } from '../types';
import { StorageService } from '../services/storageService';
import { getFirebaseDb, withFirestoreTimeout } from '../services/firebase';
import { LEADERBOARD_SCORING_GUIDE } from '../data/examSeoGuides';
import { EXAM_SPEED_BENCHMARKS } from '../data/seoContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  Trophy,
  Info,
  Sparkles,
  Play,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  Award,
  Calendar
} from 'lucide-react';

interface LeaderboardPageProps {
  user: UserProfile;
  onStartTest: (examId?: ExamId, lang?: 'english' | 'hindi') => void;
  onNavigate: (page: ActivePage) => void;
}

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({
  user,
  onStartTest,
  onNavigate
}) => {
  const [languageFilter, setLanguageFilter] = useState<'all' | 'english' | 'hindi'>('all');
  const [examFilter, setExamFilter] = useState<string>('all');
  const [timeframeFilter, setTimeframeFilter] = useState<'all' | 'week' | 'today'>('all');
  const [firestoreLeaderboard, setFirestoreLeaderboard] = useState<LeaderboardItem[]>([]);
  const [isLoadingFirestore, setIsLoadingFirestore] = useState<boolean>(false);

  const fetchOnlineScores = async () => {
    try {
      setIsLoadingFirestore(true);
      const [db, { collection, query, orderBy, limit, getDocs }] = await Promise.all([
        getFirebaseDb(),
        import('firebase/firestore/lite')
      ]);
      const q = query(collection(db, 'leaderboard'), orderBy('netWpm', 'desc'), limit(50));
      const querySnapshot = await withFirestoreTimeout(getDocs(q), 2500);

      const onlineItems: LeaderboardItem[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const netWpm = Number(data.netWpm) || 0;
        const accuracy = Number(data.accuracy) || 0;
        // Validate realistic bounds
        if (netWpm <= 0 || netWpm > 250 || accuracy < 0 || accuracy > 100) return;

        const isMe = Boolean(user.id && data.userId === user.id);
        // Req 11: Only accept explicitly server-verified leaderboard scores as global rankings.
        const isVerified = Boolean(data.serverVerified === true || data.verified === true);
        if (!isVerified) return;
        const timestamp = Number(data.timestamp) || (data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now());

        onlineItems.push({
          id: 'fs_' + docSnap.id,
          userId: data.userId,
          rank: 0,
          username: isMe ? `${data.username || user.name} (You)` : data.username || 'Aspirant',
          wpm: data.grossWpm || netWpm,
          netWpm,
          accuracy,
          examName: data.exam || data.examId || 'General Practice',
          language: data.language === 'hindi' ? 'hindi' : 'english',
          date: data.date || 'Recent',
          isCurrentUser: isMe,
          avatarSeed: (data.username || 'A').slice(0, 2).toUpperCase(),
          isVerified,
          timestamp,
          challengeDate: typeof data.challengeDate === 'string' ? data.challengeDate : undefined
        });
      });

      setFirestoreLeaderboard(onlineItems);
    } catch {
      // Operating in offline / local mode seamlessly
    } finally {
      setIsLoadingFirestore(false);
    }
  };

  useEffect(() => {
    fetchOnlineScores();
  }, [user.id]);

  // Validated local user test records
  const userHistory = useMemo(() => StorageService.getTestHistory(), [user.id]);

  const filterMatches = (item: LeaderboardItem) => {
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const oneWeekMs = 7 * oneDayMs;
    if (languageFilter !== 'all' && item.language !== languageFilter) return false;
    if (examFilter !== 'all' && !item.examName.toLowerCase().includes(examFilter.toLowerCase())) return false;
    if (timeframeFilter === 'today' && item.timestamp && now - item.timestamp > oneDayMs) return false;
    if (timeframeFilter === 'week' && item.timestamp && now - item.timestamp > oneWeekMs) return false;
    return true;
  };

  // Verified global rankings ONLY (never include local or unverified records)
  const combined = useMemo(() => {
    const bestMap = new Map<string, LeaderboardItem>();
    firestoreLeaderboard
      .filter((item) => item.isVerified)
      .forEach((item) => {
        const key = `${item.userId || item.username}_${item.examName}_${item.language}`;
        const existing = bestMap.get(key);
        if (!existing || item.netWpm > existing.netWpm) {
          bestMap.set(key, item);
        }
      });

    return Array.from(bestMap.values())
      .filter(filterMatches)
      .sort((a, b) => b.netWpm - a.netWpm || b.accuracy - a.accuracy)
      .map((item, index) => ({
        ...item,
        rank: index + 1
      }));
  }, [firestoreLeaderboard, languageFilter, examFilter, timeframeFilter]);

  // Separate unverified device-local personal bests (NOT globally ranked)
  const localPracticeEntries = useMemo(() => {
    const bestMap = new Map<string, LeaderboardItem>();
    userHistory
      .filter((t) => t.metrics.netWpm > 0 && t.metrics.netWpm <= 250)
      .forEach((t) => {
        const item: LeaderboardItem = {
          id: 'local_' + t.id,
          userId: user.id,
          rank: 0,
          username: `${user.name} (You)`,
          wpm: t.metrics.grossWpm,
          netWpm: t.metrics.netWpm,
          accuracy: t.metrics.accuracy,
          examName: t.examName,
          language: t.language,
          date: new Date(t.timestamp).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          }),
          isCurrentUser: true,
          avatarSeed: user.avatarSeed || 'GA',
          isVerified: false,
          timestamp: t.timestamp
        };
        const key = `${item.examName}_${item.language}`;
        const existing = bestMap.get(key);
        if (!existing || item.netWpm > existing.netWpm) {
          bestMap.set(key, item);
        }
      });

    return Array.from(bestMap.values())
      .filter(filterMatches)
      .sort((a, b) => b.netWpm - a.netWpm || b.accuracy - a.accuracy);
  }, [userHistory, user.id, user.name, user.avatarSeed, languageFilter, examFilter, timeframeFilter]);

  const userBestRecord = useMemo(() => {
    const list = userHistory.filter((t) => t.metrics.netWpm > 0);
    if (list.length === 0) return null;
    const top = list.reduce((prev, curr) => (curr.metrics.netWpm > prev.metrics.netWpm ? curr : prev), list[0]);
    return {
      netWpm: top.metrics.netWpm,
      accuracy: top.metrics.accuracy,
      examName: top.examName,
      language: top.language
    };
  }, [userHistory]);

  const userRank = useMemo(() => {
    const found = combined.find((i) => i.isCurrentUser && i.isVerified);
    return found ? found.rank : 0;
  }, [combined]);

  const todayIst = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const dailyEntries = firestoreLeaderboard
    .filter((i) => i.isVerified && i.challengeDate === todayIst)
    .sort((a, b) => b.netWpm - a.netWpm || b.accuracy - a.accuracy)
    .slice(0, 10);

  return (
    <div id="leaderboard-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Leaderboard' }
        ]}
        onNavigate={onNavigate}
      />
      {/* Hero Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-4 border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-amber-400/20 text-amber-200 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 text-amber-300" />
            <span>Aspirants Leaderboard</span>
          </div>

          <button
            type="button"
            onClick={fetchOnlineScores}
            disabled={isLoadingFirestore}
            className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 text-xs font-bold transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFirestore ? 'animate-spin' : ''}`} />
            <span>{isLoadingFirestore ? 'Syncing...' : 'Refresh Scores'}</span>
          </button>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
          Aspirants Leaderboard
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Track your completed typing test scores across MP CPCT, SSC, RRB, and High Court test categories alongside available public entries. No fabricated or simulated profiles are shown.
        </p>

        <div className="bg-white/5 border border-white/15 rounded-2xl p-3.5 text-xs text-white/90 flex items-start space-x-2.5 max-w-2xl">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p>
            <strong>Verification Policy:</strong> Global rankings display <strong>only server-verified scores</strong> validated through Typing Wallah&apos;s backend telemetry endpoint. Unverified local device attempts are never mixed into global rankings and appear separately below for your personal tracking.
          </p>
        </div>
      </div>

      {/* Daily Competition — same passage for everyone today, guest free to play */}
      <section id="daily-competition" className="bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-3xl p-6 sm:p-8 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black">🏆 Daily Competition — {todayIst}</h2>
            <p className="text-sm text-white/90">Sabke liye aaj ka ek hi passage. Guest bilkul free khelo; ranking me sirf server-verified score aayega (sign-in karke test do). Koi fake entry nahi.</p>
          </div>
          <button type="button" onClick={() => onNavigate('daily-challenge')} className="px-5 py-2.5 rounded-xl bg-white text-orange-700 font-black text-sm cursor-pointer">Aaj ka Challenge Khelo →</button>
        </div>
        {dailyEntries.length === 0 ? (
          <p className="text-sm bg-white/15 rounded-xl p-3">Aaj abhi koi server-verified entry nahi hai — pehle verified score wale tum ban sakte ho.</p>
        ) : (
          <ol className="space-y-1.5 text-sm">
            {dailyEntries.map((i, idx) => (
              <li key={i.id} className="flex justify-between bg-white/15 rounded-lg px-3 py-2">
                <span>#{idx + 1} {i.username} · {i.language}</span>
                <strong>{i.netWpm} Net WPM · {i.accuracy}%</strong>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Personal Best Record Card */}
      {userBestRecord && (
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-3xl p-6 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold tracking-wider text-blue-200">
                  Your Personal Best Record
                </span>
                {userRank > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs">
                    Current Rank #{userRank}
                  </span>
                )}
              </div>
              <div className="text-sm font-semibold text-white/90 mt-0.5">
                {userBestRecord.examName} · <strong className="text-white font-mono text-base">{userBestRecord.netWpm} Net WPM</strong> ({userBestRecord.accuracy}% Accuracy)
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onStartTest(undefined, userBestRecord.language)}
            className="px-5 py-2.5 rounded-xl bg-white text-blue-900 font-bold text-xs hover:bg-blue-50 transition-colors shadow-sm shrink-0 cursor-pointer"
          >
            Improve Your Speed →
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Language Filter */}
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold w-full sm:w-auto">
            {(['all', 'english', 'hindi'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguageFilter(lang)}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg capitalize transition-all cursor-pointer ${
                  languageFilter === lang
                    ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {lang === 'all' ? 'All Languages' : `${lang} Medium`}
              </button>
            ))}
          </div>

          {/* Timeframe Filter */}
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold w-full sm:w-auto">
            {[
              { id: 'all', label: 'All-Time' },
              { id: 'week', label: 'This Week' },
              { id: 'today', label: 'Today' }
            ].map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTimeframeFilter(tf.id as any)}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg capitalize transition-all cursor-pointer ${
                  timeframeFilter === tf.id
                    ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        {/* Exam Filter Dropdown */}
        <div className="flex items-center space-x-2 w-full lg:w-auto justify-end">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Filter Exam:</span>
          <select
            value={examFilter}
            onChange={(e) => setExamFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-blue-600"
          >
            <option value="all">All Exams Combined</option>
            <option value="CPCT">MP CPCT</option>
            <option value="SSC">SSC CHSL / DEST</option>
            <option value="RRB">RRB NTPC</option>
            <option value="Delhi">Delhi Police HCM</option>
            <option value="Court">High Court / Supreme Court</option>
            <option value="UPSSSC">UPSSSC / BSSC</option>
          </select>
        </div>
      </div>

      {/* Leaderboard Table or Honest Empty State */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs overflow-hidden">
        {combined.length === 0 ? (
          <div className="text-center py-12 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
              <Trophy className="w-7 h-7" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                No Server-Verified Global Entries Yet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Unverified and local practice attempts are intentionally excluded from global rankings. Sign in and complete an official-duration test when server verification is active to compete globally.
              </p>
            </div>
            <div className="pt-1 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onStartTest(undefined, 'english')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Take English Typing Test</span>
              </button>
              <button
                type="button"
                onClick={() => onStartTest(undefined, 'hindi')}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Take Hindi Typing Test</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[11px]">
                  <th className="pb-3 text-center w-16">Rank</th>
                  <th className="pb-3">Aspirant Name</th>
                  <th className="pb-3">Net WPM</th>
                  <th className="pb-3">Accuracy</th>
                  <th className="pb-3">Exam Category</th>
                  <th className="pb-3">Medium</th>
                  <th className="pb-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {combined.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      item.isCurrentUser
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 font-bold'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-4 text-center">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-md font-black text-xs ${
                        item.rank === 1
                          ? 'bg-amber-400 text-slate-950'
                          : item.rank === 2
                          ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100'
                          : item.rank === 3
                          ? 'bg-amber-700/20 text-amber-800 dark:text-amber-300'
                          : 'text-slate-500'
                      }`}>
                        #{item.rank}
                      </span>
                    </td>

                    <td className="py-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                          item.isCurrentUser ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}>
                          {item.avatarSeed || 'A'}
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100 flex flex-wrap items-center gap-1.5">
                          <span>{item.username}</span>
                          {item.isVerified ? (
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold"
                              title="Verified Keystroke Telemetry"
                            >
                              <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              <span>Verified</span>
                            </span>
                          ) : item.id.startsWith('local_') ? (
                            <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] font-bold uppercase tracking-wide">
                              Saved Locally
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>

                    <td className="py-4 font-black text-blue-700 dark:text-blue-400 text-base tabular-nums">
                      {item.netWpm}
                    </td>

                    <td className="py-4 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {item.accuracy}%
                    </td>

                    <td className="py-4 font-semibold text-slate-800 dark:text-slate-200">
                      {item.examName}
                    </td>

                    <td className="py-4 capitalize text-slate-600 dark:text-slate-400">
                      {item.language}
                    </td>

                    <td className="py-4 text-right text-slate-400 text-xs">
                      {item.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Separated Device-Local Practice Bests (Never Ranked Globally) */}
      {localPracticeEntries.length > 0 && (
        <section
          id="leaderboard-local-practice-section"
          className="bg-slate-50 dark:bg-slate-900/70 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Your Local Practice Bests (Device Only)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Unverified practice attempts stored privately in your browser — excluded from global rankings.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold uppercase tracking-wider">
              Not Globally Ranked
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase text-[11px]">
                  <th className="pb-2.5">Exam Category</th>
                  <th className="pb-2.5">Medium</th>
                  <th className="pb-2.5">Best Net WPM</th>
                  <th className="pb-2.5">Accuracy</th>
                  <th className="pb-2.5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {localPracticeEntries.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 font-semibold text-slate-900 dark:text-white">{item.examName}</td>
                    <td className="py-3 capitalize text-slate-600 dark:text-slate-400">{item.language}</td>
                    <td className="py-3 font-bold text-blue-600 dark:text-blue-400 tabular-nums">{item.netWpm} WPM</td>
                    <td className="py-3 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{item.accuracy}%</td>
                    <td className="py-3 text-right text-slate-400 text-xs">{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {/* Scoring Formulas & Official Qualifying Speed Benchmarks */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {LEADERBOARD_SCORING_GUIDE.heading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {LEADERBOARD_SCORING_GUIDE.intro}
          </p>
        </div>

        <ul className="space-y-2.5">
          {LEADERBOARD_SCORING_GUIDE.formulaBullets.map((item, idx) => (
            <li key={idx} className="flex items-start space-x-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[11px] tracking-wider">
                <th className="py-3 px-4 font-bold">Exam</th>
                <th className="py-3 px-4 font-bold">Duration</th>
                <th className="py-3 px-4 font-bold">English Cutoff</th>
                <th className="py-3 px-4 font-bold">Hindi Cutoff</th>
                <th className="py-3 px-4 font-bold">Error Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {EXAM_SPEED_BENCHMARKS.slice(0, 7).map((row) => (
                <tr key={row.examId}>
                  <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{row.examName}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap">{row.durationLabel}</td>
                  <td className="py-2.5 px-4 font-semibold text-blue-700 dark:text-blue-400">{row.englishTarget}</td>
                  <td className="py-2.5 px-4 font-semibold text-amber-700 dark:text-amber-400">{row.hindiTarget}</td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{row.errorRule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {LEADERBOARD_SCORING_GUIDE.policyParagraph}
        </p>
      </section>
    </div>
  );
};
