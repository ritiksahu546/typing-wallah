import React, { useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { EXAM_DETAILED_GUIDES } from '../data/examSeoGuides';
import { EXAM_SCORING_RULES } from '../data/examScoringRules';
import { PASSAGES_DATA } from '../data/passages';
import { getExamBenchmarkLabel, getExamErrorLimitLabel, getExamLanguageLabel, getExamNativeLabels } from '../data/examNativeLabels';
import { buildExamDirectAnswers, buildExamPatternRows, mergeExamFaqs } from '../data/examAeo';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ExamScoringRulesCard } from '../components/ExamScoringRulesCard';
import {
  Clock,
  Play,
  CheckCircle2,
  AlertCircle,
  FileText,
  HelpCircle,
  Award,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Zap,
  Target,
  X
} from 'lucide-react';

interface ExamDetailPageProps {
  examId: ExamId;
  onStartTest: (
    examId: ExamId,
    lang?: 'english' | 'hindi',
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string,
    challengeContext?: undefined,
    mode?: 'exam' | 'practice'
  ) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const ExamDetailPage: React.FC<ExamDetailPageProps> = ({
  examId,
  onStartTest,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'practice' | 'mock' | 'instructions' | 'faqs'>('overview');
  const [selectedLang, setSelectedLang] = useState<'english' | 'hindi'>('english');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [syllabusOnly, setSyllabusOnly] = useState<boolean>(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Pre-Exam Instructions Modal state
  const [showPreExamModal, setShowPreExamModal] = useState<boolean>(false);
  const [modalLang, setModalLang] = useState<'english' | 'hindi'>('english');
  const [modalMode, setModalMode] = useState<'exam' | 'practice'>('exam');
  const [modalLayout, setModalLayout] = useState<HindiKeyboardLayout>('remington_gail');
  const [modalDuration, setModalDuration] = useState<number>(600);
  const [modalPassageId, setModalPassageId] = useState<string | undefined>(undefined);

  const exam = EXAMS_DATA[examId] || EXAMS_DATA['ssc-chsl'];
  const nativeLabels = getExamNativeLabels(exam);
  const isInternationalExam = exam.category === 'international';
  const isCpctDetail = exam.id === 'cpct';
  const directAnswers = buildExamDirectAnswers(exam);
  const patternRows = buildExamPatternRows(exam);
  const mergedFaqs = mergeExamFaqs(exam);
  const detailedGuide = EXAM_DETAILED_GUIDES[exam.id];
  const examRule = EXAM_SCORING_RULES[exam.id];
  const examPassages = PASSAGES_DATA.filter(
    (p) =>
      p.examId === exam.id ||
      p.targetExams?.includes(exam.id) ||
      p.category.toLowerCase().includes(exam.shortTag.toLowerCase())
  );
  const filteredPracticePassages = examPassages.filter((p) => {
    if (p.language !== selectedLang) return false;
    if (syllabusOnly && !p.isSyllabusPassage) return false;
    if (selectedDifficulty !== 'all') {
      const normalized = p.difficulty === 'exam_level' ? 'hard' : p.difficulty;
      if (normalized !== selectedDifficulty) return false;
    }
    return true;
  });

  const openPreExamModal = (
    lang: 'english' | 'hindi',
    mode: 'exam' | 'practice' = 'exam',
    duration?: number,
    passageId?: string
  ) => {
    setModalLang(lang);
    setModalMode(mode);
    setModalDuration(duration || exam.durationMinutes * 60);
    setModalPassageId(passageId);
    setShowPreExamModal(true);
  };

  const handleLaunchFromModal = () => {
    setShowPreExamModal(false);
    onStartTest(
      exam.id,
      modalLang,
      modalDuration,
      modalLang === 'hindi' ? modalLayout : undefined,
      modalPassageId,
      undefined,
      modalMode
    );
  };

  return (
    <div id="exam-detail-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'All Exams', page: 'exams' },
          { label: isCpctDetail ? 'MP CPCT Exam Pattern' : `${exam.name} Typing Test` }
        ]}
        onNavigate={onNavigate}
      />
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold uppercase tracking-wider">
            {exam.conductedBy}
          </span>
          <span className="text-xs text-white/70">
            {isCpctDetail ? 'Exam Pattern & Scoring Guide' : 'Official Simulation Hub'}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
          {isCpctDetail ? 'MP CPCT Exam Pattern, Syllabus & Scoring Rules' : `${exam.name} Typing Test`}
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          {exam.overview}
        </p>

        {isCpctDetail && (
          <div>
            <a
              href="/mp-cpct-typing-test"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  onNavigate('cpct');
                }
              }}
              className="inline-flex items-center space-x-1.5 text-xs sm:text-sm font-bold text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              <span>Open Primary MP CPCT Typing Test Portal (15-Min Simulator &amp; Keyboard Map)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Quick Launch Buttons */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => openPreExamModal('english', 'exam')}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center space-x-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch {nativeLabels.primaryLanguage} Test ({exam.durationMinutes}m)</span>
          </button>

          {exam.qualifyingHindiWpm && (
            <button
              type="button"
              onClick={() => openPreExamModal('hindi', 'exam')}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all flex items-center space-x-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch {nativeLabels.devanagariLanguage ?? 'Hindi'} Test ({exam.durationMinutes}m)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('mock')}
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-colors cursor-pointer"
          >
            Mock Simulator Mode
          </button>
        </div>
      </div>

      {/* Metric Cards Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center shadow-xs">
          <span className="text-xs font-bold text-slate-400 block uppercase">Duration</span>
          <span className="text-2xl font-black text-slate-900">{exam.durationMinutes} Mins</span>
          <span className="text-[11px] text-slate-400 block mt-0.5">Standard evaluation</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center shadow-xs">
          <span className="text-xs font-bold text-slate-400 block uppercase">{nativeLabels.primaryLanguage} Benchmark</span>
          <span className="text-2xl font-black text-blue-700">
            {nativeLabels.benchmark ?? (exam.qualifyingEnglishWpm ? `${exam.qualifyingEnglishWpm} WPM` : 'N/A')}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">{nativeLabels.keyboard}</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center shadow-xs">
          <span className="text-xs font-bold text-slate-400 block uppercase">{nativeLabels.devanagariLanguage ?? (isInternationalExam ? 'Native Script' : 'Hindi')} Benchmark</span>
          <span className="text-2xl font-black text-amber-700">
            {exam.qualifyingHindiWpm ? `${exam.qualifyingHindiWpm} WPM` : isInternationalExam ? 'See pattern' : 'N/A'}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">{exam.qualifyingHindiWpm ? (exam.id === 'nepal-lok-sewa' ? 'Devanagari Unicode' : 'Mangal Font') : isInternationalExam ? nativeLabels.keyboard : 'English only'}</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center shadow-xs">
          <span className="text-xs font-bold text-slate-400 block uppercase">Error Limit</span>
          <span className="text-2xl font-black text-rose-600">
            {getExamErrorLimitLabel(exam)}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">{exam.accuracyRequirement.slice(0, 20)}...</span>
        </div>
      </div>

      {/* Quick Answers (AEO direct answers) + Exam Pattern Table */}
      <section id="exam-quick-answers" className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">{exam.name} Typing Test — Quick Answers</h2>
        <dl className="space-y-4">
          {directAnswers.map((item) => (
            <div key={item.question}>
              <dt className="text-sm font-bold text-slate-900">{item.question}</dt>
              <dd className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">{item.answer}</dd>
            </div>
          ))}
        </dl>
        <div className="overflow-x-auto">
          <table id="exam-pattern-table" className="w-full text-xs sm:text-sm border border-slate-200 rounded-xl overflow-hidden">
            <caption className="text-left font-bold text-slate-900 py-2">{exam.name} Exam Pattern</caption>
            <tbody>
              {patternRows.map((row) => (
                <tr key={row.label} className="border-t border-slate-100">
                  <th scope="row" className="text-left font-semibold text-slate-700 bg-slate-50 px-3 py-2 align-top whitespace-nowrap">{row.label}</th>
                  <td className="text-slate-600 px-3 py-2">
                    {row.label === 'Official source' ? (
                      <a href={row.value} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline underline-offset-2 break-all">{row.value}</a>
                    ) : (
                      row.value
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-slate-400">
          Benchmarks are taken from official notices or published advertisements where available and were last verified on {exam.lastVerified}. TypingWallah is an independent practice platform, not affiliated with {exam.conductedBy}. Always confirm the exact rules in your official advertisement.
        </p>
      </section>

      {/* Per-Exam Scoring Fidelity Panel */}
      {examRule && <ExamScoringRulesCard examName={exam.name} rule={examRule} />}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 text-xs sm:text-sm font-bold gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            activeTab === 'overview' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Exam Overview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('practice')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            activeTab === 'practice' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Typing Practice Passages
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('mock')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            activeTab === 'mock' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Full Mock Test
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('instructions')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            activeTab === 'instructions' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Official Instructions
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('faqs')}
          className={`px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors ${
            activeTab === 'faqs' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Exam FAQs
        </button>
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-xl font-bold text-slate-900">
              Exam Pattern & Evaluation Standards
            </h3>
            <div className="space-y-3">
              {exam.patternSummary.map((item, idx) => (
                <div key={idx} className="flex items-start space-x-2 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Supported Keyboards */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h4 className="font-bold text-slate-900 text-base">Permitted Keyboard Layouts</h4>
            <div className="flex flex-wrap gap-2">
              {exam.supportedKeyboards.map((kb) => (
                <span
                  key={kb}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800 capitalize"
                >
                  {kb === 'standard' ? nativeLabels.keyboard : kb.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Practice Passages */}
      {activeTab === 'practice' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">
              Passages Tailored for {exam.name}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setSelectedLang('english')}
                  className={`px-3 py-1 rounded-md ${selectedLang === 'english' ? 'bg-white shadow-xs text-blue-700' : 'text-slate-600'}`}
                >
                  {nativeLabels.primaryLanguage}
                </button>
                {exam.qualifyingHindiWpm && (
                  <button
                    type="button"
                    onClick={() => setSelectedLang('hindi')}
                    className={`px-3 py-1 rounded-md ${selectedLang === 'hindi' ? 'bg-white shadow-xs text-blue-700' : 'text-slate-600'}`}
                  >
                    {nativeLabels.devanagariLanguage ?? 'Hindi'}
                  </button>
                )}
              </div>

              <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-bold">
                {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`px-2.5 py-1 rounded-md capitalize ${selectedDifficulty === diff ? 'bg-white shadow-xs text-blue-700' : 'text-slate-600'}`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSyllabusOnly((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  syllabusOnly
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Syllabus Revision Only
              </button>
            </div>
          </div>

          {filteredPracticePassages.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              No passages match this filter combination. Try switching difficulty to All or toggling Syllabus Revision off.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPracticePassages.map((pass) => (
                <div
                  key={pass.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded font-bold bg-blue-50 text-blue-700 capitalize">
                          {pass.difficulty === 'exam_level' ? 'Hard (Exam)' : pass.difficulty}
                        </span>
                        {pass.syllabusTopic && (
                          <span className="px-2 py-0.5 rounded font-semibold bg-indigo-50 text-indigo-700">
                            {pass.syllabusTopic}
                          </span>
                        )}
                      </div>
                      <span className="text-slate-400 tabular-nums shrink-0">{pass.wordCount} words</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-2">{pass.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-3 leading-relaxed">
                      {pass.content}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {pass.isSyllabusPassage ? 'Syllabus Revision Passage' : pass.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => openPreExamModal(pass.language, 'practice', exam.durationMinutes * 60, pass.id)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Start Practice</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Mock Simulator */}
      {activeTab === 'mock' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-2xl mx-auto space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto">
            <Clock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900">
              {exam.name} Official Timing Mock
            </h3>
            <p className="text-xs text-slate-500">
              Full {exam.durationMinutes}-minute examination condition simulator with exact passing speed criteria and mistake tracking.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openPreExamModal('english', 'exam')}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md cursor-pointer"
            >
              Start {nativeLabels.primaryLanguage} Mock ({exam.durationMinutes}m)
            </button>
            {exam.qualifyingHindiWpm && (
              <button
                type="button"
                onClick={() => openPreExamModal('hindi', 'exam')}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm shadow-md cursor-pointer"
              >
                Start {nativeLabels.devanagariLanguage ?? 'Hindi'} Mock ({exam.durationMinutes}m)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tab: Instructions */}
      {activeTab === 'instructions' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            Official Examination Instructions & Advisory
          </h3>
          <div className="space-y-3 text-xs sm:text-sm text-slate-600">
            {exam.instructions.map((inst, idx) => (
              <div key={idx} className="flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{inst}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: FAQs */}
      {activeTab === 'faqs' && (
        <div className="space-y-3 max-w-4xl mx-auto">
          {mergedFaqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between font-bold text-sm text-slate-800 hover:text-blue-600"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed Exam Rules, Speed/Accuracy Targets & Scoring Breakdown */}
      {detailedGuide && (
        <section className="space-y-4 pt-2">
          {detailedGuide.sections.map((sec, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">{sec.heading}</h2>
              {sec.paragraphs.map((para, pIdx) => (
                <p key={pIdx} className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {para}
                </p>
              ))}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start space-x-2 text-xs sm:text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Related Exams Section */}
      <div className="pt-6 border-t border-slate-200 space-y-3">
        <h4 className="text-sm font-bold text-slate-900">Related Government Typing Tests:</h4>
        <div className="flex flex-wrap gap-2">
          {exam.relatedExams.map((relId) => {
            const rel = EXAMS_DATA[relId];
            if (!rel) return null;
            return (
              <button
                key={rel.id}
                type="button"
                onClick={() => onNavigate('exam-detail', rel.id)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold border border-slate-200 transition-colors flex items-center space-x-1"
              >
                <span>{rel.name}</span>
                <ArrowRight className="w-3 h-3 text-slate-400" />
              </button>
            );
          })}
        </div>
      </div>
      {/* Pre-Exam Instructions & Mode Selection Modal */}
      {showPreExamModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pre-exam-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative animate-in fade-in zoom-in duration-150 my-8">
            <button
              type="button"
              onClick={() => setShowPreExamModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close Pre-Exam Modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-1.5 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[11px] font-bold uppercase tracking-wider">
                  {exam.shortTag}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" /> Official Instructions
                </span>
              </div>
              <h3 id="pre-exam-modal-title" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {exam.name} Skill Test Simulator
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review official exam conditions, timer duration, scoring parameters and layout before launching.
              </p>
            </div>

            {/* Mode & Language Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Mode Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Simulation Mode
                </label>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setModalMode('exam')}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      modalMode === 'exam'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Official Mock
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalMode('practice')}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      modalMode === 'practice'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Practice Mode
                  </button>
                </div>
              </div>

              {/* Language Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Typing Language
                </label>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setModalLang('english')}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      modalLang === 'english'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {nativeLabels.primaryLanguage} ({nativeLabels.benchmark ?? `${exam.qualifyingEnglishWpm || 35} WPM`})
                  </button>
                  {exam.qualifyingHindiWpm ? (
                    <button
                      type="button"
                      onClick={() => setModalLang('hindi')}
                      className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        modalLang === 'hindi'
                          ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      {nativeLabels.devanagariLanguage ?? 'Hindi'} ({exam.qualifyingHindiWpm} WPM)
                    </button>
                  ) : (
                    <div className="py-2 px-2.5 text-center text-xs text-slate-400 font-medium">
                      {isInternationalExam ? `${nativeLabels.primaryLanguage} only here` : 'English only'}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Devanagari keyboard layout (only when that section is chosen) */}
            {modalLang === 'hindi' && (
              <div className="space-y-1.5 p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                  <span>{nativeLabels.devanagariLanguage ?? 'Hindi'} Keyboard Layout</span>
                  <span className="text-[11px] text-amber-700 dark:text-amber-300 font-normal">{exam.id === 'nepal-lok-sewa' ? 'Devanagari Unicode' : 'Mangal Unicode Font'}</span>
                </label>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {[
                    { id: 'remington_gail', label: 'Remington GAIL' },
                    { id: 'remington_cbi', label: 'Remington CBI' },
                    { id: 'inscript', label: 'InScript' }
                  ].map((kb) => (
                    <button
                      key={kb.id}
                      type="button"
                      onClick={() => setModalLayout(kb.id as HindiKeyboardLayout)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                        modalLayout === kb.id
                          ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {kb.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Official Exam Parameters & Rules Card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Verified Examination Rules &amp; Cutoffs</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                  <span className="text-slate-400 block text-[11px]">Duration</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                    {Math.round(modalDuration / 60)} Minutes
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                  <span className="text-slate-400 block text-[11px]">Passing Speed</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                    {modalLang === 'english' ? getExamBenchmarkLabel(exam) : `${exam.qualifyingHindiWpm} WPM ${getExamLanguageLabel(exam, 'hindi')}`}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                  <span className="text-slate-400 block text-[11px]">Max Error Limit</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400 text-sm">
                    {getExamErrorLimitLabel(exam)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                  <span className="text-slate-400 block text-[11px]">Backspace</span>
                  <span className={`font-bold text-sm ${examRule.backspaceAllowed ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {examRule.backspaceAllowed ? 'Allowed' : 'Disabled'}
                  </span>
                </div>
              </div>

              {examRule.usesKdph && examRule.kdphSummary && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-between">
                  <span className="font-semibold">Target Key Depressions:</span>
                  <span className="font-bold font-mono text-purple-600 dark:text-purple-400">{examRule.kdphSummary}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 space-y-1 leading-relaxed">
                <div className="font-semibold text-slate-800 dark:text-slate-200">Scoring &amp; Mistake Policy:</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  • {examRule.fullMistakeRule}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  • {examRule.halfMistakeRule}
                </div>
              </div>
            </div>

            {/* Launch Action */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPreExamModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLaunchFromModal}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-md flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  Start {modalMode === 'exam' ? 'Official Mock Test' : 'Practice Test'} ({Math.round(modalDuration / 60)}m)
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
