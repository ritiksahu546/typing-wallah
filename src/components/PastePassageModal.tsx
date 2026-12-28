import React, { useEffect, useMemo, useState } from 'react';
import { ExamId, HindiKeyboardLayout, Language, Passage } from '../types';
import {
  buildUserPastedPassage,
  CUSTOM_PASTE_TIME_PRESETS,
  detectDevanagariScript,
  MIN_PASTED_PASSAGE_WORDS,
  validatePastedPassage
} from '../utils/customPassage';
import { splitPassageWords } from '../utils/passageLength';
import { StorageService } from '../services/storageService';
import {
  ClipboardPaste,
  X,
  Lock,
  Play,
  AlertCircle,
  Trash2,
  Clock,
  CheckCircle2,
  Keyboard,
  FileUp,
  Upload,
  FileText
} from 'lucide-react';

export interface StartPastedPassagePayload {
  passage: Passage;
  language: Language;
  durationSeconds: number;
  layout: HindiKeyboardLayout;
  examId?: ExamId;
}

interface PastePassageModalProps {
  isOpen: boolean;
  initialLanguage?: Language;
  initialDurationSeconds?: number;
  initialLayout?: HindiKeyboardLayout;
  onClose: () => void;
  onStartPractice: (payload: StartPastedPassagePayload) => void;
}

