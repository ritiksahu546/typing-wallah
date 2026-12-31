import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  TouchTypingCourseLesson,
  UserCourseProgress,
  LessonAttemptResult
} from '../../types/touchTypingCourse';
import { TouchTypingVisualStage, getFingerForKey } from '../TouchTypingVisualStage';
import { LessonResultModal } from './LessonResultModal';
import { LockedLessonNotice } from './LockedLessonNotice';
import { LearningProgressService } from '../../services/learningProgressService';
import { trackEvent } from '../../services/analytics';
import {
  playTypingFeedbackSound,
  playCadenceTick,
  getStoredSoundTheme,
  setStoredSoundTheme,
  SoundTheme
} from '../../utils/soundEffects';
import {
  BookOpen,
  Target,
  Zap,
  RotateCcw,
  Volume2,
  VolumeX,
  Lock,
  Unlock,
  ArrowRight,
  ArrowLeft,
  Flame,
  CheckCircle2,
  Trophy,
  Layers,
  Sparkles
} from 'lucide-react';

interface CourseLessonPlayerProps {
  lesson: TouchTypingCourseLesson;
  allLessons: TouchTypingCourseLesson[];
  progress: UserCourseProgress;
  onLessonChange: (lesson: TouchTypingCourseLesson) => void;
  onOpenCurriculum: () => void;
  onOpenDashboard: () => void;
  onProgressUpdated: (updated: UserCourseProgress) => void;
}

