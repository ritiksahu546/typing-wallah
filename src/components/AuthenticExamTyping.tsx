import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ActivePage,
  DailyChallengeContext,
  ExamId,
  HindiKeyboardLayout,
  Language,
  Passage,
  SessionDiagnostics,
  SpeedSnapshot,
  TestResultRecord,
  UserProfile
} from '../types';
import { EXAMS_DATA } from '../data/exams';
import { getExamScoringRule } from '../data/examScoringRules';
import {
  examUsesFullPassageOnly,
  getExamBenchmarkLabel,
  getExamErrorLimitLabel,
  getExamLanguageLabel,
  getExamNativeLabels,
  getExamSupportedLanguages,
  isExamLanguageSupported,
  resolveOfficialLanguage,
  examDevanagariIsNepali,
  isPassageTaggedForExam
} from '../data/examNativeLabels';
import { PASSAGES_DATA } from '../data/passages';
import { calculateTypingMetrics } from '../engine/metrics';
import {
  applyRemingtonGailInsertion,
  translatePhysicalKeyToHindi,
  transliterateNewInputToHindi
} from '../engine/hindiKeyboards';
import { buildMistakePracticeText, buildSessionDiagnostics } from '../engine/typingDiagnostics';
import { formatDifficultyLabel } from '../utils/passageRecommendations';
import { StorageService } from '../services/storageService';
import { trackEvent } from '../services/analytics';
import {
  buildPassageWords,
  getDurationOptionsSeconds,
  getRecommendedWordLimitForDuration,
  WordLimitOption
} from '../utils/passageLength';
import { playTypingFeedbackSound } from '../utils/soundEffects';
import { ResultModal } from './ResultModal';
import { SubscriptionModal } from './SubscriptionModal';
import { VirtualKeyboardMap } from './VirtualKeyboardMap';
import { EarlySubmitModal } from './EarlySubmitModal';
import { PastePassageModal, StartPastedPassagePayload } from './PastePassageModal';
import { buildUserPastedPassage, isUserPastedPassageId } from '../utils/customPassage';
import { DAILY_COMPETITION_SESSION_KEY, serializeDailyCompetition } from '../utils/dailyChallenge';
import { PRACTICE_SESSION_KEY, createPracticeSessionId, draftBelongsToSession, parsePracticeSession, serializePracticeSession } from '../utils/practiceSession';
import {
  ArrowLeft,
  RotateCcw,
  Settings,
  Clock,
  Send,
  User,
  Check,
  Sparkles,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Keyboard,
  ShieldAlert,
  Search,
  BookOpen,
  X,
  ClipboardPaste,
  Maximize2,
  Minimize2
} from 'lucide-react';

interface AuthenticExamTypingProps {
  user: UserProfile;
  initialExamId?: ExamId;
  initialLanguage?: 'english' | 'hindi';
  initialDuration?: number;
  initialLayout?: HindiKeyboardLayout;
  initialMode?: 'exam' | 'practice';
  initialPassageId?: string;
  dailyChallengeContext?: DailyChallengeContext | null;
  onClearDailyChallengeContext?: () => void;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
  onOpenSubscriptionModal: () => void;
  isUserPro: boolean;
}

