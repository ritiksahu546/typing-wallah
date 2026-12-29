import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

/**
 * Displays a compact notice only when the device loses network connectivity,
 * reassuring aspirants that local typing practice continues offline.
 */
export const OfflineIndicator: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      id="offline-practice-banner"
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(68px+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 min-[851px]:bottom-4 z-[45] px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-2 border border-amber-600"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Offline Mode — Local typing practice &amp; custom passages remain available</span>
    </div>
  );
};