export const CourseLessonPlayer: React.FC<CourseLessonPlayerProps> = ({
  lesson,
  allLessons,
  progress,
  onLessonChange,
  onOpenCurriculum,
  onOpenDashboard,
  onProgressUpdated
}) => {
  // Check if this lesson is unlocked
  const isLessonUnlocked = lesson.lessonNumber <= progress.highestUnlockedLessonNumber;

  // Player mode tabs: 'practice' | 'test'
  const [activeTab, setActiveTab] = useState<'practice' | 'test'>(
    lesson.mode === 'test' ? 'test' : 'practice'
  );

  const [soundTheme, setSoundTheme] = useState<SoundTheme>(() => getStoredSoundTheme());
  const [metronomeActive, setMetronomeActive] = useState(false);

  const playTone = useCallback((type: 'key' | 'error' | 'success') => {
    if (soundTheme === 'off') return;
    playTypingFeedbackSound(type === 'key' ? 'click' : type === 'success' ? 'complete' : 'error', soundTheme);
  }, [soundTheme]);

  const cycleSoundTheme = () => {
    const sequence: SoundTheme[] = ['mechanical', 'typewriter', 'soft', 'off'];
    const nextIdx = (sequence.indexOf(soundTheme) + 1) % sequence.length;
    const nextTheme = sequence[nextIdx];
    setSoundTheme(nextTheme);
    setStoredSoundTheme(nextTheme);
    if (nextTheme !== 'off') {
      playTypingFeedbackSound('click', nextTheme);
    }
  };

  const toggleMetronome = () => {
    setMetronomeActive((prev) => {
      const next = !prev;
      if (next) playCadenceTick();
      return next;
    });
  };

  // Result modal state
  const [showResultModal, setShowResultModal] = useState(false);
  const [latestResult, setLatestResult] = useState<LessonAttemptResult | null>(null);
  const [latestNextUnlocked, setLatestNextUnlocked] = useState(false);

  useEffect(() => {
    if (!metronomeActive || activeTab !== 'practice' || !isLessonUnlocked || showResultModal) return;
    const intervalMs = Math.round(60000 / (Math.max(15, lesson.targetWpm) * 5));
    const timer = setInterval(() => {
      playCadenceTick();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [metronomeActive, activeTab, isLessonUnlocked, showResultModal, lesson.targetWpm]);

  // Sequences setup
  const practiceSequence = useMemo(() => {
    return (lesson.practiceText || lesson.introductionText || 'fj fj jf jf fff jjj').normalize('NFC').split('');
  }, [lesson]);

  const testText = useMemo(() => {
    return (lesson.testText || lesson.practiceText || 'fff jjj fff jjj')
      .normalize('NFC')
      .replace(/\s+/g, ' ')
      .trim();
  }, [lesson]);

  // Stage state for practice
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [mistakeShake, setMistakeShake] = useState(false);

  // Test Mode state
  const [testInput, setTestInput] = useState('');
  const [testStartTime, setTestStartTime] = useState<number | null>(null);
  const [testEndTime, setTestEndTime] = useState<number | null>(null);
  const [testErrors, setTestErrors] = useState(0);
  const [testBackspaces, setTestBackspaces] = useState(0);
  const [testIsActive, setTestIsActive] = useState(false);
  const [testWpm, setTestWpm] = useState(0);
  const [testAccuracy, setTestAccuracy] = useState(100);
  const [pasteBlockedWarning, setPasteBlockedWarning] = useState(false);

  // Focus input ref
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const testTextareaRef = useRef<HTMLTextAreaElement>(null);
  const testStartTimeRef = useRef<number | null>(null);

  // Reset states when lesson changes
  useEffect(() => {
    setPracticeIdx(0);
    setTestInput('');
    setTestStartTime(null);
    testStartTimeRef.current = null;
    setTestEndTime(null);
    setTestErrors(0);
    setTestBackspaces(0);
    setTestIsActive(false);
    setTestWpm(0);
    setTestAccuracy(100);
    setPasteBlockedWarning(false);
    setShowResultModal(false);
    setActiveTab(lesson.mode === 'test' ? 'test' : 'practice');
    trackEvent('lesson_start', {
      exam_type: 'touch-typing',
      typing_language: 'english',
      keyboard_layout: 'standard',
      lesson_number: lesson.lessonNumber
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  // Keep input focused without scrolling the page
  const focusInput = useCallback(() => {
    if (activeTab === 'test') {
      testTextareaRef.current?.focus({ preventScroll: true });
    } else {
      hiddenInputRef.current?.focus({ preventScroll: true });
    }
  }, [activeTab]);

  useEffect(() => {
    focusInput();
  }, [activeTab, lesson.id, focusInput]);

  // Process a single typed character in Practice mode
  const processStageChar = useCallback(
    (typedChar: string) => {
      if (!isLessonUnlocked || showResultModal) return;

      const currentSequence = practiceSequence;
      const currentIdx = practiceIdx;

      const targetChar = currentSequence[currentIdx];
      if (!targetChar) return;

      // Match exact char, or case-insensitive if targetChar is lowercase
      const isMatch =
        typedChar === targetChar ||
        (targetChar === targetChar.toLowerCase() && typedChar.toLowerCase() === targetChar);

      if (isMatch) {
        playTone('key');
        const nextIdx = currentIdx + 1;
        setPracticeIdx(nextIdx);

        if (nextIdx >= currentSequence.length) {
          playTone('success');
          setTimeout(() => {
            setActiveTab('test');
          }, 250);
        }
      } else {
        playTone('error');
        setMistakeShake(true);
        setTimeout(() => setMistakeShake(false), 300);
      }
    },
    [
      isLessonUnlocked,
      showResultModal,
      practiceSequence,
      practiceIdx,
      playTone
    ]
  );

  // Global window keydown listener for Intro & Practice modes so typing never scrolls the page
  useEffect(() => {
    if (activeTab === 'test' || !isLessonUnlocked || showResultModal) return;

    const handleWindowKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in another input/textarea (other than our hidden stage input)
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT') &&
        activeEl !== hiddenInputRef.current
      ) {
        return;
      }

      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (
        e.key === 'Tab' ||
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'CapsLock' ||
        e.key === 'Escape'
      ) {
        return;
      }

      if (e.key.length === 1) {
        e.preventDefault();
        e.stopPropagation();
        processStageChar(e.key);
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleWindowKeyDown, { capture: true });
    };
  }, [activeTab, isLessonUnlocked, showResultModal, processStageChar]);

  // Fallback onChange for mobile virtual keyboards
  const handleHiddenInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > 0) {
      const lastChar = val[val.length - 1];
      processStageChar(lastChar);
    }
    e.target.value = '';
  };

  // Handle Test Mode typing & real-time analytics
  const handleTestChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isLessonUnlocked || showResultModal) return;
    const rawVal = e.target.value.normalize('NFC').replace(/[\r\n]+/g, ' ');

    // Block bulk paste/scripted insertions
    if (rawVal.length - testInput.length > 8) {
      setPasteBlockedWarning(true);
      setTimeout(() => setPasteBlockedWarning(false), 3000);
      return;
    }

    const val = rawVal.slice(0, testText.length);
    const now = Date.now();

    if (!testIsActive && val.length > 0) {
      setTestIsActive(true);
      setTestStartTime(now);
      testStartTimeRef.current = now;
    }

    // Count backspaces
    if (val.length < testInput.length) {
      setTestBackspaces((prev) => prev + 1);
    }

    setTestInput(val);
    playTone('key');

    // Calculate real-time speed & accuracy using ref-backed start timestamp
    const startMs = testStartTimeRef.current ?? testStartTime ?? now;
    const rawElapsedSeconds = Math.max(0, (now - startMs) / 1000);

    let errors = 0;
    for (let i = 0; i < val.length; i++) {
      if (val[i] !== testText[i]) {
        errors++;
      }
    }
    setTestErrors(errors);

    const typedWords = val.length / 5;
    const errorWords = errors / 5;
    const stabilizedLiveSeconds = Math.max(rawElapsedSeconds, 10);
    const liveGrossWpm = rawElapsedSeconds < 3 ? 0 : Math.round(typedWords / (stabilizedLiveSeconds / 60));
    const liveNetWpm =
      rawElapsedSeconds < 3 ? 0 : Math.max(0, Math.round((typedWords - errorWords) / (stabilizedLiveSeconds / 60)));
    const accuracy = val.length > 0 ? Math.max(0, Math.round(((val.length - errors) / val.length) * 100)) : 100;

    setTestWpm(liveNetWpm);
    setTestAccuracy(accuracy);

    // Check completion
    if (val.length >= testText.length) {
      const finalElapsedSeconds = Math.max(5, rawElapsedSeconds);
      const finalGrossWpm = Math.round(typedWords / (finalElapsedSeconds / 60));
      const finalNetWpm = Math.max(0, Math.round((typedWords - errorWords) / (finalElapsedSeconds / 60)));
      setTestWpm(finalNetWpm);
      finishTest(val, errors, Math.round(finalElapsedSeconds), finalGrossWpm, finalNetWpm, accuracy);
    }
  };

  // Complete and submit test attempt
  const finishTest = async (
    val: string,
    errors: number,
    durationSeconds: number,
    grossWpm: number,
    netWpm: number,
    accuracy: number
  ) => {
    setTestEndTime(Date.now());
    setTestIsActive(false);

    const record = await LearningProgressService.recordLessonAttempt(
      {
        userId: progress.userId,
        lessonId: lesson.id,
        lessonNumber: lesson.lessonNumber,
        grossWpm,
        netWpm,
        accuracy,
        errors,
        backspaces: testBackspaces,
        durationSeconds: Math.round(durationSeconds)
      },
      lesson,
      allLessons.length
    );

    setLatestResult(record.attemptResult);
    setLatestNextUnlocked(record.nextUnlocked);
    setShowResultModal(true);
    onProgressUpdated(record.updatedProgress);

    trackEvent('lesson_complete', {
      exam_type: 'touch-typing',
      typing_language: 'english',
      keyboard_layout: 'standard',
      test_duration: Math.max(1, Math.round(durationSeconds)),
      wpm: netWpm,
      accuracy,
      lesson_number: lesson.lessonNumber,
      passed: record.passed
    });

    if (record.passed) {
      playTone('success');
    } else {
      playTone('error');
    }
  };

  // Restart current test
  const handleRestartTest = () => {
    setTestInput('');
    setTestStartTime(null);
    testStartTimeRef.current = null;
    setTestEndTime(null);
    setTestErrors(0);
    setTestBackspaces(0);
    setTestIsActive(false);
    setTestWpm(0);
    setTestAccuracy(100);
    setPasteBlockedWarning(false);
    setShowResultModal(false);
    setTimeout(() => testTextareaRef.current?.focus({ preventScroll: true }), 100);
  };

  // Continue to next lesson after passing
  const handleContinueNext = () => {
    setShowResultModal(false);
    const nextLesson = allLessons.find((l) => l.lessonNumber === lesson.lessonNumber + 1);
    if (nextLesson) {
      onLessonChange(nextLesson);
    }
  };

  // Navigate directly if unlocked
  const goToNextLesson = () => {
    const next = allLessons.find((l) => l.lessonNumber === lesson.lessonNumber + 1);
    if (next && next.lessonNumber <= progress.highestUnlockedLessonNumber) {
      onLessonChange(next);
    }
  };

  const goToPrevLesson = () => {
    const prev = allLessons.find((l) => l.lessonNumber === lesson.lessonNumber - 1);
    if (prev) {
      onLessonChange(prev);
    }
  };

  // If lesson is locked, show strict lock screen
  if (!isLessonUnlocked) {
    return (
      <LockedLessonNotice
        lesson={lesson}
        highestUnlockedLessonNumber={progress.highestUnlockedLessonNumber}
        onGoToUnlocked={() => {
          const unlockedLesson = allLessons.find(
            (l) => l.lessonNumber === progress.highestUnlockedLessonNumber
          );
          if (unlockedLesson) onLessonChange(unlockedLesson);
        }}
        onGoBack={onOpenCurriculum}
      />
    );
  }

  const isCompleted = progress.completedLessonIds.includes(lesson.id);
  const nextLessonExists = allLessons.some((l) => l.lessonNumber === lesson.lessonNumber + 1);
  const canGoNext =
    nextLessonExists && lesson.lessonNumber + 1 <= progress.highestUnlockedLessonNumber;

  return (
    <div className="max-w-6xl mx-auto space-y-2.5 relative" onClick={focusInput}>
      {/* Hidden input positioned in-place (never at -top-9999) so focusing never scrolls the window */}
      <input
        ref={hiddenInputRef}
        type="text"
        value=""
        onChange={handleHiddenInputChange}
        aria-label="Touch typing stage input"
        className="fixed top-1/2 left-1/2 w-1 h-1 opacity-0 pointer-events-none"
      />

      {/* Compact Single-Row Lesson Header + Mode Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-xl px-4 py-2.5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Left: Lesson Navigation & Title */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={goToPrevLesson}
            disabled={lesson.lessonNumber <= 1}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            title="Previous Lesson"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">
              Lesson {lesson.lessonNumber}:
            </span>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white whitespace-nowrap">
              {lesson.name}
            </h2>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Passed</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={goToNextLesson}
            disabled={!canGoNext}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            title={canGoNext ? 'Next Lesson' : 'Next lesson is locked'}
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Lesson Mode Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setActiveTab('practice');
              setPracticeIdx(0);
            }}
            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'practice'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Practice Drills
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('test')}
            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'test'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Benchmark Test</span>
          </button>
        </div>

        {/* Right: Pass Benchmark & Sound Toggle */}
        <div className="flex items-center gap-2 text-xs">
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400">
            Goal: <strong className="font-mono text-slate-800 dark:text-slate-200">{lesson.targetWpm} WPM · {lesson.minAccuracy}%</strong>
          </span>

          {activeTab === 'practice' && (
            <>
              <button
                type="button"
                onClick={() => setPracticeIdx(0)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Reset Practice"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('test')}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                Take Test →
              </button>
            </>
          )}

          <button
            type="button"
            onClick={toggleMetronome}
            className={`px-2 py-1 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              metronomeActive
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400 font-semibold'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title={metronomeActive ? 'Turn off rhythm metronome' : `Rhythm metronome (${lesson.targetWpm} WPM cadence)`}
          >
            <span className={`w-2 h-2 rounded-full ${metronomeActive ? 'bg-amber-500 animate-pulse' : 'bg-slate-400'}`} />
            <span className="hidden sm:inline">Rhythm</span>
          </button>

          <button
            type="button"
            onClick={cycleSoundTheme}
            className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer"
            title={`Sound Theme: ${soundTheme.toUpperCase()} (Click to toggle Mechanical / Typewriter / Soft / Mute)`}
          >
            {soundTheme === 'off' ? (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-blue-500" />
            )}
            <span className="hidden sm:inline font-mono capitalize">{soundTheme}</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      {activeTab === 'practice' && (
        <TouchTypingVisualStage
          currentKey={practiceSequence[practiceIdx] || ' '}
          sequence={practiceSequence}
          currentIndex={practiceIdx}
          mode="practice"
          mistakeTrigger={mistakeShake}
        />
      )}

      {activeTab === 'test' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in duration-200">
          {/* Test HUD Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 border border-slate-200 dark:border-slate-700/60 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Current Speed</span>
              <div className="flex items-baseline justify-center space-x-1 mt-0.5">
                <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                  {testWpm}
                </span>
                <span className="text-xs text-slate-400 font-bold">WPM</span>
              </div>
              <span className="text-[10px] text-slate-400 block">Goal: {lesson.targetWpm}</span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 border border-slate-200 dark:border-slate-700/60 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Accuracy</span>
              <div className="flex items-baseline justify-center space-x-1 mt-0.5">
                <span className={`text-2xl font-black ${testAccuracy >= lesson.minAccuracy ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {testAccuracy}%
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block">Min: {lesson.minAccuracy}%</span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 border border-slate-200 dark:border-slate-700/60 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Errors</span>
              <div className="flex items-baseline justify-center space-x-1 mt-0.5">
                <span className="text-2xl font-black text-rose-500">{testErrors}</span>
              </div>
              <span className="text-[10px] text-slate-400 block">Backspaces: {testBackspaces}</span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 border border-slate-200 dark:border-slate-700/60 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Progress</span>
              <div className="flex items-baseline justify-center space-x-1 mt-0.5">
                <span className="text-2xl font-black text-slate-800 dark:text-slate-200">
                  {Math.min(100, Math.round((testInput.length / testText.length) * 100))}%
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block">
                {testInput.length}/{testText.length} chars
              </span>
            </div>
          </div>

          {/* Benchmark Text Display */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 font-mono text-base sm:text-lg leading-relaxed tracking-normal whitespace-pre-wrap select-none relative min-h-32">
            {testText.split('').map((char, index) => {
              const isTyped = index < testInput.length;
              const isCorrect = isTyped && testInput[index] === char;
              const isCurrent = index === testInput.length;

              return (
                <span
                  key={index}
                  className={`${
                    isCorrect
                      ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                      : isTyped
                      ? 'text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-950/50 underline decoration-rose-500'
                      : isCurrent
                      ? 'bg-blue-600 text-white rounded-xs animate-pulse'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {char}
                </span>
              );
            })}
          </div>

          {pasteBlockedWarning && (
            <div className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold">
              Copy-paste is disabled during benchmark tests. Please type each character using your keyboard.
            </div>
          )}

          {/* Interactive Typing Textarea */}
          <div className="relative">
            <textarea
              ref={testTextareaRef}
              value={testInput}
              onChange={handleTestChange}
              onPaste={(e) => {
                e.preventDefault();
                setPasteBlockedWarning(true);
                setTimeout(() => setPasteBlockedWarning(false), 3000);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setPasteBlockedWarning(true);
                setTimeout(() => setPasteBlockedWarning(false), 3000);
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
                  e.preventDefault();
                  setPasteBlockedWarning(true);
                  setTimeout(() => setPasteBlockedWarning(false), 3000);
                } else if (e.shiftKey && e.key === 'Insert') {
                  e.preventDefault();
                  setPasteBlockedWarning(true);
                  setTimeout(() => setPasteBlockedWarning(false), 3000);
                }
              }}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              placeholder="Click here and start typing the benchmark test above..."
              rows={3}
              className="w-full p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-base focus:ring-0 focus:outline-hidden transition-colors"
            />

            {!testIsActive && testInput.length === 0 && (
              <div className="absolute top-4 right-4 pointer-events-none">
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold animate-pulse">
                  <Sparkles className="w-3 h-3" />
                  <span>Timer starts when you press first key</span>
                </span>
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleRestartTest}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs flex items-center space-x-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Benchmark</span>
            </button>

            <span className="text-xs text-slate-400">
              {nextLessonExists ? (
                <>
                  Must pass <span className="font-bold text-slate-700 dark:text-slate-300">{lesson.targetWpm} WPM</span> &{' '}
                  <span className="font-bold text-slate-700 dark:text-slate-300">{lesson.minAccuracy}% Acc</span> to unlock Lesson {lesson.lessonNumber + 1}
                </>
              ) : (
                <>
                  Final Course Benchmark: Pass <span className="font-bold text-slate-700 dark:text-slate-300">{lesson.targetWpm} WPM</span> &{' '}
                  <span className="font-bold text-slate-700 dark:text-slate-300">{lesson.minAccuracy}% Acc</span> to complete the course
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Pass / Fail Result Modal */}
      <LessonResultModal
        isOpen={showResultModal}
        result={latestResult}
        lesson={lesson}
        nextUnlocked={latestNextUnlocked}
        isFinalLesson={!nextLessonExists}
        onContinueNext={handleContinueNext}
        onRetry={handleRestartTest}
        onClose={() => setShowResultModal(false)}
      />
    </div>
  );
};
