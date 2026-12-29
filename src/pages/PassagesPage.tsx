import React, { useEffect, useMemo, useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout, Language, Passage } from '../types';
import { PASSAGES_DATA } from '../data/passages';
import { EXAMS_DATA } from '../data/exams';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { StorageService } from '../services/storageService';
import { trackEvent } from '../services/analytics';
import { formatDifficultyLabel } from '../utils/passageRecommendations';
import {
  BookOpen,
  Search,
  Filter,
  Play,
  Keyboard,
  Clock,
  CheckCircle2,
  Bookmark,
  ChevronDown,
  Sparkles,
  ClipboardPaste,
  Globe
} from 'lucide-react';

interface PassagesPageProps {
  onStartTest: (
    examId?: ExamId,
    lang?: 'english' | 'hindi',
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string
  ) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const PassagesPage: React.FC<PassagesPageProps> = ({
  onStartTest,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState<'curated' | 'my_library'>('curated');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [selectedExam, setSelectedExam] = useState<'all' | ExamId>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDuration, setSelectedDuration] = useState<number>(300);
  const [selectedHindiLayout, setSelectedHindiLayout] =
    useState<HindiKeyboardLayout>('remington_gail');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  // Pagination: 625 cards ek saath render karne se page bahut lamba/slow tha.
  const PASSAGES_PER_PAGE = 24;
  const [passagePage, setPassagePage] = useState(1);

  const savedCustomPassages = useMemo(
    () => StorageService.getUserPastedLibrary(),
    []
  );

  const allPassages = useMemo(() => PASSAGES_DATA, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allPassages.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['all', ...Array.from(set)];
  }, [allPassages]);

  const languageOptions = useMemo(() => {
    const counts = new Map<string, number>();
    allPassages.forEach((p) => {
      const lang = p.contentLanguage || (p.language === 'hindi' ? 'Hindi' : 'English');
      counts.set(lang, (counts.get(lang) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([lang, count]) => ({ lang, count }));
  }, [allPassages]);

  const filteredPassages = useMemo(() => {
    if (activeTab === 'my_library') {
      let list = savedCustomPassages;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.content.toLowerCase().includes(q)
        );
      }
      return list;
    }

    let list = allPassages;
    if (selectedLanguage !== 'all') {
      list = list.filter((p) => (p.contentLanguage || (p.language === 'hindi' ? 'Hindi' : 'English')) === selectedLanguage);
    }
    if (selectedExam !== 'all') {
      list = list.filter(
        (p) =>
          p.examId === selectedExam ||
          (p.targetExams && p.targetExams.includes(selectedExam))
      );
    }
    if (selectedDifficulty !== 'all') {
      list = list.filter((p) => {
        const norm = p.difficulty === 'exam_level' ? 'hard' : p.difficulty;
        return norm === selectedDifficulty;
      });
    }
    if (selectedCategory !== 'all') {
      list = list.filter(
        (p) => p.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.contentLanguage || '').toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          (p.syllabusTopic && p.syllabusTopic.toLowerCase().includes(q)) ||
          String(p.passageNumber || '').includes(q)
      );
    }
    return list;
  }, [
    activeTab,
    allPassages,
    savedCustomPassages,
    selectedLanguage,
    selectedExam,
    selectedDifficulty,
    selectedCategory,
    searchQuery
  ]);

  useEffect(() => {
    setPassagePage(1);
  }, [activeTab, searchQuery, selectedLanguage, selectedExam, selectedDifficulty, selectedCategory]);

  const totalPassagePages = Math.max(1, Math.ceil(filteredPassages.length / PASSAGES_PER_PAGE));
  const safePassagePage = Math.min(passagePage, totalPassagePages);
  const pagedPassages = filteredPassages.slice(
    (safePassagePage - 1) * PASSAGES_PER_PAGE,
    safePassagePage * PASSAGES_PER_PAGE
  );

  const handleLaunchPassage = (passage: Passage) => {
    trackEvent('passage_selected', {
      passage_id: passage.id,
      passage_category: passage.category,
      typing_language: passage.language,
      keyboard_layout:
        passage.language === 'hindi' ? selectedHindiLayout : 'standard',
      test_duration: selectedDuration,
      exam_type: passage.examId || 'general'
    });

    onStartTest(
      passage.examId,
      passage.language,
      selectedDuration,
      passage.language === 'hindi' ? selectedHindiLayout : undefined,
      passage.id
    );
  };

