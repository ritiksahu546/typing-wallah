// GET /api/payments/config — checkout live hai ya nahi (secret kabhi nahi).
// Keys Vercel me nahi hain to enabled:false, site "Coming Soon" dikhati hai.
import {
  applyOriginGuard,
  paymentsEnabled,
  PRO_PLANS_SERVER,
  sendJson,
  type VercelRequest,
  type VercelResponse
} from '../_lib/razorpayPro';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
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
