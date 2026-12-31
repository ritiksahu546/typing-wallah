import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Zap, Target } from 'lucide-react';
import { trackEvent } from '../services/analytics';
import {
  WEAK_KEYS_STORAGE_KEY, SPEED_LAB_BEST_KEY, SPEED_LAB_SECONDS_KEY,
  parseSpeedLabSeconds, parseWeakKeys, recordWeakKey,
  topWeakKeys, buildWordStream, speedStats, scoreTypedWord, speedLabTotals, WeakKeyCounts,
} from '../utils/speedLab';

type Mode = 'clean' | 'weak';

/** Original clean speed test + weak-key drill. No exam clutter, guest free. */
export const SpeedLab: React.FC = () => {
  const [mode, setMode] = useState<Mode>('clean');
  // Homepage Quick card par chuni duration (15/30/60) yahi khule —
  // pehle hamesha 30s khulta tha. ?seconds= link aur session handoff dono.
  const [seconds, setSeconds] = useState<number>(() => {
    if (typeof window === 'undefined') return 30;
    const fromUrl = parseSpeedLabSeconds(new URLSearchParams(window.location.search).get('seconds'));
    if (fromUrl) return fromUrl;
    try {
      const handed = parseSpeedLabSeconds(window.sessionStorage.getItem(SPEED_LAB_SECONDS_KEY));
      window.sessionStorage.removeItem(SPEED_LAB_SECONDS_KEY);
      if (handed) return handed;
    } catch { /* non-fatal */ }
    return 30;
  });
  const [weak, setWeak] = useState<WeakKeyCounts>(() =>
    typeof window === 'undefined' ? {} : parseWeakKeys(window.localStorage.getItem(WEAK_KEYS_STORAGE_KEY)));
  const [best, setBest] = useState<number>(() =>
    typeof window === 'undefined' ? 0 : Number(window.localStorage.getItem(SPEED_LAB_BEST_KEY)) || 0);
  const weakList = useMemo(() => topWeakKeys(weak), [weak]);
  const [words, setWords] = useState<string[]>(() => buildWordStream(60));
  const [wordIdx, setWordIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [done, setDone] = useState<{ correct: number; total: number }[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback((m: Mode = mode) => {
    setWords(buildWordStream(80, m === 'weak' ? topWeakKeys(weak) : []));
    setWordIdx(0); setTyped(''); setDone([]); setStartedAt(null); setFinished(false);
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [mode, weak]);

  useEffect(() => { reset(mode); /* eslint-disable-next-line */ }, [mode, seconds]);

  const elapsed = startedAt ? Math.min(seconds, (now - startedAt) / 1000) : 0;
  const remaining = Math.max(0, Math.ceil(seconds - elapsed));

  useEffect(() => {
    if (!startedAt || finished) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [startedAt, finished]);

  // Live aur final (timer expiry) dono yahi totals use karte hain.
  const totals = speedLabTotals(done, words[wordIdx] || '', typed);
  const stats = speedStats(totals.correct, totals.total, Math.max(elapsed, 1));
  const accuracyLabel = `${stats.accuracy.toFixed(2).replace(/\.?0+$/, '')}%`;

  useEffect(() => {
    if (startedAt && !finished && elapsed >= seconds) {
      setFinished(true);
      if (stats.wpm > best) {
        setBest(stats.wpm);
        try { window.localStorage.setItem(SPEED_LAB_BEST_KEY, String(stats.wpm)); } catch {}
      }
    }
  }, [elapsed, seconds, startedAt, finished, stats.wpm, best]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (finished) return;
    // Tab is never hijacked: keyboard users must be able to move focus
    // out of the test. Restart is the Restart button / Test Again.
    if (e.key === 'Tab') return;
    if (!startedAt && e.key.length === 1) { setStartedAt(Date.now()); setNow(Date.now()); }
    const word = words[wordIdx] || '';
    if (e.key === ' ') {
      e.preventDefault();
      if (!typed) return;
      const scored = scoreTypedWord(word, typed);
      if (scored.weakExpected.length) setWeak((w) => {
        let next = w;
        for (const k of scored.weakExpected) next = recordWeakKey(next, k);
        try { window.localStorage.setItem(WEAK_KEYS_STORAGE_KEY, JSON.stringify(next)); } catch {}
        return next;
      });
      setDone((d) => [...d, { correct: scored.correct, total: scored.total }]);
      setWordIdx((i) => i + 1); setTyped('');
    } else if (e.key === 'Backspace') {
      setTyped((t) => t.slice(0, -1));
    } else if (e.key.length === 1) {
      setTyped((t) => (t.length < word.length + 6 ? t + e.key.toLowerCase() : t));
    }
  };

  const visible = words.slice(Math.max(0, wordIdx - 2), wordIdx + 28);

  return (
    <section aria-label="Speed Lab clean typing test" className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2"><Zap className="w-5 h-5 text-[#b9cf78]" /> Speed Lab</h2>
          <p className="text-xs text-slate-300">Clean speed test, no exam clutter. Weak keys are remembered on this device only.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          {(['clean', 'weak'] as Mode[]).map((m) => (
            <button key={m} type="button" onClick={() => { if (m === 'weak' && mode !== 'weak') trackEvent('weak_key_drill_start', { exam_type: 'speed-lab', test_duration: seconds }); setMode(m); }}
              className={`min-h-[44px] px-4 py-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8aa1ff] ${mode === m ? 'bg-[#b9cf78] text-[#142546]' : 'bg-white/10 text-slate-200'}`}>
              {m === 'clean' ? 'Clean Speed' : 'Weak-Key Drill'}
            </button>
          ))}
          {[15, 30, 60].map((s) => (
            <button key={s} type="button" onClick={() => setSeconds(s)}
              className={`min-h-[44px] min-w-[44px] px-4 py-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8aa1ff] ${seconds === s ? 'bg-blue-600 text-white' : 'bg-white/10 text-slate-200'}`}>{s}s</button>
          ))}
          <button type="button" onClick={() => reset()} aria-label="Restart speed test"
            className="min-h-[44px] px-4 py-2 rounded-full bg-white/10 text-slate-100 inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8aa1ff] items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Restart</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-6 text-sm tabular-nums" aria-live="polite">
        <span><strong className="text-2xl font-black text-[#b9cf78]">{remaining}</strong> sec</span>
        <span><strong className="text-2xl font-black">{startedAt ? stats.wpm : 0}</strong> WPM</span>
        <span><strong className="text-2xl font-black">{accuracyLabel}</strong> accuracy</span>
        {best > 0 && <span className="text-slate-300 self-end">Best {best} WPM</span>}
        {weakList.length > 0 && (
          <span className="self-end inline-flex items-center gap-1 text-slate-300"><Target className="w-4 h-4 text-rose-400" />
            Weak keys: {weakList.map((k) => <kbd key={k} className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 uppercase">{k}</kbd>)}
          </span>
        )}
      </div>

      {finished ? (
        <div className="text-center py-8 space-y-3">
          <p className="text-5xl font-black text-[#b9cf78] tabular-nums">{stats.wpm} WPM</p>
          <p className="text-sm text-slate-300">{accuracyLabel} accuracy • {seconds} seconds{weakList.length ? ` • drill your weak keys: ${weakList.join(' ').toUpperCase()}` : ''}</p>
          <div className="flex justify-center gap-2">
            <button type="button" onClick={() => reset('clean')} className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#b9cf78] text-[#142546] font-black text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8aa1ff]">Test Again</button>
            <button type="button" onClick={() => { trackEvent('weak_key_drill_start', { exam_type: 'speed-lab', test_duration: seconds }); setMode('weak'); }} className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 text-slate-100 font-bold text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8aa1ff]">Weak-Key Drill</button>
          </div>
        </div>
      ) : (
        <div onClick={() => inputRef.current?.focus()} className="tw-typing-box cursor-text rounded-2xl bg-white/5 border border-white/10 p-5 sm:p-7 focus-within:ring-2 focus-within:ring-[#3155cb]">
          {/* Screen-reader ke liye asli reference passage (visual wala
              aria-hidden hai kyunki wo letter-by-letter rang badalta hai). */}
          <p id="speed-lab-reference-passage" className="sr-only">
            Reference passage: {visible.join(' ')}. Current word: {words[wordIdx] || ''}.
            Accuracy counts correct characters including the space between words,
            divided by all typed characters.
          </p>
          <p className="text-xl sm:text-2xl leading-relaxed font-medium text-slate-400 select-none" aria-hidden="true">
            {visible.map((w, vi) => {
              const wi = Math.max(0, wordIdx - 2) + vi;
              if (wi < wordIdx) return <span key={wi} className="text-slate-400">{w} </span>;
              if (wi > wordIdx) return <span key={wi}>{w} </span>;
              return (
                <span key={wi}>
                  {[...w].map((c, ci) => (
                    <span key={ci} className={ci < typed.length ? (typed[ci] === c ? 'text-white' : 'text-rose-400 underline') : ci === typed.length ? 'text-slate-100 border-l-2 border-[#3155cb]' : ''}>{c}</span>
                  ))}
                  {typed.length > w.length && <span className="text-rose-400">{typed.slice(w.length)}</span>}{' '}
                </span>
              );
            })}
          </p>
          <input ref={inputRef} value="" onChange={() => {}} onKeyDown={onKey} autoFocus
            aria-label="Type the words shown in Speed Lab" aria-describedby="speed-lab-reference-passage" autoComplete="off" autoCapitalize="off" spellCheck={false}
            className="sr-only" />
          <p className="text-[11px] text-slate-300 mt-3">{startedAt ? 'Keep typing — space for next word. Tab moves focus; Restart starts a fresh round.' : 'Click here and start typing. Timer starts on your first key.'}</p>
        </div>
      )}
    </section>
  );
};
