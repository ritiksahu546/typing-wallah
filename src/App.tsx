import React, { useState, useEffect, Suspense, lazy } from 'react';
import { ActivePage, BlogPost, DailyChallengeContext, ExamId, HindiKeyboardLayout } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BLOG_POSTS } from './data/blogs';
import { StorageService } from './services/storageService';
import { getPathForRoute, parseRouteFromPath, updatePageSeo } from './utils/seo';
import { trackEvent, trackPageView } from './services/analytics';
import { isUserPastedPassageId } from './utils/customPassage';
import { DAILY_COMPETITION_SESSION_KEY, getTodayDateString, parseDailyCompetition, serializeDailyCompetition } from './utils/dailyChallenge';
import { PRACTICE_SESSION_KEY, createPracticeSessionId, parsePracticeSession, serializePracticeSession } from './utils/practiceSession';
import { EXAMS_DATA } from './data/exams';

// Layout Components
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AnalyticsConsentBanner } from './components/AnalyticsConsentBanner';
import { OfflineIndicator } from './components/OfflineIndicator';

// Eager HomePage for instant initial paint; lazy-load secondary routes and modals to minimize main bundle
import { HomePage } from './pages/HomePage';

const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);

const TypingTestPage = lazy(() =>
  import('./pages/TypingTestPage').then((m) => ({ default: m.TypingTestPage }))
);
const TypingSpeedTestPage = lazy(() =>
  import('./pages/TypingSpeedTestPage').then((m) => ({ default: m.TypingSpeedTestPage }))
);
const CustomTypingTestPage = lazy(() =>
  import('./pages/CustomTypingTestPage').then((m) => ({ default: m.CustomTypingTestPage }))
);
const LearnTouchTypingPage = lazy(() =>
  import('./pages/LearnTouchTypingPage').then((m) => ({ default: m.LearnTouchTypingPage }))
);
const LessonsHubPage = lazy(() =>
  import('./pages/LessonsHubPage').then((m) => ({ default: m.LessonsHubPage }))
);
const EfficiencyTestPage = lazy(() =>
  import('./pages/EfficiencyTestPage').then((m) => ({ default: m.EfficiencyTestPage }))
);
const CpctPortalPage = lazy(() =>
  import('./pages/CpctPortalPage').then((m) => ({ default: m.CpctPortalPage }))
);
const DailyChallengePage = lazy(() =>
  import('./pages/DailyChallengePage').then((m) => ({ default: m.DailyChallengePage }))
);
const PassagesPage = lazy(() =>
  import('./pages/PassagesPage').then((m) => ({ default: m.PassagesPage }))
);
const ExamDetailPage = lazy(() =>
  import('./pages/ExamDetailPage').then((m) => ({ default: m.ExamDetailPage }))
);
const ExamsListPage = lazy(() =>
  import('./pages/ExamsListPage').then((m) => ({ default: m.ExamsListPage }))
);
const CountriesPage = lazy(() =>
  import('./pages/CountryPages').then((m) => ({ default: m.CountriesPage }))
);
const CountryPage = lazy(() =>
  import('./pages/CountryPages').then((m) => ({ default: m.CountryPage }))
);
const HindiTypingPage = lazy(() =>
  import('./pages/HindiTypingPage').then((m) => ({ default: m.HindiTypingPage }))
);
const HindiLayoutLandingPage = lazy(() =>
  import('./pages/HindiLayoutLandingPage').then((m) => ({ default: m.HindiLayoutLandingPage }))
);
const EnglishTypingPage = lazy(() =>
  import('./pages/EnglishTypingPage').then((m) => ({ default: m.EnglishTypingPage }))
);
const HindiFontConverterPage = lazy(() =>
  import('./pages/HindiFontConverterPage').then((m) => ({ default: m.HindiFontConverterPage }))
);
const PdfLibraryPage = lazy(() =>
  import('./pages/PdfLibraryPage').then((m) => ({ default: m.PdfLibraryPage }))
);
const WpmCalculatorPage = lazy(() =>
  import('./pages/WpmCalculatorPage').then((m) => ({ default: m.WpmCalculatorPage }))
);
const UserDashboardPage = lazy(() =>
  import('./pages/UserDashboardPage').then((m) => ({ default: m.UserDashboardPage }))
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const BlogPage = lazy(() =>
  import('./pages/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const BlogPostPage = lazy(() =>
  import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const AboutPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.ContactPage }))
);
const DisclaimerPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.DisclaimerPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.TermsPage }))
);
const PricingPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.PricingPage }))
);
const ReferralPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.ReferralPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.NotFoundPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
      <div className="w-8 h-8 rounded-full border-2 border-slate-300 border-t-blue-600 animate-spin" />
      <span className="text-xs font-semibold">Loading Typing Wallah...</span>
    </div>
  );
}

