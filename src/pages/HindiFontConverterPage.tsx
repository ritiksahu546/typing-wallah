import React, { useMemo, useState } from 'react';
import { ActivePage, ExamId, HindiKeyboardLayout, Language } from '../types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Copy,
  HelpCircle,
  Keyboard,
  Play,
  RotateCcw,
  Sparkles,
  Zap
} from 'lucide-react';
import {
  convertHindiFontDetailed,
  ConversionDirection,
  SourceEncodingOption
} from '../utils/hindiFontConverter';
import { StorageService } from '../services/storageService';
import { buildUserPastedPassage } from '../utils/customPassage';

interface HindiFontConverterPageProps {
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
  onStartTest: (
    examId?: ExamId,
    lang?: Language,
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string
  ) => void;
}

const SAMPLE_KRUTI_DEV =
  'Hkkjr ,d egku ns\'k gSA ;gka fofo/krk esa ,drk dh vuwBh fe\'kky ns[kus dks feyrh gSA gekjh laLd`fr izkphu ,oa le`) gSA';

const SAMPLE_UNICODE =
  'भारत एक महान देश है। यहां विविधता में एकता की अनूठी मिसाल देखने को मिलती है। हमारी संस्कृति प्राचीन एवं समृद्ध है।';

const CONVERTER_FAQS = [
  {
    q: 'Kruti Dev 010 aur Mangal Unicode me kya antar hai?',
    a: 'Kruti Dev 010 ek legacy 8-bit ANSI font hai jo English characters (d, k, j) par Devanagari glyphs map karta hai. Mangal ek modern international Unicode font hai jo har Devanagari akshar ke liye unique universal code point deta hai. Mangal internet, official portals aur mobile devices par bina kisi special font install kiye sahi dikhta hai.'
  },
  {
    q: 'Sarkari exams (CPCT, SSC, High Court) me kaun sa font maanga jata hai?',
    a: 'CPCT (MAP_IT), SSC CHSL/CGL DEST, aur zyadatar State Service Commissions me Mangal font (Remington GAIL ya InScript layout) maanga jata hai. UP High Court, MP High Court aur Rajasthan HC ke kuch exams me Kruti Dev / DevLys 010 bhi chalta hai. TypingWallah ka yeh tool purane Kruti Dev papers ko Mangal me convert karke practice karne ke liye perfect hai.'
  },
  {
    q: 'Kya DevLys 010 ka text bhi convert ho jayega?',
    a: 'Haan! DevLys 010 aur Kruti Dev 010 lagbhag 99% samaan ANSI glyph encoding share karte hain. Aap DevLys 010 text ko bhi Kruti Dev to Unicode option se seamlessly convert kar sakte hain.'
  },
  {
    q: 'Kya mera text kisi server par bheja jata hai?',
    a: 'Nahi. Yeh converter 100% aapke browser ke andar client-side JavaScript se chalta hai. Koi bhi text ya personal document server par upload nahi hota.'
  }
];