export const AuthenticExamTyping: React.FC<AuthenticExamTypingProps> = ({
  user,
  initialExamId = 'patna-hc',
  initialLanguage = 'english',
  initialDuration = 600,
  initialLayout = 'remington_gail',
  initialMode = 'practice',
  initialPassageId,
  dailyChallengeContext = null,
  onClearDailyChallengeContext,
  onNavigate,
  onOpenSubscriptionModal,
  isUserPro
}) => {
  // Navigation and Exam settings
  const [selectedExamId, setSelectedExamId] = useState<ExamId>(initialExamId);
  const [language, setLanguage] = useState<'english' | 'hindi'>(initialLanguage);
  const [durationSeconds, setDurationSeconds] = useState<number>(initialDuration);
  const [keyboardLayout, setKeyboardLayout] = useState<HindiKeyboardLayout>(initialLayout);
  const [scoringMode, setScoringMode] = useState<'exam' | 'practice'>(initialMode);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [wordLimit, setWordLimit] = useState<WordLimitOption>(() =>
    dailyChallengeContext
      ? 'all'
      : isUserPastedPassageId(initialPassageId)
      ? 'all'
      : examUsesFullPassageOnly(initialExamId as ExamId)
      ? 'all'
      : getRecommendedWordLimitForDuration(initialDuration, initialLanguage)
  );
  const [userPastedPassage, setUserPastedPassage] = useState<Passage | null>(() => {
    if (isUserPastedPassageId(initialPassageId)) {
      return (
        StorageService.findUserPastedPassageById(initialPassageId) ||
        StorageService.getUserPastedPassage()
      );
    }
    return StorageService.getUserPastedPassage();
  });

  // Passage selection (honor initialPassageId when passed from Homepage / Hub cards)
  const [selectedPassageId, setSelectedPassageId] = useState<string>(() => {
    if (initialPassageId) return initialPassageId;
    const examSpecific = PASSAGES_DATA.find(
      (p) => p.language === initialLanguage && isPassageTaggedForExam(p, initialExamId as ExamId)
    );
    if (examSpecific) return examSpecific.id;
    // Nepal Nepali par Indian Hindi fallback band — asli Nepali hi milega.
    if (initialLanguage === 'hindi' && examDevanagariIsNepali(initialExamId as ExamId)) return 'nepal-nep-01';
    return initialLanguage === 'hindi' ? 'hin-free-01' : 'eng-free-01';
  });
  const [isPassageDropdownOpen, setIsPassageDropdownOpen] = useState<boolean>(false);
  const [passageSearchQuery, setPassageSearchQuery] = useState<string>('');

  // Modals and Drawers (collapse sidebar by default on mobile/tablet so typing workspace stays full width)
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [showKeyboardMap, setShowKeyboardMap] = useState<boolean>(false);
  // Focus Mode: sirf passage, typing box, timer aur stats - baaki sab chhupa.
  const [isFocusMode, setIsFocusMode] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem('tw_focus_mode') === '1';
    } catch {
      return false;
    }
  });
  const [showEarlySubmitModal, setShowEarlySubmitModal] = useState<boolean>(false);
  const [pendingLayoutChange, setPendingLayoutChange] = useState<HindiKeyboardLayout | null>(null);
  const [layoutLockNotice, setLayoutLockNotice] = useState<boolean>(false);
  const layoutWarningPausedRef = useRef<boolean>(false);
  const [activeResult, setActiveResult] = useState<TestResultRecord | null>(null);
  const [activeDiagnostics, setActiveDiagnostics] = useState<SessionDiagnostics | null>(null);
  const [dailyChallengeOutcome, setDailyChallengeOutcome] = useState<{
    streak: number;
    streakIncremented: boolean;
    isNewPersonalBest: boolean;
    passed: boolean;
    targetWpm: number;
    recorded?: boolean;
    reason?: string;
  } | null>(null);
  const isDailyChallengeLocked = Boolean(dailyChallengeContext);

  // User Settings (Virtual Hindi QWERTY->Devanagari converter enabled by default)
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [disableBackspace, setDisableBackspace] = useState<boolean>(false);
  const [useVirtualRemington, setUseVirtualRemington] = useState<boolean>(true);
  const [backspaceWarning, setBackspaceWarning] = useState<boolean>(false);
  const [pasteBlockedWarning, setPasteBlockedWarning] = useState<boolean>(false);

  // Typing Session State
  const [typedText, setTypedText] = useState<string>('');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [backspaceCount, setBackspaceCount] = useState<number>(0);
  const [keystrokesCount, setKeystrokesCount] = useState<number>(0);

  // Refs
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const accumulatedElapsedRef = useRef<number>(0);
  const hasSubmittedRef = useRef<boolean>(false);
  const hasTrackedStartRef = useRef<boolean>(false);
  const activeWordRef = useRef<HTMLSpanElement | null>(null);
  const referenceContainerRef = useRef<HTMLDivElement | null>(null);
  const passageBoxRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const settingsModalRef = useRef<HTMLDivElement | null>(null);
  // Draft restore must run at most once per mount: the effect below
  // depends on selectedPassageId, and without this guard an old saved
  // draft kept overriding a freshly started session.
  const draftRestoreAttemptedRef = useRef<string | null>(null);
  // Har practice attempt ki alag session id. Shuruaat stored practice
  // session se (fresh launch par App nayi id likhta hai, refresh par
  // wahi id wapas aati hai). Completed session ki id dobara istemal
  // nahi hogi — nayi id banegi, purana draft override nahi karega.
  // Legacy stored session (bina id) khali id rakhta hai taaki uska
  // bina-id draft ek baar restore ho sake.
  const [practiceSessionId, setPracticeSessionId] = useState<string>(() => {
    try {
      const raw = window.sessionStorage.getItem(PRACTICE_SESSION_KEY);
      if (!raw) return createPracticeSessionId();
      const stored = parsePracticeSession(raw, new Set(Object.keys(EXAMS_DATA)));
      if (!stored) return createPracticeSessionId();
      if (stored.completed) return createPracticeSessionId();
      return stored.sessionId || '';
    } catch {
      return createPracticeSessionId();
    }
  });
  const practiceSessionIdRef = useRef<string>(practiceSessionId);
  practiceSessionIdRef.current = practiceSessionId;
  // Finish hote hi true: pagehide/interval autosave completed draft
  // dobara save karke refresh par zinda na kar de.
  const sessionCompletedRef = useRef<boolean>(false);
  const rotatePracticeSession = useCallback(() => {
    const nextId = createPracticeSessionId();
    practiceSessionIdRef.current = nextId;
    setPracticeSessionId(nextId);
    sessionCompletedRef.current = false;
    try {
      window.sessionStorage.removeItem('tw_active_draft_passage');
    } catch { /* non-fatal */ }
    return nextId;
  }, []);
  const keystrokeIntervalsRef = useRef<number[]>([]);
  const lastKeystrokeAtRef = useRef<number | null>(null);
  const pasteEventsRef = useRef<number>(0);
  const isComposingRef = useRef<boolean>(false);
  const speedSnapshotsRef = useRef<SpeedSnapshot[]>([]);
  const lastSnapshotSecRef = useRef<number>(0);
  const liveMetricsRef = useRef<ReturnType<typeof calculateTypingMetrics> | null>(null);
  const draftSnapshotRef = useRef<{
    examId: ExamId;
    language: Language;
    durationSeconds: number;
    layout: HindiKeyboardLayout;
    passageId: string;
    passageTitle: string;
    typedText: string;
    elapsedSeconds: number;
    scoringMode: 'exam' | 'practice';
    wordLimit: WordLimitOption;
    backspaceCount: number;
    keystrokesCount: number;
    canSave: boolean;
    sessionId: string;
    dailyChallengeContext?: DailyChallengeContext;
  } | null>(null);
  const lastDraftSavedAtRef = useRef<number>(0);

  // Sync props when navigating with new initial language/exam/layout/passage
  useEffect(() => {
    // Component mounted rehte hue fresh launch aaye to App ki likhi nayi
    // session id apnao; purani session ka draft nayi practice me na ghuse.
    try {
      const freshLaunch =
        window.sessionStorage.getItem('tw_explicit_launch') === '1' ||
        window.sessionStorage.getItem('tw_resume_draft') === '1';
      if (freshLaunch) {
        const stored = parsePracticeSession(
          window.sessionStorage.getItem(PRACTICE_SESSION_KEY),
          new Set(Object.keys(EXAMS_DATA))
        );
        if (stored?.sessionId && stored.sessionId !== practiceSessionIdRef.current) {
          practiceSessionIdRef.current = stored.sessionId;
          setPracticeSessionId(stored.sessionId);
          sessionCompletedRef.current = false;
        }
      }
    } catch { /* non-fatal */ }
    setSelectedExamId(initialExamId);
    setLanguage(initialLanguage);
    setDurationSeconds(initialDuration);
    setKeyboardLayout(initialLayout);
    setScoringMode(initialMode);
    setSelectedCategory('All');

    const latestPasted =
      (isUserPastedPassageId(initialPassageId)
        ? StorageService.findUserPastedPassageById(initialPassageId)
        : null) || StorageService.getUserPastedPassage();
    setUserPastedPassage(latestPasted);

    if (isUserPastedPassageId(initialPassageId) && latestPasted) {
      setLanguage(latestPasted.language);
      setWordLimit('all');
      setSelectedPassageId(latestPasted.id);
      return;
    }

    setWordLimit(
      dailyChallengeContext
        ? 'all'
        : examUsesFullPassageOnly(initialExamId as ExamId)
        ? 'all'
        : getRecommendedWordLimitForDuration(initialDuration, initialLanguage)
    );
    const customList = StorageService.getCustomPassages().filter((p) => p.language === initialLanguage);
    const allForLang = [...customList, ...PASSAGES_DATA.filter((p) => p.language === initialLanguage)];
    if (initialPassageId) {
      const matched = allForLang.find((p) => p.id === initialPassageId);
      if (matched) {
        setSelectedPassageId(matched.id);
        return;
      }
    }
    const examMatch = allForLang.find((p) => p.examId === initialExamId);
    const firstForLang = examMatch || allForLang[0];
    if (firstForLang) {
      setSelectedPassageId(firstForLang.id);
    }
  }, [initialExamId, initialLanguage, initialDuration, initialLayout, initialMode, initialPassageId, dailyChallengeContext]);

  // Current selection session me rakho: refresh par (type kiya ho ya
  // na ho) wahi exam/language/duration/passage wapas aaye, default
  // CPCT nahi. Daily context apni alag key me rehta hai.
  useEffect(() => {
    if (dailyChallengeContext) return;
    try {
      window.sessionStorage.setItem(PRACTICE_SESSION_KEY, serializePracticeSession({
        examId: selectedExamId,
        language,
        durationSeconds,
        layout: keyboardLayout,
        passageId: selectedPassageId,
        mode: scoringMode,
        sessionId: practiceSessionId || undefined,
        completed: sessionCompletedRef.current || undefined
      }));
    } catch { /* non-fatal */ }
  }, [selectedExamId, language, durationSeconds, keyboardLayout, selectedPassageId, scoringMode, dailyChallengeContext, practiceSessionId]);

  // Restore saved practice draft: from Dashboard/Coach, OR automatically
  // after a page refresh of a running test (same-tab marker / reload
  // navigation), so typed progress is never lost on refresh.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Restore ek baar per session-key: pehle boolean guard pehli koshish
    // par hi band ho jata tha — agar us pal context/draft match na ho
    // (intermittent Hindi refresh bug) to baad me sahi context aane par
    // bhi restore kabhi nahi hota tha. Ab blocked koshish guard nahi
    // lagati; sirf final faisla (restore / explicit normal launch) lagata hai.
    const restoreKey = dailyChallengeContext
      ? `daily:${dailyChallengeContext.challengeId}:${dailyChallengeContext.date}`
      : 'normal';
    if (draftRestoreAttemptedRef.current === restoreKey) return;
    try {
      const draft = StorageService.getResumeDraft();
      const fromDashboard = window.sessionStorage.getItem('tw_resume_draft') === '1';
      const explicitLaunch = window.sessionStorage.getItem('tw_explicit_launch') === '1';
      if (!draft || draft.typedText.trim().length < 1) {
        // Explicit flag yahin consume + guard lagao. Pehle bina draft
        // ke flag sessionStorage me reh jata tha aur refresh par wahi
        // flag draft restore rok deta tha — galat (default) exam khulta tha.
        if (explicitLaunch && !fromDashboard) {
          window.sessionStorage.removeItem('tw_explicit_launch');
          draftRestoreAttemptedRef.current = restoreKey;
        }
        return;
      }
      // Daily draft sirf usi competition context me restore ho; bina
      // context ke use normal practice bana kar score galat nahi karna.
      const draftDaily = draft.dailyChallengeContext;
      const dailyDraftMatches = Boolean(
        dailyChallengeContext &&
          draftDaily &&
          draftDaily.challengeId === dailyChallengeContext.challengeId &&
          draftDaily.date === dailyChallengeContext.date &&
          draftDaily.language === dailyChallengeContext.language &&
          draft.passageId === dailyChallengeContext.passageId
      );
      // Consume the one-shot flag so a later reload can still restore.
      // Ye daily-mismatch returns se PEHLE hona chahiye, warna flag
      // refresh tak rehkar sahi draft ka restore rok deta tha.
      window.sessionStorage.removeItem('tw_explicit_launch');
      // Explicit fresh launch purane normal draft ko override karega,
      // lekin wahi Daily Competition dobara khulna/refresh hona usi
      // attempt ka resume hai — use explicit flag se block nahi karna.
      if (explicitLaunch && !fromDashboard && !dailyDraftMatches) {
        draftRestoreAttemptedRef.current = restoreKey;
        return;
      }
      if (draftDaily && !dailyDraftMatches) return;
      if (dailyChallengeContext && !draftDaily) return;
      // Session alag rakho: draft sirf apni session me restore hoga.
      // Nayi practice (nayi id) par purana/completed session ka draft
      // override nahi karega. Dashboard resume jaan-bujh kar usi draft
      // ko kholta hai, isliye wahan draft ki session apna lete hain.
      if (!dailyDraftMatches && !fromDashboard &&
          !draftBelongsToSession(draft.sessionId, practiceSessionIdRef.current, sessionCompletedRef.current)) {
        draftRestoreAttemptedRef.current = restoreKey;
        return;
      }
      if (fromDashboard && draft.sessionId && draft.sessionId !== practiceSessionIdRef.current) {
        practiceSessionIdRef.current = draft.sessionId;
        setPracticeSessionId(draft.sessionId);
        sessionCompletedRef.current = false;
      }
      const sameTabActive =
        window.sessionStorage.getItem('tw_active_draft_passage') === draft.passageId;
      const navEntry = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;
      const isReload = navEntry?.type === 'reload';
      const draftFresh = Date.now() - (draft.savedAt || 0) < 24 * 60 * 60 * 1000;
      // Matching daily context khud saboot hai ki ye wahi competition hai;
      // same-tab marker / reload type kabhi-kabhi nahi milta (tab restore),
      // isliye daily restore un par nirbhar nahi rahega.
      if (!dailyDraftMatches && !fromDashboard && !(draftFresh && (sameTabActive || isReload))) return;
      // A deliberately opened new session (explicit passage/exam in
      // the route) wins over a stale draft from another session;
      // only reload/dashboard resume may restore the old draft.
      if (
        !dailyDraftMatches &&
        !fromDashboard &&
        !isReload &&
        ((initialPassageId && draft.passageId !== initialPassageId) ||
          draft.examId !== initialExamId)
      ) {
        return;
      }
      draftRestoreAttemptedRef.current = restoreKey;
      window.sessionStorage.removeItem('tw_resume_draft');

      const draftPassageKnown =
        isUserPastedPassageId(draft.passageId) ||
        PASSAGES_DATA.some((p) => p.id === draft.passageId);
      if (draftPassageKnown) {
        if (!isUserPastedPassageId(draft.passageId)) {
          setSelectedPassageId(draft.passageId);
        }
        if (isUserPastedPassageId(draft.passageId)) {
          const savedPasted =
            StorageService.findUserPastedPassageById(draft.passageId) ||
            StorageService.getUserPastedPassage();
          if (savedPasted) {
            setUserPastedPassage(savedPasted);
            setSelectedPassageId(savedPasted.id);
          }
        }
        setSelectedExamId(draft.examId);
        setLanguage(draft.language);
        setDurationSeconds(draft.durationSeconds);
        setKeyboardLayout(draft.layout);
        setScoringMode(draft.scoringMode);
        setWordLimit(
          dailyChallengeContext || isUserPastedPassageId(draft.passageId) || examUsesFullPassageOnly(draft.examId)
            ? 'all'
            : draft.scoringMode === 'exam'
              ? getRecommendedWordLimitForDuration(draft.durationSeconds, draft.language)
              : draft.wordLimit ||
                getRecommendedWordLimitForDuration(draft.durationSeconds, draft.language)
        );
        setTypedText(draft.typedText);
        // Official Exam mode: asli exam me timer rukta nahi. Refresh ke
        // dauraan beeta samay bhi elapsed me judta hai (real-time clock),
        // aur test paused nahi, chalta hua restore hota hai. Samay poora
        // ho gaya ho to elapsed duration par cap hokar test finish hoga.
        // Practice mode pehle jaisa paused restore hota hai (Resume button).
        const isOfficialRestore = draft.scoringMode === 'exam' && !fromDashboard;
        const awaySeconds = isOfficialRestore
          ? Math.max(0, (Date.now() - (draft.savedAt || Date.now())) / 1000)
          : 0;
        const restoredElapsed = Math.min(
          draft.durationSeconds,
          draft.elapsedSeconds + awaySeconds
        );
        setElapsedSeconds(restoredElapsed);
        accumulatedElapsedRef.current = restoredElapsed;
        startTimeRef.current = null;
        setBackspaceCount(draft.backspaceCount || 0);
        setKeystrokesCount(draft.keystrokesCount ?? draft.typedText.length);
        setIsActive(true);
        setIsPaused(!isOfficialRestore);
        if (inputRef.current) {
          inputRef.current.value = draft.typedText;
        }
      }
    } catch {
      // Non-fatal
    }
  }, [selectedPassageId, dailyChallengeContext]);

  // Candidate Name (never hardcode a personal name for guests)
  const candidateName =
    user?.name && user.name.trim() !== '' && user.name !== 'Candidate'
      ? user.name
      : 'Guest';

  // Get Exam Data & Per-Exam Scoring Rules
  const currentExam = EXAMS_DATA[selectedExamId] || EXAMS_DATA['high-court'] || EXAMS_DATA['cpct'];
  const examRule = useMemo(() => getExamScoringRule(selectedExamId), [selectedExamId]);
  const isInternationalExam = currentExam.category === 'international';
  const nativeLabels = getExamNativeLabels(currentExam);
  const activeLanguageLabel = getExamLanguageLabel(currentExam, language);
  const fullPassageOnly = examUsesFullPassageOnly(selectedExamId);
  // Official Exam mode: sirf exam ki supported language (SSC CGL DEST
  // English-only — Hindi passage/keyboard official me band; Practice
  // Mode alag hai, wahan Hindi practice chal sakti hai).
  const supportedLanguages = getExamSupportedLanguages(currentExam);
  const englishSupported = supportedLanguages.includes('english');
  const hindiSupported = supportedLanguages.includes('hindi');
  const officialLanguageMismatch =
    scoringMode === 'exam' && !isExamLanguageSupported(currentExam, language);

  // Enforce per-exam Backspace rule automatically in Official Exam mode
  useEffect(() => {
    if (scoringMode === 'exam' && examRule && !examRule.backspaceAllowed) {
      setDisableBackspace(true);
    } else {
      setDisableBackspace(false);
    }
  }, [scoringMode, examRule]);

  // Filter passages by active language (including locally pasted passage & admin custom passages)
  const availablePassages = useMemo(() => {
    const custom = StorageService.getCustomPassages().filter((p) => p.language === language);
    const builtin = PASSAGES_DATA.filter(
      (p) =>
        p.language === language &&
        // Nepal exam me Nepali tab par Indian Hindi passage kabhi nahi —
        // sirf is exam ke liye tagged asli Nepali passage dikhenge.
        (!(language === 'hindi' && examDevanagariIsNepali(selectedExamId)) ||
          isPassageTaggedForExam(p, selectedExamId))
    );
    const map = new Map<string, Passage>();
    if (userPastedPassage && userPastedPassage.language === language) {
      map.set(userPastedPassage.id, userPastedPassage);
    }
    custom.forEach((p) => {
      if (!map.has(p.id)) map.set(p.id, p);
    });
    builtin.forEach((p) => {
      if (!map.has(p.id)) map.set(p.id, p);
    });
    return Array.from(map.values());
  }, [language, userPastedPassage, selectedExamId]);

  const availableCategories = useMemo(() => {
    const cats = Array.from(new Set(availablePassages.map((p) => p.category).filter(Boolean))) as string[];
    return ['All', ...cats];
  }, [availablePassages]);

  const filteredPassages = useMemo(() => {
    let list = availablePassages;
    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category?.toLowerCase() === selectedCategory.toLowerCase());
    }
    if (selectedDifficulty !== 'all') {
      list = list.filter((p) => {
        const normalized = p.difficulty === 'exam_level' ? 'hard' : p.difficulty;
        return normalized === selectedDifficulty;
      });
    }
    if (passageSearchQuery.trim() !== '') {
      const q = passageSearchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.syllabusTopic && p.syllabusTopic.toLowerCase().includes(q)) ||
          p.content.toLowerCase().includes(q) ||
          String(p.passageNumber).includes(q)
      );
    }
    return list;
  }, [availablePassages, selectedCategory, selectedDifficulty, passageSearchQuery]);

  // Active Passage (strictly scoped to availablePassages of current language)
  const activePassage = useMemo(() => {
    return (
      availablePassages.find((p) => p.id === selectedPassageId) ||
      availablePassages[0] ||
      PASSAGES_DATA[0]
    );
  }, [selectedPassageId, availablePassages]);

  // Build target words strictly matching the selected wordLimit (100w, 200w, 300w, 420w, All)
  const targetWords = useMemo(() => {
    return buildPassageWords(activePassage.content, fullPassageOnly || dailyChallengeContext ? 'all' : wordLimit);
  }, [activePassage.content, wordLimit, fullPassageOnly, dailyChallengeContext]);

  const targetText = useMemo(() => {
    return targetWords.join(' ');
  }, [targetWords]);


  // Typed words parsing
  const typedWords = useMemo(() => {
    if (!typedText || typedText.trim().length === 0) return [];
    return typedText.trim().split(/\s+/);
  }, [typedText]);

  // Current word index being typed
  const currentWordIndex = useMemo(() => {
    if (typedText.length === 0) return 0;
    if (typedText.endsWith(' ')) {
      return typedWords.length;
    }
    return Math.max(0, typedWords.length - 1);
  }, [typedText, typedWords]);

  // Keystrokes & Words calculation
  const effectiveKeystrokes = Math.max(typedText.length, keystrokesCount);
  const totalWordsCount = targetWords.length;
  const isLastCharWhitespace = /\s$/.test(typedText);
  const completedWordsCount = isLastCharWhitespace
    ? typedWords.length
    : Math.max(0, typedWords.length - 1);
  const pendingWordsCount = Math.max(0, totalWordsCount - completedWordsCount);

  // Use the single consistent elapsedSeconds clock so live WPM never jitters or disagrees across displays
  const effectiveElapsed = typedText.length === 0 ? 0 : Math.min(durationSeconds, elapsedSeconds);

  // Real-time metrics computed via master exam scoring engine (stabilized against near-zero elapsed spikes)
  const liveMetrics = useMemo(() => {
    return calculateTypingMetrics(
      typedText,
      targetText,
      effectiveElapsed,
      durationSeconds,
      backspaceCount,
      selectedExamId,
      language,
      scoringMode,
      { evaluationBasis: 'elapsed' }
    );
  }, [typedText, targetText, effectiveElapsed, durationSeconds, backspaceCount, selectedExamId, language, scoringMode]);
  liveMetricsRef.current = liveMetrics;

  // Speed Metrics & Real Error Count (actual incorrect characters)
  const errorCount = liveMetrics.incorrectChars;
  const grossWpm = typedText.length > 0 ? liveMetrics.grossWpm : 0;
  const netWpm = typedText.length > 0 ? liveMetrics.netWpm : 0;
  const accuracy = typedText.length > 0 ? liveMetrics.accuracy : 100;

  // Remaining time (never negative)
  const remainingSeconds = Math.max(0, durationSeconds - Math.floor(elapsedSeconds));
  // Official CPCT: final submission only on full passage completion or timeout.
  // Practice mode keeps early submit.
  const isOfficialCpct = selectedExamId === 'cpct' && scoringMode === 'exam';
  const isPassageComplete =
    totalWordsCount > 0 &&
    typedWords.length >= totalWordsCount &&
    (typedText.endsWith(' ') || typedWords[totalWordsCount - 1] === targetWords[totalWordsCount - 1]);
  const isEarlySubmitBlocked = isOfficialCpct && !isPassageComplete && remainingSeconds > 0;

  // Official CPCT Hindi sirf Mangal Unicode par hota hai: Kruti Dev 010
  // practice ke liye hai, official mode me band. Kisi bhi raste se (mode
  // switch, exam change, draft restore, initial layout) KrutiDev official
  // CPCT me aa jaye to turant Remington GAIL (Mangal) par wapas le jao.
  useEffect(() => {
    if (isOfficialCpct && keyboardLayout === 'krutidev') {
      setKeyboardLayout('remington_gail');
    }
  }, [isOfficialCpct, keyboardLayout]);
  const formatTime = (secs: number) => {
    const wholeSecs = Math.max(0, Math.floor(secs));
    const m = Math.floor(wholeSecs / 60);
    const s = wholeSecs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Sound generator (shared singleton AudioContext)
  const playKeyClick = useCallback(() => {
    if (!soundEnabled) return;
    playTypingFeedbackSound('click');
  }, [soundEnabled]);

  // Finish test callback with strict single-submission lock
  const finishTest = useCallback(() => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;
    // Completed session yahin band: iske baad koi autosave (interval /
    // pagehide / beforeunload) is session ka draft dobara nahi likhega.
    sessionCompletedRef.current = true;

    if (timerRef.current) clearInterval(timerRef.current);
    setIsActive(false);
    setIsPaused(false);
    setIsFinished(true);

    const rawElapsed = startTimeRef.current
      ? Math.min(durationSeconds, Math.max(1, accumulatedElapsedRef.current + (Date.now() - startTimeRef.current) / 1000))
      : Math.max(1, elapsedSeconds);
    const finalElapsed = Math.max(1, Math.round(rawElapsed));
    const safeDurationSeconds = Math.max(10, Math.round(durationSeconds || 600), finalElapsed);

    // Final submission computes WPM over time actually taken (15s floor),
    // matching live WPM; early submit is not divided by the full timer.
    const metrics = calculateTypingMetrics(
      typedText,
      targetText,
      finalElapsed,
      safeDurationSeconds,
      backspaceCount,
      selectedExamId,
      language,
      scoringMode,
      { evaluationBasis: 'total_duration' }
    );

    const resultRecord: TestResultRecord = {
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      examId: selectedExamId,
      examName: currentExam.name,
      language,
      keyboardLayout: language === 'hindi' ? keyboardLayout : 'standard',
      durationSeconds: safeDurationSeconds,
      elapsedSeconds: finalElapsed,
      mode: scoringMode,
      passageTitle: activePassage.title,
      passageId: activePassage.id,
      metrics
    };

    const intervals = keystrokeIntervalsRef.current;
    const avgKeystrokeIntervalMs =
      intervals.length > 0
        ? Math.round(intervals.reduce((sum, n) => sum + n, 0) / intervals.length)
        : undefined;
    const minKeystrokeIntervalMs = intervals.length > 0 ? Math.min(...intervals) : undefined;

    const isLocalPastedRun = isUserPastedPassageId(activePassage.id);
    StorageService.saveTestResult(
      resultRecord,
      {
        typedText,
        targetWordLimit: wordLimit,
        scoringMode,
        keystrokeCount: effectiveKeystrokes,
        avgKeystrokeIntervalMs,
        minKeystrokeIntervalMs,
        pasteEventsDetected: pasteEventsRef.current,
        challengeDate: dailyChallengeContext?.date,
        challengeId: dailyChallengeContext?.challengeId
      },
      { localOnly: isLocalPastedRun }
    );
    trackEvent(scoringMode === 'exam' ? 'mock_test_complete' : 'typing_test_complete', {
      exam_type: selectedExamId,
      typing_language: language,
      keyboard_layout: language === 'hindi' ? keyboardLayout : 'standard',
      test_duration: safeDurationSeconds,
      wpm: metrics.netWpm,
      accuracy: metrics.accuracy
    });
    // Finish par is session ka draft clear: completed session refresh
    // par dobara restore nahi hona chahiye, aur nayi practice ko
    // override bhi nahi karega. Dusri session ka draft safe hai.
    StorageService.clearResumeDraftIfMatches(activePassage.id, practiceSessionIdRef.current || undefined);
    try {
      if (window.sessionStorage.getItem('tw_active_draft_passage') === activePassage.id) {
        window.sessionStorage.removeItem('tw_active_draft_passage');
      }
      // Refresh par selection wapas aaye par session completed rahe,
      // taaki typed text/result dobara zinda na ho.
      if (!dailyChallengeContext) {
        window.sessionStorage.setItem(PRACTICE_SESSION_KEY, serializePracticeSession({
          examId: selectedExamId,
          language,
          durationSeconds,
          layout: keyboardLayout,
          passageId: activePassage.id,
          mode: scoringMode,
          sessionId: practiceSessionIdRef.current || undefined,
          completed: true
        }));
      }
    } catch { /* non-fatal */ }

    // Legitimate Daily Challenge integration:
    // Require locked matching passage/language, zero paste events, meaningful input, AND
    // either full timer duration completion OR full passage completion (never a 5s early submit).
    if (dailyChallengeContext) {
      const completedFullTimer = finalElapsed >= Math.max(15, safeDurationSeconds - 1);
      const completedFullPassage =
        finalElapsed >= 15 &&
        totalWordsCount > 0 &&
        typedWords.length >= totalWordsCount &&
        (typedText.endsWith(' ') || typedWords[totalWordsCount - 1] === targetWords[totalWordsCount - 1]);
      const validDailyAttempt =
        activePassage.id === dailyChallengeContext.passageId &&
        language === dailyChallengeContext.language &&
        typedText.trim().length >= 20 &&
        pasteEventsRef.current === 0 &&
        (completedFullTimer || completedFullPassage);

      if (validDailyAttempt) {
        const passedTarget = metrics.netWpm >= dailyChallengeContext.targetWpm && metrics.accuracy >= 85;
        const outcome = StorageService.recordDailyChallengeCompletion({
          challengeId: dailyChallengeContext.challengeId,
          date: dailyChallengeContext.date,
          language: dailyChallengeContext.language,
          passageId: activePassage.id,
          netWpm: metrics.netWpm,
          accuracy: metrics.accuracy,
          targetWpm: dailyChallengeContext.targetWpm,
          passed: passedTarget
        });
        setDailyChallengeOutcome({
          streak: outcome.state.currentStreak,
          streakIncremented: outcome.streakIncremented,
          isNewPersonalBest: outcome.isNewPersonalBest,
          passed: passedTarget,
          targetWpm: dailyChallengeContext.targetWpm,
          recorded: true
        });
        trackEvent('daily_challenge_complete', {
          exam_type: dailyChallengeContext.examId,
          typing_language: dailyChallengeContext.language,
          keyboard_layout: language === 'hindi' ? keyboardLayout : 'standard',
          test_duration: safeDurationSeconds,
          wpm: metrics.netWpm,
          accuracy: metrics.accuracy,
          passed: passedTarget,
          challenge_date: dailyChallengeContext.date,
          streak_count: outcome.state.currentStreak,
          passage_id: activePassage.id
        });
      } else {
        setDailyChallengeOutcome({
          streak: StorageService.getDailyChallengeState().currentStreak,
          streakIncremented: false,
          isNewPersonalBest: false,
          passed: false,
          targetWpm: dailyChallengeContext.targetWpm,
          recorded: false,
          reason:
            pasteEventsRef.current > 0
              ? 'Paste activity was detected, so this attempt was not counted toward today’s Daily Challenge streak.'
              : 'Early submission does not count as a completed Daily Challenge. Complete the full timer or type the entire passage.'
        });
      }
    } else {
      setDailyChallengeOutcome(null);
    }

    const diagnostics = buildSessionDiagnostics({
      typedText,
      targetText,
      metrics,
      speedSnapshots: speedSnapshotsRef.current,
      examId: selectedExamId,
      language
    });
    setActiveDiagnostics(diagnostics);
    StorageService.saveLatestDiagnostics(diagnostics);
    setActiveResult(resultRecord);
  }, [
    typedText,
    targetText,
    elapsedSeconds,
    durationSeconds,
    backspaceCount,
    selectedExamId,
    currentExam.name,
    language,
    keyboardLayout,
    activePassage.title,
    activePassage.id,
    scoringMode,
    wordLimit,
    effectiveKeystrokes,
    dailyChallengeContext,
    totalWordsCount,
    typedWords,
    targetWords
  ]);

  // High-precision wall-clock timer tick with visibilitychange snap & speed timeline snapshots
  useEffect(() => {
    const syncElapsedClock = () => {
      if (!startTimeRef.current) return;
      const nextElapsed = accumulatedElapsedRef.current + (Date.now() - startTimeRef.current) / 1000;
      if (nextElapsed >= durationSeconds) {
        setElapsedSeconds(durationSeconds);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        setElapsedSeconds(nextElapsed);
        const wholeSec = Math.floor(nextElapsed);
        if (
          wholeSec >= 3 &&
          wholeSec >= lastSnapshotSecRef.current + 5 &&
          liveMetricsRef.current &&
          speedSnapshotsRef.current.length < 120
        ) {
          lastSnapshotSecRef.current = wholeSec;
          speedSnapshotsRef.current.push({
            elapsedSeconds: wholeSec,
            grossWpm: liveMetricsRef.current.grossWpm,
            netWpm: liveMetricsRef.current.netWpm,
            accuracy: liveMetricsRef.current.accuracy
          });
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncElapsedClock();
      }
    };

    if (isActive && !isPaused && !isFinished) {
      startTimeRef.current = Date.now();
      timerRef.current = window.setInterval(syncElapsedClock, 250);
      document.addEventListener('visibilitychange', handleVisibilityChange);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isActive, isPaused, isFinished, durationSeconds]);

  // Trigger test completion when time expires or passage is fully completed (after >=5s floor)
  useEffect(() => {
    if (isActive && !isFinished) {
      if (elapsedSeconds >= durationSeconds && durationSeconds > 0) {
        finishTest();
      } else if (
        elapsedSeconds >= 5 &&
        totalWordsCount > 0 &&
        typedWords.length >= totalWordsCount &&
        (typedText.endsWith(' ') || typedWords[totalWordsCount - 1] === targetWords[totalWordsCount - 1])
      ) {
        finishTest();
      }
    }
  }, [isActive, isFinished, elapsedSeconds, durationSeconds, totalWordsCount, typedWords, targetWords, typedText, finishTest]);

  // Helper to flush in-progress practice draft immediately (safe on pause/hide/exit)
  const flushDraftSnapshot = useCallback((overrideElapsed?: number) => {
    const snap = draftSnapshotRef.current;
    if (!snap || !snap.canSave) return;
    // Completed ya badli hui session ka snapshot kabhi save nahi hoga.
    if (sessionCompletedRef.current) return;
    if (snap.sessionId !== practiceSessionIdRef.current) return;
    try {
      // Same-tab marker: survives a page refresh so the running test can
      // auto-restore its progress instead of starting from zero.
      window.sessionStorage.setItem('tw_active_draft_passage', snap.passageId);
    } catch { /* non-fatal */ }
    StorageService.saveResumeDraft({
      examId: snap.examId,
      language: snap.language,
      durationSeconds: snap.durationSeconds,
      layout: snap.layout,
      passageId: snap.passageId,
      passageTitle: snap.passageTitle,
      typedText: snap.typedText,
      elapsedSeconds: Math.floor(overrideElapsed ?? snap.elapsedSeconds),
      scoringMode: snap.scoringMode,
      wordLimit: snap.dailyChallengeContext ? 'all' : snap.wordLimit,
      dailyChallengeContext: snap.dailyChallengeContext,
      sessionId: snap.sessionId || undefined,
      backspaceCount: snap.backspaceCount,
      keystrokesCount: snap.keystrokesCount,
      savedAt: Date.now()
    });
    lastDraftSavedAtRef.current = Date.now();
  }, []);

  // Pause / Resume toggle
  const handleTogglePause = useCallback(() => {
    if (!isActive || isFinished) return;
    // Official Exam mode me Pause band hai (asli exam me timer rukta nahi).
    // Sirf Resume allowed hai, agar draft restore se paused aaya ho.
    if (scoringMode === 'exam' && !isPaused) return;
    if (!isPaused) {
      let nextElapsed = accumulatedElapsedRef.current;
      if (startTimeRef.current) {
        nextElapsed += (Date.now() - startTimeRef.current) / 1000;
        accumulatedElapsedRef.current = nextElapsed;
        startTimeRef.current = null;
      }
      setElapsedSeconds(nextElapsed);
      flushDraftSnapshot(nextElapsed);
      setIsPaused(true);
    } else {
      startTimeRef.current = Date.now();
      setIsPaused(false);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isActive, isFinished, isPaused, scoringMode, flushDraftSnapshot]);

  // Reset Session (only clear a matching non-challenge draft on explicit user Reset)
  const handleReset = useCallback((clearMatchingDraft: boolean = false) => {
    // Reset / Try Again / Next / exam-passage badlav = nayi practice,
    // nayi session id. Purani session ka draft isme restore nahi hoga.
    const previousSessionId = practiceSessionIdRef.current;
    rotatePracticeSession();
    if (timerRef.current) clearInterval(timerRef.current);
    startTimeRef.current = null;
    accumulatedElapsedRef.current = 0;
    hasSubmittedRef.current = false;
    hasTrackedStartRef.current = false;
    keystrokeIntervalsRef.current = [];
    lastKeystrokeAtRef.current = null;
    pasteEventsRef.current = 0;
    isComposingRef.current = false;
    speedSnapshotsRef.current = [];
    lastSnapshotSecRef.current = 0;
    setTypedText('');
    setElapsedSeconds(0);
    setIsActive(false);
    setIsPaused(false);
    setIsFinished(false);
    setBackspaceCount(0);
    setKeystrokesCount(0);
    setActiveResult(null);
    setActiveDiagnostics(null);
    setDailyChallengeOutcome(null);
    setShowEarlySubmitModal(false);
    setPendingLayoutChange(null);
    setLayoutLockNotice(false);
    if (clearMatchingDraft === true) {
      StorageService.clearResumeDraftIfMatches(activePassage.id, previousSessionId || undefined);
    }
    if (inputRef.current) {
      inputRef.current.value = '';
      // Try Again / reset ke baad Reference Passage upar se dikhao (result
      // modal band hone par page neeche SEO section me atka rehta tha).
      // Typing box ko center karne se passage upar kat jata tha, isliye
      // passage box ko top par lao aur uska andar ka scroll bhi reset karo
      // taaki pehla highlighted shabd dikhe.
      const inputEl = inputRef.current;
      requestAnimationFrame(() => {
        if (referenceContainerRef.current) {
          referenceContainerRef.current.scrollTop = 0;
        }
        if (passageBoxRef.current) {
          passageBoxRef.current.scrollTop = 0;
        }
        (passageBoxRef.current ?? inputEl).scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        inputEl.focus({ preventScroll: true });
      });
    }
  }, [dailyChallengeContext, activePassage.id, rotatePracticeSession]);

  // Official language guard: kisi bhi raste se (mode switch, exam change,
  // draft restore, initial props) unsupported language official mode me
  // aa jaye to supported language + usi exam ka passage set karke reset.
  // Daily Challenge locked hai, use nahi chhedte.
  useEffect(() => {
    if (!officialLanguageMismatch || isDailyChallengeLocked) return;
    const targetLanguage = resolveOfficialLanguage(currentExam, language);
    const firstSupportedPassage =
      PASSAGES_DATA.find(
        (p) => p.language === targetLanguage && isPassageTaggedForExam(p, selectedExamId)
      ) ||
      (targetLanguage === 'hindi' && examDevanagariIsNepali(selectedExamId)
        ? undefined
        : PASSAGES_DATA.find((p) => p.language === targetLanguage));
    setLanguage(targetLanguage);
    setSelectedCategory('All');
    if (firstSupportedPassage) setSelectedPassageId(firstSupportedPassage.id);
    if (!isUserPastedPassageId(selectedPassageId)) {
      setWordLimit(
        fullPassageOnly
          ? 'all'
          : getRecommendedWordLimitForDuration(durationSeconds, targetLanguage)
      );
    }
    handleReset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [officialLanguageMismatch, isDailyChallengeLocked, selectedExamId]);

  // Settings modal focus trap: Tab/Shift+Tab cycle inside the modal,
  // Escape closes, and focus returns to the button that opened it.
  useEffect(() => {
    if (!isSettingsOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const modal = settingsModalRef.current;
    const focusables = () =>
      modal
        ? Array.from(
            modal.querySelectorAll(
              'button:not([disabled]), select:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
            )
          ).filter((el): el is HTMLElement => el instanceof HTMLElement && el.offsetParent !== null)
        : [];
    focusables()[0]?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSettingsOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [isSettingsOpen]);

  // Focus Mode on/off: preference yaad rakho, body scroll band karo taaki
  // peeche ka page (guide/SEO section) scroll na ho, Esc se bahar niklo.
  const toggleFocusMode = useCallback(() => {
    setIsFocusMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('tw_focus_mode', next ? '1' : '0');
      } catch {
        // storage band ho to bhi focus mode chalega
      }
      return next;
    });
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    if (!isFocusMode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      const modalOpen =
        isSettingsOpen ||
        showKeyboardMap ||
        showEarlySubmitModal ||
        isPasteModalOpen ||
        pendingLayoutChange !== null ||
        activeResult !== null;
      if (e.key === 'Escape' && !modalOpen) toggleFocusMode();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    isFocusMode,
    toggleFocusMode,
    isSettingsOpen,
    showKeyboardMap,
    showEarlySubmitModal,
    isPasteModalOpen,
    pendingLayoutChange,
    activeResult
  ]);

  // Hindi layout change: locked during a running Official Exam test;
  // in Practice mode warn first because switching resets the current test.
  const handleLayoutChange = (nextLayout: HindiKeyboardLayout) => {
    if (nextLayout === keyboardLayout) return;
    // Official CPCT me Kruti Dev select hi nahi hoga (Mangal only).
    if (isOfficialCpct && nextLayout === 'krutidev') return;
    const testInProgress = isActive && !isFinished && typedText.trim().length > 0;
    if (!testInProgress) {
      setKeyboardLayout(nextLayout);
      if (dailyChallengeContext) {
        try {
          window.sessionStorage.setItem(
            DAILY_COMPETITION_SESSION_KEY,
            serializeDailyCompetition(dailyChallengeContext, nextLayout)
          );
        } catch { /* non-fatal */ }
      }
      handleReset();
      return;
    }
    if (scoringMode === 'exam') {
      setLayoutLockNotice(true);
      return;
    }
    // Pause the practice timer while the warning is open so reading it costs no time
    if (!isPaused) {
      handleTogglePause();
      layoutWarningPausedRef.current = true;
    }
    setPendingLayoutChange(nextLayout);
  };

  const cancelLayoutChange = () => {
    setPendingLayoutChange(null);
    if (layoutWarningPausedRef.current) {
      layoutWarningPausedRef.current = false;
      handleTogglePause();
    }
  };

  const confirmLayoutChange = () => {
    if (!pendingLayoutChange) return;
    layoutWarningPausedRef.current = false;
    setKeyboardLayout(pendingLayoutChange);
    setPendingLayoutChange(null);
    handleReset();
  };

  // Keep latest draft snapshot ref updated WITHOUT restarting save timers on 250ms clock ticks
  useEffect(() => {
    const canSave =
      !isFinished &&
      !activeResult &&
      !sessionCompletedRef.current &&
      typedText.trim().length >= 1;
    draftSnapshotRef.current = {
      examId: selectedExamId,
      language,
      durationSeconds,
      layout: keyboardLayout,
      passageId: activePassage.id,
      passageTitle: activePassage.title,
      typedText,
      elapsedSeconds,
      scoringMode,
      wordLimit,
      backspaceCount,
      keystrokesCount,
      canSave,
      sessionId: practiceSessionIdRef.current,
      dailyChallengeContext: dailyChallengeContext || undefined
    };
    // Daily Competition: 3-second interval ka intezaar mat karo. Hindi
    // me kuch keystrokes ke baad turant refresh ho to purana snapshot
    // pagehide par save hokar progress kho sakta tha; ab typed text
    // badalte hi (800ms throttle) draft localStorage me chala jata hai.
    if (
      dailyChallengeContext &&
      canSave &&
      Date.now() - lastDraftSavedAtRef.current >= 800
    ) {
      flushDraftSnapshot();
    }
  }, [
    typedText,
    elapsedSeconds,
    isFinished,
    activeResult,
    dailyChallengeContext,
    selectedExamId,
    language,
    durationSeconds,
    keyboardLayout,
    activePassage.id,
    activePassage.title,
    scoringMode,
    wordLimit,
    backspaceCount,
    keystrokesCount,
    flushDraftSnapshot
  ]);

  // Throttled autosave (never canceled by the 250ms timer) + immediate flush on tab hide / page exit
  useEffect(() => {
    if (isFinished || activeResult || typedText.trim().length < 1) return;
    const now = Date.now();
    if (now - lastDraftSavedAtRef.current >= 2500) {
      flushDraftSnapshot();
    }
    const interval = window.setInterval(() => {
      flushDraftSnapshot();
    }, 3000);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushDraftSnapshot();
    };
    const onPageHide = () => flushDraftSnapshot();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('beforeunload', onPageHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('beforeunload', onPageHide);
    };
  }, [
    isFinished,
    activeResult,
    dailyChallengeContext,
    typedText.trim().length >= 1,
    flushDraftSnapshot
  ]);

  // Reload / tab-close warning while a test is running with typed text,
  // taaki galti se refresh par chal raha test na khoye (draft autosave alag se hai)
  useEffect(() => {
    if (!isActive || isFinished || typedText.trim().length === 0) return;
    const warnBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, [isActive, isFinished, typedText]);

  // Apply a user-pasted passage right inside the active typing test interface
  const handleStartPastedPassage = useCallback(
    (payload: StartPastedPassagePayload) => {
      setUserPastedPassage(payload.passage);
      setLanguage(payload.language);
      setKeyboardLayout(payload.layout);
      setDurationSeconds(payload.durationSeconds);
      if (payload.examId) {
        setSelectedExamId(payload.examId);
      }
      setScoringMode('practice');
      setSelectedCategory('All');
      setWordLimit('all');
      setSelectedPassageId(payload.passage.id);
      onClearDailyChallengeContext?.();
      handleReset(false);
    },
    [handleReset, onClearDailyChallengeContext]
  );

  // Build an instant local-only mistake drill from weak words (never touches Firestore)
  const handlePracticeMistakes = useCallback(
    (weakWords: string[]) => {
      const drillText = buildMistakePracticeText(weakWords);
      if (!drillText) return;
      const drillPassage = buildUserPastedPassage({
        text: drillText,
        language,
        title: `Mistake Drill (${Math.min(weakWords.length, 15)} weak words)`,
        examId: selectedExamId,
        layout: keyboardLayout
      });
      handleStartPastedPassage({
        passage: drillPassage,
        language,
        durationSeconds: Math.min(300, Math.max(60, durationSeconds)),
        layout: keyboardLayout,
        examId: selectedExamId
      });
    },
    [language, selectedExamId, keyboardLayout, durationSeconds, handleStartPastedPassage]
  );

  // Auto-scroll reference text to keep active word in view
  useEffect(() => {
    if (activeWordRef.current && referenceContainerRef.current) {
      const activeEl = activeWordRef.current;
      const container = referenceContainerRef.current;
      const elTop = activeEl.offsetTop - container.offsetTop;
      if (elTop > container.clientHeight * 0.55 || elTop < container.scrollTop) {
        container.scrollTop = Math.max(0, elTop - 40);
      }
    }
  }, [currentWordIndex]);

  // Close passage dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsPassageDropdownOpen(false);
      }
    };
    if (isPassageDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isPassageDropdownOpen]);

  const markTestStarted = () => {
    if (!startTimeRef.current) startTimeRef.current = Date.now();
    if (!hasTrackedStartRef.current) {
      hasTrackedStartRef.current = true;
      trackEvent(scoringMode === 'exam' ? 'mock_test_start' : 'typing_test_start', {
        exam_type: selectedExamId,
        typing_language: language,
        keyboard_layout: language === 'hindi' ? keyboardLayout : 'standard',
        test_duration: Math.max(10, Math.round(durationSeconds || 600))
      });
    }
    setIsActive(true);
  };

  const triggerPasteBlockedNotice = () => {
    pasteEventsRef.current += 1;
    setPasteBlockedWarning(true);
    setTimeout(() => setPasteBlockedWarning(false), 2500);
  };

  // Handle Input Changes (with anti-paste bulk insertion guard & native Hindi IME safety)
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (isFinished || isPaused) return;
    let val = e.target.value;

    // Allow native OS Hindi IME multi-char composition without corruption or false paste triggers
    if (isComposingRef.current) {
      if (!isActive && val.length > 0) {
        markTestStarted();
      }
      setTypedText(val);
      return;
    }

    // Reject sudden bulk insertions (e.g. clipboard paste or drag-drop bypass) in all modes
    const delta = val.length - typedText.length;
    if (delta > 10) {
      triggerPasteBlockedNotice();
      return;
    }

    if (!isActive && val.length > 0) {
      markTestStarted();
    }
    if (language === 'hindi' && useVirtualRemington && val.length > typedText.length) {
      val = transliterateNewInputToHindi(typedText, val, keyboardLayout);
    }
    // Collapse consecutive spaces or leading space to keep word alignment accurate
    val = val.replace(/^\s+/, '').replace(/ {2,}/g, ' ');
    setTypedText(val);
    playKeyClick();
  };

  // Handle Key Down
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isFinished || isPaused) {
      if (isPaused && e.key !== 'Tab') {
        e.preventDefault();
      }
      return;
    }

    if (isComposingRef.current || e.nativeEvent.isComposing) {
      return;
    }

    // Block clipboard paste shortcuts in ALL modes (Practice and Official Exam)
    if (
      ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') ||
      (e.shiftKey && e.key === 'Insert')
    ) {
      e.preventDefault();
      triggerPasteBlockedNotice();
      return;
    }

    // Prevent leading space or consecutive spaces from shifting word alignment
    if (e.key === ' ' && (typedText.length === 0 || typedText.endsWith(' '))) {
      e.preventDefault();
      return;
    }

    // Start on first key
    if (!isActive && e.key.length === 1) {
      markTestStarted();
    }

    if (e.key === 'Backspace' || e.key === 'Enter' || e.key === ' ' || e.key.length === 1) {
      setKeystrokesCount((prev) => prev + 1);
      const now = Date.now();
      if (lastKeystrokeAtRef.current !== null && keystrokeIntervalsRef.current.length < 2000) {
        keystrokeIntervalsRef.current.push(now - lastKeystrokeAtRef.current);
      }
      lastKeystrokeAtRef.current = now;
    }

    // Backspace handling
    if (e.key === 'Backspace') {
      if (disableBackspace) {
        e.preventDefault();
        setBackspaceWarning(true);
        setTimeout(() => setBackspaceWarning(false), 2000);
        return;
      }
      setBackspaceCount((prev) => prev + 1);
      return;
    }

    // Hindi Direct Transliteration (maps physical English QWERTY keys to Hindi Devanagari)
    if (
      language === 'hindi' &&
      useVirtualRemington &&
      e.key.length === 1 &&
      e.key !== ' ' &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey
    ) {
      const hindiChar = translatePhysicalKeyToHindi(e.key, e.shiftKey, keyboardLayout);
      if (hindiChar) {
        e.preventDefault();
        const textarea = e.currentTarget;
        const start = textarea.selectionStart ?? typedText.length;
        const end = textarea.selectionEnd ?? typedText.length;
        const before = typedText.substring(0, start);
        const after = typedText.substring(end);
        const applied =
          keyboardLayout === 'remington_gail' || keyboardLayout === 'krutidev'
            ? applyRemingtonGailInsertion(before, hindiChar, after)
            : { text: before + hindiChar + after, caretPos: start + hindiChar.length };
        setTypedText(applied.text);
        setTimeout(() => {
          if (inputRef.current) {
            inputRef.current.selectionStart = inputRef.current.selectionEnd = applied.caretPos;
          }
        }, 0);
        playKeyClick();
      }
    }
  };

  // Handle Submit button click
  const handleSubmitClick = () => {
    if (isFinished || isEarlySubmitBlocked) return;
    if (remainingSeconds > 30 && completedWordsCount < totalWordsCount * 0.5) {
      setShowEarlySubmitModal(true);
    } else {
      finishTest();
    }
  };

  // Font class
  const fontClass =
    fontSize === 'xlarge'
      ? 'text-xl leading-relaxed'
      : fontSize === 'large'
      ? 'text-lg leading-relaxed'
      : 'text-base leading-normal';

  return (
    <div
      id="typing-focus-root"
      data-focus-mode={isFocusMode ? 'on' : 'off'}
      className={`bg-[#121316] text-[#e5e7eb] flex flex-col font-sans select-none ${
        isFocusMode ? 'fixed inset-0 z-[60] h-[100dvh] overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* 1. TOP HEADER NAVIGATION BAR */}
      <header className="bg-[#18191d] border-b border-[#2c2e35] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 z-20">
        {/* Left Controls: Back, Exam Selector, Passage Dropdown, Word Length, Word Limit, Categories */}
        {isFocusMode ? (
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-black shrink-0">
              Focus Mode
            </span>
            <span className="text-xs font-semibold text-slate-200 truncate">
              {currentExam.shortTag || currentExam.name} •{' '}
              {activeLanguageLabel} • {activePassage.title}
            </span>
          </div>
        ) : (
        <div className="flex flex-wrap items-center gap-2">
          {/* Back Button */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="p-1.5 rounded-lg bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-slate-300 transition-colors"
            title="Go to Home"
            aria-label="Go to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {/* Exam Selector */}
          <select
            value={selectedExamId}
            disabled={isDailyChallengeLocked}
            onChange={(e) => {
              if (isDailyChallengeLocked) return;
              const newExam = e.target.value as ExamId;
              const nextExam = EXAMS_DATA[newExam];
              // Hindi-only exam (UKSSSC) par English force karne se us
              // exam ka passage milta hi nahi tha aur purane exam ka
              // passage reh jata tha. Exam ki apni language chuno.
              const nextLanguage: 'english' | 'hindi' =
                nextExam && !nextExam.qualifyingEnglishWpm && nextExam.qualifyingHindiWpm
                  ? 'hindi'
                  : scoringMode === 'exam' &&
                      nextExam &&
                      isExamLanguageSupported(nextExam, language)
                    ? language
                    : 'english';
              const nextDuration = nextExam ? nextExam.durationMinutes * 60 : durationSeconds;
              const firstExamPassage =
                PASSAGES_DATA.find(
                  (p) => p.language === nextLanguage && (p.examId === newExam || p.targetExams?.includes(newExam))
                ) ||
                PASSAGES_DATA.find((p) => p.examId === newExam || p.targetExams?.includes(newExam)) ||
                PASSAGES_DATA.find((p) => p.language === nextLanguage);
              const passageLanguage = firstExamPassage?.language ?? nextLanguage;
              setSelectedExamId(newExam);
              setLanguage(passageLanguage);
              setDurationSeconds(nextDuration);
              setSelectedCategory('All');
              // Word limit hamesha passage ki asal language + duration se
              // sync rahe (CPCT Hindi 15m = 450, English 15m = 650).
              setWordLimit(
                examUsesFullPassageOnly(newExam)
                  ? 'all'
                  : getRecommendedWordLimitForDuration(nextDuration, passageLanguage)
              );
              // Hamesha naya passage set karo — purane exam ka passage
              // kabhi naye exam ke neeche nahi rehna chahiye.
              if (firstExamPassage) {
                setSelectedPassageId(firstExamPassage.id);
              }
              trackEvent('exam_selected', {
                exam_type: newExam,
                typing_language: language,
                keyboard_layout: language === 'hindi' ? keyboardLayout : 'standard',
                selection_source: 'exam_selector'
              });
              handleReset();
            }}
            title={isDailyChallengeLocked ? 'Locked during Daily Challenge' : 'Select exam'}
            className="w-full min-w-0 max-w-full sm:w-auto px-2.5 py-1.5 rounded-lg bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-xs font-bold text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {Object.values(EXAMS_DATA).map((ex) => (
              <option key={ex.id} value={ex.id} className="bg-[#18191d] text-white">
                {ex.name}
              </option>
            ))}
          </select>

          {/* Passage Dropdown Opener */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              disabled={isDailyChallengeLocked}
              onClick={() => {
                if (!isDailyChallengeLocked) setIsPassageDropdownOpen(!isPassageDropdownOpen);
              }}
              title={isDailyChallengeLocked ? 'Passage locked for Daily Challenge' : 'Change passage'}
              aria-haspopup="dialog"
              aria-expanded={isPassageDropdownOpen}
              className="px-3 py-1.5 rounded-lg bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-xs font-medium text-slate-200 flex items-center gap-1.5 max-w-[200px] sm:max-w-[280px] truncate transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="truncate">
                {activePassage.passageNumber ? `${activePassage.passageNumber}. ` : ''}
                {activePassage.title}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {/* Passage Selection Dropdown Menu (Screenshot 2 Match) */}
            {isPassageDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-[320px] sm:w-[380px] max-w-[calc(100vw-1.5rem)] bg-[#1a1b20] border border-[#333742] rounded-xl shadow-2xl z-50 overflow-hidden">
                {/* Search Bar inside Dropdown */}
                <div className="p-2.5 border-b border-[#2c2e35] bg-[#141519]">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search passage by name or number..."
                      aria-label="Search passage"
                      value={passageSearchQuery}
                      onChange={(e) => setPassageSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#242730] border border-[#374151] text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Category Pills inside Dropdown */}
                <div className="px-2.5 py-2 border-b border-[#2c2e35] flex items-center gap-1 overflow-x-auto text-[11px]">
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 rounded-md transition-colors shrink-0 font-medium ${
                        selectedCategory.toLowerCase() === cat.toLowerCase()
                          ? 'bg-blue-600 text-white'
                          : 'bg-[#242730] text-slate-300 hover:bg-[#2f3340]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Difficulty Filter inside Dropdown */}
                <div className="px-2.5 py-1.5 border-b border-[#2c2e35] flex items-center gap-1 text-[10px]">
                  <span className="text-slate-500 font-semibold mr-1">Level:</span>
                  {(['all', 'easy', 'medium', 'hard'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedDifficulty(lvl)}
                      className={`px-2 py-0.5 rounded capitalize font-semibold transition-colors ${
                        selectedDifficulty === lvl
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-[#242730] text-slate-300 hover:bg-[#2f3340]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                {/* Passage List */}
                <div className="max-h-72 overflow-y-auto divide-y divide-[#262830]">
                  {filteredPassages.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">
                      No passages found for selected filter.
                    </div>
                  ) : (
                    filteredPassages.map((p) => {
                      const isSelected = p.id === activePassage.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedPassageId(p.id);
                            setIsPassageDropdownOpen(false);
                            handleReset();
                          }}
                          className={`w-full px-3 py-2.5 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                            isSelected
                              ? 'bg-blue-600/20 text-white font-semibold'
                              : 'hover:bg-[#242730] text-slate-300'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 truncate">
                              <span className="text-slate-400 font-mono text-[11px] shrink-0">
                                {p.passageNumber ? `${p.passageNumber}.` : '•'}
                              </span>
                              <span className="truncate">{p.title}</span>
                            </div>
                            {p.syllabusTopic && (
                              <div className="text-[10px] text-indigo-300 truncate mt-0.5 pl-4">
                                Syllabus: {p.syllabusTopic}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="px-1.5 py-0.5 rounded bg-[#242730] text-slate-300 text-[9px] font-semibold">
                              {formatDifficultyLabel(p.difficulty)}
                            </span>
                            {p.isPro && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[9px] font-bold">
                                Pro
                              </span>
                            )}
                            {isSelected && <Check className="w-3.5 h-3.5 text-blue-400" />}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Apna Passage Paste Karo Trigger */}
          <button
            id="typing-test-paste-passage-btn"
            type="button"
            disabled={isDailyChallengeLocked}
            onClick={() => {
              if (!isDailyChallengeLocked) setIsPasteModalOpen(true);
            }}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap transition-colors font-hindi disabled:opacity-45 disabled:cursor-not-allowed"
            title={isDailyChallengeLocked ? 'Locked during Daily Challenge' : isInternationalExam ? `Paste your own ${nativeLabels.primaryLanguage} text` : 'Paste your own Hindi Mangal Unicode or English text'}
          >
            <ClipboardPaste className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Paste Your Passage</span>
          </button>

          {/* Word Limit Dropdown (e.g. 100w, 200w, 300w, 420w, All) */}
          <select
            value={wordLimit}
            disabled={isDailyChallengeLocked || fullPassageOnly}
            onChange={(e) => {
              if (isDailyChallengeLocked || fullPassageOnly) return;
              setWordLimit(e.target.value as any);
              handleReset();
            }}
            title={fullPassageOnly ? 'Full character-count passage (word limit does not apply)' : isDailyChallengeLocked ? 'Word limit locked for Daily Challenge' : 'Word limit'}
            className="min-w-0 max-w-full px-2.5 py-1.5 rounded-lg bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-xs font-bold text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {fullPassageOnly ? (
              <option value="all">Full passage</option>
            ) : (
              <>
                <option value="100">100 words</option>
                <option value="200">200 words</option>
                <option value="300">300 words</option>
                <option value="420">420 words</option>
                <option value="450">450 words{isInternationalExam ? '' : ' (Hindi 15m)'}</option>
                <option value="650">650 words{isInternationalExam ? '' : ' (English 15m)'}</option>
                <option value="700">700 words{isInternationalExam ? '' : ' (Hindi long)'}</option>
                <option value="1000">1000 words (long exam)</option>
                <option value="all">All</option>
              </>
            )}
          </select>
        </div>
        )}

        {/* Right Controls: Pause/Resume, Reset Button & Settings Button */}
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          {isActive && !isFinished && (scoringMode !== 'exam' || isPaused) && (
            <button
              type="button"
              onClick={handleTogglePause}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                isPaused
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-[#242730] hover:bg-[#2f3340] border-[#374151] text-amber-300'
              }`}
              title={isPaused ? 'Resume Test' : 'Pause Test'}
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
          )}

          {isActive && !isFinished && scoringMode === 'exam' && !isPaused && (
            <span className="text-[11px] font-semibold text-slate-400" title="Pause is disabled in Official Exam mode">
              Official mode: Pause disabled
            </span>
          )}

          {/* Submit - hamesha visible, sidebar band ya scroll ho tab bhi */}
          <button
            type="button"
            id="exam-submit-button-top"
            onClick={handleSubmitClick}
            disabled={isEarlySubmitBlocked}
            title={
              isEarlySubmitBlocked
                ? 'Official CPCT: poora passage type karo ya time khatam hone do - early submit band hai'
                : 'Submit test'
            }
            className="px-4 py-2 min-h-[40px] rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#1d4ed8]"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Submit</span>
          </button>

          {/* Reset / Reload Button */}
          <button
            type="button"
            onClick={() => handleReset(true)}
            className="p-1.5 rounded-lg bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-slate-300 transition-colors"
            title="Reset Typing Test"
            aria-label="Reset typing test"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Focus Mode Toggle */}
          <button
            type="button"
            id="focus-mode-toggle-btn"
            onClick={toggleFocusMode}
            aria-pressed={isFocusMode}
            title={
              isFocusMode
                ? 'Exit Focus Mode (Esc)'
                : 'Focus Mode: passage, typing box, timer and stats only'
            }
            className={`px-3 py-1.5 min-h-[40px] rounded-lg border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              isFocusMode
                ? 'bg-blue-600 hover:bg-blue-700 border-blue-500 text-white'
                : 'bg-[#242730] hover:bg-[#2f3340] border-[#374151] text-slate-200'
            }`}
          >
            {isFocusMode ? (
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{isFocusMode ? 'Exit Focus' : 'Focus Mode'}</span>
          </button>

          {/* Settings Button (Focus Mode me chhupa) */}
          {!isFocusMode && (
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="px-3 py-1.5 min-h-[40px] rounded-lg bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-xs font-bold text-slate-200 flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-slate-300" />
              <span>Settings</span>
            </button>
          )}
        </div>
      </header>

      {/* 2. SECTIONS SUB-BAR (Focus Mode me chhupa, timer stats strip me) */}
      {!isFocusMode && (
      <div className="bg-[#141519] border-b border-[#2c2e35] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold">Sections</span>
          <div className="flex rounded-md bg-[#242730] p-0.5 text-xs font-bold">
            {(scoringMode === 'practice' || englishSupported) && (
            <button
              type="button"
              disabled={isDailyChallengeLocked}
              aria-pressed={language === 'english'}
              onClick={() => {
                if (isDailyChallengeLocked) return;
                setLanguage('english');
                setSelectedCategory('All');
                setWordLimit(
                  fullPassageOnly
                    ? 'all'
                    : getRecommendedWordLimitForDuration(durationSeconds, 'english')
                );
                const firstEng =
                  PASSAGES_DATA.find(
                    (p) => p.language === 'english' && isPassageTaggedForExam(p, selectedExamId)
                  ) || PASSAGES_DATA.find((p) => p.language === 'english');
                if (firstEng) setSelectedPassageId(firstEng.id);
                handleReset();
              }}
              className={`px-3 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                language === 'english' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {nativeLabels.primaryLanguage} Typing
            </button>
            )}
            {((scoringMode === 'practice' && (!isInternationalExam || nativeLabels.devanagariLanguage)) ||
              (scoringMode === 'exam' && hindiSupported)) && (
            <button
              type="button"
              disabled={isDailyChallengeLocked}
              aria-pressed={language === 'hindi'}
              onClick={() => {
                if (isDailyChallengeLocked) return;
                setLanguage('hindi');
                setSelectedCategory('All');
                setWordLimit(
                  fullPassageOnly
                    ? 'all'
                    : getRecommendedWordLimitForDuration(durationSeconds, 'hindi')
                );
                const firstHin =
                  PASSAGES_DATA.find(
                    (p) => p.language === 'hindi' && isPassageTaggedForExam(p, selectedExamId)
                  ) ||
                  // Nepal par Hindi fallback band, baaki exams par purana fallback.
                  (examDevanagariIsNepali(selectedExamId)
                    ? undefined
                    : PASSAGES_DATA.find((p) => p.language === 'hindi'));
                if (firstHin) setSelectedPassageId(firstHin.id);
                handleReset();
              }}
              className={`px-3 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                language === 'hindi' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {nativeLabels.devanagariLanguage ?? 'Hindi'} Typing
            </button>
            )}
          </div>

          {language === 'hindi' && (
            <div className="flex flex-wrap items-center gap-1.5 pl-1">
              <div className="flex rounded-md bg-[#242730] p-0.5 text-[11px] font-bold border border-[#374151]">
                <button
                  type="button"
                  onClick={() => handleLayoutChange('remington_gail')}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    keyboardLayout === 'remington_gail'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Remington GAIL
                </button>
                <button
                  type="button"
                  onClick={() => handleLayoutChange('remington_cbi')}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    keyboardLayout === 'remington_cbi'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Remington CBI
                </button>
                <button
                  type="button"
                  onClick={() => handleLayoutChange('inscript')}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    keyboardLayout === 'inscript'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  InScript
                </button>
                <button
                  type="button"
                  id="layout-krutidev-btn"
                  disabled={isOfficialCpct}
                  onClick={() => handleLayoutChange('krutidev')}
                  title={
                    isOfficialCpct
                      ? 'Official CPCT me sirf Mangal Unicode (Remington GAIL / InScript) chalta hai - Kruti Dev practice mode me hai'
                      : 'Kruti Dev 010 layout (practice)'
                  }
                  className={`px-2 py-0.5 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                    keyboardLayout === 'krutidev'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Kruti Dev 010
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowKeyboardMap(!showKeyboardMap)}
                className="px-2.5 py-1 rounded-md bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-[11px] font-semibold text-amber-300 flex items-center gap-1"
              >
                <Keyboard className="w-3 h-3" />
                <span>{nativeLabels.devanagariLanguage ?? 'Hindi'} Key Map</span>
              </button>
            </div>
          )}

          {/* Practice Mode vs Official Exam Scoring Mode Switch */}
          <div className="flex rounded-md bg-[#242730] p-0.5 text-[11px] font-bold border border-[#374151]">
            <button
              type="button"
              disabled={isDailyChallengeLocked}
              onClick={() => {
                if (isDailyChallengeLocked) return;
                setWordLimit(
                  fullPassageOnly || isUserPastedPassageId(activePassage.id)
                    ? 'all'
                    : getRecommendedWordLimitForDuration(durationSeconds, language)
                );
                setScoringMode('practice');
                handleReset();
              }}
              className={`px-2.5 py-0.5 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                scoringMode === 'practice'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
              title={isDailyChallengeLocked ? 'Scoring mode locked during Daily Challenge' : 'Practice Mode: Standard Net WPM scoring without harsh exam penalties'}
            >
              Practice Mode
            </button>
            <button
              type="button"
              disabled={isDailyChallengeLocked}
              onClick={() => {
                if (isDailyChallengeLocked) return;
                // Official mode me unsupported language band: SSC CGL DEST
                // par Hindi practice se Official dabate hi English passage.
                const targetLanguage = isExamLanguageSupported(currentExam, language)
                  ? language
                  : resolveOfficialLanguage(currentExam, language);
                if (targetLanguage !== language) {
                  const firstSupportedPassage =
                    PASSAGES_DATA.find(
                      (p) =>
                        p.language === targetLanguage &&
                        isPassageTaggedForExam(p, selectedExamId)
                    ) || PASSAGES_DATA.find((p) => p.language === targetLanguage);
                  setLanguage(targetLanguage);
                  setSelectedCategory('All');
                  if (firstSupportedPassage) setSelectedPassageId(firstSupportedPassage.id);
                }
                // Official configured limit hamesha language se sync:
                // CPCT Hindi 15m = 450 words, English 15m = 650 words.
                setWordLimit(
                  fullPassageOnly || isUserPastedPassageId(activePassage.id)
                    ? 'all'
                    : getRecommendedWordLimitForDuration(durationSeconds, targetLanguage)
                );
                setScoringMode('exam');
                handleReset();
              }}
              className={`px-2.5 py-0.5 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                scoringMode === 'exam'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
              title={isDailyChallengeLocked ? 'Scoring mode locked during Daily Challenge' : 'Official Exam Mode: Applies official exam penalty rules (RRB 10x, SSC KDPH, CPCT MAP_IT)'}
            >
              Official Exam
            </button>
          </div>
        </div>

        {/* Duration & Timer Display */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <span>Duration:</span>
            <select
              value={durationSeconds}
              disabled={isDailyChallengeLocked}
              onChange={(e) => {
                if (isDailyChallengeLocked) return;
                const nextDuration = Number(e.target.value);
                setDurationSeconds(nextDuration);
                if (!isUserPastedPassageId(activePassage.id)) {
                  setWordLimit(fullPassageOnly ? 'all' : getRecommendedWordLimitForDuration(nextDuration, language));
                }
                handleReset();
              }}
              title={isDailyChallengeLocked ? 'Duration locked during Daily Challenge' : 'Test duration'}
              className="px-2 py-1 rounded bg-[#242730] border border-[#374151] text-xs font-bold text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {getDurationOptionsSeconds(currentExam.durationMinutes, durationSeconds).map((sec) => (
                <option key={sec} value={sec}>
                  {sec / 60} min{sec === currentExam.durationMinutes * 60 ? ' (exam default)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Time Remaining Clock */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-bold ${
              remainingSeconds < 60
                ? 'bg-rose-950/80 text-rose-300 border border-rose-800 animate-pulse'
                : 'bg-[#242730] text-blue-300 border border-blue-900/60'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span>Time Left: {formatTime(remainingSeconds)}</span>
          </div>
        </div>
      </div>
      )}

      {layoutLockNotice && (
        <div
          id="layout-lock-notice"
          className="bg-rose-950/80 border-b border-rose-800 px-3 sm:px-4 py-2 flex items-center justify-between gap-3 text-xs text-rose-200"
          role="alert"
        >
          <span>
            In Official Exam mode the {nativeLabels.devanagariLanguage ?? 'Hindi'} layout stays locked while the test is running. Reset the test first if you want to change it.
          </span>
          <button
            type="button"
            onClick={() => setLayoutLockNotice(false)}
            className="px-2 py-0.5 rounded bg-rose-900 hover:bg-rose-800 font-bold shrink-0"
          >
            Samajh gaya
          </button>
        </div>
      )}

      {/* Solid Blue Horizontal Divider Line */}
      <div className="h-[3px] bg-blue-600 w-full" />

      {/* 3. QUESTION TYPE BAR (Focus Mode me chhupa) */}
      {!isFocusMode && isDailyChallengeLocked && (
      <div className="bg-[#18191d] px-4 py-1.5 border-b border-[#2c2e35] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          {isDailyChallengeLocked && dailyChallengeContext && (
            <span
              id="daily-challenge-locked-badge"
              className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-[11px]"
            >
              Daily Challenge Locked ({dailyChallengeContext.date} • Target {dailyChallengeContext.targetWpm} WPM)
            </span>
          )}
        </div>
        <span className="font-mono text-slate-300">{targetWords.length} words</span>
      </div>
      )}

      {/* 4. MAIN WORKSPACE: SPLIT SCREEN (TOP REFERENCE BOX + BOTTOM TYPING TEXTAREA) + RIGHT SIDEBAR */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Main Typing Workspace */}
        <div
          className={`flex-1 flex flex-col p-3 sm:p-4 gap-3 overflow-y-auto w-full ${
            isFocusMode ? 'max-w-5xl mx-auto' : ''
          }`}
        >
          {/* Focus Mode stats strip: timer + live ginati, sidebar ki jagah */}
          {isFocusMode && (
            <div
              id="focus-stats-strip"
              className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center shrink-0"
              aria-label="Live typing stats"
            >
              <div
                className={`p-2 rounded-lg border ${
                  remainingSeconds < 60
                    ? 'bg-rose-950/80 border-rose-800 animate-pulse'
                    : 'bg-[#242730] border-blue-900/60'
                }`}
              >
                <span className="text-[9px] text-slate-400 uppercase block font-semibold">Time Left</span>
                <span className="font-mono font-bold text-base text-blue-300">
                  {formatTime(remainingSeconds)}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[#242730] border border-[#374151]">
                <span className="text-[9px] text-slate-400 uppercase block font-semibold">Net WPM</span>
                <span className="font-mono font-bold text-base text-blue-400">{netWpm}</span>
              </div>
              <div className="p-2 rounded-lg bg-[#242730] border border-[#374151]">
                <span className="text-[9px] text-slate-400 uppercase block font-semibold">Gross</span>
                <span className="font-mono font-bold text-base text-slate-200">{grossWpm}</span>
              </div>
              <div className="p-2 rounded-lg bg-[#242730] border border-[#374151]">
                <span className="text-[9px] text-slate-400 uppercase block font-semibold">Accuracy</span>
                <span className="font-mono font-bold text-base text-emerald-400">{accuracy}%</span>
              </div>
              <div className="p-2 rounded-lg bg-[#242730] border border-[#374151]">
                <span className="text-[9px] text-slate-400 uppercase block font-semibold">Words</span>
                <span className="font-mono font-bold text-base text-white">
                  {completedWordsCount}/{totalWordsCount}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[#242730] border border-[#374151]">
                <span className="text-[9px] text-slate-400 uppercase block font-semibold">Errors</span>
                <span className="font-mono font-bold text-base text-rose-400">{errorCount}</span>
              </div>
            </div>
          )}

          {typedText.length > 0 && liveMetrics.isProvisional && (
            <div id="provisional-scoring-notice" role="note" className="p-2 bg-amber-950/80 border border-amber-700 text-amber-100 text-xs rounded-lg">
              <strong>Provisional speed:</strong> scored over a minimum of {liveMetrics.minimumScoringSeconds} seconds
              so a very short attempt cannot inflate WPM. Keep typing past {liveMetrics.minimumScoringSeconds}s for a full result.
            </div>
          )}

          {/* Backspace Warning Notice */}
          {backspaceWarning && (
            <div className="p-2 bg-rose-950/80 border border-rose-700 text-rose-200 text-xs rounded-lg flex items-center gap-2 animate-bounce">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong>Backspace Restriction:</strong> Backspace is disabled for this test as per official exam rules.
              </span>
            </div>
          )}

          {/* Paste Blocked Warning Notice */}
          {pasteBlockedWarning && (
            <div className="p-2 bg-amber-950/80 border border-amber-700 text-amber-200 text-xs rounded-lg flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Paste Disabled:</strong> Copy-paste and drag-drop are disabled in all typing test modes. Please type manually.
              </span>
            </div>
          )}

          {/* Upper Box: Reference Passage (Scrollable, word-by-word evaluation) */}
          <div
            ref={passageBoxRef}
            className={`flex-1 scroll-mt-24 bg-[#1b1c20] border border-[#2c2e35] rounded-xl p-4 sm:p-5 overflow-y-auto shadow-inner relative flex flex-col ${
              isFocusMode ? 'min-h-0' : 'min-h-[96px] max-h-[26dvh] sm:min-h-[180px] sm:max-h-[min(340px,42dvh)]'
            }`}
          >
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-2 flex items-center justify-between pb-1 border-b border-[#262830]">
              <span>Reference Passage</span>
              <span className="font-mono text-[11px] text-slate-400">
                Word {Math.min(currentWordIndex + 1, targetWords.length)} of {targetWords.length}
              </span>
            </div>

            <div
              ref={referenceContainerRef}
              dir={/[\u0600-\u06FF]/.test(targetWords[0] || '') ? 'rtl' : undefined}
              className={`flex-1 overflow-y-auto select-none leading-relaxed ${fontClass} ${
                language === 'hindi' ? 'font-hindi' : 'font-sans'
              }`}
            >
              {targetWords.map((word, index) => {
                const isCompleted = index < currentWordIndex;
                const isCurrent = index === currentWordIndex;
                const candidateWord = typedWords[index];
                const isCorrect =
                  candidateWord !== undefined && candidateWord.normalize('NFC') === word.normalize('NFC');

                let wordStyle = 'text-slate-200 mr-2 inline-block';

                if (isCompleted) {
                  if (isCorrect) {
                    wordStyle = 'text-emerald-400 font-semibold mr-2 inline-block';
                  } else {
                    wordStyle =
                      'text-rose-400 bg-rose-950/60 px-1 rounded-xs underline decoration-rose-500 font-semibold mr-2 inline-block';
                  }
                } else if (isCurrent) {
                  wordStyle =
                    'bg-blue-600/40 text-white border-b-2 border-blue-400 px-1.5 py-0.5 rounded-xs font-bold mr-2 inline-block shadow-xs';
                }

                return (
                  <span
                    key={index}
                    ref={isCurrent ? activeWordRef : null}
                    className={wordStyle}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Lower Box: Real Typing Textarea where candidate types */}
          <div
            className={`flex-1 bg-[#1b1c20] border border-[#2c2e35] focus-within:border-blue-500 rounded-xl p-4 sm:p-5 shadow-inner relative flex flex-col transition-colors ${
              isFocusMode ? 'min-h-0' : 'min-h-[96px] max-h-[26dvh] sm:min-h-[180px] sm:max-h-[min(340px,42dvh)]'
            }`}
          >
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-2 flex items-center justify-between pb-1 border-b border-[#262830]">
              <span>Typing Area</span>
              <span className="text-[11px] text-slate-400 font-mono">
                Keystrokes: {effectiveKeystrokes}
              </span>
            </div>

            <textarea
              ref={inputRef}
              value={typedText}
              dir={/[\u0600-\u06FF]/.test(targetWords[0] || '') ? 'rtl' : undefined}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onPaste={(e) => {
                e.preventDefault();
                triggerPasteBlockedNotice();
              }}
              onDrop={(e) => {
                e.preventDefault();
                triggerPasteBlockedNotice();
              }}
              onCompositionStart={() => {
                isComposingRef.current = true;
              }}
              onCompositionEnd={(e) => {
                isComposingRef.current = false;
                const cleaned = e.currentTarget.value.replace(/^\s+/, '').replace(/ {2,}/g, ' ');
                setTypedText(cleaned);
                playKeyClick();
              }}
              readOnly={isPaused}
              disabled={isFinished}
              placeholder="Click here or start typing to begin the test... Kindly type the highlighted word to proceed further."
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              autoFocus={typeof window !== 'undefined' && window.innerWidth >= 1024}
              aria-label="Exam typing input area"
              className={`w-full flex-1 bg-transparent text-white resize-none focus:outline-hidden leading-relaxed custom-scrollbar ${fontClass} ${
                language === 'hindi' ? 'font-hindi' : 'font-sans'
              }`}
            />
          </div>
        </div>

        {/* Mobile/Tablet Backdrop when Sidebar Drawer is open */}
        {!isFocusMode && isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Toggle Button for Right Sidebar (< / >) - Focus Mode me chhupa */}
        {!isFocusMode && (
        <button
          type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`fixed lg:absolute top-1/2 -translate-y-1/2 z-40 transition-all duration-200 p-1.5 rounded-l-md bg-blue-600 text-white hover:bg-blue-700 shadow-md ${
            isSidebarOpen ? 'right-[280px] sm:right-[300px]' : 'right-0 rounded-l-md'
          }`}
          title={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={isSidebarOpen}
          aria-label={isSidebarOpen ? 'Collapse exam info sidebar' : 'Expand exam info sidebar'}
        >
          {isSidebarOpen ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
        )}

        {/* 5. RIGHT SIDEBAR: CANDIDATE PROFILE, OFFICIAL COUNT TABLE, INSTRUCTIONS, SUBMIT BUTTON (Focus Mode me chhupa) */}
        {!isFocusMode && (
        <div
          className={`bg-[#18191d] border-l border-[#2c2e35] transition-all duration-200 flex flex-col overflow-x-hidden min-w-0 fixed lg:static inset-y-0 right-0 z-40 lg:z-10 ${
            isSidebarOpen ? 'w-[280px] sm:w-[300px] p-4 shadow-2xl lg:shadow-none' : 'w-0 overflow-hidden p-0 border-l-0'
          }`}
        >
          {isSidebarOpen && (
            <div className="flex-1 flex flex-col justify-between overflow-y-auto overflow-x-hidden min-w-0 space-y-4 text-xs">
              {/* Top Profile Card */}
              <div className="flex flex-col items-center text-center pb-3 border-b border-[#2c2e35]">
                <div className="w-14 h-14 rounded-full bg-slate-700 border-2 border-blue-500/80 flex items-center justify-center text-slate-200 shadow-md mb-2 overflow-hidden">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={candidateName} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-7 h-7 text-slate-300" />
                  )}
                </div>
                <h3 className="font-bold text-sm text-white">{candidateName}</h3>
                <p className="text-[11px] text-blue-400 font-medium mt-0.5">
                  You are viewing {activeLanguageLabel} Typing
                </p>
              </div>

              {/* Official Table of Exam Counts (Screenshot Match) */}
              <div className="border border-[#2c2e35] rounded-lg overflow-hidden divide-y divide-[#2c2e35] bg-[#141519]">
                <div className="flex justify-between px-3 py-1.5 text-[11px]">
                  <span className="text-slate-400">Keystrokes Count</span>
                  <span className="font-bold text-white font-mono">{effectiveKeystrokes}</span>
                </div>
                <div className="flex justify-between px-3 py-1.5 text-[11px]">
                  <span className="text-slate-400">Error Count</span>
                  <span className="font-bold text-rose-400 font-mono">{errorCount}</span>
                </div>
                <div className="flex justify-between px-3 py-1.5 text-[11px]">
                  <span className="text-slate-400">Backspace Count</span>
                  <span className="font-bold text-slate-300 font-mono">{backspaceCount}</span>
                </div>
                <div className="flex justify-between px-3 py-1.5 text-[11px]">
                  <span className="text-slate-400">{fullPassageOnly ? 'Total Phrase Count' : 'Total Word Count'}</span>
                  <span className="font-bold text-white font-mono">{totalWordsCount}</span>
                </div>
                <div className="flex justify-between px-3 py-1.5 text-[11px]">
                  <span className="text-slate-400">{fullPassageOnly ? 'Typed Phrase Count' : 'Typed Word Count'}</span>
                  <span className="font-bold text-emerald-400 font-mono">{completedWordsCount}</span>
                </div>
                <div className="flex justify-between px-3 py-1.5 text-[11px]">
                  <span className="text-slate-400">{fullPassageOnly ? 'Pending Phrase Count' : 'Pending Word Count'}</span>
                  <span className="font-bold text-amber-400 font-mono">{pendingWordsCount}</span>
                </div>
              </div>

              {/* Live Velocity / Diagnostics Strip */}
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="p-2 rounded-lg bg-[#242730] border border-[#374151]">
                  <span className="text-[9px] text-slate-400 uppercase block font-semibold">Net WPM</span>
                  <span className="font-mono font-bold text-sm text-blue-400">{netWpm}</span>
                </div>
                <div className="p-2 rounded-lg bg-[#242730] border border-[#374151]">
                  <span className="text-[9px] text-slate-400 uppercase block font-semibold">Gross</span>
                  <span className="font-mono font-bold text-sm text-slate-200">{grossWpm}</span>
                </div>
                <div className="p-2 rounded-lg bg-[#242730] border border-[#374151]">
                  <span className="text-[9px] text-slate-400 uppercase block font-semibold">Accuracy</span>
                  <span className="font-mono font-bold text-sm text-emerald-400">{accuracy}%</span>
                </div>
              </div>

              {/* Active Per-Exam Scoring Rules Summary */}
              {examRule && (
                <div className="p-2.5 rounded-lg bg-[#141519] border border-[#2c2e35] text-[10px] space-y-1.5">
                  <div className="flex items-center justify-between gap-1 border-b border-[#2c2e35] pb-1">
                    <span className="font-bold text-white uppercase tracking-wider">
                      {currentExam.shortTag} Rules
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded font-semibold ${
                        examRule.overallRuleSource === 'official'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {examRule.overallRuleSource === 'official' ? 'Official' : 'Site Standard'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Backspace:</span>
                    <span className={`font-semibold ${disableBackspace ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {disableBackspace ? 'Locked (Exam Rule)' : 'Allowed'}
                    </span>
                  </div>
                  {examRule.usesKdph && (
                    <div className="flex items-center justify-between text-slate-300 tabular-nums">
                      <span className="text-slate-400">Live KDPH:</span>
                      <span className="font-mono font-bold text-purple-300">
                        {typedText.length > 0 ? liveMetrics.kdph : 0}
                        {' / '}
                        {language === 'hindi' && examRule.kdphTargetHindi
                          ? examRule.kdphTargetHindi
                          : examRule.kdphTargetEnglish ?? 8000}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-300 tabular-nums">
                    <span className="text-slate-400">Error Limit:</span>
                    <span className="font-mono font-semibold text-amber-300">
                      {getExamErrorLimitLabel(currentExam)}
                    </span>
                  </div>
                </div>
              )}

              <div className="p-2.5 rounded-lg bg-[#141519] border border-[#2c2e35] text-[10px] text-slate-300">
                <span className="text-slate-400">Benchmark: </span>
                <span className="font-semibold text-white">{getExamBenchmarkLabel(currentExam)}</span>
                <span className="block text-slate-400 mt-0.5">Keyboard: {nativeLabels.keyboard}</span>
              </div>

              {/* Instructions Card (Screenshot Exact Match) */}
              <div className="p-3 rounded-lg bg-[#141519] border border-[#2c2e35] text-[10px] text-slate-300 space-y-1.5 leading-relaxed">
                <span className="font-bold text-white text-[11px] block border-b border-[#2c2e35] pb-1">
                  Instructions
                </span>
                <p>• Kindly type the highlighted word to proceed further.</p>
                <p>• Kindly note, you can edit the text contents that you have typed.</p>
                <p>• Correct/Wrong words turn Green/Red respectively.</p>
                <p>• {scoringMode === 'exam'
                  ? 'Kindly note, it is mandatory for you to type the entire text contents to submit.'
                  : 'Practice Mode: you may submit early; Official Exam mode needs the entire text.'}</p>
                <p>• Upon timeout, the system will automatically submit your response.</p>
              </div>

              {/* Large Blue Submit Button - sticky bottom, scroll me bhi poora visible */}
              <div className="sticky bottom-0 -mx-1 px-1 pt-2 pb-1 bg-[#18191d]">
              <button
                type="button"
                id="exam-submit-button"
                onClick={handleSubmitClick}
                disabled={isEarlySubmitBlocked}
                title={
                  isEarlySubmitBlocked
                    ? 'Official CPCT: poora passage type karo ya time khatam hone do - early submit band hai'
                    : 'Submit test'
                }
                className="w-full py-3 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#1d4ed8]"
              >
                <Send className="w-4 h-4" />
                <span>Submit</span>
              </button>
              {isEarlySubmitBlocked && (
                <p id="cpct-early-submit-note" className="text-[10px] text-amber-300 leading-relaxed mt-2">
                  Official CPCT mode: early submit band hai. Poora passage type karo ya time khatam
                  hone do, tabhi final submit hoga. (Practice Mode me early submit chalega.)
                </p>
              )}
              </div>
            </div>
          )}
        </div>
        )}
      </div>

      {/* 6. SETTINGS MODAL */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            ref={settingsModalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Exam Interface Settings"
            className="w-full max-w-md bg-[#18191d] border border-[#2c2e35] rounded-2xl p-5 shadow-2xl text-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#2c2e35] pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Settings className="w-4 h-4 text-blue-400" />
                Exam Interface Settings
              </h3>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                aria-label="Close settings"
                title="Close settings"
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Font Size */}
              <div className="flex items-center justify-between py-1">
                <span className="font-semibold text-slate-300">Font Size:</span>
                <div className="flex rounded-lg bg-[#242730] p-1">
                  {(['normal', 'large', 'xlarge'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setFontSize(sz)}
                      className={`px-2.5 py-1 rounded text-xs capitalize ${
                        fontSize === sz ? 'bg-blue-600 text-white font-bold' : 'text-slate-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hindi Keyboard Layout */}
              {language === 'hindi' && (
                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-slate-300">{nativeLabels.devanagariLanguage ?? 'Hindi'} Layout:</span>
                  <select
                    value={keyboardLayout}
                    onChange={(e) => handleLayoutChange(e.target.value as HindiKeyboardLayout)}
                    className="px-2.5 py-1 rounded bg-[#242730] border border-[#374151] text-xs font-bold text-white"
                  >
                    <option value="remington_gail">Remington GAIL (Visual ि)</option>
                    <option value="remington_cbi">Remington CBI (Logical ि)</option>
                    <option value="inscript">InScript (BIS IS 13194)</option>
                    <option value="krutidev" disabled={isOfficialCpct}>
                      Kruti Dev 010 (Visual ि){isOfficialCpct ? ' - Official CPCT me band (Mangal only)' : ''}
                    </option>
                  </select>
                </div>
              )}

              {/* Virtual Remington Converter */}
              {language === 'hindi' && (
                <div className="flex items-center justify-between py-1">
                  <div>
                    <span className="font-semibold text-slate-300 block">Virtual Remington Converter</span>
                    <span className="text-[10px] text-slate-400">Type {nativeLabels.devanagariLanguage ?? 'Hindi'} with a standard QWERTY keyboard</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={useVirtualRemington}
                    onChange={(e) => setUseVirtualRemington(e.target.checked)}
                    className="rounded text-blue-600 w-4 h-4"
                  />
                </div>
              )}

              {/* Backspace Restriction */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <span className="font-semibold text-slate-300 block">Strict Backspace Lock</span>
                  <span className="text-[10px] text-slate-400">Simulate strict judicial hall rules</span>
                </div>
                <input
                  type="checkbox"
                  checked={disableBackspace}
                  onChange={(e) => setDisableBackspace(e.target.checked)}
                  className="rounded text-blue-600 w-4 h-4"
                />
              </div>

              {/* Typing Click Sound */}
              <div className="flex items-center justify-between py-1">
                <span className="font-semibold text-slate-300">Mechanical Key Sound:</span>
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`px-3 py-1 rounded-lg border text-xs font-bold flex items-center gap-1 ${
                    soundEnabled
                      ? 'bg-blue-600/20 text-blue-300 border-blue-500'
                      : 'bg-[#242730] text-slate-400 border-[#374151]'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{soundEnabled ? 'Enabled' : 'Muted'}</span>
                </button>
              </div>

              {/* Keyboard Map helper */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsOpen(false);
                    setShowKeyboardMap(true);
                  }}
                  className="w-full py-2 rounded-lg bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5"
                >
                  <Keyboard className="w-3.5 h-3.5 text-blue-400" />
                  <span>View Virtual Keyboard Layout Map</span>
                </button>
              </div>
            </div>

            <div className="border-t border-[#2c2e35] pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. VIRTUAL KEYBOARD MAP MODAL */}
      {showKeyboardMap && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowKeyboardMap(false);
          }}
        >
          <div className="w-full max-w-4xl my-auto">
            <VirtualKeyboardMap
              layout={language === 'hindi' ? keyboardLayout : 'standard'}
              onClose={() => setShowKeyboardMap(false)}
            />
          </div>
        </div>
      )}

      {/* 7B. LAYOUT CHANGE RESET WARNING (Practice mode) */}
      {pendingLayoutChange && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            id="layout-change-warning"
            className="w-full max-w-md bg-[#18191d] border border-[#2c2e35] rounded-2xl p-5 shadow-2xl text-slate-200 space-y-4"
            role="alertdialog"
            aria-label="Layout change warning"
          >
            <h3 className="font-bold text-base text-white">Changing the layout will reset the test</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Your typed text and counters will be cleared and the test will restart. Do you still
              want to change the {nativeLabels.devanagariLanguage ?? 'Hindi'} layout?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                id="layout-change-cancel-btn"
                onClick={cancelLayoutChange}
                className="px-4 py-1.5 rounded-lg bg-[#242730] hover:bg-[#2f3340] border border-[#374151] text-xs font-bold"
              >
                No, keep my test
              </button>
              <button
                type="button"
                id="layout-change-confirm-btn"
                onClick={confirmLayoutChange}
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black"
              >
                Haan, reset karke badlo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. EARLY SUBMIT CONFIRMATION MODAL */}
      <EarlySubmitModal
        isOpen={showEarlySubmitModal}
        onCancel={() => setShowEarlySubmitModal(false)}
        onConfirm={() => {
          setShowEarlySubmitModal(false);
          if (!isEarlySubmitBlocked) finishTest();
        }}
        remainingSeconds={remainingSeconds}
        typedWords={completedWordsCount}
        totalWords={totalWordsCount}
        scoringNote={
          selectedExamId === 'cpct' && scoringMode === 'exam'
            ? 'Note: Official CPCT scoring divides correct words by the time actually taken, so your final NWPM uses elapsed time (same as live NWPM), not the full timer. Untyped passage words earn no speed.'
            : undefined
        }
      />

      {/* 9. TEST RESULT MODAL OVERLAY */}
      {activeResult && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm overflow-y-auto p-4 sm:p-6 flex items-start justify-center">
          <div className="w-full max-w-4xl my-auto">
            <ResultModal
              result={activeResult}
              exam={currentExam}
              diagnostics={activeDiagnostics}
              dailyChallengeOutcome={dailyChallengeOutcome}
              onPracticeMistakes={handlePracticeMistakes}
              onRestart={() => handleReset(false)}
              onSelectNextPassage={(nextPass) => {
                onClearDailyChallengeContext?.();
                setSelectedPassageId(nextPass.id);
                handleReset(false);
              }}
              onNextTest={() => {
                const currIdx = availablePassages.findIndex((p) => p.id === selectedPassageId);
                const nextPass = availablePassages[(currIdx + 1) % availablePassages.length];
                onClearDailyChallengeContext?.();
                if (nextPass) {
                  setSelectedPassageId(nextPass.id);
                }
                handleReset(false);
              }}
              onGoToDashboard={() => onNavigate('dashboard')}
              onNavigateHome={() => onNavigate('home')}
            />
          </div>
        </div>
      )}
      {/* 10. APNA PASSAGE PASTE KARO MODAL */}
      <PastePassageModal
        isOpen={isPasteModalOpen}
        initialLanguage={language}
        initialDurationSeconds={durationSeconds}
        initialLayout={keyboardLayout}
        onClose={() => setIsPasteModalOpen(false)}
        onStartPractice={handleStartPastedPassage}
      />
    </div>
  );
};
