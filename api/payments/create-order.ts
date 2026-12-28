// POST /api/payments/create-order { planId }
// Login (Supabase token) zaroori. Amount server plan map se — client jo bhi
// bheje, ignore. Pehle orders row banti hai, fir Razorpay order; paisa tabhi
// katega jab user checkout me pay karega.
import {
  applyOriginGuard,
  paymentsEnabled,
  paymentsEnv,
  PRO_PLANS_SERVER,
  razorpayCreateOrder,
  readJsonBody,
  sendJson,
  supabaseRest,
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
