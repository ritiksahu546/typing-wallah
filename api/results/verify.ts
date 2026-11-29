import type { IncomingMessage, ServerResponse } from 'http';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json';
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

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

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
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.run.app')) {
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
 * 2. Verifies Firebase Auth ID tokens server-side (RS256 via Google public keys; zero IAM required).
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
        reason: 'Unauthorized: Missing Firebase ID token in Authorization header.'
      });
      return;
    }

    let verifiedUid: string;
    try {
      // verifyIdToken(token) without checkRevoked verifies RS256 signature & audience locally via Google certs (no IAM needed)
      const decoded = await adminAuth.verifyIdToken(tokenMatch[1]);
      verifiedUid = decoded.uid;
    } catch {
      sendJson(res, 401, {
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: false,
        reason: 'Unauthorized: Invalid or expired Firebase ID token.'
      });
      return;
    }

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

    sendJson(res, 200, {
      ...verification,
      serverVerified: true,
      serverRecomputed: true,
      leaderboardPublished: false,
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
