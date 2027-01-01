import React, { useState, useMemo } from 'react';
import { ExamId, Passage, SessionDiagnostics, TestResultRecord } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { getExamScoringRule } from '../data/examScoringRules';
import { getExamBenchmarkLabel, getExamLanguageLabel } from '../data/examNativeLabels';
import { StorageService } from '../services/storageService';
import { SITE_BASE_URL } from '../config/siteConfig';
import { formatDifficultyLabel, getUpNextPassage } from '../utils/passageRecommendations';
import { isUserPastedPassageId } from '../utils/customPassage';
import { buildFriendChallengeQuery } from '../utils/friendChallenge';
import {
  Trophy,
  CheckCircle2,
  RotateCcw,
  BookOpen,
  Share2,
  Award,
  AlertTriangle,
  Zap,
  Target,
  Key,
  Printer,
  FileCheck,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Info,
  Lock,
  Download,
  Lightbulb,
  Crosshair,
  Activity
} from 'lucide-react';
import { trackEvent } from '../services/analytics';

interface ResultModalProps {
  result: TestResultRecord;
  exam?: any;
  diagnostics?: SessionDiagnostics | null;
  dailyChallengeOutcome?: {
    streak: number;
    streakIncremented: boolean;
    isNewPersonalBest: boolean;
    passed: boolean;
    targetWpm: number;
    recorded?: boolean;
    reason?: string;
  } | null;
  onPracticeMistakes?: (weakWords: string[]) => void;
  onTryAgain?: () => void;
  onRestart?: () => void;
  onPracticeMore?: () => void;
  onNextTest?: () => void;
  onSelectNextPassage?: (passage: Passage) => void;
  onGoToDashboard?: () => void;
  onNavigateHome?: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  result,
  exam: passedExam,
  diagnostics,
  dailyChallengeOutcome = null,
  onPracticeMistakes,
  onTryAgain,
  onRestart,
  onPracticeMore,
  onNextTest,
  onSelectNextPassage,
  onGoToDashboard
}) => {
  const [copied, setCopied] = useState(false);
  const [mistakeFilter, setMistakeFilter] = useState<'all' | 'full' | 'half'>('all');
  const [includeDisplayName, setIncludeDisplayName] = useState(false);
  const [shareDisplayName, setShareDisplayName] = useState('');
  const [downloadedPng, setDownloadedPng] = useState(false);
  const { metrics, examId, examName, language, durationSeconds, passageTitle } = result;

  const exam = passedExam || (examId !== 'general' && EXAMS_DATA[examId as ExamId] ? EXAMS_DATA[examId as ExamId] : null);
  const examRule = useMemo(
    () => getExamScoringRule(examId as ExamId | 'general'),
    [examId]
  );
  const isQualified = !!metrics.isQualified;
  // Practice goal aur official qualification alag rakho: practice
  // mode me target milna official PASS/QUALIFIED nahi hai.
  const isPracticeResult = result.mode !== 'exam';
  const displayLanguage = exam ? getExamLanguageLabel(exam, language) : language;

  const upNext = useMemo(
    () =>
      getUpNextPassage({
        currentPassageId: result.passageId,
        language,
        examId: examId as ExamId | 'general',
        accuracy: metrics.accuracy,
        isQualified
      }),
    [result.passageId, examId, language, isQualified, metrics.accuracy]
  );

  const ruleVerification = metrics.ruleVerification ?? examRule?.overallRuleSource;
  const displayErrorPercent =
    metrics.mistakePercentage !== undefined
      ? metrics.mistakePercentage
      : metrics.errorPercentage !== undefined
        ? metrics.errorPercentage
        : Number((100 - metrics.accuracy).toFixed(2));
  const showKdphBreakdown = Boolean(metrics.usesKdph || examRule?.usesKdph);
  const kdphTarget =
    metrics.kdphTarget ??
    (language === 'hindi' ? examRule?.kdphTargetHindi : examRule?.kdphTargetEnglish);

  // Compare with real previous attempt in history (never fabricate if no prior history exists)
  const previousAttempt = useMemo(() => {
    const history = StorageService.getTestHistory().filter((r) => r.id !== result.id);
    if (history.length === 0) return null;
    const sameLanguage = history.find((r) => r.language === language);
    return sameLanguage || history[0];
  }, [result.id, language]);

  const wpmDelta = previousAttempt ? Number((metrics.netWpm - previousAttempt.metrics.netWpm).toFixed(1)) : null;
  const accDelta = previousAttempt ? Number((metrics.accuracy - previousAttempt.metrics.accuracy).toFixed(1)) : null;

  const formattedDuration = useMemo(() => {
    const mins = Math.floor(durationSeconds / 60);
    const secs = durationSeconds % 60;
    if (mins === 0) return `${secs}s`;
    if (secs === 0) return `${mins} Min`;
    return `${mins}m ${secs}s`;
  }, [durationSeconds]);

  const handleRetry = onTryAgain || onRestart || (() => {});
  const handleMore = onPracticeMore || onNextTest || (() => {});

  const buildShareText = () => {
    // Friend challenge: same daily passage for everyone, score as URL params.
    const shareUrl = `${SITE_BASE_URL}/daily-challenge${buildFriendChallengeQuery(metrics.netWpm, metrics.accuracy)}`;
    const trimmedName = includeDisplayName ? shareDisplayName.trim() : '';
    const prefix = trimmedName ? `${trimmedName} achieved` : 'I achieved';
    const scaled = metrics.scaledScorePercent != null ? ` (${metrics.scaledScorePercent}% scaled score)` : '';
    const status = isQualified ? (isPracticeResult ? ' Practice goal met!' : ' Qualified!') : '';
    return `${prefix} ${metrics.netWpm} Net WPM with ${metrics.accuracy}% accuracy in ${examName} typing test on Typing Wallah!${scaled}${status} Beat my score — practice a free passage every day: ${shareUrl} #TypingWallah #GovtExams`;
  };

  const handleShare = () => {
    trackEvent('scorecard_share', { exam_type: examId, share_channel: 'copy' });
    if (navigator.clipboard) {
      navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleWhatsAppShare = (track = true) => {
    if (track) trackEvent('scorecard_share', { exam_type: examId, share_channel: 'whatsapp' });
    const url = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Native share sheet (mobile): scorecard PNG file + text, WhatsApp included.
  // Falls back to WhatsApp text share where file sharing is unavailable.
  const handleShareCard = async () => {
    trackEvent('scorecard_share', { exam_type: examId, share_channel: 'image' });
    const canvas = buildScorecardCanvas();
    const text = buildShareText();
    if (canvas && typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (blob) {
          const file = new File([blob], `typingwallah-${examId}-${metrics.netWpm}wpm.png`, { type: 'image/png' });
          const nav = navigator as Navigator & {
            canShare?: (data: { files: File[] }) => boolean;
          };
          if (!nav.canShare || nav.canShare({ files: [file] })) {
            await navigator.share({ title: 'Typing Wallah Result', text, files: [file] });
            return;
          }
        }
        await navigator.share({ title: 'Typing Wallah Result', text });
        return;
      } catch {
        // User cancelled the share sheet or sharing failed - do nothing.
        return;
      }
    }
    handleWhatsAppShare(false);
  };

  const buildScorecardCanvas = (): HTMLCanvasElement | null => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, '#0b1f3a');
    bg.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 630);

    // Subtle card container
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(48, 48, 1104, 534);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, 1104, 534);

    // Header
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
    ctx.fillText('TYPING WALLAH • OFFICIAL PRACTICE SCORECARD', 88, 118);

    const safeName = includeDisplayName ? shareDisplayName.trim() : '';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
    ctx.fillText(safeName ? `${safeName} — ${examName}` : `${examName} Typing Result`, 88, 178);

    ctx.fillStyle = '#dbeafe';
    ctx.font = '24px system-ui, -apple-system, sans-serif';
    const subMeta = `${displayLanguage.toUpperCase()} • Duration: ${formattedDuration} • ${isQualified ? (isPracticeResult ? 'PRACTICE GOAL MET' : 'QUALIFIED') : 'NEEDS PRACTICE'}`;
    ctx.fillText(subMeta, 88, 222);

    // Metric boxes
    const cards = [
      { label: 'NET SPEED', value: `${metrics.netWpm} WPM`, color: '#fbbf24' },
      { label: 'GROSS SPEED', value: `${metrics.grossWpm} WPM`, color: '#93c5fd' },
      { label: 'ACCURACY', value: `${metrics.accuracy}%`, color: '#6ee7b7' },
      { label: showKdphBreakdown ? 'KDPH' : 'ERRORS', value: showKdphBreakdown ? String(metrics.kdph ?? 0) : String(metrics.incorrectChars ?? metrics.errors), color: '#f8fafc' }
    ];
    cards.forEach((card, idx) => {
      const x = 88 + idx * 260;
      const y = 278;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(x, y, 236, 170);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.strokeRect(x, y, 236, 170);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
      ctx.fillText(card.label, x + 22, y + 48);
      ctx.fillStyle = card.color;
      ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
      ctx.fillText(card.value, x + 22, y + 118);
    });

    // Footer
    ctx.fillStyle = '#bfdbfe';
    ctx.font = '22px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Full Mistakes: ${metrics.fullMistakes ?? 0}   •   Half Mistakes: ${metrics.halfMistakes ?? 0}   •   Backspaces: ${metrics.backspaceCount}`, 88, 502);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '20px system-ui, -apple-system, sans-serif';
    const todayLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    ctx.fillText(`www.typingwallah.co.in - Free Daily Passage - Beat My Score! - ${todayLabel}`, 88, 548);

    return canvas;
  };

  const handleDownloadScorecardPng = () => {
    const canvas = buildScorecardCanvas();
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `typingwallah-${examId}-${metrics.netWpm}wpm.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadedPng(true);
    setTimeout(() => setDownloadedPng(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredMistakes = useMemo(() => {
    const all = diagnostics?.mistakes ?? [];
    if (mistakeFilter === 'all') return all;
    return all.filter((m) => m.severity === mistakeFilter);
  }, [diagnostics, mistakeFilter]);

  // Precompute inline SVG coordinates for Speed Over Time chart
  const speedChart = useMemo(() => {
    const points = diagnostics?.speedTimeline ?? [];
    if (points.length === 0) return null;
    const width = 640;
    const height = 180;
    const padX = 42;
    const padY = 20;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;
    const maxSec = Math.max(10, ...points.map((p) => p.elapsedSeconds));
    const maxWpm = Math.max(20, ...points.map((p) => Math.max(p.grossWpm, p.netWpm)));
    const scaleX = (sec: number) => (points.length === 1 ? padX + innerW / 2 : padX + (sec / maxSec) * innerW);
    const scaleY = (wpm: number) => padY + innerH - (wpm / maxWpm) * innerH;
    const netPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${scaleX(p.elapsedSeconds).toFixed(1)},${scaleY(p.netWpm).toFixed(1)}`).join(' ');
    const grossPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${scaleX(p.elapsedSeconds).toFixed(1)},${scaleY(p.grossWpm).toFixed(1)}`).join(' ');
    return { width, height, padX, padY, innerW, innerH, maxSec, maxWpm, points, scaleX, scaleY, netPath, grossPath };
  }, [diagnostics]);

  const grade = metrics.grade || (isQualified ? 'A' : 'Unqualified');
  const isCpctResult = examId === 'cpct' && metrics.scaledScorePercent !== undefined;
  const qualifiedBadgeLabel = isPracticeResult
    ? 'Practice Goal Met'
    : metrics.scaledScorePercent != null
      ? `Qualified • ${metrics.scaledScorePercent}% Scaled Score`
      : grade.includes('Scaled')
        ? `Qualified • ${grade}`
        : `Qualified (Grade ${grade})`;

  return (
    <div id="result-dashboard-root" className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-200 print:max-w-none print:shadow-none bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
      {/* Result Hero Header */}
      <div className={`rounded-2xl p-5 sm:p-8 text-white shadow-lg ${
        isQualified
          ? 'bg-emerald-700'
          : 'bg-slate-900'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider bg-white/20 text-white">
                {examName} Evaluation
              </span>
              <span className="text-xs text-white capitalize">
                {displayLanguage} • Time taken: {result.elapsedSeconds != null ? `${result.elapsedSeconds} sec` : formattedDuration} • Test duration: {formattedDuration}
              </span>
              {metrics.scoringFormulaName && (
                <span className="bg-black/20 text-white text-[10px] px-2 py-0.5 rounded-md font-mono">
                  {metrics.scoringFormulaName}
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
              Candidate Score: <span className="text-white underline decoration-amber-300 decoration-2 underline-offset-4">{metrics.netWpm} {isCpctResult ? 'NWPM' : 'Net WPM'}</span>
            </h2>
            <p className="text-xs sm:text-sm text-white">
              Passage: <span className="font-semibold">{passageTitle}</span>
            </p>
          </div>

          {/* Qualification Badge with Grade */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center w-full sm:w-auto min-w-[150px] shrink-0">
            {isQualified ? (
              <div>
                <div className="flex items-center justify-center text-white mb-1">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="text-sm font-black uppercase tracking-wider text-white">
                  {qualifiedBadgeLabel}
                </div>
                <div className="text-[11px] text-white">{isPracticeResult ? 'Practice target reached — not official qualification' : 'Meets Exam Cutoff'}</div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-center text-amber-300 mb-1">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="text-sm font-black uppercase tracking-wider text-amber-200">
                  Needs Practice
                </div>
                <div className="text-[11px] text-white">Below Target Benchmark</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {metrics.isProvisional && (
        <div id="result-provisional-banner" role="note" className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/50 dark:border-amber-700 text-amber-950 dark:text-amber-100 px-4 py-3 text-xs sm:text-sm">
          <strong>Provisional result.</strong>{' '}
          {metrics.provisionalReason || `Speed is scored over a minimum of ${metrics.minimumScoringSeconds ?? 15} seconds so a very short attempt cannot inflate WPM.`}
        </div>
      )}

      {dailyChallengeOutcome && (
        <div
          id="daily-challenge-result-banner"
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            dailyChallengeOutcome.recorded === false
              ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-950 dark:text-rose-100'
              : dailyChallengeOutcome.passed
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100'
                : 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-100'
          }`}
        >
          <div className="space-y-0.5">
            {dailyChallengeOutcome.recorded === false ? (
              <>
                <p className="text-xs font-black uppercase tracking-wider">
                  Daily Challenge Not Counted (Early Submit)
                </p>
                <p className="text-xs opacity-90">
                  {dailyChallengeOutcome.reason ||
                    'Complete the full timer duration or finish the entire challenge passage without pasting to record today’s streak.'}
                </p>
              </>
            ) : (
              <>
                <p className="text-xs font-black uppercase tracking-wider">
                  Daily Challenge Recorded • {dailyChallengeOutcome.streak} Day Streak
                  {dailyChallengeOutcome.streakIncremented ? ' (+1 Today)' : ' (Already counted today)'}
                </p>
                <p className="text-xs opacity-90">
                  Target: {dailyChallengeOutcome.targetWpm} WPM &amp; 85%+ accuracy —{' '}
                  <strong>{dailyChallengeOutcome.passed ? 'Qualified!' : 'Practiced & saved locally.'}</strong>
                  {dailyChallengeOutcome.isNewPersonalBest ? ' New personal best for today!' : ''}
                </p>
              </>
            )}
          </div>
          <span className="px-3 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 text-[11px] font-bold uppercase tracking-wider shrink-0">
            {dailyChallengeOutcome.recorded === false ? 'Not Recorded' : 'Local Streak Updated'}
          </span>
        </div>
      )}

      {/* Local Privacy Notice for User-Pasted Passages */}
      {isUserPastedPassageId(result.passageId) && (
        <div
          id="result-local-only-notice"
          className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 px-4 py-2.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-200"
        >
          <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>
            <strong>Private Custom Passage:</strong> This passage and result are saved only in your browser (localStorage) — nothing was sent to a server or the leaderboard.
          </span>
        </div>
      )}

      {/* Primary Key Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Net WPM */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-blue-600 dark:text-blue-400 mb-2">
            <Zap className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tabular-nums">
            {metrics.netWpm}
          </div>
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mt-1">
            Net Speed (WPM)
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5">{metrics.isProvisional ? `Provisional — scored over ${metrics.minimumScoringSeconds ?? 15}s minimum` : result.mode === 'exam' ? 'Official Formula Applied' : 'Practice Formula'}</div>
        </div>

        {/* Gross WPM */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-2">
            <Target className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100 tabular-nums">
            {metrics.grossWpm}
          </div>
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mt-1">
            Gross Speed (WPM)
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5">{metrics.isProvisional ? `Provisional gross — ${metrics.minimumScoringSeconds ?? 15}s minimum, not raw pace` : 'Raw Keystrokes / 5'}</div>
        </div>

        {/* Accuracy */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-2">
            <Award className="w-5 h-5" />
          </div>
          <div className={`text-2xl sm:text-3xl font-black tabular-nums ${
            metrics.accuracy >= 95 ? 'text-emerald-600 dark:text-emerald-400' : metrics.accuracy >= 85 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
          }`}>
            {metrics.accuracy}%
          </div>
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mt-1">
            Accuracy
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5">{examId === 'cpct' ? 'Reference only - CPCT qualifies on NWPM' : 'Practice target: 90%+'}</div>
        </div>

        {/* Key Depressions & KDPH */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs text-center">
          <div className="flex items-center justify-center text-purple-600 dark:text-purple-400 mb-2">
            <Key className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tabular-nums">
            {metrics.kdph ? metrics.kdph : metrics.keyDepressions}
          </div>
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mt-1">
            {metrics.kdph ? (metrics.isProvisional ? 'KDPH (Provisional)' : 'KDPH (Depressions/Hr)') : 'Key Depressions'}
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5">
            {metrics.kdph ? (metrics.isProvisional ? `Provisional pace — ${metrics.minimumScoringSeconds ?? 15}s minimum scoring, not raw pace` : `${metrics.keyDepressions} total strokes`) : 'Standard key depressions'}
          </div>
        </div>
      </div>

      {/* Real Comparison with Previous Attempt (Shown ONLY when real history exists) */}
      {previousAttempt && wpmDelta !== null && accDelta !== null && (
        <div className="bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div>
              <span className="font-bold text-slate-900 dark:text-white block">
                Comparison with Your Previous Attempt ({previousAttempt.passageTitle})
              </span>
              <span className="text-slate-700 dark:text-slate-300">
                Previous Score: {previousAttempt.metrics.netWpm} Net WPM at {previousAttempt.metrics.accuracy}% accuracy
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 font-mono font-bold">
            <span className={`px-2.5 py-1 rounded-lg border ${
              wpmDelta >= 0
                ? 'bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-100/80 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
            }`}>
              Speed: {wpmDelta >= 0 ? `+${wpmDelta}` : wpmDelta} WPM
            </span>
            <span className={`px-2.5 py-1 rounded-lg border ${
              accDelta >= 0
                ? 'bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-100/80 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
            }`}>
              Accuracy: {accDelta >= 0 ? `+${accDelta}%` : `${accDelta}%`}
            </span>
          </div>
        </div>
      )}

      {/* Official Exam Qualification Note */}
      {metrics.qualificationReason && (
        <div className={`p-4 rounded-2xl border text-xs sm:text-sm font-medium flex items-start space-x-3 ${
          isQualified
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
        }`}>
          <FileCheck className={`w-5 h-5 shrink-0 mt-0.5 ${isQualified ? 'text-emerald-600' : 'text-amber-600'}`} />
          <div className="space-y-1">
            <div className="font-bold">
              {isQualified ? (isPracticeResult ? 'Practice Goal: MET (not official qualification)' : 'Qualification Status: PASS') : 'Qualification Status: NEEDS PRACTICE'}
            </div>
            <p className="leading-relaxed">{metrics.qualificationReason}</p>
          </div>
        </div>
      )}

      {/* Detailed Diagnostics Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
        <h3 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg flex items-center space-x-2">
          <Trophy className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span>Diagnostic Evaluation Breakdown</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm">
          <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-100 dark:border-slate-700/60">
            <span className="text-slate-700 dark:text-slate-300 text-xs block">Correct Chars</span>
            <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{metrics.correctChars}</span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-100 dark:border-slate-700/60">
            <span className="text-slate-700 dark:text-slate-300 text-xs block">Incorrect Chars</span>
            <span className="text-lg font-bold text-rose-600 dark:text-rose-400 tabular-nums">{metrics.incorrectChars}</span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-100 dark:border-slate-700/60">
            <span className="text-slate-700 dark:text-slate-300 text-xs block">Error Count</span>
            <span className="text-lg font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {metrics.incorrectChars ?? metrics.errors}
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-100 dark:border-slate-700/60">
            <span className="text-slate-700 dark:text-slate-300 text-xs block">Backspaces</span>
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100 tabular-nums">{metrics.backspaceCount}</span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-100 dark:border-slate-700/60">
            <span className="text-slate-700 dark:text-slate-300 text-xs block">Test Duration</span>
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100 tabular-nums">{result.elapsedSeconds != null ? `${result.elapsedSeconds} sec / ${formattedDuration}` : formattedDuration}</span>
          </div>
        </div>

        {/* Per-Exam Scoring Fidelity Breakdown (Full/Half Mistakes, Error %, Backspace, KDPH) */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
              Exam Scoring Breakdown
            </div>
            {ruleVerification && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                  ruleVerification === 'official'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                }`}
              >
                {ruleVerification === 'official' ? (
                  <>
                    <ShieldCheck className="w-3 h-3" /> Verified Official Rule
                  </>
                ) : (
                  <>
                    <Info className="w-3 h-3" /> Site Standard Rule
                  </>
                )}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 tabular-nums">
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
              <span className="text-[10px] text-slate-700 dark:text-slate-300 block">{isCpctResult ? 'Correct Words' : 'Full Mistakes'}</span>
              <strong className="text-sm font-bold text-rose-600 dark:text-rose-400">
                {isCpctResult ? (metrics.correctWords ?? 0) : (metrics.fullMistakes ?? 0)}
              </strong>
            </div>

            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
              <span className="text-[10px] text-slate-700 dark:text-slate-300 block">{isCpctResult ? 'Incorrect Words' : 'Half Mistakes'}</span>
              <strong className="text-sm font-bold text-amber-600 dark:text-amber-400">
                {isCpctResult ? (metrics.incorrectWords ?? metrics.fullMistakes ?? 0) : (metrics.halfMistakes ?? 0)}
              </strong>
            </div>

            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
              <span className="text-[10px] text-slate-700 dark:text-slate-300 block">Error %</span>
              <strong className="text-sm font-bold text-slate-900 dark:text-white">
                {displayErrorPercent}%
                {metrics.allowedErrorPercent !== undefined ? (
                  <span className="text-[10px] font-normal text-slate-500 ml-1">
                    (≤{metrics.allowedErrorPercent}%)
                  </span>
                ) : isCpctResult ? (
                  <span className="text-[10px] font-normal text-slate-500 ml-1">
                    (no CPCT limit)
                  </span>
                ) : null}
              </strong>
            </div>

            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
              <span className="text-[10px] text-slate-700 dark:text-slate-300 block">Backspace Count</span>
              <strong className="text-sm font-bold text-slate-900 dark:text-white">
                {metrics.backspaceCount}
              </strong>
            </div>

            {showKdphBreakdown && (
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
                <span className="text-[10px] text-slate-700 dark:text-slate-300 block">KDPH</span>
                <strong className="text-sm font-bold text-purple-600 dark:text-purple-400">
                  {metrics.kdph}
                  {kdphTarget && (
                    <span className="text-[10px] font-normal text-slate-500 ml-1">
                      / {kdphTarget}
                    </span>
                  )}
                </strong>
              </div>
            )}

            {isCpctResult && (
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800">
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 block">CPCT Scaled Score</span>
                <strong className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
                  {metrics.scaledScorePercent != null ? `${metrics.scaledScorePercent}%` : 'Not Qualified'}
                </strong>
              </div>
            )}

            {metrics.meritMarks !== undefined && metrics.maxMeritMarks !== undefined && (
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800">
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 block">Merit Marks</span>
                <strong className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
                  {metrics.meritMarks} / {metrics.maxMeritMarks}
                </strong>
              </div>
            )}
          </div>

          {(metrics.allowedMistakes !== undefined || (metrics.penaltyMistakes !== undefined && metrics.penaltyMistakes > 0)) && (
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/80 dark:border-slate-700/80">
              {metrics.allowedMistakes !== undefined && (
                <span>
                  Allowed Free Mistakes: <strong>{metrics.allowedMistakes}</strong>
                </span>
              )}
              {metrics.penaltyMistakes !== undefined && metrics.penaltyMistakes > 0 && (
                <span className="text-rose-600 dark:text-rose-400 font-bold">
                  Excess Penalty Mistakes: {metrics.penaltyMistakes} ({metrics.penaltyDeductionWords ?? 0} words deducted)
                </span>
              )}
            </div>
          )}
        </div>

        {/* Visual Accuracy Bar */}
        <div className="space-y-1.5 pt-2">
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>
              Accuracy Ratio (
              {isCpctResult && metrics.correctWords !== undefined && metrics.grossWordCount !== undefined
                ? `${metrics.correctWords} correct / ${metrics.grossWordCount} gross words`
                : `${metrics.correctChars} correct / ${metrics.totalChars} total`}
              )
            </span>
            <span>{metrics.accuracy}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${Math.min(100, metrics.accuracy)}%` }}
            ></div>
            <div
              className="bg-rose-500 h-full transition-all duration-500"
              style={{ width: `${Math.min(100, 100 - metrics.accuracy)}%` }}
            ></div>
          </div>
        </div>

        {/* Exam Criteria Comparison note */}
        {exam && (
          <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl p-4 text-xs text-blue-900 dark:text-blue-200 space-y-1">
            <div className="font-bold flex items-center space-x-1.5 text-blue-800 dark:text-blue-300">
              <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>
                {examRule?.overallRuleSource === 'official' ? 'Official' : 'Standard'} {exam.name} Benchmark Rules:
              </span>
            </div>
            <p>
              Qualifying benchmark: {language === 'hindi' && exam.qualifyingHindiWpm ? `${exam.qualifyingHindiWpm} WPM ${displayLanguage}` : getExamBenchmarkLabel(exam)}{exam.id === 'cpct' ? ' NWPM (= 50% scaled score)' : ''} ({displayLanguage} medium).
              {exam.id === 'cpct' ? ' Scoring: ' : ' Accuracy target: '}{exam.accuracyRequirement}.
              {examRule && ` Backspace: ${examRule.backspaceAllowed ? 'Allowed' : 'Disabled in Exam Mode'}.`}
            </p>
          </div>
        )}
      </div>

      {/* Sprint 2: Exam Target Gap & Speed Over Time Graph */}
      {(diagnostics?.examTargetGap || speedChart) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {diagnostics?.examTargetGap && (
            <div
              id="result-exam-target-gap"
              className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Exam Target Gap</span>
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Actual score vs {diagnostics.examTargetGap.examName} qualifying benchmark.
              </p>
              <div className="space-y-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
                  <span className="text-slate-600 dark:text-slate-300 font-semibold">
                    Speed ({diagnostics.examTargetGap.actualWpm} / {diagnostics.examTargetGap.requiredWpm} WPM)
                  </span>
                  <span
                    className={`font-black ${
                      diagnostics.examTargetGap.wpmGap <= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {diagnostics.examTargetGap.wpmGap <= 0
                      ? `+${Math.abs(diagnostics.examTargetGap.wpmGap)} Ahead`
                      : `-${diagnostics.examTargetGap.wpmGap} Gap`}
                  </span>
                </div>
                {diagnostics.examTargetGap.requiredAccuracy !== undefined &&
                diagnostics.examTargetGap.accuracyGap !== undefined ? (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
                    <span className="text-slate-600 dark:text-slate-300 font-semibold">
                      Accuracy ({diagnostics.examTargetGap.actualAccuracy}% / {diagnostics.examTargetGap.requiredAccuracy}%)
                    </span>
                    <span
                      className={`font-black ${
                        diagnostics.examTargetGap.accuracyGap <= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {diagnostics.examTargetGap.accuracyGap <= 0
                        ? `+${Math.abs(diagnostics.examTargetGap.accuracyGap)}% Ahead`
                        : `-${diagnostics.examTargetGap.accuracyGap}% Gap`}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
                    <span className="text-slate-600 dark:text-slate-300 font-semibold">
                      Accuracy ({diagnostics.examTargetGap.actualAccuracy}%)
                    </span>
                    <span className="font-black text-slate-700 dark:text-slate-300">
                      Reference only — no CPCT cutoff
                    </span>
                  </div>
                )}
                {diagnostics.examTargetGap.kdphTarget && (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
                    <span className="text-slate-600 dark:text-slate-300 font-semibold">
                      KDPH ({diagnostics.examTargetGap.actualKdph ?? 0} / {diagnostics.examTargetGap.kdphTarget})
                    </span>
                    <span
                      className={`font-black ${
                        (diagnostics.examTargetGap.kdphGap ?? 0) <= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {(diagnostics.examTargetGap.kdphGap ?? 0) <= 0
                        ? `+${Math.abs(diagnostics.examTargetGap.kdphGap ?? 0)} Ahead`
                        : `-${diagnostics.examTargetGap.kdphGap} Gap`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {speedChart && (
            <div
              id="result-speed-graph"
              className={`${diagnostics?.examTargetGap ? 'lg:col-span-7' : 'lg:col-span-12'} bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  <span>Speed Over Time</span>
                </h3>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                    <span className="w-3 h-0.5 bg-blue-600 inline-block" /> Net WPM
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-500 dark:text-indigo-300">
                    <span className="w-3 h-0.5 border-t border-dashed border-indigo-500 inline-block" /> Gross WPM
                  </span>
                </div>
              </div>
              <svg
                viewBox={`0 0 ${speedChart.width} ${speedChart.height}`}
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label="Speed over time graph plotting net and gross WPM"
              >
                {[0, 0.5, 1].map((t) => {
                  const y = speedChart.padY + speedChart.innerH * (1 - t);
                  const val = Math.round(speedChart.maxWpm * t);
                  return (
                    <g key={t}>
                      <line
                        x1={speedChart.padX}
                        y1={y}
                        x2={speedChart.padX + speedChart.innerW}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeWidth={1}
                      />
                      <text
                        x={speedChart.padX - 6}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px]"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}
                <path
                  d={speedChart.grossPath}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
                <path
                  d={speedChart.netPath}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                />
                {speedChart.points.map((p, idx) => (
                  <circle
                    key={idx}
                    cx={speedChart.scaleX(p.elapsedSeconds)}
                    cy={speedChart.scaleY(p.netWpm)}
                    r={3.5}
                    fill="#2563eb"
                  />
                ))}
                <text
                  x={speedChart.padX}
                  y={speedChart.height - 2}
                  className="fill-slate-400 text-[10px]"
                >
                  0s
                </text>
                <text
                  x={speedChart.padX + speedChart.innerW}
                  y={speedChart.height - 2}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px]"
                >
                  {speedChart.maxSec}s
                </text>
              </svg>
            </div>
          )}
        </div>
      )}

      {/* Sprint 2: Weak Keys, Weak Words & One-Click Mistake Drill */}
      {diagnostics && (diagnostics.weakKeys.length > 0 || diagnostics.weakWords.length > 0) && (
        <div
          id="result-weak-keys-section"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                Weak Keys &amp; Missed Words
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Extracted strictly from your current completed attempt.
              </p>
            </div>
            {diagnostics.weakWords.length > 0 && onPracticeMistakes && (
              <button
                id="result-practice-mistakes-btn"
                type="button"
                onClick={() => onPracticeMistakes(diagnostics.weakWords)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Practice Mistakes</span>
              </button>
            )}
          </div>

          {diagnostics.weakKeys.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Top Missed Keys / Characters
              </span>
              <div className="flex flex-wrap gap-2">
                {diagnostics.weakKeys.map((wk) => (
                  <div
                    key={wk.key}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs flex items-center gap-2 tabular-nums"
                  >
                    <span className={`font-black text-rose-700 dark:text-rose-300 ${language === 'hindi' ? 'font-hindi text-sm' : 'font-mono'}`}>
                      {wk.displayKey}
                    </span>
                    <span className="text-[10px] text-slate-600 dark:text-slate-300">
                      {wk.errorCount} miss ({wk.missRate}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {diagnostics.weakWords.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Missed Target Words
              </span>
              <div className="flex flex-wrap gap-1.5">
                {diagnostics.weakWords.map((w, idx) => (
                  <span
                    key={`${w}-${idx}`}
                    className={`px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 ${
                      language === 'hindi' ? 'font-hindi' : 'font-mono'
                    }`}
                  >
                    {w}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sprint 2: Filterable Detailed Mistake Breakdown */}
      {diagnostics && diagnostics.mistakes.length > 0 && (
        <div
          id="result-mistake-breakdown"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              Detailed Mistake Breakdown ({filteredMistakes.length})
            </h3>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-[11px] font-bold">
              {(['all', 'full', 'half'] as const).map((tab) => (
                <button
                  key={tab}
                  id={`mistake-filter-${tab}`}
                  type="button"
                  onClick={() => setMistakeFilter(tab)}
                  className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                    mistakeFilter === tab
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'full' ? 'Full Mistakes' : 'Half Mistakes'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto max-h-64 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase text-[10px] sticky top-0">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Expected</th>
                  <th className="px-3 py-2">Typed</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredMistakes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-4 text-center text-slate-500">
                      No mistakes in this category.
                    </td>
                  </tr>
                ) : (
                  filteredMistakes.slice(0, 60).map((m, idx) => (
                    <tr key={`${m.index}-${idx}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 tabular-nums text-slate-500">{m.index}</td>
                      <td className={`px-3 py-2 font-semibold text-emerald-700 dark:text-emerald-400 ${language === 'hindi' ? 'font-hindi' : 'font-mono'}`}>
                        {m.targetWord}
                      </td>
                      <td className={`px-3 py-2 font-semibold text-rose-600 dark:text-rose-400 ${language === 'hindi' ? 'font-hindi' : 'font-mono'}`}>
                        {m.typedWord}
                      </td>
                      <td className="px-3 py-2 capitalize text-slate-600 dark:text-slate-300">{m.category}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            m.severity === 'full'
                              ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                              : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {m.severity}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sprint 2: Rule-Based Improvement Recommendations */}
      {diagnostics && diagnostics.recommendations.length > 0 && (
        <div
          id="result-recommendations"
          className="bg-blue-50/60 dark:bg-blue-950/25 rounded-2xl border border-blue-200 dark:border-blue-900/60 p-5 space-y-2.5"
        >
          <h3 className="font-bold text-[#0b1f3a] dark:text-blue-200 text-sm sm:text-base flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" aria-hidden="true" />
            <span>Actionable Practice Recommendations</span>
          </h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
            {diagnostics.recommendations.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Sprint 2: Shareable Result Card Controls (Name Toggle Defaults OFF for Privacy) */}
      <div
        id="result-share-card-panel"
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3 print:hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Shareable Scorecard</h3>
            <p className="text-[11px] text-slate-700 dark:text-slate-300">
              Generated locally in your browser. Display name is excluded by default.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              id="result-share-name-toggle"
              type="checkbox"
              checked={includeDisplayName}
              onChange={(e) => setIncludeDisplayName(e.target.checked)}
              className="rounded text-blue-600"
            />
            <span>Include display name</span>
          </label>
        </div>
        {includeDisplayName && (
          <input
            type="text"
            value={shareDisplayName}
            onChange={(e) => setShareDisplayName(e.target.value)}
            maxLength={40}
            placeholder="Optional name for your scorecard PNG"
            className="w-full sm:max-w-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
          />
        )}
        <div className="flex flex-wrap gap-2">
          <button
            id="result-download-png-btn"
            type="button"
            onClick={handleDownloadScorecardPng}
            className="px-4 py-2 rounded-xl bg-[#0b1f3a] hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{downloadedPng ? 'Downloaded PNG!' : 'Download Scorecard PNG'}</span>
          </button>
          <button
            id="result-whatsapp-share-btn"
            type="button"
            onClick={() => handleWhatsAppShare()}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Share on WhatsApp</span>
          </button>
          <button
            id="result-native-share-btn"
            type="button"
            onClick={handleShareCard}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Share Scorecard Image</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-700 dark:text-slate-300">
          Challenge your friends — "Beat my score!" On mobile the image shares directly; on desktop WhatsApp will open.
        </p>
      </div>

      {/* Up Next — Topic & Difficulty Passage Recommendation */}
      {upNext && (
        <div
          id="result-up-next-card"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-indigo-200 dark:border-indigo-800/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden"
        >
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Up Next
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                {formatDifficultyLabel(upNext.passage.difficulty)}
              </span>
              {upNext.passage.syllabusTopic && (
                <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold">
                  {upNext.passage.syllabusTopic}
                </span>
              )}
              <span className="text-slate-400 tabular-nums">{upNext.passage.wordCount} words</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              {upNext.passage.title}
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">{upNext.reason}</p>
          </div>

          <button
            id="result-up-next-btn"
            type="button"
            onClick={() => {
              if (onSelectNextPassage) {
                onSelectNextPassage(upNext.passage);
              } else {
                handleMore();
              }
            }}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shrink-0 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Start Up Next</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="result-try-again-btn"
            type="button"
            onClick={handleRetry}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 flex items-center space-x-2 transition-transform hover:scale-102 active:scale-98 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <button
            id="result-practice-more-btn"
            type="button"
            onClick={handleMore}
            className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm transition-colors flex items-center space-x-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            <span>Practice More Tests</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="result-print-btn"
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Scorecard</span>
          </button>

          {onGoToDashboard && (
            <button
              id="result-dashboard-btn"
              type="button"
              onClick={onGoToDashboard}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
            >
              View in Dashboard
            </button>
          )}

          <button
            id="result-share-btn"
            type="button"
            onClick={handleShare}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow-sm flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{copied ? 'Copied Result!' : 'Share Result'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
