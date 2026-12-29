import type { IncomingMessage, ServerResponse } from 'http';
import {
  verifyAndScoreResultServerSide,
  checkSubmissionRateLimit,
  checkIpBurstRateLimit,
  type KeystrokeTelemetry
} from '../../src/services/resultVerification';
import type { TestResultRecord } from '../../src/types';

type VercelRequest = IncomingMessage & {
  body?: unknown;
  method?: string;
  headers: IncomingMessage['headers'];
};

type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
};

// Supabase is the backend (switched 28 Dec 2026). Firebase is fallback only
// and is NOT used for leaderboard auth or publishing anymore.
// - Auth: the client's Supabase access token is verified against
//   Supabase Auth (/auth/v1/user) server-side.
// - Publish: only this server function writes leaderboard rows, using the
//   service-role key (RLS bypass). Clients have no insert/update policy,
//   so a browser can never forge a ranking entry. Without the key the
//   publish path stays off (fail-closed) and nothing is fabricated.
const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  'https://ccktchfbbtfhzdrhoxof.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

async function verifySupabaseUser(
  accessToken: string
): Promise<{ id: string; name: string } | null> {
  const apiKey = SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: apiKey, Authorization: `Bearer ${accessToken}` }
    });
    if (!res.ok) return null;
    const user = (await res.json()) as any;
    if (!user?.id) return null;
    const meta = user.user_metadata || {};
    const name = String(
      meta.display_name || meta.full_name || String(user.email || 'Aspirant').split('@')[0]
    ).slice(0, 40);
    return { id: String(user.id), name };
  } catch {
    return null;
  }
}

async function publishLeaderboardEntry(row: Record<string, unknown>): Promise<void> {
  const headers = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json'
  };
  // Keep only the best score per entry_key (daily: user+date+language,
  // otherwise user+exam+language), same rule as the old Firestore path.
  const existingRes = await fetch(
    `${SUPABASE_URL}/rest/v1/leaderboard_entries?select=net_wpm&entry_key=eq.${encodeURIComponent(
      String(row.entry_key)
    )}&limit=1`,
    { headers }
  );
  if (!existingRes.ok) throw new Error(`leaderboard read ${existingRes.status}`);
  const existing = (await existingRes.json()) as Array<{ net_wpm?: number }>;
  const prevNet = existing.length ? Number(existing[0].net_wpm || 0) : 0;
  if (Number(row.net_wpm) < prevNet) return;
  const upsertRes = await fetch(
    `${SUPABASE_URL}/rest/v1/leaderboard_entries?on_conflict=entry_key`,
    {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify(row)
    }
  );
  if (!upsertRes.ok) throw new Error(`leaderboard write ${upsertRes.status}`);
}

const ALLOWED_EXACT_ORIGINS = new Set([
  'https://www.typingwallah.co.in',
  'https://typingwallah.co.in',
  'https://typing-wallah.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
]);

