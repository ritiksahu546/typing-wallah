import React, { useEffect, useMemo, useState } from 'react';
import { ActivePage, ExamId } from '../types';
import { BUILTIN_COURSE_LESSONS, COURSE_LEVELS } from '../data/touchTypingCourseCurriculum';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { getBreadcrumbsForRoute, getPageSeoMetadata, getPathForRoute } from '../utils/seo';
import { buildSeoJsonLdPayload } from '../utils/seoSchema';
import { getSiteBaseUrl } from '../config/siteConfig';
import { BookOpen, Lock, CheckCircle2, ArrowRight, Keyboard, Target, Clock } from 'lucide-react';

interface LessonsHubPageProps {
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const LessonsHubPage: React.FC<LessonsHubPageProps> = ({ onNavigate }) => {
  const groupedLevels = useMemo(() => {
    return COURSE_LEVELS.map((lvl) => ({
      ...lvl,
      lessons: BUILTIN_COURSE_LESSONS.filter((l) => l.level === lvl.level).sort(
        (a, b) => a.lessonNumber - b.lessonNumber
      )
    }));
  }, []);

  const [progress, setProgress] = useState<{ completed: string[]; next: number; bestWpm: number; streak: number } | null>(null);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('tw_learning_progress_guest');
      if (!raw) return;
      const g = JSON.parse(raw);
      setProgress({
        completed: Array.isArray(g.completedLessonIds) ? g.completedLessonIds.map(String) : [],
        next: Math.max(1, Number(g.currentLessonNumber) || 1),
        bestWpm: Math.max(0, Number(g.bestWpm) || 0),
        streak: Math.max(0, Number(g.currentStreak) || 0),
      });
    } catch {}
  }, []);
  const totalLessons = BUILTIN_COURSE_LESSONS.length;
  const freeLessonsCount = BUILTIN_COURSE_LESSONS.filter((l) => !l.isPro).length;
  const proLessonsCount = totalLessons - freeLessonsCount;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const origin = getSiteBaseUrl();
    const meta = getPageSeoMetadata('lessons');
    const payload = buildSeoJsonLdPayload({
      page: 'lessons',
      canonicalUrl: `${origin}/lessons`,
      origin,
      description: meta.description,
      breadcrumbs: getBreadcrumbsForRoute('lessons'),
      courseLessons: BUILTIN_COURSE_LESSONS,
      courseLevels: COURSE_LEVELS
    });
    let script = document.getElementById('typing-wallah-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'typing-wallah-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(payload);
  }, []);

  const makeInternalLink = (page: ActivePage, examId?: ExamId) => ({
    href: getPathForRoute(page, examId),
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
        e.preventDefault();
        onNavigate(page, examId);
      }
    }
  });

  return (
    <div id="lessons-hub-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Typing Lessons' }
        ]}
        onNavigate={onNavigate}
      />

      {/* Hero Header */}
      <header className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-xs font-bold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>Complete Touch Typing Curriculum</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
          All {totalLessons} Touch Typing Lessons by Level
        </h1>

        <p className="text-sm sm:text-base text-blue-100 max-w-3xl leading-relaxed">
          Browse the complete structured curriculum across {COURSE_LEVELS.length} progressive levels — from tactile Home Row anchors (Level 1, Lessons 1–{freeLessonsCount}) to speed sprints and government exam preparation mocks (Levels 2–11, {proLessonsCount} guided lessons). All {totalLessons} lessons are free right now while Pro plans are coming soon; lessons unlock one by one as you complete the previous lesson.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            {...makeInternalLink('touch-typing')}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center space-x-2 transition-colors"
          >
            <Keyboard className="w-4 h-4" aria-hidden="true" />
            <span>Open Interactive Course Player</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            {...makeInternalLink('cpct-portal')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-colors"
          >
            MP CPCT Typing Test (Jan 2027)
          </a>
          <a
            {...makeInternalLink('hindi-typing')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-colors"
          >
            Hindi Mangal Typing Guide
          </a>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold block">Total Lessons</span>
            <strong className="text-2xl font-black text-white tabular-nums">{totalLessons}</strong>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold block">Levels</span>
            <strong className="text-2xl font-black text-white tabular-nums">{COURSE_LEVELS.length}</strong>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] uppercase tracking-wider text-emerald-200 font-semibold block">Free Starter Lessons</span>
            <strong className="text-2xl font-black text-emerald-300 tabular-nums">{freeLessonsCount}</strong>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <span className="text-[11px] uppercase tracking-wider text-amber-200 font-semibold block">Advanced (Free Now)</span>
            <strong className="text-2xl font-black text-amber-300 tabular-nums">{proLessonsCount}</strong>
          </div>
        </div>
      </header>

      {/* Continue where you left off (this device) */}
      <section aria-label="Your lesson progress" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">{progress && progress.completed.length ? 'Continue where you left off' : 'Start with Lesson 1'}</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {progress && progress.completed.length
                ? `${progress.completed.length} of ${totalLessons} lessons complete${progress.bestWpm ? ` • best ${progress.bestWpm} WPM` : ''}${progress.streak ? ` • ${progress.streak}-day streak` : ''}. Progress is saved on this device; sign in to sync.`
                : 'Short structured lessons, home row first. Each lesson unlocks the next — free, no sign-up needed.'}
            </p>
          </div>
          <a href={`/learn-touch-typing?lesson=${progress?.next || 1}`} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm inline-flex items-center gap-2">
            {progress && progress.completed.length ? `Continue Lesson ${progress.next}` : 'Start Lesson 1'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden" role="progressbar" aria-valuenow={progress?.completed.length || 0} aria-valuemin={0} aria-valuemax={totalLessons}>
          <div className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all" style={{ width: `${Math.min(100, ((progress?.completed.length || 0) / totalLessons) * 100)}%` }} />
        </div>
      </section>

      {/* Level Jump Navigation */}
      <nav
        aria-label="Course Levels"
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          Jump to Level ({COURSE_LEVELS.length} Levels • {totalLessons} Lessons)
        </p>
        <div className="flex flex-wrap gap-2">
          {groupedLevels.map((lvl) => (
            <a
              key={lvl.level}
              href={`#level-${lvl.level}`}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-blue-900/40 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              L{lvl.level}: {lvl.title} ({lvl.lessons.length})
            </a>
          ))}
        </div>
      </nav>

      {/* Grouped Lessons by Level */}
      <div className="space-y-8">
        {groupedLevels.map((lvl) => (
          <section
            key={lvl.level}
            id={`level-${lvl.level}`}
            aria-labelledby={`level-heading-${lvl.level}`}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-5 scroll-mt-24"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <h2
                  id={`level-heading-${lvl.level}`}
                  className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white"
                >
                  {lvl.name} — {lvl.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {lvl.description}
                </p>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0 tabular-nums">
                Lessons {lvl.startLesson}–{lvl.endLesson} ({lvl.lessons.length})
              </span>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {lvl.lessons.map((lesson) => {
                const lessonHref = `/learn-touch-typing?lesson=${lesson.lessonNumber}`;
                return (
                  <li key={lesson.id}>
                    <a
                      href={lessonHref}
                      className="group h-full flex flex-col justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-blue-900/20 transition-all space-y-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-blue-700 dark:text-blue-400 tabular-nums">
                            Lesson {lesson.lessonNumber}
                          </span>
                          {progress?.completed.includes(lesson.id) ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300"><CheckCircle2 className="w-2.5 h-2.5" aria-hidden="true" /> Done</span>
                          ) : lesson.isPro ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                              <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                              Advanced
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">
                              <CheckCircle2 className="w-2.5 h-2.5" aria-hidden="true" />
                              Free
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                          {lesson.titleEnglish}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                          {lesson.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-700/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Target className="w-3 h-3" aria-hidden="true" />
                          {lesson.targetWpm} WPM • {lesson.minAccuracy}%
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {lesson.durationSeconds}s
                        </span>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {/* Contextual Related Links */}
      <section className="bg-slate-100 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <h2 className="text-lg font-black text-slate-900 dark:text-white">
          Continue Your Exam Typing Preparation
        </h2>
        <div className="flex flex-wrap gap-3 text-xs sm:text-sm font-semibold">
          <a {...makeInternalLink('touch-typing')} className="text-blue-700 dark:text-blue-400 hover:underline">
            Interactive Touch Typing Course Player
          </a>
          <span aria-hidden="true" className="text-slate-400">•</span>
          <a {...makeInternalLink('typing-test')} className="text-blue-700 dark:text-blue-400 hover:underline">
            Timed Online Typing Test (1–15 Min)
          </a>
          <span aria-hidden="true" className="text-slate-400">•</span>
          <a {...makeInternalLink('cpct-portal')} className="text-blue-700 dark:text-blue-400 hover:underline">
            MP CPCT Typing Test January 2027
          </a>
          <span aria-hidden="true" className="text-slate-400">•</span>
          <a {...makeInternalLink('hindi-typing')} className="text-blue-700 dark:text-blue-400 hover:underline">
            Hindi Mangal Typing (Remington GAIL &amp; InScript)
          </a>
          <span aria-hidden="true" className="text-slate-400">•</span>
          <a {...makeInternalLink('english-typing')} className="text-blue-700 dark:text-blue-400 hover:underline">
            English Typing Test (SSC DEST Pattern)
          </a>
          <span aria-hidden="true" className="text-slate-400">•</span>
          <a {...makeInternalLink('daily-challenge')} className="text-blue-700 dark:text-blue-400 hover:underline">
            5-Minute Daily Typing Challenge
          </a>
        </div>
      </section>
    </div>
  );
};
