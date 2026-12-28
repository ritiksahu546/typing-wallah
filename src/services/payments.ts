// Razorpay Pro checkout — client side.
// Secret kabhi frontend me nahi aata: order server banata hai, signature
// server verify karta hai, entitlement server likhta hai. Keys Vercel me
// na hon to config enabled:false deta hai aur UI "Coming Soon" rehti hai —
// free practice hamesha chalu.
import { getValidSupabaseSession } from './supabase';

export interface PaymentsConfig {
  enabled: boolean;
}

let configCache: PaymentsConfig | null = null;

export async function fetchPaymentsConfig(): Promise<PaymentsConfig> {
  if (configCache) return configCache;
  try {
    const res = await fetch('/api/payments?action=config', { headers: { Accept: 'application/json' } });
    const data = await res.json().catch(() => null);
    configCache = { enabled: Boolean(data?.enabled) };
  } catch {
    configCache = { enabled: false };
  }
  return configCache;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

let checkoutScriptPromise: Promise<boolean> | null = null;

function loadRazorpayCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  if (checkoutScriptPromise) return checkoutScriptPromise;
  checkoutScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return checkoutScriptPromise;
}

export type CheckoutResult =
  | { status: 'success'; expiresAt: string | null }
  | { status: 'cancelled' }
  | { status: 'login_required' }
  | { status: 'error'; message: string; paymentId?: string };

async function postJson(path: string, token: string, body: Record<string, unknown>) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

/** Pro checkout kholo. Login (Supabase session) zaroori hai. */
export async function startProCheckout(planId: string): Promise<CheckoutResult> {
  const session = await getValidSupabaseSession();
  if (!session) return { status: 'login_required' };

  const created = await postJson('/api/payments?action=create-order', session.accessToken, { planId });
  if (!created.data?.ok) {
    return { status: 'error', message: String(created.data?.reason || 'Checkout could not be started.') };
  }

  const loaded = await loadRazorpayCheckout();
  if (!loaded || !window.Razorpay) {
    return { status: 'error', message: 'The payment window could not load. Check your internet connection and try again.' };
  }

  const order = created.data;
  return new Promise<CheckoutResult>((resolve) => {
    let settled = false;
    const done = (r: CheckoutResult) => {
      if (!settled) {
        settled = true;
        resolve(r);
      }
    };
    const rzp = new window.Razorpay!({
      key: order.keyId,
      amount: order.amountPaise,
      currency: order.currency || 'INR',
      name: 'TypingWallah',
      description: order.label || 'TypingWallah Pro',
      order_id: order.razorpayOrderId,
      prefill: { email: order.email || session.user.email, name: session.user.displayName },
      theme: { color: '#4f46e5' },
      modal: { ondismiss: () => done({ status: 'cancelled' }) },
      handler: async (response: Record<string, string>) => {
        const verified = await postJson('/api/payments?action=verify', session.accessToken, {
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature
        });
        if (verified.data?.ok) {
          done({ status: 'success', expiresAt: verified.data.expiresAt || null });
        } else {
          done({
            status: 'error',
            message: String(
              verified.data?.reason ||
                'Payment completed but verification failed. Please keep your payment ID safe.'
            ),
            paymentId: response.razorpay_payment_id
          });
        }
      }
    });
    rzp.open();
  });
}
