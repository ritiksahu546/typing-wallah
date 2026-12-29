import { ExamId, TestResultRecord } from '../types';
import { PASSAGES_DATA } from '../data/passages';
import { calculateExamScore } from '../engine/examScoring';
import { buildPassageWords, WordLimitOption } from '../utils/passageLength';
import {
  isFiniteNum,
  verifyLeaderboardSubmissionPayload,
  resolveServerVerifiedLeaderboardEligibility,
  checkSubmissionRateLimit,
  checkIpBurstRateLimit,
  resetSubmissionRateLimiterForTesting,
  type KeystrokeTelemetry,
  type ResultVerificationOutcome,
  type RateLimitOutcome
} from './resultValidationCore';

export {
  verifyLeaderboardSubmissionPayload,
  resolveServerVerifiedLeaderboardEligibility,
  checkSubmissionRateLimit,
  checkIpBurstRateLimit,
  resetSubmissionRateLimiterForTesting,
  type KeystrokeTelemetry,
  type ResultVerificationOutcome,
  type RateLimitOutcome
};

/**
 * Authoritative server-side verification and score recomputation.
 * Used by POST /api/results/verify after Firebase ID token verification.
 *
 * When `context.typedText` is submitted for a built-in passage in PASSAGES_DATA, the server
 * independently recomputes Gross WPM, Net WPM, and Accuracy using `calculateExamScore` and rejects
 * tampered payloads where client metrics diverge from authoritative server evaluation.
 */
export function verifyAndScoreResultServerSide(
  result: TestResultRecord,
  verifiedUid: string,
  context?: KeystrokeTelemetry
): ResultVerificationOutcome {
  const baseCheck = verifyLeaderboardSubmissionPayload(result, verifiedUid);
  if (!baseCheck.valid) {
    return baseCheck;
  }

  let leaderboardEligible = baseCheck.leaderboardEligible;
  let serverRecomputed = false;
  let recomputedMetrics: { netWpm: number; grossWpm: number; accuracy: number } | undefined;
  let reason = baseCheck.reason;

  // Reject automated paste or inhuman keystroke burst telemetry for leaderboard eligibility
  if (context && typeof context === 'object') {
    if (isFiniteNum(context.pasteEventsDetected) && context.pasteEventsDetected > 0) {
      leaderboardEligible = false;
      reason = 'Paste events detected; saved to personal history only.';
    }

    if (
      isFiniteNum(context.avgKeystrokeIntervalMs) &&
      result.metrics.totalChars >= 30 &&
      context.avgKeystrokeIntervalMs < 15
    ) {
      return {
        valid: false,
        leaderboardEligible: false,
        reason: 'Keystroke cadence anomaly detected (inhuman average interval).'
      };
    }

    // Recompute authoritative metrics against canonical PASSAGES_DATA when raw typedText is provided
    if (typeof context.typedText === 'string' && context.typedText.length > 0 && result.passageId) {
      const canonicalPassage = PASSAGES_DATA.find((p) => p.id === result.passageId);
      if (canonicalPassage) {
        const requestedLimit = (context.targetWordLimit || 'all') as WordLimitOption;
        const targetText = buildPassageWords(canonicalPassage.content, requestedLimit).join(' ');

        const scoringMode: 'exam' | 'practice' =
          context.scoringMode === 'practice' ? 'practice' : 'exam';
        const recomputed = calculateExamScore(
          context.typedText,
          targetText,
          result.metrics.elapsedSeconds,
          result.durationSeconds,
          result.metrics.backspaceCount,
          result.examId as ExamId | 'general',
          result.language,
          scoringMode,
          { evaluationBasis: 'total_duration' }
        );
        serverRecomputed = true;
        recomputedMetrics = { netWpm: recomputed.netWpm, grossWpm: recomputed.grossWpm, accuracy: recomputed.accuracy };

        if (
          Math.abs(recomputed.grossWpm - result.metrics.grossWpm) > 2 ||
          Math.abs(recomputed.netWpm - result.metrics.netWpm) > 2 ||
          Math.abs(recomputed.accuracy - result.metrics.accuracy) > 2
        ) {
          return {
            valid: false,
            leaderboardEligible: false,
            serverRecomputed: true,
            reason: `Submitted score (${result.metrics.netWpm} WPM, ${result.metrics.accuracy}%) does not match server recomputation (${recomputed.netWpm} WPM, ${recomputed.accuracy}%).`
          };
        }

        leaderboardEligible =
          leaderboardEligible &&
          recomputed.elapsedSeconds >= 10 &&
          recomputed.totalChars >= 25 &&
          recomputed.netWpm <= 220 &&
          recomputed.grossWpm <= 240 &&
          recomputed.accuracy >= 50;
      }
    }
  }

  // Never trust unverified client-generated scores for public leaderboard ranking:
  // if the server could not independently recompute from raw typedText on a canonical passage,
  // allow personal history saving but disable public leaderboard eligibility.
  if (!serverRecomputed) {
    leaderboardEligible = false;
    reason =
      reason ||
      'Saved to personal history only: server score recomputation against an official passage is required for public leaderboard ranking.';
  }

  return {
    valid: true,
    leaderboardEligible,
    serverRecomputed,
    recomputedMetrics,
    reason: leaderboardEligible ? undefined : reason
  };
}
