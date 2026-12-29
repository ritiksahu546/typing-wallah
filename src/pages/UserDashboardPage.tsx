import React, { useState, useEffect, useMemo } from 'react';
import { PageHead } from '../components/PageHead';
import {
  ActivePage,
  ExamId,
  HindiKeyboardLayout,
  SessionDiagnostics,
  UserProfile,
  UserStatsSummary
} from '../types';
import { StorageService } from '../services/storageService';
import { EXAMS_DATA } from '../data/exams';
import { getExamErrorLimitLabel } from '../data/examNativeLabels';
import { useAuth } from '../context/AuthContext';
import { SITE_BASE_URL } from '../config/siteConfig';
import { getTodayDateString } from '../utils/dailyChallenge';
import { buildMistakePracticeText } from '../engine/typingDiagnostics';
import { buildUserPastedPassage } from '../utils/customPassage';
import { TypingCoachPanel } from '../components/TypingCoachPanel';
import { ResumePracticeDraft } from '../types';
import {
  Trophy,
  Zap,
  Target,
  Clock,
  RotateCcw,
  CheckCircle2,
  User,
  LogOut,
  Play,
  TrendingUp,
  Sparkles,
  Copy,
  Check,
  Gift,
  Languages,
  Flame,
  Calendar,
  AlertTriangle,
  ArrowRight,
  Activity,
  Layers,
  Award
} from 'lucide-react';