  const FAQS = [
    {
      q: 'How are typing passage difficulties categorized in the library?',
      a: 'Passages are categorized into Easy (straightforward vocabulary, simple sentence structures, minimal punctuation), Medium (moderate paragraph length, formal governmental phrasing, frequent commas and capitals), and Hard / Exam Level (dense administrative vocabulary, legal citations, hyphenated compound terms, and strict word counts matching official 10-minute and 15-minute exam papers).'
    },
    {
      q: 'What is the standard passage length for CPCT, SSC, and Railway exams?',
      a: 'Official exams typically provide: MP CPCT Hindi: 350–400 words (15 minutes, 20 WPM cutoff); MP CPCT English: 500–600 words (15 minutes, 30 WPM cutoff); SSC CHSL: 350 words (10 minutes, 35 WPM / 10,500 KDPH); SSC CGL DEST: 2,000 key depressions (15 minutes); and RRB NTPC: 300 words (10 minutes). All passages in our library match or exceed these lengths.'
    },
    {
      q: 'Can I practice with Mangal Remington GAIL and InScript on all Hindi passages?',
      a: 'Yes. All Hindi passages are encoded in standard Devanagari Mangal Unicode (NFC). You can type using Remington GAIL (typewriter visual order), Remington CBI (logical order), or InScript (BIS IS 13194) without requiring external font installations.'
    },
    {
      q: 'Can I save my own custom passages into this library?',
      a: 'Yes. Use the "Custom Passage" composer to paste any Hindi Mangal or English text. Up to 20 custom passages can be saved into your private browser library (localStorage) and launched directly with any exam timer.'
    }
  ];

