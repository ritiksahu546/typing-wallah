// Razorpay Pro checkout — ek hi self-contained Vercel function.
// (Alag files + relative import live par FUNCTION_INVOCATION_FAILED de raha
// tha, health.ts jaisa self-contained pattern hi chalta hai.)
// Route: /api/payments?action=config | create-order | verify
//
// FAIL-CLOSED: jab tak Ritik Vercel me RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET /
// SUPABASE_SERVICE_ROLE_KEY nahi dalta, config enabled:false deta hai aur
// site "Coming Soon" dikhati hai. Secret kabhi chat/code/frontend me nahi.
// Amount server plan map se, entitlement signature+amount verify ke baad hi,
// verify idempotent. Free core practice hamesha chalu.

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

async function configHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!applyOriginGuard(req, res, 'GET, OPTIONS')) return;
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    sendJson(res, 405, { ok: false, reason: 'Method not allowed. Use GET.' });
    return;
  }
  sendJson(res, 200, {
    ok: true,
    enabled: paymentsEnabled(),
    plans: Object.values(PRO_PLANS_SERVER).map((p) => ({
      id: p.id,
      amountPaise: p.amountPaise,
      durationDays: p.durationDays
    }))
  });
}

async function createOrderHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!applyOriginGuard(req, res, 'POST, OPTIONS')) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { ok: false, reason: 'Method not allowed. Use POST.' });
    return;
  }
  if (!paymentsEnabled()) {
    sendJson(res, 503, { ok: false, reason: 'Pro checkout abhi live nahi hai. Free practice chalu hai.' });
    return;
  }

  try {
    const user = await verifySupabaseUser(req);
    if (!user) {
      sendJson(res, 401, { ok: false, reason: 'Pro lene ke liye pehle login karo.' });
      return;
    }

    const body = await readJsonBody(req);
    const plan = PRO_PLANS_SERVER[String(body.planId || '')];
    if (!plan) {
      sendJson(res, 400, { ok: false, reason: 'Unknown plan.' });
      return;
    }

    // 1) Apni orders row (status=created). Weekly plan ke liye DB check
    //    constraint update chahiye (SQL file proactivity me hai) — na ho to
    //    yahi fail hoga, paisa katne se pehle. Fail-closed.
    const rows = await supabaseRest('/orders', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        user_id: user.id,
        plan: plan.dbPlan,
        amount_paise: plan.amountPaise,
        status: 'created'
      }
    });
    const orderRow = Array.isArray(rows) ? rows[0] : null;
    if (!orderRow?.id) throw new Error('Order row nahi bani');

    // 2) Razorpay order
    let razorpayOrder: any;
    try {
      razorpayOrder = await razorpayCreateOrder(plan, String(orderRow.id), user.id);
    } catch (err) {
      await supabaseRest(`/orders?id=eq.${orderRow.id}`, {
        method: 'PATCH',
        body: { status: 'failed' }
      }).catch(() => {});
      throw err;
    }

    // 3) Razorpay order id row me jodo
    await supabaseRest(`/orders?id=eq.${orderRow.id}`, {
      method: 'PATCH',
      body: { razorpay_order_id: String(razorpayOrder.id) }
    });

    sendJson(res, 200, {
      ok: true,
      keyId: paymentsEnv().keyId, // public key id hai, secret nahi
      razorpayOrderId: String(razorpayOrder.id),
      amountPaise: plan.amountPaise,
      currency: 'INR',
      planId: plan.id,
      label: plan.label,
      email: user.email
    });
  } catch (err) {
    sendJson(res, 502, {
      ok: false,
      reason: 'Checkout shuru nahi ho paya. Thodi der me phir try karo — paisa nahi kata hai.'
    });
  }
}

