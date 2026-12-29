import React, { useEffect, useState } from 'react';
import { ActivePage } from '../types';
import {
  AnalyticsConsentState,
  getAnalyticsConsent,
  isAnalyticsAllowedHost,
  onAnalyticsConsentChange,
  setAnalyticsConsent
} from '../services/analytics';
import { ShieldCheck } from 'lucide-react';

interface AnalyticsConsentBannerProps {
  onNavigate: (page: ActivePage) => void;
  hidden?: boolean;
}

export const AnalyticsConsentBanner: React.FC<AnalyticsConsentBannerProps> = ({
  onNavigate,
  hidden = false
}) => {
  const [consent, setConsent] = useState<AnalyticsConsentState>(() => getAnalyticsConsent());
  const isProdHost = isAnalyticsAllowedHost();

  useEffect(() => {
    return onAnalyticsConsentChange((next) => setConsent(next));
  }, []);

  // Show only on production domain when user hasn't made a choice yet, and never during typing sessions
  if (hidden || !isProdHost || consent !== 'unset') {
    return null;
  }

  return (
    <aside
      role="region"
      aria-label="Analytics privacy preferences"
      className="fixed bottom-[calc(68px+env(safe-area-inset-bottom))] min-[851px]:bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-4 text-xs text-slate-600 dark:text-slate-300"
    >
      <div className="flex items-start gap-2.5">
        <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="space-y-2.5 min-w-0">
          <p className="leading-relaxed">
            <strong className="text-slate-900 dark:text-white">Privacy-first analytics:</strong> Help us improve exam typing simulators using anonymized Google Analytics 4 usage metrics (speed, accuracy, and exam selection). We never send your name, email, user ID, or typed text.{' '}
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 cursor-pointer"
            >
              Privacy Policy
            </button>
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAnalyticsConsent('denied')}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors cursor-pointer"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => setAnalyticsConsent('granted')}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors cursor-pointer"
            >
              Accept Analytics
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
