import React, { useMemo } from 'react';
import { WeakKeyStat } from '../types';

interface KeyboardErrorHeatmapProps {
  weakKeys: WeakKeyStat[];
}

const QWERTY_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/']
];

function getHeatClass(missRate: number, hasData: boolean): string {
  if (!hasData) {
    return 'bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700';
  }
  if (missRate >= 35) {
    return 'bg-rose-600 text-white border-rose-700 font-black shadow-xs';
  }
  if (missRate >= 20) {
    return 'bg-amber-500 text-slate-950 border-amber-600 font-bold';
  }
  return 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700 font-bold';
}

export const KeyboardErrorHeatmap: React.FC<KeyboardErrorHeatmapProps> = ({ weakKeys }) => {
  const keyMap = useMemo(() => {
    const map = new Map<string, WeakKeyStat>();
    for (const wk of weakKeys) {
      map.set(wk.key.toLowerCase(), wk);
    }
    return map;
  }, [weakKeys]);

  const nonAsciiWeakKeys = useMemo(
    () => weakKeys.filter((wk) => !/^[a-z0-9;,./]$/i.test(wk.key)),
    [weakKeys]
  );

  return (
    <div id="keyboard-error-heatmap" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-semibold">Keyboard Error Heatmap (from real test mistakes)</span>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-100 border border-amber-300 inline-block" />
            &lt;20%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
            20–34%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" />
            35%+
          </span>
        </div>
      </div>

      {/* Scroll-safe QWERTY matrix for mobile & desktop */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[340px] space-y-1.5">
          {QWERTY_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="flex justify-center gap-1"
              style={{ paddingLeft: `${rowIdx * 8}px` }}
            >
              {row.map((key) => {
                const stat = keyMap.get(key);
                const title = stat
                  ? `Key "${key.toUpperCase()}": ${stat.errorCount} misses / ${stat.expectedCount} expected (${stat.missRate}%)`
                  : `Key "${key.toUpperCase()}": No recorded errors`;
                return (
                  <div
                    key={key}
                    title={title}
                    aria-label={title}
                    className={`w-7 h-8 sm:w-9 sm:h-9 rounded-lg border flex flex-col items-center justify-center text-[11px] sm:text-xs uppercase transition-colors ${getHeatClass(
                      stat?.missRate || 0,
                      Boolean(stat)
                    )}`}
                  >
                    <span>{key}</span>
                    {stat && (
                      <span className="text-[8px] leading-none opacity-90 tabular-nums">
                        {Math.round(stat.missRate)}%
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Devanagari / Punctuation weak characters */}
      {nonAsciiWeakKeys.length > 0 && (
        <div className="pt-1 space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Hindi / Special Weak Characters:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {nonAsciiWeakKeys.map((wk) => (
              <span
                key={wk.key}
                className={`px-2.5 py-1 rounded-lg border text-xs font-hindi tabular-nums ${getHeatClass(
                  wk.missRate,
                  true
                )}`}
              >
                {wk.displayKey} • {wk.errorCount} err ({wk.missRate}%)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
