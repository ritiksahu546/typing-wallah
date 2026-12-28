import React, { useEffect, useMemo, useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout, Language, Passage } from '../types';
import {
  buildUserPastedPassage,
  CUSTOM_PASTE_TIME_PRESETS,
  detectDevanagariScript,
  MAX_PASTED_PASSAGE_CHARS,
  MIN_PASTED_PASSAGE_WORDS,
  validatePastedPassage
} from '../utils/customPassage';
import { getActiveHindiLayouts, HINDI_LAYOUT_REGISTRY } from '../engine/hindiKeyboards';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  Edit3,
  FileText,
  FileUp,
  Keyboard,
  Lock,
  Play,
  Plus,
  Trash2,
  Upload,
  Info
} from 'lucide-react';

interface CustomTypingTestPageProps {
  onStartTest: (
    examId?: ExamId,
    lang?: Language,
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string
  ) => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

const DURATION_OPTIONS: Array<{ seconds: number; label: string; badge?: string }> = [
  { seconds: 60, label: '1 min' },
  { seconds: 120, label: '2 min' },
  { seconds: 180, label: '3 min' },
  { seconds: 300, label: '5 min' },
  { seconds: 600, label: '10 min', badge: 'SSC' },
  { seconds: 900, label: '15 min', badge: 'CPCT' },
  { seconds: 1800, label: '30 min' }
];

const CUSTOM_TYPING_FAQS = [
  {
    question: 'Kya mera paste kiya hua text server par bheja jata hai?',
    answer:
      'Nahi. Aapke custom passages aur unke typing results sirf aapke browser (localStorage) me save hote hain. Yeh na Firebase server par upload hote hain aur na public leaderboard me jaate hain.'
  },
  {
    question: 'Kaun se Hindi font aur keyboard layouts active hain?',
    answer:
      'Mangal Unicode par teeno verified layouts active hain: Remington GAIL (visual ि order), Remington CBI (logical ि order), aur InScript (BIS IS 13194). Legacy ANSI fonts tabhi release honge jab poori verified mapping aur safe rendering pass ho jaye.'
  },
  {
    question: 'Minimum aur maximum kitne words paste kar sakte hain?',
    answer:
      `Practice shuru karne ke liye kam se kam ${MIN_PASTED_PASSAGE_WORDS} words zaroori hain. Browser storage limit surakshit rakhne ke liye ek passage ${MAX_PASTED_PASSAGE_CHARS.toLocaleString()} characters tak rakha gaya hai.`
  },
  {
    question: 'Kitne custom passages save kar sakte hain?',
    answer:
      'Aap apne browser ki local library me 20 tak custom passages save, edit, delete aur kabhi bhi direct launch kar sakte hain.'
  }
];

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export const CustomTypingTestPage: React.FC<CustomTypingTestPageProps> = ({
  onStartTest,
  onNavigate
}) => {
  const [savedLibrary, setSavedLibrary] = useState<Passage[]>(() =>
    StorageService.getUserPastedLibrary()
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [language, setLanguage] = useState<Language>('hindi');
  const [manualLanguageOverride, setManualLanguageOverride] = useState(false);
  const [layout, setLayout] = useState<HindiKeyboardLayout>('remington_gail');
  const [durationSeconds, setDurationSeconds] = useState<number>(600);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [autoDetectedNotice, setAutoDetectedNotice] = useState(false);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [importedFileInfo, setImportedFileInfo] = useState<{ name: string; words: number } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const activeHindiLayouts = useMemo(() => getActiveHindiLayouts(), []);
  const pendingHindiLayouts = useMemo(
    () => HINDI_LAYOUT_REGISTRY.filter((l) => !l.verified || l.availability !== 'active'),
    []
  );

  const liveWordCount = useMemo(() => countWords(text), [text]);
  const liveCharCount = text.trim().length;
  const meetsMinWords = liveWordCount >= MIN_PASTED_PASSAGE_WORDS;

  useEffect(() => {
    if (!statusMsg) return;
    const t = window.setTimeout(() => setStatusMsg(null), 3000);
    return () => window.clearTimeout(t);
  }, [statusMsg]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingFile(true);
    setErrorMsg(null);

    try {
      const { parsePassageFile } = await import('../utils/filePassageParser');
      const parsed = await parsePassageFile(file);
      if (!parsed.isValid) {
        setErrorMsg(parsed.error || 'Failed to extract text from file.');
        if (parsed.text) {
          setText(parsed.text);
        }
      } else {
        setText(parsed.text);
        if (!title.trim()) {
          const cleanName = parsed.fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
          setTitle(cleanName.slice(0, 80));
        }
        setLanguage(parsed.detectedLang);
        setManualLanguageOverride(true);
        setImportedFileInfo({ name: parsed.fileName, words: parsed.wordCount });
        setStatusMsg(`Imported "${parsed.fileName}" (${parsed.wordCount} words) locally.`);
        if (parsed.warning) {
          setErrorMsg(parsed.warning);
        }
      }
    } catch (err) {
      console.error('Custom passage file import failed:', err);
      setErrorMsg(
        err instanceof Error && err.message
          ? 'Could not process the uploaded document: ' + err.message
          : 'Could not process the uploaded document. Please check the file format.'
      );
    } finally {
      setIsParsingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setText(val);
    if (errorMsg) setErrorMsg(null);
    if (!manualLanguageOverride && val.trim().length >= 10) {
      const hasDevanagari = detectDevanagariScript(val);
      if (hasDevanagari && language !== 'hindi') {
        setLanguage('hindi');
        setAutoDetectedNotice(true);
      } else if (!hasDevanagari && language === 'hindi' && /[a-zA-Z]{5,}/.test(val)) {
        setLanguage('english');
        setAutoDetectedNotice(true);
      }
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setText('');
    setErrorMsg(null);
    setAutoDetectedNotice(false);
    setManualLanguageOverride(false);
    setImportedFileInfo(null);
  };

  const buildAndPersist = (): Passage | null => {
    const validation = validatePastedPassage(text);
    if (!validation.valid) {
      setErrorMsg(validation.error || `Kam se kam ${MIN_PASTED_PASSAGE_WORDS} shabd paste karein.`);
      return null;
    }

    const presetExam = CUSTOM_PASTE_TIME_PRESETS.find((p) => p.durationSeconds === durationSeconds)?.examId;
    const built = buildUserPastedPassage({
      text: validation.normalizedText,
      language,
      title,
      examId: presetExam,
      layout
    });

    const finalPassage: Passage = editingId
      ? { ...built, id: editingId }
      : built;

    const updatedLib = StorageService.saveUserPastedToLibrary(finalPassage);
    setSavedLibrary(updatedLib);
    setEditingId(finalPassage.id);
    setErrorMsg(null);
    return finalPassage;
  };

  const handleSaveOnly = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = buildAndPersist();
    if (saved) {
      setStatusMsg(editingId ? 'Passage updated locally in your browser.' : 'Passage saved locally in your browser.');
    }
  };

  const handleSaveAndStart = () => {
    const saved = buildAndPersist();
    if (!saved) return;
    onStartTest(
      saved.examId,
      saved.language,
      durationSeconds,
      saved.language === 'hindi' ? layout : 'remington_gail',
      saved.id
    );
  };

  const handleEditSaved = (passage: Passage) => {
    setEditingId(passage.id);
    setTitle(passage.title);
    setText(passage.content);
    setLanguage(passage.language);
    setManualLanguageOverride(true);
    setAutoDetectedNotice(false);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSaved = (passageId: string) => {
    const updated = StorageService.deleteUserPastedFromLibrary(passageId);
    setSavedLibrary(updated);
    if (editingId === passageId) {
      resetForm();
    }
    setStatusMsg('Passage removed from local browser storage.');
  };

  const handleLaunchSaved = (passage: Passage) => {
    StorageService.saveUserPastedPassage(passage);
    onStartTest(
      passage.examId,
      passage.language,
      durationSeconds,
      passage.language === 'hindi' ? layout : 'remington_gail',
      passage.id
    );
  };

  return (
    <div
      id="custom-typing-test-page"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8"
    >
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Custom Typing Test' }
        ]}
        onNavigate={onNavigate}
      />

      {/* Hero Header */}
      <header className="rounded-3xl bg-[#0b1f3a] text-white p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-blue-200">
          <Lock className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
          <span>100% Browser-Local Privacy • Zero Server Upload</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
          Custom Typing Test — Apna Passage Paste Karke Practice Karein
        </h1>

        <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
          Paste your own Hindi (Mangal Unicode) or English paragraph, choose a verified keyboard layout and exam duration preset, and launch straight into the TypingWallah split-screen simulator. Save up to 20 passages privately inside your browser.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Composer Form */}
        <form
          onSubmit={handleSaveOnly}
          className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-bold text-lg text-[#0b1f3a] dark:text-white flex items-center gap-2">
              <ClipboardPaste className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>{editingId ? 'Edit Saved Passage' : 'Create or Paste Passage'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New Passage</span>
              </button>
            )}
          </div>

          {/* Language & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Language / भाषा
              </label>
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  id="custom-page-lang-hindi"
                  type="button"
                  onClick={() => {
                    setLanguage('hindi');
                    setManualLanguageOverride(true);
                    setAutoDetectedNotice(false);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    language === 'hindi'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Hindi Mangal
                </button>
                <button
                  id="custom-page-lang-english"
                  type="button"
                  onClick={() => {
                    setLanguage('english');
                    setManualLanguageOverride(true);
                    setAutoDetectedNotice(false);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    language === 'english'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="custom-page-title"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block"
              >
                Passage Title (Optional)
              </label>
              <input
                id="custom-page-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={80}
                placeholder={language === 'hindi' ? 'e.g. MP CPCT Daily Editorial' : 'e.g. SSC CHSL Mock Draft'}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-blue-600 focus:outline-hidden text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Verified Hindi Layout Selector */}
          {language === 'hindi' && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>Verified Mangal Unicode Keyboard Layout</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {activeHindiLayouts.map((item) => {
                  const isActive = layout === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`custom-layout-${item.id}`}
                      type="button"
                      onClick={() => setLayout(item.id as HindiKeyboardLayout)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      <span className="block text-xs font-bold">{item.shortLabel}</span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.typingOrder === 'visual_pre_i' ? 'Visual ि (f + व्यंजन)' : 'Logical ि (व्यंजन + f)'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Honest Pending Verification Notice for Legacy ANSI Fonts */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-400 flex items-start gap-2">
                <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Pending Verification:</strong>{' '}
                  {pendingHindiLayouts.map((l) => l.shortLabel).join(' & ')} legacy ANSI engines are intentionally disabled until full Alt-code/conjunct mapping verification &amp; licensed rendering are complete.
                </span>
              </div>
            </div>
          )}

          {/* Duration Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>Test Duration</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-7 gap-1.5">
              {DURATION_OPTIONS.map((opt) => {
                const isSelected = durationSeconds === opt.seconds;
                return (
                  <button
                    key={opt.seconds}
                    id={`custom-duration-${opt.seconds}`}
                    type="button"
                    onClick={() => setDurationSeconds(opt.seconds)}
                    className={`py-2 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                    }`}
                  >
                    <span className="block text-xs font-bold tabular-nums">{opt.label}</span>
                    {opt.badge && (
                      <span
                        className={`block text-[10px] font-semibold ${
                          isSelected ? 'text-blue-100' : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {opt.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Document File Import (.txt, .docx, .pdf) */}
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                <FileUp className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Import Document (.txt, .docx, .pdf)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Client-side text extraction • 100% private in browser
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                id="custom-file-upload-input"
                type="file"
                accept=".txt,.docx,.pdf,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                id="custom-upload-file-btn"
                type="button"
                disabled={isParsingFile}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isParsingFile ? 'Extracting Text...' : 'Choose File'}</span>
              </button>

              {importedFileInfo && (
                <span
                  id="imported-file-badge"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 truncate max-w-[200px]"
                >
                  <FileText className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{importedFileInfo.name}</span>
                </span>
              )}
            </div>
          </div>

          {/* Textarea */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="custom-page-textarea"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Passage Text ({language === 'hindi' ? 'Hindi Mangal Unicode' : 'English'})
              </label>
              <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                <span
                  className={`px-2 py-0.5 rounded font-bold inline-flex items-center gap-1 ${
                    meetsMinWords
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {meetsMinWords && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  {liveWordCount} words
                </span>
                <span className="text-slate-400 text-[11px]">
                  {liveCharCount.toLocaleString()} / {MAX_PASTED_PASSAGE_CHARS.toLocaleString()} chars
                </span>
              </div>
            </div>

            {autoDetectedNotice && (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Script auto-detected as <strong>{language === 'hindi' ? 'Hindi Mangal Unicode' : 'English'}</strong>. You can override it above anytime.
              </p>
            )}

            <textarea
              id="custom-page-textarea"
              value={text}
              onChange={handleTextChange}
              rows={9}
              spellCheck={false}
              placeholder={
                language === 'hindi'
                  ? 'यहाँ अपना हिंदी Mangal (Unicode) पैराग्राफ पेस्ट करें (कम से कम 20 शब्द)...'
                  : 'Paste your English practice article, editorial, or exam passage here (minimum 20 words)...'
              }
              className={`w-full min-h-[210px] p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 resize-y focus:outline-hidden leading-relaxed ${
                errorMsg
                  ? 'border-rose-500'
                  : 'border-slate-300 dark:border-slate-700 focus:border-blue-600'
              } ${language === 'hindi' ? 'font-hindi' : 'font-sans'}`}
            />

            {errorMsg && (
              <div
                id="custom-page-error"
                role="alert"
                className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs sm:text-sm flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {statusMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 text-xs sm:text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{statusMsg}</span>
              </div>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-1">
              <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                Privacy Note: Custom passages aur unke scores sirf aapke browser localStorage me save hote hain — Firebase ya public leaderboard par kabhi nahi bheje jaate.
              </span>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              id="custom-page-save-btn"
              type="submit"
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookMarked className="w-4 h-4" aria-hidden="true" />
              <span>{editingId ? 'Save Changes Locally' : 'Save to Local Library'}</span>
            </button>

            <button
              id="custom-page-start-btn"
              type="button"
              onClick={handleSaveAndStart}
              className="px-6 py-2.5 sm:py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-black shadow-md inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current text-amber-300" aria-hidden="true" />
              <span>Practice Shuru Karo</span>
            </button>
          </div>
        </form>

        {/* Right: Saved Local Passages Library */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="font-bold text-lg text-[#0b1f3a] dark:text-white flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <span>Saved Local Passages</span>
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Stored only in this browser ({savedLibrary.length} / 20)
              </p>
            </div>
          </div>

          {savedLibrary.length === 0 ? (
            <div className="py-10 text-center space-y-2 text-slate-500 dark:text-slate-400">
              <ClipboardPaste className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" aria-hidden="true" />
              <p className="text-sm font-semibold">No saved custom passages yet.</p>
              <p className="text-xs">
                Paste any Hindi or English text on the left and click Save to build your private practice library.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {savedLibrary.map((p) => (
                <article
                  key={p.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {p.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="capitalize font-semibold">{p.language === 'hindi' ? 'Hindi Mangal' : 'English'}</span>
                        <span>•</span>
                        <span className="tabular-nums">{p.wordCount} words</span>
                        <span>•</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Local Only</span>
                      </div>
                    </div>
                  </div>

                  <p className={`text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed ${p.language === 'hindi' ? 'font-hindi' : ''}`}>
                    {p.content}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleLaunchSaved(p)}
                      className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                      <span>Start Test</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditSaved(p)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(p.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* Helpful Guide & FAQs for SEO & Aspirant Clarity */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-[#0b1f3a] dark:text-white">
          Custom Typing Test — Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CUSTOM_TYPING_FAQS.map((faq, idx) => (
            <article
              key={idx}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-1.5"
            >
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                {faq.question}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {faq.answer}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CustomTypingTestPage;
