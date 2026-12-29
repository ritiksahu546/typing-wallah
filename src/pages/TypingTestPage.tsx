import React, { useState } from 'react';
import { ActivePage, DailyChallengeContext, ExamId, HindiKeyboardLayout, UserProfile } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { EXAM_SPEED_BENCHMARKS, TYPING_TEST_FAQS } from '../data/seoContent';
import { getPathForRoute } from '../utils/seo';
import { StorageService } from '../services/storageService';
import { SubscriptionModal } from '../components/SubscriptionModal';
import { AuthenticExamTyping } from '../components/AuthenticExamTyping';
import { PageHead } from '../components/PageHead';

interface TypingTestPageProps {
  initialExamId?: ExamId;
  initialLanguage?: 'english' | 'hindi';
  initialDuration?: number;
  initialLayout?: HindiKeyboardLayout;
  initialMode?: 'exam' | 'practice';
  initialPassageId?: string;
  dailyChallengeContext?: DailyChallengeContext | null;
  onClearDailyChallengeContext?: () => void;
  showGuideSection?: boolean;
  user: UserProfile;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const TypingTestPage: React.FC<TypingTestPageProps> = ({
  initialExamId = 'patna-hc',
  initialLanguage = 'english',
  initialDuration = 600,
  initialLayout = 'remington_gail',
  initialMode = 'practice',
  initialPassageId,
  dailyChallengeContext = null,
  onClearDailyChallengeContext,
  showGuideSection = false,
  user,
  onNavigate
}) => {
  const [isPro, setIsPro] = useState<boolean>(() => StorageService.isUserPro());
  const [showSubModal, setShowSubModal] = useState<boolean>(false);

  const currentExam = EXAMS_DATA[initialExamId] || EXAMS_DATA['patna-hc'];

  const handleInternalLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: ActivePage,
    examId?: ExamId
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate(page, examId);
    }
  };

  return (
    <div className="w-full h-full min-h-screen bg-[#f7f8fc] dark:bg-[#121316]">
      {/* Head lab ke edge se align: lab full-width hai, isliye head bhi
          centered container me nahi — warna title side se kata ajeeb lagta hai */}
      <div className="w-full px-3 sm:px-4 [&_.tw-page-head]:!pt-3 [&_.tw-page-head]:!pb-2 [&_.tw-crumb]:!mb-2 [&_h1]:!text-[26px] sm:[&_h1]:!text-[32px] [&_h1]:!mb-1 [&_.tw-page-head_p]:!text-sm"><PageHead title="Typing practice" crumb="Practice" desc="A focused practice workspace with clear live metrics and locally saved results." onNavigate={onNavigate} /></div>
      <AuthenticExamTyping
        user={user}
        initialExamId={initialExamId}
        initialLanguage={initialLanguage}
        initialDuration={initialDuration}
        initialLayout={initialLayout}
        initialMode={initialMode}
        initialPassageId={initialPassageId}
        dailyChallengeContext={dailyChallengeContext}
        onClearDailyChallengeContext={onClearDailyChallengeContext}
        onNavigate={onNavigate}
        onOpenSubscriptionModal={() => setShowSubModal(true)}
        isUserPro={isPro}
      />

      {showGuideSection && (
        <section
          aria-labelledby="typing-simulator-guide-heading"
          className="bg-[#16181d] border-t border-slate-800 text-slate-200 py-14 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            {/* Overview & Semantic H1 */}
            <header className="space-y-3 max-w-4xl">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Typing Wallah Exam-Grade Simulator
              </p>
              <h2 id="typing-simulator-guide-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight"
              >
                Online Government Exam Typing Test Simulator</h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Practice timed English (QWERTY) and Hindi (Mangal Unicode — Remington GAIL and InScript) typing tests using the same split-screen layout, countdown timer, and mistake evaluation standards used across Indian central and state recruitment exams. Choose 1, 2, 3, 5, 10, or 15-minute durations, paste your own custom passage (stored privately in your browser), and switch between Practice Mode and Exam Mode at any time.
              </p>
            </header>

            {/* Scoring Formulas (AEO Direct Answers) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <article className="rounded-2xl bg-[#1d2027] border border-slate-800 p-5 space-y-2">
                <h2 className="text-base font-bold text-white">Gross WPM &amp; Net WPM Formula</h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Following the 5-character word standard, <strong>Gross WPM</strong> equals (Total Characters Typed ÷ 5) ÷ Elapsed Minutes. <strong>Net WPM</strong> deducts exam-specific mistake penalties from gross output so accuracy directly determines your qualifying score.
                </p>
              </article>

              <article className="rounded-2xl bg-[#1d2027] border border-slate-800 p-5 space-y-2">
                <h2 className="text-base font-bold text-white">KDPH (Key Depressions Per Hour)</h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <strong>KDPH</strong> = (Total Key Depressions ÷ Minutes) × 60. SSC CHSL English requires 1,750 key depressions in 10 minutes (10,500 KDPH / 35 WPM), while SSC CGL DEST requires 2,000 key depressions in 15 minutes (8,000 KDPH / ~27 WPM).
                </p>
              </article>

              <article className="rounded-2xl bg-[#1d2027] border border-slate-800 p-5 space-y-2">
                <h2 className="text-base font-bold text-white">Full Mistakes vs. Half Mistakes</h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Omitted words, substituted words, and added words count as <strong>1 Full Mistake</strong>. Spacing errors, wrong capitalization, punctuation slips, and character mismatches count as <strong>0.5 Half Mistakes</strong>.
                </p>
              </article>
            </div>

            {/* Exam Qualifying Cutoffs Table */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Official Typing Speed &amp; Accuracy Cutoffs by Exam
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Compare qualifying speed requirements across major Indian government typing tests and open any exam simulator directly.
                  </p>
                </div>
                <a
                  href={getPathForRoute('exams')}
                  onClick={(e) => handleInternalLink(e, 'exams')}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300 underline underline-offset-4"
                >
                  View all 142 exam simulators →
                </a>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#1d2027]">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/70 text-slate-300 uppercase text-[11px] tracking-wider">
                      <th className="py-3 px-4 font-bold">Examination</th>
                      <th className="py-3 px-4 font-bold">Duration</th>
                      <th className="py-3 px-4 font-bold">English Target</th>
                      <th className="py-3 px-4 font-bold">Hindi Target</th>
                      <th className="py-3 px-4 font-bold">Evaluation &amp; Error Rule</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    {EXAM_SPEED_BENCHMARKS.map((row) => (
                      <tr key={row.examId} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-bold text-white">
                          <a
                            href={getPathForRoute('exam-detail', row.examId)}
                            onClick={(e) => handleInternalLink(e, 'exam-detail', row.examId)}
                            className="text-blue-400 hover:text-blue-300 hover:underline"
                          >
                            {row.examName}
                          </a>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">{row.durationLabel}</td>
                        <td className="py-3 px-4">{row.englishTarget}</td>
                        <td className="py-3 px-4">{row.hindiTarget}</td>
                        <td className="py-3 px-4 text-slate-400">{row.errorRule}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Frequently Asked Questions */}
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Online Typing Test Frequently Asked Questions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TYPING_TEST_FAQS.map((faq, idx) => (
                  <article
                    key={idx}
                    className="rounded-2xl bg-[#1d2027] border border-slate-800 p-5 space-y-2"
                  >
                    <h3 className="text-sm sm:text-base font-bold text-white">{faq.question}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{faq.answer}</p>
                  </article>
                ))}
              </div>
            </div>

            {/* Contextual Internal Links */}
            <nav
              aria-label="Related typing practice hubs"
              className="pt-6 border-t border-slate-800 flex flex-wrap items-center gap-3 text-xs font-semibold"
            >
              <span className="text-slate-400 uppercase tracking-wider text-[11px] font-bold">
                Explore More:
              </span>
              <a
                href={getPathForRoute('english-typing')}
                onClick={(e) => handleInternalLink(e, 'english-typing')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 transition-colors"
              >
                English Typing Master Hub
              </a>
              <a
                href={getPathForRoute('hindi-typing')}
                onClick={(e) => handleInternalLink(e, 'hindi-typing')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 transition-colors"
              >
                Hindi Typing (Remington GAIL &amp; InScript)
              </a>
              <a
                href={getPathForRoute('touch-typing')}
                onClick={(e) => handleInternalLink(e, 'touch-typing')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 transition-colors"
              >
                Learn Touch Typing (92 Lessons)
              </a>
              <a
                href={getPathForRoute('cpct')}
                onClick={(e) => handleInternalLink(e, 'cpct')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                MP CPCT Typing Portal
              </a>
              <a
                href={getPathForRoute('blog')}
                onClick={(e) => handleInternalLink(e, 'blog')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Typing Preparation Guides
              </a>
            </nav>
          </div>
        </section>
      )}

      <SubscriptionModal
        isOpen={showSubModal}
        onClose={() => setShowSubModal(false)}
        selectedExam={currentExam}
        onSuccess={() => {
          setIsPro(StorageService.isUserPro());
        }}
      />
    </div>
  );
};