interface UserDashboardPageProps {
  user: UserProfile;
  onOpenAuth: () => void;
  onUserLogout: () => void;
  onStartTest: (
    examId?: ExamId,
    lang?: 'english' | 'hindi',
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string
  ) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const UserDashboardPage: React.FC<UserDashboardPageProps> = ({
  user,
  onOpenAuth,
  onUserLogout,
  onStartTest,
  onNavigate
}) => {
  const { updateTargetExam } = useAuth();
  const [stats, setStats] = useState<UserStatsSummary>({
    bestWpm: 0,
    avgWpm: 0,
    avgAccuracy: 0,
    totalTests: 0,
    totalPracticeTimeSeconds: 0,
    recentTests: []
  });
  const [copiedReferral, setCopiedReferral] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      if (user.isLoggedIn && user.id && !user.id.startsWith('guest_')) {
        try {
          await StorageService.fetchCloudUserHistory(user.id);
        } catch (e) {
          console.warn('Dashboard cloud stats note:', e);
        }
      }
      setStats(StorageService.getUserStats());
    };
    loadStats();
  }, [user.id, user.isLoggedIn]);

  const formatPracticeTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    if (mins < 60) return `${mins} Mins`;
    const hrs = (mins / 60).toFixed(1);
    return `${hrs} Hours`;
  };

  const languageStats = useMemo(() => {
    const history = StorageService.getTestHistory();
    const eng = history.filter((t) => t.language === 'english');
    const hin = history.filter((t) => t.language === 'hindi');

    const summarize = (list: typeof history) => {
      if (list.length === 0) return { count: 0, bestWpm: 0, avgWpm: 0, avgAcc: 0 };
      const bestWpm = Math.max(...list.map((t) => t.metrics.netWpm));
      const avgWpm = Math.round(list.reduce((s, t) => s + t.metrics.netWpm, 0) / list.length);
      const avgAcc = Number(
        (list.reduce((s, t) => s + t.metrics.accuracy, 0) / list.length).toFixed(1)
      );
      return { count: list.length, bestWpm, avgWpm, avgAcc };
    };

    return {
      english: summarize(eng),
      hindi: summarize(hin)
    };
  }, [stats]);

  const referralState = useMemo(() => StorageService.getReferralState(), [user.id]);

  const handleCopyReferral = () => {
    const url = `${SITE_BASE_URL}/?ref=${referralState.myReferralCode}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2500);
  };

  const targetExamInfo = EXAMS_DATA[user.targetExam];

  const [latestDiagnostics, setLatestDiagnostics] = useState<SessionDiagnostics | null>(null);
  const [resumeDraft, setResumeDraft] = useState<ResumePracticeDraft | null>(null);

  useEffect(() => {
    setLatestDiagnostics(StorageService.getLatestDiagnostics());
    setResumeDraft(StorageService.getResumeDraft());
  }, []);

  const challengeState = useMemo(() => StorageService.getDailyChallengeState(), []);
  const todayStr = useMemo(() => getTodayDateString(), []);
  const todayChallengeDone = useMemo(() => {
    return challengeState.history.some((h) => h.date === todayStr);
  }, [challengeState, todayStr]);

  const targetWpm = targetExamInfo?.qualifyingEnglishWpm || 35;

  const readiness = useMemo(() => {
    const best = stats.bestWpm;
    const avg = stats.avgWpm;
    const acc = stats.avgAccuracy;
    const speedRatio = Math.min(1.2, best / targetWpm);
    const avgRatio = Math.min(1.0, (avg || 0) / targetWpm);
    const accRatio = Math.min(1.0, (acc || 80) / 95);
    const score = Math.max(0, Math.min(100, Math.round((speedRatio * 0.5 + avgRatio * 0.25 + accRatio * 0.25) * 100)));
    const gapWpm = Math.max(0, targetWpm - best);

    let status: 'ready' | 'near' | 'developing' | 'beginner' = 'beginner';
    let label = 'Foundation Stage';
    let badgeColor = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300';

    if (best >= targetWpm && (acc >= 90 || acc === 0)) {
      status = 'ready';
      label = 'Exam Benchmark Qualified';
      badgeColor = 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300';
    } else if (score >= 80 || gapWpm <= 5) {
      status = 'near';
      label = 'Near Qualifying Cutoff';
      badgeColor = 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-300';
    } else if (score >= 50) {
      status = 'developing';
      label = 'Developing Speed';
      badgeColor = 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border-blue-300';
    }

    return { score, gapWpm, status, label, badgeColor, targetWpm };
  }, [stats, targetWpm]);

  // Handle 1-click mistake drill launch
  const handleStartMistakeDrill = () => {
    if (!latestDiagnostics || latestDiagnostics.weakWords.length === 0) return;
    const drillText = buildMistakePracticeText(latestDiagnostics.weakWords);
    if (!drillText) return;
    try {
      const passage = buildUserPastedPassage({
        text: drillText,
        language: latestDiagnostics.weakWords.some((w) => /[\u0900-\u097F]/.test(w)) ? 'hindi' : 'english',
        title: 'Weak Words Mistake Drill'
      });
      StorageService.saveUserPastedPassage(passage);
      onStartTest(undefined, passage.language, 300, undefined, passage.id);
    } catch (e) {
      console.warn('Failed to start mistake drill:', e);
    }
  };

  const trendPoints = useMemo(() => {
    const list = [...stats.recentTests].reverse().slice(-10);
    if (list.length === 0) return [];
    return list.map((t, idx) => ({
      index: idx + 1,
      netWpm: t.metrics.netWpm,
      grossWpm: t.metrics.grossWpm,
      accuracy: t.metrics.accuracy,
      exam: t.examName,
      date: new Date(t.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    }));
  }, [stats.recentTests]);

  return (
    <div id="user-dashboard-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <PageHead title="My progress" crumb="My progress" desc="Track your practice history, course progress and weak keys." onNavigate={onNavigate} />
      {/* Profile Overview Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500 shadow-md"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-md">
              {user.avatarSeed}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">{user.name}</h2>
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800">
                {user.isLoggedIn ? 'Registered Candidate' : 'Guest Mode'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{user.email}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-2">
              <label className="inline-flex items-center gap-1.5">
                <span>Target Exam:</span>
                <select
                  aria-label="Select Target Exam"
                  value={user.targetExam}
                  onChange={(e) => updateTargetExam(e.target.value as ExamId)}
                  className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-slate-200 text-xs focus:outline-hidden focus:border-blue-500"
                >
                  {Object.values(EXAMS_DATA).map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </label>
              <span>•</span>
              <span>Joined: {user.joinedDate}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.isLoggedIn ? (
            <button
              id="dashboard-logout-btn"
              type="button"
              onClick={onUserLogout}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center space-x-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              id="dashboard-login-btn"
              type="button"
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center space-x-1.5"
            >
              <User className="w-3.5 h-3.5" />
              <span>Login / Create Account</span>
            </button>
          )}

          <button
            id="dashboard-start-practice-btn"
            type="button"
            onClick={() => onStartTest(user.targetExam, 'english', 600)}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center space-x-1.5 transition-transform hover:scale-105"
          >
            <Play className="w-3.5 h-3.5 fill-current text-amber-300" />
            <span>Practice Target Exam</span>
          </button>
        </div>
      </div>

      {/* V15 Personalized Typing Coach, Error Heatmap, Daily Goals, 30-Day Plan & Resume Practice */}
      <TypingCoachPanel
        history={stats.recentTests}
        latestDiagnostics={latestDiagnostics}
        resumeDraft={resumeDraft}
        onResumeDraft={(draft) => {
          try {
            window.sessionStorage.setItem('tw_resume_draft', '1');
          } catch {
            // Non-fatal
          }
          onStartTest(draft.examId, draft.language, draft.durationSeconds, draft.layout, draft.passageId);
        }}
        onDiscardDraft={() => {
          StorageService.clearResumeDraft();
          setResumeDraft(null);
        }}
        onStartMistakeDrill={handleStartMistakeDrill}
      />

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Best WPM */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-amber-500 mb-2">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">
            {stats.bestWpm}
          </div>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
            Personal Best WPM
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Top Net Speed</div>
        </div>

        {/* Avg WPM */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-blue-600 dark:text-blue-400 mb-2">
            <Zap className="w-5 h-5" />
          </div>
          <div className="text-3xl font-black text-blue-700 dark:text-blue-400 tabular-nums">
            {stats.avgWpm}
          </div>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
            Average Speed
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">All sessions</div>
        </div>

        {/* Avg Accuracy */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-2">
            <Target className="w-5 h-5" />
          </div>
          <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {stats.avgAccuracy}%
          </div>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
            Average Accuracy
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Benchmark: ≥ 90%</div>
        </div>

        {/* Tests Attempted */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-2">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div className="text-3xl font-black text-slate-800 dark:text-white tabular-nums">
            {stats.totalTests}
          </div>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
            Tests Attempted
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Simulated Mocks</div>
        </div>

        {/* Total Practice Time */}
        <div className="col-span-2 lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-purple-600 dark:text-purple-400 mb-2">
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-3xl font-black text-slate-800 dark:text-white tabular-nums">
            {formatPracticeTime(stats.totalPracticeTimeSeconds)}
          </div>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
            Practice Time
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Active keyboard hours</div>
        </div>
      </div>

      {/* Language-Wise Breakdown & Referral Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Languages className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Language-Wise Performance Breakdown
              </h3>
            </div>
            <span className="text-xs text-slate-400">English vs. Hindi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase">
                  English Typing
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {languageStats.english.count} Tests
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div>
                  <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                    {languageStats.english.bestWpm}
                  </div>
                  <div className="text-[10px] text-slate-500">Best WPM</div>
                </div>
                <div>
                  <div className="text-lg font-black text-blue-600 dark:text-blue-400 tabular-nums">
                    {languageStats.english.avgWpm}
                  </div>
                  <div className="text-[10px] text-slate-500">Avg WPM</div>
                </div>
                <div>
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {languageStats.english.avgAcc}%
                  </div>
                  <div className="text-[10px] text-slate-500">Avg Acc</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase">
                  Hindi Typing (Mangal)
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {languageStats.hindi.count} Tests
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div>
                  <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                    {languageStats.hindi.bestWpm}
                  </div>
                  <div className="text-[10px] text-slate-500">Best WPM</div>
                </div>
                <div>
                  <div className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums">
                    {languageStats.hindi.avgWpm}
                  </div>
                  <div className="text-[10px] text-slate-500">Avg WPM</div>
                </div>
                <div>
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {languageStats.hindi.avgAcc}%
                  </div>
                  <div className="text-[10px] text-slate-500">Avg Acc</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Referral & Invite Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <Gift className="w-5 h-5" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Invite Candidates
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('referrals')}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Full Details
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Share your personal invite code with fellow exam aspirants.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">Your Referral Code</div>
              <div className="font-mono font-black text-sm text-slate-900 dark:text-white">
                {referralState.myReferralCode}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyReferral}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1"
            >
              {copiedReferral ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedReferral ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1. Target Exam Readiness Score & Meter */}
      {targetExamInfo && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Target Exam Readiness: {targetExamInfo.name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Qualifying speed requirement: <strong>{targetWpm} Net WPM</strong> {targetExamInfo.keyDepressionsTarget ? `(${targetExamInfo.keyDepressionsTarget.toLocaleString()} KDPH)` : ''} · Max error limit: <strong>{getExamErrorLimitLabel(targetExamInfo)}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${readiness.badgeColor}`}>
                {readiness.label} ({readiness.score}%)
              </span>
            </div>
          </div>

          {/* Visual Readiness Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>Overall Readiness Index</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">{readiness.score} / 100</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  readiness.status === 'ready'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    : readiness.status === 'near'
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-500'
                }`}
                style={{ width: `${Math.max(4, readiness.score)}%` }}
              />
            </div>
          </div>

          {/* Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[11px]">Exam Cutoff</span>
              <strong className="text-slate-900 dark:text-white text-base font-black tabular-nums">
                {targetWpm} WPM
              </strong>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[11px]">Your Best WPM</span>
              <strong className="text-blue-600 dark:text-blue-400 text-base font-black tabular-nums">
                {stats.bestWpm} WPM
              </strong>
              <span className="text-[10px] block mt-0.5 text-slate-500">
                {readiness.gapWpm === 0 ? '✓ Cutoff met' : `-${readiness.gapWpm} WPM gap`}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[11px]">Average Speed</span>
              <strong className="text-indigo-600 dark:text-indigo-400 text-base font-black tabular-nums">
                {stats.avgWpm} WPM
              </strong>
              <span className="text-[10px] block mt-0.5 text-slate-500">
                {stats.totalTests} tests recorded
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[11px]">Accuracy Level</span>
              <strong className="text-emerald-600 dark:text-emerald-400 text-base font-black tabular-nums">
                {stats.avgAccuracy}%
              </strong>
              <span className="text-[10px] block mt-0.5 text-slate-500">
                Target: ≥ 90%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Daily Challenge Streak Card */}
      <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 dark:from-amber-950/30 dark:via-orange-950/30 dark:to-red-950/30 border border-amber-300 dark:border-amber-800/60 rounded-3xl p-6 sm:p-7 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
            <Flame className="w-8 h-8 fill-current text-white animate-pulse" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Daily Challenge Streak: {challengeState.currentStreak} Day{challengeState.currentStreak === 1 ? '' : 's'}
              </h3>
              {challengeState.bestStreak > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-[11px] font-bold border border-amber-300">
                  Best: {challengeState.bestStreak}d
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {todayChallengeDone
                ? 'Great job! You have already completed today\'s challenge and preserved your daily streak.'
                : 'Today\'s 5-minute curated exam challenge is ready. Complete it today to maintain your daily streak!'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('daily-challenge')}
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
        >
          <span>{todayChallengeDone ? 'View Daily Leaderboard' : 'Take Daily Challenge →'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 3. Performance Trends Chart & Weak Keys Diagnostics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SVG Speed Trends Progression Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                WPM Speed Progression
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              {trendPoints.length > 0 ? `Last ${trendPoints.length} Sessions` : 'No Sessions'}
            </span>
          </div>

          {trendPoints.length < 2 ? (
            <div className="py-12 text-center text-xs text-slate-400 space-y-2">
              <TrendingUp className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
              <p>Complete at least 2 tests to visualize your WPM speed progression chart.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-blue-600 inline-block" /> Net WPM
                </span>
                <span className="flex items-center gap-1.5 text-rose-500">
                  <span className="w-3 border-t border-dashed border-rose-500 inline-block" /> {targetWpm} WPM Cutoff
                </span>
              </div>

              <div className="w-full overflow-x-auto">
                <svg viewBox="0 0 500 150" className="w-full h-40">
                  {(() => {
                    const maxW = Math.max(50, targetWpm + 10, ...trendPoints.map((p) => p.netWpm));
                    const padL = 35;
                    const padR = 20;
                    const padT = 20;
                    const padB = 25;
                    const chartW = 500 - padL - padR;
                    const chartH = 150 - padT - padB;

                    const getY = (val: number) => padT + (1 - val / maxW) * chartH;
                    const getX = (idx: number) =>
                      padL + (idx / Math.max(1, trendPoints.length - 1)) * chartW;

                    const pointsStr = trendPoints
                      .map((p, idx) => `${getX(idx)},${getY(p.netWpm)}`)
                      .join(' ');

                    const cutoffY = getY(targetWpm);

                    return (
                      <>
                        {/* Horizontal grid lines */}
                        <line x1={padL} y1={padT} x2={500 - padR} y2={padT} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <line x1={padL} y1={getY(maxW / 2)} x2={500 - padR} y2={getY(maxW / 2)} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <line x1={padL} y1={padT + chartH} x2={500 - padR} y2={padT + chartH} stroke="#cbd5e1" />

                        {/* Cutoff Reference Line */}
                        <line
                          x1={padL}
                          y1={cutoffY}
                          x2={500 - padR}
                          y2={cutoffY}
                          stroke="#f43f5e"
                          strokeDasharray="4 4"
                          strokeWidth="1.5"
                        />

                        {/* Trend Polyline */}
                        <polyline
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={pointsStr}
                        />

                        {/* Data dots & labels */}
                        {trendPoints.map((p, idx) => {
                          const cx = getX(idx);
                          const cy = getY(p.netWpm);
                          return (
                            <g key={idx}>
                              <circle cx={cx} cy={cy} r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                              <text
                                x={cx}
                                y={cy - 8}
                                textAnchor="middle"
                                className="text-[10px] fill-slate-700 dark:fill-slate-300 font-bold"
                              >
                                {p.netWpm}
                              </text>
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* 4. Aggregated Weak Keys & Error Diagnostics Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Targeted Error Diagnostics
                </h3>
              </div>
              <span className="text-xs text-slate-400">Keystroke Precision</span>
            </div>

            {latestDiagnostics && (latestDiagnostics.weakKeys.length > 0 || latestDiagnostics.weakWords.length > 0) ? (
              <div className="space-y-3">
                {latestDiagnostics.weakKeys.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-slate-500">Problematic Keystrokes:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {latestDiagnostics.weakKeys.slice(0, 8).map((wk) => (
                        <span
                          key={wk.key}
                          className="px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs font-bold font-mono"
                        >
                          {wk.displayKey} ({Math.round(wk.missRate)}% miss)
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {latestDiagnostics.weakWords.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-slate-500">Frequent Mistake Words:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {latestDiagnostics.weakWords.slice(0, 6).map((word, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900 text-xs font-medium"
                        >
                          {word}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400 space-y-1">
                <Layers className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
                <p>No recent error patterns logged.</p>
                <p className="text-[11px] text-slate-500">Complete any test to see your weak keys and 1-click mistake drill.</p>
              </div>
            )}
          </div>

          {latestDiagnostics && latestDiagnostics.weakWords.length > 0 && (
            <button
              type="button"
              onClick={handleStartMistakeDrill}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch 1-Click Mistake Drill ({latestDiagnostics.weakWords.length} Words)</span>
            </button>
          )}
        </div>
      </div>

      {/* Recent Tests Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Recent Test Attempts
          </h3>
          <span className="text-xs text-slate-400">
            Showing last {stats.recentTests.length} recorded tests
          </span>
        </div>

        {stats.recentTests.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">No test attempts recorded yet.</p>
            <p className="text-xs text-slate-400">Complete your first typing test to start logging your WPM trends.</p>
            <button
              type="button"
              onClick={() => onStartTest(undefined, 'english', 300)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs inline-flex items-center space-x-1"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start 5-Min Test Now</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[11px]">
                  <th className="pb-3">Exam / Passage</th>
                  <th className="pb-3">Language</th>
                  <th className="pb-3">Net WPM</th>
                  <th className="pb-3">Gross WPM</th>
                  <th className="pb-3">Accuracy</th>
                  <th className="pb-3">Duration</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats.recentTests.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 font-semibold text-slate-800 dark:text-slate-200">
                      <div>{t.examName}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-xs">{t.passageTitle}</div>
                    </td>
                    <td className="py-3 capitalize text-slate-600 dark:text-slate-300">
                      {t.language}
                    </td>
                    <td className="py-3 font-black text-blue-700 dark:text-blue-400 tabular-nums">
                      {t.metrics.netWpm}
                    </td>
                    <td className="py-3 font-bold text-slate-600 dark:text-slate-400 tabular-nums">
                      {t.metrics.grossWpm}
                    </td>
                    <td className="py-3 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {t.metrics.accuracy}%
                    </td>
                    <td className="py-3 text-slate-500 dark:text-slate-400 tabular-nums">
                      {Math.max(1, Math.round(t.durationSeconds / 60))} min
                    </td>
                    <td className="py-3">
                      {t.metrics.isQualified ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                          Qualified
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-bold">
                          Practicing
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
