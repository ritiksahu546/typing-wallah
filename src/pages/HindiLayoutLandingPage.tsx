import React from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout } from '../types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { getHindiLayoutMeta } from '../engine/hindiKeyboards';
import { CheckCircle2, Keyboard, Play, ShieldCheck, AlertTriangle } from 'lucide-react';

export type VerifiedHindiLayout = 'remington_gail' | 'remington_cbi' | 'inscript';

interface LayoutGuideContent {
  layout: VerifiedHindiLayout;
  path: string;
  pageTitle: string;
  subtitle: string;
  badge: string;
  keyOrderExplain: string;
  recommendedExams: { examId: ExamId; name: string; target: string; note: string }[];
  keyTips: string[];
  faqs: { q: string; a: string }[];
}

export const VERIFIED_LAYOUT_PAGES: Record<VerifiedHindiLayout, LayoutGuideContent> = {
  remington_gail: {
    layout: 'remington_gail',
    path: '/remington-gail-hindi-typing',
    pageTitle: 'Remington GAIL Hindi Typing Test (Mangal Unicode)',
    subtitle:
      'Practice MP CPCT, SSC, High Court, and BSSC Hindi typing using the verified Mangal Unicode Remington GAIL layout with visual pre-consonant chhoti-i (f + consonant) and reph (Z) order.',
    badge: 'Verified Active Layout • Visual Order',
    keyOrderExplain:
      'In Remington GAIL (Hindi Indic Input 3 / MP CPCT), you type the chhoti-i matra (f / ि) before the consonant — just like a traditional Hindi typewriter — while the engine outputs standard NFC Mangal Unicode.',
    recommendedExams: [
      { examId: 'cpct', name: 'MP CPCT Hindi', target: '20 WPM / 15 Min', note: 'MAP_IT accepts Remington GAIL Mangal' },
      { examId: 'ssc-chsl', name: 'SSC CHSL Hindi', target: '30 WPM / 10 Min', note: 'Indic Unicode Remington support' },
      { examId: 'high-court', name: 'High Court / District Court', target: '25–30 WPM', note: 'Check specific state notification' },
      { examId: 'bssc-bihar', name: 'BSSC Inter Level', target: '30 WPM / 10 Min', note: 'Mangal Remington GAIL standard' }
    ],
    keyTips: [
      'Type `f` before the consonant to produce `कि` (`f` + `d` -> `कि`) and before conjunct clusters automatically.',
      'Type `z` after a consonant for ra-padden (`्र`) and Shift+`z` for reph (`र्`).',
      'Use `s` for `े` matra and `,s` / Shift+`s` for `ै` / `ऐ` vowel discipline.',
      'Always enable NFC Mangal Unicode verification instead of legacy ANSI fonts for online portals.'
    ],
    faqs: [
      {
        q: 'Is Remington GAIL the same as Kruti Dev 010?',
        a: 'They share almost the same physical key positions, which makes transitioning easy, but Remington GAIL outputs universal Mangal Unicode (UTF-8) while Kruti Dev 010 is a legacy non-Unicode ANSI font.'
      },
      {
        q: 'Which exams accept Remington GAIL Hindi typing?',
        a: 'MP CPCT (MAP_IT), BSSC, and several state clerical and high court exams accept Mangal Unicode with the Remington GAIL keyboard layout.'
      }
    ]
  },
  remington_cbi: {
    layout: 'remington_cbi',
    path: '/remington-cbi-hindi-typing',
    pageTitle: 'Remington CBI Hindi Typing Test (Mangal Unicode)',
    subtitle:
      'Practice UPSSSC, Central, and State department Hindi typing using the verified Mangal Unicode Remington CBI layout with strict logical typing order (consonant then ि).',
    badge: 'Verified Active Layout • Logical Order',
    keyOrderExplain:
      'Remington CBI uses the same familiar typewriter key positions as Remington GAIL, except every syllable is entered in strict Unicode logical order — consonant first, followed by the matra (`d` + `f` -> `कि`).',
    recommendedExams: [
      { examId: 'upsssc', name: 'UPSSSC Junior Assistant', target: '25 WPM / 5 Min', note: 'Mangal Unicode option' },
      { examId: 'ssc-chsl', name: 'SSC CHSL Hindi', target: '30 WPM / 10 Min', note: 'Central Indic Input 3 standard' },
      { examId: 'cpct', name: 'MP CPCT Hindi', target: '20 WPM / 15 Min', note: 'GAIL/InScript primary — check admit card' }
    ],
    keyTips: [
      'Type the consonant FIRST and the matra SECOND (`d` + `f` -> `कि`).',
      'If you already know Remington GAIL, keep the same key memory and simply change matra sequencing.',
      'Verify whether your specific exam hall uses Remington GAIL (visual order) or Remington CBI (logical order) before test day.'
    ],
    faqs: [
      {
        q: 'What is the main difference between Remington GAIL and Remington CBI?',
        a: 'Both output standard Mangal Unicode and share key locations, but GAIL uses visual typewriter order (ि before consonant) while CBI uses strict logical Unicode order (consonant before ि).'
      },
      {
        q: 'Is Remington CBI verified on Typing Wallah?',
        a: 'Yes. Every key position and logical chhoti-i ordering rule is unit-tested in our Hindi keyboard engine.'
      }
    ]
  },
  inscript: {
    layout: 'inscript',
    path: '/inscript-hindi-typing',
    pageTitle: 'InScript Hindi Typing Test (BIS IS 13194 Mangal Unicode)',
    subtitle:
      'Practice the official Government of India BIS IS 13194 InScript keyboard layout in Mangal Unicode — phonetic vowel placement on the left hand and consonants on the right hand.',
    badge: 'Verified Active Layout • BIS IS 13194',
    keyOrderExplain:
      'InScript is the official Government of India standard (BIS IS 13194). All vowel matras (and Shifted full vowels) sit on the left hand, while consonants (and aspirated pairs on Shift) sit logically on the right hand.',
    recommendedExams: [
      { examId: 'cpct', name: 'MP CPCT Hindi', target: '20 WPM / 15 Min', note: 'Officially supported BIS layout' },
      { examId: 'rrb-ntpc', name: 'RRB NTPC Hindi', target: '25 WPM / 10 Min', note: 'Standard Unicode option' },
      { examId: 'upsssc', name: 'UPSSSC Junior Assistant', target: '25 WPM / 5 Min', note: 'Standard Mangal InScript' },
      { examId: 'ssc-chsl', name: 'SSC CHSL Hindi', target: '30 WPM / 10 Min', note: 'Built-in Windows Hindi Traditional' }
    ],
    keyTips: [
      'Master the left-hand vowel bank (`e`/`a`/`s`/`f`/`g` for `ा`/`ो`/`े`/`ि`/`ु`) with Shift yielding full vowels.',
      'Press `d` for halant (`्`) to join any two consonants into a clean conjunct.',
      'InScript stays uniform across Windows, Linux, macOS, and government exam portals without third-party drivers.'
    ],
    faqs: [
      {
        q: 'Why is InScript recommended for new Hindi typing learners?',
        a: 'InScript is scientifically organized (left-hand vowels, right-hand consonants), standardized by BIS IS 13194, and works natively on every computer and government exam simulator.'
      },
      {
        q: 'Does InScript work on mobile and desktop browsers here?',
        a: 'Yes. Our built-in QWERTY-to-InScript mapper lets you practice directly inside the browser without installing any desktop IME.'
      }
    ]
  }
};