function isAllowedOrigin(origin: string): boolean {
  if (ALLOWED_EXACT_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.vercel.app')) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function getClientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : (fwd || req.socket?.remoteAddress || 'unknown');
  return String(raw).split(',')[0].trim() || 'unknown';
}

function sendJson(res: VercelResponse, statusCode: number, payload: unknown): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(statusCode).json(payload);
    return;
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as Record<string, unknown>;
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const MAX_BYTES = 128 * 1024;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BYTES) {
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8').trim();
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

/**
 * Vercel Serverless Function: POST /api/results/verify
 * 1. Enforces trusted Origin allowlist and per-IP burst limiting.
 * 2. Verifies the Supabase access token server-side via Supabase Auth.
 * 3. Independently recomputes Gross/Net WPM & Accuracy against canonical PASSAGES_DATA.
 * 4. Rejects unverifiable submissions (HTTP 422), tampered scores (HTTP 400),
 *    duplicate replays (HTTP 409), and rapid bursts (HTTP 429).
 */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  if (originHeader) {
    if (!isAllowedOrigin(originHeader)) {
      sendJson(res, 403, {
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: false,
        reason: 'Forbidden: Untrusted request origin.'
      });
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', originHeader);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  if (req.method === 'OPTIONS') {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, {
      valid: false,
      leaderboardEligible: false,
      serverVerified: false,
      serverRecomputed: false,
      reason: 'Method not allowed. Use POST.'
    });
    return;
  }

  const ipCheck = checkIpBurstRateLimit(getClientIp(req));
  if (!ipCheck.allowed) {
    if (ipCheck.retryAfterMs) {
      res.setHeader('Retry-After', String(Math.ceil(ipCheck.retryAfterMs / 1000)));
    }
    sendJson(res, 429, {
      valid: false,
      leaderboardEligible: false,
      serverVerified: false,
      serverRecomputed: false,
      reason: ipCheck.reason,
      retryAfterMs: ipCheck.retryAfterMs
    });
    return;
  }

  try {
    const authHeader =
      typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch || !tokenMatch[1]) {
      sendJson(res, 401, {
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: false,
        reason: 'Unauthorized: Missing Supabase access token in Authorization header.'
      });
      return;
    }

    const verifiedUser = await verifySupabaseUser(tokenMatch[1]);
    if (!verifiedUser) {
      sendJson(res, 401, {
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: false,
        reason: 'Unauthorized: Invalid or expired Supabase access token.'
      });
      return;
    }
    const verifiedUid = verifiedUser.id;
    const verifiedName = verifiedUser.name;

    const body = await readJsonBody(req);
    const { uid: claimedUid, result, context } = body as {
      uid?: string;
      result?: TestResultRecord;
      context?: KeystrokeTelemetry;
    };

    if (claimedUid && claimedUid !== verifiedUid) {
      sendJson(res, 403, {
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: false,
        reason: 'Forbidden: Submitted user ID does not match authenticated token.'
      });
      return;
    }

    const verification = verifyAndScoreResultServerSide(
      result as TestResultRecord,
      verifiedUid,
      context
    );
    if (!verification.valid) {
      sendJson(res, 400, {
        ...verification,
        serverVerified: false
      });
      return;
    }

    // Reject unverifiable submissions (missing raw typedText or non-canonical passage)
    if (!verification.serverRecomputed) {
      sendJson(res, 422, {
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: false,
        reason:
          verification.reason ||
          'Unverifiable submission: authoritative server-side score recomputation against an official passage is required.'
      });
      return;
    }

    const testId = String(result?.id || '');
    const rateCheck = checkSubmissionRateLimit(verifiedUid, testId);
    if (!rateCheck.allowed) {
      if (rateCheck.retryAfterMs) {
        res.setHeader('Retry-After', String(Math.ceil(rateCheck.retryAfterMs / 1000)));
      }
      sendJson(res, rateCheck.duplicate ? 409 : 429, {
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: true,
        duplicate: Boolean(rateCheck.duplicate),
        reason: rateCheck.reason,
        retryAfterMs: rateCheck.retryAfterMs
      });
      return;
    }

    // Publish ONLY server-recomputed, eligible scores to Supabase.
    // Clients have no insert/update RLS policy on leaderboard_entries;
    // this service-role write is the single publish path. Without
    // SUPABASE_SERVICE_ROLE_KEY it stays off (fail-closed).
    let leaderboardPublished = false;
    let publishNote: string | undefined;
    if (verification.leaderboardEligible && result) {
      if (!SUPABASE_SERVICE_ROLE_KEY) {
        publishNote =
          'Server verified; leaderboard publishing activates after SUPABASE_SERVICE_ROLE_KEY is set in Vercel.';
      } else {
        try {
          // Daily date is server-derived (IST today, yesterday grace for
          // midnight submissions) — a client cannot forge past/future
          // daily entries.
          const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
          const istToday = istNow.toISOString().slice(0, 10);
          const istYesterday = new Date(istNow.getTime() - 86400000).toISOString().slice(0, 10);
          const claimedDate = String(context?.challengeDate || '');
          const challengeDate =
            claimedDate === istToday || claimedDate === istYesterday ? claimedDate : null;
          const pub = verification.recomputedMetrics || result.metrics;
          const entryKey = challengeDate
            ? `${verifiedUid}_daily_${challengeDate}_${result.language}`
            : `${verifiedUid}_${result.examId}_${result.language}`;
          await publishLeaderboardEntry({
            entry_key: entryKey,
            user_id: verifiedUid,
            username: verifiedName,
            net_wpm: pub.netWpm,
            gross_wpm: pub.grossWpm,
            accuracy: pub.accuracy,
            exam_name: String(result.examName || '').slice(0, 80),
            exam_id: result.examId,
            language: result.language,
            challenge_date: challengeDate,
            entry_date: challengeDate || new Date().toISOString().slice(0, 10),
            test_id: testId,
            server_verified: true,
            updated_at: new Date().toISOString()
          });
          leaderboardPublished = true;
        } catch {
          publishNote =
            'Server verified; leaderboard publish failed (Supabase table/key check) and will retry on next test.';
        }
      }
    }
    sendJson(res, 200, {
      ...verification,
      serverVerified: true,
      serverRecomputed: true,
      leaderboardPublished,
      publishNote,
      verifiedUid
    });
  } catch {
    sendJson(res, 400, {
      valid: false,
      leaderboardEligible: false,
      serverVerified: false,
      serverRecomputed: false,
      reason: 'Malformed verification request.'
    });
  }
}
