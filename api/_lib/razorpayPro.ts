// Razorpay Pro checkout — server-only helpers (Vercel functions).
//
// FAIL-CLOSED BY DESIGN: checkout stays disabled until Ritik adds these
// env vars himself in Vercel (secret kabhi chat/code me nahi):
//   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, SUPABASE_SERVICE_ROLE_KEY
// Until then /api/payments/config reports enabled:false and the site keeps
// showing "Coming Soon" — free core practice is never touched.
//
// Money rules:
// - Amount hamesha server plan map se aata hai, client amount kabhi trust nahi.
// - Entitlement sirf HMAC signature verify + Razorpay order amount match ke
//   baad likha jata hai (service-role se, RLS bypass sirf server par).
// - Verify idempotent hai: same payment dobara verify karne par dobara
//   entitlement nahi banta.

import { createHmac, timingSafeEqual } from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';

export interface ProPlanServer {
  /** Client plan id (src/config/plans.ts se match, test guard karta hai) */
  id: 'weekly_pro' | 'monthly_pro' | 'annual_pro';
  /** Supabase orders/entitlements.plan column value */
  dbPlan: 'weekly' | 'monthly' | 'yearly';
  amountPaise: number;
  durationDays: number;
  label: string;
}

export const PRO_PLANS_SERVER: Record<string, ProPlanServer> = {
  weekly_pro: { id: 'weekly_pro', dbPlan: 'weekly', amountPaise: 4900, durationDays: 7, label: 'TypingWallah Pro — 7 Days' },
  monthly_pro: { id: 'monthly_pro', dbPlan: 'monthly', amountPaise: 9900, durationDays: 30, label: 'TypingWallah Pro — 30 Days' },
  annual_pro: { id: 'annual_pro', dbPlan: 'yearly', amountPaise: 49900, durationDays: 365, label: 'TypingWallah Pro — 365 Days' }
};

export function paymentsEnv() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://ccktchfbbtfhzdrhoxof.supabase.co',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  };
}

export function paymentsEnabled(): boolean {
  const env = paymentsEnv();
  return Boolean(env.keyId && env.keySecret && env.serviceRoleKey);
}

/** Razorpay checkout signature: HMAC_SHA256(order_id + "|" + payment_id, secret) */
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string
): boolean {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expected = createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const a = Buffer.from(expected, 'utf-8');
  const b = Buffer.from(signature.trim().toLowerCase(), 'utf-8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Naya expiry: active Pro bacha hai to uske aage jodo, warna aaj se. */
export function computeProExpiry(now: Date, currentExpiry: Date | null, durationDays: number): Date {
  const base = currentExpiry && currentExpiry.getTime() > now.getTime() ? currentExpiry : now;
  return new Date(base.getTime() + durationDays * 24 * 60 * 60 * 1000);
}

// ---------- HTTP helpers (results/verify.ts jaisa pattern) ----------

export type VercelRequest = IncomingMessage & {
  body?: unknown;
  method?: string;
  headers: IncomingMessage['headers'];
};

export type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
};

const ALLOWED_EXACT_ORIGINS = new Set([
  'https://www.typingwallah.co.in',
  'https://typingwallah.co.in',
  'https://typing-wallah.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
]);

export function isAllowedOrigin(origin: string): boolean {
  if (ALLOWED_EXACT_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
}

export function sendJson(res: VercelResponse, statusCode: number, payload: unknown): void {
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

/** Origin check + CORS. false return ho to handler wahi ruk jaye. */
export function applyOriginGuard(req: VercelRequest, res: VercelResponse, methods: string): boolean {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  if (origin) {
    if (!isAllowedOrigin(origin)) {
      sendJson(res, 403, { ok: false, reason: 'Forbidden: Untrusted request origin.' });
      return false;
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', methods);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.statusCode = 204;
    res.end();
    return false;
  }
  return true;
}

export async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') return req.body as Record<string, unknown>;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as Record<string, unknown>;
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > 32 * 1024) {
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

// ---------- Supabase (service-role, sirf server) ----------

export async function supabaseRest(
  path: string,
  init: { method: string; body?: unknown; prefer?: string }
): Promise<any> {
  const env = paymentsEnv();
  const res = await fetch(`${env.supabaseUrl}/rest/v1${path}`, {
    method: init.method,
    headers: {
      apikey: env.serviceRoleKey,
      Authorization: `Bearer ${env.serviceRoleKey}`,
      'Content-Type': 'application/json',
      ...(init.prefer ? { Prefer: init.prefer } : {})
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body)
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new Error(data?.message || `Supabase error (${res.status})`);
  }
  return data;
}

/** Bearer token se Supabase user verify karo. Galat/expired token = null. */
export async function verifySupabaseUser(
  req: VercelRequest
): Promise<{ id: string; email: string } | null> {
  const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !match[1]) return null;
  const env = paymentsEnv();
  try {
    const res = await fetch(`${env.supabaseUrl}/auth/v1/user`, {
      headers: { apikey: env.serviceRoleKey, Authorization: `Bearer ${match[1]}` }
    });
    if (!res.ok) return null;
    const user = await res.json();
    if (!user?.id) return null;
    return { id: String(user.id), email: String(user.email || '') };
  } catch {
    return null;
  }
}

// ---------- Razorpay API ----------

function razorpayAuthHeader(): string {
  const env = paymentsEnv();
  return 'Basic ' + Buffer.from(`${env.keyId}:${env.keySecret}`).toString('base64');
}

export async function razorpayCreateOrder(plan: ProPlanServer, orderRowId: string, userId: string): Promise<any> {
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { Authorization: razorpayAuthHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: plan.amountPaise,
      currency: 'INR',
      receipt: orderRowId,
      notes: { plan: plan.id, user_id: userId, product: 'typingwallah-pro' }
    })
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.id) {
    throw new Error(data?.error?.description || `Razorpay order error (${res.status})`);
  }
  return data;
}

export async function razorpayFetchOrder(orderId: string): Promise<any> {
  const res = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
    headers: { Authorization: razorpayAuthHeader() }
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.id) {
    throw new Error(data?.error?.description || `Razorpay fetch error (${res.status})`);
  }
  return data;
}