export const PastePassageModal: React.FC<PastePassageModalProps> = ({
  isOpen,
  initialLanguage = 'hindi',
  initialDurationSeconds = 900,
  initialLayout = 'remington_gail',
  onClose,
  onStartPractice
}) => {
  const [text, setText] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [layout, setLayout] = useState<HindiKeyboardLayout>(initialLayout);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('15m-cpct');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [autoDetectedHindi, setAutoDetectedHindi] = useState<boolean>(false);
  const [isParsingFile, setIsParsingFile] = useState<boolean>(false);
  const [importedFileName, setImportedFileName] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingFile(true);
    setErrorMessage(null);

    try {
      const { parsePassageFile } = await import('../utils/filePassageParser');
      const parsed = await parsePassageFile(file);
      if (!parsed.isValid) {
        setErrorMessage(parsed.error || 'Failed to extract text from document.');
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
        setImportedFileName(parsed.fileName);
        if (parsed.warning) {
          setErrorMessage(parsed.warning);
        }
      }
    } catch (err) {
      console.error('Paste modal file import failed:', err);
      setErrorMessage(
        err instanceof Error && err.message
          ? 'Could not process the uploaded file: ' + err.message
          : 'Could not process the uploaded file. Please check the file format.'
      );
    } finally {
      setIsParsingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Hydrate previously pasted local passage when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setAutoDetectedHindi(false);

    const saved = StorageService.getUserPastedPassage();
    if (saved) {
      setText(saved.content);
      setTitle(saved.title);
      setLanguage(saved.language);
    } else {
      setLanguage(initialLanguage);
    }
    setLayout(
      initialLayout === 'inscript' || initialLayout === 'remington_cbi' || initialLayout === 'krutidev'
        ? initialLayout
        : 'remington_gail'
    );

    const matchedPreset =
      CUSTOM_PASTE_TIME_PRESETS.find((p) => p.durationSeconds === initialDurationSeconds) ||
      CUSTOM_PASTE_TIME_PRESETS[4];
    setSelectedPresetId(matchedPreset.id);
  }, [isOpen, initialLanguage, initialDurationSeconds, initialLayout]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const liveWordCount = useMemo(() => splitPassageWords(text).length, [text]);
  const liveCharCount = text.trim().length;

  const activePreset = useMemo(
    () =>
      CUSTOM_PASTE_TIME_PRESETS.find((p) => p.id === selectedPresetId) ||
      CUSTOM_PASTE_TIME_PRESETS[4],
    [selectedPresetId]
  );

  if (!isOpen) return null;

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    setText(nextVal);
    if (errorMessage) setErrorMessage(null);

    if (language === 'english' && detectDevanagariScript(nextVal)) {
      setLanguage('hindi');
      setAutoDetectedHindi(true);
    }
  };

  const handleClear = () => {
    setText('');
    setTitle('');
    setErrorMessage(null);
    setAutoDetectedHindi(false);
    StorageService.clearUserPastedPassage();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validatePastedPassage(text);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Kripya kam se kam 20 shabd paste karein.');
      return;
    }

    const passage = buildUserPastedPassage({
      text: validation.normalizedText,
      language,
      title,
      examId: activePreset.examId,
      layout
    });

    // Store strictly in browser localStorage — never sent to server or Firestore
    StorageService.saveUserPastedPassage(passage);
    StorageService.saveUserPastedToLibrary(passage);

    onStartPractice({
      passage,
      language,
      durationSeconds: activePreset.durationSeconds,
      layout,
      examId: activePreset.examId
    });
    onClose();
  };

  const meetsMinWords = liveWordCount >= MIN_PASTED_PASSAGE_WORDS;

  return (
    <div
      id="paste-passage-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paste-passage-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="paste-passage-modal"
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-[#18191d] border border-[#2c2e35] text-slate-100 shadow-2xl overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#2c2e35] bg-[#141519] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0">
              <ClipboardPaste className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="paste-passage-modal-title"
                className="text-base sm:text-lg font-black text-white leading-tight truncate font-hindi"
              >
                अपना Passage Paste करो
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Hindi Mangal Unicode ya English text paste karke turant practice karein
              </p>
            </div>
          </div>

          <button
            id="paste-modal-close-btn"
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#242730] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
            {/* Options Row: Language & Optional Hindi Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Language / भाषा
                </label>
                <div className="grid grid-cols-2 gap-1.5 bg-[#121316] p-1 rounded-xl border border-[#2c2e35]">
                  <button
                    id="paste-lang-hindi-btn"
                    type="button"
                    onClick={() => {
                      setLanguage('hindi');
                      setAutoDetectedHindi(false);
                    }}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      language === 'hindi'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-300 hover:text-white hover:bg-[#242730]'
                    }`}
                  >
                    Hindi Mangal
                  </button>
                  <button
                    id="paste-lang-english-btn"
                    type="button"
                    onClick={() => {
                      setLanguage('english');
                      setAutoDetectedHindi(false);
                    }}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      language === 'english'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-300 hover:text-white hover:bg-[#242730]'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              {language === 'hindi' ? (
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Keyboard className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>Mangal Keyboard Layout</span>
                  </label>
                  <div className="grid grid-cols-4 gap-1 bg-[#121316] p-1 rounded-xl border border-[#2c2e35]">
                    <button
                      id="paste-layout-remington-btn"
                      type="button"
                      onClick={() => setLayout('remington_gail')}
                      className={`py-2 px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        layout === 'remington_gail'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                          : 'text-slate-300 hover:text-white hover:bg-[#242730]'
                      }`}
                    >
                      Rem. GAIL
                    </button>
                    <button
                      id="paste-layout-cbi-btn"
                      type="button"
                      onClick={() => setLayout('remington_cbi')}
                      className={`py-2 px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        layout === 'remington_cbi'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                          : 'text-slate-300 hover:text-white hover:bg-[#242730]'
                      }`}
                    >
                      Rem. CBI
                    </button>
                    <button
                      id="paste-layout-inscript-btn"
                      type="button"
                      onClick={() => setLayout('inscript')}
                      className={`py-2 px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        layout === 'inscript'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                          : 'text-slate-300 hover:text-white hover:bg-[#242730]'
                      }`}
                    >
                      InScript
                    </button>
                    <button
                      id="paste-layout-krutidev-btn"
                      type="button"
                      onClick={() => setLayout('krutidev')}
                      className={`py-2 px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        layout === 'krutidev'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                          : 'text-slate-300 hover:text-white hover:bg-[#242730]'
                      }`}
                    >
                      Kruti Dev
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label
                    htmlFor="paste-passage-title-input"
                    className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block"
                  >
                    Passage Title (Optional)
                  </label>
                  <input
                    id="paste-passage-title-input"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={80}
                    placeholder="e.g. Editorial Practice, Court Dictation..."
                    className="w-full px-3 py-2 rounded-xl bg-[#121316] border border-[#2c2e35] focus:border-blue-500 focus:outline-hidden text-xs sm:text-sm text-white placeholder-slate-500"
                  />
                </div>
              )}
            </div>

            {language === 'hindi' && (
              <div className="space-y-1">
                <label
                  htmlFor="paste-passage-title-input"
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block"
                >
                  Passage Title (Optional)
                </label>
                <input
                  id="paste-passage-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={80}
                  placeholder="Jaise: MP CPCT Mock, Editorial Hindi..."
                  className="w-full px-3 py-2 rounded-xl bg-[#121316] border border-[#2c2e35] focus:border-amber-500 focus:outline-hidden text-xs sm:text-sm text-white placeholder-slate-500 font-hindi"
                />
              </div>
            )}

            {/* Time / Exam Preset Options */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
                <span>Test Time / समय चुनें</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {CUSTOM_PASTE_TIME_PRESETS.map((preset) => {
                  const isActive = preset.id === selectedPresetId;
                  return (
                    <button
                      key={preset.id}
                      id={`paste-time-${preset.id}`}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
                      className={`px-2.5 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                          : 'bg-[#121316] border-[#2c2e35] text-slate-300 hover:bg-[#242730] hover:border-slate-600'
                      }`}
                    >
                      <span className="block text-xs font-black tabular-nums">{preset.label}</span>
                      {preset.sublabel && (
                        <span
                          className={`block text-[10px] font-semibold mt-0.5 ${
                            isActive ? 'text-blue-100' : 'text-amber-400'
                          }`}
                        >
                          {preset.sublabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick File Import (.txt, .docx, .pdf) */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#121316] border border-[#2c2e35] text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <FileUp className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                <span className="text-slate-300 truncate text-[11px] sm:text-xs">
                  Ya direct file upload karein (.txt, .docx, .pdf):
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  id="paste-file-input"
                  type="file"
                  accept=".txt,.docx,.pdf,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  id="paste-upload-trigger-btn"
                  type="button"
                  disabled={isParsingFile}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-lg bg-[#242730] hover:bg-[#2e323e] border border-slate-600 text-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3 h-3" aria-hidden="true" />
                  <span>{isParsingFile ? 'Extracting...' : 'Upload File'}</span>
                </button>
                {importedFileName && (
                  <span
                    id="paste-file-imported-pill"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 truncate max-w-[120px]"
                  >
                    <FileText className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{importedFileName}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Large Textarea */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="paste-passage-textarea"
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-300"
                >
                  Apna Text Yahan Paste Karein ({language === 'hindi' ? 'Hindi Mangal Unicode' : 'English'})
                </label>
                <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
                  <span
                    id="paste-word-count-badge"
                    className={`px-2 py-0.5 rounded font-bold inline-flex items-center gap-1 ${
                      meetsMinWords
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-[#242730] text-slate-300 border border-[#374151]'
                    }`}
                  >
                    {meetsMinWords && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                    {liveWordCount} shabd
                  </span>
                  <span className="text-slate-500 hidden sm:inline">
                    {liveCharCount.toLocaleString()} chars
                  </span>
                  {text.length > 0 && (
                    <button
                      id="paste-clear-btn"
                      type="button"
                      onClick={handleClear}
                      className="text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 font-sans font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              {autoDetectedHindi && (
                <p className="text-[11px] text-amber-300">
                  Devanagari Unicode text detect hua — language automatically Hindi Mangal par set kar di gayi hai.
                </p>
              )}

              <textarea
                id="paste-passage-textarea"
                value={text}
                onChange={handleTextChange}
                rows={7}
                spellCheck={false}
                placeholder={
                  language === 'hindi'
                    ? 'यहाँ अपना हिंदी Mangal (Unicode) पैराग्राफ पेस्ट करें (कम से कम 20 शब्द)... उदाहरण: भारत एक विशाल और विविधताओं से भरा देश है...'
                    : 'Paste your English practice passage here (minimum 20 words)... You can paste long articles, exam dictations, or news paragraphs.'
                }
                className={`w-full min-h-[160px] sm:min-h-[210px] max-h-[320px] p-3.5 sm:p-4 rounded-xl bg-[#121316] border text-sm sm:text-base text-white placeholder-slate-500 resize-y overflow-y-auto custom-scrollbar focus:outline-hidden leading-relaxed ${
                  errorMessage
                    ? 'border-rose-500 focus:border-rose-400'
                    : language === 'hindi'
                    ? 'border-[#374151] focus:border-amber-500 font-hindi'
                    : 'border-[#374151] focus:border-blue-500 font-sans'
                }`}
              />

              {/* Validation Error */}
              {errorMessage && (
                <div
                  id="paste-passage-error"
                  role="alert"
                  className="p-2.5 sm:p-3 rounded-xl bg-rose-950/70 border border-rose-700/80 text-rose-200 text-xs sm:text-sm font-medium flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* One-line Privacy Note */}
              <p
                id="paste-privacy-note"
                className="text-[11px] sm:text-xs text-slate-400 flex items-center gap-1.5 pt-0.5"
              >
                <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  Privacy Note: Aapka paste kiya hua text sirf aapke browser (localStorage) me save hota hai — server par nahi bheja jata.
                </span>
              </p>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="px-4 sm:px-6 py-3.5 border-t border-[#2c2e35] bg-[#141519] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#374151] hover:bg-[#242730] text-slate-300 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              id="paste-start-practice-btn"
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current text-amber-300" aria-hidden="true" />
              <span>Practice Shuru Karo</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PastePassageModal;