async function verifyHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!applyOriginGuard(req, res, 'POST, OPTIONS')) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { ok: false, reason: 'Method not allowed. Use POST.' });
    return;
  }
  if (!paymentsEnabled()) {
    sendJson(res, 503, { ok: false, reason: 'Pro checkout abhi live nahi hai.' });
    return;
  }

  try {
    const user = await verifySupabaseUser(req);
    if (!user) {
      sendJson(res, 401, { ok: false, reason: 'Login session expire ho gaya. Login karke payment id se verify karo.' });
      return;
    }

    const body = await readJsonBody(req);
    const razorpayOrderId = String(body.razorpay_order_id || '');
    const razorpayPaymentId = String(body.razorpay_payment_id || '');
    const signature = String(body.razorpay_signature || '');

    if (!verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, signature, paymentsEnv().keySecret)) {
      sendJson(res, 400, { ok: false, reason: 'Payment signature verify nahi hua.' });
      return;
    }

    const rows = await supabaseRest(
      `/orders?select=*&razorpay_order_id=eq.${encodeURIComponent(razorpayOrderId)}&limit=1`,
      { method: 'GET' }
    );
    const order = Array.isArray(rows) ? rows[0] : null;
    if (!order) {
      sendJson(res, 404, { ok: false, reason: 'Order nahi mila.' });
      return;
    }
    if (String(order.user_id) !== user.id) {
      sendJson(res, 403, { ok: false, reason: 'Ye order is account ka nahi hai.' });
      return;
    }

    // Idempotent: pehle se paid hai to wahi entitlement expiry batao.
    if (order.status === 'paid' && String(order.razorpay_payment_id || '') === razorpayPaymentId) {
      const ents = await supabaseRest(
        `/entitlements?select=expires_at&order_id=eq.${order.id}&order=expires_at.desc&limit=1`,
        { method: 'GET' }
      );
      sendJson(res, 200, {
        ok: true,
        alreadyVerified: true,
        expiresAt: Array.isArray(ents) && ents[0] ? ents[0].expires_at : null
      });
      return;
    }
    if (order.status === 'paid') {
      sendJson(res, 409, { ok: false, reason: 'Order pehle se kisi aur payment se paid hai.' });
      return;
    }

    // Razorpay se order amount dobara confirm (tamper guard).
    const remote = await razorpayFetchOrder(razorpayOrderId);
    if (Number(remote.amount) !== Number(order.amount_paise) || String(remote.currency) !== 'INR') {
      sendJson(res, 400, { ok: false, reason: 'Payment amount match nahi hua.' });
      return;
    }

    const plan = Object.values(PRO_PLANS_SERVER).find((p) => p.dbPlan === String(order.plan));
    if (!plan) {
      sendJson(res, 400, { ok: false, reason: 'Unknown plan on order.' });
      return;
    }

    // Order paid mark karo (payment_id unique hai — replay yahi rukega).
    await supabaseRest(`/orders?id=eq.${order.id}&status=neq.paid`, {
      method: 'PATCH',
      body: { status: 'paid', razorpay_payment_id: razorpayPaymentId }
    });

    // Active entitlement bacha hai to expiry uske aage badhao.
    const active = await supabaseRest(
      `/entitlements?select=expires_at&user_id=eq.${user.id}&expires_at=gt.${encodeURIComponent(new Date().toISOString())}&order=expires_at.desc&limit=1`,
      { method: 'GET' }
    );
    const currentExpiry =
      Array.isArray(active) && active[0]?.expires_at ? new Date(active[0].expires_at) : null;
    const expiresAt = computeProExpiry(new Date(), currentExpiry, plan.durationDays);

    await supabaseRest('/entitlements', {
      method: 'POST',
      body: {
        user_id: user.id,
        plan: plan.dbPlan,
        expires_at: expiresAt.toISOString(),
        order_id: order.id
      }
    });

    sendJson(res, 200, { ok: true, alreadyVerified: false, expiresAt: expiresAt.toISOString(), planId: plan.id });
  } catch (err) {
    sendJson(res, 502, {
      ok: false,
      reason: 'Payment verify nahi ho paya. Paisa kata hai to payment id sambhal kar rakho aur phir try karo.'
    });
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const url = new URL(req.url || '/', 'https://www.typingwallah.co.in');
  const action = url.searchParams.get('action') || '';
  if (action === 'config') return configHandler(req, res);
  if (action === 'create-order') return createOrderHandler(req, res);
  if (action === 'verify') return verifyHandler(req, res);
  sendJson(res, 404, { ok: false, reason: 'Unknown payments action.' });
}
