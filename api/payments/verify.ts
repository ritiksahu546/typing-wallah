// POST /api/payments/verify { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Signature + Razorpay order amount dono verify hone par hi entitlement banta
// hai. Idempotent: same payment dobara aaye to wahi expiry wapas, naya nahi.
import {
  applyOriginGuard,
  computeProExpiry,
  paymentsEnabled,
  paymentsEnv,
  PRO_PLANS_SERVER,
  razorpayFetchOrder,
  readJsonBody,
  sendJson,
  supabaseRest,
  verifyRazorpaySignature,
  verifySupabaseUser,
  type VercelRequest,
  type VercelResponse
} from '../_lib/razorpayPro';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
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