interface HindiLayoutLandingPageProps {
  layout: VerifiedHindiLayout;
  onStartTest: (
    examId?: ExamId,
    lang?: 'english' | 'hindi',
    duration?: number,
    layout?: HindiKeyboardLayout
  ) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const HindiLayoutLandingPage: React.FC<HindiLayoutLandingPageProps> = ({
  layout,
  onStartTest,
  onNavigate
}) => {
  const guide = VERIFIED_LAYOUT_PAGES[layout];
  const meta = getHindiLayoutMeta(layout);

  return (
    <div id={`layout-seo-page-${layout}`} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Hindi Typing Test', page: 'hindi-typing' },
          { label: meta?.shortLabel || guide.layout }
        ]}
        onNavigate={onNavigate}
      />

      <header className="rounded-3xl bg-[#0b1f3a] text-white p-6 sm:p-10 shadow-xl space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{guide.badge}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{guide.pageTitle}</h1>
        <p className="text-sm sm:text-base text-blue-100 max-w-3xl leading-relaxed">
          {guide.subtitle}
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => onStartTest(guide.recommendedExams[0]?.examId || 'cpct', 'hindi', 900, layout)}
            className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start {meta?.shortLabel} Test (15 Min)</span>
          </button>
          <button
            type="button"
            onClick={() => onStartTest(guide.recommendedExams[0]?.examId || 'cpct', 'hindi', 300, layout)}
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm inline-flex items-center gap-2 border border-white/20 cursor-pointer"
          >
            <Keyboard className="w-4 h-4" />
            <span>5-Min Quick Drill</span>
          </button>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <h2 className="text-lg font-black text-slate-900 dark:text-white">How Key Ordering Works</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {guide.keyOrderExplain}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Encoding: <strong>{meta?.encodingLabel}</strong>
          </p>
        </article>

        <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Practical Speed Tips</h2>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {guide.keyTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
          Recommended Government Exams for {meta?.shortLabel}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[11px]">
                <th className="py-2.5 pr-4">Exam</th>
                <th className="py-2.5 pr-4">Target Benchmark</th>
                <th className="py-2.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {guide.recommendedExams.map((row) => (
                <tr key={row.examId}>
                  <td className="py-3 pr-4 font-bold text-blue-700 dark:text-blue-400">
                    <button
                      type="button"
                      onClick={() => onNavigate('exam-detail', row.examId)}
                      className="hover:underline cursor-pointer text-left"
                    >
                      {row.name}
                    </button>
                  </td>
                  <td className="py-3 pr-4 font-semibold tabular-nums">{row.target}</td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-5 flex items-start gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong>Legacy Font Honesty Notice:</strong> Live Kruti Dev 010 and DevLys 010 ANSI typing are intentionally gated until legally licensed font assets and full Alt-code conjunct verification are complete. To practice legacy passages today, convert them cleanly into Mangal Unicode using our{' '}
          <button
            type="button"
            onClick={() => onNavigate('font-converter')}
            className="underline font-bold cursor-pointer"
          >
            Hindi Font Converter
          </button>
          .
        </p>
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-lg font-black text-slate-900 dark:text-white">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guide.faqs.map((faq, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">{faq.q}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