function AppContent() {
  const { profile, logout } = useAuth();
  const initialRoute = parseRouteFromPath(window.location.pathname);
  // Refresh par Daily Competition restore: context sessionStorage me hai,
  // sirf typing-test route par aur sirf aaj ki date par wapas aata hai.
  // Intermittent bug: kabhi-kabhi (tab restore / PWA relaunch / SW reload)
  // sessionStorage kho jata tha, tab context null hokar Hindi daily bhi
  // normal English test ban jata tha aur draft restore block ho jata tha.
  // Isliye reload par draft (localStorage) ke andar saved aaj ka daily
  // context bhi fallback hai. useState initializer: har render par naya
  // context object nahi banta, warna simulator sync effect dobara chalta tha.
  const [restoredDaily] = useState(() => {
    if (initialRoute.page !== 'typing-test') return null;
    try {
      const fromSession = parseDailyCompetition(
        window.sessionStorage.getItem(DAILY_COMPETITION_SESSION_KEY),
        getTodayDateString()
      );
      if (fromSession) return fromSession;
      const navEntry = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;
      if (navEntry?.type !== 'reload') return null;
      const draft = StorageService.getResumeDraft();
      const draftDaily = draft?.dailyChallengeContext;
      if (!draft || !draftDaily || draftDaily.date !== getTodayDateString()) return null;
      return parseDailyCompetition(
        serializeDailyCompetition(draftDaily, draft.layout),
        getTodayDateString()
      );
    } catch { return null; }
  });

  // Refresh par wahi practice exam wapas: /typing-test URL me examId
  // nahi hota, isliye bina iske reload par default CPCT khul jata tha.
  // Sirf reload par restore hota hai, fresh navigation par nahi.
  const [restoredPractice] = useState(() => {
    if (restoredDaily) return null;
    if (!['typing-test', 'practice', 'mock-tests'].includes(initialRoute.page)) return null;
    try {
      const navEntry = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;
      if (navEntry?.type !== 'reload') return null;
      return parsePracticeSession(
        window.sessionStorage.getItem(PRACTICE_SESSION_KEY),
        new Set(Object.keys(EXAMS_DATA))
      );
    } catch { return null; }
  });

  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page);
  const [selectedExamId, setSelectedExamId] = useState<ExamId>(restoredDaily?.context.examId || restoredPractice?.examId || initialRoute.examId || 'cpct');
  const [testLanguage, setTestLanguage] = useState<'english' | 'hindi'>(restoredDaily?.context.language || restoredPractice?.language || 'english');
  const [testDuration, setTestDuration] = useState<number>(restoredDaily?.context.durationSeconds || restoredPractice?.durationSeconds || 300);
  const [hindiLayout, setHindiLayout] = useState<HindiKeyboardLayout>(restoredDaily?.layout || restoredPractice?.layout || 'remington_gail');
  const [selectedPassageId, setSelectedPassageId] = useState<string | undefined>(restoredDaily?.context.passageId || restoredPractice?.passageId);
  const [dailyChallengeContext, setDailyChallengeContext] = useState<DailyChallengeContext | null>(restoredDaily?.context || null);
  const [testMode, setTestMode] = useState<'practice' | 'exam'>(restoredDaily ? 'exam' : restoredPractice?.mode || 'practice');
  const [selectedBlogPost, setSelectedBlogPost] = useState<BlogPost | null>(() => {
    if (initialRoute.blogSlug) {
      return BLOG_POSTS.find((b) => b.slug === initialRoute.blogSlug) || BLOG_POSTS[0] || null;
    }
    return null;
  });
  const [selectedCountrySlug, setSelectedCountrySlug] = useState<string>(initialRoute.countrySlug || 'india');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(Boolean(initialRoute.openAuthModal));

  // Capture ?ref= query parameter if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref');
    if (refCode && /^TW-[A-Z0-9]{4,10}$/i.test(refCode.trim())) {
      StorageService.applyFriendReferralCode(refCode.trim().toUpperCase());
    }
  }, []);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname);
      setActivePage(parsed.page);
      setIsAuthModalOpen(Boolean(parsed.openAuthModal));
      if (parsed.examId) {
        setSelectedExamId(parsed.examId);
      }
      if (parsed.blogSlug) {
        const found = BLOG_POSTS.find((b) => b.slug === parsed.blogSlug);
        if (found) setSelectedBlogPost(found);
      }
      if (parsed.countrySlug) {
        setSelectedCountrySlug(parsed.countrySlug);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync URL, SEO tags, and GA4 SPA page_view on route changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    updatePageSeo(activePage, selectedExamId, selectedBlogPost, selectedCountrySlug);

    const targetPath = getPathForRoute(activePage, selectedExamId, selectedBlogPost, selectedCountrySlug);
    const isLoginRouteOpen = window.location.pathname === '/login' && isAuthModalOpen;
    if (window.location.pathname !== targetPath && activePage !== '404' && !isLoginRouteOpen) {
      window.history.pushState({}, '', targetPath);
    }

    const trackedPath = activePage === '404' || isLoginRouteOpen ? window.location.pathname : targetPath;
    trackPageView(trackedPath, document.title);
  }, [activePage, selectedExamId, selectedBlogPost, selectedCountrySlug, isAuthModalOpen]);

  const handleNavigate = (page: ActivePage, examId?: ExamId, countrySlug?: string) => {
    if (countrySlug) {
      setSelectedCountrySlug(countrySlug);
    }
    if (examId) {
      setSelectedExamId(examId);
      trackEvent('exam_selected', {
        exam_type: examId,
        selection_source: 'navigation'
      });
    }
    if (page === 'seo-page') {
      setActivePage('exams');
      return;
    }
    if (page !== 'typing-test') {
      setDailyChallengeContext(null);
      try {
        window.sessionStorage.removeItem(DAILY_COMPETITION_SESSION_KEY);
        if (!['practice', 'mock-tests'].includes(page)) {
          window.sessionStorage.removeItem(PRACTICE_SESSION_KEY);
        }
      } catch { /* non-fatal */ }
    }
    setActivePage(page);
  };

  const handleStartTest = (
    examId?: ExamId,
    lang?: 'english' | 'hindi',
    duration?: number,
    layout?: HindiKeyboardLayout,
    passageId?: string,
    challengeContext?: DailyChallengeContext,
    mode?: 'exam' | 'practice'
  ) => {
    const isCustomPasted = isUserPastedPassageId(passageId);
    // Explicit fresh launch wins over any saved draft. Dashboard resume
    // sets tw_resume_draft right before calling this, so only mark an
    // explicit launch when that resume flag is absent.
    try {
      if (window.sessionStorage.getItem('tw_resume_draft') === '1') {
        window.sessionStorage.removeItem('tw_explicit_launch');
      } else {
        window.sessionStorage.setItem('tw_explicit_launch', '1');
      }
    } catch { /* Non-fatal */ }
    setDailyChallengeContext(challengeContext || null);
    try {
      if (challengeContext) {
        window.sessionStorage.setItem(DAILY_COMPETITION_SESSION_KEY, serializeDailyCompetition(challengeContext, layout || 'remington_gail'));
      } else {
        window.sessionStorage.removeItem(DAILY_COMPETITION_SESSION_KEY);
      }
    } catch { /* non-fatal */ }
    // Launch par chuna mode hi simulator me khule — pehle examId hote hi
    // hamesha Official Exam ho jata tha, Practice Mode select karne par bhi.
    const resolvedMode: 'exam' | 'practice' =
      isCustomPasted ? 'practice' : mode ?? (examId ? 'exam' : 'practice');
    if (examId) {
      setSelectedExamId(examId);
      setTestMode(resolvedMode);
      trackEvent('exam_selected', {
        exam_type: examId,
        typing_language: lang,
        keyboard_layout: lang === 'hindi' ? layout : lang ? 'standard' : undefined,
        test_duration: duration,
        selection_source: challengeContext ? 'daily_challenge' : 'start_test'
      });
    } else {
      setTestMode(resolvedMode);
    }
    if (lang) setTestLanguage(lang);
    if (duration) setTestDuration(duration);
    if (layout) setHindiLayout(layout);
    setSelectedPassageId(passageId);
    // Refresh par wahi exam/passage wapas aaye, default CPCT nahi.
    // Har fresh launch = nayi session id, taaki purana (completed)
    // session/draft nayi practice ko override na kare. Sirf Dashboard
    // resume usi draft ki session id apnata hai jise resume karna hai.
    try {
      const isResume = window.sessionStorage.getItem('tw_resume_draft') === '1';
      const resumeSessionId = isResume ? StorageService.getResumeDraft()?.sessionId : undefined;
      window.sessionStorage.setItem(PRACTICE_SESSION_KEY, serializePracticeSession({
        examId: examId || selectedExamId,
        language: lang || testLanguage,
        durationSeconds: duration || testDuration,
        layout: layout || hindiLayout,
        passageId,
        mode: resolvedMode,
        sessionId: resumeSessionId || createPracticeSessionId(),
        completed: false
      }));
    } catch { /* non-fatal */ }
    setActivePage('typing-test');
  };

  const handleSelectBlogPost = (post: BlogPost) => {
    setSelectedBlogPost(post);
    setActivePage('blog-post');
  };

  const isTypingSession =
    activePage === 'typing-test' ||
    activePage === 'practice' ||
    activePage === 'mock-tests';

  return (
    <div className={`min-h-screen ${isTypingSession ? 'bg-[#f7f8fc] dark:bg-[#121316]' : 'bg-slate-50 dark:bg-slate-950'} flex flex-col text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-100 dark:selection:bg-blue-900 selection:text-blue-900 dark:selection:text-blue-100 overflow-x-hidden w-full max-w-full`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Universal Navbar with Firebase Auth (hidden during authentic typing tests) */}
      {!isTypingSession && (
        <Navbar
          activePage={activePage}
          onNavigate={handleNavigate}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          user={profile}
          onUserLoginSuccess={() => {}}
          onUserLogout={logout}
        />
      )}

      {/* Main Content Router */}
      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteLoadingFallback />}>
          {activePage === 'home' && (
            <HomePage
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'typing-test' && (
            <TypingTestPage
              initialExamId={selectedExamId}
              initialLanguage={testLanguage}
              initialDuration={testDuration}
              initialLayout={hindiLayout}
              initialMode={testMode}
              initialPassageId={selectedPassageId}
              dailyChallengeContext={dailyChallengeContext}
              onClearDailyChallengeContext={() => { setDailyChallengeContext(null); try { window.sessionStorage.removeItem(DAILY_COMPETITION_SESSION_KEY); } catch { /* non-fatal */ } }}
              showGuideSection={true}
              user={profile}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'typing-speed-test' && (
            <TypingSpeedTestPage onNavigate={handleNavigate} />
          )}

          {activePage === 'custom-typing-test' && (
            <CustomTypingTestPage
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'touch-typing' && (
            <LearnTouchTypingPage
              onStartExam={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'lessons' && (
            <LessonsHubPage onNavigate={handleNavigate} />
          )}

          {activePage === 'efficiency-test' && <EfficiencyTestPage onNavigate={handleNavigate} />}

          {(activePage === 'cpct' || activePage === 'cpct-portal') && (
            <CpctPortalPage
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'daily-challenge' && (
            <DailyChallengePage
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'passages' && (
            <PassagesPage
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {(activePage === 'practice' || activePage === 'mock-tests') && (
            <TypingTestPage
              initialExamId={selectedExamId}
              initialLanguage={testLanguage}
              initialDuration={testDuration}
              initialLayout={hindiLayout}
              initialMode={activePage === 'mock-tests' ? 'exam' : 'practice'}
              initialPassageId={selectedPassageId}
              user={profile}
              onNavigate={handleNavigate}
            />
          )}

          {(activePage === 'exams' || activePage === 'seo-page') && (
            <ExamsListPage
              onStartTest={(eId, lang, dur) => handleStartTest(eId, lang, dur)}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'countries' && (
            <CountriesPage
              onStartTest={(eId, lang, dur) => handleStartTest(eId, lang, dur)}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'country' && (
            <CountryPage
              slug={selectedCountrySlug}
              onStartTest={(eId, lang, dur) => handleStartTest(eId, lang, dur)}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'exam-detail' && (
            <ExamDetailPage
              examId={selectedExamId}
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'hindi-typing' && (
            <HindiTypingPage
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'remington-gail-typing' && (
            <HindiLayoutLandingPage
              layout="remington_gail"
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'remington-cbi-typing' && (
            <HindiLayoutLandingPage
              layout="remington_cbi"
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'inscript-typing' && (
            <HindiLayoutLandingPage
              layout="inscript"
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'english-typing' && (
            <EnglishTypingPage
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'font-converter' && (
            <HindiFontConverterPage
              onNavigate={handleNavigate}
              onStartTest={handleStartTest}
            />
          )}

          {activePage === 'pdf-library' && <PdfLibraryPage onNavigate={handleNavigate} />}
        {activePage === 'wpm-calculator' && (
            <WpmCalculatorPage
              onNavigate={handleNavigate}
              onStartTest={handleStartTest}
            />
          )}

          {activePage === 'dashboard' && (
            <UserDashboardPage
              user={profile}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              onUserLogout={logout}
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'leaderboard' && (
            <LeaderboardPage
              user={profile}
              onStartTest={handleStartTest}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'pricing' && (
            <PricingPage onNavigate={handleNavigate} />
          )}

          {activePage === 'referrals' && (
            <ReferralPage onNavigate={handleNavigate} />
          )}

          {activePage === 'blog' && (
            <BlogPage
              onSelectPost={handleSelectBlogPost}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'blog-post' && selectedBlogPost && (
            <BlogPostPage
              post={selectedBlogPost}
              onBack={() => setActivePage('blog')}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'admin' && (
            <AdminPage onNavigate={handleNavigate} />
          )}

          {/* Static & Legal Pages */}
          {activePage === 'about' && <AboutPage onNavigate={handleNavigate} />}
          {activePage === 'contact' && <ContactPage onNavigate={handleNavigate} />}
          {activePage === 'disclaimer' && <DisclaimerPage onNavigate={handleNavigate} />}
          {activePage === 'privacy' && <PrivacyPolicyPage onNavigate={handleNavigate} />}
          {activePage === 'terms' && <TermsPage onNavigate={handleNavigate} />}
          {activePage === '404' && <NotFoundPage onNavigate={handleNavigate} />}
        </Suspense>
      </main>

      {/* Universal Footer with Trust Disclaimer (hidden during typing test sessions) */}
      {!isTypingSession && (
        <div className="pb-[calc(60px+env(safe-area-inset-bottom))] min-[851px]:pb-0">
          <Footer onNavigate={handleNavigate} />
        </div>
      )}

      {/* Mobile Bottom Navigation (hidden during active typing sessions) */}
      {!isTypingSession && (
        <MobileBottomNav
          activePage={activePage}
          onNavigate={handleNavigate}
          isLoggedIn={profile.isLoggedIn}
        />
      )}

      {/* Opt-in GA4 Consent Banner (production domain only, hidden during active typing sessions) */}
      <AnalyticsConsentBanner onNavigate={handleNavigate} hidden={isTypingSession} />

      {/* Offline Practice Connectivity Notice */}
      <OfflineIndicator />

      {/* Lazy-loaded Auth Modal */}
      {isAuthModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => {
              setIsAuthModalOpen(false);
              if (window.location.pathname === '/login') {
                window.history.replaceState({}, '', '/');
              }
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
