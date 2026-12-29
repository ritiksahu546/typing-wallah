import { TestResultRecord } from '../types';

export interface KeystrokeTelemetry {
  typedText?: string;
  targetWordLimit?: string;
  scoringMode?: 'exam' | 'practice';
  keystrokeCount?: number;
  avgKeystrokeIntervalMs?: number;
  minKeystrokeIntervalMs?: number;
  pasteEventsDetected?: number;
  challengeDate?: string;
  challengeId?: string;
}

export interface ResultVerificationOutcome {
  valid: boolean;
  leaderboardEligible: boolean;
  serverRecomputed?: boolean;
  reason?: string;
  recomputedMetrics?: { netWpm: number; grossWpm: number; accuracy: number };
}

export interface RateLimitOutcome {
  allowed: boolean;
  duplicate?: boolean;
  retryAfterMs?: number;
  reason?: string;
}

interface SubmissionEntry {
  testId: string;
  firstSeenMs: number;
  lastSeenMs: number;
  retryCount: number;
}

interface UserRateState {
  recentSubmissions: SubmissionEntry[];
}

const rateLimitStore = new Map<string, UserRateState>();
const ipBurstStore = new Map<string, number[]>();

const MIN_NEW_SUBMISSION_INTERVAL_MS = 3000;
const RATE_WINDOW_MS = 60_000;
const DUPLICATE_WINDOW_MS = 10 * 60_000;
const MAX_SUBMISSIONS_PER_WINDOW = 8;
const MAX_IDEMPOTENT_RETRIES = 2;
const MIN_RETRY_SPACING_MS = 1000;
const MAX_TRACKED_KEYS = 10_000;
const IP_BURST_LIMIT_PER_MIN = 30;

export function isFiniteNum(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val);
}

/**
 * Verifies a test result payload for schema integrity, mathematical WPM/character consistency,
 * and public leaderboard plausibility ceilings.
 *
 * Security Note:
 * While this validates telemetry consistency and human speed/accuracy plausibility bounds,
 * browser-submitted metrics alone cannot prove that keystrokes were not synthesized in the client.
 */