export const HindiFontConverterPage: React.FC<HindiFontConverterPageProps> = ({
  onNavigate,
  onStartTest
}) => {
  const [direction, setDirection] = useState<ConversionDirection>('kruti_to_unicode');
  const [sourceEncoding, setSourceEncoding] = useState<SourceEncodingOption>('auto');
  const [preserveEnglish, setPreserveEnglish] = useState<boolean>(true);
  const [convertNumbersToDevanagari, setConvertNumbersToDevanagari] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [practiceError, setPracticeError] = useState<string | null>(null);

  // Live conversion result with confidence & warnings
  const conversionResult = useMemo(() => {
    return convertHindiFontDetailed(inputText, direction, {
      sourceEncoding,
      preserveEnglish,
      convertNumbersToDevanagari
    });
  }, [inputText, direction, sourceEncoding, preserveEnglish, convertNumbersToDevanagari]);

  const convertedText = conversionResult.output;
  const inputEncoding = conversionResult.detectedSource;

  const inputWordCount = useMemo(
    () => (inputText.trim() ? inputText.trim().split(/\s+/).length : 0),
    [inputText]
  );
  const outputWordCount = useMemo(
    () => (convertedText.trim() ? convertedText.trim().split(/\s+/).length : 0),
    [convertedText]
  );

  const handleSwap = () => {
    const nextDirection: ConversionDirection =
      direction === 'kruti_to_unicode' ? 'unicode_to_kruti' : 'kruti_to_unicode';
    setDirection(nextDirection);
    // Swap input with previous output if available
    if (convertedText) {
      setInputText(convertedText);
    }
  };

  const handleCopy = async () => {
    if (!convertedText) return;
    try {
      await navigator.clipboard.writeText(convertedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleClear = () => {
    setInputText('');
  };

  const loadSample = () => {
    if (direction === 'kruti_to_unicode') {
      setInputText(SAMPLE_KRUTI_DEV);
    } else {
      setInputText(SAMPLE_UNICODE);
    }
  };

  const handlePracticeInTest = () => {
    const textToPractice =
      direction === 'kruti_to_unicode' ? convertedText : inputText;

    if (!textToPractice || textToPractice.trim().split(/\s+/).length < 20) {
      setPracticeError('Typing practice shuru karne ke liye kam se kam 20 words hone chahiye.');
      return;
    }
    setPracticeError(null);

    const passage = buildUserPastedPassage({
      text: textToPractice,
      language: 'hindi',
      title: 'Converted Hindi Passage Practice',
      layout: 'remington_gail',
      examId: 'cpct'
    });

    StorageService.saveUserPastedPassage(passage);
    StorageService.saveUserPastedToLibrary(passage);

    onStartTest('cpct', 'hindi', 900, 'remington_gail', passage.id);
  };

  return (
    <div
      id="hindi-font-converter-page"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8"
    >
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Hindi Font Converter' }
        ]}
        onNavigate={onNavigate}
      />

      {/* Header Banner */}
      <header className="rounded-3xl bg-[#0b1f3a] text-white p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-500/20 border border-blue-400/30 text-xs font-bold uppercase tracking-wider text-blue-200">
          <Zap className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>Free Client-Side Hindi Tool • Zero Server Upload</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight font-hindi">
          Kruti Dev 010 & DevLys ⇄ Mangal Unicode Font Converter
        </h1>

        <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
          Instantly convert legacy Kruti Dev 010 and DevLys 010 typing test passages to modern Mangal Unicode (NFC), or convert Mangal to Kruti Dev with accurate choti &apos;i&apos; matra and reph placement. 100% private in your browser.
        </p>

        {/* Direction Controls */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap rounded-xl bg-white/10 p-1 border border-white/15 gap-1">
            <button
              id="direction-kruti-to-unicode-btn"
              type="button"
              onClick={() => setDirection('kruti_to_unicode')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                direction === 'kruti_to_unicode'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Kruti Dev / DevLys ➔ Mangal Unicode
            </button>
            <button
              id="direction-unicode-to-kruti-btn"
              type="button"
              onClick={() => setDirection('unicode_to_kruti')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                direction === 'unicode_to_kruti'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Mangal Unicode ➔ Kruti Dev 010
            </button>
          </div>

          <button
            id="swap-direction-btn"
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Swap Direction</span>
          </button>

          <button
            id="load-sample-btn"
            type="button"
            onClick={loadSample}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-amber-300 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Load Sample Text</span>
          </button>
        </div>

        {/* Explicit Source Encoding & Safety Options */}
        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-2 text-blue-100 font-semibold">
            <span>Source Encoding:</span>
            <select
              id="converter-source-encoding"
              value={sourceEncoding}
              onChange={(e) => setSourceEncoding(e.target.value as SourceEncodingOption)}
              className="rounded-lg bg-slate-900/80 border border-white/25 px-2.5 py-1 text-xs font-bold text-white focus:outline-hidden focus:border-amber-400"
            >
              <option value="auto">Auto-Detect (Safe)</option>
              <option value="krutidev_010">Kruti Dev 010</option>
              <option value="devlys_010">DevLys 010</option>
              <option value="unicode_mangal">Mangal Unicode</option>
              <option value="mixed">Mixed Hindi-English</option>
            </select>
          </label>

          {direction === 'kruti_to_unicode' && (
            <>
              <label className="inline-flex items-center gap-1.5 text-blue-100 cursor-pointer">
                <input
                  id="converter-preserve-english"
                  type="checkbox"
                  checked={preserveEnglish}
                  onChange={(e) => setPreserveEnglish(e.target.checked)}
                  className="rounded border-white/30 accent-amber-400"
                />
                <span>Preserve English words/URLs</span>
              </label>

              <label className="inline-flex items-center gap-1.5 text-blue-100 cursor-pointer">
                <input
                  id="converter-dev-numerals"
                  type="checkbox"
                  checked={convertNumbersToDevanagari}
                  onChange={(e) => setConvertNumbersToDevanagari(e.target.checked)}
                  className="rounded border-white/30 accent-amber-400"
                />
                <span>Convert 0–9 to ०–९</span>
              </label>
            </>
          )}
        </div>
      </header>

      {/* Conversion Warning / Uncertainty Banner */}
      {inputText.trim().length > 0 && conversionResult.warnings.length > 0 && (
        <div
          id="converter-warnings-banner"
          role="status"
          className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-100 space-y-1.5"
        >
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            <span>
              Conversion Advisory (Confidence: {conversionResult.confidence.toUpperCase()}
              {conversionResult.preservedEnglishTokens > 0
                ? ` • ${conversionResult.preservedEnglishTokens} English token(s) preserved`
                : ''}
              )
            </span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-xs">
            {conversionResult.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Conversion Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Box */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                {direction === 'kruti_to_unicode'
                  ? 'Input: Kruti Dev 010 / DevLys 010 Text'
                  : 'Input: Mangal Unicode (Devanagari) Text'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {inputText && (
                <button
                  id="converter-clear-btn"
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-bold text-rose-500 hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <textarea
            id="converter-input-textarea"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder={
              direction === 'kruti_to_unicode'
                ? 'Kruti Dev 010 ya DevLys 010 text yahan paste karein (e.g. Hkkjr ,d egku ns\'k gSA)...'
                : 'Mangal Unicode Devanagari text yahan paste karein (e.g. भारत एक महान देश है।)...'
            }
            className={`w-full flex-1 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-blue-600 resize-y leading-relaxed font-mono`}
          />

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
            <span>
              {inputWordCount} words • {inputText.length} chars
            </span>
            {inputText.length > 0 && (
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Detected: {inputEncoding.toUpperCase()}
              </span>
            )}
          </div>
        </div>

        {/* Output Box */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                {direction === 'kruti_to_unicode'
                  ? 'Output: Mangal Unicode (Universal Devanagari)'
                  : 'Output: Kruti Dev 010 / DevLys ANSI Text'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="converter-copy-btn"
                type="button"
                onClick={handleCopy}
                disabled={!convertedText}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-50'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <textarea
            id="converter-output-textarea"
            readOnly
            value={convertedText}
            rows={10}
            placeholder="Converted text yahan instantly dikhayi dega..."
            className={`w-full flex-1 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden resize-y leading-relaxed ${
              direction === 'kruti_to_unicode' ? 'font-hindi' : 'font-mono'
            }`}
          />

          {practiceError && (
            <div
              id="converter-practice-error"
              role="alert"
              className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{practiceError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {outputWordCount} words • {convertedText.length} chars
            </span>

            {direction === 'kruti_to_unicode' && convertedText.length > 0 && (
              <button
                id="converter-practice-test-btn"
                type="button"
                onClick={handlePracticeInTest}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0b1f3a] dark:bg-blue-600 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Practice This in Hindi Typing Test</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Educational & Exam Guidelines */}
      <section className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5">
          <Keyboard className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
          <h2 className="text-xl sm:text-2xl font-black text-[#0b1f3a] dark:text-white">
            Kruti Dev, DevLys & Mangal Unicode Typing Guide
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white">1. Matra Ordering</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Kruti Dev me chhoti &apos;i&apos; ki matra (&apos;f&apos;) pehle type hoti hai jabki Unicode Mangal me pehle vyanjan aur phir matra store hoti hai. Humara engine isey automatically reorder karta hai.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white">2. Reph (Z / र्) Transposition</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Kruti Dev me reph akshar ke baad &apos;Z&apos; dabakar lagta hai (jaise &apos;dZ&apos; = &apos;र्क&apos;). Unicode me &apos;र्&apos; halant akshar se pehle hota hai.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white">3. Exam Compatibility</h3>
            <p className="text-slate-600 dark:text-slate-300">
              MP CPCT, SSC DEST, aur High Court exams me official software Mangal font accept karta hai. Agar aapke paas purani Kruti Dev typing book hai to usey yahan convert karke practice karein.
            </p>
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-500" aria-hidden="true" />
            <span>Frequently Asked Questions</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CONVERTER_FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5"
              >
                <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                  {faq.q}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
