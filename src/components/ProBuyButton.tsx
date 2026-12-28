import React, { useEffect, useState } from 'react';
import { Clock, Sparkles } from 'lucide-react';
import type { PlanDefinition } from '../config/plans';
import { fetchPaymentsConfig, startProCheckout } from '../services/payments';

/**
 * Pro buy button — server config ke hisaab se:
 * - Keys Vercel me nahi (enabled:false) → "Coming Soon", disabled (aaj jaisa).
 * - Keys aa gayi → Razorpay checkout; login na ho to login page.
 * Free core isse kabhi band nahi hota.
 */
export const ProBuyButton: React.FC<{
  plan: PlanDefinition;
  className?: string;
  onSuccess?: () => void;
}> = ({ plan, className, onSuccess }) => {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchPaymentsConfig().then((cfg) => {
      if (alive) setEnabled(cfg.enabled);
    });
    return () => {
      alive = false;
    };
  }, []);

  const handleClick = async () => {
    if (!enabled || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await startProCheckout(plan.id);
      if (result.status === 'success') {
        setMessage(
          result.expiresAt
            ? `Pro active ho gaya! Valid till ${new Date(result.expiresAt).toLocaleDateString('en-IN')}. Page refresh karke dekho.`
            : 'Pro active ho gaya! Page refresh karke dekho.'
        );
        if (onSuccess) onSuccess();
      } else if (result.status === 'login_required') {
        window.location.assign('/login');
        return;
      } else if (result.status === 'error') {
        setMessage(
          result.paymentId ? `${result.message} (Payment ID: ${result.paymentId})` : result.message
        );
      }
      // cancelled: chup chaap, koi paisa nahi kata
    } finally {
      setBusy(false);
    }
  };

  if (!enabled) {
    return (
      <button
        id={`buy-${plan.id}-btn`}
        type="button"
        disabled
        className={
          className ||
          'w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold text-xs flex items-center justify-center gap-1.5 cursor-not-allowed'
        }
      >
        <Clock className="w-4 h-4" />
        <span>{plan.ctaLabel}</span>
      </button>
    );
  }

  return (
    <div className="w-full">
      <button
        id={`buy-${plan.id}-btn`}
        type="button"
        disabled={busy}
        onClick={handleClick}
        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
      >
        <Sparkles className="w-4 h-4" />
        <span>{busy ? 'Checkout khul raha hai…' : `${plan.name} lo — ${plan.priceDisplay}`}</span>
      </button>
      {message && (
        <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300" role="status">
          {message}
        </p>
      )}
    </div>
  );
};