export function verifyLeaderboardSubmissionPayload(
  result: TestResultRecord,
  uid?: string
): ResultVerificationOutcome {
  if (!result || typeof result !== 'object') {
    return { valid: false, leaderboardEligible: false, reason: 'Missing result payload' };
  }
  if (uid !== undefined && (!uid || typeof uid !== 'string' || uid.trim().length === 0)) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid authenticated user ID' };
  }
  if (!result.id || typeof result.id !== 'string' || result.id.length > 120) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid result ID' };
  }
  if (!result.examId || typeof result.examId !== 'string' || result.examId.length > 60) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid exam ID' };
  }
  if (result.language !== 'english' && result.language !== 'hindi') {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid language' };
  }
  if (!isFiniteNum(result.durationSeconds) || result.durationSeconds < 10 || result.durationSeconds > 7200) {
    return { valid: false, leaderboardEligible: false, reason: 'Test duration out of valid range (10s - 7200s)' };
  }

  const m = result.metrics;
  if (!m || typeof m !== 'object') {
    return { valid: false, leaderboardEligible: false, reason: 'Missing metrics object' };
  }
  if (!isFiniteNum(m.grossWpm) || m.grossWpm < 0 || m.grossWpm > 300) {
    return { valid: false, leaderboardEligible: false, reason: 'Gross WPM out of valid bounds (0 - 300)' };
  }
  if (!isFiniteNum(m.netWpm) || m.netWpm < 0 || m.netWpm > 300) {
    return { valid: false, leaderboardEligible: false, reason: 'Net WPM out of valid bounds (0 - 300)' };
  }
  if (m.netWpm > m.grossWpm) {
    return { valid: false, leaderboardEligible: false, reason: 'Net WPM cannot exceed Gross WPM' };
  }
  if (!isFiniteNum(m.accuracy) || m.accuracy < 0 || m.accuracy > 100) {
    return { valid: false, leaderboardEligible: false, reason: 'Accuracy must be between 0 and 100' };
  }
  if (!isFiniteNum(m.totalChars) || m.totalChars < 1 || m.totalChars > 50000) {
    return { valid: false, leaderboardEligible: false, reason: 'Total characters out of bounds (1 - 50000)' };
  }
  if (!isFiniteNum(m.correctChars) || m.correctChars < 0 || m.correctChars > m.totalChars) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid correct character count' };
  }
  if (
    !isFiniteNum(m.incorrectChars) ||
    m.incorrectChars < 0 ||
    m.correctChars + m.incorrectChars > m.totalChars + 5
  ) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid incorrect character count' };
  }
  if (!isFiniteNum(m.errors) || m.errors < 0 || m.errors > 50000) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid error count' };
  }
  if (!isFiniteNum(m.backspaceCount) || m.backspaceCount < 0 || m.backspaceCount > 50000) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid backspace count' };
  }
  if (!isFiniteNum(m.keyDepressions) || m.keyDepressions < 0 || m.keyDepressions > 60000) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid key depressions count' };
  }
  if (
    !isFiniteNum(m.elapsedSeconds) ||
    m.elapsedSeconds < 1 ||
    m.elapsedSeconds > result.durationSeconds + 1
  ) {
    return { valid: false, leaderboardEligible: false, reason: 'Invalid elapsed seconds' };
  }

  // Mathematical consistency check: final grossWpm is computed over total test duration
  // (and must be 0 if elapsedSeconds < 5 to prevent instant-submit inflation).
  // CPCT exam mode is the official exception: GWPM counts whole words over the
  // time actually taken, so it cannot be derived from totalChars / 5 / duration.
  // CPCT results are still cross-checked by server recomputation from typedText
  // (resultVerification) before any leaderboard eligibility is granted.
  const expectedGrossWpm =
    m.elapsedSeconds < 5 ? 0 : (m.totalChars / 5) / (result.durationSeconds / 60);
  if (result.examId !== 'cpct' && Math.abs(m.grossWpm - expectedGrossWpm) > 8) {
    return {
      valid: false,
      leaderboardEligible: false,
      reason: 'Reported WPM does not match character count and test duration'
    };
  }

  // Determine whether this valid personal result also qualifies for public leaderboard ranking
  const leaderboardEligible =
    m.elapsedSeconds >= 10 &&
    m.totalChars >= 25 &&
    m.netWpm <= 220 &&
    m.grossWpm <= 240 &&
    m.accuracy >= 50;

  return {
    valid: true,
    leaderboardEligible,
    reason: leaderboardEligible
      ? undefined
      : 'Result saved to personal history, but does not meet public leaderboard thresholds (min 10s, 25 chars, >=50% accuracy, <=220 Net WPM)'
  };
}

/**
 * Fail-closed resolver used by the client after calling POST /api/results/verify.
 * Public leaderboard eligibility requires valid === true, serverVerified === true,
 * serverRecomputed === true, leaderboardEligible === true, and verifiedUid === authenticatedUid.
 */
export function resolveServerVerifiedLeaderboardEligibility(
  serverResponse: {
    valid?: boolean;
    leaderboardEligible?: boolean;
    serverVerified?: boolean;
    serverRecomputed?: boolean;
    verifiedUid?: string;
  } | null,
  authenticatedUid: string
): boolean {
  if (!serverResponse || !authenticatedUid) {
    return false;
  }
  return Boolean(
    serverResponse.valid === true &&
      serverResponse.serverVerified === true &&
      serverResponse.serverRecomputed === true &&
      serverResponse.leaderboardEligible === true &&
      serverResponse.verifiedUid === authenticatedUid
  );
}

/**
 * Per-IP burst protection for warm serverless containers & Express instances.
 * Prevents unauthenticated or distributed abuse against /api/results/verify.
 */
export function checkIpBurstRateLimit(
  ip: string,
  nowMs: number = Date.now()
): RateLimitOutcome {
  const key = (ip || 'unknown').trim().slice(0, 80);
  const timestamps = (ipBurstStore.get(key) || []).filter((ts) => nowMs - ts < RATE_WINDOW_MS);

  if (timestamps.length >= IP_BURST_LIMIT_PER_MIN) {
    const oldest = timestamps[0];
    const retryAfterMs = Math.max(1000, RATE_WINDOW_MS - (nowMs - oldest));
    return {
      allowed: false,
      retryAfterMs,
      reason: 'Too many verification requests from this network. Please retry shortly.'
    };
  }

  if (!ipBurstStore.has(key) && ipBurstStore.size >= MAX_TRACKED_KEYS) {
    const oldestKey = ipBurstStore.keys().next().value;
    if (oldestKey) ipBurstStore.delete(oldestKey);
  }

  timestamps.push(nowMs);
  ipBurstStore.set(key, timestamps);
  return { allowed: true };
}