  return (
    <div id="passages-page-root" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Passage Library' }
        ]}
        onNavigate={onNavigate}
      />

      {/* Hero Header */}
      <section
        id="passages-hero"
        className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-[#0b1f3a] dark:text-blue-200 text-xs font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>Comprehensive Practice Bank</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#0b1f3a] dark:text-white tracking-tight">
              Passage Library — Typing Passages in {languageOptions.length} Languages
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Explore {allPassages.length} curated government exam passages from India and countries worldwide — English, Hindi, Nepali, German, French, Japanese and more. Filter by language or exam below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="library-tab-curated"
              type="button"
              onClick={() => setActiveTab('curated')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                activeTab === 'curated'
                  ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
              }`}
            >
              Curated Passages ({allPassages.length})
            </button>
            <button
              id="library-tab-saved"
              type="button"
              onClick={() => setActiveTab('my_library')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'my_library'
                  ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Saved Custom ({savedCustomPassages.length})</span>
            </button>
          </div>
        </div>

        {/* Global Test Configuration Controls (Duration & Hindi Layout) */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Launch Test Duration:</span>
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              {[
                { sec: 60, lbl: '1m' },
                { sec: 180, lbl: '3m' },
                { sec: 300, lbl: '5m' },
                { sec: 600, lbl: '10m (SSC)' },
                { sec: 900, lbl: '15m (CPCT)' }
              ].map((opt) => (
                <button
                  key={opt.sec}
                  type="button"
                  onClick={() => setSelectedDuration(opt.sec)}
                  className={`px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                    selectedDuration === opt.sec
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Hindi Mangal Layout:</span>
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setSelectedHindiLayout('remington_gail')}
                className={`px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                  selectedHindiLayout === 'remington_gail'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Rem. GAIL
              </button>
              <button
                type="button"
                onClick={() => setSelectedHindiLayout('remington_cbi')}
                className={`px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                  selectedHindiLayout === 'remington_cbi'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Rem. CBI
              </button>
              <button
                type="button"
                onClick={() => setSelectedHindiLayout('inscript')}
                className={`px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                  selectedHindiLayout === 'inscript'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                InScript
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      {activeTab === 'curated' && (
        <section
          id="passages-filter-bar"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-4 relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="passage-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, number, or keyword..."
                aria-label="Search passages"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-600 dark:placeholder-slate-400 focus:outline-hidden focus:border-blue-600"
              />
            </div>

            {/* Language filter: asli content language, engine bucket nahi */}
            <div className="md:col-span-3">
              <select
                id="passage-language-filter"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                aria-label="Filter passages by language"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="all">All Languages ({allPassages.length})</option>
                {languageOptions.map(({ lang, count }) => (
                  <option key={lang} value={lang}>
                    {lang === 'Hindi' ? 'Hindi Mangal' : lang} ({count})
                  </option>
                ))}
              </select>
            </div>

            {/* Exam selector */}
            <div className="md:col-span-3">
              <select
                id="passage-exam-filter"
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value as any)}
                aria-label="Filter passages by target exam"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="all">All Exams</option>
                {Object.values(EXAMS_DATA).map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.shortTag || ex.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty selector */}
            <div className="md:col-span-2">
              <select
                id="passage-difficulty-filter"
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                aria-label="Filter passages by difficulty"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="all">All Levels</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>
        </section>
      )}

      {/* Passage Cards Grid */}
      <section id="passages-grid" className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
          <span>
            Showing {filteredPassages.length === 0 ? 0 : (safePassagePage - 1) * PASSAGES_PER_PAGE + 1}–
            {Math.min(safePassagePage * PASSAGES_PER_PAGE, filteredPassages.length)} of {filteredPassages.length}{' '}
            passages
          </span>
          {activeTab === 'my_library' && (
            <a
              href="/custom-typing-test"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('custom-typing-test');
              }}
              className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-bold"
            >
              <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Paste New Custom Passage</span>
            </a>
          )}
        </div>

        {filteredPassages.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center text-sm text-slate-500 space-y-3">
            <p>No passages match your current filter criteria.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedLanguage('all');
                setSelectedExam('all');
                setSelectedDifficulty('all');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 rounded-xl bg-blue-700 text-white font-bold text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {pagedPassages.map((passage) => {
              const isHindi = passage.language === 'hindi';
              return (
                <article
                  key={passage.id}
                  className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-xs hover:border-blue-500 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                            isHindi
                              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                              : 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                          }`}
                        >
                          {passage.contentLanguage === 'Hindi' ? 'Hindi Mangal' : passage.contentLanguage || (isHindi ? 'Hindi Mangal' : 'English')}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-[10px]">
                          {formatDifficultyLabel(passage.difficulty)}
                        </span>
                      </div>
                      <span className="text-slate-500 dark:text-slate-400 font-mono text-xs tabular-nums">
                        {passage.wordCount} words
                      </span>
                    </div>

                    <h2
                      className={`text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug ${
                        isHindi ? 'font-hindi' : ''
                      }`}
                    >
                      {passage.passageNumber ? `#${passage.passageNumber}. ` : ''}
                      {passage.title}
                    </h2>

                    {passage.syllabusTopic && (
                      <span className="inline-block text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">
                        Syllabus: {passage.syllabusTopic}
                      </span>
                    )}

                    <p
                      className={`text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed ${
                        isHindi ? 'font-hindi' : ''
                      }`}
                    >
                      {passage.content}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 capitalize truncate">
                      {passage.category || 'General Exam'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleLaunchPassage(passage)}
                      className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>Practice ({selectedDuration / 60}m)</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {totalPassagePages > 1 && (
        <nav id="passages-pagination" aria-label="Passage pages" className="flex items-center justify-center gap-3 text-sm font-bold">
          <button
            type="button"
            disabled={safePassagePage <= 1}
            onClick={() => setPassagePage((v) => Math.max(1, v - 1))}
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
          >
            ← Previous
          </button>
          <span className="tabular-nums text-slate-600 dark:text-slate-300">
            Page {safePassagePage} of {totalPassagePages}
          </span>
          <button
            type="button"
            disabled={safePassagePage >= totalPassagePages}
            onClick={() => setPassagePage((v) => Math.min(totalPassagePages, v + 1))}
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Next →
          </button>
        </nav>
      )}

      {/* Structured FAQs Section */}
      <section id="passages-faqs" className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Passage Bank Guidelines
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 pt-2">
          {FAQS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div key={index} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between text-left text-sm font-bold text-slate-900 dark:text-white cursor-pointer gap-4"
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default PassagesPage;
