import React, { useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout } from '../types';
import { PASSAGES_DATA } from '../data/passages';
import { HINDI_EXAM_BENCHMARKS, HINDI_TYPING_FAQS } from '../data/seoContent';
import { VirtualKeyboardMap } from '../components/VirtualKeyboardMap';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  Globe,
  Keyboard,
  Play,
  CheckCircle2,
  BookOpen,
  Award,
  Sparkles,
  HelpCircle
} from 'lucide-react';

interface HindiTypingPageProps {
  onStartTest: (examId?: ExamId, lang?: 'english' | 'hindi', duration?: number, layout?: HindiKeyboardLayout, passageId?: string) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const HindiTypingPage: React.FC<HindiTypingPageProps> = ({
  onStartTest,
  onNavigate
}) => {
  const [layout, setLayout] = useState<HindiKeyboardLayout>('remington_gail');
  const [duration, setDuration] = useState<number>(300);
  const [showLayoutMap, setShowLayoutMap] = useState(false);

  const hindiPassages = PASSAGES_DATA.filter((p) => p.language === 'hindi');

  return (
    <div id="hindi-typing-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Hindi Typing Test' }
        ]}
        onNavigate={onNavigate}
      />
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-amber-700 via-orange-800 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
          <Globe className="w-3.5 h-3.5 text-amber-300" />
          <span>Mangal Unicode Standard • CPCT, UPSSSC & High Court</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
          Hindi Typing Master Hub
        </h1>

        <p className="text-sm sm:text-base text-amber-100 max-w-3xl leading-relaxed">
          The ultimate Hindi typing training simulator. Practice on authentic government exam passages with complete support for <strong>Remington GAIL</strong> (typewriter keyboard), <strong>InScript</strong> (Government of India standard) and <strong>Kruti Dev 010</strong> key positions on Mangal Unicode font.
        </p>