/**
 * Sliding-window per-user rate limiter and bounded duplicate-submission guard.
 * - Allows up to 2 idempotent retries of an already-processed `testId` (spaced >= 1s) for network recovery.
 * - Rejects excessive replays of the same `testId` with `duplicate: true` (HTTP 409).
 * - Enforces a 3-second cooldown between distinct test submissions and max 8 distinct submissions per minute.
 *
 * Deployment Note: In serverless environments (e.g., Vercel Functions), this in-memory store protects
 * warm instances; cross-instance distributed rate limiting requires an external store (e.g., Redis/KV).
 */
export function checkSubmissionRateLimit(
  uid: string,
  testId: string,
  nowMs: number = Date.now()
): RateLimitOutcome {
  if (!uid || !testId) {
    return { allowed: false, reason: 'Missing user ID or test ID' };
  }

  const state = rateLimitStore.get(uid) || { recentSubmissions: [] };
  // Keep duplicate memory for 10 minutes, prune older entries
  state.recentSubmissions = state.recentSubmissions.filter(
    (entry) => nowMs - entry.firstSeenMs < DUPLICATE_WINDOW_MS
  );

  // Check for duplicate testId replay
  const existingEntry = state.recentSubmissions.find((entry) => entry.testId === testId);
  if (existingEntry) {
    if (existingEntry.retryCount >= MAX_IDEMPOTENT_RETRIES) {
      return {
        allowed: false,
        duplicate: true,
        retryAfterMs: Math.max(1000, DUPLICATE_WINDOW_MS - (nowMs - existingEntry.firstSeenMs)),
        reason: 'Duplicate submission rejected: this test result has already been processed.'
      };
    }
    if (nowMs - existingEntry.lastSeenMs < MIN_RETRY_SPACING_MS) {
      return {
        allowed: false,
        duplicate: true,
        retryAfterMs: MIN_RETRY_SPACING_MS - (nowMs - existingEntry.lastSeenMs),
        reason: 'Duplicate submission received too quickly. Please wait before retrying.'
      };
    }
    existingEntry.retryCount += 1;
    existingEntry.lastSeenMs = nowMs;
    rateLimitStore.set(uid, state);
    return { allowed: true };
  }

  // Filter submissions inside the 60-second rate window for cooldown & burst checks
  const submissionsInMinute = state.recentSubmissions.filter(
    (entry) => nowMs - entry.firstSeenMs < RATE_WINDOW_MS
  );

  const latest = submissionsInMinute[submissionsInMinute.length - 1];
  if (latest && nowMs - latest.firstSeenMs < MIN_NEW_SUBMISSION_INTERVAL_MS) {
    const retryAfterMs = MIN_NEW_SUBMISSION_INTERVAL_MS - (nowMs - latest.firstSeenMs);
    return {
      allowed: false,
      retryAfterMs,
      reason: 'Submission cooldown active. Please wait a few seconds before submitting another result.'
    };
  }

  if (submissionsInMinute.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    const oldestInWindow = submissionsInMinute[0];
    const retryAfterMs = Math.max(1000, RATE_WINDOW_MS - (nowMs - oldestInWindow.firstSeenMs));
    return {
      allowed: false,
      retryAfterMs,
      reason: 'Rate limit exceeded (max 8 submissions per minute).'
    };
  }

  if (!rateLimitStore.has(uid) && rateLimitStore.size >= MAX_TRACKED_KEYS) {
    const oldestKey = rateLimitStore.keys().next().value;
    if (oldestKey) rateLimitStore.delete(oldestKey);
  }

  state.recentSubmissions.push({
    testId,
    firstSeenMs: nowMs,
    lastSeenMs: nowMs,
    retryCount: 0
  });
  rateLimitStore.set(uid, state);
  return { allowed: true };
}

export function resetSubmissionRateLimiterForTesting(): void {
  rateLimitStore.clear();
  ipBurstStore.clear();
}
