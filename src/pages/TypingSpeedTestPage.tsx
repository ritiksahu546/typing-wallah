import React from 'react';
import { Zap, Target, Keyboard, Gauge } from 'lucide-react';
import { SpeedLab } from '../components/SpeedLab';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ActivePage } from '../types';

interface Props { onNavigate: (page: ActivePage) => void; }

/** Dedicated SEO landing page for the clean Speed Lab test. */
export const TypingSpeedTestPage: React.FC<Props> = ({ onNavigate }) => (
  <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
    <Breadcrumbs items={[{ label: 'Home', page: 'home' }, { label: 'Typing Speed Test' }]} onNavigate={onNavigate} />
    <header className="space-y-3">
      <p className="text-xs font-black uppercase tracking-widest text-blue-700 dark:text-blue-300 inline-flex items-center gap-1.5">
        <Zap className="w-4 h-4" /> Speed Lab
      </p>
      <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">Free Typing Speed Test — Check Your WPM in 15, 30 or 60 Seconds</h1>
      <p className="text-slate-700 dark:text-slate-300 max-w-3xl">
        A clean English typing speed test with live WPM and accuracy, no sign-up and no exam clutter.
        Finish a round and the Weak-Key Drill builds your next test around the keys you miss most, so
        practice targets your actual weak spots instead of random words.
      </p>
    </header>

    <SpeedLab />

    <section aria-label="How the typing speed test works" className="grid sm:grid-cols-3 gap-4">
      {[
        { icon: Gauge, title: 'How WPM is counted', body: 'Words per minute uses the standard 5 characters = 1 word rule, counting only correct characters. Accuracy is correct characters divided by everything you typed.' },
        { icon: Target, title: 'Weak-Key Drill', body: 'Every missed key is remembered on this device only. Switch to Weak-Key Drill and the word stream is rebuilt around those keys until they stop slowing you down.' },
        { icon: Keyboard, title: 'Keyboard friendly', body: 'Click the test and start typing — the timer starts on your first key. Space moves to the next word. Press Tab to move focus normally, or use the Restart button for a fresh round.' },
      ].map(({ icon: Icon, title, body }) => (
        <article key={title} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-2">
          <h2 className="font-black text-slate-900 dark:text-white inline-flex items-center gap-2"><Icon className="w-5 h-5 text-blue-700 dark:text-blue-300" />{title}</h2>
          <p className="text-sm text-slate-700 dark:text-slate-300">{body}</p>
        </article>
      ))}
    </section>

    <section aria-label="Typing speed questions" className="space-y-4">
      <h2 className="text-2xl font-black text-slate-900 dark:text-white">Typing Speed Test — Quick Answers</h2>
      {[
        ['What is a good typing speed?', 'Around 40 WPM is a solid everyday speed. Most government clerical typing tests ask for 30–40 WPM, while court, transcription and data-entry roles often expect 50 WPM or more with high accuracy.'],
        ['Is this typing speed test free?', 'Yes. The Speed Lab test and Weak-Key Drill are free for guests with no sign-up. Your best score and weak keys stay in your own browser.'],
        ['How do I improve my typing speed?', 'Short daily rounds beat rare long sessions. Test once, drill your weak keys, then take an exam-pattern test so speed transfers to real passages under a timer.'],
      ].map(([q, a]) => (
        <article key={q} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
          <h3 className="font-bold text-slate-900 dark:text-white">{q}</h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{a}</p>
        </article>
      ))}
      <p className="text-sm text-slate-700 dark:text-slate-300">
        Preparing for a government exam instead?{' '}
        <button type="button" onClick={() => onNavigate('exams')} className="font-bold text-blue-700 dark:text-blue-300 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">Browse exam typing tests</button>
        {' '}or{' '}
        <button type="button" onClick={() => onNavigate('english-typing')} className="font-bold text-blue-700 dark:text-blue-300 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">practice English exam passages</button>.
      </p>
    </section>
  </div>
);