        {/* Quick Launch & Layout Controls */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onStartTest('cpct', 'hindi', duration, layout)}
            className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all flex items-center space-x-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Hindi Practice ({duration / 60}m)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLayoutMap(!showLayoutMap)}
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-colors flex items-center space-x-1.5"
          >
            <Keyboard className="w-4 h-4" />
            <span>{showLayoutMap ? 'Hide Keyboard Layout' : 'Open Virtual Keyboard Map'}</span>
          </button>
        </div>
      </div>

      {/* Configurator Box */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Keyboard Layout
            </label>
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLayout('remington_gail')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  layout === 'remington_gail' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                Remington GAIL
              </button>
              <button
                type="button"
                onClick={() => setLayout('inscript')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  layout === 'inscript' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                InScript
              </button>
              <button
                type="button"
                onClick={() => setLayout('krutidev')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  layout === 'krutidev' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                Kruti Dev 010
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Test Duration
            </label>
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              {[60, 180, 300, 600, 900].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setDuration(s)}
                  className={`px-2.5 py-1.5 rounded-lg transition-all ${
                    duration === s ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {s / 60}m
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onStartTest('cpct', 'hindi', duration, layout)}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow-xs"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Launch Now</span>
        </button>
      </div>

      {/* Keyboard Map Viewer */}
      {showLayoutMap && (
        <VirtualKeyboardMap
          layout={layout}
          onClose={() => setShowLayoutMap(false)}
        />
      )}

      {/* Key Layout Differences & Ligature Guide */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-600" />
            <h2 className="font-bold text-slate-900 text-base">
              Remington GAIL Guide (Mangal Unicode)
            </h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Typewriter-style Mangal Unicode layout. Keystrokes map directly to traditional Hindi typewriter positions using standard Mangal Unicode characters.
          </p>
          <ul className="space-y-1.5 text-xs text-slate-600">
            <li>• <strong>k</strong> = ा (Aa Matra), <strong>s</strong> = े (E Matra), <strong>a</strong> = ं (Anusvara)</li>
            <li>• <strong>e</strong> = म, <strong>Shift+e</strong> = म्, <strong>r</strong> = त, <strong>j</strong> = र, <strong>g</strong> = ह</li>
            <li>• <strong>f</strong> = ि (Chhoti I Matra), <strong>h</strong> = ी (Badi I Matra)</li>
            <li>• <strong>d</strong> = क, <strong>Shift+d</strong> = क् (Half Ka), <strong>=</strong> = ् (Halant / Virama)</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-slate-900 text-base">
              InScript Layout Guide (BIS IS 13194 / C-DAC)
            </h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            The national phonetic standard layout: Left hand controls vowels and matras, while Right hand controls Devanagari consonants.
          </p>
          <ul className="space-y-1.5 text-xs text-slate-600">
            <li>• <strong>d</strong> = ् (Halant / Virama — joins any two consonants into conjuncts)</li>
            <li>• <strong>k</strong> = क, <strong>l</strong> = त, <strong>j</strong> = र, <strong>h</strong> = प, <strong>u</strong> = ह</li>
            <li>• <strong>e</strong> = ा, <strong>f</strong> = ि, <strong>r</strong> = ी, <strong>g</strong> = ु, <strong>t</strong> = ू, <strong>w</strong> = ै</li>
            <li>• Standardized across Windows and Linux with zero Alt-code memorization</li>
          </ul>
        </div>
      </div>

      {/* Hindi Government Exam Benchmarks Table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Hindi Typing Speed &amp; Layout Requirements by Exam
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Verified Hindi qualifying speeds, durations, and permissible error thresholds across central and state exams.
            </p>
          </div>
          <a
            href="/mp-cpct-typing-test"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                onNavigate('cpct');
              }
            }}
            className="text-xs font-bold text-amber-700 hover:text-amber-800 underline underline-offset-4"
          >
            Open Dedicated MP CPCT Portal →
          </a>
        </div>

        <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] tracking-wider">
                <th className="py-3 px-4 font-bold">Examination</th>
                <th className="py-3 px-4 font-bold">Duration</th>
                <th className="py-3 px-4 font-bold">Hindi Qualifying Speed</th>
                <th className="py-3 px-4 font-bold">Evaluation &amp; Error Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {HINDI_EXAM_BENCHMARKS.map((row) => (
                <tr key={row.examId} className="hover:bg-amber-50/40 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">
                    <a
                      href={`/exam/${row.examId}`}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                          e.preventDefault();
                          onNavigate('exam-detail', row.examId);
                        }
                      }}
                      className="text-blue-700 hover:underline"
                    >
                      {row.examName}
                    </a>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">{row.durationLabel}</td>
                  <td className="py-3 px-4 font-semibold text-amber-800">{row.hindiTarget}</td>
                  <td className="py-3 px-4 text-slate-600">{row.errorRule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Hindi Practice Passages */}
      <div className="space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Curated Hindi Passages for Government Exams
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hindiPassages.map((pass) => (
            <div
              key={pass.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 rounded font-bold bg-amber-50 text-amber-800 border border-amber-200 capitalize">
                    {pass.difficulty.replace('_', ' ')}
                  </span>
                  <span className="text-slate-400">{pass.wordCount} words</span>
                </div>
                <h3 className="font-bold text-slate-900 text-base mt-2 font-hindi">{pass.title}</h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-3 font-hindi leading-relaxed">
                  {pass.content}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">{pass.category}</span>
                <button
                  type="button"
                  onClick={() => onStartTest(pass.examId, 'hindi', duration, layout, pass.id)}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center space-x-1"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Start Practice</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hindi Typing FAQs */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Hindi Typing Test Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HINDI_TYPING_FAQS.map((faq, idx) => (
            <article
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-xs"
            >
              <h3 className="text-sm sm:text-base font-bold text-slate-900">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Related Resources */}
      <nav
        aria-label="Related Hindi typing resources"
        className="bg-slate-100 rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 text-xs font-bold"
      >
        <span className="text-slate-500 uppercase tracking-wider text-[11px]">Related Guides:</span>
        <a
          href="/typing-test"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              onNavigate('typing-test');
            }
          }}
          className="text-blue-700 hover:underline"
        >
          Online Typing Test Simulator
        </a>
        <span aria-hidden="true" className="text-slate-300">•</span>
        <a
          href="/english-typing-test"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              onNavigate('english-typing');
            }
          }}
          className="text-blue-700 hover:underline"
        >
          English Typing Master Hub
        </a>
        <span aria-hidden="true" className="text-slate-300">•</span>
        <a
          href="/learn-touch-typing"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              onNavigate('touch-typing');
            }
          }}
          className="text-blue-700 hover:underline"
        >
          Learn Touch Typing Course
        </a>
        <span aria-hidden="true" className="text-slate-300">•</span>
        <a
          href="/blog"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              onNavigate('blog');
            }
          }}
          className="text-blue-700 hover:underline"
        >
          InScript vs Remington GAIL Guide
        </a>
      </nav>
    </div>
  );
};
