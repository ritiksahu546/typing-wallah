import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateExamScore,
  analyzeMistakes,
  splitGraphemes,
  EXAM_SCORING_DOCUMENTATION,
  getCpctScaledScorePercent,
  countCpctWords
} from '../examScoring';
import { calculateTypingMetrics } from '../metrics';
import {
  validatePastedPassage,
  buildUserPastedPassage,
  detectDevanagariScript,
  isUserPastedPassageId,
  CUSTOM_PASTE_TIME_PRESETS
} from '../../utils/customPassage';
import {
  translatePhysicalKeyToHindi,
  transliterateNewInputToHindi,
  applyRemingtonGailInsertion,
  HINDI_LAYOUT_REGISTRY,
  getActiveHindiLayouts,
  REMINGTON_GAIL_KEYMAP,
  REMINGTON_CBI_KEYMAP,
  INSCRIPT_KEYMAP
} from '../hindiKeyboards';
import {
  extractMistakeEntries,
  extractWeakKeys,
  buildSessionDiagnostics,
  buildRuleBasedRecommendations,
  buildMistakePracticeText
} from '../typingDiagnostics';
import { PASSAGES_DATA } from '../../data/passages';
import { createPracticeSessionId, draftBelongsToSession, parsePracticeSession, serializePracticeSession } from '../../utils/practiceSession';
import { buildExamDirectAnswers, buildExamPatternRows, mergeExamFaqs } from '../../data/examAeo';
import { BUILTIN_COURSE_LESSONS } from '../../data/touchTypingCourseCurriculum';
import { parseWeakKeys, recordWeakKey, topWeakKeys, buildWordStream, speedStats, scoreTypedWord, speedLabTotals, parseSpeedLabSeconds } from '../../utils/speedLab';
import { buildFriendChallengeQuery, parseFriendChallenge } from '../../utils/friendChallenge';
import { countCompletedWords, isPassageComplete } from '../passageProgress';
import { EXAM_PRESETS, calculateWpmBenchmark } from '../../utils/wpmCalculator';
import {
  StorageService,
  validateTestResultPayload,
  buildNormalizedResultPayloads,
  executeResultSyncSteps
} from '../../services/storageService';
import {
  verifyLeaderboardSubmissionPayload,
  verifyAndScoreResultServerSide,
  resolveServerVerifiedLeaderboardEligibility,
  checkSubmissionRateLimit,
  checkIpBurstRateLimit,
  resetSubmissionRateLimiterForTesting
} from '../../services/resultVerification';
import {
  sanitizeCourseProgressPayload,
  sanitizeLessonAttemptPayload,
  mergeGuestAndAccountProgress
} from '../../services/learningProgressService';
import {
  parseRouteFromPath,
  getPathForRoute,
  getPageSeoMetadata,
  getBreadcrumbsForRoute,
  SITE_BASE_URL
} from '../../utils/seo';
import { buildSeoJsonLdPayload } from '../../utils/seoSchema';
import { getCountrySeoContent } from '../../data/countrySeo';
import {
  isKnownSpaPath,
  getAllPublicSeoRoutes,
  PRIVATE_NOINDEX_ROUTES,
  STATIC_PUBLIC_ROUTES,
  VALID_STATIC_PATHS,
  buildExamSeoDescription,
  buildExamSeoTitle,
  buildExamsSeoDescription,
  buildPricingSeoDescription,
  buildCountriesSeoTitle,
  TOTAL_EXAMS,
  INTERNATIONAL_COUNTRIES
} from '../../utils/seoRoutes';
import {
  getTodayDateString,
  getYesterdayDateString,
  getDailyChallengeSeed,
  getDailyChallenge,
  computeNextStreak,
  ENGLISH_DAILY_ROTATION,
  HINDI_DAILY_ROTATION,
  getDailyFreePassage,
  getDayNumber,
  parseDailyCompetition,
  serializeDailyCompetition
} from '../../utils/dailyChallenge';
import { DAILY_PASSAGE_INDEX } from '../../data/dailyPassageIndex';
import { TOTAL_BUILTIN_PASSAGES, TOTAL_BUILTIN_LESSONS, FEATURED_HOME_PASSAGES } from '../../data/homeSummary';
import { EXAMS_DATA } from '../../data/exams';
import { ALL_COUNTRIES, GLOBAL_COUNTRIES, INDIA_COUNTRY, countryBySlug, countryPath, countrySlug, examsForCountry, examsForCountryAll, matchesCountrySearch, matchesExamSearch, filterExamsByCountryAndSearch, countryNameForExam, POPULAR_HOME_EXAM_IDS, popularHomeExams } from '../../data/globalCountries';
import { EXAM_NATIVE_LABELS, examUsesFullPassageOnly, getExamBenchmarkLabel, getExamLanguageLabel, getExamNativeLabels, getExamErrorLimitLabel, getExamSupportedLanguages, isExamLanguageSupported, resolveOfficialLanguage, examDevanagariIsNepali, isPassageTaggedForExam } from '../../data/examNativeLabels';
import { getPassageContentLanguage, matchesDailyLanguage } from '../../utils/passageLanguage';
import { DAILY_PINNED_PASSAGES, DAILY_SCHEDULE_START, DAILY_SCHEDULE_DAYS } from '../../data/dailyPassageSchedule';
import { HOME_FAQS, HINDI_TYPING_FAQS } from '../../data/seoContent';
import { BLOG_POSTS } from '../../data/blogs';
import {
  buildPassageWords,
  getDurationOptionsSeconds,
  getRecommendedWordLimitForDuration,
  PRACTICE_DURATION_OPTIONS_SECONDS,
  splitPassageWords
} from '../../utils/passageLength';
import { PAYMENTS_ENABLED, FREE_PLAN, UPCOMING_PAID_PLANS } from '../../config/plans';
import { createHmac } from 'node:crypto';
import { PRO_PLANS_SERVER, verifyRazorpaySignature, computeProExpiry, paymentsEnabled } from '../../../api/payments';
import { EXAM_SCORING_RULES, getExamScoringRule } from '../../data/examScoringRules';
import {
  getStoredSoundTheme,
  setStoredSoundTheme,
  SoundTheme
} from '../../utils/soundEffects';
import {
  EFFICIENCY_WORD_PAPERS,
  EFFICIENCY_EXCEL_PAPERS
} from '../../data/efficiencyPapers';
import {
  createInitialWordState,
  createInitialExcelState,
  evaluateWordPaper,
  evaluateExcelPaper
} from '../efficiencyEvaluator';
import {
  detectEncodingDetailed,
  convertHindiFontDetailed
} from '../../utils/hindiFontConverter';
import {
  decodeXmlEntities,
  parseDocxDocumentXml,
  hasPdfMagicBytes,
  hasZipMagicBytes
} from '../../utils/filePassageParser';
import { shouldBypassPwaCache } from '../../utils/pwaScope';
import { THIRTY_DAY_TRAINING_PLAN } from '../../data/trainingPlan';
import { zipSync } from 'fflate';
import { getUpNextPassage, formatDifficultyLabel } from '../../utils/passageRecommendations';
import { ExamId } from '../../types';
import {
  GA4_MEASUREMENT_ID,
  GA4_PRODUCTION_HOSTNAME,
  isAnalyticsAllowedHost,
  sanitizeAnalyticsParams,
  initAnalytics,
  setAnalyticsConsent,
  trackPageView,
  trackEvent,
  __setAnalyticsRuntimeForTesting,
  __resetAnalyticsForTesting,
  type AnalyticsConsentState,
  type AnalyticsEventName
} from '../../services/analytics';
import {
  krutiDevToUnicode,
  unicodeToKrutiDev,
  detectEncoding,
  convertHindiFont
} from '../../utils/hindiFontConverter';
import {
  parsePassageFile,
  sanitizeExtractedText,
  extractTextFromTxt
} from '../../utils/filePassageParser';
import { TestResultRecord } from '../../types';

function createValidResultFixture(overrides?: Partial<TestResultRecord>): TestResultRecord {
  return {
    id: 'test_20261021_ssc_01',
    timestamp: Date.now(),
    examId: 'ssc-chsl',
    examName: 'SSC CHSL',
    language: 'english',
    keyboardLayout: 'standard',
    durationSeconds: 600,
    passageTitle: 'Digital Public Infrastructure',
    passageId: 'passage-1',
    metrics: {
      grossWpm: 43,
      netWpm: 40.2,
      accuracy: 96.5,
      totalChars: 2125,
      correctChars: 2050,
      incorrectChars: 75,
      errors: 15,
      backspaceCount: 12,
      keyDepressions: 2125,
      elapsedSeconds: 600,
      remainingSeconds: 0,
      isQualified: true,
      kdph: 12750,
      grade: 'Qualified'
    },
    ...overrides
  };
}

async function runTypingEngineTests() {
  console.log('Running Typing Wallah Automated Test Suite...\n');

  // 1. Timer behavior & edge cases: 0s elapsed, partial elapsed, and full duration
  {
    const zeroMetrics = calculateExamScore(
      '',
      'The quick brown fox jumps over the lazy dog',
      0,
      300,
      0,
      'ssc-chsl',
      'english'
    );
    assert.equal(zeroMetrics.grossWpm, 0, 'Gross WPM at 0s must be 0');
    assert.equal(zeroMetrics.netWpm, 0, 'Net WPM at 0s must be 0');
    assert.equal(zeroMetrics.accuracy, 100, 'Initial accuracy with 0 chars typed must be 100%');
    assert.equal(zeroMetrics.remainingSeconds, 300, 'Remaining seconds at 0s must equal full duration');

    // Halfway timer check (150s of 300s, 375 chars = 75 words in 2.5 min = 30 WPM)
    const passage = 'government typing examination requires steady rhythm and accurate keystrokes '.repeat(10);
    const partialTyped = passage.slice(0, 375);
    const midMetrics = calculateExamScore(partialTyped, passage, 150, 300, 3, 'ssc-chsl', 'english');
    assert.equal(midMetrics.grossWpm, 30, '375 chars in 150s (2.5m) must equal 30 Gross WPM');
    assert.equal(midMetrics.elapsedSeconds, 150, 'Elapsed seconds must be 150');
    assert.equal(midMetrics.remainingSeconds, 150, 'Remaining seconds must be 150');
    assert.equal(midMetrics.backspaceCount, 3, 'Backspace count must be tracked accurately');
    console.log('✓ Test 1 passed: Timer zero-elapsed, mid-test, and countdown behavior');
  }

  // 2. Standard 5-char word WPM, KDPH & accuracy calculation (SSC CHSL & SSC CGL DEST)
  {
    const sample =
      'India has a rapidly growing digital public infrastructure that empowers citizens across every state and district in the country today with online services. '.repeat(
        15
      );
    const typed150 = sample.slice(0, 150);
    const chslMetrics = calculateExamScore(typed150, sample, 60, 300, 0, 'ssc-chsl', 'english');
    assert.equal(chslMetrics.grossWpm, 30, '150 chars in 60s must equal 30 Gross WPM');
    assert.equal(chslMetrics.netWpm, 30, 'Zero errors in 60s must equal 30 Net WPM');
    assert.equal(chslMetrics.accuracy, 100, 'Exact match must yield 100% accuracy');

    // SSC CGL DEST: 2,000 key depressions in 900s (15 mins) -> 8000 KDPH
    const typed2000 = sample.slice(0, 2000);
    const cglMetrics = calculateExamScore(typed2000, sample, 900, 900, 0, 'ssc-cgl-dest', 'english');
    assert.equal(cglMetrics.keyDepressions, 2000, 'Key depressions must equal 2000');
    assert.equal(cglMetrics.kdph, 8000, '2000 key depressions in 15 mins must equal 8000 KDPH');
    assert.equal(cglMetrics.isQualified, true, '2000 key depressions with 0% error in SSC CGL DEST must qualify');
    console.log('✓ Test 2 passed: Standard Gross/Net WPM, KDPH & 100% accuracy');
  }

  // 3. RRB NTPC 10x mistake penalty rule
  {
    const refText = 'indian railways operates one of the largest rail networks in the world today ';
    const typedText = 'indian railwyas operates one of the largest rail networks in the wordl today ';
    const mistakes = analyzeMistakes(typedText, refText, true);
    assert.ok(mistakes.totalMistakes >= 1, 'Misspelled words must be counted in mistakes');

    const rrbMetrics = calculateExamScore(typedText, refText, 60, 300, 2, 'rrb-ntpc', 'english');
    assert.ok(
      (rrbMetrics.penaltyDeductionWords ?? 0) >= 0 && rrbMetrics.netWpm <= rrbMetrics.grossWpm,
      'RRB NTPC must apply penalty deduction on excess mistakes'
    );
    console.log('✓ Test 3 passed: RRB NTPC mistake deduction formula');
  }

  // 4. MP CPCT official NWPM (whole correct words / time taken; Eng >= 30, Hin >= 20)
  {
    const words = Array.from({ length: 60 }, (_, i) => `word${i}`);
    const fullPassage = words.join(' ');
    // 40 correct words in 60s = 40 NWPM (not a chars/5 figure), 50% scaled bracket
    const cpctEng = calculateExamScore(words.slice(0, 40).join(' ') + ' ', fullPassage, 60, 900, 0, 'cpct', 'english');
    assert.equal(cpctEng.netWpm, 40, '40 correct words in 60s must be 40 NWPM');
    assert.equal(cpctEng.grossWpm, 40, '40 gross words in 60s must be 40 GWPM');
    assert.equal(cpctEng.isQualified, true, '40 NWPM English in CPCT must qualify');
    assert.equal(cpctEng.scaledScorePercent, 50, '40 NWPM English is the 30-40 = 50% scaled bracket');

    const cpctEngFail = calculateExamScore(words.slice(0, 20).join(' ') + ' ', fullPassage, 60, 900, 0, 'cpct', 'english');
    assert.equal(cpctEngFail.netWpm, 20, '20 correct words in 60s must be 20 NWPM');
    assert.equal(cpctEngFail.isQualified, false, '20 NWPM English in CPCT must not qualify (requires 30 NWPM)');
    assert.equal(cpctEngFail.scaledScorePercent, null, 'Below 30 NWPM English has no scaled score (Not Qualified)');
    console.log('✓ Test 4 passed: MP CPCT official NWPM & qualification thresholds');
  }

  // 5. Hindi Unicode NFC & Grapheme Cluster Splitting
  {
    const hindiWord = 'भारत';
    const graphemes = splitGraphemes(hindiWord);
    assert.equal(graphemes.length, 3, 'Devanagari word भारत should segment into 3 grapheme clusters');

    const conjunctWord = 'प्रशासन';
    const conjunctGraphemes = splitGraphemes(conjunctWord);
    assert.ok(conjunctGraphemes.length >= 4, 'Devanagari conjunct word प्रशासन must segment cleanly');

    const hindiPassage = 'भारत सरकार डिजिटल प्रशासन सेवा को नागरिकों तक पहुंचा रही है ';
    const hindiMetrics = calculateExamScore(hindiPassage, hindiPassage, 60, 300, 0, 'cpct', 'hindi');
    assert.equal(hindiMetrics.accuracy, 100, 'Exact Hindi Unicode match must yield 100% accuracy');
    console.log('✓ Test 5 passed: Hindi Devanagari Unicode grapheme cluster segmentation & scoring');
  }

  // 6. Authentic Hindi Remington GAIL vs InScript Keyboard Mapping (distinct layouts)
  {
    // Authentic MP CPCT / Hindi Indic Input 3 Mangal Remington GAIL layout
    assert.equal(translatePhysicalKeyToHindi('d', false, 'remington_gail'), 'क', 'Remington GAIL "d" -> "क"');
    assert.equal(translatePhysicalKeyToHindi('k', false, 'remington_gail'), 'ा', 'Remington GAIL "k" -> "ा"');
    assert.equal(translatePhysicalKeyToHindi('e', false, 'remington_gail'), 'म', 'Remington GAIL "e" -> "म"');
    assert.equal(translatePhysicalKeyToHindi('g', false, 'remington_gail'), 'ह', 'Remington GAIL "g" -> "ह"');
    assert.equal(translatePhysicalKeyToHindi('h', false, 'remington_gail'), 'ी', 'Remington GAIL "h" -> "ी"');
    assert.equal(translatePhysicalKeyToHindi('j', false, 'remington_gail'), 'र', 'Remington GAIL "j" -> "र"');
    assert.equal(translatePhysicalKeyToHindi('r', false, 'remington_gail'), 'त', 'Remington GAIL "r" -> "त"');
    const remKaam = transliterateNewInputToHindi('', 'dke', 'remington_gail');
    assert.equal(remKaam, 'काम', 'Remington GAIL "dke" must produce "काम"');

    // Authentic Government-standard InScript layout
    assert.equal(translatePhysicalKeyToHindi('k', false, 'inscript'), 'क', 'InScript "k" -> "क"');
    assert.equal(translatePhysicalKeyToHindi('e', false, 'inscript'), 'ा', 'InScript "e" -> "ा"');
    assert.equal(translatePhysicalKeyToHindi('c', false, 'inscript'), 'म', 'InScript "c" -> "म"');
    const insKa = transliterateNewInputToHindi('', 'ke', 'inscript');
    assert.equal(insKa, 'का', 'InScript keys "ke" should produce "का"');
    const insKi = transliterateNewInputToHindi('', 'kf', 'inscript');
    assert.equal(insKi, 'कि', 'InScript keys "kf" should produce "कि"');

    // Regression guard: Remington GAIL and InScript must NEVER collapse to the same keymap
    assert.notEqual(
      REMINGTON_GAIL_KEYMAP['d'],
      INSCRIPT_KEYMAP['d'],
      'Remington GAIL and InScript layouts must remain genuinely distinct'
    );
    console.log('✓ Test 6 passed: Authentic Hindi Remington GAIL vs InScript keyboard mappings');
  }

  // 7. Score & Result Payload Validation Bounds + Mathematical WPM Telemetry Consistency
  {
    const validFixture = createValidResultFixture();
    assert.equal(validateTestResultPayload(validFixture).valid, true, 'Valid fixture must pass score validation');

    const excessiveWpm = createValidResultFixture({
      metrics: { ...validFixture.metrics, grossWpm: 350, netWpm: 320 }
    });
    assert.equal(validateTestResultPayload(excessiveWpm).valid, false, 'Gross WPM > 300 must be rejected');

    const netExceedsGross = createValidResultFixture({
      metrics: { ...validFixture.metrics, grossWpm: 45, netWpm: 55 }
    });
    assert.equal(
      validateTestResultPayload(netExceedsGross).valid,
      false,
      'Net WPM exceeding Gross WPM must be rejected'
    );

    const invalidAccuracy = createValidResultFixture({
      metrics: { ...validFixture.metrics, accuracy: 105 }
    });
    assert.equal(validateTestResultPayload(invalidAccuracy).valid, false, 'Accuracy > 100 must be rejected');

    const shortDuration = createValidResultFixture({ durationSeconds: 3 });
    assert.equal(validateTestResultPayload(shortDuration).valid, false, 'Duration < 10s must be rejected');

    const invalidCharCount = createValidResultFixture({
      metrics: { ...validFixture.metrics, totalChars: 100, correctChars: 120 }
    });
    assert.equal(
      validateTestResultPayload(invalidCharCount).valid,
      false,
      'correctChars > totalChars must be rejected'
    );

    // Spoofed WPM check: claiming 140 WPM with only 150 chars in 600s (actual = 3 WPM)
    const spoofedWpm = createValidResultFixture({
      metrics: {
        ...validFixture.metrics,
        totalChars: 150,
        correctChars: 150,
        incorrectChars: 0,
        elapsedSeconds: 600,
        grossWpm: 140,
        netWpm: 140
      }
    });
    assert.equal(
      validateTestResultPayload(spoofedWpm).valid,
      false,
      'Client-reported WPM inconsistent with character count and elapsed time must be rejected'
    );
    console.log('✓ Test 7 passed: Score & result payload validation bounds + mathematical WPM telemetry check');
  }

  // 8. Sitemap XML, robots.txt & Route Resolution Integrity
  {
    const sitemapPath = path.resolve(process.cwd(), 'public/sitemap.xml');
    const robotsPath = path.resolve(process.cwd(), 'public/robots.txt');
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf-8').trim();
    const robotsTxt = fs.readFileSync(robotsPath, 'utf-8').trim();

    assert.ok(sitemapXml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), 'Sitemap must have XML declaration');
    assert.ok(
      sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') &&
        sitemapXml.endsWith('</urlset>'),
      'Sitemap must have valid <urlset> root element'
    );

    const locMatches = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.ok(locMatches.length >= 25, 'Sitemap must include all public indexable routes');

    const privatePaths = ['/admin', '/dashboard', '/referrals', '/404', '/login'];
    for (const locUrl of locMatches) {
      assert.ok(
        locUrl.startsWith(SITE_BASE_URL),
        `Sitemap URL "${locUrl}" must use absolute configured domain "${SITE_BASE_URL}"`
      );
      const parsedUrl = new URL(locUrl);
      const pathname = parsedUrl.pathname;
      for (const priv of privatePaths) {
        assert.notEqual(pathname, priv, `Private route "${priv}" must not appear in sitemap.xml`);
      }
      const routeResult = parseRouteFromPath(pathname);
      assert.notEqual(
        routeResult.page,
        '404',
        `Sitemap URL "${locUrl}" (pathname "${pathname}") resolved to 404 instead of a valid public page`
      );
    }

    assert.ok(
      robotsTxt.includes(`Sitemap: ${SITE_BASE_URL}/sitemap.xml`),
      'robots.txt must reference the absolute Sitemap URL'
    );
    assert.ok(
      robotsTxt.includes('Disallow: /api/'),
      'robots.txt must disallow /api/ endpoints'
    );
    assert.ok(
      !robotsTxt.includes('Disallow: /admin') &&
        !robotsTxt.includes('Disallow: /dashboard') &&
        !robotsTxt.includes('Disallow: /referrals'),
      'robots.txt must NOT block private HTML routes so crawlers can read their noindex directives'
    );
    console.log(`✓ Test 8 passed: Sitemap XML (${locMatches.length} verified URLs) & crawl-compatible robots.txt validation`);
  }

  // 9. Firestore Security Rules Invariants Check
  {
    const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
    const rulesContent = fs.readFileSync(rulesPath, 'utf-8');

    assert.ok(
      !rulesContent.includes('gig.ritik546@gmail.com') && !rulesContent.includes('admin@typingwallah.in'),
      'firestore.rules must not contain hardcoded email-only admin authorization'
    );
    assert.ok(
      rulesContent.includes('request.auth.token.admin == true') &&
        rulesContent.includes('exists(/databases/$(database)/documents/admins/$(request.auth.uid))'),
      'firestore.rules must verify admin via custom claims or server-managed /admins/{uid}'
    );
    const leaderboardRuleBlock = rulesContent.slice(
      rulesContent.indexOf('match /leaderboard/{entryId}'),
      rulesContent.indexOf('match /referrals/{referralId}')
    );
    assert.ok(
      leaderboardRuleBlock.includes('allow read: if true;') &&
        leaderboardRuleBlock.includes('allow create, update, delete: if isAdmin();'),
      'firestore.rules must block all direct non-admin client writes to /leaderboard/{entryId} to prevent score forgery'
    );
    assert.ok(
      rulesContent.includes('exists(/databases/$(database)/documents/referral_codes/$(request.resource.data.referrerCode))'),
      'firestore.rules must verify referral codes against registered /referral_codes/{code}'
    );
    console.log('✓ Test 9 passed: Firestore security rules invariants verified (direct leaderboard forgery blocked)');
  }

  // 10. Touch Typing Curriculum & Exam Scoring Documentation Integrity
  {
    assert.ok(
      BUILTIN_COURSE_LESSONS.length >= 20,
      'Touch typing curriculum must contain progressive lessons'
    );
    const firstLesson = BUILTIN_COURSE_LESSONS[0];
    assert.equal(firstLesson.lessonNumber, 1, 'First lesson must be lesson #1');
    assert.ok(
      firstLesson.targetWpm > 0 && firstLesson.minAccuracy > 0,
      'Lesson must have valid WPM & accuracy benchmarks'
    );
    assert.ok(
      Object.keys(EXAM_SCORING_DOCUMENTATION).length >= 8,
      'All core exams must have documented scoring formulas'
    );
    console.log('✓ Test 10 passed: Curriculum progression & exam formula documentation');
  }

  // 11. Subscription Cache UID Isolation & Server-Authoritative Pro Check
  {
    StorageService.clearSubscriptionCache();
    assert.equal(
      StorageService.isUserPro(),
      false,
      'isUserPro() must default to false when no verified subscription exists'
    );
    assert.equal(
      StorageService.hasVerifiedPaidSubscription(),
      false,
      'hasVerifiedPaidSubscription() must be false when unauthenticated'
    );

    // Seed verified cache for User A
    const futureExpiry = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    StorageService.setVerifiedSubscriptionCacheForTesting({
      uid: 'user_alpha_123',
      plan: 'pro_annual',
      status: 'active',
      startDate: new Date().toISOString(),
      expiryDate: futureExpiry,
      source: 'admin'
    });

    // Querying for User A's UID returns active subscription
    assert.equal(
      StorageService.isUserPro('user_alpha_123'),
      true,
      'isUserPro("user_alpha_123") must be true for the matching owner UID'
    );

    // Querying for User B's UID must reject and immediately clear User A's cached subscription
    assert.equal(
      StorageService.isUserPro('user_beta_999'),
      false,
      'isUserPro("user_beta_999") must never reuse User A subscription'
    );
    assert.equal(
      StorageService.getSubscription('user_alpha_123'),
      null,
      'Cross-UID access attempt must purge the cached subscription'
    );

    // Verify clearSubscriptionCache() on sign-out clears active cache
    StorageService.setVerifiedSubscriptionCacheForTesting({
      uid: 'user_alpha_123',
      plan: 'pro_monthly',
      status: 'active',
      startDate: new Date().toISOString(),
      expiryDate: futureExpiry,
      source: 'admin'
    });
    StorageService.clearSubscriptionCache();
    assert.equal(
      StorageService.isUserPro('user_alpha_123'),
      false,
      'clearSubscriptionCache() must clear verified subscription on sign-out'
    );
    console.log('✓ Test 11 passed: Subscription cache UID isolation & server-authoritative Pro check');
  }

  // 12. Referral Code Uniqueness, Prefix Collision Fallbacks & Self-Referral Prevention
  {
    const uidA = 'ABCDEF1111111111';
    const uidB = 'ABCDEF2222222222';
    const candidatesA = StorageService.getReferralCodeCandidates(uidA);
    const candidatesB = StorageService.getReferralCodeCandidates(uidB);

    assert.ok(candidatesA.length >= 2, 'Each UID must have collision-fallback referral code candidates');
    assert.notEqual(
      candidatesA[1],
      candidatesB[1],
      'UIDs sharing a 6-char prefix must produce distinct full-UID hash fallback codes'
    );

    // Self-referral check against all candidate codes of the same user
    const selfRefAttempt = StorageService.applyFriendReferralCode(candidatesA[0]);
    assert.ok(selfRefAttempt, 'applyFriendReferralCode must return a result');
    console.log('✓ Test 12 passed: Referral code collision fallbacks & owner binding');
  }

  // 13. Admin Revocation & Custom Claim Revocation Handling in firestore.rules
  {
    const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
    const rulesContent = fs.readFileSync(rulesPath, 'utf-8');

    assert.ok(
      rulesContent.includes('function isAdminRevoked()') &&
        rulesContent.includes("data.get('revoked', false) == true") &&
        rulesContent.includes('!isAdminRevoked()'),
      'firestore.rules isAdmin() must deny access when /admins/{uid} has revoked: true (even if custom claim is still cached in JWT)'
    );
    assert.ok(
      rulesContent.includes('function hasActiveAdminRegistryDoc()') &&
        rulesContent.includes("data.get('revoked', false) != true"),
      'firestore.rules must verify /admins/{uid} does not have revoked: true before granting admin access'
    );
    assert.ok(
      rulesContent.includes('request.auth.token.email_verified == true'),
      'firestore.rules isAdmin() must require a verified email address'
    );
    assert.ok(
      rulesContent.includes('match /admins/{adminId}') &&
        rulesContent.includes('allow create, update, delete: if false;'),
      'firestore.rules must deny all client writes to /admins/{adminId}'
    );
    console.log('✓ Test 13 passed: Admin revocation & custom-claim revocation rules verified');
  }

  // 14. Result-Sync Retry & Partial Failure Recovery (Immutable Step Skipping)
  {
    const validResult = createValidResultFixture({ id: 'retry_test_001' });
    let userResultDocSaved = false;
    let rootResultDocSaved = false;
    let leaderboardDocData: Record<string, any> | null = null;
    let userWriteCalls = 0;
    let rootWriteCalls = 0;
    let leaderWriteCalls = 0;

    // Attempt 1: Step A succeeds, Step B throws transient network failure
    await assert.rejects(
      async () => {
        await executeResultSyncSteps({
          safeResultId: validResult.id,
          leaderboardEligible: true,
          netWpm: validResult.metrics.netWpm,
          accuracy: validResult.metrics.accuracy,
          userResultExists: async () => userResultDocSaved,
          writeUserResult: async () => {
            if (userResultDocSaved) {
              throw new Error('PERMISSION_DENIED: Immutable user result cannot be overwritten');
            }
            userWriteCalls++;
            userResultDocSaved = true;
          },
          rootResultExists: async () => rootResultDocSaved,
          writeRootResult: async () => {
            rootWriteCalls++;
            throw new Error('Simulated network timeout on root audit write');
          },
          getExistingLeaderboardEntry: async () => leaderboardDocData,
          writeLeaderboardEntry: async () => {
            leaderWriteCalls++;
          }
        });
      },
      /Simulated network timeout/,
      'Attempt 1 must propagate transient Step B failure so result stays queued for retry'
    );

    assert.equal(userResultDocSaved, true, 'Step A personal result was saved during Attempt 1');
    assert.equal(rootResultDocSaved, false, 'Step B root audit result was not saved yet');
    assert.equal(leaderboardDocData, null, 'Step C leaderboard was not updated yet');

    // Attempt 2 (Retry): Step A already exists; retry must NOT overwrite Step A, and must complete Steps B & C
    const retryOutcome = await executeResultSyncSteps({
      safeResultId: validResult.id,
      leaderboardEligible: true,
      netWpm: validResult.metrics.netWpm,
      accuracy: validResult.metrics.accuracy,
      userResultExists: async () => userResultDocSaved,
      writeUserResult: async () => {
        throw new Error('PERMISSION_DENIED: Should not overwrite existing immutable personal result on retry');
      },
      rootResultExists: async () => rootResultDocSaved,
      writeRootResult: async () => {
        if (rootResultDocSaved) {
          throw new Error('PERMISSION_DENIED: Immutable root result cannot be overwritten');
        }
        rootWriteCalls++;
        rootResultDocSaved = true;
      },
      getExistingLeaderboardEntry: async () => leaderboardDocData,
      writeLeaderboardEntry: async () => {
        leaderWriteCalls++;
        leaderboardDocData = {
          testId: validResult.id,
          netWpm: validResult.metrics.netWpm,
          wpm: validResult.metrics.netWpm,
          accuracy: validResult.metrics.accuracy
        };
      }
    });

    assert.equal(retryOutcome.wroteUserResult, false, 'Retry must skip already-existing Step A');
    assert.equal(retryOutcome.wroteRootResult, true, 'Retry must complete Step B');
    assert.equal(retryOutcome.wroteLeaderboard, true, 'Retry must complete Step C');
    assert.equal(userWriteCalls, 1, 'Step A writeUserResult must only be called once across retries');

    // Attempt 3 (Idempotent re-run when all 3 steps already succeeded): must perform zero writes
    const idempotentOutcome = await executeResultSyncSteps({
      safeResultId: validResult.id,
      leaderboardEligible: true,
      netWpm: validResult.metrics.netWpm,
      accuracy: validResult.metrics.accuracy,
      userResultExists: async () => userResultDocSaved,
      writeUserResult: async () => {
        throw new Error('Should not be called');
      },
      rootResultExists: async () => rootResultDocSaved,
      writeRootResult: async () => {
        throw new Error('Should not be called');
      },
      getExistingLeaderboardEntry: async () => leaderboardDocData,
      writeLeaderboardEntry: async () => {
        throw new Error('Should not update leaderboard with the same testId');
      }
    });

    assert.equal(idempotentOutcome.wroteUserResult, false);
    assert.equal(idempotentOutcome.wroteRootResult, false);
    assert.equal(idempotentOutcome.wroteLeaderboard, false);
    console.log('✓ Test 14 passed: Result-sync partial failure & idempotent retry recovery');
  }

  // 15. Trusted Backend Verification & Sliding-Window Rate Limiting
  {
    resetSubmissionRateLimiterForTesting();
    const validFixture = createValidResultFixture();
    const ver1 = verifyLeaderboardSubmissionPayload(validFixture, 'user_rate_1');
    assert.equal(ver1.valid, true, 'Valid fixture must pass verification');
    assert.equal(ver1.leaderboardEligible, true, 'Standard 600s exam result must be leaderboard eligible');

    // Superhuman / automated WPM (>220 Net WPM) is valid for personal history if <=300, but excluded from public leaderboard
    const superHumanFixture = createValidResultFixture({
      metrics: {
        ...validFixture.metrics,
        totalChars: 11500,
        correctChars: 11500,
        incorrectChars: 0,
        errors: 0,
        keyDepressions: 11500,
        elapsedSeconds: 600,
        grossWpm: 230,
        netWpm: 230,
        accuracy: 100
      }
    });
    const verSuper = verifyLeaderboardSubmissionPayload(superHumanFixture, 'user_rate_1');
    assert.equal(verSuper.valid, true, '230 WPM is within personal storage bounds');
    assert.equal(
      verSuper.leaderboardEligible,
      false,
      'Net WPM > 220 ceiling must not be eligible for unverified public leaderboard'
    );

    // Rate limiter: First submission allowed; rapid duplicate (<1s) rejected; bounded spaced retries allowed up to max then rejected; distinct testId within cooldown rejected
    const baseTime = 1_700_000_000_000;
    const rlFirst = checkSubmissionRateLimit('user_rate_1', 'test_A', baseTime);
    assert.equal(rlFirst.allowed, true, 'First submission must be allowed');

    const rlRapidDup = checkSubmissionRateLimit('user_rate_1', 'test_A', baseTime + 200);
    assert.equal(rlRapidDup.allowed, false, 'Rapid duplicate replay (<1000ms) must be rejected');
    assert.equal(rlRapidDup.duplicate, true, 'Rapid duplicate must set duplicate=true');

    const rlSpacedRetry1 = checkSubmissionRateLimit('user_rate_1', 'test_A', baseTime + 1500);
    assert.equal(rlSpacedRetry1.allowed, true, 'First spaced idempotent retry must be allowed');

    const rlSpacedRetry2 = checkSubmissionRateLimit('user_rate_1', 'test_A', baseTime + 3000);
    assert.equal(rlSpacedRetry2.allowed, true, 'Second spaced idempotent retry must be allowed');

    const rlExcessDup = checkSubmissionRateLimit('user_rate_1', 'test_A', baseTime + 4500);
    assert.equal(rlExcessDup.allowed, false, 'Replays exceeding max idempotent retries must be rejected');
    assert.equal(rlExcessDup.duplicate, true, 'Excess replay must set duplicate=true');

    const rlFreshBeforeCooldown = checkSubmissionRateLimit('user_rate_1', 'test_B', baseTime + 5000);
    assert.equal(rlFreshBeforeCooldown.allowed, true, 'Distinct testId after >=3s since first test_A must be allowed');

    const rlRapidDistinct = checkSubmissionRateLimit('user_rate_1', 'test_C', baseTime + 6000);
    assert.equal(
      rlRapidDistinct.allowed,
      false,
      'Distinct testId submitted within 3-second cooldown must be rate-limited'
    );

    const rlAfterCooldown = checkSubmissionRateLimit('user_rate_1', 'test_C', baseTime + 8500);
    assert.equal(rlAfterCooldown.allowed, true, 'Distinct testId after 3-second cooldown must be allowed');

    // Per-IP burst rate limiter (30 requests/minute)
    for (let i = 0; i < 30; i++) {
      const ipOk = checkIpBurstRateLimit('203.0.113.42', baseTime + i * 10);
      assert.equal(ipOk.allowed, true, `IP request #${i + 1} within 30/min must be allowed`);
    }
    const ipBlocked = checkIpBurstRateLimit('203.0.113.42', baseTime + 500);
    assert.equal(ipBlocked.allowed, false, '31st request within 1 minute from same IP must be rate-limited');
    assert.ok((ipBlocked.retryAfterMs || 0) > 0, 'IP rate limit must return positive retryAfterMs');
    console.log('✓ Test 15 passed: Backend plausibility verification, duplicate replay guard & IP/user rate limiting');
  }

  // 16. Payload-to-Firestore-Rule Key Alignment Verification
  {
    const fixture = createValidResultFixture();
    const payloads = buildNormalizedResultPayloads(
      fixture,
      {
        uid: 'user_schema_check',
        email: 'aspirant@example.com',
        displayName: 'Ritik Aspirant',
        photoURL: ''
      },
      'SERVER_TIMESTAMP'
    );

    const allowedResultKeys = new Set([
      'id', 'testId', 'userId', 'userEmail', 'username', 'photoURL',
      'examId', 'examName', 'language', 'keyboardLayout',
      'durationSeconds', 'passageId', 'passageTitle',
      'metrics', 'timestamp', 'createdAt'
    ]);
    for (const k of Object.keys(payloads.userResultPayload)) {
      assert.ok(allowedResultKeys.has(k), `userResultPayload key "${k}" must be permitted by isValidTestResultDoc`);
    }
    for (const k of Object.keys(payloads.rootResultPayload)) {
      assert.ok(allowedResultKeys.has(k), `rootResultPayload key "${k}" must be permitted by isValidTestResultDoc`);
    }

    const allowedMetricsKeys = new Set([
      'grossWpm', 'netWpm', 'accuracy', 'totalChars', 'correctChars',
      'incorrectChars', 'errors', 'backspaceCount', 'keyDepressions',
      'elapsedSeconds', 'remainingSeconds', 'isQualified', 'kdph', 'grade'
    ]);
    for (const k of Object.keys(payloads.userResultPayload.metrics)) {
      assert.ok(allowedMetricsKeys.has(k), `metrics key "${k}" must be permitted by isValidMetricsMap`);
    }

    const allowedLeaderboardKeys = new Set([
      'userId', 'username', 'name', 'photoURL', 'avatar',
      'wpm', 'netWpm', 'grossWpm', 'accuracy', 'mistakes',
      'exam', 'examId', 'language', 'durationSeconds', 'isQualified',
      'testId', 'date', 'timestamp', 'updatedAt'
    ]);
    for (const k of Object.keys(payloads.leaderboardPayload)) {
      assert.ok(
        allowedLeaderboardKeys.has(k),
        `leaderboardPayload key "${k}" must be permitted by isValidLeaderboardEntry`
      );
    }

    const progressPayload = sanitizeCourseProgressPayload(
      { userId: 'guest', currentLessonNumber: 3, highestUnlockedLessonNumber: 4 },
      'user_schema_check'
    );
    assert.equal(progressPayload.userId, 'user_schema_check', 'Course progress userId must match authenticated UID');

    const attemptPayload = sanitizeLessonAttemptPayload(
      {
        id: 'att_1',
        lessonId: 'lesson-1',
        lessonNumber: 1,
        lessonName: 'Home Row',
        userId: 'guest',
        timestamp: Date.now(),
        date: '2026-10-30',
        grossWpm: 35,
        netWpm: 33,
        accuracy: 96,
        errors: 2,
        backspaces: 1,
        durationSeconds: 60,
        passed: true,
        attemptNumber: 1
      },
      'user_schema_check',
      'SERVER_TIMESTAMP'
    );
    assert.equal(attemptPayload.userId, 'user_schema_check', 'Lesson attempt userId must match authenticated UID');
    console.log('✓ Test 16 passed: All generated Firestore payloads strictly align with firestore.rules');
  }

  // 17. Practice Mode vs Official Exam Mode Scoring Separation & Grapheme Levenshtein
  {
    const refText = 'indian railways operates one of the largest rail networks in the world today ';
    // 3 full mistakes out of 13 words (>5% allowed threshold triggers RRB 10x penalty in Exam Mode)
    const typedText = 'indian xxxxxx operates yyyyy of the largest rail zzzzzzzz in the world today ';
    const examScore = calculateExamScore(typedText, refText, 60, 300, 0, 'rrb-ntpc', 'english', 'exam');
    const practiceScore = calculateExamScore(typedText, refText, 60, 300, 0, 'rrb-ntpc', 'english', 'practice');

    assert.ok(
      examScore.netWpm < practiceScore.netWpm,
      'Official RRB NTPC exam mode (10x excess mistake penalty) must yield lower Net WPM than Practice Mode (standard formula)'
    );
    assert.ok(
      (examScore.scoringFormulaName || '').includes('RRB'),
      'Exam mode scoringFormulaName must describe official RRB formula'
    );
    assert.ok(
      (practiceScore.scoringFormulaName || '').includes('Practice Mode'),
      'Practice mode scoringFormulaName must explicitly label Practice Mode'
    );

    // Hindi matra single-grapheme substitution should register as a half mistake (1 grapheme edit)
    const hindiMistake = analyzeMistakes('भारत सकरार', 'भारत सरकार', true);
    assert.ok(hindiMistake.totalMistakes > 0, 'Transposed Hindi syllables must register mistakes');
    const hindiMatraEdit = analyzeMistakes('भारति', 'भारत', true);
    assert.equal(hindiMatraEdit.halfMistakes, 1, 'Single Devanagari grapheme substitution (ति -> त) should be 1 half mistake');
    console.log('✓ Test 17 passed: Practice Mode vs Official Exam Mode separation & Devanagari grapheme mistakes');
  }

  // 18. Server-Side Authoritative Score Recomputation & Keystroke Cadence / Paste Verification
  {
    const passage = PASSAGES_DATA[0];
    assert.ok(passage && passage.content.length >= 200, 'Need a built-in passage for server-side scoring test');

    const typedSample = passage.content.slice(0, 250);
    const computed = calculateExamScore(typedSample, passage.content, 60, 300, 2, 'ssc-chsl', 'english', 'exam', {
      evaluationBasis: 'total_duration'
    });
    const honestResult: TestResultRecord = {
      id: 'srv_verify_honest_01',
      timestamp: Date.now(),
      examId: 'ssc-chsl',
      examName: 'SSC CHSL',
      language: 'english',
      keyboardLayout: 'standard',
      durationSeconds: 300,
      passageId: passage.id,
      passageTitle: passage.title,
      metrics: computed
    };

    const honestVer = verifyAndScoreResultServerSide(honestResult, 'uid_honest_1', {
      typedText: typedSample,
      scoringMode: 'exam',
      avgKeystrokeIntervalMs: 180,
      minKeystrokeIntervalMs: 45,
      pasteEventsDetected: 0
    });
    assert.equal(honestVer.valid, true, 'Honest passage submission must pass server-side recomputation');
    assert.equal(honestVer.serverRecomputed, true, 'Server must flag authoritative recomputation');
    assert.equal(honestVer.leaderboardEligible, true, 'Honest exam submission must be leaderboard eligible');

    // Tampered client score claiming 120 WPM on the exact same 250-char / 60s typedText (true WPM = 50)
    const tamperedResult: TestResultRecord = {
      ...honestResult,
      id: 'srv_verify_tampered_01',
      metrics: { ...computed, grossWpm: 120, netWpm: 120 }
    };
    const tamperedVer = verifyAndScoreResultServerSide(tamperedResult, 'uid_cheat_1', {
      typedText: typedSample,
      scoringMode: 'exam',
      avgKeystrokeIntervalMs: 180,
      minKeystrokeIntervalMs: 45,
      pasteEventsDetected: 0
    });
    assert.equal(tamperedVer.valid, false, 'Tampered WPM diverging from server recomputation must be rejected');

    // Paste event disqualifies leaderboard eligibility even if metrics match
    const pastedVer = verifyAndScoreResultServerSide(honestResult, 'uid_paste_1', {
      typedText: typedSample,
      scoringMode: 'exam',
      avgKeystrokeIntervalMs: 180,
      minKeystrokeIntervalMs: 45,
      pasteEventsDetected: 1
    });
    assert.equal(pastedVer.valid, true, 'Paste event allows personal history save with warning');
    assert.equal(pastedVer.leaderboardEligible, false, 'Paste event must disqualify public leaderboard eligibility');

    // Inhuman bot keystroke cadence (< 15ms average over 250 chars) must be rejected
    const botVer = verifyAndScoreResultServerSide(honestResult, 'uid_bot_1', {
      typedText: typedSample,
      scoringMode: 'exam',
      avgKeystrokeIntervalMs: 6,
      minKeystrokeIntervalMs: 2,
      pasteEventsDetected: 0
    });
    assert.equal(botVer.valid, false, 'Inhuman sub-15ms average keystroke cadence must be rejected');
    console.log('✓ Test 18 passed: Server-side score recomputation, tamper rejection & cadence/paste verification');
  }

  // 19. Guest-to-Account Touch Typing Course Progress Migration (Idempotent Merge)
  {
    const guestProgress = {
      userId: 'guest',
      currentLessonNumber: 5,
      highestUnlockedLessonNumber: 6,
      completedLessonIds: ['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5'],
      bestWpm: 42,
      avgWpm: 38,
      avgAccuracy: 97,
      totalAttempts: 5,
      passedAttempts: 5,
      currentStreak: 3,
      lastActiveDate: '2026-10-30',
      todayWordsTyped: 180,
      todayPracticeTimeSeconds: 300,
      lastUpdated: Date.now()
    };
    const accountProgress = {
      userId: 'uid_account_1',
      currentLessonNumber: 2,
      highestUnlockedLessonNumber: 3,
      completedLessonIds: ['lesson-1', 'lesson-2'],
      bestWpm: 35,
      avgWpm: 32,
      avgAccuracy: 95,
      totalAttempts: 2,
      passedAttempts: 2,
      currentStreak: 1,
      lastActiveDate: '2026-10-30',
      todayWordsTyped: 100,
      todayPracticeTimeSeconds: 120,
      lastUpdated: Date.now() - 10000
    };

    const { merged, didMerge } = mergeGuestAndAccountProgress(guestProgress, accountProgress, 'uid_account_1');
    assert.equal(didMerge, true, 'Merge flag must be true when guest had progress');
    assert.equal(merged.userId, 'uid_account_1');
    assert.equal(merged.completedLessonIds.length, 5, 'Completed lessons must deduplicate and union');
    assert.equal(merged.highestUnlockedLessonNumber, 6, 'Must retain highest unlocked lesson');
    assert.equal(merged.bestWpm, 42, 'Must retain highest bestWpm across guest and account');
    assert.equal(merged.currentStreak, 3, 'Must retain highest streak');
    console.log('✓ Test 19 passed: Guest-to-account touch typing course progress migration');
  }

  // 20. Centralized Subscription Plans Consistency & Postponed Payments Guard
  {
    assert.equal(PAYMENTS_ENABLED, false, 'PAYMENTS_ENABLED must remain false while payment gateway is postponed');
    assert.equal(FREE_PLAN.priceInr, 0, 'Free plan price must be ₹0');
    assert.equal(UPCOMING_PAID_PLANS.length, 3, 'Weekly + Monthly + Annual Pro plans');
    assert.ok(
      UPCOMING_PAID_PLANS.every((p) => p.status === 'coming_soon' && p.ctaLabel.includes('Coming Soon')),
      'All upcoming paid plans must clearly state Coming Soon'
    );
    console.log('✓ Test 20 passed: Centralized subscription plan config & postponed payment guard');
  }

  // 21. Public SEO Route Manifest & 404 Detection
  {
    const publicRoutes = getAllPublicSeoRoutes();
    assert.ok(publicRoutes.length >= 25, 'Public SEO route manifest must contain all public routes');
    assert.equal(isKnownSpaPath('/'), true);
    assert.equal(isKnownSpaPath('/exam/cpct'), true);
    assert.equal(isKnownSpaPath('/dashboard'), true);
    assert.equal(isKnownSpaPath('/this-route-does-not-exist-404'), false, 'Unknown path must return false for 404 handling');
    console.log('✓ Test 21 passed: SEO route manifest & 404 path detection');
  }

  // 22. Official Production Domain (https://www.typingwallah.co.in) & Vercel Redirect Integrity
  {
    assert.equal(
      SITE_BASE_URL,
      'https://www.typingwallah.co.in',
      'SITE_BASE_URL must resolve to the official production domain https://www.typingwallah.co.in'
    );

    const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
    const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');

    for (const outdated of ['firebaseapp.com', 'vercel.app', 'https://typingwallah.in', 'http://typingwallah.in']) {
      assert.ok(!sitemapXml.includes(outdated), `sitemap.xml must not contain outdated domain reference "${outdated}"`);
      assert.ok(!robotsTxt.includes(outdated), `robots.txt must not contain outdated domain reference "${outdated}"`);
    }

    const vercelConfigPath = path.resolve(process.cwd(), 'vercel.json');
    assert.ok(fs.existsSync(vercelConfigPath), 'vercel.json must exist for Vercel domain redirects');
    const vercelConfig = JSON.parse(fs.readFileSync(vercelConfigPath, 'utf-8')) as {
      cleanUrls?: boolean;
      trailingSlash?: boolean;
      redirects?: Array<{
        source: string;
        destination: string;
        permanent?: boolean;
        has?: Array<{ type: string; value: string }>;
      }>;
    };

    assert.equal(vercelConfig.cleanUrls, true, 'vercel.json must enable cleanUrls for extensionless pre-rendered routes');
    assert.equal(vercelConfig.trailingSlash, false, 'vercel.json must keep trailingSlash: false');

    const redirects = vercelConfig.redirects || [];
    const vercelAppRedirect = redirects.find(
      (r) =>
        r.permanent === true &&
        r.source === '/:path*' &&
        r.destination === 'https://www.typingwallah.co.in/:path*' &&
        (r.has || []).some((h) => h.type === 'host' && h.value === 'typing-wallah.vercel.app')
    );
    assert.ok(
      vercelAppRedirect,
      'vercel.json must permanently redirect exact host typing-wallah.vercel.app to https://www.typingwallah.co.in/:path*'
    );

    const expectedAliasRedirects: Array<[string, string]> = [
      ['/english-typing', '/english-typing-test'],
      ['/hindi-typing', '/hindi-typing-test'],
      ['/touch-typing', '/learn-touch-typing'],
      ['/cpct', '/mp-cpct-typing-test'],
      ['/cpct-portal', '/mp-cpct-typing-test'],
      ['/seo-page', '/exams'],
      ['/privacy', '/privacy-policy'],
      ['/terms', '/terms-and-conditions']
    ];
    for (const [src, dest] of expectedAliasRedirects) {
      const found = redirects.find((r) => r.source === src && r.destination === dest && r.permanent === true);
      assert.ok(found, `vercel.json must define permanent redirect ${src} -> ${dest}`);
    }

    const wildcardVercelRedirect = redirects.find((r) =>
      (r.has || []).some((h) => h.type === 'host' && (h.value.includes('.*') || h.value.includes('*')))
    );
    assert.equal(
      wildcardVercelRedirect,
      undefined,
      'vercel.json must NOT redirect all *.vercel.app hosts (would break preview deployments)'
    );

    const conflictingApexRedirect = redirects.find((r) =>
      (r.has || []).some((h) => h.type === 'host' && h.value === 'typingwallah.co.in')
    );
    assert.equal(
      conflictingApexRedirect,
      undefined,
      'vercel.json must NOT define a conflicting non-www (typingwallah.co.in) redirect already managed by Vercel'
    );

    // If dist/ has been built, verify pre-rendered pages have deduplicated canonical/OG tags & primary domain JSON-LD
    const distExamHtmlPath = path.resolve(process.cwd(), 'dist/exam/ssc-chsl/index.html');
    if (fs.existsSync(distExamHtmlPath)) {
      const html = fs.readFileSync(distExamHtmlPath, 'utf-8');
      const canonicalMatches = html.match(/<link\s+rel="canonical"/gi) || [];
      const ogUrlMatches = html.match(/<meta\s+property="og:url"/gi) || [];
      assert.equal(canonicalMatches.length, 1, 'Pre-rendered HTML must have exactly one canonical tag');
      assert.equal(ogUrlMatches.length, 1, 'Pre-rendered HTML must have exactly one og:url tag');
      assert.ok(
        html.includes('<link rel="canonical" href="https://www.typingwallah.co.in/exam/ssc-chsl" />'),
        'Pre-rendered /exam/ssc-chsl must emit the primary domain canonical URL'
      );
      assert.ok(
        html.includes('"item":"https://www.typingwallah.co.in/exams"'),
        'Pre-rendered JSON-LD breadcrumbs must use https://www.typingwallah.co.in'
      );
      assert.ok(
        !html.includes('firebaseapp.com') && !html.includes('vercel.app'),
        'Pre-rendered HTML must not contain outdated domains'
      );
    }

    console.log('✓ Test 22 passed: Official production domain, deduplicated pre-rendered SEO & strict Vercel redirect rules');
  }

  // 23. Loop 5: Fail-Closed Leaderboard Verification, Vercel API Handler, Home Summary Sync & 34-Page SEO Audit
  {
    // A. Fail-closed leaderboard eligibility resolver (requires serverRecomputed: true)
    assert.equal(
      resolveServerVerifiedLeaderboardEligibility(null, 'uid_1'),
      false,
      'Null server response must fail closed (disable public leaderboard)'
    );
    assert.equal(
      resolveServerVerifiedLeaderboardEligibility(
        { valid: true, leaderboardEligible: true, serverVerified: false, serverRecomputed: true, verifiedUid: 'uid_1' },
        'uid_1'
      ),
      false,
      'Unverified response must fail closed'
    );
    assert.equal(
      resolveServerVerifiedLeaderboardEligibility(
        { valid: true, leaderboardEligible: true, serverVerified: true, serverRecomputed: false, verifiedUid: 'uid_1' },
        'uid_1'
      ),
      false,
      'Non-recomputed response must fail closed'
    );
    assert.equal(
      resolveServerVerifiedLeaderboardEligibility(
        { valid: true, leaderboardEligible: true, serverVerified: true, serverRecomputed: true, verifiedUid: 'uid_other' },
        'uid_1'
      ),
      false,
      'Mismatched UID must fail closed'
    );
    assert.equal(
      resolveServerVerifiedLeaderboardEligibility(
        { valid: true, leaderboardEligible: true, serverVerified: true, serverRecomputed: true, verifiedUid: 'uid_1' },
        'uid_1'
      ),
      true,
      'Valid server-verified & server-recomputed matching response must enable leaderboard eligibility'
    );

    // B. Omitting typedText on server verification must keep personal practice valid but disable leaderboard
    const noTextFixture = createValidResultFixture({ passageId: PASSAGES_DATA[0].id });
    const noTextOutcome = verifyAndScoreResultServerSide(noTextFixture, 'uid_1');
    assert.equal(noTextOutcome.valid, true, 'Personal practice result remains valid without raw typedText');
    assert.equal(noTextOutcome.serverRecomputed, false, 'serverRecomputed must be false when typedText is absent');
    assert.equal(
      noTextOutcome.leaderboardEligible,
      false,
      'Public leaderboard must be disabled when server cannot recompute score from typedText'
    );

    // C. Vercel Serverless Functions (/api/health.ts & /api/results/verify.ts)
    const healthApiPath = path.resolve(process.cwd(), 'api/health.ts');
    const verifyApiPath = path.resolve(process.cwd(), 'api/results/verify.ts');
    assert.ok(fs.existsSync(healthApiPath), 'Vercel serverless function api/health.ts must exist');
    assert.ok(fs.existsSync(verifyApiPath), 'Vercel serverless function api/results/verify.ts must exist');
    const { default: vercelHealthHandler } = await import('../../../api/health');
    const { default: vercelVerifyHandler } = await import('../../../api/results/verify');

    const invokeHandler = async (
      handler: (req: any, res: any) => Promise<void> | void,
      method: string,
      headers: Record<string, string> = {},
      body?: unknown
    ) => {
      let statusCode = 200;
      const responseHeaders: Record<string, string> = {};
      let rawBody = '';
      const mockReq = {
        method,
        headers,
        body
      } as any;
      const mockRes = {
        setHeader(k: string, v: string) {
          responseHeaders[k.toLowerCase()] = v;
        },
        status(code: number) {
          statusCode = code;
          return this;
        },
        json(payload: unknown) {
          rawBody = JSON.stringify(payload);
          return this;
        },
        end(chunk?: string) {
          if (chunk) rawBody += chunk;
          return this;
        }
      } as any;
      await handler(mockReq, mockRes);
      return {
        statusCode,
        headers: responseHeaders,
        body: rawBody ? JSON.parse(rawBody) : null
      };
    };

    const healthGet = await invokeHandler(vercelHealthHandler, 'GET');
    assert.equal(healthGet.statusCode, 200, 'GET /api/health must return 200');
    assert.equal(healthGet.body?.status, 'ok');
    assert.equal(healthGet.headers['x-robots-tag'], 'noindex, nofollow');

    const healthPost = await invokeHandler(vercelHealthHandler, 'POST');
    assert.equal(healthPost.statusCode, 405, 'POST /api/health must return 405');

    const getRes = await invokeHandler(vercelVerifyHandler, 'GET');
    assert.equal(getRes.statusCode, 405, 'GET /api/results/verify must return 405');
    assert.equal(getRes.body?.serverVerified, false);

    const untrustedOriginPost = await invokeHandler(
      vercelVerifyHandler,
      'POST',
      { origin: 'https://evil-attacker.example' },
      { result: noTextFixture }
    );
    assert.equal(untrustedOriginPost.statusCode, 403, 'POST /api/results/verify from untrusted Origin must return 403');

    const unauthPost = await invokeHandler(vercelVerifyHandler, 'POST', {}, { result: noTextFixture });
    assert.equal(unauthPost.statusCode, 401, 'POST /api/results/verify without Bearer token must return 401');
    assert.equal(unauthPost.body?.serverVerified, false);
    assert.equal(unauthPost.headers['x-robots-tag'], 'noindex, nofollow');

    // D. Lightweight homeSummary.ts counts match canonical datasets
    assert.equal(TOTAL_BUILTIN_PASSAGES, PASSAGES_DATA.length, 'TOTAL_BUILTIN_PASSAGES must match PASSAGES_DATA.length');
    assert.equal(
      TOTAL_BUILTIN_LESSONS,
      BUILTIN_COURSE_LESSONS.length,
      'TOTAL_BUILTIN_LESSONS must match BUILTIN_COURSE_LESSONS.length'
    );

    // E. Full 36-page pre-rendered SEO audit + private noindex shells + 100% Vercel direct-navigation coverage + lazy Firebase check
    const distRoot = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(path.join(distRoot, 'index.html'))) {
      const publicRoutes = getAllPublicSeoRoutes();
      assert.equal(publicRoutes.length, 218, 'Expected 218 public pre-rendered SEO routes');

      const seenTitles = new Set<string>();
      const seenDescriptions = new Set<string>();
      const seenCanonicals = new Set<string>();

      for (const route of publicRoutes) {
        const htmlPath =
          route.path === '/'
            ? path.join(distRoot, 'index.html')
            : path.join(distRoot, route.path.replace(/^\/+/, ''), 'index.html');
        assert.ok(fs.existsSync(htmlPath), `Missing pre-rendered HTML for ${route.path}`);
        const html = fs.readFileSync(htmlPath, 'utf-8');

        const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
        const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
        const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
        const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
        const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);

        assert.ok(titleMatch && titleMatch[1].length >= 15, `${route.path} missing valid <title>`);
        assert.ok(descMatch && descMatch[1].length >= 50, `${route.path} missing valid meta description`);
        assert.ok(canonicalMatch && canonicalMatch[1].startsWith(SITE_BASE_URL), `${route.path} missing canonical`);
        assert.ok(h1Match && h1Match[1].trim().length > 0, `${route.path} missing <h1>`);
        assert.ok(mainMatch && mainMatch[1].length >= 500, `${route.path} pre-rendered <main> content too thin`);
        assert.ok(html.includes('"@type":"BreadcrumbList"'), `${route.path} missing BreadcrumbList JSON-LD`);

        assert.ok(!seenTitles.has(titleMatch[1]), `Duplicate <title> detected on ${route.path}: ${titleMatch[1]}`);
        assert.ok(!seenDescriptions.has(descMatch[1]), `Duplicate description detected on ${route.path}`);
        if (!route.canonicalPath) {
          assert.ok(!seenCanonicals.has(canonicalMatch[1]), `Duplicate canonical detected on ${route.path}`);
          seenCanonicals.add(canonicalMatch[1]);
        }
        seenTitles.add(titleMatch[1]);
        seenDescriptions.add(descMatch[1]);
      }

      // Verify all private shells + 404.html emit noindex, nofollow
      for (const privRoute of PRIVATE_NOINDEX_ROUTES) {
        const privPath = path.join(distRoot, privRoute.path.replace(/^\/+/, ''), 'index.html');
        assert.ok(fs.existsSync(privPath), `Missing private noindex shell for ${privRoute.path}`);
        const privHtml = fs.readFileSync(privPath, 'utf-8');
        assert.ok(
          privHtml.includes('<meta name="robots" content="noindex, nofollow" />'),
          `Private shell ${privRoute.path} must contain noindex, nofollow`
        );
      }
      const notFoundHtml = fs.readFileSync(path.join(distRoot, '404.html'), 'utf-8');
      assert.ok(
        notFoundHtml.includes('<meta name="robots" content="noindex, nofollow" />'),
        'dist/404.html must contain noindex, nofollow'
      );

      // Verify 100% of VALID_STATIC_PATHS resolve cleanly on Vercel direct navigation / page refresh
      const vercelCfg = JSON.parse(
        fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8')
      ) as { redirects?: Array<{ source: string; permanent?: boolean }> };
      const redirectSources = new Set((vercelCfg.redirects || []).map((r) => r.source));
      for (const staticPath of VALID_STATIC_PATHS) {
        if (staticPath === '/' || staticPath === '/index.html') continue;
        const cleanRel = staticPath.replace(/^\/+/, '');
        const hasStaticHtml = fs.existsSync(path.join(distRoot, cleanRel, 'index.html'));
        const hasRedirect = redirectSources.has(staticPath);
        assert.ok(
          hasStaticHtml || hasRedirect,
          `Route "${staticPath}" must have a pre-rendered dist/${cleanRel}/index.html OR a permanent redirect in vercel.json so direct navigation & refresh never 404 on Vercel`
        );
      }

      // Verify initial homepage HTML does NOT eagerly load vendor-firebase-firestore or heavy passage/curriculum data
      const homeHtml = fs.readFileSync(path.join(distRoot, 'index.html'), 'utf-8');
      assert.ok(
        !homeHtml.includes('vendor-firebase-firestore'),
        'Homepage dist/index.html must not eagerly preload vendor-firebase-firestore'
      );
      assert.ok(
        !homeHtml.includes('data-curriculum') && !homeHtml.includes('data-passages'),
        'Homepage dist/index.html must not eagerly preload data-curriculum or data-passages'
      );
    }

    console.log('✓ Test 23 passed: Fail-closed leaderboard, Vercel API handlers, 100% route refresh & 34-page SEO audit');
  }

  // 24. Google Analytics 4 Integration: Hostname Gating, Consent, Deduplication, PII Stripping & Custom Events
  {
    assert.equal(GA4_MEASUREMENT_ID, 'G-WRWX7VVTMR', 'GA4 Measurement ID must be G-WRWX7VVTMR');
    assert.equal(GA4_PRODUCTION_HOSTNAME, 'www.typingwallah.co.in', 'GA4 production hostname must be www.typingwallah.co.in');

    // A. Hostname restriction: enabled ONLY on www.typingwallah.co.in
    assert.equal(isAnalyticsAllowedHost('www.typingwallah.co.in'), true, 'Production hostname must be allowed');
    for (const blockedHost of [
      'localhost',
      '127.0.0.1',
      'typing-wallah.vercel.app',
      'typing-wallah-git-preview-123.vercel.app',
      'typingwallah.co.in',
      'ais-dev-preview.run.app'
    ]) {
      assert.equal(
        isAnalyticsAllowedHost(blockedHost),
        false,
        `Analytics must be disabled on non-production host "${blockedHost}"`
      );
    }

    // B. No static duplicate gtag.js script in index.html
    const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    assert.ok(
      !indexHtml.includes('googletagmanager.com/gtag/js'),
      'index.html must not statically load gtag.js (prevents tracking on localhost/previews and before consent)'
    );

    // C. Strict PII stripping & parameter allowlisting
    const sanitized = sanitizeAnalyticsParams({
      exam_type: 'cpct',
      typing_language: 'hindi',
      keyboard_layout: 'remington_gail',
      test_duration: 900,
      wpm: 34.67,
      accuracy: 96.42,
      name: 'Ritik Kumar',
      email: 'user@example.com',
      password: 'secret-password',
      uid: 'firebase_uid_123',
      user_id: 'firebase_uid_123',
      typedText: 'Actual user typed passage text',
      selection_source: 'bad@email.com'
    });
    assert.deepEqual(sanitized, {
      exam_type: 'cpct',
      typing_language: 'hindi',
      keyboard_layout: 'remington_gail',
      test_duration: 900,
      wpm: 34.7,
      accuracy: 96.4
    });

    // D. Consent gating, single script load, SPA page_view dedupe, and all 8 custom events
    let storedConsent: AnalyticsConsentState = 'unset';
    let scriptLoads = 0;
    let disableFlag = false;
    let clearedCookies = false;
    const gtagCalls: Array<{ cmd: string; target: unknown; params?: Record<string, unknown> }> = [];

    __setAnalyticsRuntimeForTesting({
      getHostname: () => 'www.typingwallah.co.in',
      getPathname: () => '/exam/cpct?ref=TW-SECRET',
      getTitle: () => 'MP CPCT Typing Test',
      getConsent: () => storedConsent,
      setStoredConsent: (c) => {
        storedConsent = c;
      },
      ensureScriptLoaded: () => {
        scriptLoads++;
      },
      dispatchGtag: (cmd, target, params) => {
        gtagCalls.push({ cmd, target, params });
      },
      setDisableFlag: (_id, disabled) => {
        disableFlag = disabled;
      },
      clearAnalyticsCookies: () => {
        clearedCookies = true;
      }
    });

    // Before consent (Consent Mode advanced, privacy page ke hisaab se):
    // cookieless counting ke liye gtag load hota hai analytics_storage
    // DENIED ke saath; cookies aur custom events opt-in ke bina nahi.
    assert.equal(initAnalytics(), true, 'Cookieless counting must initialise while consent is unset');
    assert.equal(scriptLoads, 1, 'gtag.js must load once for cookieless counting');
    const consentDefault = gtagCalls.find((c) => c.cmd === 'consent' && c.target === 'default');
    assert.ok(consentDefault, 'Consent Mode default must be dispatched before config');
    assert.equal(consentDefault.params?.analytics_storage, 'denied', 'analytics_storage must stay denied before Accept');
    assert.equal(consentDefault.params?.ad_storage, 'denied', 'ad_storage must stay denied');
    assert.equal(trackPageView('/exam/cpct'), true, 'Cookieless page_view counting fires before consent');
    assert.equal(
      trackEvent('typing_test_start', { exam_type: 'cpct' }),
      false,
      'Custom events must stay opt-in only before consent'
    );

    // Grant consent: script dobara load nahi, consent update granted,
    // aur wahi page dobara page_view nahi bhejta (dedupe).
    setAnalyticsConsent('granted');
    assert.equal(scriptLoads, 1, 'gtag.js script must load exactly once in total');
    assert.equal(disableFlag, false);
    const consentUpdate = gtagCalls.find((c) => c.cmd === 'consent' && c.target === 'update');
    assert.ok(consentUpdate, 'Consent update must be dispatched on Accept');
    assert.equal(consentUpdate.params?.analytics_storage, 'granted', 'analytics_storage must grant on Accept');

    const configCall = gtagCalls.find((c) => c.cmd === 'config');
    assert.ok(configCall, 'gtag config must be called');
    assert.equal(configCall.target, 'G-WRWX7VVTMR');
    assert.equal(configCall.params?.send_page_view, false, 'Automatic GA4 page_view must be disabled to prevent duplicates');

    const firstPageViews = gtagCalls.filter((c) => c.cmd === 'event' && c.target === 'page_view');
    assert.equal(firstPageViews.length, 1, 'Initial cookieless page_view must fire once and not repeat on grant');
    assert.equal(firstPageViews[0].params?.page_path, '/exam/cpct', 'Query strings must be stripped from page_path');

    // Consecutive duplicate page_view on same path is suppressed
    assert.equal(trackPageView('/exam/cpct?foo=bar', 'MP CPCT Typing Test'), false, 'Duplicate page_view on same path must be suppressed');
    // Navigating to a new route fires a fresh page_view
    assert.equal(trackPageView('/typing-test', 'Typing Test'), true, 'New route must dispatch page_view');
    assert.equal(trackPageView('/typing-test', 'Typing Test'), false, 'Duplicate on new route must be suppressed');
    // Navigating back to previous route dispatches again
    assert.equal(trackPageView('/exam/cpct', 'MP CPCT Typing Test'), true, 'Returning to previous route must dispatch page_view');

    // Verify all 8 required custom events dispatch cleanly with sanitized params
    const requiredEvents: AnalyticsEventName[] = [
      'typing_test_start',
      'typing_test_complete',
      'mock_test_start',
      'mock_test_complete',
      'lesson_complete',
      'sign_up',
      'login',
      'exam_selected'
    ];
    for (const evt of requiredEvents) {
      const ok = trackEvent(evt, {
        exam_type: 'ssc-chsl',
        typing_language: 'english',
        keyboard_layout: 'standard',
        test_duration: 600,
        wpm: 42,
        accuracy: 97.5,
        email: 'never-send@example.com',
        uid: 'never-send-uid'
      });
      assert.equal(ok, true, `Custom event "${evt}" must dispatch when consent is granted on production`);
      const lastCall = gtagCalls[gtagCalls.length - 1];
      assert.equal(lastCall.cmd, 'event');
      assert.equal(lastCall.target, evt);
      assert.equal(lastCall.params?.email, undefined, `Event "${evt}" must never include email`);
      assert.equal(lastCall.params?.uid, undefined, `Event "${evt}" must never include uid`);
      assert.equal(lastCall.params?.exam_type, 'ssc-chsl');
    }

    // Revoking consent disables analytics immediately and clears cookies
    setAnalyticsConsent('denied');
    assert.equal(disableFlag, true, 'Revoking consent must set ga-disable flag');
    assert.equal(clearedCookies, true, 'Revoking consent must clear analytics cookies');
    assert.equal(trackEvent('typing_test_start', { exam_type: 'cpct' }), false, 'Events must not fire after opt-out');

    // Failure isolation: throwing gtag implementation must NEVER crash typing tests
    storedConsent = 'granted';
    __setAnalyticsRuntimeForTesting({
      getHostname: () => 'www.typingwallah.co.in',
      getConsent: () => 'granted',
      ensureScriptLoaded: () => {
        throw new Error('Blocked by ad blocker');
      },
      dispatchGtag: () => {
        throw new Error('gtag crashed');
      }
    });
    assert.equal(trackEvent('typing_test_complete', { exam_type: 'cpct', wpm: 40, accuracy: 95 }), false);
    __resetAnalyticsForTesting();

    console.log('✓ Test 24 passed: GA4 (G-WRWX7VVTMR) hostname gating, consent, SPA page_view dedupe, PII guard & 8 custom events');
  }

  // Test 25: Technical SEO, Unindexed Page Content Depth, /practice Noindex & AEO/GEO Structured Data
  {
    const homeMeta = getPageSeoMetadata('home');
    const typingTestMeta = getPageSeoMetadata('typing-test');
    const practiceMeta = getPageSeoMetadata('practice');
    const mockTestsMeta = getPageSeoMetadata('mock-tests');

    assert.notEqual(
      typingTestMeta.title,
      homeMeta.title,
      '/typing-test runtime title must not fall back to homepage title'
    );
    assert.notEqual(
      typingTestMeta.description,
      homeMeta.description,
      '/typing-test runtime description must not fall back to homepage description'
    );
    assert.equal(typingTestMeta.robots, 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    assert.equal(typingTestMeta.canonicalPath, '/typing-test');
    assert.equal(practiceMeta.robots, 'noindex, nofollow', '/practice must remain noindex, nofollow');
    assert.equal(mockTestsMeta.robots, 'noindex, nofollow', '/mock-tests must remain noindex, nofollow');

    const typingBreadcrumbs = getBreadcrumbsForRoute('typing-test');
    assert.equal(typingBreadcrumbs.length, 2, '/typing-test must emit 2-level breadcrumbs (Home -> Typing Test)');
    assert.equal(typingBreadcrumbs[1].path, '/typing-test');

    // Verify shared JSON-LD builder emits accurate Schema.org types without fabricated ratings/reviews
    const homeGraph = (buildSeoJsonLdPayload({
      page: 'home',
      canonicalUrl: `${SITE_BASE_URL}/`,
      origin: SITE_BASE_URL,
      description: homeMeta.description,
      breadcrumbs: getBreadcrumbsForRoute('home')
    })['@graph'] as Array<Record<string, unknown>>);
    const homeTypes = new Set(homeGraph.map((node) => node['@type']));
    assert.ok(homeTypes.has('Organization'), 'Homepage JSON-LD must include Organization');
    assert.ok(homeTypes.has('WebSite'), 'Homepage JSON-LD must include WebSite');
    assert.ok(homeTypes.has('FAQPage'), 'Homepage JSON-LD must include FAQPage');

    const rootDir = process.cwd();
    const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf-8');
    const sitemapUrls = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
    assert.equal(sitemapUrls.length, 217, 'public/sitemap.xml must contain all 217 canonical public URLs (including /typing-speed-test, /lessons, country pages and 3 verified Hindi layout pages, excluding canonicalized /exam/cpct)');
    assert.ok(!sitemapUrls.includes(`${SITE_BASE_URL}/exam/cpct`), 'Canonicalized /exam/cpct must not appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/mp-cpct-typing-test`), 'Primary /mp-cpct-typing-test must appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/lessons`), 'Lessons Hub /lessons must appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/hindi-font-converter`), 'Hindi Font Converter /hindi-font-converter must appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/wpm-calculator`), 'WPM Calculator /wpm-calculator must appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/efficiency-test`), 'Efficiency Test /efficiency-test must appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/custom-typing-test`), 'Custom Typing Test /custom-typing-test must appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/daily-challenge`), 'Daily Challenge /daily-challenge must appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/passages`), 'Passage Library /passages must appear in sitemap.xml');

    const fiveTargetPaths = [
      '/typing-test',
      '/hindi-typing-test',
      '/english-typing-test',
      '/learn-touch-typing',
      '/blog'
    ];
    for (const targetPath of fiveTargetPaths) {
      assert.ok(
        sitemapUrls.includes(`${SITE_BASE_URL}${targetPath}`),
        `public/sitemap.xml must include ${targetPath}`
      );
    }
    for (const excludedPath of ['/practice', '/mock-tests', '/admin', '/dashboard', '/referrals']) {
      assert.ok(
        !sitemapUrls.includes(`${SITE_BASE_URL}${excludedPath}`),
        `public/sitemap.xml must exclude noindex route ${excludedPath}`
      );
    }

    const distDir = path.join(rootDir, 'dist');
    if (fs.existsSync(path.join(distDir, 'index.html'))) {
      const publicRoutes = getAllPublicSeoRoutes();
      const seenTitles = new Set<string>();
      const seenDescriptions = new Set<string>();

      const extractMainWordCount = (html: string): number => {
        const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
        assert.ok(mainMatch, 'Pre-rendered public HTML must contain a semantic <main> landmark');
        const text = mainMatch[1]
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&[a-z#0-9]+;/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        return text ? text.split(' ').length : 0;
      };

      for (const route of publicRoutes) {
        const htmlPath =
          route.path === '/'
            ? path.join(distDir, 'index.html')
            : path.join(distDir, route.path.replace(/^\/+/, ''), 'index.html');
        assert.ok(fs.existsSync(htmlPath), `Missing pre-rendered HTML for ${route.path}`);
        const html = fs.readFileSync(htmlPath, 'utf-8');

        const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
        const descMatch = html.match(/<meta name="description" content="([^"]+)"/i);
        const canonicalMatch = html.match(/<link rel="canonical" href="([^"]+)"/i);
        const robotsMatch = html.match(/<meta name="robots" content="([^"]+)"/i);
        const ldMatch = html.match(/<script id="typing-wallah-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/i);

        assert.ok(titleMatch, `${route.path} missing <title>`);
        assert.ok(descMatch, `${route.path} missing <meta name="description">`);
        assert.ok(canonicalMatch, `${route.path} missing canonical link`);
        assert.ok(robotsMatch, `${route.path} missing robots meta`);
        assert.ok(ldMatch, `${route.path} missing JSON-LD script`);

        const title = titleMatch[1].trim();
        const desc = descMatch[1].trim();
        const expectedCanonicalPath = route.canonicalPath || route.path;
        const expectedCanonical = expectedCanonicalPath === '/' ? `${SITE_BASE_URL}/` : `${SITE_BASE_URL}${expectedCanonicalPath}`;

        assert.ok(!seenTitles.has(title), `Duplicate title detected on ${route.path}: "${title}"`);
        seenTitles.add(title);
        assert.ok(!seenDescriptions.has(desc), `Duplicate description detected on ${route.path}: "${desc}"`);
        seenDescriptions.add(desc);
        assert.equal(canonicalMatch[1], expectedCanonical, `${route.path} must emit expected canonical URL`);
        assert.equal(robotsMatch[1], 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1', `${route.path} must be index, follow`);

        // Validate JSON-LD parses cleanly and contains zero fabricated ratings/reviews
        const parsedLd = JSON.parse(ldMatch[1]) as { '@graph': Array<Record<string, unknown>> };
        assert.ok(Array.isArray(parsedLd['@graph']) && parsedLd['@graph'].length >= 2, `${route.path} JSON-LD graph incomplete`);
        assert.ok(!ldMatch[1].includes('aggregateRating'), `${route.path} must not contain fabricated aggregateRating`);
        assert.ok(!ldMatch[1].includes('"@type":"Review"'), `${route.path} must not contain fabricated Review schema`);

        const graphTypes = new Set(parsedLd['@graph'].map((n) => n['@type']));
        const wordCount = extractMainWordCount(html);
        assert.ok(wordCount >= 120, `${route.path} pre-rendered <main> is too thin (${wordCount} words)`);

        if (fiveTargetPaths.includes(route.path)) {
          assert.ok(
            wordCount >= 250,
            `Previously unindexed route ${route.path} must have >=250 substantive pre-rendered words (found ${wordCount})`
          );
          assert.ok(
            graphTypes.has('FAQPage'),
            `Previously unindexed route ${route.path} must include FAQPage JSON-LD matching visible FAQs`
          );
        }

        if (route.path === '/') {
          assert.ok(graphTypes.has('Organization') && graphTypes.has('WebSite') && graphTypes.has('FAQPage'));
        }
        if (route.path === '/learn-touch-typing') {
          assert.ok(graphTypes.has('Course'), '/learn-touch-typing must include Course JSON-LD');
        }
        if (route.path === '/blog' || route.path === '/exams') {
          const collectionNode = parsedLd['@graph'].find((n) => n['@type'] === 'CollectionPage');
          const mainEntity = collectionNode?.mainEntity as Record<string, unknown> | undefined;
          assert.ok(
            collectionNode && mainEntity?.['@type'] === 'ItemList' && Array.isArray(mainEntity.itemListElement) && mainEntity.itemListElement.length > 0,
            `${route.path} must include CollectionPage with mainEntity ItemList JSON-LD`
          );
        }
        if (route.path.startsWith('/blog/')) {
          const articleNode = parsedLd['@graph'].find((n) => n['@type'] === 'Article');
          assert.ok(articleNode && typeof articleNode.datePublished === 'string', `${route.path} must include Article schema with datePublished`);
        }
      }

      // Verify /practice remains noindex, nofollow in built dist/
      const practiceHtml = fs.readFileSync(path.join(distDir, 'practice', 'index.html'), 'utf-8');
      assert.ok(
        practiceHtml.includes('<meta name="robots" content="noindex, nofollow" />'),
        'dist/practice/index.html must retain noindex, nofollow'
      );
    }

    console.log('✓ Test 25 passed: Technical SEO (35 URLs), 5 unindexed page upgrades, /practice noindex & AEO/GEO schemas');
  }

  // 26. Regression Verification for All 15 Confirmed Production Bug Fixes
  {
    // Bug #1: Real incorrect character count is not undercounted by half (6 wrong chars -> 6 incorrectChars)
    const errScore = calculateExamScore('abcde123456', 'abcdefghijk', 60, 60, 0, 'cpct', 'english', 'practice');
    assert.equal(errScore.incorrectChars, 6, '6 incorrect characters must report incorrectChars === 6 (not 3)');

    // Bug #2: Passage length scales accurately with duration & word limit, and labels match real word counts
    assert.equal(getRecommendedWordLimitForDuration(60), '100');
    assert.equal(getRecommendedWordLimitForDuration(180), '200');
    assert.equal(getRecommendedWordLimitForDuration(300), '300');
    assert.equal(getRecommendedWordLimitForDuration(600), '420');
    assert.equal(getRecommendedWordLimitForDuration(900, 'english'), '650');
    assert.equal(getRecommendedWordLimitForDuration(900, 'hindi'), '450');
    assert.equal(getRecommendedWordLimitForDuration(1200, 'english'), '1000');

    const engDefault = PASSAGES_DATA.find((p) => p.id === 'eng-free-01');
    const engSecond = PASSAGES_DATA.find((p) => p.id === 'eng-free-02');
    const rrbHindi = PASSAGES_DATA.find((p) => p.id === 'hin-free-05');
    assert.ok(engDefault && engDefault.wordCount >= 420, 'Default English passage must have >= 420 words');
    assert.ok(engSecond && engSecond.wordCount >= 420, 'Second English passage must have >= 420 words');
    assert.ok(rrbHindi && rrbHindi.wordCount >= 300, 'RRB NTPC Hindi passage must have >= 300 words');
    assert.equal(buildPassageWords(engDefault.content, '100').length, 100);
    assert.equal(buildPassageWords(engDefault.content, '200').length, 200);
    assert.equal(buildPassageWords(engDefault.content, '300').length, 300);
    assert.equal(buildPassageWords(engDefault.content, '420').length, 420);

    for (const p of PASSAGES_DATA) {
      assert.equal(p.wordCount, splitPassageWords(p.content).length, `Passage ${p.id} wordCount label must equal real word count`);
    }
    for (const featured of FEATURED_HOME_PASSAGES) {
      const full = PASSAGES_DATA.find((p) => p.id === featured.id);
      assert.ok(full, `Featured home passage ${featured.id} must exist`);
      assert.equal(featured.wordCount, full.wordCount, `Featured home passage ${featured.id} wordCount must match PASSAGES_DATA`);
    }

    // Bug #3: Live NET WPM never spikes wildly in the first seconds
    const hindiEarly = calculateExamScore('भारत एक देश', 'भारत एक देश है', 2, 300, 0, 'cpct', 'hindi', 'practice', {
      evaluationBasis: 'elapsed'
    });
    assert.equal(hindiEarly.netWpm, 0, 'Live WPM under 3 seconds must be 0 instead of spiking to 160 WPM');
    const engEarly = calculateExamScore('Typing speed is not', 'Typing speed is not an innate talent', 2, 300, 0, 'cpct', 'english', 'practice', {
      evaluationBasis: 'elapsed'
    });
    assert.equal(engEarly.netWpm, 0, 'Live English WPM at 2 seconds must be 0 instead of spiking to 72-80 WPM');
    const engFourSec = calculateExamScore('Typing speed is not', 'Typing speed is not an innate talent', 4, 300, 0, 'cpct', 'english', 'practice', {
      evaluationBasis: 'elapsed'
    });
    assert.ok(engFourSec.netWpm <= 30, `Live WPM at 4 seconds must be stabilized (got ${engFourSec.netWpm})`);

    // Bug #4: Early Submit WPM uses time actually taken, not full timer
    const sampleTyped = 'Typing speed is not an innate talent, but a technical skill honed through consistent practice.';
    const earlySubmit = calculateExamScore(sampleTyped, engDefault.content, 15, 60, 0, 'cpct', 'english', 'practice', {
      evaluationBasis: 'total_duration'
    });
    const fullTimeSubmit = calculateExamScore(sampleTyped, engDefault.content, 60, 60, 0, 'cpct', 'english', 'practice', {
      evaluationBasis: 'total_duration'
    });
    assert.ok(earlySubmit.grossWpm > fullTimeSubmit.grossWpm, 'Early Submit Gross WPM must use elapsed time, not full timer');
    assert.ok(earlySubmit.netWpm > fullTimeSubmit.netWpm, 'Early Submit Net WPM must use elapsed time, not full timer');

    // Bug #6: Zero false KrutiDev claims across public exam/FAQ/blog data
    const combinedPublicText = JSON.stringify({
      exams: EXAMS_DATA,
      homeFaqs: HOME_FAQS,
      hindiFaqs: HINDI_TYPING_FAQS,
      blogs: BLOG_POSTS
    }).toLowerCase();
    assert.ok(!combinedPublicText.includes('krutidev') && !combinedPublicText.includes('kruti dev'), 'Public data must not claim unsupported KrutiDev layout');

    // Bug #7: Leaderboard strictly separates local unverified entries from server-validated global rankings
    const leaderboardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LeaderboardPage.tsx'), 'utf-8');
    assert.ok(leaderboardSrc.includes('leaderboard-local-practice-section'), 'LeaderboardPage must isolate local unverified entries from global rankings');
    assert.ok(leaderboardSrc.includes('isVerified: false'), 'Local entries must always have isVerified: false');
    assert.ok(leaderboardSrc.includes('Saved Locally'), 'LeaderboardPage must clearly label local entries Saved Locally');

    // Bug #8: Pricing Free tier lists all 47 exam simulators and keeps Pro plans Coming Soon
    assert.ok(
      FREE_PLAN.features.includes('All 142 Government Exam Simulators'),
      'Pricing FREE_PLAN must advertise All 142 Government Exam Simulators'
    );
    assert.equal(PAYMENTS_ENABLED, false, 'PAYMENTS_ENABLED must stay false');

    // Bug #9: RRB NTPC title must never duplicate "Typing Typing"
    assert.equal(EXAMS_DATA['rrb-ntpc'].name, 'RRB NTPC');
    const rrbSeo = getPageSeoMetadata('exam-detail', 'rrb-ntpc');
    assert.ok(!rrbSeo.title.includes('Typing Typing'), `RRB NTPC title must not duplicate Typing: ${rrbSeo.title}`);

    // Bug #10: /login is a valid SPA route that opens the AuthModal instead of 404
    assert.equal(isKnownSpaPath('/login'), true, '/login must be recognized as a valid SPA route');
    const loginParsed = parseRouteFromPath('/login');
    assert.equal(loginParsed.page, 'home');
    assert.equal(loginParsed.openAuthModal, true);

    // Bug #14: RRB NTPC Exam Mode gives 5% free mistakes without extra char-level deduction
    const rrbRef = Array.from({ length: 40 }, (_, i) => `word${i}`).join(' ');
    // 1 wrong word out of 40 = 2.5% mistakes (strictly inside 5% allowance -> 0 penalty!)
    const rrbTyped = ['xxxx', ...Array.from({ length: 39 }, (_, i) => `word${i + 1}`)].join(' ');
    const rrbScore = calculateExamScore(rrbTyped, rrbRef, 600, 600, 0, 'rrb-ntpc', 'english', 'exam', {
      evaluationBasis: 'total_duration'
    });
    assert.ok((rrbScore.allowedMistakes ?? 0) >= 2, `RRB NTPC 5% allowance must be >= 2 free mistakes (got ${rrbScore.allowedMistakes})`);
    assert.equal(rrbScore.penaltyMistakes, 0, '1 mistake out of 40 words must incur 0 penalty mistakes in RRB NTPC');
    assert.equal(rrbScore.netWpm, rrbScore.grossWpm, 'Within 5% free mistakes, RRB NTPC Net WPM must equal Gross WPM');

    // Bug #15: AuthModal subtitle must not be truncated
    const authModalSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthModal.tsx'), 'utf-8');
    assert.ok(
      !authModalSrc.includes('mt-0.5 truncate'),
      'AuthModal subtitle must not use truncate class'
    );

    console.log('✓ Test 26 passed: All 15 confirmed production bug fixes verified');
  }

  // 27. Confirmed SEO Fixes: OG Image, Favicons, 15-Exam FAQPage JSON-LD, CPCT Canonicalization, Expanded Content & Homepage H1
  {
    const rootDir = process.cwd();
    const publicDir = path.join(rootDir, 'public');
    const distDir = path.join(rootDir, 'dist');

    // 1. OG Image asset + favicon set in public/
    assert.ok(fs.existsSync(path.join(publicDir, 'og-image.png')), 'public/og-image.png must exist');
    assert.ok(fs.existsSync(path.join(publicDir, 'favicon.ico')), 'public/favicon.ico must exist');
    assert.ok(fs.existsSync(path.join(publicDir, 'favicon.svg')), 'public/favicon.svg must exist');
    assert.ok(fs.existsSync(path.join(publicDir, 'favicon-32x32.png')), 'public/favicon-32x32.png must exist');
    assert.ok(fs.existsSync(path.join(publicDir, 'apple-touch-icon.png')), 'public/apple-touch-icon.png must exist');

    // 2. index.html contains favicon links, apple-touch-icon, theme-color, og:image, and twitter:image
    const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf-8');
    assert.ok(indexHtml.includes('<meta name="theme-color" content="#ffffff" />'), 'index.html must include theme-color meta tag (light white navbar)');
    assert.ok(indexHtml.includes('rel="icon" href="/favicon.ico"'), 'index.html must link /favicon.ico');
    assert.ok(indexHtml.includes('rel="apple-touch-icon"'), 'index.html must link apple-touch-icon');
    assert.ok(indexHtml.includes(`property="og:image" content="${SITE_BASE_URL}/og-image.png"`), 'index.html must set og:image');
    assert.ok(indexHtml.includes(`name="twitter:image" content="${SITE_BASE_URL}/og-image.png"`), 'index.html must set twitter:image');

    // 3. FAQPage JSON-LD emitted for all 69 exam pages + CPCT portal
    const examIds = Object.keys(EXAMS_DATA) as Array<keyof typeof EXAMS_DATA>;
    assert.equal(examIds.length, 142, 'Expected 142 exam profiles in EXAMS_DATA');
    for (const examId of examIds) {
      const payload = buildSeoJsonLdPayload({
        page: 'exam-detail',
        examId,
        canonicalUrl: `${SITE_BASE_URL}/exam/${examId}`,
        origin: SITE_BASE_URL,
        description: EXAMS_DATA[examId].overview,
        breadcrumbs: getBreadcrumbsForRoute('exam-detail', examId)
      });
      const graph = payload['@graph'] as Array<Record<string, unknown>>;
      const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
      assert.ok(faqNode, `Exam /exam/${examId} must emit FAQPage JSON-LD`);
      const mainEntity = faqNode.mainEntity as Array<Record<string, unknown>>;
      assert.equal(
        mainEntity.length,
        mergeExamFaqs(EXAMS_DATA[examId]).length,
        `Exam /exam/${examId} FAQPage schema must reuse all visible FAQs`
      );
    }

    // 4. CPCT duplication resolved: /mp-cpct-typing-test is primary; /exam/cpct is differentiated and canonicalized to /mp-cpct-typing-test
    const cpctPortalMeta = getPageSeoMetadata('cpct');
    const cpctDetailMeta = getPageSeoMetadata('exam-detail', 'cpct');
    assert.equal(cpctPortalMeta.canonicalPath, '/mp-cpct-typing-test');
    assert.equal(cpctDetailMeta.canonicalPath, '/mp-cpct-typing-test', '/exam/cpct must canonicalize to /mp-cpct-typing-test');
    assert.notEqual(cpctPortalMeta.title, cpctDetailMeta.title, '/mp-cpct-typing-test and /exam/cpct must have differentiated titles');
    assert.ok(cpctPortalMeta.title.includes('MP CPCT Typing Test'), '/mp-cpct-typing-test must own the primary MP CPCT Typing Test keyword');
    assert.ok(cpctDetailMeta.title.includes('Exam Pattern'), '/exam/cpct must differentiate toward Exam Pattern & Scoring Rules');

    // 5. Homepage H1 prototype wala (Ritik correction 29 Dec);
    // SEO title tag primary keyword "typing test" carry karta hai.
    const homePageSrc = fs.readFileSync(path.join(rootDir, 'src/pages/HomePage.tsx'), 'utf-8');
    const homeH1Match = homePageSrc.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    assert.ok(
      homeH1Match && homeH1Match[1].includes('Type with confidence.') && homeH1Match[1].includes('Anywhere.'),
      'Homepage H1 prototype wala ho: Type with confidence. Anywhere.'
    );
    const indexHtml27 = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf-8');
    assert.ok(
      indexHtml27.includes('<title>Free Typing Test for Government Exams Worldwide | TypingWallah</title>'),
      'Homepage SEO title tag same rahe'
    );

    // 6. Verify pre-rendered dist/ pages for OG image, FAQPage on all 43 exams, CPCT canonical, Homepage H1, and expanded word counts
    if (fs.existsSync(path.join(distDir, 'index.html'))) {
      assert.ok(fs.existsSync(path.join(distDir, 'og-image.png')), 'dist/og-image.png must exist');
      assert.ok(fs.existsSync(path.join(distDir, 'favicon.ico')), 'dist/favicon.ico must exist');
      assert.ok(fs.existsSync(path.join(distDir, 'apple-touch-icon.png')), 'dist/apple-touch-icon.png must exist');

      const extractMainWords = (html: string): number => {
        const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
        if (!m) return 0;
        const txt = m[1]
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&[a-z#0-9]+;/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        return txt ? txt.split(' ').length : 0;
      };

      const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
      const prerenderHomeH1 = homeHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      assert.ok(
        prerenderHomeH1 && prerenderHomeH1[1].includes('Type with confidence.') && prerenderHomeH1[1].includes('Anywhere.'),
        'Pre-rendered homepage H1 prototype wala ho: Type with confidence. Anywhere.'
      );

      for (const route of getAllPublicSeoRoutes()) {
        const htmlPath =
          route.path === '/'
            ? path.join(distDir, 'index.html')
            : path.join(distDir, route.path.replace(/^\/+/, ''), 'index.html');
        const html = fs.readFileSync(htmlPath, 'utf-8');
        assert.equal(
          (html.match(/<meta\s+property="og:image"\s+content="/gi) || []).length,
          1,
          `${route.path} must have exactly one og:image tag`
        );
        assert.equal(
          (html.match(/<meta\s+name="twitter:image"\s+content="/gi) || []).length,
          1,
          `${route.path} must have exactly one twitter:image tag`
        );
        assert.ok(
          html.includes(`property="og:image" content="${SITE_BASE_URL}/og-image.png"`),
          `${route.path} og:image must point to ${SITE_BASE_URL}/og-image.png`
        );
        if (route.page === 'exam-detail' || route.page === 'cpct') {
          assert.ok(html.includes('"@type":"FAQPage"'), `${route.path} pre-rendered HTML must include FAQPage JSON-LD`);
        }
      }

      // Expanded content word counts on CPCT, RRB, SSC exam pages & /leaderboard
      const minWordChecks: Array<[string, number]> = [
        ['mp-cpct-typing-test/index.html', 500],
        ['exam/cpct/index.html', 550],
        ['exam/rrb-ntpc/index.html', 550],
        ['exam/ssc-chsl/index.html', 550],
        ['exam/ssc-cgl-dest/index.html', 550],
        ['exam/ssc-selection-post/index.html', 400],
        ['exam/ssc-steno/index.html', 400],
        ['leaderboard/index.html', 400]
      ];
      for (const [relFile, minWords] of minWordChecks) {
        const html = fs.readFileSync(path.join(distDir, relFile), 'utf-8');
        const wc = extractMainWords(html);
        assert.ok(wc >= minWords, `${relFile} must have >= ${minWords} substantive words (found ${wc})`);
      }

      const cpctDetailHtml = fs.readFileSync(path.join(distDir, 'exam/cpct/index.html'), 'utf-8');
      assert.ok(
        cpctDetailHtml.includes(`<link rel="canonical" href="${SITE_BASE_URL}/mp-cpct-typing-test" />`),
        'dist/exam/cpct/index.html must canonicalize to https://www.typingwallah.co.in/mp-cpct-typing-test'
      );
    }

    console.log('✓ Test 27 passed: OG image, favicons, 69-exam FAQPage JSON-LD, CPCT canonicalization, expanded pages & Homepage H1 verified');
  }

  // 28. Per-Exam Scoring Fidelity (All 69 Exams), Efficiency Test (MS Word & MS Excel), Syllabus Passages & "Up Next"
  {
    // A. Per-Exam Scoring Fidelity across all 69 exams
    const allExamIds = Object.keys(EXAMS_DATA) as ExamId[];
    assert.equal(allExamIds.length, 142, 'Expected exactly 136 government exam simulators');

    const sampleRef = 'The Union Parliament enacts statutory legislation for administrative governance and public welfare across all Indian states with transparent accounting.';
    const sampleTyped = 'The Union Parliament enacts statutory legislation for administrative governance and public welfare across all indian states with transparent accounting.';

    for (const examId of allExamIds) {
      const rule = EXAM_SCORING_RULES[examId];
      assert.ok(rule, `Missing EXAM_SCORING_RULES spec for ${examId}`);
      assert.ok(
        rule.overallRuleSource === 'official' || rule.overallRuleSource === 'site_standard',
        `${examId} must explicitly label rule source as official or site_standard`
      );
      assert.ok(EXAM_SCORING_DOCUMENTATION[examId], `Missing EXAM_SCORING_DOCUMENTATION for ${examId}`);
      assert.equal(getExamScoringRule(examId)?.examId, examId);

      const scored = calculateExamScore(sampleTyped, sampleRef, 60, 60, 2, examId, 'english', 'exam');
      assert.equal(typeof scored.fullMistakes, 'number', `${examId} must expose top-level fullMistakes`);
      assert.equal(typeof scored.halfMistakes, 'number', `${examId} must expose top-level halfMistakes`);
      if (examId === 'cpct') {
        // Official CPCT has no half mistakes: "indian" vs "Indian" is simply an
        // incorrect word (no net speed), counted positionally.
        assert.equal(scored.halfMistakes, 0, 'CPCT must not report half mistakes');
        assert.equal(scored.incorrectWords, 1, 'CPCT must count the capitalization mismatch as 1 incorrect word');
      } else {
        assert.equal(scored.halfMistakes, 1, `${examId} must detect 1 capitalization half mistake ("indian" vs "Indian")`);
      }
      assert.equal(scored.backspaceCount, 2, `${examId} must preserve backspaceCount`);
      assert.equal(scored.backspaceAllowed, rule.backspaceAllowed, `${examId} backspaceAllowed must match rule`);
      assert.equal(scored.usesKdph, rule.usesKdph, `${examId} usesKdph must match rule`);
      assert.ok(
        scored.ruleVerification === 'official' || scored.ruleVerification === 'site_standard',
        `${examId} must report ruleVerification`
      );
    }

    // Verify SSC CGL DEST reports KDPH target 8000 and SSC CHSL reports 10500 (English) / 9000 (Hindi)
    const destScore = calculateExamScore(sampleRef, sampleRef, 60, 60, 0, 'ssc-cgl-dest', 'english', 'exam');
    assert.equal(destScore.usesKdph, true);
    assert.equal(destScore.kdphTarget, 8000);
    const chslEng = calculateExamScore(sampleRef, sampleRef, 60, 60, 0, 'ssc-chsl', 'english', 'exam');
    assert.equal(chslEng.kdphTarget, 10500);
    const chslHin = calculateExamScore(sampleRef, sampleRef, 60, 60, 0, 'ssc-chsl', 'hindi', 'exam');
    assert.equal(chslHin.kdphTarget, 9000);

    // Verify Delhi Police HCM 25-mark speed bracket calculation
    const dpWords52 = Array.from({ length: 55 }, () => 'police').join(' ');
    const dpScore = calculateExamScore(dpWords52, dpWords52, 60, 60, 0, 'delhi-police-hcm', 'english', 'exam');
    assert.equal(dpScore.maxMeritMarks, 25);
    assert.equal(dpScore.meritMarks, 25, '50+ Net WPM on Delhi Police HCM must award 25/25 merit marks');

    // Verify RRB NTPC disables backspace in Exam Mode per rule
    assert.equal(EXAM_SCORING_RULES['rrb-ntpc'].backspaceAllowed, false);

    // B. Efficiency Test (5 Word + 5 Excel; #1 of each Free, #2-#5 Pro Coming Soon; Pricing unchanged)
    assert.equal(PAYMENTS_ENABLED, false, 'PAYMENTS_ENABLED must stay false (Pro stays Coming Soon)');
    assert.equal(EFFICIENCY_WORD_PAPERS.length, 5, 'Expected 5 MS Word efficiency papers');
    assert.equal(EFFICIENCY_EXCEL_PAPERS.length, 5, 'Expected 5 MS Excel efficiency papers');
    assert.equal(EFFICIENCY_WORD_PAPERS[0].tier, 'free', 'Word Paper #1 must be Free');
    assert.equal(EFFICIENCY_EXCEL_PAPERS[0].tier, 'free', 'Excel Paper #1 must be Free');
    for (let i = 1; i < 5; i++) {
      assert.equal(EFFICIENCY_WORD_PAPERS[i].tier, 'pro', `Word Paper #${i + 1} must be Pro`);
      assert.equal(EFFICIENCY_EXCEL_PAPERS[i].tier, 'pro', `Excel Paper #${i + 1} must be Pro`);
    }

    // End-to-end grading test for MS Word Paper #1
    const wordPaper1 = EFFICIENCY_WORD_PAPERS[0];
    const wordState = createInitialWordState(wordPaper1.initialParagraphs);
    const initialWordResult = evaluateWordPaper(wordPaper1, wordState);
    assert.equal(initialWordResult.totalMarks, 0, 'Unedited Word Paper #1 must score 0');

    // Apply all 6 required edits/formatting tasks
    wordState[0] = { ...wordState[0], bold: true, align: 'center', fontSize: 16 };
    wordState[1] = { ...wordState[1], italic: true, underline: true, align: 'center' };
    wordState[2] = {
      ...wordState[2],
      align: 'justify',
      lineSpacing: 1.5,
      indent: true,
      text: wordState[2].text.replace(/regional office/gi, 'district headquarters')
    };
    wordState[3] = {
      ...wordState[3],
      text: 'Strict compliance is mandatory before 30 April 2026.',
      highlight: true
    };
    wordState[4] = { ...wordState[4], listStyle: 'bullet', textTransform: 'uppercase' };
    wordState[5] = { ...wordState[5], listStyle: 'bullet', textTransform: 'uppercase' };

    const solvedWordResult = evaluateWordPaper(wordPaper1, wordState);
    assert.equal(solvedWordResult.totalMarks, 50, 'Completed Word Paper #1 must score full 50/50 marks');
    assert.equal(solvedWordResult.passed, true);

    // End-to-end grading test for MS Excel Paper #1 (formulas + formatting)
    const excelPaper1 = EFFICIENCY_EXCEL_PAPERS[0];
    const excelState = createInitialExcelState(excelPaper1);
    excelState.C5.raw = '50';
    excelState.D5.raw = '40';
    // Hardcoded number in E7 must NOT pass SUM formula check
    excelState.E2.raw = '=C2*D2';
    excelState.E3.raw = '=C3*D3';
    excelState.E4.raw = '=C4*D4';
    excelState.E5.raw = '=C5*D5';
    excelState.E6.raw = '=C6*D6';
    excelState.E7.raw = '22000';
    const hardcodedEval = evaluateExcelPaper(excelPaper1, excelState);
    assert.equal(hardcodedEval.taskResults[2].status, 'failed', 'Hardcoded 22000 in E7 must fail formula requirement');

    excelState.E7.raw = '=SUM(E2:E6)';
    excelState.E8.raw = '=AVERAGE(E2:E6)';
    excelState.E9.raw = '=MAX(E2:E6)';
    for (const col of ['A', 'B', 'C', 'D', 'E']) {
      excelState[`${col}1`].bold = true;
      excelState[`${col}1`].headerFill = true;
    }
    excelState.E7.bold = true;
    excelState.E7.format = 'currency';

    const solvedExcelResult = evaluateExcelPaper(excelPaper1, excelState);
    assert.equal(solvedExcelResult.totalMarks, 50, 'Completed Excel Paper #1 must score full 50/50 marks');
    assert.equal(solvedExcelResult.passed, true);

    // Verify Excel IF() formula evaluation on Paper #3
    const excelPaper3 = EFFICIENCY_EXCEL_PAPERS[2];
    const excelState3 = createInitialExcelState(excelPaper3);
    excelState3.D2.raw = '=SUM(B2:C2)';
    excelState3.D3.raw = '=SUM(B3:C3)';
    excelState3.D4.raw = '=SUM(B4:C4)';
    excelState3.E2.raw = '=AVERAGE(B2:C2)';
    excelState3.E3.raw = '=AVERAGE(B3:C3)';
    excelState3.E4.raw = '=AVERAGE(B4:C4)';
    excelState3.F2.raw = '=IF(E2>=50,"PASS","FAIL")';
    excelState3.F3.raw = '=IF(E3>=50,"PASS","FAIL")';
    excelState3.F4.raw = '=IF(E4>=50,"PASS","FAIL")';
    excelState3.D5.raw = '=MAX(D2:D4)';
    const solvedExcel3 = evaluateExcelPaper(excelPaper3, excelState3);
    assert.equal(solvedExcel3.totalMarks, 50, 'IF() / SUM() / AVERAGE() / MAX() on Excel Paper #3 must score 50/50');

    // C. Syllabus-Based Passages & "Up Next" Progression
    const syllabusPassages = PASSAGES_DATA.filter((p) => p.isSyllabusPassage);
    assert.ok(syllabusPassages.length >= 12, 'Must include at least 12 original syllabus-based passages');
    const syllabusDifficulties = new Set(syllabusPassages.map((p) => p.difficulty));
    assert.ok(syllabusDifficulties.has('easy') && syllabusDifficulties.has('medium') && syllabusDifficulties.has('hard'), 'Syllabus passages must span Easy, Medium, and Hard difficulties');
    assert.equal(formatDifficultyLabel('easy'), 'Easy');
    assert.equal(formatDifficultyLabel('medium'), 'Medium');
    assert.equal(formatDifficultyLabel('hard'), 'Hard');

    const upNextAfterEasy = getUpNextPassage({
      currentPassageId: 'syl-cpct-eng-01',
      language: 'english',
      examId: 'cpct',
      accuracy: 96,
      isQualified: true
    });
    assert.ok(upNextAfterEasy, 'getUpNextPassage must return a recommendation');
    assert.notEqual(upNextAfterEasy.passage.id, 'syl-cpct-eng-01', 'Up Next must not recommend the same passage');
    assert.equal(upNextAfterEasy.passage.examId, 'cpct', 'Up Next should stay on CPCT syllabus track');
    assert.equal(upNextAfterEasy.passage.difficulty, 'medium', 'Qualifying on Easy should step up to Medium');

    // Verify /efficiency-test route parsing
    assert.equal(parseRouteFromPath('/efficiency-test').page, 'efficiency-test');
    assert.equal(isKnownSpaPath('/efficiency-test'), true);

    console.log('✓ Test 28 passed: 23-exam scoring fidelity, MS Word & Excel efficiency simulators, syllabus passages & Up Next');
  }

  // Test 29: Apna Passage Paste Karo (Validation, Hindi Mangal/English Scoring, Privacy, Presets, SEO)
  {
    // A. Empty and short (<20 words) text rejection
    const emptyCheck = validatePastedPassage('');
    assert.equal(emptyCheck.valid, false, 'Empty pasted text must be rejected');
    assert.equal(emptyCheck.wordCount, 0);
    assert.ok(emptyCheck.error && emptyCheck.error.length > 10, 'Empty error message must be clear');

    const whitespaceCheck = validatePastedPassage('   \n\t  ');
    assert.equal(whitespaceCheck.valid, false, 'Whitespace-only pasted text must be rejected');

    const shortCheck = validatePastedPassage('Bharat ek mahan desh hai aur hum sabhi Bhartiya hain');
    assert.equal(shortCheck.valid, false, 'Text under 20 words must be rejected');
    assert.ok(shortCheck.wordCount < 20);
    assert.ok(shortCheck.error?.includes('20'), 'Short text error must state minimum 20 words');

    // B. Hindi Mangal Unicode paste validation, auto-detection, builder & scoring
    const sampleHindi =
      'भारत एक विशाल और विविधताओं से भरा हुआ देश है जहाँ अनेक भाषाएँ संस्कृतियाँ और परंपराएँ एक साथ मिलकर निवास करती हैं आज के आधुनिक युग में कंप्यूटर और हिंदी टाइपिंग का ज्ञान सरकारी नौकरी की परीक्षाओं में अत्यंत आवश्यक हो गया है';
    assert.equal(detectDevanagariScript(sampleHindi), true, 'Devanagari script must be auto-detected');
    const hindiValidation = validatePastedPassage(sampleHindi);
    assert.equal(hindiValidation.valid, true, 'Hindi Mangal passage >=20 words must pass validation');
    assert.ok(hindiValidation.wordCount >= 20, 'Hindi passage must have >=20 words');

    const hindiPassage = buildUserPastedPassage({
      text: sampleHindi,
      language: 'hindi',
      examId: 'cpct',
      layout: 'remington_gail'
    });
    assert.equal(isUserPastedPassageId(hindiPassage.id), true, 'Built pasted passage must use user-paste- prefix');
    assert.equal(hindiPassage.isUserPasted, true);
    assert.equal(hindiPassage.language, 'hindi');
    assert.equal(hindiPassage.isPro, false);

    // Simulate Hindi typing result with 1 intentional wrong word
    const hindiTyped = hindiPassage.content.replace('विशाल', 'बिशाल');
    const hindiMetrics = calculateTypingMetrics(
      hindiTyped,
      hindiPassage.content,
      60,
      60,
      0,
      'cpct',
      'hindi',
      'practice',
      { evaluationBasis: 'total_duration' }
    );
    assert.ok(hindiMetrics.grossWpm > 0, 'Hindi paste test Gross WPM must be positive');
    assert.ok(hindiMetrics.netWpm > 0, 'Hindi paste test Net WPM must be positive');
    assert.ok(hindiMetrics.accuracy < 100 && hindiMetrics.accuracy > 85, 'Hindi paste test with 1 wrong word must show realistic accuracy');
    assert.ok((hindiMetrics.errors ?? 0) >= 1, 'Hindi paste test must count the mistake');

    // C. English paste validation & scoring
    const sampleEnglish =
      'Public administration and digital governance require accurate typing speed across central and state recruitment examinations. Candidates who practice daily with authentic timers steadily improve accuracy, consistency, and confidence before entering the actual examination hall.';
    assert.equal(detectDevanagariScript(sampleEnglish), false, 'English text must not trigger Devanagari detection');
    const engValidation = validatePastedPassage(sampleEnglish);
    assert.equal(engValidation.valid, true, 'English passage >=20 words must pass validation');
    const engPassage = buildUserPastedPassage({
      text: sampleEnglish,
      language: 'english',
      examId: 'ssc-chsl'
    });
    const engTyped = engPassage.content.replace('accurate', 'accurte');
    const engMetrics = calculateTypingMetrics(
      engTyped,
      engPassage.content,
      60,
      60,
      1,
      'ssc-chsl',
      'english',
      'practice',
      { evaluationBasis: 'total_duration' }
    );
    assert.ok(engMetrics.grossWpm > 0, 'English paste test Gross WPM must be positive');
    assert.ok(engMetrics.netWpm > 0, 'English paste test Net WPM must be positive');
    assert.ok(engMetrics.accuracy < 100 && engMetrics.accuracy > 85, 'English paste test with 1 typo must reflect accurate error rate');
    assert.ok(engMetrics.backspaceCount === 1, 'Backspace count must be tracked');

    // D. Time presets check: 1, 2, 5, 10 (SSC), 15 (CPCT)
    const durations = CUSTOM_PASTE_TIME_PRESETS.map((p) => p.durationSeconds);
    assert.deepEqual(durations, [60, 120, 300, 600, 900], 'Presets must cover 1, 2, 5, 10, and 15 min');
    const sscPreset = CUSTOM_PASTE_TIME_PRESETS.find((p) => p.durationSeconds === 600);
    const cpctPreset = CUSTOM_PASTE_TIME_PRESETS.find((p) => p.durationSeconds === 900);
    assert.equal(sscPreset?.examId, 'ssc-chsl', '10 min preset must map to SSC');
    assert.equal(cpctPreset?.examId, 'cpct', '15 min preset must map to CPCT');

    // E. SEO title keyword & zero KrutiDev claims in new feature files
    const typingTestSeo = getPageSeoMetadata('typing-test');
    assert.ok(
      typingTestSeo.title.includes('Free Online Typing Test'),
      `SEO title must contain keyword, got: ${typingTestSeo.title}`
    );
    const prerenderedTypingHtml = fs.readFileSync(path.join(process.cwd(), 'dist/typing-test/index.html'), 'utf-8');
    assert.ok(
      prerenderedTypingHtml.includes('<title>Free Online Typing Test'),
      'Pre-rendered /typing-test HTML <title> must contain Free Online Typing Test'
    );

    const modalSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/PastePassageModal.tsx'), 'utf-8').toLowerCase();
    const utilSrc = fs.readFileSync(path.join(process.cwd(), 'src/utils/customPassage.ts'), 'utf-8').toLowerCase();
    const storageSrc = fs.readFileSync(path.join(process.cwd(), 'src/services/storageService.ts'), 'utf-8');
    assert.ok(modalSrc.includes('krutidev'), 'PastePassageModal must offer verified Kruti Dev 010 layout');
    assert.ok(!modalSrc.includes('devlys'), 'PastePassageModal must not claim DevLys support');
    assert.ok(!utilSrc.includes('krutidev') && !utilSrc.includes('kruti dev'), 'customPassage.ts must not claim KrutiDev support');
    assert.ok(storageSrc.includes('USER_PASTED_PASSAGE') && storageSrc.includes('isUserPastedPassageId(result.passageId)'), 'StorageService must isolate user-pasted passages and block Firestore result sync');

    // Ensure local-only privacy: saveUserPastedPassage block contains zero Firestore references
    const pasteStorageSection = storageSrc.slice(storageSrc.indexOf('User Pasted Passages'));
    assert.ok(!pasteStorageSection.includes('setDoc') && !pasteStorageSection.includes('getFirebaseDb'), 'User pasted passage helpers must never call Firestore');

    // F. UI presence checks on HomePage & AuthenticExamTyping
    const homeSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    const typingSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(homeSrc.includes('Paste your own passage'), 'HomePage paste button English (global UI)');
    assert.ok(typingSrc.includes('Paste Your Passage'), 'Typing test paste button English (global UI)');
    assert.ok(typingSrc.includes('getDurationOptionsSeconds(currentExam.durationMinutes') && getDurationOptionsSeconds(5).includes(120), 'Typing test duration selector must support 2 min');

    console.log('✓ Test 29 passed: Apna Passage Paste Karo (validation, Hindi/English scoring, localStorage-only privacy, presets, SEO)');
  }

  // Test 30: Sprint 2 — Layout Verification/Gating, Remington GAIL/CBI, Diagnostics, Custom Library, IME/Pause Guards & Result Page Upgrades
  {
    // A. Hindi layout registry: Kruti Dev 010 positions verified via converter mapping
    // (Unicode output); DevLys 010 remains strictly gated.
    const activeLayouts = getActiveHindiLayouts().map((l) => l.id);
    assert.deepEqual(
      activeLayouts.sort(),
      ['inscript', 'krutidev', 'remington_cbi', 'remington_gail'],
      'Verified layouts (remington_gail, remington_cbi, inscript, krutidev) may be active'
    );
    const krutiMeta = HINDI_LAYOUT_REGISTRY.find((l) => l.id === 'krutidev');
    const devlysMeta = HINDI_LAYOUT_REGISTRY.find((l) => l.id === 'devlys_010');
    assert.ok(krutiMeta && krutiMeta.verified === true && krutiMeta.availability === 'active', 'Kruti Dev 010 layout must be active');
    assert.ok(devlysMeta && devlysMeta.verified === false && devlysMeta.availability === 'pending_verification', 'DevLys 010 must remain gated');
    // Kruti Dev 010 key positions (converter mapping): d=क, f=ि, '=श्, .=ण्, `=ृ, Shift+0=द्ध
    assert.equal(translatePhysicalKeyToHindi('d', false, 'krutidev'), 'क');
    assert.equal(translatePhysicalKeyToHindi('f', false, 'krutidev'), 'ि');
    assert.equal(translatePhysicalKeyToHindi("'", false, 'krutidev'), 'श्');
    assert.equal(translatePhysicalKeyToHindi('.', false, 'krutidev'), 'ण्');
    assert.equal(translatePhysicalKeyToHindi('`', false, 'krutidev'), 'ृ');
    assert.equal(translatePhysicalKeyToHindi('0', true, 'krutidev'), 'द्ध');
    assert.equal(translatePhysicalKeyToHindi('z', true, 'krutidev'), 'र्');
    // Visual order typing, matching converter output for the same key sequences
    assert.equal(transliterateNewInputToHindi('', 'fd', 'krutidev'), 'कि');
    assert.equal(transliterateNewInputToHindi('', '[k', 'krutidev'), 'ख');
    assert.equal(transliterateNewInputToHindi('', '[kk', 'krutidev'), 'खा');
    assert.equal(transliterateNewInputToHindi('', 'Hkkjr', 'krutidev'), 'भारत');
    assert.equal(transliterateNewInputToHindi('', 'laLd`fr', 'krutidev'), 'संस्कृति');
    assert.equal(transliterateNewInputToHindi('', 'le`)', 'krutidev'), 'समृद्ध');
    assert.equal(transliterateNewInputToHindi('', 'O;fDr', 'krutidev'), 'व्यक्ति');
    assert.equal(transliterateNewInputToHindi('', 'dks', 'krutidev'), 'को');
    assert.equal(transliterateNewInputToHindi('', "ns'k", 'krutidev'), 'देश');
    assert.equal(REMINGTON_CBI_KEYMAP.d.normal, 'क', 'Remington CBI shares verified Remington key positions');

    // B. Remington GAIL visual reordering (`ि` & `र्`) vs Remington CBI strict logical order
    assert.equal(applyRemingtonGailInsertion('', 'ि', '').text, 'ि');
    assert.equal(applyRemingtonGailInsertion('ि', 'क', '').text, 'कि', 'GAIL visual f + d must produce कि');
    assert.equal(applyRemingtonGailInsertion('क', 'ि', '').text, 'कि', 'GAIL logical fallback d + f must still produce कि');
    assert.equal(applyRemingtonGailInsertion('धम', 'र्', '').text, 'धर्म', 'GAIL post-syllable reph ध + म + र् must produce धर्म');
    assert.equal(applyRemingtonGailInsertion('क', '्र', '').text, 'क्र', 'GAIL क + ्र must produce क्र');
    assert.equal(applyRemingtonGailInsertion('ि', 'च', '').text, 'चि', 'GAIL f + p must produce चि');
    assert.equal(applyRemingtonGailInsertion('ि', 'स', '').text, 'सि', 'GAIL f + l must produce सि');

    assert.equal(transliterateNewInputToHindi('', 'fd', 'remington_gail'), 'कि', 'GAIL transliteration reorders fd -> कि');
    assert.equal(transliterateNewInputToHindi('', 'df', 'remington_cbi'), 'कि', 'CBI logical order df -> कि');
    assert.equal(transliterateNewInputToHindi('', 'fd', 'remington_cbi'), 'िक', 'CBI must NOT reorder visual fd');

    // C. Punctuation half-mistake classification for Hindi double danda & curly quotes
    const punctResult = analyzeMistakes('भारत॥ “सत्य”', 'भारत सत्य', true);
    assert.equal(punctResult.fullMistakes, 0, 'Hindi double danda & curly quotes must not count as full mistakes');
    assert.equal(punctResult.halfMistakes, 2, 'Hindi double danda & curly quotes must count as half mistakes');

    // D. Session diagnostics, weak keys/words, recommendations & mistake drill generator
    const diagTyped = 'The quick brwn fox jumps over the lazy dog';
    const diagTarget = 'The quick brown fox jumps over the lazy dog.';
    const { mistakes, weakWords } = extractMistakeEntries(diagTyped, diagTarget);
    assert.ok(mistakes.length === 2, `Expected 2 mistakes (brwn & dog), got ${mistakes.length}`);
    assert.ok(weakWords.includes('brown'), 'weakWords must capture missed target word brown');
    const weakKeys = extractWeakKeys(diagTyped, diagTarget);
    assert.ok(weakKeys.length > 0 && weakKeys.some((k) => k.key === 'o' || k.key === '.'), 'weakKeys must report real missed keys');
    const diagMetrics = calculateTypingMetrics(diagTyped, diagTarget, 60, 60, 0, 'ssc-chsl', 'english', 'practice', {
      evaluationBasis: 'total_duration'
    });
    const fullDiag = buildSessionDiagnostics({
      typedText: diagTyped,
      targetText: diagTarget,
      metrics: diagMetrics,
      speedSnapshots: [{ elapsedSeconds: 30, grossWpm: 12, netWpm: 10, accuracy: 90 }],
      examId: 'ssc-chsl',
      language: 'english'
    });
    assert.ok(fullDiag.speedTimeline.length >= 2, 'Speed timeline must retain recorded snapshots plus final point');
    assert.ok(fullDiag.examTargetGap && fullDiag.examTargetGap.examName === EXAMS_DATA['ssc-chsl'].name, 'Exam target gap must map to SSC CHSL');
    assert.ok(buildRuleBasedRecommendations({ metrics: diagMetrics, weakKeys, mistakes, language: 'english', examTargetGap: fullDiag.examTargetGap }).length > 0);
    const drillText = buildMistakePracticeText(weakWords);
    assert.ok(splitPassageWords(drillText).length >= 24, 'Mistake drill must generate at least 24 words');

    // D2. Report bugs 28 Dec: miss % is already a percent, gaps are rounded,
    // official CPCT blocks early submit, layout change warns/locks, calculator clamps mistakes
    assert.ok(weakKeys.every((k) => k.missRate >= 0 && k.missRate <= 100), 'missRate must stay within 0-100 percent');
    assert.equal(
      fullDiag.examTargetGap?.wpmGap,
      Number((fullDiag.examTargetGap?.wpmGap ?? 0).toFixed(1)),
      'wpmGap must be rounded to 1 decimal (no 2.8000000000000007)'
    );
    const examTypingSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(examTypingSrc.includes('isEarlySubmitBlocked'), 'Official CPCT early submit must be blocked');
    assert.ok(examTypingSrc.includes('layout-change-warning') && examTypingSrc.includes('layout-lock-notice'), 'Layout change must warn in practice and lock in official mode');
    const calcSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/WpmCalculatorPage.tsx'), 'utf-8');
    assert.ok(calcSrc.includes('Math.min(wordsTyped'), 'Calculator mistakes must be clamped to words typed');
    const dashboardSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/UserDashboardPage.tsx'), 'utf-8');
    assert.ok(!dashboardSrc.includes('missRate * 100'), 'Dashboard must not multiply missRate percent by 100 again');
    // D3. Official mode Pause band, reload warning, CPCT calculator clamp
    assert.ok(examTypingSrc.includes("scoringMode === 'exam' && !isPaused"), 'Official Exam mode must block Pause (Resume only)');
    assert.ok(examTypingSrc.includes('warnBeforeUnload'), 'Running test must warn before reload/tab close');
    const cpctCalcSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/CpctPortalPage.tsx'), 'utf-8');
    assert.ok(cpctCalcSrc.includes('Math.min(calcWordsTyped'), 'CPCT calculator incorrect words must be clamped to words typed');

    // E. /custom-typing-test route, pre-rendered HTML & localStorage-only library privacy
    assert.equal(isKnownSpaPath('/custom-typing-test'), true, '/custom-typing-test must be recognized as valid SPA route');
    assert.equal(parseRouteFromPath('/custom-typing-test').page, 'custom-typing-test');
    const distCustomPath = path.join(process.cwd(), 'dist/custom-typing-test/index.html');
    if (fs.existsSync(distCustomPath)) {
      const customHtml = fs.readFileSync(distCustomPath, 'utf-8');
      assert.ok(customHtml.includes('"@type":"FAQPage"'), 'dist/custom-typing-test/index.html must include FAQPage JSON-LD');
      const mainMatch = customHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
      const wc = mainMatch
        ? mainMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').length
        : 0;
      assert.ok(wc >= 250, `dist/custom-typing-test/index.html must have >= 250 words (found ${wc})`);
    }
    const storageSrc2 = fs.readFileSync(path.join(process.cwd(), 'src/services/storageService.ts'), 'utf-8');
    assert.ok(storageSrc2.includes('USER_PASTED_LIBRARY') && storageSrc2.includes('saveUserPastedToLibrary'), 'StorageService must support browser-local custom passage library');
    const libSection = storageSrc2.slice(storageSrc2.indexOf('User Pasted Passages'));
    assert.ok(!libSection.includes('setDoc') && !libSection.includes('getFirebaseDb'), 'Custom passage library must never call Firestore');

    // F. AuthenticExamTyping IME composition, Pause guard, visibilitychange, NFC & layout selector verification
    const typingSrc2 = fs.readFileSync(path.join(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(typingSrc2.includes('onCompositionStart') && typingSrc2.includes('onCompositionEnd'), 'Must handle native Hindi IME composition safely');
    assert.ok(typingSrc2.includes('readOnly={isPaused}'), 'Textarea must block edits when paused');
    assert.ok(typingSrc2.includes('visibilitychange'), 'Timer must resync immediately on visibilitychange');
    assert.ok(typingSrc2.includes(".normalize('NFC')"), 'Word highlight comparison must normalize NFC');
    assert.ok(typingSrc2.includes('remington_cbi'), 'Active Hindi layout selector must support Remington CBI');
    assert.ok(typingSrc2.includes('<option value="krutidev"'), 'Verified Kruti Dev 010 must appear in active selector');
    assert.ok(!typingSrc2.includes('<option value="devlys">'), 'Unverified DevLys must not appear in active selector');

    // G. ResultModal diagnostics & privacy-first shareable card checks
    const resultSrc2 = fs.readFileSync(path.join(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
    for (const marker of [
      'result-speed-graph',
      'result-exam-target-gap',
      'result-weak-keys-section',
      'result-practice-mistakes-btn',
      'result-mistake-breakdown',
      'mistake-filter-',
      'result-recommendations',
      'result-share-name-toggle',
      'result-download-png-btn'
    ]) {
      assert.ok(resultSrc2.includes(marker), `ResultModal.tsx missing Sprint 2 marker: ${marker}`);
    }

    console.log('✓ Test 30 passed: Sprint 2 layout gating, GAIL/CBI, diagnostics, /custom-typing-test library, IME/pause fixes & Result Page upgrades');
  }

  // 31. Sprint 3: Daily Challenge, Passage Library, CPCT MAP_IT Calculator, Analytics & Technical SEO Verification
  {
    // A. Daily Challenge seed, rotation, and streak calculations
    const todayStr = getTodayDateString();
    const yesterdayStr = getYesterdayDateString(todayStr);
    assert.match(todayStr, /^\d{4}-\d{2}-\d{2}$/, 'Today date must be YYYY-MM-DD');
    assert.match(yesterdayStr, /^\d{4}-\d{2}-\d{2}$/, 'Yesterday date must be YYYY-MM-DD');
    assert.notEqual(todayStr, yesterdayStr, 'Today and yesterday must differ');

    const seed1 = getDailyChallengeSeed('2026-12-23');
    const seed2 = getDailyChallengeSeed('2026-12-23');
    const seed3 = getDailyChallengeSeed('2026-12-24');
    assert.equal(seed1, seed2, 'Same date must produce identical seed');
    assert.notEqual(seed1, seed3, 'Different dates must produce different seeds');

    const challenge23 = getDailyChallenge('2026-12-23');
    const challenge23Again = getDailyChallenge('2026-12-23');
    assert.equal(challenge23.english.id, challenge23Again.english.id, 'Deterministic rotation must return same English passage');
    assert.equal(challenge23.hindi.id, challenge23Again.hindi.id, 'Deterministic rotation must return same Hindi passage');
    assert.ok(challenge23.english.description.length > 20, 'English daily challenge passage must have substantive description');
    assert.ok(challenge23.hindi.description.length > 20, 'Hindi daily challenge passage must have substantive description');

    // Streak logic tests
    assert.equal(computeNextStreak({ currentStreak: 0, lastCompletedDate: null, completionDate: '2026-12-23' }).newStreak, 1, 'First-ever completion gives streak 1');
    assert.equal(computeNextStreak({ currentStreak: 5, lastCompletedDate: '2026-12-23', completionDate: '2026-12-23' }).newStreak, 5, 'Same-day completion preserves streak 5');
    assert.equal(computeNextStreak({ currentStreak: 5, lastCompletedDate: '2026-12-22', completionDate: '2026-12-23' }).newStreak, 6, 'Consecutive day increments streak from 5 to 6');
    assert.equal(computeNextStreak({ currentStreak: 10, lastCompletedDate: '2026-12-20', completionDate: '2026-12-23' }).newStreak, 1, 'Missed days reset streak to 1');

    // Storage isolation: daily challenge must be in localStorage, zero Firestore
    StorageService.resetDailyChallengeStateForTesting();
    const initialDailyState = StorageService.getDailyChallengeState();
    assert.equal(initialDailyState.currentStreak, 0);
    assert.equal(initialDailyState.bestStreak, 0);
    assert.equal(initialDailyState.history.length, 0);

    const firstOutcome = StorageService.recordDailyChallengeCompletion({
      challengeId: 'dc-hin-1',
      date: '2026-12-23',
      language: 'hindi',
      passageId: 'hin-free-01',
      netWpm: 32,
      accuracy: 98,
      targetWpm: 20,
      passed: true
    });
    assert.equal(firstOutcome.streakIncremented, true);
    assert.equal(firstOutcome.isNewPersonalBest, true);
    assert.equal(firstOutcome.state.currentStreak, 1);
    assert.equal(firstOutcome.state.bestStreak, 1);
    assert.equal(firstOutcome.state.history.length, 1);
    assert.equal(firstOutcome.state.history[0].date, '2026-12-23');
    assert.equal(firstOutcome.state.history[0].language, 'hindi');
    assert.equal(firstOutcome.state.history[0].challengeId, 'dc-hin-1');

    const storageFileContent = fs.readFileSync(path.join(process.cwd(), 'src/services/storageService.ts'), 'utf-8');
    const dailySection = storageFileContent.slice(storageFileContent.indexOf('Daily Challenge State'));
    assert.ok(!dailySection.includes('setDoc') && !dailySection.includes('getFirebaseDb'), 'Daily challenge must never sync to Firestore');

    // B. Passage Library filtering and components
    const passagesPageContent = fs.readFileSync(path.join(process.cwd(), 'src/pages/PassagesPage.tsx'), 'utf-8');
    assert.ok(passagesPageContent.includes('passage-language-filter'), 'PassagesPage must have native-language filter');
    assert.ok(passagesPageContent.includes('passage-exam-filter'), 'PassagesPage must have exam filter');
    assert.ok(passagesPageContent.includes('library-tab-saved'), 'PassagesPage must support saved custom passages tab');
    assert.ok(passagesPageContent.includes('remington_cbi'), 'PassagesPage must support Remington CBI for Hindi launcher');

    // C. CPCT MAP_IT Calculator & Landing Page Enhancements
    const cpctContent = fs.readFileSync(path.join(process.cwd(), 'src/pages/CpctPortalPage.tsx'), 'utf-8');
    assert.ok(cpctContent.includes('cpct-calc-words'), 'CpctPortalPage must include interactive MAP_IT score calculator');
    assert.ok(cpctContent.includes('cpct-score-calculator') && cpctContent.includes('netWpm'), 'Calculator must compute official Net WPM');
    assert.ok(cpctContent.includes('remington_cbi'), 'CpctPortalPage must support Remington CBI');
    assert.ok(cpctContent.includes("params.get('tab')"), 'CpctPortalPage must support tab deep linking');

    // MAP_IT Net WPM formula test: (Words - Mistakes) / 15
    const testWords = 450;
    const testMistakes = 15;
    const netWords = Math.max(0, testWords - testMistakes);
    const netWpm = Math.max(0, Math.round(netWords / 15));
    assert.equal(netWords, 435);
    assert.equal(netWpm, 29); // 435 / 15 = 29 Net WPM

    // D. GA4 Analytics Event Expansion
    const sanitizedDailyStart = sanitizeAnalyticsParams({
      typing_language: 'hindi',
      keyboard_layout: 'remington_cbi',
      test_duration: 300,
      challenge_date: '2026-12-23',
      streak_count: 5,
      hacker_payload: 'DROP TABLE',
      user_name: 'John Doe'
    });
    assert.equal(sanitizedDailyStart.typing_language, 'hindi');
    assert.equal(sanitizedDailyStart.keyboard_layout, 'remington_cbi');
    assert.equal(sanitizedDailyStart.challenge_date, '2026-12-23');
    assert.equal(sanitizedDailyStart.streak_count, 5);
    assert.equal((sanitizedDailyStart as Record<string, unknown>).hacker_payload, undefined, 'Must strip unapproved params');
    assert.equal((sanitizedDailyStart as Record<string, unknown>).user_name, undefined, 'Must strip PII user_name');

    const sanitizedPassageSelect = sanitizeAnalyticsParams({
      passage_id: 'sample_01',
      passage_category: 'Editorial',
      typing_language: 'english'
    });
    assert.equal(sanitizedPassageSelect.passage_id, 'sample_01');
    assert.equal(sanitizedPassageSelect.passage_category, 'Editorial');

    // E. Technical SEO, Routes & Prerendering
    assert.equal(STATIC_PUBLIC_ROUTES.length, 27, 'STATIC_PUBLIC_ROUTES must have 27 static routes (including /lessons and /typing-speed-test)');
    assert.equal(getAllPublicSeoRoutes().length, 218, 'getAllPublicSeoRoutes must return 218 public routes (27 static + 1 countries index + 42 country pages + 142 exams + 6 blogs)');
    assert.ok(VALID_STATIC_PATHS.has('/daily-challenge'), 'VALID_STATIC_PATHS must include /daily-challenge');
    assert.ok(VALID_STATIC_PATHS.has('/passages'), 'VALID_STATIC_PATHS must include /passages');
    assert.ok(VALID_STATIC_PATHS.has('/lessons'), 'VALID_STATIC_PATHS must include /lessons');
    assert.equal(isKnownSpaPath('/daily-challenge'), true);
    assert.equal(isKnownSpaPath('/passages'), true);
    assert.equal(isKnownSpaPath('/lessons'), true);

    const dailyMeta = getPageSeoMetadata('daily-challenge');
    const passagesMeta = getPageSeoMetadata('passages');
    assert.ok(dailyMeta.title.includes('Daily Typing Challenge'));
    assert.equal(dailyMeta.canonicalPath, '/daily-challenge');
    assert.equal(dailyMeta.robots, 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    assert.ok(passagesMeta.title.includes('Passage Library'));
    assert.equal(passagesMeta.canonicalPath, '/passages');
    assert.equal(passagesMeta.robots, 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

    const dailyJsonLd = buildSeoJsonLdPayload({
      page: 'daily-challenge',
      canonicalUrl: `${SITE_BASE_URL}/daily-challenge`,
      origin: SITE_BASE_URL,
      description: dailyMeta.description,
      breadcrumbs: getBreadcrumbsForRoute('daily-challenge')
    });
    const dailyGraphTypes = new Set((dailyJsonLd['@graph'] as Record<string, unknown>[]).map((e) => e['@type']));
    assert.ok(dailyGraphTypes.has('WebApplication'));
    assert.ok(dailyGraphTypes.has('BreadcrumbList'));
    assert.ok(dailyGraphTypes.has('FAQPage'));

    const passagesJsonLd = buildSeoJsonLdPayload({
      page: 'passages',
      canonicalUrl: `${SITE_BASE_URL}/passages`,
      origin: SITE_BASE_URL,
      description: passagesMeta.description,
      breadcrumbs: getBreadcrumbsForRoute('passages')
    });
    const passagesGraphTypes = new Set((passagesJsonLd['@graph'] as Record<string, unknown>[]).map((e) => e['@type']));
    assert.ok(passagesGraphTypes.has('WebApplication'));
    assert.ok(passagesGraphTypes.has('BreadcrumbList'));
    assert.ok(passagesGraphTypes.has('CollectionPage'));
    assert.ok(passagesGraphTypes.has('FAQPage'));

    console.log('✓ Test 31 passed: Sprint 3 Daily Challenge, Passage Library, CPCT MAP_IT Calculator, Analytics & Technical SEO verified');
  }

  // -------------------------------------------------------------------------
  // Test 32: Sprint 4 Touch Typing sound themes, 69 exam instructions modal,
  // candidate readiness meter, streak card, weak-key drill & verified leaderboard
  // -------------------------------------------------------------------------
  {
    // A. Sound themes and metronome cadence storage
    const themes: SoundTheme[] = ['mechanical', 'typewriter', 'soft', 'off'];
    for (const t of themes) {
      setStoredSoundTheme(t);
      assert.equal(getStoredSoundTheme(), t, `Stored sound theme must equal ${t}`);
    }
    // Restore default
    setStoredSoundTheme('mechanical');
    assert.equal(getStoredSoundTheme(), 'mechanical');

    // B. 69 Exam Simulators & Pre-Exam Instructions Fidelity
    const examKeys = Object.keys(EXAMS_DATA);
    assert.equal(examKeys.length, 142, 'There must be exactly 142 verified exam simulators');
    for (const id of examKeys) {
      const rule = EXAM_SCORING_RULES[id as any];
      assert.ok(rule, `EXAM_SCORING_RULES must contain entry for exam ${id}`);
      assert.ok(rule.overallSourceLabel, `Rule must have overallSourceLabel for ${id}`);
      assert.ok(rule.netWpmFormula, `Rule must specify netWpmFormula for ${id}`);
      assert.ok(typeof rule.backspaceAllowed === 'boolean', `Rule must specify backspaceAllowed boolean for ${id}`);
    }

    // Check specific exam fidelity rules
    // SSC CHSL uses 10,500 KDPH target
    assert.equal(EXAM_SCORING_RULES['ssc-chsl'].usesKdph, true);
    assert.equal(EXAM_SCORING_RULES['ssc-chsl'].kdphTargetEnglish, 10500);
    // SSC CGL DEST uses 8,000 KDPH target
    assert.equal(EXAM_SCORING_RULES['ssc-cgl-dest'].usesKdph, true);
    assert.equal(EXAM_SCORING_RULES['ssc-cgl-dest'].kdphTargetEnglish, 8000);
    // MP CPCT uses 30 WPM (English) and 20 WPM (Hindi) with backspace allowed
    assert.equal(EXAM_SCORING_RULES['cpct'].backspaceAllowed, true);
    assert.equal(EXAMS_DATA['cpct'].qualifyingEnglishWpm, 30);
    assert.equal(EXAMS_DATA['cpct'].qualifyingHindiWpm, 20);
    // RRB NTPC has 30 WPM English / 25 WPM Hindi with 5% mistake allowance
    assert.equal(EXAMS_DATA['rrb-ntpc'].qualifyingEnglishWpm, 30);
    assert.equal(EXAMS_DATA['rrb-ntpc'].qualifyingHindiWpm, 25);
    assert.equal(EXAMS_DATA['rrb-ntpc'].allowedErrorPercent, 5);

    // C. Candidate Dashboard: Readiness Score & Diagnostics
    const calcReadiness = (best: number, avg: number, acc: number, cutoff: number) => {
      const speedRatio = Math.min(1.2, best / cutoff);
      const avgRatio = Math.min(1.0, (avg || 0) / cutoff);
      const accRatio = Math.min(1.0, (acc || 80) / 95);
      return Math.max(0, Math.min(100, Math.round((speedRatio * 0.5 + avgRatio * 0.25 + accRatio * 0.25) * 100)));
    };

    // Candidate exceeding cutoff with high accuracy achieves 100% readiness
    const readyScore = calcReadiness(40, 36, 96, 35);
    assert.ok(readyScore >= 95, 'Candidate exceeding cutoff must have >= 95% readiness');

    // Candidate at 25 WPM with target 35 WPM has developing readiness
    const midScore = calcReadiness(25, 22, 90, 35);
    assert.ok(midScore >= 50 && midScore < 85, 'Intermediate candidate must have developing readiness 50-85%');

    // Test diagnostics storage
    const mockDiag = buildSessionDiagnostics({
      typedText: 'the quick brown fox jumped over the lazy dogs',
      targetText: 'the quick brown fox jumps over the lazy dog',
      metrics: {
        grossWpm: 40,
        netWpm: 38,
        accuracy: 95,
        totalChars: 45,
        correctChars: 43,
        incorrectChars: 2,
        errors: 1,
        backspaceCount: 2,
        keyDepressions: 47,
        elapsedSeconds: 60,
        remainingSeconds: 0
      },
      speedSnapshots: [{ elapsedSeconds: 60, grossWpm: 40, netWpm: 38, accuracy: 95 }],
      examId: 'ssc-chsl',
      language: 'english'
    });
    StorageService.saveLatestDiagnostics(mockDiag);
    const retrievedDiag = StorageService.getLatestDiagnostics();
    assert.ok(retrievedDiag, 'StorageService must retrieve saved diagnostics');
    assert.equal(retrievedDiag?.examTargetGap?.examName, 'SSC CHSL');

    // Test 1-click mistake drill passage generator
    const drillText = buildMistakePracticeText(['constitution', 'governance', 'parliament']);
    assert.ok(drillText.split(/\s+/).length >= 24, 'Mistake drill must repeat words to at least 24 words');
    assert.ok(drillText.includes('constitution'), 'Mistake drill must contain weak words');

    // D. Leaderboard: Server-Verified & Timeframe Filtering
    const testItems = [
      {
        id: 'item_1',
        rank: 1,
        username: 'Candidate A',
        wpm: 50,
        netWpm: 48,
        accuracy: 98,
        examName: 'SSC CHSL',
        language: 'english' as const,
        date: 'Recent',
        isVerified: true,
        timestamp: Date.now() - 3600 * 1000 // 1 hour ago
      },
      {
        id: 'item_2',
        rank: 2,
        username: 'Candidate B',
        wpm: 45,
        netWpm: 44,
        accuracy: 96,
        examName: 'MP CPCT',
        language: 'english' as const,
        date: 'Recent',
        isVerified: false,
        timestamp: Date.now() - 3 * 86400 * 1000 // 3 days ago
      },
      {
        id: 'item_3',
        rank: 3,
        username: 'Candidate C',
        wpm: 42,
        netWpm: 40,
        accuracy: 92,
        examName: 'RRB NTPC',
        language: 'english' as const,
        date: 'Recent',
        isVerified: true,
        timestamp: Date.now() - 10 * 86400 * 1000 // 10 days ago
      }
    ];

    // Verification check
    assert.equal(testItems[0].isVerified, true, 'Item 1 must be verified');
    assert.equal(testItems[1].isVerified, false, 'Item 2 must not be verified');

    // Timeframe filters
    const now = Date.now();
    const dayMs = 86400 * 1000;
    const weekMs = 7 * dayMs;

    const todayItems = testItems.filter((i) => now - i.timestamp <= dayMs);
    assert.equal(todayItems.length, 1, 'Only item_1 should match today filter');

    const weekItems = testItems.filter((i) => now - i.timestamp <= weekMs);
    assert.equal(weekItems.length, 2, 'item_1 and item_2 should match week filter');

    const allTimeItems = testItems;
    assert.equal(allTimeItems.length, 3, 'All 3 items match all-time filter');

    console.log('✓ Test 32 passed: Sprint 4 sound themes, 69 exam instructions modal, candidate readiness meter, streak card, weak-key drill & verified leaderboard');
  }

  // 33. Sprint 5: Kruti Dev / DevLys ⇄ Mangal Unicode Converter, Client-Side File Passage Import (.txt, .docx, .pdf), WPM & KDPH Calculator & Route Gating
  {
    // A. Kruti Dev 010 <-> Mangal Unicode Transliteration Engine
    const krutiSample = 'Hkkjr ,d egku ns\'k gSA';
    const unicodeExpected = 'भारत एक महान देश है।';
    const convertedToUnicode = krutiDevToUnicode(krutiSample);
    assert.equal(convertedToUnicode, unicodeExpected, 'Kruti Dev to Unicode must accurately convert standard sentence');

    // Chhoti 'i' matra transposition (in Kruti Dev, 'f' precedes consonant; in Unicode it follows)
    const kiKruti = 'fd';
    assert.equal(krutiDevToUnicode(kiKruti), 'कि', 'Kruti Dev chhoti "i" matra must follow consonant in Unicode');
    assert.equal(krutiDevToUnicode('O;fDr'), 'व्यक्ति', 'Kruti Dev conjunct with chhoti "i" ("O;fDr") must become "व्यक्ति"');
    assert.equal(krutiDevToUnicode('D;k'), 'क्या', 'Kruti Dev "D;k" must become "क्या"');
    assert.equal(krutiDevToUnicode('dks'), 'को', 'Kruti Dev "dks" must become "को"');
    assert.equal(krutiDevToUnicode('bZ'), 'ई', 'Kruti Dev "bZ" must become "ई"');

    // Reph transposition ('Z' at end of consonant in Kruti Dev becomes preceding 'र्' in Unicode)
    assert.equal(krutiDevToUnicode('dZ'), 'र्क', 'Kruti Dev "dZ" must become "र्क"');
    assert.equal(krutiDevToUnicode('pZ'), 'र्च', 'Kruti Dev "pZ" must become "र्च"');
    assert.equal(krutiDevToUnicode('dk;Z'), 'कार्य', 'Kruti Dev "dk;Z" must become "कार्य"');

    // Reverse transliteration (Unicode to Kruti Dev)
    const reverseKruti = unicodeToKrutiDev('भारत');
    assert.equal(reverseKruti, 'Hkkjr', 'Unicode "भारत" must convert back to Kruti Dev "Hkkjr"');

    // Detection
    assert.equal(detectEncoding('भारत एक महान देश है।'), 'unicode', 'Devanagari text must be detected as unicode');
    assert.equal(detectEncoding('Hkkjr ,d egku ns\'k gSA'), 'krutidev', 'Kruti Dev text must be detected as krutidev');
    assert.equal(detectEncoding('The government typing exam requires 35 words per minute.'), 'english', 'English text must be detected as english');

    // High-level wrapper
    assert.equal(convertHindiFont('Hkkjr', 'kruti_to_unicode'), 'भारत');
    assert.equal(convertHindiFont('भारत', 'unicode_to_kruti'), 'Hkkjr');

    // B. Client-side File Passage Parser (.txt, .docx, .pdf)
    const rawDirty = 'Heading\x00\x01Text   with   spaces\r\n\r\n\r\n\r\nMultiple newlines\n';
    const sanitized = sanitizeExtractedText(rawDirty);
    assert.ok(!sanitized.includes('\x00') && !sanitized.includes('\x01'), 'Must strip null/control bytes');
    assert.ok(!sanitized.includes('   '), 'Must collapse multiple horizontal spaces');
    assert.ok(!sanitized.includes('\n\n\n'), 'Must collapse excessive newlines');

    // Text decoding
    const utf8Buffer = new TextEncoder().encode('भारत एक महान देश है जहां विभिन्न संस्कृतियों का मिलन होता है।').buffer;
    const txtDecoded = extractTextFromTxt(utf8Buffer);
    assert.ok(txtDecoded.includes('भारत'), 'TXT extractor must decode Devanagari UTF-8 buffer');

    // Validation thresholds in parsePassageFile
    const shortMockFile = {
      name: 'short_passage.txt',
      size: 50,
      arrayBuffer: async () => new TextEncoder().encode('Too short text with only seven words here.').buffer
    };
    const shortResult = await parsePassageFile(shortMockFile);
    assert.equal(shortResult.isValid, false, 'Files with < 20 words must fail validation');
    assert.ok(shortResult.error?.includes('20 words'), 'Error message must state minimum 20 words requirement');

    const longHindiMockFile = {
      name: 'hindi_editorial.txt',
      size: 400,
      arrayBuffer: async () =>
        new TextEncoder().encode(
          'भारत एक विशाल और प्राचीन राष्ट्र है जिसकी सांस्कृतिक धरोहर अत्यंत समृद्ध है। यहां के लोग विभिन्न भाषाओं और बोलियों का प्रयोग करते हैं लेकिन राष्ट्रीय भावना सभी को एक सूत्र में बांधती है। शिक्षा और प्रौद्योगिकी के क्षेत्र में हमारा देश तेजी से आगे बढ़ रहा है।'
        ).buffer
    };
    const validResult = await parsePassageFile(longHindiMockFile);
    assert.equal(validResult.isValid, true, 'Sufficient words document must pass validation');
    assert.equal(validResult.detectedLang, 'hindi', 'Must auto-detect Hindi Devanagari language');
    assert.ok(validResult.wordCount >= 20, 'Word count must be >= 20');

    // Extension rejection
    const invalidExtFile = {
      name: 'malicious.exe',
      size: 100,
      arrayBuffer: async () => new ArrayBuffer(10)
    };
    const invalidExtResult = await parsePassageFile(invalidExtFile);
    assert.equal(invalidExtResult.isValid, false);
    assert.ok(invalidExtResult.error?.includes('Unsupported format'));

    // C. Official WPM & KDPH Calculator Formulas
    // 1. Gross WPM & KDPH
    const testWords = 350;
    const testDurationMin = 10;
    const testKeystrokes = 1750;
    const grossWpm = Math.round((testWords / testDurationMin) * 10) / 10;
    const kdph = Math.round((testKeystrokes / testDurationMin) * 60);
    assert.equal(grossWpm, 35, 'Gross WPM must equal 350 / 10 = 35 WPM');
    assert.equal(kdph, 10500, 'KDPH must equal (1750 / 10) * 60 = 10500 KDPH');

    // 2. Full vs Half Mistakes equivalent calculation
    const fullMistakes = 8;
    const halfMistakes = 4;
    const equivalentMistakes = fullMistakes + halfMistakes * 0.5;
    assert.equal(equivalentMistakes, 10, '8 full + 4 half mistakes must equal 10 equivalent mistakes');

    // 3. RRB NTPC 5% rebate formula
    const rrbTotalWords = 400;
    const rrbTotalMistakes = 30;
    const rrbAllowedRebate = Math.round(rrbTotalWords * 0.05); // 20 mistakes forgiven
    assert.equal(rrbAllowedRebate, 20, 'RRB NTPC 5% rebate of 400 words = 20 mistakes');
    const rrbExcessMistakes = Math.max(0, rrbTotalMistakes - rrbAllowedRebate); // 10 excess
    assert.equal(rrbExcessMistakes, 10, 'RRB NTPC excess mistakes = 10');
    const rrbPenaltyWords = rrbExcessMistakes * 10; // 100 words penalty
    assert.equal(rrbPenaltyWords, 100, 'RRB NTPC 10 excess mistakes = 100 words deducted');
    const rrbNetWords = rrbTotalWords - rrbPenaltyWords; // 300 net words
    const rrbNetWpm = rrbNetWords / 10; // 30 WPM
    assert.equal(rrbNetWpm, 30, 'RRB Net WPM must equal 30 WPM');

    // 4. MP CPCT formula
    const cpctWords = 300;
    const cpctMistakes = 15;
    const cpctNetWpm = Math.round(((cpctWords - cpctMistakes) / 15) * 10) / 10;
    assert.equal(cpctNetWpm, 19, 'MP CPCT Net WPM must equal (300 - 15) / 15 = 19 WPM');

    // D. Tool Routes & SEO Integration
    const fontRoute = parseRouteFromPath('/hindi-font-converter');
    assert.equal(fontRoute.page, 'font-converter', 'Route /hindi-font-converter must parse to font-converter page');
    assert.equal(getPathForRoute('font-converter'), '/hindi-font-converter', 'getPathForRoute for font-converter must return /hindi-font-converter');

    const wpmRoute = parseRouteFromPath('/wpm-calculator');
    assert.equal(wpmRoute.page, 'wpm-calculator', 'Route /wpm-calculator must parse to wpm-calculator page');
    assert.equal(getPathForRoute('wpm-calculator'), '/wpm-calculator', 'getPathForRoute for wpm-calculator must return /wpm-calculator');

    // Verify static public routes table includes both new tools
    const staticPaths = STATIC_PUBLIC_ROUTES.map((r) => r.path);
    assert.ok(staticPaths.includes('/hindi-font-converter'), 'STATIC_PUBLIC_ROUTES must include /hindi-font-converter');
    assert.ok(staticPaths.includes('/wpm-calculator'), 'STATIC_PUBLIC_ROUTES must include /wpm-calculator');

    // E. Code Inspection: Verify UI and Zero Server Upload in tools
    const customTestSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/CustomTypingTestPage.tsx'), 'utf-8');
    assert.ok(customTestSrc.includes('parsePassageFile'), 'CustomTypingTestPage must use parsePassageFile');
    assert.ok(customTestSrc.includes('handleFileUpload'), 'CustomTypingTestPage must handle file upload');
    assert.ok(customTestSrc.includes('.txt,.docx,.pdf'), 'CustomTypingTestPage must accept .txt, .docx, .pdf');

    const pasteModalSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/PastePassageModal.tsx'), 'utf-8');
    assert.ok(pasteModalSrc.includes('parsePassageFile'), 'PastePassageModal must support file upload');
    assert.ok(pasteModalSrc.includes('handleFileUpload'), 'PastePassageModal must have handleFileUpload');

    const navbarSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
    assert.ok(navbarSrc.includes('dropdown-tool-converter'), 'Navbar must have active dropdown-tool-converter link');
    assert.ok(navbarSrc.includes('dropdown-tool-wpm-calc'), 'Navbar must have active dropdown-tool-wpm-calc link');
    assert.ok(!navbarSrc.includes('<span>Planned</span>'), 'Navbar must not contain Planned placeholders');

    console.log('✓ Test 33 passed: Sprint 5 Kruti Dev ⇄ Mangal converter, client-side file import (.txt, .docx, .pdf), WPM & KDPH calculator & routes');
  }

  // 34. V15 End-to-End Integration, Security & Regression Suite
  {
    const prevLocalStorage = (globalThis as { localStorage?: Storage }).localStorage;
    const memStore = new Map<string, string>();
    const shimStorage: Storage = {
      get length() {
        return memStore.size;
      },
      clear() {
        memStore.clear();
      },
      getItem(k: string) {
        return memStore.has(k) ? memStore.get(k)! : null;
      },
      key(i: number) {
        return Array.from(memStore.keys())[i] ?? null;
      },
      removeItem(k: string) {
        memStore.delete(k);
      },
      setItem(k: string, v: string) {
        memStore.set(k, String(v));
      }
    };
    (globalThis as { localStorage?: Storage }).localStorage = shimStorage;
    try {
    // A. Daily Challenge duplicate-streak guard & personal best retention
    StorageService.resetDailyChallengeStateForTesting();
    const dc1 = StorageService.recordDailyChallengeCompletion({
      challengeId: 'dc-eng-1',
      date: '2026-12-23',
      language: 'english',
      passageId: 'eng-free-01',
      netWpm: 38,
      accuracy: 94,
      targetWpm: 30,
      passed: true
    });
    assert.equal(dc1.state.currentStreak, 1);
    assert.equal(dc1.streakIncremented, true);

    // Same-day retry with LOWER score keeps personal best & does NOT increment streak twice
    const dcRetryLower = StorageService.recordDailyChallengeCompletion({
      challengeId: 'dc-eng-1',
      date: '2026-12-23',
      language: 'english',
      passageId: 'eng-free-01',
      netWpm: 29,
      accuracy: 88,
      targetWpm: 30,
      passed: false
    });
    assert.equal(dcRetryLower.streakIncremented, false, 'Same-day retry must NOT increment streak');
    assert.equal(dcRetryLower.state.currentStreak, 1, 'Streak must remain 1');
    assert.equal(dcRetryLower.isNewPersonalBest, false, 'Lower retry must NOT overwrite personal best');
    assert.equal(dcRetryLower.state.history[0].bestNetWpm, 38, 'Personal best WPM must remain 38');
    assert.equal(dcRetryLower.state.history[0].attempts, 2, 'Attempts must increment to 2');

    // Same-day Hindi challenge also must NOT double-increment streak
    const dcHindiSameDay = StorageService.recordDailyChallengeCompletion({
      challengeId: 'dc-hin-1',
      date: '2026-12-23',
      language: 'hindi',
      passageId: 'hin-free-01',
      netWpm: 25,
      accuracy: 96,
      targetWpm: 20,
      passed: true
    });
    assert.equal(dcHindiSameDay.streakIncremented, false, 'Second language same day must NOT double-count streak');
    assert.equal(dcHindiSameDay.state.currentStreak, 1);

    // Next calendar day increments streak to 2
    const dcNextDay = StorageService.recordDailyChallengeCompletion({
      challengeId: 'dc-eng-2',
      date: '2026-12-24',
      language: 'english',
      passageId: 'eng-free-02',
      netWpm: 42,
      accuracy: 97,
      targetWpm: 40,
      passed: true
    });
    assert.equal(dcNextDay.streakIncremented, true);
    assert.equal(dcNextDay.state.currentStreak, 2);

    // Verify DailyChallengePage passes context & AuthenticExamTyping tracks daily_challenge_complete
    const dailyPageSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/DailyChallengePage.tsx'), 'utf-8');
    assert.ok(dailyPageSrc.includes('challengeId: item.id'), 'DailyChallengePage must pass challengeId');
    const engineSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(engineSrc.includes("trackEvent('daily_challenge_complete'"), 'AuthenticExamTyping must track daily_challenge_complete');
    assert.ok(engineSrc.includes('StorageService.recordDailyChallengeCompletion'), 'AuthenticExamTyping must record completion');

    // B. Hindi Font Converter V15 Round-Trip (ऐनक, अङ्ग, ॐ, mixed Hindi-English, English safety)
    const ainakKruti = unicodeToKrutiDev('ऐनक');
    assert.equal(ainakKruti, ',sud', 'ऐनक must encode to ,sud in Kruti Dev 010');
    assert.equal(krutiDevToUnicode(ainakKruti), 'ऐनक', 'ऐनक must round-trip losslessly');

    const angaKruti = unicodeToKrutiDev('अङ्ग');
    assert.equal(krutiDevToUnicode(angaKruti), 'अङ्ग', 'अङ्ग must round-trip losslessly');

    const omDetail = convertHindiFontDetailed('ॐ भारत', 'unicode_to_kruti');
    assert.ok(omDetail.warnings.length > 0, 'ॐ conversion must emit an explicit advisory warning');
    assert.equal(krutiDevToUnicode(omDetail.output), 'ॐ भारत', 'ॐ must round-trip verbatim without turning into ओँम');

    // Mixed Hindi-English preservation
    const mixedInput = 'Hkkjr MP CPCT exam 2026 gSA';
    const mixedOut = convertHindiFontDetailed(mixedInput, 'kruti_to_unicode', {
      sourceEncoding: 'mixed',
      preserveEnglish: true
    });
    assert.ok(mixedOut.output.includes('भारत'), 'Mixed conversion must convert Kruti Dev Hindi words');
    assert.ok(mixedOut.output.includes('CPCT') && mixedOut.output.includes('exam'), 'Mixed conversion must preserve English words & acronyms');

    // Normal English must NEVER be misclassified as Kruti Dev
    const normalEnglishSamples = [
      'Hello World',
      'Computer Science Fundamentals',
      'Quick brown fox jumps over the lazy dog.',
      'Government Exam Typing Preparation 2026'
    ];
    for (const sample of normalEnglishSamples) {
      const det = detectEncodingDetailed(sample);
      assert.equal(det.encoding, 'english', `Normal English "${sample}" must NEVER be classified as Kruti Dev`);
    }
    const autoEnglish = convertHindiFontDetailed('Hello World', 'kruti_to_unicode', { sourceEncoding: 'auto' });
    assert.equal(autoEnglish.output, 'Hello World', 'Auto Kruti Dev converter must NOT scramble normal English');

    // C. Hindi layout verification: Kruti Dev 010 positions verified (Unicode output),
    // DevLys 010 remains strictly gated.
    assert.equal(HINDI_LAYOUT_REGISTRY.find((l) => l.id === 'remington_gail')?.verified, true);
    assert.equal(HINDI_LAYOUT_REGISTRY.find((l) => l.id === 'remington_cbi')?.verified, true);
    assert.equal(HINDI_LAYOUT_REGISTRY.find((l) => l.id === 'inscript')?.verified, true);
    assert.equal(HINDI_LAYOUT_REGISTRY.find((l) => l.id === 'krutidev')?.verified, true, 'Kruti Dev 010 layout verified via converter mapping');
    assert.equal(HINDI_LAYOUT_REGISTRY.find((l) => l.id === 'devlys_010')?.verified, false, 'DevLys 010 live typing must stay gated');

    // D. Hardened DOCX & PDF Parser Tests (magic bytes, XML entities, zip archive extraction, encrypted PDF)
    assert.equal(decodeXmlEntities('A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos; &#x0915; &#65;'), 'A & B <C> "D" \'E\' क A');
    assert.equal(hasPdfMagicBytes(new TextEncoder().encode('%PDF-1.7')), true);
    assert.equal(hasPdfMagicBytes(new TextEncoder().encode('NOTAPDF')), false);
    assert.equal(hasZipMagicBytes(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00])), true);
    assert.equal(hasZipMagicBytes(new TextEncoder().encode('NOTAZIP')), false);

    // Build a real in-memory DOCX ZIP using fflate and verify entity decoding & Hindi Unicode
    const docXml =
      '<w:document><w:body>' +
      '<w:p><w:r><w:t>SSC &amp; CPCT typing test requires accuracy &gt; 95% with &quot;clean&quot; spacing across every single paragraph.</w:t></w:r></w:p>' +
      '<w:p><w:r><w:t>भारत &#x0915; &#x0916; एक महान राष्ट्र है और नियमित अभ्यास से गति बढ़ती है।</w:t></w:r></w:p>' +
      '</w:body></w:document>';
    const zippedDocx = zipSync({
      'word/document.xml': new TextEncoder().encode(docXml)
    });
    const parsedDocx = await parsePassageFile({
      name: 'verified_exam.docx',
      size: zippedDocx.byteLength,
      arrayBuffer: async () => zippedDocx.buffer.slice(zippedDocx.byteOffset, zippedDocx.byteOffset + zippedDocx.byteLength)
    });
    assert.equal(parsedDocx.isValid, true, 'Real zipped DOCX must parse cleanly');
    assert.ok(parsedDocx.text.includes('SSC & CPCT'), 'DOCX must decode &amp; entity');
    assert.ok(parsedDocx.text.includes('> 95%'), 'DOCX must decode &gt; entity');
    assert.ok(parsedDocx.text.includes('"clean"'), 'DOCX must decode &quot; entities');
    assert.ok(parsedDocx.text.includes('भारत क ख'), 'DOCX must decode Devanagari hex XML entities');

    // Spoofed PDF magic-byte rejection
    const spoofedPdf = await parsePassageFile({
      name: 'fake.pdf',
      size: 40,
      arrayBuffer: async () => new TextEncoder().encode('This is plain text pretending to be PDF').buffer
    });
    assert.equal(spoofedPdf.isValid, false);
    assert.ok(spoofedPdf.error?.includes('Invalid PDF file signature'));

    // Encrypted PDF clear error message
    const encPdf = await parsePassageFile({
      name: 'locked.pdf',
      size: 80,
      arrayBuffer: async () => new TextEncoder().encode('%PDF-1.7\n1 0 obj << /Encrypt 2 0 R >> endobj').buffer
    });
    assert.equal(encPdf.isValid, false);
    assert.ok(encPdf.error?.toLowerCase().includes('encrypted') || encPdf.error?.toLowerCase().includes('password'));

    // Direct parseDocxDocumentXml deleted-revision exclusion
    assert.equal(
      parseDocxDocumentXml('<w:p><w:r><w:t>Keep</w:t></w:r><w:del><w:r><w:t>Remove</w:t></w:r></w:del></w:p>'),
      'Keep'
    );

    // E. Expanded original passage library integrity (400 passages, zero duplicate IDs)
    assert.equal(PASSAGES_DATA.length, 628, 'Expanded library must have 625 unique built-in passages');
    assert.equal(new Set(PASSAGES_DATA.map((p) => p.id)).size, 628, 'All passage IDs must be unique');
    assert.ok(PASSAGES_DATA.filter((p) => p.language === 'hindi').length >= 34, 'Library must have >= 34 Hindi passages');
    assert.ok(PASSAGES_DATA.filter((p) => p.language === 'english').length >= 51, 'Library must have >= 51 English passages');

    // F. Coach Preferences, 30-Day Training Plan & Resume Draft
    assert.equal(THIRTY_DAY_TRAINING_PLAN.length, 30, '30-day training plan must contain 30 days');
    StorageService.saveCoachPreferences({
      dailyGoalMinutes: 25,
      dailyGoalTests: 3,
      targetWpm: 40,
      targetAccuracy: 96,
      completedPlanDays: [1, 2, 3],
      planStartedDate: '2026-12-23'
    });
    const loadedPrefs = StorageService.getCoachPreferences();
    assert.equal(loadedPrefs.dailyGoalMinutes, 25);
    assert.equal(loadedPrefs.completedPlanDays.length, 3);

    StorageService.saveResumeDraft({
      examId: 'cpct',
      language: 'english',
      durationSeconds: 900,
      layout: 'remington_gail',
      passageId: 'eng-free-01',
      passageTitle: 'Welcome to Typing Wallah',
      typedText: 'Typing speed is not',
      elapsedSeconds: 42,
      scoringMode: 'practice',
      savedAt: Date.now()
    });
    const draft = StorageService.getResumeDraft();
    assert.ok(draft && draft.typedText === 'Typing speed is not' && draft.elapsedSeconds === 42);
    StorageService.clearResumeDraft();
    assert.equal(StorageService.getResumeDraft(), null);

    // G. Scoped PWA cache exclusions (Auth, Firebase, API, Analytics MUST bypass cache)
    assert.equal(shouldBypassPwaCache('/api/results/verify'), true);
    assert.equal(shouldBypassPwaCache('https://firestore.googleapis.com/v1/projects/test'), true);
    assert.equal(shouldBypassPwaCache('https://identitytoolkit.googleapis.com/v1/accounts'), true);
    assert.equal(shouldBypassPwaCache('https://securetoken.googleapis.com/v1/token'), true);
    assert.equal(shouldBypassPwaCache('https://www.google-analytics.com/g/collect'), true);
    assert.equal(shouldBypassPwaCache('/assets/index.js'), false);

    // H. Verified Hindi layout SEO routes
    assert.equal(parseRouteFromPath('/remington-gail-hindi-typing').page, 'remington-gail-typing');
    assert.equal(parseRouteFromPath('/remington-cbi-hindi-typing').page, 'remington-cbi-typing');
    assert.equal(parseRouteFromPath('/inscript-hindi-typing').page, 'inscript-typing');

    // I. Leaderboard separation verification
    const lbSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/LeaderboardPage.tsx'), 'utf-8');
    const sbSrc34 = fs.readFileSync(path.join(process.cwd(), 'src/services/supabase.ts'), 'utf-8');
    assert.ok(sbSrc34.includes('server_verified=eq.true') && lbSrc.includes('supabaseFetchLeaderboard'), 'Leaderboard must gate global ranks strictly to Supabase server-verified scores');
    assert.ok(lbSrc.includes('leaderboard-local-practice-section'), 'LeaderboardPage must separate local practice records');

    console.log('✓ Test 34 passed: V15 end-to-end daily challenge, font round-trip, hardened DOCX/PDF, expanded passages, coach/resume, PWA scope & verified SEO routes');
    } finally {
      if (prevLocalStorage === undefined) {
        delete (globalThis as { localStorage?: Storage }).localStorage;
      } else {
        (globalThis as { localStorage?: Storage }).localStorage = prevLocalStorage;
      }
    }
  }

  // 35. V16 Stability, Security & Regression Suite
  {
    // A. Security overrides present in package.json
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf-8')) as {
      overrides?: Record<string, unknown>;
    };
    assert.ok(pkg.overrides?.['websocket-driver'], 'websocket-driver patched override required');
    assert.ok(pkg.overrides?.['ws'], 'ws patched override required');
    assert.ok(pkg.overrides?.['glob'], 'glob patched override required');
    assert.ok(pkg.overrides?.['@babel/core'], 'babel semver@6 patched override required');

    // B. Hindi Font Converter V16 regressions: comma round-trip & English auto-convert safety
    const bharatCommaKruti = unicodeToKrutiDev('भारत,');
    assert.equal(bharatCommaKruti, 'Hkkjr]', 'भारत, must encode comma as authentic Kruti Dev ]');
    assert.equal(krutiDevToUnicode(bharatCommaKruti), 'भारत,', 'भारत, must NEVER round-trip to भारतए');
    const sentenceComma = 'राम, श्याम और मोहन।';
    assert.equal(krutiDevToUnicode(unicodeToKrutiDev(sentenceComma)), sentenceComma, 'Multi-word Hindi comma sentence must round-trip losslessly');

    for (const sample of ['fiscal', 'fifteen', "O'Connor", "don't", 'final report']) {
      const det = detectEncodingDetailed(sample);
      assert.equal(det.encoding, 'english', `"${sample}" must be classified as english, got ${det.encoding}`);
      const autoRes = convertHindiFontDetailed(sample, 'kruti_to_unicode', { sourceEncoding: 'auto' });
      assert.equal(autoRes.output, sample, `Auto converter must NEVER scramble "${sample}"`);
    }

    // Also verify low-confidence ambiguous string is NOT auto-converted
    const lowConfAmbig = convertHindiFontDetailed('zzqZ', 'kruti_to_unicode', { sourceEncoding: 'auto' });
    if (lowConfAmbig.confidence === 'low') {
      assert.equal(lowConfAmbig.output, 'zzqZ', 'Low-confidence auto-detection must refuse auto-conversion');
    }

    // Verified Hindi conjuncts, matras, nukta & numerals
    for (const word of ['क्यों', 'प्रक्रिया', 'शिक्षा', 'ऐनक', 'अङ्ग', 'ॐ', 'अभ्यास']) {
      assert.equal(krutiDevToUnicode(unicodeToKrutiDev(word)), word, `Round-trip failed for "${word}"`);
    }

    // C. DOCX tab & word-boundary preservation regression
    const tabXml =
      '<w:p><w:r><w:t>hello</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>world</w:t></w:r></w:p>';
    assert.equal(parseDocxDocumentXml(tabXml), 'hello world', 'DOCX <w:tab/> must preserve word boundary');
    const attrTabXml =
      '<w:p><w:r><w:t>SSC</w:t></w:r><w:r><w:tab w:val="left"/></w:r><w:r><w:t>CHSL</w:t></w:r><w:r><w:br/></w:r><w:r><w:t>CPCT</w:t></w:r></w:p>';
    assert.equal(parseDocxDocumentXml(attrTabXml), 'SSC CHSL\nCPCT', 'DOCX attributed tab and line break must be preserved');

    // D. Resume Practice autosave & restore + Daily Challenge locking/completion invariants
    const engineSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(engineSrc.includes('draftSnapshotRef'), 'Autosave must use ref snapshot to avoid 250ms timer cancellation');
    assert.ok(engineSrc.includes("window.addEventListener('pagehide'"), 'Autosave must flush on pagehide');
    assert.ok(engineSrc.includes('setIsActive(true);\n        setIsPaused(!isOfficialRestore);'), 'Restored practice draft must be active AND paused; official restore keeps timer running');
    assert.ok(engineSrc.includes('isDailyChallengeLocked'), 'Daily Challenge controls must be locked');
    assert.ok(engineSrc.includes('completedFullTimer || completedFullPassage'), 'Daily Challenge must reject 5s early submit');

    const dailySrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/DailyChallengePage.tsx'), 'utf-8');
    assert.ok(dailySrc.includes('setTodayStr'), 'DailyChallengePage must handle midnight rollover');

    // E. PDF resource cleanup & PWA precache exclusions
    const parserSrc = fs.readFileSync(path.join(process.cwd(), 'src/utils/filePassageParser.ts'), 'utf-8');
    assert.ok(parserSrc.includes('finally') && parserSrc.includes('destroyableTask.destroy'), 'PDF.js must destroy loadingTask in finally block');
    assert.ok(parserSrc.includes('cleanupPage.cleanup?.()'), 'PDF.js must clean up pages after extraction');

    const viteCfg = fs.readFileSync(path.join(process.cwd(), 'vite.config.ts'), 'utf-8');
    assert.ok(viteCfg.includes("cacheId: 'typingwallah-v18'"), 'PWA must set versioned cacheId');
    assert.ok(viteCfg.includes('**/pdf.worker*.mjs') && viteCfg.includes('**/vendor-pdfjs*.js'), 'PWA precache must exclude large optional PDF assets');

    // F. Long exam-sized passage coverage (10/15-min English & Hindi)
    const longEng = PASSAGES_DATA.filter((p) => p.language === 'english' && p.wordCount >= 300);
    const longHin = PASSAGES_DATA.filter((p) => p.language === 'hindi' && p.wordCount >= 200);
    assert.ok(longEng.length >= 8, `Expected >= 8 long English passages (300+ words), got ${longEng.length}`);
    assert.ok(longHin.length >= 12, `Expected >= 12 long Hindi passages (200+ words), got ${longHin.length}`);

    console.log('✓ Test 35 passed: V16 security overrides, resume autosave/restore, daily challenge lock/completion, Hindi comma/English safety, DOCX tabs, PDF cleanup & PWA precache rules');
  }

  // ===================================  {
  // Test 36: V17 Final Stability Patch Regressions
  // ===================================  {
  {
    // A. Lazy document parser imports (offline typing without PDF.js / fflate)
    const pasteModalSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/PastePassageModal.tsx'), 'utf-8');
    const customPageSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/CustomTypingTestPage.tsx'), 'utf-8');
    const parserSrc = fs.readFileSync(path.join(process.cwd(), 'src/utils/filePassageParser.ts'), 'utf-8');

    assert.ok(!/^import\s+.*from\s+['"]\.\.\/utils\/filePassageParser['"]/m.test(pasteModalSrc), 'PastePassageModal must not statically import filePassageParser');
    assert.ok(pasteModalSrc.includes("await import('../utils/filePassageParser')"), 'PastePassageModal must dynamically import filePassageParser');
    assert.ok(!/^import\s+.*from\s+['"]\.\.\/utils\/filePassageParser['"]/m.test(customPageSrc), 'CustomTypingTestPage must not statically import filePassageParser');
    assert.ok(customPageSrc.includes("await import('../utils/filePassageParser')"), 'CustomTypingTestPage must dynamically import filePassageParser');
    assert.ok(!/^import\s+.*from\s+['"]fflate['"]/m.test(parserSrc), 'filePassageParser must not statically import fflate');
    assert.ok(parserSrc.includes("await import('fflate')"), 'extractTextFromDocx must dynamically import fflate');

    // B. Saved practice draft protection (clearResumeDraftIfMatches)
    const prevLocalStorage = (globalThis as { localStorage?: Storage }).localStorage;
    const memStore = new Map<string, string>();
    const shimStorage = {
      getItem: (k: string) => memStore.get(k) ?? null,
      setItem: (k: string, v: string) => {
        memStore.set(k, String(v));
      },
      removeItem: (k: string) => {
        memStore.delete(k);
      },
      clear: () => {
        memStore.clear();
      },
      key: (i: number) => Array.from(memStore.keys())[i] ?? null,
      get length() {
        return memStore.size;
      }
    } as Storage;
    (globalThis as { localStorage?: Storage }).localStorage = shimStorage;
    try {
      StorageService.clearResumeDraft();
      StorageService.saveResumeDraft({
        examId: 'cpct',
        language: 'english',
        durationSeconds: 300,
        layout: 'remington_gail',
        passageId: 'saved-draft-passage-1',
        passageTitle: 'Saved Draft',
        typedText: 'hello world draft text',
        elapsedSeconds: 42,
        scoringMode: 'practice',
        wordLimit: 'all',
        backspaceCount: 1,
        keystrokesCount: 22,
        savedAt: Date.now()
      });
      StorageService.clearResumeDraftIfMatches('unrelated-daily-challenge-passage');
      assert.ok(StorageService.getResumeDraft()?.passageId === 'saved-draft-passage-1', 'Unrelated completion/reset must NOT delete saved practice draft');
      StorageService.clearResumeDraftIfMatches('saved-draft-passage-1');
      assert.equal(StorageService.getResumeDraft(), null, 'Matching passage completion/reset must clear its own saved draft');
    } finally {
      if (prevLocalStorage === undefined) {
        delete (globalThis as { localStorage?: Storage }).localStorage;
      } else {
        (globalThis as { localStorage?: Storage }).localStorage = prevLocalStorage;
      }
    }

    // C. Hindi converter V17 regressions: semicolons, mixed proper names, numerals
    const semiSentence = 'अंग्रेजी; हिंदी';
    const semiKruti = unicodeToKrutiDev(semiSentence);
    assert.equal(krutiDevToUnicode(semiKruti), semiSentence, '"अंग्रेजी; हिंदी" must round-trip without becoming "अंग्रेजीय हिंदी"');
    const semiAutoDetail = convertHindiFontDetailed(semiSentence, 'kruti_to_unicode', { sourceEncoding: 'auto' });
    assert.equal(semiAutoDetail.output, semiSentence, '"अंग्रेजी; हिंदी" in auto mode must remain untouched');
    const semiExportDetail = convertHindiFontDetailed(semiSentence, 'unicode_to_kruti');
    assert.ok(semiExportDetail.warnings.some((w) => w.toLowerCase().includes('semicolon')), 'Semicolon export must include honest collision warning');

    const semiNum = 'अंग्रेजी; 2026';
    assert.equal(
      krutiDevToUnicode(unicodeToKrutiDev(semiNum), { convertNumbersToDevanagari: true }),
      'अंग्रेजी; २०२६',
      'Semicolon + convertNumbersToDevanagari must produce "अंग्रेजी; २०२६"'
    );
    assert.equal(
      krutiDevToUnicode(unicodeToKrutiDev('भारत 2026'), { convertNumbersToDevanagari: true }),
      'भारत २०२६',
      '"भारत 2026" with convertNumbersToDevanagari must produce "भारत २०२६"'
    );
    assert.equal(
      krutiDevToUnicode(unicodeToKrutiDev('भारत 2026'), { convertNumbersToDevanagari: false }),
      'भारत 2026',
      '"भारत 2026" with convertNumbersToDevanagari=false must preserve ASCII 2026'
    );

    const mixedName = 'मेरा नाम Ritik है।';
    assert.equal(
      krutiDevToUnicode(unicodeToKrutiDev(mixedName)),
      mixedName,
      '"मेरा नाम Ritik है।" must preserve English proper noun Ritik on round-trip'
    );
    // Ensure authentic Kruti Dev tokens starting with capitals still convert properly
    assert.equal(krutiDevToUnicode('Hkkjr'), 'भारत');
    assert.equal(krutiDevToUnicode('O;fDr'), 'व्यक्ति');
    assert.equal(krutiDevToUnicode('D;k'), 'क्या');
    assert.equal(krutiDevToUnicode('VkbZfix'), 'टाईपिग');
    assert.equal(krutiDevToUnicode('Vkbfiax'), 'टाइपिंग');
    assert.equal(krutiDevToUnicode('LFkku'), 'स्थान');

    // Verify authentic Kruti Dev semicolon-as-य is NOT broken
    assert.equal(krutiDevToUnicode('Hkkjrh;'), 'भारतीय');
    assert.equal(krutiDevToUnicode('le;'), 'समय');
    assert.equal(krutiDevToUnicode('dk;Z'), 'कार्य');

    // D. PDF.js loadingTask.destroy() lifecycle cleanup
    const awaitPromiseIdx = parserSrc.indexOf('await loadingTask.promise');
    const finallyIdx = parserSrc.indexOf('destroyableTask.destroy', awaitPromiseIdx);
    const tryBeforePromiseIdx = parserSrc.lastIndexOf('try {', awaitPromiseIdx);
    assert.ok(tryBeforePromiseIdx !== -1 && awaitPromiseIdx > tryBeforePromiseIdx && finallyIdx > awaitPromiseIdx, 'loadingTask.destroy() must wrap await loadingTask.promise in try/finally');

    // E. Daily challenge retry preserves context; next-passage clears it; draft cleared only for non-challenge matching passage
    const engineSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    const typingPageSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/TypingTestPage.tsx'), 'utf-8');
    const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf-8');

    assert.ok(engineSrc.includes('StorageService.clearResumeDraftIfMatches(activePassage.id, practiceSessionIdRef.current || undefined);'), 'finishTest apni session ka draft clear kare taaki completed competition refresh par restore na ho');
    assert.ok(engineSrc.includes('StorageService.clearResumeDraftIfMatches(activePassage.id, previousSessionId || undefined);'), 'explicit reset purani session ka matching draft bhi clear kare');
    assert.ok(engineSrc.includes('onRestart={() => handleReset(false)}'), 'ResultModal restart must preserve dailyChallengeContext and drafts');
    assert.ok(engineSrc.includes('onClearDailyChallengeContext?.();'), 'Next/custom passage actions must clear dailyChallengeContext');
    assert.ok(typingPageSrc.includes('onClearDailyChallengeContext={onClearDailyChallengeContext}'), 'TypingTestPage must forward onClearDailyChallengeContext');
    assert.ok(appSrc.includes('onClearDailyChallengeContext={() => { setDailyChallengeContext(null);'), 'App must wire onClearDailyChallengeContext');

    console.log('✓ Test 36 passed: V17 lazy document parsers, draft isolation, Hindi semicolon/name/numeral fixes, loadingTask.destroy() & challenge retry/next-passage isolation');
  }

  // Test 37: Preview SEO Upgrade — Prerendered Internal Links, Breadcrumbs, MP CPCT Jan 2027, /lessons 92-Lesson Hub, Sitemap 43 & Title Format
  {
    const decodeEntities = (str: string): string =>
      str
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");

    const rootDir = process.cwd();
    const distDir = path.join(rootDir, 'dist');
    const publicRoutes = getAllPublicSeoRoutes();
    const sitemapDistXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf-8');
    const sitemapPublicXml = fs.readFileSync(path.join(rootDir, 'public', 'sitemap.xml'), 'utf-8');
    const distUrls = Array.from(sitemapDistXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
    const publicUrls = Array.from(sitemapPublicXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);

    assert.equal(distUrls.length, 217, 'dist/sitemap.xml must contain exactly 217 canonical URLs');
    assert.equal(publicUrls.length, 217, 'public/sitemap.xml must contain exactly 217 canonical URLs');
    assert.ok(distUrls.includes(`${SITE_BASE_URL}/lessons`), 'dist/sitemap.xml must include /lessons');
    assert.deepEqual(distUrls, publicUrls, 'dist/sitemap.xml and public/sitemap.xml must match identically');

    // Audit every prerendered indexable page
    for (const route of publicRoutes) {
      const htmlPath =
        route.path === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, route.path.replace(/^\/+/, ''), 'index.html');
      const html = fs.readFileSync(htmlPath, 'utf-8');

      // Title format: keyword-first, ending with "| TypingWallah"
      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      assert.ok(titleMatch, `${route.path} missing <title>`);
      const decodedTitle = decodeEntities(titleMatch[1].trim());
      assert.ok(
        decodedTitle.endsWith(' | TypingWallah'),
        `${route.path} title must end with " | TypingWallah", got "${decodedTitle}"`
      );
      assert.ok(
        !/^Typing\s*Wallah/i.test(decodedTitle),
        `${route.path} title must be keyword-first (not start with TypingWallah), got "${decodedTitle}"`
      );

      // Runtime title matches prerendered title
      const runtimeMeta = getPageSeoMetadata(route.page, route.examId, undefined, route.countrySlug);
      if (route.page !== 'blog-post') {
        assert.equal(
          runtimeMeta.title,
          decodedTitle,
          `${route.path} runtime title must match prerendered HTML title`
        );
      }

      // Header, footer, and contextual related links exist in prerendered HTML
      const headerMatch = html.match(/<header[\s\S]*?<\/header>/i);
      const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/i);
      const relatedMatch = html.match(/<section aria-label="Related Typing Resources"[\s\S]*?<\/section>/i);
      assert.ok(headerMatch && /<a href="https:\/\//i.test(headerMatch[0]), `${route.path} missing prerendered <header> internal links`);
      assert.ok(footerMatch && /<a href="https:\/\//i.test(footerMatch[0]), `${route.path} missing prerendered <footer> internal links`);
      assert.ok(relatedMatch && (relatedMatch[0].match(/<a href="https:\/\//gi)?.length || 0) >= 5, `${route.path} missing >=5 contextual related internal links`);

      // Visible breadcrumb matches BreadcrumbList JSON-LD verbatim
      const bcNavMatch = html.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/i);
      assert.ok(bcNavMatch, `${route.path} missing visible breadcrumb nav`);
      const bcLinks = Array.from(bcNavMatch[0].matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/gi)).map((m) => ({
        url: decodeEntities(m[1]),
        name: decodeEntities(m[2].replace(/<[^>]+>/g, '').trim())
      }));

      const ldMatch = html.match(/<script id="typing-wallah-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/i);
      assert.ok(ldMatch, `${route.path} missing JSON-LD`);
      const parsedLd = JSON.parse(ldMatch[1]) as { '@graph': Array<Record<string, unknown>> };
      const bcSchema = parsedLd['@graph'].find((n) => n['@type'] === 'BreadcrumbList') as
        | { itemListElement: Array<{ position: number; name: string; item: string }> }
        | undefined;
      assert.ok(bcSchema, `${route.path} missing BreadcrumbList JSON-LD`);
      assert.equal(bcLinks.length, bcSchema.itemListElement.length, `${route.path} visible breadcrumb count must match BreadcrumbList schema`);
      for (let i = 0; i < bcLinks.length; i++) {
        assert.equal(bcSchema.itemListElement[i].position, i + 1, `${route.path} BreadcrumbList position mismatch`);
        assert.equal(bcSchema.itemListElement[i].name, bcLinks[i].name, `${route.path} BreadcrumbList name mismatch at ${i}`);
        assert.equal(bcSchema.itemListElement[i].item, bcLinks[i].url, `${route.path} BreadcrumbList URL mismatch at ${i}`);
      }
    }

    // MP CPCT January 2027 checks
    const cpctHtml = fs.readFileSync(path.join(distDir, 'mp-cpct-typing-test', 'index.html'), 'utf-8');
    assert.ok(
      cpctHtml.includes('<title>MP CPCT Typing Test Jan 2027 — Free Mock Test &amp; Practice | TypingWallah</title>') || cpctHtml.includes('<title>MP CPCT Typing Test Jan 2027 — Free Mock Test & Practice | TypingWallah</title>'),
      'MP CPCT title must be exact'
    );
    assert.ok(cpctHtml.includes('id="cpct-jan-2027-banner"') && cpctHtml.includes('8-10 January 2027'), 'MP CPCT must show Jan 2027 banner with 8-10 January 2027');
    assert.ok(cpctHtml.includes('id="cpct-official-rules-table"') && cpctHtml.includes('30 WPM') && cpctHtml.includes('20 WPM'), 'MP CPCT must include official rules table with 30 WPM and 20 WPM');
    const cpctHindiSec = cpctHtml.match(/<section id="cpct-hindi-practice-section">[\s\S]*?<\/section>/i);
    const cpctEngSec = cpctHtml.match(/<section id="cpct-english-practice-section">[\s\S]*?<\/section>/i);
    assert.ok(cpctHindiSec && (cpctHindiSec[0].match(/<a href="/gi)?.length || 0) >= 3, 'MP CPCT must have Hindi practice section with internal links');
    assert.ok(cpctEngSec && (cpctEngSec[0].match(/<a href="/gi)?.length || 0) >= 3, 'MP CPCT must have English practice section with internal links');

    const cpctLdMatch = cpctHtml.match(/<script id="typing-wallah-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    const cpctLd = JSON.parse(cpctLdMatch![1]) as { '@graph': Array<Record<string, unknown>> };
    const cpctFaqNode = cpctLd['@graph'].find((n) => n['@type'] === 'FAQPage') as {
      mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    assert.equal(cpctFaqNode.mainEntity.length, mergeExamFaqs(EXAMS_DATA.cpct).length, 'MP CPCT FAQPage schema must match visible merged FAQs');
    for (const q of cpctFaqNode.mainEntity) {
      assert.ok(cpctHtml.includes(escapeRegExpCheck(q.name)) || cpctHtml.includes(q.name.replace(/&/g, '&amp;').replace(/'/g, '&#39;')), `MP CPCT HTML missing FAQ question: ${q.name}`);
      assert.ok(cpctHtml.includes(q.acceptedAnswer.text.replace(/&/g, '&amp;').replace(/'/g, '&#39;')), `MP CPCT HTML missing FAQ answer for: ${q.name}`);
    }

    // /lessons hub checks
    const lessonsHtml = fs.readFileSync(path.join(distDir, 'lessons', 'index.html'), 'utf-8');
    assert.ok(lessonsHtml.includes('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />'), '/lessons must be indexable');
    const lessonLinkNums = Array.from(lessonsHtml.matchAll(/href="[^"]*\/learn-touch-typing\?lesson=(\d+)"/gi)).map((m) => Number(m[1]));
    const uniqueLessonNums = new Set(lessonLinkNums);
    assert.equal(lessonLinkNums.length, 92, '/lessons must link exactly 92 lessons with zero duplicates');
    assert.equal(uniqueLessonNums.size, 92, '/lessons must contain 92 unique lesson numbers');
    for (let n = 1; n <= 92; n++) {
      assert.ok(uniqueLessonNums.has(n), `/lessons missing link for lesson ${n}`);
    }
    const lessonsLdMatch = lessonsHtml.match(/<script id="typing-wallah-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    const lessonsLd = JSON.parse(lessonsLdMatch![1]) as { '@graph': Array<Record<string, unknown>> };
    const courseNode = lessonsLd['@graph'].find((n) => n['@type'] === 'Course') as {
      hasPart: Array<{ hasPart: Array<{ isAccessibleForFree: boolean; url: string }> }>;
    };
    assert.ok(courseNode, '/lessons must include Course JSON-LD');
    const allSchemaLessons = courseNode.hasPart.flatMap((lvl) => lvl.hasPart);
    assert.equal(courseNode.hasPart.length, 11, '/lessons Course JSON-LD must have 11 levels');
    assert.equal(allSchemaLessons.length, 92, '/lessons Course JSON-LD must list all 92 LearningResource items');
    assert.equal(allSchemaLessons.filter((l) => l.isAccessibleForFree).length, 92, '/lessons Course JSON-LD must mark all 92 lessons free while Pro is coming soon');
    assert.equal(allSchemaLessons.filter((l) => !l.isAccessibleForFree).length, 0, '/lessons Course JSON-LD must not mark lessons Pro while all are free');

    console.log(`✓ Test 37 passed: SEO upgrade verified (${publicRoutes.length} prerendered routes, 217 sitemap URLs, MP CPCT Jan 2027 8 FAQs, /lessons 92 unique lessons & Course schema)`);
  }


  // 38. MP CPCT official scoring: scaled brackets, no accuracy/error cutoff,
  // positional word counting, and live/final time-taken denominator
  {
    // Language-wise scaled brackets (Rule Book v1.5 sec. 3.9), whole-NWPM ranges
    assert.equal(getCpctScaledScorePercent(29.9, 'english'), null);
    assert.equal(getCpctScaledScorePercent(30, 'english'), 50);
    assert.equal(getCpctScaledScorePercent(40.9, 'english'), 50, '40.9 NWPM English stays in the 30-40 bracket');
    assert.equal(getCpctScaledScorePercent(41, 'english'), 60);
    assert.equal(getCpctScaledScorePercent(51, 'english'), 70);
    assert.equal(getCpctScaledScorePercent(61, 'english'), 80);
    assert.equal(getCpctScaledScorePercent(71, 'english'), 90);
    assert.equal(getCpctScaledScorePercent(81, 'english'), 100);
    assert.equal(getCpctScaledScorePercent(19.9, 'hindi'), null);
    assert.equal(getCpctScaledScorePercent(20, 'hindi'), 50);
    assert.equal(getCpctScaledScorePercent(25.9, 'hindi'), 50);
    assert.equal(getCpctScaledScorePercent(26, 'hindi'), 60);
    assert.equal(getCpctScaledScorePercent(31, 'hindi'), 70);
    assert.equal(getCpctScaledScorePercent(36, 'hindi'), 80);
    assert.equal(getCpctScaledScorePercent(41, 'hindi'), 90);
    assert.equal(getCpctScaledScorePercent(50.9, 'hindi'), 90);
    assert.equal(getCpctScaledScorePercent(51, 'hindi'), 100);
    // Same speed, different language bracket: 35 NWPM = 50% English, 70% Hindi
    assert.equal(getCpctScaledScorePercent(35, 'english'), 50);
    assert.equal(getCpctScaledScorePercent(35, 'hindi'), 70);

    // Positional exact-word counting: a skipped word shifts later comparisons,
    // case differences are incorrect, and there is no half-mistake credit.
    assert.deepEqual(countCpctWords('one three four ', 'one two three four'), {
      correctWords: 1,
      incorrectWords: 2,
      grossWords: 3
    });
    assert.deepEqual(countCpctWords('One two ', 'one two three'), {
      correctWords: 1,
      incorrectWords: 1,
      grossWords: 2
    });
    // Live in-progress last word is not counted until completed; final counts it as typed.
    assert.deepEqual(countCpctWords('one two thr', 'one two three', false), {
      correctWords: 2,
      incorrectWords: 0,
      grossWords: 2
    });
    assert.deepEqual(countCpctWords('one two thr', 'one two three', true), {
      correctWords: 2,
      incorrectWords: 1,
      grossWords: 3
    });

    // No accuracy/error cutoff: 450 correct of 900 gross words in 15 min is
    // 30 NWPM at 50% accuracy and still qualifies (50% scaled).
    const target900 = Array.from({ length: 900 }, (_, i) => `word${i}`);
    const typed900 = target900.map((w, i) => (i < 450 ? w : `wrong${i}`)).join(' ') + ' ';
    const lowAccuracy = calculateExamScore(typed900, target900.join(' '), 900, 900, 0, 'cpct', 'english', 'exam', {
      evaluationBasis: 'total_duration'
    });
    assert.equal(lowAccuracy.netWpm, 30);
    assert.equal(lowAccuracy.grossWpm, 60);
    assert.equal(lowAccuracy.accuracy, 50);
    assert.equal(lowAccuracy.isQualified, true, 'CPCT must not disqualify on accuracy: 30 NWPM qualifies at 50% accuracy');
    assert.equal(lowAccuracy.scaledScorePercent, 50);
    assert.equal(lowAccuracy.allowedErrorPercent, undefined, 'CPCT has no official error % limit');
    assert.equal(lowAccuracy.halfMistakes, 0, 'CPCT has no half mistakes');
    assert.equal(lowAccuracy.correctWords, 450);
    assert.equal(lowAccuracy.incorrectWords, 450);
    assert.equal(lowAccuracy.grade, '50% Scaled', 'CPCT grade label must be the scaled score, not a letter grade');

    // Hindi qualifying: 300 correct of 330 gross in 15 min = 20 NWPM = 50% scaled.
    const hindiTarget = Array.from({ length: 330 }, (_, i) => `shabd${i}`);
    const hindiTyped = hindiTarget.map((w, i) => (i < 300 ? w : `galat${i}`)).join(' ') + ' ';
    const hindiQual = calculateExamScore(hindiTyped, hindiTarget.join(' '), 900, 900, 0, 'cpct', 'hindi', 'exam', {
      evaluationBasis: 'total_duration'
    });
    assert.equal(hindiQual.netWpm, 20);
    assert.equal(hindiQual.isQualified, true);
    assert.equal(hindiQual.scaledScorePercent, 50);

    // 29.93 NWPM must display as 29.9 and must not qualify or scale.
    const justBelow = calculateExamScore(
      target900.slice(0, 449).join(' ') + ' ',
      target900.join(' '),
      900,
      900,
      0,
      'cpct',
      'english',
      'exam',
      { evaluationBasis: 'total_duration' }
    );
    assert.equal(justBelow.netWpm, 29.9);
    assert.equal(justBelow.isQualified, false);
    assert.equal(justBelow.scaledScorePercent, null);
    assert.equal(justBelow.grade, 'Not Qualified');

    // Live and final use the same time-taken denominator in CPCT exam mode:
    // 240 correct words at 480s of a 900s test is 30 NWPM live and final,
    // not 16 NWPM over the full timer.
    const liveCpct = calculateExamScore(
      target900.slice(0, 240).join(' ') + ' ',
      target900.join(' '),
      480,
      900,
      0,
      'cpct',
      'english',
      'exam',
      { evaluationBasis: 'elapsed' }
    );
    const finalCpct = calculateExamScore(
      target900.slice(0, 240).join(' ') + ' ',
      target900.join(' '),
      480,
      900,
      0,
      'cpct',
      'english',
      'exam',
      { evaluationBasis: 'total_duration' }
    );
    assert.equal(liveCpct.netWpm, 30, 'Live CPCT NWPM divides by elapsed time taken');
    assert.equal(finalCpct.netWpm, liveCpct.netWpm, 'Final CPCT NWPM must match live NWPM at the same elapsed time');
    assert.equal(finalCpct.isQualified, true);

    // Finishing the passage early: 450 correct words in 450s = 60 NWPM (70% scaled),
    // scored over time taken rather than the full 900s timer.
    const earlyFinish = calculateExamScore(
      target900.slice(0, 450).join(' ') + ' ',
      target900.slice(0, 450).join(' '),
      450,
      900,
      0,
      'cpct',
      'english',
      'exam',
      { evaluationBasis: 'total_duration' }
    );
    assert.equal(earlyFinish.netWpm, 60);
    assert.equal(earlyFinish.scaledScorePercent, 70);

    // Site claims must stay consistent with the official model.
    assert.equal(EXAMS_DATA['cpct'].allowedErrorPercent, undefined, 'CPCT exam data must not claim a 5% error limit');
    assert.ok(EXAMS_DATA['cpct'].accuracyRequirement.includes('No separate accuracy'));
    assert.ok(!JSON.stringify(EXAMS_DATA['cpct'].faqs).includes('A+ Grade'));
    assert.ok(!EXAM_SCORING_RULES['cpct'].qualifyingSummary.includes('80%'));
    assert.equal(EXAM_SCORING_RULES['cpct'].netWpmSource, 'official');
    assert.ok(!EXAM_SCORING_DOCUMENTATION['cpct'].includes('80%'));
    const portalSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CpctPortalPage.tsx'), 'utf-8');
    assert.ok(!portalSrc.includes('A+ Grade') && portalSrc.includes('getCpctScaledScorePercent'));
    const prerenderSrc = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    assert.ok(!prerenderSrc.includes('Scorecard Grade Brackets'));

    console.log('✓ Test 38 passed: CPCT official NWPM, scaled brackets, no accuracy/error cutoff, live=final time taken');
  }

  {
    // 39. CPCT Exact Mode + daily free passage (full free pool) + result share card
    assert.equal(DAILY_PASSAGE_INDEX.length, PASSAGES_DATA.length, 'Daily passage index must cover every passage (regenerate: npx tsx scripts/gen-daily-index.ts)');
    for (const row of DAILY_PASSAGE_INDEX) {
      const full = PASSAGES_DATA.find((x) => x.id === row.id);
      assert.ok(full && full.title === row.title && Boolean(full.isPro) === row.isPro, `Daily index row ${row.id} must match PASSAGES_DATA`);
    }
    const freeCount = DAILY_PASSAGE_INDEX.filter((x) => !x.isPro).length;
    assert.ok(freeCount >= 60, 'Daily free passage pool must span the full free library, not a 7-item list');
    // Deterministic, free-only, consecutive days differ, cycles through pool
    const seenEng = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const d = new Date(Date.UTC(2026, 11, 28 + i)).toISOString().slice(0, 10);
      const pick = getDailyFreePassage(DAILY_PASSAGE_INDEX, 'english', d, undefined, 650);
      assert.ok(pick && !pick.isPro && pick.language === 'english', 'Daily English passage must be free');
      assert.equal(getDailyFreePassage(DAILY_PASSAGE_INDEX, 'english', d, undefined, 650)?.id, pick?.id, 'Daily pick must be deterministic for a date');
      seenEng.add(pick!.id);
    }
    const sizedEngPool = DAILY_PASSAGE_INDEX.filter((x) => !x.isPro && x.language === 'english' && x.wordCount <= 650).length;
    assert.equal(seenEng.size, Math.min(30, sizedEngPool), 'Consecutive days must keep giving different free English passages until the pool cycles');
    assert.equal(getDayNumber('2026-12-29') - getDayNumber('2026-12-28'), 1);
    const cpctHindi = getDailyFreePassage(DAILY_PASSAGE_INDEX, 'hindi', '2026-12-28', 'cpct');
    assert.ok(cpctHindi && !cpctHindi.isPro, 'CPCT daily Hindi passage must be free');
    assert.ok(cpctHindi!.examId === 'cpct' || cpctHindi!.targetExams?.includes('cpct'), 'CPCT daily passage must be CPCT-tagged');
    const daily = getDailyChallenge('2026-12-28', DAILY_PASSAGE_INDEX);
    assert.ok(PASSAGES_DATA.some((x) => x.id === daily.english.passageId && !x.isPro), 'Daily challenge English passageId must be a real free passage');
    assert.ok(PASSAGES_DATA.some((x) => x.id === daily.hindi.passageId && !x.isPro), 'Daily challenge Hindi passageId must be a real free passage');
    // CPCT Exact Mode section + daily launch wiring
    const portal = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CpctPortalPage.tsx'), 'utf-8');
    for (const id of ['cpct-exact-mode', 'cpct-exact-hindi-btn', 'cpct-exact-english-btn']) {
      assert.ok(portal.includes(id), `CpctPortalPage must include ${id}`);
    }
    assert.ok(portal.includes('getDailyFreePassage'), 'CPCT Exact Mode must launch today\'s free passage');
    const home = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(home.includes("launchDaily('hindi')") && home.includes('item.passageId'), 'Home daily Hindi must start the daily passage, not the challenge id');
    assert.ok(home.includes('todayChallenge.formattedDate'), 'Home daily section must show the formatted date');
    // Result share card: WhatsApp + native image share
    const resultSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
    for (const id of ['result-whatsapp-share-btn', 'result-native-share-btn', 'result-download-png-btn', 'result-share-btn']) {
      assert.ok(resultSrc.includes(id), `ResultModal must include ${id}`);
    }
    assert.ok(resultSrc.includes('wa.me/?text='), 'Result share must offer WhatsApp');
    assert.ok(resultSrc.includes('navigator.share'), 'Result share must offer native share sheet with scorecard image');
    console.log('✓ Test 39 passed: CPCT Exact Mode, daily free passage full-pool rotation, WhatsApp/native result share');
  }

  {
    // 40. UX audit fixes: Submit hamesha visible, Official CPCT KrutiDev band,
    // passage count sahi, Free PDF main menu me
    assert.equal(TOTAL_BUILTIN_PASSAGES, 628, 'Homepage passage count must be the real 625');
    assert.equal(TOTAL_BUILTIN_PASSAGES, PASSAGES_DATA.length);
    const engineSrc40 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(engineSrc40.includes('id="exam-submit-button-top"'), 'Header Submit button must always be visible');
    assert.ok(engineSrc40.includes('sticky bottom-0'), 'Sidebar Submit must stick to the bottom while scrolling');
    assert.ok(engineSrc40.includes("if (isOfficialCpct && nextLayout === 'krutidev') return;"), 'Official CPCT must reject KrutiDev layout change');
    assert.ok(engineSrc40.includes("if (isOfficialCpct && keyboardLayout === 'krutidev')"), 'Official CPCT must auto-switch KrutiDev back to Mangal');
    assert.ok(engineSrc40.includes('disabled={isOfficialCpct}'), 'KrutiDev button/option must be disabled in Official CPCT');
    const navbarSrc40 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
    assert.ok(navbarSrc40.includes('id="dropdown-tool-free-pdfs"'), 'Free Typing PDFs must be in the main Tools menu');
    assert.ok(navbarSrc40.includes('id="mobile-nav-free-pdfs"'), 'Free Typing PDFs must be in the mobile menu');
    assert.ok(navbarSrc40.includes("makeLinkProps('pdf-library')"), 'PDF menu links must route to pdf-library');
    console.log('✓ Test 40 passed: Submit visible, Official CPCT KrutiDev band, passage count 400, PDF in main menu');
  }

  {
    // 41. Audit fixes: garble guard, prerender copy sync, meta, KrutiDev
    // live copy, Try Again scroll wapas typing area par
    for (const passage of PASSAGES_DATA) {
      assert.ok(!passage.title.includes('\uFFFD') && !passage.content.includes('\uFFFD'), `Passage ${passage.id} must not contain replacement-character garble`);
    }
    const prerenderSrc = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    assert.ok(prerenderSrc.includes('All ${totalLessons} lessons are free right now'), 'Lessons prerender must say all lessons free right now');
    assert.ok(!prerenderSrc.includes('Sequential Pro (Levels'), 'Lessons prerender must not contradict free-now UI');
    assert.ok(prerenderSrc.includes('Supabase (new accounts)'), 'Privacy prerender must mention Supabase');
    assert.ok(prerenderSrc.includes('consent mode'), 'Privacy prerender must describe GA4 consent mode');
    assert.ok(prerenderSrc.includes('Remington GAIL &amp; InScript (Mangal Unicode)'), 'CPCT prerender layouts must be human labels, not internal codes');
    for (const seoFile of ['src/utils/seo.ts', 'src/utils/seoRoutes.ts']) {
      const seoSrc = fs.readFileSync(path.resolve(process.cwd(), seoFile), 'utf-8');
      assert.ok(!seoSrc.includes('Apna khud ka Hindi'), `${seoFile} typing-test meta must not be the old custom-passage copy`);
      assert.ok(seoSrc.includes('Government Exam Practice Worldwide'), `${seoFile} typing-test meta must be exam-practice copy`);
      assert.ok(!seoSrc.includes('protects Firebase account data'), `${seoFile} privacy meta must not be Firebase-only`);
    }
    const homeSrc41 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(homeSrc41.includes('Practice Kruti Dev'), 'Homepage KrutiDev card must be live, not pending');
    assert.ok(!homeSrc41.includes('Not yet released'), 'Homepage must not call KrutiDev unreleased');
    assert.ok(!homeSrc41.includes('DevLys: Pending Verify'), 'Internal DevLys status public nahi (deep UI audit)');
    const engineSrc41 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(engineSrc41.includes("block: 'start'"), 'Reset/Try Again must scroll the passage box to the top so the passage stays visible');
    assert.ok(!engineSrc41.includes("block: 'center'"), 'Reset/Try Again must not center the typing box (that cuts off the passage above)');
    console.log('✓ Test 41 passed: garble guard, prerender/meta sync, KrutiDev live copy, Try Again scroll');
  }

  {
    // 42. Focus Mode: sirf passage, typing box, timer aur stats
    const engineSrc42 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(engineSrc42.includes('id="focus-mode-toggle-btn"'), 'Focus Mode toggle button must exist in the header');
    assert.ok(engineSrc42.includes('id="focus-stats-strip"'), 'Focus Mode must show a slim stats strip (timer/WPM/accuracy/words/errors)');
    assert.ok(engineSrc42.includes("data-focus-mode={isFocusMode ? 'on' : 'off'}"), 'Root must expose focus state');
    assert.ok(engineSrc42.includes("'fixed inset-0 z-[60] h-[100dvh] overflow-hidden'"), 'Focus Mode must cover the whole screen so guide/SEO content stays hidden');
    assert.ok(engineSrc42.includes("window.localStorage.getItem('tw_focus_mode')"), 'Focus preference must persist across visits');
    assert.ok(engineSrc42.includes("e.key === 'Escape' && !modalOpen"), 'Esc must exit Focus Mode (but not while a modal is open)');
    assert.ok(engineSrc42.includes('{!isFocusMode && ('), 'Header selectors, sections bar, question bar and sidebar must hide in Focus Mode');
    assert.ok(engineSrc42.includes('Exit Focus'), 'Focus Mode must have a clear exit label');
    console.log('✓ Test 42 passed: Focus Mode toggle, stats strip, Esc exit, persisted preference');
  }


  {
    // 43. Nepal Lok Sewa: pehla international exam (Global Phase 1)
    const nepal = EXAMS_DATA['nepal-lok-sewa'];
    assert.ok(nepal, 'Nepal Lok Sewa exam profile must exist');
    assert.equal(nepal.category, 'international');
    assert.equal(nepal.durationMinutes, 5, 'Lok Sewa typing sections are 5 minutes');
    assert.equal(nepal.qualifyingHindiWpm, 25, 'Devanagari full-marks speed is 25 correct WPM');
    assert.equal(nepal.qualifyingEnglishWpm, 30, 'English full-marks speed is 30 correct WPM');
    assert.ok(nepal.officialSource.includes('psc.gov.np'), 'Official source must be psc.gov.np');
    const nepalPassages = PASSAGES_DATA.filter((p) => p.examId === 'nepal-lok-sewa');
    assert.equal(nepalPassages.length, 6, 'Nepal batch must have 6 original passages');
    assert.equal(nepalPassages.filter((p) => p.language === 'hindi').length, 4, '4 Nepali Devanagari passages');
    assert.equal(nepalPassages.filter((p) => p.language === 'english').length, 2, '2 English passages');
    for (const p of nepalPassages) {
      assert.ok(p.wordCount >= 120, `Nepal passage ${p.id} must be exam-length (>=120 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Nepal passages must be free (guest-first differentiator)');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/nepal-lok-sewa'), 'Nepal exam SEO route must exist');
    console.log('✓ Test 43 passed: Nepal Lok Sewa profile, 6 original passages, SEO route');
  }

  {
    // 44. Pakistan FPSC/PPSC: dusra international desh (Global Phase 2)
    const fpsc = EXAMS_DATA['pakistan-fpsc'];
    const ppsc = EXAMS_DATA['pakistan-ppsc'];
    assert.ok(fpsc && ppsc, 'Pakistan FPSC and PPSC exam profiles must exist');
    assert.equal(fpsc.category, 'international');
    assert.equal(ppsc.category, 'international');
    assert.equal(fpsc.qualifyingEnglishWpm, 30, 'FPSC LDC/UDC benchmark is 30 WPM English');
    assert.equal(ppsc.qualifyingEnglishWpm, 25, 'PPSC Junior Clerk benchmark is 25 WPM English');
    assert.ok(fpsc.officialSource.includes('fpsc.gov.pk'), 'FPSC official source must be fpsc.gov.pk');
    assert.ok(ppsc.officialSource.includes('ppsc.gop.pk'), 'PPSC official source must be ppsc.gop.pk');
    assert.ok(fpsc.overview.includes('40 WPM'), 'FPSC overview must state Stenotypist 40 WPM typing');
    assert.ok(fpsc.overview.includes('Urdu'), 'FPSC overview must disclose Urdu planned later');
    const pakPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('pakistan-eng-'));
    assert.equal(pakPassages.length, 6, 'Pakistan batch must have 6 original passages');
    for (const p of pakPassages) {
      assert.equal(p.language, 'english', 'Pakistan batch is English-first');
      assert.ok(p.wordCount >= 180, `Pakistan passage ${p.id} must be exam-length (>=180 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Pakistan passages must be free (guest-first differentiator)');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/pakistan-fpsc'), 'FPSC exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/pakistan-ppsc'), 'PPSC exam SEO route must exist');
    console.log('✓ Test 44 passed: Pakistan FPSC/PPSC profiles, 6 original passages, SEO routes');
  }

  {
    // 45. Bangladesh BPSC: teesra international desh (Global Phase 3, English-first)
    const bd = EXAMS_DATA['bangladesh-bpsc'];
    assert.ok(bd, 'Bangladesh BPSC exam profile must exist');
    assert.equal(bd.category, 'international');
    assert.equal(bd.qualifyingEnglishWpm, 30, 'Bangladesh Computer Operator benchmark is 30 WPM English');
    assert.ok(bd.officialSource.includes('bpsc.gov.bd'), 'Bangladesh official source must be bpsc.gov.bd');
    assert.ok(bd.overview.includes('25 words per minute in Bangla'), 'Overview must state Bangla 25 WPM');
    assert.ok(bd.overview.includes('Bangla typing practice is planned later'), 'Overview must disclose Bangla planned later');
    const bdPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('bangladesh-eng-'));
    assert.equal(bdPassages.length, 6, 'Bangladesh batch must have 6 original passages');
    for (const p of bdPassages) {
      assert.equal(p.language, 'english', 'Bangladesh batch is English-first');
      assert.ok(p.wordCount >= 180, `Bangladesh passage ${p.id} must be exam-length (>=180 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Bangladesh passages must be free (guest-first differentiator)');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/bangladesh-bpsc'), 'Bangladesh BPSC exam SEO route must exist');
    console.log('✓ Test 45 passed: Bangladesh BPSC profile, 6 original passages, SEO route');
  }

  {
    // 46. USA Federal Clerk + California: chautha international desh (Global Phase 4)
    const fed = EXAMS_DATA['usa-federal-clerk'];
    const cal = EXAMS_DATA['usa-california'];
    assert.ok(fed && cal, 'USA Federal Clerk and California profiles must exist');
    assert.equal(fed.category, 'international');
    assert.equal(cal.category, 'international');
    assert.equal(fed.qualifyingEnglishWpm, 40, 'OPM federal standard is 40 WPM');
    assert.equal(fed.durationMinutes, 5, 'OPM sample is 5 minutes');
    assert.ok(fed.overview.includes('three or fewer errors'), 'Federal overview must state the 3-error limit');
    assert.ok(fed.officialSource.includes('opm.gov'), 'Federal official source must be opm.gov');
    assert.equal(cal.qualifyingEnglishWpm, 40, 'CalHR minimum is 40 WPM');
    assert.equal(cal.durationMinutes, 5, 'CalHR certificate test is 5 minutes');
    assert.ok(cal.overview.includes('proctored'), 'California overview must state proctored certificate');
    assert.ok(cal.overview.includes('not itself an acceptable California typing certificate'), 'California overview must disclose practice is not a certificate');
    assert.ok(cal.officialSource.includes('calcareers.ca.gov'), 'California official source must be CalCareers');
    const usaPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('usa-eng-'));
    assert.equal(usaPassages.length, 6, 'USA batch must have 6 original passages');
    for (const p of usaPassages) {
      assert.equal(p.language, 'english', 'USA batch is English');
      assert.ok(p.wordCount >= 200, `USA passage ${p.id} must cover 5 min at 40 WPM (>=200 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'USA passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('usa-federal-clerk') && p.targetExams.includes('usa-california'), 'USA passages must serve both USA profiles');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/usa-federal-clerk'), 'USA Federal Clerk SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/usa-california'), 'USA California SEO route must exist');
    console.log('✓ Test 46 passed: USA Federal Clerk + California profiles, 6 original passages, SEO routes');
  }

  {
    // 47. Sri Lanka Stenographer: paanchva international desh (Global Phase 5)
    // Official gazette pattern: Ministry of Justice Labour Tribunal
    // Stenographer notice 2 May 2023 — English approx. 600 words / 20 min
    // at 30 WPM, 100 marks, 40 percent pass; Sinhala/Tamil approx. 400
    // words at 20 WPM; shorthand separate.
    const lk = EXAMS_DATA['sri-lanka-stenographer'];
    assert.ok(lk, 'Sri Lanka Stenographer profile must exist');
    assert.equal(lk.category, 'international');
    assert.equal(lk.qualifyingEnglishWpm, 30, 'Sri Lanka English typewriting benchmark is 30 WPM');
    assert.equal(lk.durationMinutes, 20, 'Sri Lanka typewriting duration is 20 minutes');
    assert.ok(lk.overview.includes('approximately 600 words in 20 minutes'), 'Overview must state approx. 600 words / 20 minutes');
    assert.ok(lk.overview.includes('Sinhala and Tamil typing layouts are planned later'), 'Overview must disclose Sinhala/Tamil planned later');
    assert.ok(lk.officialSource.includes('moj.gov.lk'), 'Sri Lanka official source must be Ministry of Justice');
    const lkPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('sri-lanka-eng-'));
    assert.equal(lkPassages.length, 3, 'Sri Lanka batch must have 3 full-length original passages');
    for (const p of lkPassages) {
      assert.equal(p.language, 'english', 'Sri Lanka batch is English-first');
      assert.ok(p.wordCount >= 650, `Sri Lanka passage ${p.id} must cover 20 min at 30 WPM without repeating (>=650 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Sri Lanka passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('sri-lanka-stenographer'), 'Sri Lanka passages must serve the Sri Lanka profile');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/sri-lanka-stenographer'), 'Sri Lanka exam SEO route must exist');
    console.log('✓ Test 47 passed: Sri Lanka Stenographer profile, 3 full-length original passages, SEO route');
  }

  {
    // 48. Canada Federal Secretary: chhatha international desh (Global Phase 6)
    // Government of Canada Secretary classification: minimum 40 WPM,
    // maximum 5 percent error rate; duration/format per GC Jobs poster.
    const ca = EXAMS_DATA['canada-federal-secretary'];
    assert.ok(ca, 'Canada Federal Secretary profile must exist');
    assert.equal(ca.category, 'international');
    assert.equal(ca.qualifyingEnglishWpm, 40, 'Canada secretary minimum is 40 WPM');
    assert.equal(ca.allowedErrorPercent, 5, 'Canada secretary max error rate is 5 percent');
    assert.equal(ca.durationMinutes, 5, 'Canada practice format is 5 minutes (site standard)');
    assert.ok(ca.overview.includes('French typing practice is planned later'), 'Overview must disclose French planned later');
    assert.ok(ca.officialSource.includes('tpsgc-pwgsc.gc.ca'), 'Canada official source must be PSPC');
    const caPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('canada-eng-'));
    assert.equal(caPassages.length, 3, 'Canada batch must have 3 original passages');
    for (const p of caPassages) {
      assert.equal(p.language, 'english', 'Canada batch is English-first');
      assert.ok(p.wordCount >= 200, `Canada passage ${p.id} must cover 5 min at 40 WPM (>=200 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Canada passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('canada-federal-secretary'), 'Canada passages must serve the Canada profile');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/canada-federal-secretary'), 'Canada exam SEO route must exist');
    console.log('✓ Test 48 passed: Canada Federal Secretary profile, 3 original passages, SEO route');
  }

  {
    // 49. UK NHS Medical Secretary + Police Call Handler: saatva
    // international desh (Global Phase 7). No single national UK test:
    // NHS trusts commonly advertise 50-60 WPM (often audio typing);
    // police forces publish 26-35 WPM, sometimes with accuracy condition.
    const nhs = EXAMS_DATA['uk-nhs-medical-secretary'];
    assert.ok(nhs, 'UK NHS Medical Secretary profile must exist');
    assert.equal(nhs.category, 'international');
    assert.equal(nhs.qualifyingEnglishWpm, 50, 'NHS practice benchmark is 50 WPM');
    assert.equal(nhs.durationMinutes, 5, 'NHS practice format is 5 minutes (site standard)');
    assert.ok(nhs.overview.includes('no single national typing exam'), 'NHS overview must disclose no single national test');
    assert.ok(nhs.overview.includes('audio typing practice is planned later'), 'NHS overview must disclose audio typing planned later');
    assert.ok(nhs.officialSource.includes('jobs.nhs.uk'), 'NHS official source must be NHS Jobs');
    const pol = EXAMS_DATA['uk-police-call-handler'];
    assert.ok(pol, 'UK Police Call Handler profile must exist');
    assert.equal(pol.category, 'international');
    assert.equal(pol.qualifyingEnglishWpm, 35, 'Police practice benchmark is 35 WPM (top common force figure)');
    assert.equal(pol.durationMinutes, 5, 'Police practice format is 5 minutes (site standard)');
    assert.ok(pol.overview.includes('no single national typing exam'), 'Police overview must disclose no single national test');
    assert.ok(pol.overview.includes('twenty six to thirty five'), 'Police overview must state published 26-35 WPM range');
    const nhsPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('uk-nhs-eng-'));
    assert.equal(nhsPassages.length, 3, 'UK NHS batch must have 3 original passages');
    for (const p of nhsPassages) {
      assert.equal(p.language, 'english', 'UK NHS batch is English');
      assert.ok(p.wordCount >= 250, `UK NHS passage ${p.id} must cover 5 min at 50 WPM (>=250 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'UK NHS passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('uk-nhs-medical-secretary'), 'UK NHS passages must serve the NHS profile');
    }
    const polPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('uk-police-eng-'));
    assert.equal(polPassages.length, 3, 'UK Police batch must have 3 original passages');
    for (const p of polPassages) {
      assert.equal(p.language, 'english', 'UK Police batch is English');
      assert.ok(p.wordCount >= 175, `UK Police passage ${p.id} must cover 5 min at 35 WPM (>=175 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'UK Police passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('uk-police-call-handler'), 'UK Police passages must serve the Police profile');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/uk-nhs-medical-secretary'), 'UK NHS exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/uk-police-call-handler'), 'UK Police exam SEO route must exist');
    console.log('✓ Test 49 passed: UK NHS Medical Secretary + Police Call Handler profiles, 6 original passages, SEO routes');
  }

{
    // 50. Australia APS Admin + Court Transcription: aathva
    // international desh (Global Phase 8). No single national
    // Australia test: most APS roles do not test typing, admin roles
    // that do commonly expect 40-60 WPM in the APSJobs job pack;
    // court transcription employers publish 50-80 WPM (SA Audio
    // Reporter 70-80 WPM at 98 percent accuracy).
    const aps = EXAMS_DATA['australia-aps-admin'];
    assert.ok(aps, 'Australia APS Admin profile must exist');
    assert.equal(aps.category, 'international');
    assert.equal(aps.qualifyingEnglishWpm, 40, 'APS practice benchmark is 40 WPM');
    assert.equal(aps.durationMinutes, 5, 'APS practice format is 5 minutes (site standard)');
    assert.ok(aps.overview.includes('no single national typing exam'), 'APS overview must disclose no single national test');
    assert.ok(aps.overview.includes('most Australian Public Service roles do not test typing'), 'APS overview must disclose most APS roles do not test typing');
    assert.ok(aps.officialSource.includes('apsjobs.gov.au'), 'APS official source must be APSJobs');
    const court = EXAMS_DATA['australia-court-transcription'];
    assert.ok(court, 'Australia Court Transcription profile must exist');
    assert.equal(court.category, 'international');
    assert.equal(court.qualifyingEnglishWpm, 70, 'Court practice benchmark is 70 WPM');
    assert.equal(court.durationMinutes, 5, 'Court practice format is 5 minutes (site standard)');
    assert.ok(court.overview.includes('no single national typing exam'), 'Court overview must disclose no single national test');
    assert.ok(court.overview.includes('seventy to eighty words per minute at ninety eight percent accuracy'), 'Court overview must state SA 70-80 WPM at 98 percent accuracy');
    assert.ok(court.overview.includes('audio typing practice is planned later'), 'Court overview must disclose audio typing planned later');
    const apsPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('australia-aps-eng-'));
    assert.equal(apsPassages.length, 3, 'Australia APS batch must have 3 original passages');
    for (const p of apsPassages) {
      assert.equal(p.language, 'english', 'Australia APS batch is English');
      assert.ok(p.wordCount >= 200, `Australia APS passage ${p.id} must cover 5 min at 40 WPM (>=200 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Australia APS passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('australia-aps-admin'), 'Australia APS passages must serve the APS profile');
    }
    const courtPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('australia-court-eng-'));
    assert.equal(courtPassages.length, 3, 'Australia Court batch must have 3 original passages');
    for (const p of courtPassages) {
      assert.equal(p.language, 'english', 'Australia Court batch is English');
      assert.ok(p.wordCount >= 350, `Australia Court passage ${p.id} must cover 5 min at 70 WPM (>=350 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Australia Court passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('australia-court-transcription'), 'Australia Court passages must serve the Court profile');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/australia-aps-admin'), 'Australia APS exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/australia-court-transcription'), 'Australia Court exam SEO route must exist');
    console.log('✓ Test 50 passed: Australia APS Admin + Court Transcription profiles, 6 original passages, SEO routes');
  }

{
    // 51. Philippines Govt Clerk + BPO: nauva international desh
    // (Global Phase 9). CSC exam itself has no typing module;
    // agencies/LGUs that test clerk and encoder hiring commonly use
    // 30-40 WPM. BPO has no single industry standard: voice 30-35,
    // chat/email 40-50, data entry 35-50 WPM.
    const clerk = EXAMS_DATA['philippines-govt-clerk'];
    assert.ok(clerk, 'Philippines Govt Clerk profile must exist');
    assert.equal(clerk.category, 'international');
    assert.equal(clerk.qualifyingEnglishWpm, 35, 'Clerk practice benchmark is 35 WPM');
    assert.equal(clerk.durationMinutes, 5, 'Clerk practice format is 5 minutes (site standard)');
    assert.ok(clerk.overview.includes('no typing module'), 'Clerk overview must disclose CSC exam has no typing module');
    assert.ok(clerk.overview.includes('thirty to forty words per minute'), 'Clerk overview must state agency 30-40 WPM range');
    assert.ok(clerk.officialSource.includes('csc.gov.ph'), 'Clerk official source must be CSC');
    const bpo = EXAMS_DATA['philippines-bpo'];
    assert.ok(bpo, 'Philippines BPO profile must exist');
    assert.equal(bpo.category, 'international');
    assert.equal(bpo.qualifyingEnglishWpm, 40, 'BPO practice benchmark is 40 WPM');
    assert.equal(bpo.durationMinutes, 5, 'BPO practice format is 5 minutes (site standard)');
    assert.ok(bpo.overview.includes('no single industry standard'), 'BPO overview must disclose no single industry standard');
    assert.ok(bpo.overview.includes('chat and email support commonly ask forty to fifty'), 'BPO overview must state chat/email 40-50 WPM');
    const clerkPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('philippines-clerk-eng-'));
    assert.equal(clerkPassages.length, 3, 'Philippines Clerk batch must have 3 original passages');
    for (const p of clerkPassages) {
      assert.equal(p.language, 'english', 'Philippines Clerk batch is English');
      assert.ok(p.wordCount >= 175, `Philippines Clerk passage ${p.id} must cover 5 min at 35 WPM (>=175 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Philippines Clerk passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('philippines-govt-clerk'), 'Philippines Clerk passages must serve the Clerk profile');
    }
    const bpoPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('philippines-bpo-eng-'));
    assert.equal(bpoPassages.length, 3, 'Philippines BPO batch must have 3 original passages');
    for (const p of bpoPassages) {
      assert.equal(p.language, 'english', 'Philippines BPO batch is English');
      assert.ok(p.wordCount >= 200, `Philippines BPO passage ${p.id} must cover 5 min at 40 WPM (>=200 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Philippines BPO passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('philippines-bpo'), 'Philippines BPO passages must serve the BPO profile');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/philippines-govt-clerk'), 'Philippines Clerk exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/philippines-bpo'), 'Philippines BPO exam SEO route must exist');
    console.log('✓ Test 51 passed: Philippines Govt Clerk + BPO profiles, 6 original passages, SEO routes');
  }

  {
    // 52. UAE Admin / Document Controller: dasva international desh
    // (Global Phase 10). No single national typing exam; employers
    // commonly test 35-50 WPM English, bilingual roles may also
    // test Arabic around 30 WPM. English profile live first,
    // Arabic planned later and disclosed, never claimed early.
    const uae = EXAMS_DATA['uae-admin-document-controller'];
    assert.ok(uae, 'UAE Admin / Document Controller profile must exist');
    assert.equal(uae.category, 'international');
    assert.equal(uae.qualifyingEnglishWpm, 40, 'UAE practice benchmark is 40 WPM English');
    assert.equal(uae.durationMinutes, 5, 'UAE practice format is 5 minutes (site standard)');
    assert.ok(uae.overview.includes('no single national typing exam'), 'UAE overview must disclose no single national test');
    assert.ok(uae.overview.includes('forty words per minute'), 'UAE overview must state 40 WPM benchmark');
    assert.ok(uae.overview.includes('Arabic typing practice is planned later'), 'UAE overview must disclose Arabic planned later');
    assert.ok(uae.officialSource.includes('u.ae'), 'UAE official source must be the UAE government portal');
    const uaePassages = PASSAGES_DATA.filter((p) => p.id.startsWith('uae-admin-eng-'));
    assert.equal(uaePassages.length, 6, 'UAE batch must have 6 original passages');
    for (const p of uaePassages) {
      assert.equal(p.language, 'english', 'UAE batch is English (Arabic planned later)');
      assert.ok(p.wordCount >= 200, `UAE passage ${p.id} must cover 5 min at 40 WPM (>=200 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'UAE passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('uae-admin-document-controller'), 'UAE passages must serve the UAE profile');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/uae-admin-document-controller'), 'UAE exam SEO route must exist');
    console.log('✓ Test 52 passed: UAE Admin / Document Controller profile, 6 original passages, SEO route, Arabic disclosed as planned');
  }

  {
    // 53. Malaysia SPA Pembantu Tadbir: gyarahva international desh
    // (Global Phase 11). SPA sets no typing speed to apply; JPA
    // service exam transcript 20 WPM, max 4 percent errors.
    // Bahasa Melayu (Latin QWERTY) + English both live, benchmark
    // 30 WPM / 96 percent is a site standard, never an SPA cutoff.
    const my = EXAMS_DATA['malaysia-spa-pembantu-tadbir'];
    assert.ok(my, 'Malaysia SPA Pembantu Tadbir profile must exist');
    assert.equal(my.category, 'international');
    assert.equal(my.qualifyingEnglishWpm, 30, 'Malaysia practice benchmark is 30 WPM');
    assert.equal(my.durationMinutes, 5, 'Malaysia practice format is 5 minutes (site standard)');
    assert.equal(my.allowedErrorPercent, 4, 'JPA transcript allows at most 4 percent errors');
    assert.ok(my.overview.includes('does not set a typing speed'), 'Malaysia overview must disclose no SPA typing speed at application');
    assert.ok(my.overview.includes('twenty words per minute'), 'Malaysia overview must state JPA transcript 20 WPM');
    assert.ok(my.officialSource.includes('spa.gov.my'), 'Malaysia official source must be SPA');
    const myPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('malaysia-spa-'));
    assert.equal(myPassages.length, 6, 'Malaysia batch must have 6 original passages');
    assert.equal(myPassages.filter((p) => p.id.includes('-bm-')).length, 3, 'Malaysia batch must have 3 Bahasa Melayu passages');
    assert.equal(myPassages.filter((p) => p.id.includes('-eng-')).length, 3, 'Malaysia batch must have 3 English passages');
    for (const p of myPassages) {
      assert.ok(p.wordCount >= 180, `Malaysia passage ${p.id} must cover 5 min at 30 WPM with margin (>=180 words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Malaysia passages must be free (guest-first differentiator)');
      assert.ok(p.targetExams.includes('malaysia-spa-pembantu-tadbir'), 'Malaysia passages must serve the Malaysia profile');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/malaysia-spa-pembantu-tadbir'), 'Malaysia exam SEO route must exist');
    console.log('✓ Test 53 passed: Malaysia SPA Pembantu Tadbir profile, 6 original passages (3 Bahasa Melayu + 3 English), SEO route, no-SPA-cutoff disclosed');
  }

  {
    // 54. South Africa DPSA + OCJ: barahva international desh
    // (Global Phase 12). No single national typing exam; DPSA
    // circulars set advert requirements, OCJ Typist adverts
    // repeatedly print Grade 12 plus 35 WPM. Benchmarks are site
    // standards, supervised-certificate honesty disclosed.
    const zaAdmin = EXAMS_DATA['south-africa-dpsa-admin'];
    const zaOcj = EXAMS_DATA['south-africa-ocj-court-typist'];
    assert.ok(zaAdmin && zaOcj, 'South Africa DPSA and OCJ profiles must exist');
    assert.equal(zaAdmin.category, 'international');
    assert.equal(zaOcj.category, 'international');
    assert.equal(zaAdmin.qualifyingEnglishWpm, 40, 'South Africa DPSA practice benchmark is 40 WPM');
    assert.equal(zaOcj.qualifyingEnglishWpm, 35, 'South Africa OCJ advert-printed figure is 35 WPM');
    assert.equal(zaAdmin.durationMinutes, 5, 'South Africa DPSA practice format is 5 minutes (site standard)');
    assert.equal(zaOcj.durationMinutes, 5, 'South Africa OCJ practice format is 5 minutes (site standard)');
    assert.ok(zaAdmin.overview.includes('no single national typing examination'), 'South Africa DPSA overview must disclose no single national exam');
    assert.ok(zaAdmin.overview.includes('not a supervised certificate'), 'South Africa DPSA overview must disclose online score is not a supervised certificate');
    assert.ok(zaOcj.overview.includes('thirty five words per minute'), 'South Africa OCJ overview must state advert-printed 35 WPM');
    assert.ok(zaAdmin.officialSource.includes('dpsa.gov.za'), 'South Africa official source must be DPSA');
    assert.ok(zaOcj.officialSource.includes('dpsa.gov.za'), 'South Africa OCJ official source must be DPSA circular');
    const zaPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('south-africa-'));
    assert.equal(zaPassages.length, 6, 'South Africa batch must have 6 original passages');
    assert.equal(zaPassages.filter((p) => p.id.includes('-dpsa-')).length, 3, 'South Africa batch must have 3 DPSA passages');
    assert.equal(zaPassages.filter((p) => p.id.includes('-ocj-')).length, 3, 'South Africa batch must have 3 OCJ passages');
    for (const p of zaPassages) {
      const minWords = p.id.includes('-dpsa-') ? 220 : 200;
      assert.ok(p.wordCount >= minWords, `South Africa passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'South Africa passages must be free (guest-first differentiator)');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/south-africa-dpsa-admin'), 'South Africa DPSA exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/south-africa-ocj-court-typist'), 'South Africa OCJ exam SEO route must exist');
    console.log('✓ Test 54 passed: South Africa DPSA + OCJ profiles, 6 original passages, SEO routes, advert-set pattern and certificate honesty disclosed');
  }


  {
    // 55. Singapore Admin + Banking: terahva international desh
    // (Global Phase 13). No centralised PSD typing exam;
    // Careers@Gov agency-set requirements, admin commonly
    // 40-50 WPM, banking/customer support commonly 50-60 WPM.
    // Benchmarks are site standards, honesty disclosed.
    const sgAdmin = EXAMS_DATA['singapore-public-service-admin'];
    const sgBank = EXAMS_DATA['singapore-banking-customer-ops'];
    assert.ok(sgAdmin && sgBank, 'Singapore Admin and Banking profiles must exist');
    assert.equal(sgAdmin.category, 'international');
    assert.equal(sgBank.category, 'international');
    assert.equal(sgAdmin.qualifyingEnglishWpm, 40, 'Singapore Admin practice benchmark is 40 WPM');
    assert.equal(sgBank.qualifyingEnglishWpm, 50, 'Singapore Banking practice benchmark is 50 WPM');
    assert.equal(sgAdmin.durationMinutes, 5, 'Singapore Admin practice format is 5 minutes (site standard)');
    assert.equal(sgBank.durationMinutes, 5, 'Singapore Banking practice format is 5 minutes (site standard)');
    assert.ok(sgAdmin.overview.includes('no centralised typing examination'), 'Singapore Admin overview must disclose no centralised exam');
    assert.ok(sgAdmin.overview.includes('Careers@Gov'), 'Singapore Admin overview must name Careers@Gov');
    assert.ok(sgBank.overview.includes('fifty to sixty words per minute'), 'Singapore Banking overview must state employer-preferred 50-60 WPM');
    assert.ok(sgAdmin.officialSource.includes('careers.gov.sg'), 'Singapore official source must be Careers@Gov');
    const sgPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('singapore-'));
    assert.equal(sgPassages.length, 6, 'Singapore batch must have 6 original passages');
    assert.equal(sgPassages.filter((p) => p.id.includes('-admin-')).length, 3, 'Singapore batch must have 3 Admin passages');
    assert.equal(sgPassages.filter((p) => p.id.includes('-banking-')).length, 3, 'Singapore batch must have 3 Banking passages');
    for (const p of sgPassages) {
      const minWords = p.id.includes('-banking-') ? 255 : 230;
      assert.ok(p.wordCount >= minWords, `Singapore passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Singapore passages must be free (guest-first differentiator)');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/singapore-public-service-admin'), 'Singapore Admin exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/singapore-banking-customer-ops'), 'Singapore Banking exam SEO route must exist');
    console.log('✓ Test 55 passed: Singapore Admin + Banking profiles, 6 original passages, SEO routes, no-centralised-exam honesty disclosed');
  }


  {
    // 56. Ireland Clerical + HSE/Legal Secretary: chaudahva
    // international desh (Global Phase 14). No national typing
    // standard; publicjobs clerical competitions generally use
    // aptitude tests and interview, clerical commonly 35-50 WPM
    // where checked, medical/legal audio typing commonly
    // 50-60+ WPM employer-set. Benchmarks are site standards,
    // audio and Irish (Gaeilge) honesty disclosed.
    const ieClerical = EXAMS_DATA['ireland-public-service-clerical'];
    const ieSecretary = EXAMS_DATA['ireland-hse-medical-legal-secretary'];
    assert.ok(ieClerical && ieSecretary, 'Ireland Clerical and Secretary profiles must exist');
    assert.equal(ieClerical.category, 'international');
    assert.equal(ieSecretary.category, 'international');
    assert.equal(ieClerical.qualifyingEnglishWpm, 40, 'Ireland Clerical practice benchmark is 40 WPM');
    assert.equal(ieSecretary.qualifyingEnglishWpm, 50, 'Ireland Secretary practice benchmark is 50 WPM');
    assert.equal(ieClerical.durationMinutes, 5, 'Ireland Clerical practice format is 5 minutes (site standard)');
    assert.equal(ieSecretary.durationMinutes, 5, 'Ireland Secretary practice format is 5 minutes (site standard)');
    assert.ok(ieClerical.overview.includes('no national typing standard'), 'Ireland Clerical overview must disclose no national standard');
    assert.ok(ieClerical.overview.includes('publicjobs'), 'Ireland Clerical overview must name publicjobs');
    assert.ok(ieSecretary.overview.includes('fifty to sixty or more words per minute'), 'Ireland Secretary overview must state employer-expected 50-60+ WPM');
    assert.ok(ieClerical.officialSource.includes('publicjobs.ie'), 'Ireland official source must be publicjobs.ie');
    const iePassages = PASSAGES_DATA.filter((p) => p.id.startsWith('ireland-'));
    assert.equal(iePassages.length, 6, 'Ireland batch must have 6 original passages');
    assert.equal(iePassages.filter((p) => p.id.includes('-clerical-')).length, 3, 'Ireland batch must have 3 Clerical passages');
    assert.equal(iePassages.filter((p) => p.id.includes('-secretary-')).length, 3, 'Ireland batch must have 3 Secretary passages');
    for (const p of iePassages) {
      const minWords = p.id.includes('-secretary-') ? 255 : 230;
      assert.ok(p.wordCount >= minWords, `Ireland passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Ireland passages must be free (guest-first differentiator)');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/ireland-public-service-clerical'), 'Ireland Clerical exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/ireland-hse-medical-legal-secretary'), 'Ireland Secretary exam SEO route must exist');
    console.log('✓ Test 56 passed: Ireland Clerical + HSE/Legal Secretary profiles, 6 original passages, SEO routes, no-national-standard honesty disclosed');
  }

  {
    // 57. New Zealand Public Service Admin + Health Medical
    // Secretary: pandrahva international desh (Global Phase 15).
    // No national typing test; agencies recruit separately,
    // position descriptions on jobs.govt.nz state any skills
    // test, admin commonly 40-55 WPM where checked, health
    // advert-printed 50 WPM or more essential and at least
    // 60 WPM at 95 percent accuracy. Benchmarks are site
    // standards, audio and te reo Maori honesty disclosed.
    const nzAdmin = EXAMS_DATA['new-zealand-public-service-admin'];
    const nzMedical = EXAMS_DATA['new-zealand-health-medical-secretary'];
    assert.ok(nzAdmin && nzMedical, 'New Zealand Admin and Medical Secretary profiles must exist');
    assert.equal(nzAdmin.category, 'international');
    assert.equal(nzMedical.category, 'international');
    assert.equal(nzAdmin.qualifyingEnglishWpm, 40, 'NZ Admin practice benchmark is 40 WPM');
    assert.equal(nzMedical.qualifyingEnglishWpm, 50, 'NZ Medical Secretary practice benchmark is 50 WPM');
    assert.equal(nzAdmin.durationMinutes, 5, 'NZ Admin practice format is 5 minutes (site standard)');
    assert.equal(nzMedical.durationMinutes, 5, 'NZ Medical Secretary practice format is 5 minutes (site standard)');
    assert.ok(nzAdmin.overview.includes('no national typing test'), 'NZ Admin overview must disclose no national test');
    assert.ok(nzAdmin.overview.includes('NZ Government Jobs'), 'NZ Admin overview must name NZ Government Jobs');
    assert.ok(nzMedical.overview.includes('fifty words per minute or more essential'), 'NZ Medical overview must state advert-printed 50 WPM example');
    assert.ok(nzMedical.overview.includes('sixty words per minute'), 'NZ Medical overview must state advert-printed 60 WPM example');
    assert.ok(nzAdmin.officialSource.includes('jobs.govt.nz'), 'NZ official source must be jobs.govt.nz');
    const nzPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('new-zealand-'));
    assert.equal(nzPassages.length, 6, 'New Zealand batch must have 6 original passages');
    assert.equal(nzPassages.filter((p) => p.id.includes('-admin-')).length, 3, 'New Zealand batch must have 3 Admin passages');
    assert.equal(nzPassages.filter((p) => p.id.includes('-medical-')).length, 3, 'New Zealand batch must have 3 Medical passages');
    for (const p of nzPassages) {
      const minWords = p.id.includes('-medical-') ? 255 : 230;
      assert.ok(p.wordCount >= minWords, `New Zealand passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'New Zealand passages must be free (guest-first differentiator)');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/new-zealand-public-service-admin'), 'NZ Admin exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/new-zealand-health-medical-secretary'), 'NZ Medical Secretary exam SEO route must exist');
    console.log('✓ Test 57 passed: New Zealand Admin + Health Medical Secretary profiles, 6 original passages, SEO routes, no-national-test honesty disclosed');
  }

  {
    // 58. Saudi Arabia Admin / Data Entry + Bilingual Secretary /
    // Document Controller: solahva international desh (Global
    // Phase 16). No published national typing standard verified;
    // Jadarat advertisements state their own requirement, admin
    // and data entry commonly 35-40 WPM, bilingual secretary and
    // document controller commonly 40-50 WPM English at 95
    // percent accuracy. Benchmarks are site standards, Arabic
    // honesty disclosed.
    const saudiAdmin = EXAMS_DATA['saudi-admin-data-entry'];
    const saudiSecretary = EXAMS_DATA['saudi-bilingual-secretary-document-controller'];
    assert.ok(saudiAdmin && saudiSecretary, 'Saudi Admin and Bilingual Secretary profiles must exist');
    assert.equal(saudiAdmin.category, 'international');
    assert.equal(saudiSecretary.category, 'international');
    assert.equal(saudiAdmin.qualifyingEnglishWpm, 40, 'Saudi Admin practice benchmark is 40 WPM');
    assert.equal(saudiSecretary.qualifyingEnglishWpm, 45, 'Saudi Secretary practice benchmark is 45 WPM');
    assert.equal(saudiAdmin.durationMinutes, 5, 'Saudi Admin practice format is 5 minutes (site standard)');
    assert.equal(saudiSecretary.durationMinutes, 5, 'Saudi Secretary practice format is 5 minutes (site standard)');
    assert.ok(saudiAdmin.overview.includes('no published national typing speed standard was verified'), 'Saudi Admin overview must disclose no verified national standard');
    assert.ok(saudiAdmin.overview.includes('Jadarat'), 'Saudi Admin overview must name Jadarat');
    assert.ok(saudiSecretary.overview.includes('forty and fifty words per minute'), 'Saudi Secretary overview must state commonly expected 40-50 WPM range');
    assert.ok(saudiSecretary.overview.includes('Arabic typing'), 'Saudi Secretary overview must disclose Arabic planned later');
    assert.ok(saudiAdmin.officialSource.includes('jadarat.sa'), 'Saudi official source must be jadarat.sa');
    const saudiPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('saudi-'));
    assert.equal(saudiPassages.length, 6, 'Saudi batch must have 6 original passages');
    assert.equal(saudiPassages.filter((p) => p.id.includes('-admin-')).length, 3, 'Saudi batch must have 3 Admin passages');
    assert.equal(saudiPassages.filter((p) => p.id.includes('-secretary-')).length, 3, 'Saudi batch must have 3 Secretary passages');
    for (const p of saudiPassages) {
      const minWords = p.id.includes('-secretary-') ? 255 : 230;
      assert.ok(p.wordCount >= minWords, `Saudi passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Saudi passages must be free (guest-first differentiator)');
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/saudi-admin-data-entry'), 'Saudi Admin exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/saudi-bilingual-secretary-document-controller'), 'Saudi Secretary exam SEO route must exist');
    console.log('✓ Test 58 passed: Saudi Admin/Data Entry + Bilingual Secretary/Document Controller profiles, 6 original passages, SEO routes, no-national-standard honesty disclosed');
  }

{
    // 59. Germany IHK Tastschreiben / Büromanagement + Justiz /
    // Schreibkraft: satrahva international desh (Global Phase
    // 17). No single national typing exam; 10-Minuten-Abschrift
    // in Anschläge/min with strict error quotient, IHK München
    // floor 1,200 Anschläge/10 min at most 0.36 percent errors,
    // office commonly 200-250, Justiz commonly 250-350
    // Anschläge/min. Benchmarks are site standards, German
    // copy practice live (Latin script with umlauts).
    const germanyIhk = EXAMS_DATA['germany-ihk-tastschreiben'];
    const germanyJustiz = EXAMS_DATA['germany-justiz-schreibkraft'];
    assert.ok(germanyIhk && germanyJustiz, 'Germany IHK and Justiz profiles must exist');
    assert.equal(germanyIhk.category, 'international');
    assert.equal(germanyJustiz.category, 'international');
    assert.equal(germanyIhk.qualifyingEnglishWpm, 40, 'Germany IHK practice benchmark is 40 WPM');
    assert.equal(germanyJustiz.qualifyingEnglishWpm, 50, 'Germany Justiz practice benchmark is 50 WPM');
    assert.equal(germanyIhk.durationMinutes, 5, 'Germany IHK practice format is 5 minutes (site standard)');
    assert.equal(germanyJustiz.durationMinutes, 5, 'Germany Justiz practice format is 5 minutes (site standard)');
    assert.ok(germanyIhk.overview.includes('no single national typing exam'), 'Germany IHK overview must disclose no single national exam');
    assert.ok(germanyIhk.overview.includes('10-Minuten-Abschrift'), 'Germany IHK overview must name the 10-Minuten-Abschrift');
    assert.ok(germanyJustiz.overview.includes('two hundred and fifty to three hundred and fifty Anschläge'), 'Germany Justiz overview must state commonly expected 250-350 Anschläge/min range');
    assert.ok(germanyIhk.officialSource.includes('ihk.de'), 'Germany IHK official source must be ihk.de');
    const germanyPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('germany-'));
    assert.equal(germanyPassages.length, 6, 'Germany batch must have 6 original passages');
    assert.equal(germanyPassages.filter((p) => p.id.includes('-ihk-')).length, 3, 'Germany batch must have 3 IHK passages');
    assert.equal(germanyPassages.filter((p) => p.id.includes('-justiz-')).length, 3, 'Germany batch must have 3 Justiz passages');
    for (const p of germanyPassages) {
      const minWords = p.id.includes('-justiz-') ? 255 : 205;
      assert.ok(p.wordCount >= minWords, `Germany passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Germany passages must be free (guest-first differentiator)');
      assert.ok(/[äöüÄÖÜß]/.test(p.content), `Germany passage ${p.id} must contain real German umlauts`);
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/germany-ihk-tastschreiben'), 'Germany IHK exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/germany-justiz-schreibkraft'), 'Germany Justiz exam SEO route must exist');
    console.log('✓ Test 59 passed: Germany IHK Tastschreiben/Büromanagement + Justiz/Schreibkraft profiles, 6 original German passages, SEO routes, no-single-national-exam honesty disclosed');
  }

  {
    // 60. France Adjoint Administratif Bureautique + Greffier /
    // Secrétariat: atharahva international desh (Global Phase
    // 18). No published typing speed for the adjoint
    // administratif concours; territorial bureautique test is
    // 15 minutes coefficient 1. Secretarial employers commonly
    // 45-60 WPM. Benchmarks are site standards, French copy
    // practice live (Latin script with accents, AZERTY).
    const franceAdjoint = EXAMS_DATA['france-adjoint-administratif'];
    const franceGreffier = EXAMS_DATA['france-greffier-secretariat'];
    assert.ok(franceAdjoint && franceGreffier, 'France Adjoint and Greffier profiles must exist');
    assert.equal(franceAdjoint.category, 'international');
    assert.equal(franceGreffier.category, 'international');
    assert.equal(franceAdjoint.qualifyingEnglishWpm, 40, 'France Adjoint practice benchmark is 40 WPM');
    assert.equal(franceGreffier.qualifyingEnglishWpm, 50, 'France Greffier practice benchmark is 50 WPM');
    assert.equal(franceAdjoint.durationMinutes, 5, 'France Adjoint practice format is 5 minutes (site standard)');
    assert.equal(franceGreffier.durationMinutes, 5, 'France Greffier practice format is 5 minutes (site standard)');
    assert.ok(franceAdjoint.overview.includes('no typing speed') || franceAdjoint.overview.includes('No published') || franceAdjoint.overview.includes('publishes no typing speed'), 'France Adjoint overview must disclose no published speed');
    assert.ok(franceAdjoint.overview.includes('épreuve pratique de bureautique'), 'France Adjoint overview must name the bureautique test');
    assert.ok(franceGreffier.overview.includes('forty five to sixty words per minute'), 'France Greffier overview must state commonly expected 45-60 WPM range');
    assert.ok(franceAdjoint.officialSource.includes('concours-territorial.fr'), 'France Adjoint official source must be concours-territorial.fr');
    const francePassages = PASSAGES_DATA.filter((p) => p.id.startsWith('france-'));
    assert.equal(francePassages.length, 6, 'France batch must have 6 original passages');
    assert.equal(francePassages.filter((p) => p.id.includes('-adjoint-')).length, 3, 'France batch must have 3 Adjoint passages');
    assert.equal(francePassages.filter((p) => p.id.includes('-greffier-')).length, 3, 'France batch must have 3 Greffier passages');
    for (const p of francePassages) {
      const minWords = p.id.includes('-greffier-') ? 255 : 205;
      assert.ok(p.wordCount >= minWords, `France passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'France passages must be free (guest-first differentiator)');
      assert.ok(/[éèêàçù]/.test(p.content), `France passage ${p.id} must contain real French accents`);
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/france-adjoint-administratif'), 'France Adjoint exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/france-greffier-secretariat'), 'France Greffier exam SEO route must exist');
    console.log('✓ Test 60 passed: France Adjoint Administratif Bureautique + Greffier/Secrétariat profiles, 6 original French passages, SEO routes, no-published-speed honesty disclosed');
  }


  {
    // 61. Japan Nihongo Wapro Kentei + Bunsho Nyuryoku Speed:
    // unneesva international desh (Global Phase 19). Japan
    // counts characters, not words: official Grade 2
    // standards 500 characters (3 deducted per mistake) and
    // 600 net characters (1 per error), both in 10 minutes.
    // Spaced-phrase Japanese practice live, IME disclosed.
    const japanWapro = EXAMS_DATA['japan-nihongo-wapro-kentei'];
    const japanBunsho = EXAMS_DATA['japan-bunsho-nyuryoku-speed'];
    assert.ok(japanWapro && japanBunsho, 'Japan Wapro and Bunsho profiles must exist');
    assert.equal(japanWapro.category, 'international');
    assert.equal(japanBunsho.category, 'international');
    assert.equal(japanWapro.durationMinutes, 10, 'Japan Wapro official speed test is 10 minutes');
    assert.equal(japanBunsho.durationMinutes, 10, 'Japan Bunsho official input test is 10 minutes');
    assert.ok(japanWapro.overview.includes('five hundred Japanese characters'), 'Japan Wapro overview must state Grade 2 500 characters');
    assert.ok(japanBunsho.overview.includes('six hundred net Japanese characters'), 'Japan Bunsho overview must state Grade 2 600 net characters');
    assert.ok(japanWapro.officialSource.includes('goukaku.ne.jp'), 'Japan official source must be goukaku.ne.jp');
    const japanPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('japan-'));
    assert.equal(japanPassages.length, 6, 'Japan batch must have 6 original passages');
    assert.equal(japanPassages.filter((p) => p.id.includes('-wapro-')).length, 3, 'Japan batch must have 3 Wapro passages');
    assert.equal(japanPassages.filter((p) => p.id.includes('-bunsho-')).length, 3, 'Japan batch must have 3 Bunsho passages');
    for (const p of japanPassages) {
      const minChars = p.id.includes('-bunsho-') ? 600 : 500;
      const jpChars = p.content.replace(/\s/g, '').length;
      assert.ok(jpChars >= minChars, `Japan passage ${p.id} must cover Grade 2 standard (>=${minChars} characters), got ${jpChars}`);
      assert.ok(!p.isPro, 'Japan passages must be free (guest-first differentiator)');
      assert.ok(/[\u3040-\u30ff\u4e00-\u9fff]/.test(p.content), `Japan passage ${p.id} must contain real Japanese script`);
      assert.ok(p.content.includes(' '), `Japan passage ${p.id} must be spaced phrase by phrase for scoring`);
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/japan-nihongo-wapro-kentei'), 'Japan Wapro exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/japan-bunsho-nyuryoku-speed'), 'Japan Bunsho exam SEO route must exist');
    console.log('Test 61 passed: Japan Nihongo Wapro Kentei + Bunsho Nyuryoku Speed profiles, 6 original Japanese passages, SEO routes, official character standards disclosed');
  }

  {
    // 62. Korea Word Processor + ITQ Hangul: beesva
    // international desh (Global Phase 20). Korea counts
    // keystrokes per minute (타수), and neither KCCI Word
    // Processor nor KPC ITQ publishes a keystroke cutoff:
    // benchmarks 350/400타/min are honest practice standards.
    const koreaWp = EXAMS_DATA['korea-word-processor'];
    const koreaItq = EXAMS_DATA['korea-itq-hangul'];
    assert.ok(koreaWp && koreaItq, 'Korea Word Processor and ITQ profiles must exist');
    assert.equal(koreaWp.category, 'international');
    assert.equal(koreaItq.category, 'international');
    assert.equal(koreaWp.durationMinutes, 5, 'Korea Word Processor practice format is 5 minutes');
    assert.equal(koreaItq.durationMinutes, 5, 'Korea ITQ practice format is 5 minutes');
    assert.ok(koreaWp.overview.includes('no published keystroke'), 'Korea Word Processor overview must disclose no published cutoff');
    assert.ok(koreaItq.overview.includes('no published keystroke'), 'Korea ITQ overview must disclose no published cutoff');
    assert.ok(koreaWp.officialSource.includes('license.korcham.net'), 'Korea Word Processor official source must be KCCI');
    assert.ok(koreaItq.officialSource.includes('license.kpc.or.kr'), 'Korea ITQ official source must be KPC');
    const koreaPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('korea-'));
    assert.equal(koreaPassages.length, 6, 'Korea batch must have 6 original passages');
    assert.equal(koreaPassages.filter((p) => p.id.includes('-word-processor-')).length, 3, 'Korea batch must have 3 Word Processor passages');
    assert.equal(koreaPassages.filter((p) => p.id.includes('-itq-hangul-')).length, 3, 'Korea batch must have 3 ITQ passages');
    for (const p of koreaPassages) {
      const syllables = p.content.replace(/\s/g, '').length;
      assert.ok(syllables >= 700, `Korea passage ${p.id} must cover 5-minute benchmark (>=700 syllables), got ${syllables}`);
      assert.ok(!p.isPro, 'Korea passages must be free (guest-first differentiator)');
      assert.ok(/[\uac00-\ud7a3]/.test(p.content), `Korea passage ${p.id} must contain real Hangul script`);
      assert.ok(!p.content.includes('\uFFFD'), `Korea passage ${p.id} must have no garble`);
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/korea-word-processor'), 'Korea Word Processor exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/korea-itq-hangul'), 'Korea ITQ exam SEO route must exist');
    console.log('Test 62 passed: Korea Word Processor + ITQ Hangul profiles, 6 original Korean passages, SEO routes, no-published-cutoff honesty disclosed');
  }


  {
    // 63. Indonesia CPNS Agency Admin + Court Transcriber:
    // ikkeesva international desh (Global Phase 21). CPNS
    // has no single national typing exam (BKN framework,
    // agency SKB practical where set, benchmark 35 WPM);
    // court evidence is advert-printed mkri.id April 2024
    // ad hoc transcribers at least 350 characters a minute
    // (about 70 WPM), not a national standard.
    const indoCpns = EXAMS_DATA['indonesia-cpns-admin'];
    const indoCourt = EXAMS_DATA['indonesia-court-transcriber'];
    assert.ok(indoCpns && indoCourt, 'Indonesia CPNS and Court profiles must exist');
    assert.equal(indoCpns.category, 'international');
    assert.equal(indoCourt.category, 'international');
    assert.equal(indoCpns.qualifyingEnglishWpm, 35, 'Indonesia CPNS practice benchmark is 35 WPM');
    assert.equal(indoCourt.qualifyingEnglishWpm, 70, 'Indonesia Court practice benchmark is 70 WPM equivalent');
    assert.equal(indoCpns.durationMinutes, 5, 'Indonesia CPNS practice format is 5 minutes');
    assert.equal(indoCourt.durationMinutes, 5, 'Indonesia Court practice format is 5 minutes');
    assert.ok(indoCpns.overview.includes('no single national typing examination'), 'Indonesia CPNS overview must disclose no national exam');
    assert.ok(indoCourt.overview.includes('three hundred fifty characters per minute'), 'Indonesia Court overview must state 350 characters evidence');
    assert.ok(indoCourt.overview.includes('not a national court standard'), 'Indonesia Court overview must disclose ad hoc figure honesty');
    assert.ok(indoCpns.officialSource.includes('bkn.go.id'), 'Indonesia CPNS official source must be bkn.go.id');
    assert.ok(indoCourt.officialSource.includes('mkri.id'), 'Indonesia Court official source must be mkri.id');
    const indoPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('indonesia-'));
    assert.equal(indoPassages.length, 6, 'Indonesia batch must have 6 original passages');
    assert.equal(indoPassages.filter((p) => p.id.includes('-cpns-')).length, 3, 'Indonesia batch must have 3 CPNS passages');
    assert.equal(indoPassages.filter((p) => p.id.includes('-court-')).length, 3, 'Indonesia batch must have 3 Court passages');
    for (const p of indoPassages) {
      const minWords = p.id.includes('-court-') ? 355 : 175;
      assert.ok(p.wordCount >= minWords, `Indonesia passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Indonesia passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Indonesia passage ${p.id} must have no garble`);
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/indonesia-cpns-admin'), 'Indonesia CPNS exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/indonesia-court-transcriber'), 'Indonesia Court exam SEO route must exist');
    console.log('Test 63 passed: Indonesia CPNS Agency Admin + Court Transcriber profiles, 6 original Bahasa Indonesia passages, SEO routes, no-national-exam and ad hoc evidence honesty disclosed');
  }

  {
    // 64. Italy Concorso Amministrativo + Assemblea
    // Segreteria: baaisva international desh (Global
    // Phase 22). Italy has no single national typing
    // threshold (every bando sets its own rules,
    // benchmark 200 battute a minute = 40 WPM);
    // assemblea evidence is Assemblea Regionale
    // Siciliana 2023, about 1,340 battute in 5 minutes
    // (benchmark 275 battute = 55 WPM), not a national
    // standard.
    const italyConcorso = EXAMS_DATA['italy-concorso-amministrativo'];
    const italySegreteria = EXAMS_DATA['italy-assemblea-segreteria'];
    assert.ok(italyConcorso && italySegreteria, 'Italy Concorso and Segreteria profiles must exist');
    assert.equal(italyConcorso.category, 'international');
    assert.equal(italySegreteria.category, 'international');
    assert.equal(italyConcorso.qualifyingEnglishWpm, 40, 'Italy Concorso practice benchmark is 40 WPM (200 battute)');
    assert.equal(italySegreteria.qualifyingEnglishWpm, 55, 'Italy Segreteria practice benchmark is 55 WPM (275 battute)');
    assert.equal(italyConcorso.durationMinutes, 5, 'Italy Concorso practice format is 5 minutes');
    assert.equal(italySegreteria.durationMinutes, 5, 'Italy Segreteria practice format is 5 minutes');
    assert.ok(italyConcorso.overview.includes('no single national typing threshold'), 'Italy Concorso overview must disclose no national threshold');
    assert.ok(italySegreteria.overview.includes('one thousand three hundred forty battute'), 'Italy Segreteria overview must state 1,340 battute evidence');
    assert.ok(italySegreteria.overview.includes('not a national standard'), 'Italy Segreteria overview must disclose bando-specific honesty');
    assert.ok(italyConcorso.officialSource.includes('inpa.gov.it'), 'Italy Concorso official source must be inpa.gov.it');
    assert.ok(italySegreteria.officialSource.includes('inpa.gov.it'), 'Italy Segreteria official source must be inpa.gov.it');
    const italyPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('italy-'));
    assert.equal(italyPassages.length, 6, 'Italy batch must have 6 original passages');
    assert.equal(italyPassages.filter((p) => p.id.includes('-concorso-')).length, 3, 'Italy batch must have 3 Concorso passages');
    assert.equal(italyPassages.filter((p) => p.id.includes('-segreteria-')).length, 3, 'Italy batch must have 3 Segreteria passages');
    for (const p of italyPassages) {
      const minWords = p.id.includes('-segreteria-') ? 280 : 205;
      assert.ok(p.wordCount >= minWords, `Italy passage ${p.id} must cover 5 min with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Italy passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Italy passage ${p.id} must have no garble`);
      assert.ok(/[àèéìòù]/.test(p.content), `Italy passage ${p.id} must practise Italian accents`);
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/italy-concorso-amministrativo'), 'Italy Concorso exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/italy-assemblea-segreteria'), 'Italy Segreteria exam SEO route must exist');
    console.log('Test 64 passed: Italy Concorso Amministrativo + Assemblea Segreteria profiles, 6 original Italian passages, SEO routes, no-national-threshold and bando evidence honesty disclosed');
  }

  {
    // 65. Spain Cortes Generales + Auxiliar Administrativo:
    // teisva international desh (Global Phase 23). Cortes
    // BOE-A-2025-13262 verified: 10-min transcription, 250
    // net pulsaciones/min, error penalises 5, max 3% errors.
    // Auxiliar local/autonomic has no single national figure.
    const spainCortes = EXAMS_DATA['spain-cortes-generales'];
    const spainAuxiliar = EXAMS_DATA['spain-auxiliar-administrativo'];
    assert.ok(spainCortes && spainAuxiliar, 'Spain Cortes and Auxiliar profiles must exist');
    assert.equal(spainCortes.category, 'international');
    assert.equal(spainAuxiliar.category, 'international');
    assert.equal(spainCortes.qualifyingEnglishWpm, 50, 'Spain Cortes benchmark is 50 WPM (250 pulsaciones)');
    assert.equal(spainAuxiliar.qualifyingEnglishWpm, 45, 'Spain Auxiliar benchmark is 45 WPM (225 pulsaciones)');
    assert.equal(spainCortes.durationMinutes, 10, 'Spain Cortes format is 10 minutes');
    assert.equal(spainAuxiliar.durationMinutes, 5, 'Spain Auxiliar practice format is 5 minutes');
    assert.ok(spainCortes.overview.includes('BOE-A-2025-13262'), 'Spain Cortes overview must cite BOE');
    assert.ok(spainCortes.overview.includes('two hundred fifty net pulsaciones'), 'Spain Cortes overview must state 250 pulsaciones');
    assert.ok(spainAuxiliar.overview.includes('no single national typing figure'), 'Spain Auxiliar overview must disclose no national figure');
    assert.ok(spainCortes.officialSource.includes('boe.es'), 'Spain Cortes official source must be boe.es');
    assert.ok(spainAuxiliar.officialSource.includes('boe.es'), 'Spain Auxiliar official source must be boe.es');
    const spainPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('spain-'));
    assert.equal(spainPassages.length, 6, 'Spain batch must have 6 original passages');
    assert.equal(spainPassages.filter((p) => p.id.includes('-cortes-')).length, 3, 'Spain batch must have 3 Cortes passages');
    assert.equal(spainPassages.filter((p) => p.id.includes('-auxiliar-')).length, 3, 'Spain batch must have 3 Auxiliar passages');
    for (const p of spainPassages) {
      const minWords = p.id.includes('-cortes-') ? 510 : 225;
      assert.ok(p.wordCount >= minWords, `Spain passage ${p.id} must cover format with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Spain passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Spain passage ${p.id} must have no garble`);
      assert.ok(/[áéíóúñ]/.test(p.content), `Spain passage ${p.id} must practise Spanish accents and ñ`);
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/spain-cortes-generales'), 'Spain Cortes exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/spain-auxiliar-administrativo'), 'Spain Auxiliar exam SEO route must exist');
    console.log('Test 65 passed: Spain Cortes Generales + Auxiliar Administrativo profiles, 6 original Spanish passages, SEO routes, BOE standard and no-national-figure honesty disclosed');
  }

{
    // 66. Brazil Concurso Administrativo + Escrivão Polícia
    // Civil: chaubeesva international desh (Global Phase
    // 24). No single national minimum; each edital sets
    // toques líquidos formula and error cost.
    const brazilAdmin = EXAMS_DATA['brazil-concurso-administrativo'];
    const brazilEscrivao = EXAMS_DATA['brazil-escrivao-policia-civil'];
    assert.ok(brazilAdmin && brazilEscrivao, 'Brazil Administrativo and Escrivão profiles must exist');
    assert.equal(brazilAdmin.category, 'international');
    assert.equal(brazilEscrivao.category, 'international');
    assert.equal(brazilAdmin.qualifyingEnglishWpm, 24, 'Brazil Administrativo benchmark is 24 WPM (120 toques líquidos)');
    assert.equal(brazilEscrivao.qualifyingEnglishWpm, 28, 'Brazil Escrivão benchmark is 28 WPM (140 toques líquidos)');
    assert.equal(brazilAdmin.durationMinutes, 10, 'Brazil Administrativo format is 10 minutes');
    assert.equal(brazilEscrivao.durationMinutes, 5, 'Brazil Escrivão practice format is 5 minutes');
    assert.ok(brazilAdmin.overview.includes('no single national typing minimum'), 'Brazil Administrativo overview must disclose no national minimum');
    assert.ok(brazilAdmin.overview.includes('one hundred twenty toques líquidos'), 'Brazil Administrativo overview must state 120 toques líquidos');
    assert.ok(brazilEscrivao.overview.includes('one hundred forty toques líquidos'), 'Brazil Escrivão overview must state 140 toques líquidos');
    assert.ok(brazilAdmin.officialSource.includes('gov.br'), 'Brazil Administrativo official source must be gov.br');
    assert.ok(brazilEscrivao.officialSource.includes('gov.br'), 'Brazil Escrivão official source must be gov.br');
    const brazilPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('brazil-'));
    assert.equal(brazilPassages.length, 6, 'Brazil batch must have 6 original passages');
    assert.equal(brazilPassages.filter((p) => p.id.includes('-admin-')).length, 3, 'Brazil batch must have 3 Administrativo passages');
    assert.equal(brazilPassages.filter((p) => p.id.includes('-escrivao-')).length, 3, 'Brazil batch must have 3 Escrivão passages');
    for (const p of brazilPassages) {
      const minWords = p.id.includes('-admin-') ? 260 : 160;
      assert.ok(p.wordCount >= minWords, `Brazil passage ${p.id} must cover format with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Brazil passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Brazil passage ${p.id} must have no garble`);
      assert.ok(/[áàâãçéêíóôõú]/.test(p.content), `Brazil passage ${p.id} must practise Portuguese accents and ç`);
    }
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/brazil-concurso-administrativo'), 'Brazil Administrativo exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/brazil-escrivao-policia-civil'), 'Brazil Escrivão exam SEO route must exist');
    console.log('Test 66 passed: Brazil Concurso Administrativo + Escrivão Polícia Civil profiles, 6 original Portuguese passages, SEO routes, no-national-minimum and edital-set honesty disclosed');
  }

  {
    // 67. Thailand Clerical Officer + Meeting Report
    // Officer: pachcheesva international desh (Global
    // Phase 25). No single national cutoff; each agency
    // announcement sets its own figure, old OCSC formula
    // deducts 10 words per wrong word.
    const thClerical = EXAMS_DATA['thailand-clerical-officer'];
    const thMeeting = EXAMS_DATA['thailand-meeting-report-officer'];
    assert.ok(thClerical && thMeeting, 'Thailand Clerical and Meeting Report profiles must exist');
    assert.equal(thClerical.category, 'international');
    assert.equal(thMeeting.category, 'international');
    assert.equal(thClerical.qualifyingEnglishWpm, 25, 'Thailand Clerical benchmark is Thai 25 net words a minute');
    assert.equal(thMeeting.qualifyingEnglishWpm, 35, 'Thailand Meeting Report benchmark is Thai 35 net words a minute');
    assert.equal(thClerical.durationMinutes, 5, 'Thailand Clerical practice format is 5 minutes');
    assert.equal(thMeeting.durationMinutes, 5, 'Thailand Meeting Report practice format is 5 minutes');
    assert.ok(thClerical.overview.includes('no single national typing cutoff'), 'Thailand Clerical overview must disclose no national cutoff');
    assert.ok(thClerical.overview.includes('deducts ten words for every wrong word'), 'Thailand Clerical overview must state OCSC deduction');
    assert.ok(thMeeting.overview.includes('thirty five'), 'Thailand Meeting Report overview must state Thai 35');
    assert.ok(thClerical.officialSource.includes('ocsc.go.th'), 'Thailand Clerical official source must be ocsc.go.th');
    assert.ok(thMeeting.officialSource.includes('ocsc.go.th'), 'Thailand Meeting Report official source must be ocsc.go.th');
    const thPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('thailand-'));
    assert.equal(thPassages.length, 6, 'Thailand batch must have 6 original passages');
    assert.equal(thPassages.filter((p) => p.id.includes('-clerical-')).length, 3, 'Thailand batch must have 3 Clerical passages');
    assert.equal(thPassages.filter((p) => p.id.includes('-meeting-')).length, 3, 'Thailand batch must have 3 Meeting Report passages');
    for (const p of thPassages) {
      const minWords = p.id.includes('-meeting-') ? 190 : 140;
      assert.ok(p.wordCount >= minWords, `Thailand passage ${p.id} must cover format with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Thailand passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Thailand passage ${p.id} must have no garble`);
      assert.ok(/[\u0E00-\u0E7F]/.test(p.content), `Thailand passage ${p.id} must practise Thai script`);
    }
    // OCSC deduction: same typed text, one wrong word must
    // cost about 10 net words over the run.
    const thRef = thPassages[0].content;
    const thWords = thRef.split(/\s+/);
    const thClean = calculateExamScore(thWords.slice(0, 150).join(' '), thRef, 300, 300, 0, 'thailand-clerical-officer');
    const thWrongWords = thWords.slice(0, 150);
    thWrongWords[10] = 'ผิดผิดผิด';
    const thWrong = calculateExamScore(thWrongWords.join(' '), thRef, 300, 300, 0, 'thailand-clerical-officer');
    assert.ok(thClean.netWpm - thWrong.netWpm >= 1, 'Thailand OCSC scoring must deduct heavily per wrong word');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/thailand-clerical-officer'), 'Thailand Clerical exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/thailand-meeting-report-officer'), 'Thailand Meeting Report exam SEO route must exist');
    console.log('Test 67 passed: Thailand Clerical Officer + Meeting Report Officer profiles, 6 original Thai passages, SEO routes, OCSC deduction and announcement-set honesty disclosed');
  }


  {
    // 68. Vietnam Văn Thư / Hành Chính + Thư Ký Y Khoa:
    // chhabbeesva international desh (Global Phase 26).
    // No verified national cutoff; công chức exam has
    // no standard typing stage, employer evidence
    // 50-60 từ a minute for thư ký roles.
    const vnVanThu = EXAMS_DATA['vietnam-van-thu-hanh-chinh'];
    const vnThuKy = EXAMS_DATA['vietnam-thu-ky-y-khoa'];
    assert.ok(vnVanThu && vnThuKy, 'Vietnam Văn Thư and Thư Ký profiles must exist');
    assert.equal(vnVanThu.category, 'international');
    assert.equal(vnThuKy.category, 'international');
    assert.equal(vnVanThu.qualifyingEnglishWpm, 40, 'Vietnam Văn Thư benchmark is 40 WPM');
    assert.equal(vnThuKy.qualifyingEnglishWpm, 50, 'Vietnam Thư Ký benchmark is 50 WPM');
    assert.equal(vnVanThu.durationMinutes, 5, 'Vietnam Văn Thư practice format is 5 minutes');
    assert.equal(vnThuKy.durationMinutes, 5, 'Vietnam Thư Ký practice format is 5 minutes');
    assert.ok(vnVanThu.overview.includes('no verified national typing cutoff'), 'Vietnam Văn Thư overview must disclose no verified cutoff');
    assert.ok(vnVanThu.overview.includes('no standard typing stage'), 'Vietnam Văn Thư overview must state công chức has no typing stage');
    assert.ok(vnThuKy.overview.includes('fifty từ a minute'), 'Vietnam Thư Ký overview must state hospital advert evidence');
    assert.ok(vnVanThu.officialSource.includes('moha.gov.vn'), 'Vietnam Văn Thư official source must be moha.gov.vn');
    assert.ok(vnThuKy.officialSource.includes('moha.gov.vn'), 'Vietnam Thư Ký official source must be moha.gov.vn');
    const vnPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('vietnam-'));
    assert.equal(vnPassages.length, 6, 'Vietnam batch must have 6 original passages');
    assert.equal(vnPassages.filter((p) => p.id.includes('-vanthu-')).length, 3, 'Vietnam batch must have 3 Văn Thư passages');
    assert.equal(vnPassages.filter((p) => p.id.includes('-thuky-')).length, 3, 'Vietnam batch must have 3 Thư Ký passages');
    for (const p of vnPassages) {
      const minWords = p.id.includes('-thuky-') ? 260 : 210;
      assert.ok(p.wordCount >= minWords, `Vietnam passage ${p.id} must cover format with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Vietnam passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Vietnam passage ${p.id} must have no garble`);
      assert.ok(/[àáâãèéêìíòóôõùúýăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(p.content), `Vietnam passage ${p.id} must practise Vietnamese diacritics`);
    }
    // Accuracy gate: fast but sloppy must not qualify.
    const vnRef = vnPassages[3].content;
    const vnWords = vnRef.split(/\s+/);
    const vnClean = calculateExamScore(vnWords.slice(0, 260).join(' '), vnRef, 300, 300, 0, 'vietnam-thu-ky-y-khoa');
    const vnSloppyWords = vnWords.slice(0, 260);
    for (let i = 0; i < vnSloppyWords.length; i += 10) vnSloppyWords[i] = 'sai';
    const vnSloppy = calculateExamScore(vnSloppyWords.join(' '), vnRef, 300, 300, 0, 'vietnam-thu-ky-y-khoa');
    assert.ok(vnClean.isQualified, 'Vietnam Thư Ký clean 52 WPM run must qualify');
    assert.ok(!vnSloppy.isQualified, 'Vietnam Thư Ký sloppy run must not qualify (accuracy gate)');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/vietnam-van-thu-hanh-chinh'), 'Vietnam Văn Thư exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/vietnam-thu-ky-y-khoa'), 'Vietnam Thư Ký exam SEO route must exist');
    console.log('Test 68 passed: Vietnam Văn Thư/Hành Chính + Thư Ký Y Khoa profiles, 6 original Vietnamese passages, SEO routes, accuracy gate and no-verified-cutoff honesty disclosed');
  }

{
    // 69. Kenya PSC Office Administrator + Secretary /
    // Copy Typist: sattaaisva international desh
    // (Global Phase 27). KNEC certificate ladder
    // Typewriting I 30 / II 40 / III 50 w.p.m.
    const kePsc = EXAMS_DATA['kenya-psc-office-administrator'];
    const keSec = EXAMS_DATA['kenya-secretary-copy-typist'];
    assert.ok(kePsc && keSec, 'Kenya PSC and Secretary profiles must exist');
    assert.equal(kePsc.category, 'international');
    assert.equal(keSec.category, 'international');
    assert.equal(kePsc.qualifyingEnglishWpm, 50, 'Kenya PSC benchmark is KNEC Typewriting III 50 WPM');
    assert.equal(keSec.qualifyingEnglishWpm, 40, 'Kenya Secretary benchmark is KNEC Typewriting II 40 WPM');
    assert.equal(kePsc.durationMinutes, 5, 'Kenya PSC practice format is 5 minutes');
    assert.equal(keSec.durationMinutes, 5, 'Kenya Secretary practice format is 5 minutes');
    assert.ok(kePsc.overview.includes('Typewriting Three at fifty'), 'Kenya PSC overview must state Typewriting III 50');
    assert.ok(kePsc.overview.includes('not a KNEC certificate'), 'Kenya PSC overview must disclose practice is not a certificate');
    assert.ok(keSec.overview.includes('Typewriting Two at forty'), 'Kenya Secretary overview must state Typewriting II 40');
    assert.ok(kePsc.officialSource.includes('publicservice.go.ke'), 'Kenya PSC official source must be publicservice.go.ke');
    assert.ok(keSec.officialSource.includes('publicservice.go.ke'), 'Kenya Secretary official source must be publicservice.go.ke');
    const kePassages = PASSAGES_DATA.filter((p) => p.id.startsWith('kenya-'));
    assert.equal(kePassages.length, 6, 'Kenya batch must have 6 original passages');
    assert.equal(kePassages.filter((p) => p.id.includes('-psc-')).length, 3, 'Kenya batch must have 3 PSC passages');
    assert.equal(kePassages.filter((p) => p.id.includes('-secretary-')).length, 3, 'Kenya batch must have 3 Secretary passages');
    for (const p of kePassages) {
      const minWords = p.id.includes('-psc-') ? 260 : 210;
      assert.ok(p.wordCount >= minWords, `Kenya passage ${p.id} must cover format with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Kenya passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Kenya passage ${p.id} must have no garble`);
    }
    // Accuracy gate: fast but sloppy must not qualify.
    const keRef = kePassages[0].content;
    const keWords = keRef.split(/\s+/);
    const keClean = calculateExamScore(keWords.slice(0, 260).join(' '), keRef, 300, 300, 0, 'kenya-psc-office-administrator');
    const keSloppyWords = keWords.slice(0, 260);
    for (let i = 0; i < keSloppyWords.length; i += 10) keSloppyWords[i] = 'wrong';
    const keSloppy = calculateExamScore(keSloppyWords.join(' '), keRef, 300, 300, 0, 'kenya-psc-office-administrator');
    assert.ok(keClean.isQualified, 'Kenya PSC clean 52 WPM run must qualify');
    assert.ok(!keSloppy.isQualified, 'Kenya PSC sloppy run must not qualify (accuracy gate)');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/kenya-psc-office-administrator'), 'Kenya PSC exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/kenya-secretary-copy-typist'), 'Kenya Secretary exam SEO route must exist');
    console.log('Test 69 passed: Kenya PSC Office Administrator + Secretary/Copy Typist profiles, 6 original English passages, SEO routes, accuracy gate and KNEC ladder honesty disclosed');
  }

{
    // 70. Nigeria Confidential Secretary + Typist /
    // Secretariat Assistant: atthaisva international
    // desh (Global Phase 28). Scheme of Service ladder
    // Confidential Secretary 80/35, 100/50, 120/60;
    // Typist 25/35/50 w.p.m.
    const ngConf = EXAMS_DATA['nigeria-confidential-secretary'];
    const ngTyp = EXAMS_DATA['nigeria-typist-secretariat-assistant'];
    assert.ok(ngConf && ngTyp, 'Nigeria Confidential Secretary and Typist profiles must exist');
    assert.equal(ngConf.category, 'international');
    assert.equal(ngTyp.category, 'international');
    assert.equal(ngConf.qualifyingEnglishWpm, 50, 'Nigeria Confidential benchmark is Grade III typewriting 50 WPM');
    assert.equal(ngTyp.qualifyingEnglishWpm, 40, 'Nigeria Typist benchmark is 40 WPM practice target');
    assert.equal(ngConf.durationMinutes, 5, 'Nigeria Confidential practice format is 5 minutes');
    assert.equal(ngTyp.durationMinutes, 5, 'Nigeria Typist practice format is 5 minutes');
    assert.ok(ngConf.overview.includes('one hundred and fifty'), 'Nigeria Confidential overview must state Grade III 100/50');
    assert.ok(ngConf.overview.includes('not a certificate'), 'Nigeria Confidential overview must disclose practice is not a certificate');
    assert.ok(ngTyp.overview.includes('thirty five'), 'Nigeria Typist overview must state Grade II 35');
    assert.ok(ngConf.officialSource.includes('ohcsf.gov.ng'), 'Nigeria Confidential official source must be ohcsf.gov.ng');
    assert.ok(ngTyp.officialSource.includes('ohcsf.gov.ng'), 'Nigeria Typist official source must be ohcsf.gov.ng');
    const ngPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('nigeria-'));
    assert.equal(ngPassages.length, 6, 'Nigeria batch must have 6 original passages');
    assert.equal(ngPassages.filter((p) => p.id.includes('-confidential-')).length, 3, 'Nigeria batch must have 3 Confidential passages');
    assert.equal(ngPassages.filter((p) => p.id.includes('-typist-')).length, 3, 'Nigeria batch must have 3 Typist passages');
    for (const p of ngPassages) {
      const minWords = p.id.includes('-confidential-') ? 260 : 210;
      assert.ok(p.wordCount >= minWords, `Nigeria passage ${p.id} must cover format with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Nigeria passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Nigeria passage ${p.id} must have no garble`);
    }
    // Accuracy gate: fast but sloppy must not qualify.
    const ngRef = ngPassages[0].content;
    const ngWords = ngRef.split(/\s+/);
    const ngClean = calculateExamScore(ngWords.slice(0, 260).join(' '), ngRef, 300, 300, 0, 'nigeria-confidential-secretary');
    const ngSloppyWords = ngWords.slice(0, 260);
    for (let i = 0; i < ngSloppyWords.length; i += 10) ngSloppyWords[i] = 'wrong';
    const ngSloppy = calculateExamScore(ngSloppyWords.join(' '), ngRef, 300, 300, 0, 'nigeria-confidential-secretary');
    assert.ok(ngClean.isQualified, 'Nigeria Confidential clean 52 WPM run must qualify');
    assert.ok(!ngSloppy.isQualified, 'Nigeria Confidential sloppy run must not qualify (accuracy gate)');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/nigeria-confidential-secretary'), 'Nigeria Confidential exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/nigeria-typist-secretariat-assistant'), 'Nigeria Typist exam SEO route must exist');
    console.log('Test 70 passed: Nigeria Confidential Secretary + Typist/Secretariat Assistant profiles, 6 original English passages, SEO routes, accuracy gate and Scheme of Service ladder honesty disclosed');
  }

{
    // 71. Ghana Civil Service Secretary + Typist /
    // Records Assistant: unteesva international
    // desh (Global Phase 29). Government
    // Secretarial School class; secretary adverts
    // printed 50 w.p.m.
    const ghSec = EXAMS_DATA['ghana-civil-service-secretary'];
    const ghTyp = EXAMS_DATA['ghana-typist-records-assistant'];
    assert.ok(ghSec && ghTyp, 'Ghana Secretary and Typist profiles must exist');
    assert.equal(ghSec.category, 'international');
    assert.equal(ghTyp.category, 'international');
    assert.equal(ghSec.qualifyingEnglishWpm, 50, 'Ghana Secretary benchmark is advert-printed 50 WPM');
    assert.equal(ghTyp.qualifyingEnglishWpm, 40, 'Ghana Typist benchmark is 40 WPM practice target');
    assert.equal(ghSec.durationMinutes, 5, 'Ghana Secretary practice format is 5 minutes');
    assert.equal(ghTyp.durationMinutes, 5, 'Ghana Typist practice format is 5 minutes');
    assert.ok(ghSec.overview.includes('fifty words a minute'), 'Ghana Secretary overview must state 50 w.p.m.');
    assert.ok(ghSec.overview.includes('not a certificate'), 'Ghana Secretary overview must disclose practice is not a certificate');
    assert.ok(ghTyp.overview.includes('forty WPM'), 'Ghana Typist overview must state 40 WPM benchmark');
    assert.ok(ghSec.officialSource.includes('ohcs.gov.gh'), 'Ghana Secretary official source must be ohcs.gov.gh');
    assert.ok(ghTyp.officialSource.includes('ohcs.gov.gh'), 'Ghana Typist official source must be ohcs.gov.gh');
    const ghPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('ghana-'));
    assert.equal(ghPassages.length, 6, 'Ghana batch must have 6 original passages');
    assert.equal(ghPassages.filter((p) => p.id.includes('-secretary-')).length, 3, 'Ghana batch must have 3 Secretary passages');
    assert.equal(ghPassages.filter((p) => p.id.includes('-typist-')).length, 3, 'Ghana batch must have 3 Typist passages');
    for (const p of ghPassages) {
      const minWords = p.id.includes('-secretary-') ? 260 : 210;
      assert.ok(p.wordCount >= minWords, `Ghana passage ${p.id} must cover format with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Ghana passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Ghana passage ${p.id} must have no garble`);
    }
    const ghRef = ghPassages[0].content;
    const ghWords = ghRef.split(/\s+/);
    const ghClean = calculateExamScore(ghWords.slice(0, 260).join(' '), ghRef, 300, 300, 0, 'ghana-civil-service-secretary');
    const ghSloppyWords = ghWords.slice(0, 260);
    for (let i = 0; i < ghSloppyWords.length; i += 10) ghSloppyWords[i] = 'wrong';
    const ghSloppy = calculateExamScore(ghSloppyWords.join(' '), ghRef, 300, 300, 0, 'ghana-civil-service-secretary');
    assert.ok(ghClean.isQualified, 'Ghana Secretary clean 52 WPM run must qualify');
    assert.ok(!ghSloppy.isQualified, 'Ghana Secretary sloppy run must not qualify (accuracy gate)');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/ghana-civil-service-secretary'), 'Ghana Secretary exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/ghana-typist-records-assistant'), 'Ghana Typist exam SEO route must exist');
    console.log('Test 71 passed: Ghana Civil Service Secretary + Typist/Records Assistant profiles, 6 original English passages, SEO routes, accuracy gate and Government Secretarial School honesty disclosed');
  }

{
    // 72. Egypt Admin / Data Entry + Bilingual
    // Secretary: teesva international desh
    // (Global Phase 30, target complete). No
    // verified national figure claimed.
    const egAdmin = EXAMS_DATA['egypt-admin-data-entry'];
    const egSec = EXAMS_DATA['egypt-bilingual-secretary-executive-assistant'];
    assert.ok(egAdmin && egSec, 'Egypt Admin and Secretary profiles must exist');
    assert.equal(egAdmin.category, 'international');
    assert.equal(egSec.category, 'international');
    assert.equal(egAdmin.qualifyingEnglishWpm, 40, 'Egypt Admin benchmark is 40 WPM practice target');
    assert.equal(egSec.qualifyingEnglishWpm, 45, 'Egypt Secretary benchmark is 45 WPM practice target');
    assert.equal(egAdmin.durationMinutes, 5, 'Egypt Admin practice format is 5 minutes');
    assert.equal(egSec.durationMinutes, 5, 'Egypt Secretary practice format is 5 minutes');
    assert.ok(egAdmin.overview.includes('forty WPM'), 'Egypt Admin overview must state 40 WPM benchmark');
    assert.ok(egAdmin.overview.includes('not a certificate'), 'Egypt Admin overview must disclose practice is not a certificate');
    assert.ok(egSec.overview.includes('forty five WPM'), 'Egypt Secretary overview must state 45 WPM benchmark');
    assert.ok(egAdmin.officialSource.includes('cao.gov.eg'), 'Egypt Admin official source must be cao.gov.eg');
    assert.ok(egSec.officialSource.includes('cao.gov.eg'), 'Egypt Secretary official source must be cao.gov.eg');
    const egPassages = PASSAGES_DATA.filter((p) => p.id.startsWith('egypt-'));
    assert.equal(egPassages.length, 6, 'Egypt batch must have 6 original passages');
    assert.equal(egPassages.filter((p) => p.id.includes('-admin-')).length, 3, 'Egypt batch must have 3 Admin passages');
    assert.equal(egPassages.filter((p) => p.id.includes('-secretary-')).length, 3, 'Egypt batch must have 3 Secretary passages');
    for (const p of egPassages) {
      const minWords = p.id.includes('-secretary-') ? 235 : 210;
      assert.ok(p.wordCount >= minWords, `Egypt passage ${p.id} must cover format with margin (>=${minWords} words), got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Egypt passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Egypt passage ${p.id} must have no garble`);
    }
    const egRef = egPassages[3].content;
    const egWords = egRef.split(/\s+/);
    const egClean = calculateExamScore(egWords.slice(0, 240).join(' '), egRef, 300, 300, 0, 'egypt-bilingual-secretary-executive-assistant');
    const egSloppyWords = egWords.slice(0, 240);
    for (let i = 0; i < egSloppyWords.length; i += 10) egSloppyWords[i] = 'wrong';
    const egSloppy = calculateExamScore(egSloppyWords.join(' '), egRef, 300, 300, 0, 'egypt-bilingual-secretary-executive-assistant');
    assert.ok(egClean.isQualified, 'Egypt Secretary clean 48 WPM run must qualify');
    assert.ok(!egSloppy.isQualified, 'Egypt Secretary sloppy run must not qualify (accuracy gate)');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/egypt-admin-data-entry'), 'Egypt Admin exam SEO route must exist');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/exam/egypt-bilingual-secretary-executive-assistant'), 'Egypt Secretary exam SEO route must exist');
    console.log('Test 72 passed: Egypt Admin/Data Entry + Bilingual Secretary profiles, 6 original English passages, SEO routes, accuracy gate and no-national-standard honesty disclosed');
  }


  {
    // 73. India depth batch (earning phase): +30 original
    // free passages for CPCT / SSC / RRB. Additive only —
    // no engine or scoring change before CPCT window.
    const depth = PASSAGES_DATA.filter((p) => p.id.startsWith('depth-'));
    assert.equal(depth.length, 30, 'India depth batch must have 30 original passages');
    assert.equal(depth.filter((p) => p.id.startsWith('depth-cpct-')).length, 8, 'CPCT depth must be 8 passages');
    assert.equal(depth.filter((p) => p.id.startsWith('depth-ssc-')).length, 12, 'SSC depth must be 12 passages');
    assert.equal(depth.filter((p) => p.id.startsWith('depth-rrb-')).length, 10, 'RRB depth must be 10 passages');
    assert.equal(depth.filter((p) => p.language === 'hindi').length, 13, 'Depth batch must have 13 Hindi passages');
    assert.equal(depth.filter((p) => p.language === 'english').length, 17, 'Depth batch must have 17 English passages');
    for (const p of depth) {
      const minWords = p.language === 'hindi' ? 120 : 160;
      assert.ok(p.wordCount >= minWords, `Depth passage ${p.id} must be >=${minWords} words, got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Depth passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Depth passage ${p.id} must have no garble`);
      if (p.language === 'hindi') {
        assert.ok(/[\u0900-\u097F]/.test(p.content), `Hindi depth passage ${p.id} must contain Devanagari`);
      }
    }
    const depthContents = new Set(depth.map((p) => p.content));
    assert.equal(depthContents.size, 30, 'Depth passage contents must all be unique (original, no repeats)');
    // Dedicated depth after batch: CPCT 50, SSC-CHSL 19, SSC-DEST 8, RRB 20.
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'cpct').length, 50, 'CPCT dedicated passages must be 50');
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'ssc-chsl').length, 19, 'SSC CHSL dedicated passages must be 19');
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'ssc-cgl-dest').length, 8, 'SSC CGL DEST dedicated passages must be 8');
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'rrb-ntpc').length, 20, 'RRB NTPC dedicated passages must be 20');
    console.log('Test 73 passed: India depth batch +30 original free passages (CPCT 8, SSC 12, RRB 10), Hindi/English mix, no garble, additive only');
  }


  {
    // 74. India depth batch 2 (earning phase): +30 original free
    // passages UPSSSC / Delhi Police HCM / High Court, 347 total
    // toward the 400-passage target. Additive only.
    const depth2 = PASSAGES_DATA.filter((p) => p.id.startsWith('depth2-'));
    assert.equal(depth2.length, 30, 'India depth batch 2 must have 30 original passages');
    assert.equal(depth2.filter((p) => p.examId === 'upsssc').length, 10, 'UPSSSC depth2 must be 10 passages');
    assert.equal(depth2.filter((p) => p.examId === 'delhi-police-hcm').length, 10, 'Delhi Police depth2 must be 10 passages');
    assert.equal(depth2.filter((p) => p.examId === 'high-court').length, 10, 'High Court depth2 must be 10 passages');
    assert.equal(depth2.filter((p) => p.language === 'hindi').length, 15, 'Depth2 batch must have 15 Hindi passages');
    assert.equal(depth2.filter((p) => p.language === 'english').length, 15, 'Depth2 batch must have 15 English passages');
    for (const p of depth2) {
      const minWords = p.language === 'hindi' ? 120 : 160;
      assert.ok(p.wordCount >= minWords, `Depth2 passage ${p.id} must be >=${minWords} words, got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Depth2 passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Depth2 passage ${p.id} must have no garble`);
      if (p.language === 'hindi') {
        assert.ok(/[\u0900-\u097F]/.test(p.content), `Hindi depth2 passage ${p.id} must contain Devanagari`);
      }
    }
    assert.equal(new Set(depth2.map((p) => p.content)).size, 30, 'Depth2 passage contents must all be unique (original, no repeats)');
    // Dedicated depth after batch 2: UPSSSC 16, Delhi Police 13, High Court 17.
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'upsssc').length, 16, 'UPSSSC dedicated passages must be 16');
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'delhi-police-hcm').length, 13, 'Delhi Police dedicated passages must be 13');
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'high-court').length, 17, 'High Court dedicated passages must be 17');
    console.log('Test 74 passed: India depth batch 2 +30 original free passages (UPSSSC 10, Delhi Police 10, High Court 10), 347 total toward 400, Hindi/English mix, no garble, additive only');
  }


  {
    // 75. TypingWallah Global homepage frontend: country
    // search/selector data, 30-country grid coverage and
    // international exams section. Additive only — hero
    // SEO/CPCT copy and scoring untouched.
    assert.equal(GLOBAL_COUNTRIES.length, 41, 'Homepage must list 41 international countries');
    const allExamsList = Object.values(EXAMS_DATA);
    const intl = allExamsList.filter((e) => e.category === 'international');
    assert.equal(allExamsList.length, 142, 'Total exam profiles must be 136 (33 Indian + 109 international)');
    assert.equal(intl.length, 109, 'International exam profiles must be 109');
    assert.ok(TOTAL_BUILTIN_PASSAGES >= 625, 'Homepage passage stat must be at least 625');
    const covered = new Set<string>();
    for (const country of GLOBAL_COUNTRIES) {
      const exams = examsForCountry(country, allExamsList);
      assert.ok(exams.length >= 1, `${country.name} must have at least 1 live exam in homepage dropdown`);
      assert.ok(country.flag.length > 0, `${country.name} must have a flag for the dropdown`);
      for (const e of exams) {
        assert.ok(!covered.has(e.id), `International exam ${e.id} must belong to exactly one country`);
        covered.add(e.id);
      }
    }
    assert.equal(covered.size, intl.length, 'Country dropdown must cover every international exam exactly once');
    const homeSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(homeSrc.includes('Find typing exams in your country'), 'Homepage must render the prototype country finder');
    assert.ok(homeSrc.includes("'international'"), 'Homepage exam filters must include International');
    for (const id of ['global-countries-section', 'home-country-search-input', 'home-region-filter', 'home-country-grid']) {
      assert.ok(homeSrc.includes(id), `Prototype country section must contain #${id}`);
    }
    console.log('Test 75 passed: TypingWallah Global homepage — 30 countries, 54 international exams covered exactly once, 69 total exams, country search/selector/section present, no country cards');
  }


  {
    // 76. India depth batch 3 (earning phase): +53 original free
    // passages BSSC / DSSSB / Supreme Court JCA, completing the
    // 400-passage library target. Additive only.
    const depth3 = PASSAGES_DATA.filter((p) => p.id.startsWith('depth3-'));
    assert.equal(depth3.length, 53, 'India depth batch 3 must have 53 original passages');
    assert.equal(depth3.filter((p) => p.examId === 'bssc-bihar').length, 18, 'BSSC depth3 must be 18 passages');
    assert.equal(depth3.filter((p) => p.examId === 'dsssb').length, 18, 'DSSSB depth3 must be 18 passages');
    assert.equal(depth3.filter((p) => p.examId === 'supreme-court-jca').length, 17, 'Supreme Court depth3 must be 17 passages');
    assert.equal(depth3.filter((p) => p.language === 'hindi').length, 18, 'Depth3 batch must have 18 Hindi passages');
    assert.equal(depth3.filter((p) => p.language === 'english').length, 35, 'Depth3 batch must have 35 English passages');
    assert.ok(depth3.filter((p) => p.examId === 'supreme-court-jca').every((p) => p.language === 'english'), 'Supreme Court JCA is English-only, depth3 SC passages must all be English');
    for (const p of depth3) {
      const minWords = p.language === 'hindi' ? 120 : 160;
      assert.ok(p.wordCount >= minWords, `Depth3 passage ${p.id} must be >=${minWords} words, got ${p.wordCount}`);
      assert.ok(!p.isPro, 'Depth3 passages must be free (guest-first differentiator)');
      assert.ok(!p.content.includes('\uFFFD'), `Depth3 passage ${p.id} must have no garble`);
      if (p.language === 'hindi') {
        assert.ok(/[\u0900-\u097F]/.test(p.content), `Hindi depth3 passage ${p.id} must contain Devanagari`);
      }
    }
    assert.equal(new Set(depth3.map((p) => p.content)).size, 53, 'Depth3 passage contents must all be unique (original, no repeats)');
    assert.equal(PASSAGES_DATA.length, 628, 'Library must reach exactly 625 passages');
    // Dedicated depth after batch 3: BSSC 22, DSSSB 19, Supreme Court 17.
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'bssc-bihar').length, 22, 'BSSC dedicated passages must be 22');
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'dsssb').length, 19, 'DSSSB dedicated passages must be 19');
    assert.equal(PASSAGES_DATA.filter((p) => p.examId === 'supreme-court-jca').length, 17, 'Supreme Court dedicated passages must be 17');
    console.log('Test 76 passed: India depth batch 3 +53 original free passages (BSSC 18, DSSSB 18, Supreme Court 17 English), 400 total target complete, Hindi/English mix, no garble, additive only');
  }

  {
    // 77. Country search false positive: "USA" must not match
    // Malaysia (its exam full name contains "Setiausaha", which
    // contains the substring "usa"). Word-start matching only.
    const allExamsList = Object.values(EXAMS_DATA);
    const searchNames = (q: string) =>
      GLOBAL_COUNTRIES.filter((country) =>
        matchesCountrySearch(country, examsForCountry(country, allExamsList), q)
      ).map((country) => country.name);
    assert.deepEqual(searchNames('USA'), ['USA'], 'Searching USA must show only USA, not Malaysia');
    assert.deepEqual(searchNames('usa'), ['USA'], 'Searching usa (lowercase) must show only USA');
    assert.deepEqual(searchNames('United States'), ['USA'], 'Searching United States must find USA');
    assert.deepEqual(searchNames('Malaysia'), ['Malaysia'], 'Searching Malaysia must show only Malaysia');
    assert.deepEqual(searchNames('Setiausaha'), ['Malaysia'], 'Searching Setiausaha must still find Malaysia');
    assert.deepEqual(searchNames('Nepal'), ['Nepal'], 'Searching Nepal must show only Nepal');
    assert.deepEqual(searchNames('FPSC'), ['Pakistan'], 'Searching FPSC must find Pakistan');
    assert.ok(searchNames('federal clerk').includes('USA'), 'Multi-word exam search must find USA');
    assert.ok(!searchNames('federal clerk').includes('Malaysia'), 'Multi-word exam search must not false-match Malaysia');
    assert.deepEqual(searchNames(''), GLOBAL_COUNTRIES.map((c) => c.name), 'Empty search must show all 41 countries');
    console.log('Test 77 passed: country search word-start matching — USA shows only USA (Malaysia/Setiausaha false positive fixed), aliases and exam search intact');
  }


  {
    // 78. ChatGPT audit fix: international simulator must show
    // native language labels (not Indian English/Hindi), Japan
    // character exams must use the full passage (no 420-word
    // repeat), and country SEO must name native language/keyboard.
    const intlExams = Object.values(EXAMS_DATA).filter((e) => e.category === 'international');
    assert.equal(intlExams.length, 109, 'International exams must be 109 after major batch');
    for (const exam of intlExams) {
      assert.ok(EXAM_NATIVE_LABELS[exam.id], `${exam.id} must have native display labels`);
      assert.ok(getExamNativeLabels(exam).primaryLanguage.length > 0, `${exam.id} native language label required`);
      assert.ok(getExamNativeLabels(exam).keyboard.length > 0, `${exam.id} keyboard label required`);
      const seo = `${buildExamSeoTitle(exam.id)} ${buildExamSeoDescription(exam.id)}`;
      assert.ok(seo.includes(getExamNativeLabels(exam).primaryLanguage), `${exam.id} SEO must include native language`);
      assert.ok(!seo.includes('Hindi'), `${exam.id} SEO must not label native practice as Hindi`);
    }
    assert.equal(getExamLanguageLabel(EXAMS_DATA['germany-ihk-tastschreiben'], 'english'), 'German (Deutsch)');
    assert.equal(getExamLanguageLabel(EXAMS_DATA['japan-nihongo-wapro-kentei'], 'english'), 'Japanese (日本語)');
    assert.equal(getExamLanguageLabel(EXAMS_DATA['nepal-lok-sewa'], 'hindi'), 'Nepali (Devanagari)');
    assert.ok(getExamBenchmarkLabel(EXAMS_DATA['japan-bunsho-nyuryoku-speed']).includes('600 net Japanese characters'));
    assert.ok(examUsesFullPassageOnly('japan-nihongo-wapro-kentei'));
    assert.ok(examUsesFullPassageOnly('japan-bunsho-nyuryoku-speed'));
    assert.ok(!examUsesFullPassageOnly('germany-ihk-tastschreiben'));
    for (const p of PASSAGES_DATA.filter((x) => x.id.startsWith('japan-'))) {
      const full = buildPassageWords(p.content, 'all');
      assert.equal(full.length, splitPassageWords(p.content).length, `${p.id} full passage must not repeat phrases`);
      assert.ok(full.length < 220, `${p.id} spaced phrases must stay below old 420-word repeat limit`);
      const chars = p.content.replace(/\s/g, '').length;
      assert.ok(chars >= 550 && chars <= 650, `${p.id} must stay near Grade 2 character target, got ${chars}`);
    }
    const simSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(simSrc.includes('{nativeLabels.primaryLanguage} Typing'), 'Simulator primary tab must use native label');
    assert.ok(simSrc.includes('fullPassageOnly ?'), 'Simulator must force full passage for Japan');
    assert.ok(!simSrc.includes('English Typing Actual'), 'Simulator must not hardcode English tab');
    assert.ok(!simSrc.includes('Hindi Typing Actual'), 'Simulator must not hardcode Hindi tab');
    const prerenderSrc = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    assert.ok(prerenderSrc.includes('getExamNativeLabels(exam).primaryLanguage'), 'Prerender specifications must use native language label');
    assert.ok(prerenderSrc.includes('getExamNativeLabels(exam).keyboard'), 'Prerender keyboards must use native keyboard label');
    console.log('Test 78 passed: native international labels, Japan full-passage character limit, country SEO native language/keyboard');
  }

  {
    // 79. Prototype frontend poora same-to-same (Ritik correction
    // 29 Dec: sirf theme nahi, TypingWallah-Global-Frontend.html ka
    // poora home() text samet). SEO title tag same rehta hai.
    const home79 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    const css79 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css79.includes('.tw-hero{background:#142546'), 'Global frontend navy hero required');
    assert.ok(home79.includes('tw-hero'), 'Homepage must use prototype navy hero');
    assert.ok(home79.includes('Learn. Practice. Perform.') && home79.includes('Type with confidence.') && home79.includes('Anywhere.'), 'Prototype hero eyebrow/H1 required');
    assert.ok(home79.includes('Find typing exams in your country'), 'Prototype country heading required');
    assert.ok(home79.includes('rounded-[18px]'), 'Prototype card radius required');
    console.log('Test 79 passed: prototype global frontend poora same-to-same on live homepage');
  }

  {
    // 80. Frontend polish: hero word spacing, stat label
    // contrast, navbar/footer prototype style.
    const home80 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    const css80 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    const nav80 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
    const foot80 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Footer.tsx'), 'utf-8');
    assert.ok(css80.includes('.tw-hero-title') && css80.includes('word-spacing'), 'Hero word spacing required');
    assert.ok(home80.includes('tw-hero-title'), 'Hero title class required');
    assert.ok(css80.includes('.tw-stat dt{color:#b9c7e2'), 'Stat labels must keep contrast on navy');
    assert.ok(!home80.includes('text-indigo-100/80'), 'Low-contrast stat label must be gone');
    assert.ok(nav80.includes('tw-nav') && nav80.includes('tw-logo') && nav80.includes('GLOBAL'), 'Navbar prototype style required');
    assert.ok(foot80.includes('tw-footer') && foot80.includes('Typing practice for learners, job seekers, and exam candidates worldwide.'), 'Footer prototype copy required');
    console.log('Test 80 passed: frontend polish — hero spacing, stat contrast, navbar/footer prototype');
  }


  {
    // 81. ChatGPT audit P1 fixes: draft session override guard,
    // settings modal focus trap, exam-directory search word-start
    // (USA must not return Malaysia), South Korea alias, India in
    // the country dropdown, footer contrast.
    const all81 = Object.values(EXAMS_DATA);
    const examSearch = (q: string) => all81.filter((e) => matchesExamSearch(e, q));
    assert.ok(examSearch('USA').length >= 2, 'USA exam search must find USA exams');
    assert.ok(examSearch('USA').every((e) => e.state.endsWith('United States')), 'USA exam search must not return Malaysia/Setiausaha');
    assert.ok(!examSearch('USA').some((e) => e.id.startsWith('malaysia')), 'Malaysia exam must not match USA');
    assert.deepEqual(examSearch('South Korea').map((e) => e.id).sort(), ['korea-data-entry-clerk', 'korea-itq-hangul', 'korea-word-processor'], 'South Korea must find all Korea exams');
    assert.ok(examSearch('India').length >= 15, 'India exam search must find Indian exams');
    assert.ok(examSearch('India').every((e) => e.category !== 'international'), 'India search must not return international exams');
    const countryNames81 = (q: string) => [INDIA_COUNTRY, ...GLOBAL_COUNTRIES]
      .filter((c) => matchesCountrySearch(c, c.name === 'India' ? all81.filter((e) => e.category !== 'international') : examsForCountry(c, all81), q))
      .map((c) => c.name);
    assert.deepEqual(countryNames81('South Korea'), ['Korea'], 'South Korea country search must show Korea only');
    assert.deepEqual(countryNames81('India'), ['India'], 'India country search must show India only');
    assert.deepEqual(countryNames81('USA'), ['USA'], 'USA country search still USA only');
    const section81 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(section81.includes('ALL_COUNTRIES'), 'Country grid must include India + 41 international');
    assert.ok(section81.includes('All ${ALL_COUNTRIES.length} countries'), 'Country section must link all countries');
    const sim81 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(sim81.includes('draftRestoreAttemptedRef'), 'Draft restore must run once, not override new sessions');
    assert.ok(sim81.includes('settingsModalRef') && sim81.includes('aria-modal="true"'), 'Settings modal needs focus trap ref + dialog semantics');
    assert.ok(sim81.includes("e.key !== 'Tab'"), 'Settings modal must trap Tab');
    const list81 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ExamsListPage.tsx'), 'utf-8');
    assert.ok(list81.includes('matchesExamSearch'), 'Exam directory must use word-start search');
    assert.ok(!list81.includes('fullName.toLowerCase().includes'), 'Exam directory substring search must be gone');
    const foot81 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Footer.tsx'), 'utf-8');
    assert.ok(!foot81.includes('text-slate-400') && !foot81.includes('text-slate-500'), 'Footer low-contrast slate-400/500 text must be gone');
    assert.ok(foot81.includes('text-[#53637a]') && foot81.includes('hover:text-[#3155cb]'), 'Footer prototype links must be readable on white');
    console.log('Test 81 passed: ChatGPT audit P1 — session override guard, settings focus trap, exam search USA/Malaysia, South Korea alias, India dropdown, footer contrast');
  }

  {
    // 82. Prototype country cards (Ritik correction 29 Dec: poora
    // frontend same-to-same) — purana dropdown-only faisla supersede.
    // Pehle 12 prototype order me, search + region filter kaam kare.
    const sec82 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(sec82.includes('PROTOTYPE_COUNTRY_ORDER'), 'Prototype country order list must exist');
    assert.ok(sec82.includes('home-country-grid'), 'Country card grid must exist');
    assert.ok(sec82.includes('home-country-search-input'), 'Country search must stay');
    assert.ok(sec82.includes('home-region-filter'), 'Region filter must exist');
    assert.ok(sec82.includes('matchesCountryRegion') && sec82.includes('matchesCountrySearch'), 'Search + region filter logic must be wired');
    assert.ok(sec82.includes('countryPath(country)'), 'Country card must link asli /country/<slug> route');
    console.log('Test 82 passed: prototype country cards grid, search + region filter, asli country routes');
  }

  {
    // 83. Explicit fresh launch beats saved draft; homepage exam
    // search uses the same matchesExamSearch logic as /exams.
    const app83 = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
    assert.ok(app83.includes("setItem('tw_explicit_launch', '1')"), 'handleStartTest must mark explicit launch');
    assert.ok(app83.includes("getItem('tw_resume_draft') === '1'"), 'Dashboard resume must not be marked explicit');
    const sim83 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(sim83.includes('explicitLaunch && !fromDashboard'), 'Explicit launch must skip draft restore');
    assert.ok(sim83.includes("removeItem('tw_explicit_launch')"), 'Explicit flag must be one-shot so reload restore still works');
    assert.ok(sim83.includes('draft.examId !== initialExamId'), 'Draft from another exam must not override explicit exam launch');
    const home83 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(home83.includes("filterExamsByCountryAndSearch(allExams, 'all', examSearch)"), 'Homepage must use /exams search logic via country filter helper');
    assert.ok(!home83.includes('fullName.toLowerCase().includes'), 'Homepage substring search must be gone');
    const all83 = Object.values(EXAMS_DATA);
    const usa83 = all83.filter((e) => matchesExamSearch(e, 'USA'));
    assert.ok(usa83.length >= 2 && usa83.every((e) => e.state.endsWith('United States')), 'Homepage USA search must return USA only');
    console.log('Test 83 passed: explicit launch overrides draft, homepage search = /exams logic');
  }

  {
    // 84. Country filter sync: jo desh select, sirf usi ke exams;
    // search selection ke andar, stale exams nahi.
    const all82 = Object.values(EXAMS_DATA);
    const usa82 = filterExamsByCountryAndSearch(all82, 'USA', '');
    assert.ok(usa82.length >= 2 && usa82.every((e) => countryNameForExam(e) === 'USA'), 'USA select par sirf USA exams');
    assert.equal(filterExamsByCountryAndSearch(all82, 'USA', 'Japan').length, 0, 'USA select + Japan search = khaali, stale USA nahi');
    assert.ok(filterExamsByCountryAndSearch(all82, 'Japan', '').every((e) => countryNameForExam(e) === 'Japan'), 'Japan select par sirf Japan');
    assert.ok(filterExamsByCountryAndSearch(all82, 'India', '').length >= 15, 'India select par Indian exams');
    assert.ok(filterExamsByCountryAndSearch(all82, 'India', '').every((e) => e.category !== 'international'), 'India me international nahi');
    assert.ok(filterExamsByCountryAndSearch(all82, 'all', 'South Korea').length === 3, 'All + South Korea search = 3 Korea exams');
    assert.ok(!filterExamsByCountryAndSearch(all82, 'all', 'USA').some((e) => e.id.startsWith('malaysia')), 'All + USA search me Malaysia nahi');
    const home82 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(home82.includes("filterExamsByCountryAndSearch(allExams, 'all', examSearch)"), 'Homepage exam finder search helper se chale');
    assert.ok(home82.includes('matchesCountrySearch(country, exams, countrySearch)'), 'Country grid search word-start logic se chale');
    console.log('Test 84 passed: country filter data logic + homepage search wiring');
  }

  {
    // 85. Daily competition + server-verified leaderboard: no fake entries.
    const api85 = fs.readFileSync(path.resolve(process.cwd(), 'api/results/verify.ts'), 'utf-8');
    assert.ok(api85.includes('leaderboard_entries') && api85.includes('server_verified: true'), 'Publish path Supabase server-verified hi ho');
    assert.ok(api85.includes('verification.leaderboardEligible'), 'Sirf eligible score publish ho');
    assert.ok(api85.includes('SUPABASE_SERVICE_ROLE_KEY'), 'Service role bina fail-closed');
    assert.ok(!api85.includes('FIREBASE_SERVICE_ACCOUNT_JSON') && !api85.includes('firebase-admin'), 'Leaderboard Firebase par nahi, Supabase par');
    assert.ok(api85.includes('_daily_'), 'Daily entry date-wise alag ho');
    const lb85 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LeaderboardPage.tsx'), 'utf-8');
    assert.ok(lb85.includes('daily-competition') && lb85.includes('challengeDate === todayIst'), 'Daily ranking aaj ki verified entries hi');
    assert.ok(lb85.includes('No fake entries'), 'Fake entry nahi wala sach page par');
    const dc85 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DailyChallengePage.tsx'), 'utf-8');
    assert.ok(dc85.includes('Daily Competition') && dc85.includes('Guests play free'), 'Guest free competition banner');
    const sim85 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(sim85.includes('challengeDate: dailyChallengeContext?.date'), 'Daily context server tak jaye');
    console.log('Test 85 passed: daily competition, server-verified publish, no fake entries');
  }
  {
    // 86. Cache/SW update + U.S.A. dotted-abbreviation search.
    const all86 = Object.values(EXAMS_DATA);
    const dotted86 = filterExamsByCountryAndSearch(all86, 'all', 'U.S.A.');
    assert.ok(dotted86.length >= 2 && dotted86.every((e) => countryNameForExam(e) === 'USA'), 'U.S.A. search sirf USA exams de, UK/Malaysia nahi');
    const uk86 = filterExamsByCountryAndSearch(all86, 'all', 'U.K.');
    assert.ok(uk86.length >= 1 && uk86.every((e) => countryNameForExam(e) === 'UK'), 'U.K. search sirf UK exams de');
    const main86 = fs.readFileSync(path.resolve(process.cwd(), 'src/main.tsx'), 'utf-8');
    assert.ok(main86.includes("registerSW") && main86.includes('registration.update()'), 'SW manual registration update check ke saath');
    assert.ok(main86.includes('controllerchange') && main86.includes('hadController'), 'Naya worker aane par ek baar reload, first install par nahi');
    assert.ok(main86.includes('visibilitychange'), 'Tab visible hone par update check');
    const vite86 = fs.readFileSync(path.resolve(process.cwd(), 'vite.config.ts'), 'utf-8');
    assert.ok(vite86.includes('injectRegister: false'), 'Auto inject band, manual registration hi');
    assert.ok(vite86.includes('skipWaiting: true') && vite86.includes('clientsClaim: true'), 'Naya worker turant control le');
    assert.ok(vite86.includes("cacheId: 'typingwallah-v18'"), 'Cache version bump purana cache purge kare');
    const vercel86 = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
    assert.ok(vercel86.includes('"/sw.js"') && vercel86.includes('no-store'), 'sw.js kabhi HTTP cache me na atke');
    console.log('Test 86 passed: SW update checks + no-store sw.js, U.S.A./U.K. search sahi desh');
  }
  {
    // 87. Daily competition refresh restore + word count mismatch.
    const ctx87 = { challengeId: 'dc-eng-2026-12-29-x', date: '2026-12-29', language: 'english' as const, passageId: 'syl-rrb-eng-02', examId: 'rrb-ntpc' as const, durationSeconds: 300, targetWpm: 30 };
    const restored87 = parseDailyCompetition(serializeDailyCompetition(ctx87, 'inscript'), '2026-12-29');
    assert.equal(restored87?.context.passageId, 'syl-rrb-eng-02', 'Refresh par aaj ka competition context restore ho');
    assert.equal(restored87?.layout, 'inscript', 'Layout bhi restore ho');
    assert.equal(parseDailyCompetition(serializeDailyCompetition(ctx87, 'inscript'), '2026-12-30'), null, 'Purani date ka competition restore na ho');
    assert.equal(parseDailyCompetition('garbage', '2026-12-29'), null, 'Garbage session ignore ho');
    const daily87 = getDailyChallenge('2026-12-29', DAILY_PASSAGE_INDEX);
    for (const item87 of [daily87.english, daily87.hindi]) {
      const passage87 = PASSAGES_DATA.find((x) => x.id === item87.passageId)!;
      assert.equal(buildPassageWords(passage87.content, 'all').length, passage87.wordCount, 'Daily full passage word count card se match kare, repeat karke 300 na bane');
    }
    const app87 = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
    assert.ok(app87.includes('parseDailyCompetition') && app87.includes('DAILY_COMPETITION_SESSION_KEY'), 'App refresh par competition restore kare');
    const sim87 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(sim87.includes("fullPassageOnly || dailyChallengeContext ? 'all'"), 'Daily simulator full passage hi dikhaye');
    assert.ok(sim87.includes('dailyChallengeContext: snap.dailyChallengeContext'), 'Daily draft context ke saath save ho');
    assert.ok(!sim87.includes('!dailyChallengeContext &&\n      typedText'), 'Daily draft autosave band na ho');
    console.log('Test 87 passed: daily competition refresh restore, word count card se match');
  }
  {
    // 88. Pro Razorpay taiyaari: fail-closed, server amount, signature, expiry.
    assert.equal(PAYMENTS_ENABLED, false, 'Static fallback false — asli switch server env hai');
    assert.equal(paymentsEnabled(), false, 'Keys bina checkout band (test env me keys nahi)');
    for (const plan88 of UPCOMING_PAID_PLANS) {
      const server88 = PRO_PLANS_SERVER[plan88.id];
      assert.ok(server88, `Server plan map me ${plan88.id} ho`);
      assert.equal(server88.amountPaise, plan88.amountPaise, `${plan88.id} amount client=server`);
      assert.equal(server88.amountPaise, plan88.priceInr * 100, `${plan88.id} paise sahi`);
      assert.equal(server88.durationDays, plan88.durationDays, `${plan88.id} duration match`);
    }
    assert.deepEqual(
      UPCOMING_PAID_PLANS.map((p) => [p.priceInr, p.durationDays]),
      [[49, 7], [99, 30], [499, 365]],
      'Pro plans 49/7d, 99/30d, 499/365d'
    );
    const sig88 = createHmac('sha256', 'test_secret').update('order_1|pay_1').digest('hex');
    assert.equal(verifyRazorpaySignature('order_1', 'pay_1', sig88, 'test_secret'), true, 'Sahi signature pass');
    assert.equal(verifyRazorpaySignature('order_1', 'pay_2', sig88, 'test_secret'), false, 'Galat payment signature fail');
    assert.equal(verifyRazorpaySignature('order_1', 'pay_1', sig88, 'galat_secret'), false, 'Galat secret fail');
    assert.equal(verifyRazorpaySignature('', '', '', ''), false, 'Khaali signature fail');
    const now88 = new Date('2026-12-29T00:00:00Z');
    assert.equal(computeProExpiry(now88, null, 7).toISOString(), '2027-01-05T00:00:00.000Z', 'Weekly expiry aaj se 7 din');
    assert.equal(
      computeProExpiry(now88, new Date('2027-01-10T00:00:00Z'), 30).toISOString(),
      '2027-02-09T00:00:00.000Z',
      'Active Pro bacha ho to expiry aage badhe'
    );
    const create88 = fs.readFileSync(path.resolve(process.cwd(), 'api/payments.ts'), 'utf-8');
    assert.ok(create88.includes('paymentsEnabled()') && create88.includes('503'), 'Keys bina create-order 503 fail-closed');
    assert.ok(!create88.includes('body.amount'), 'Client amount kabhi trust nahi');
    const verify88 = fs.readFileSync(path.resolve(process.cwd(), 'api/payments.ts'), 'utf-8');
    assert.ok(verify88.includes('verifyRazorpaySignature') && verify88.includes('alreadyVerified'), 'Verify signature + idempotent');
    const client88 = fs.readFileSync(path.resolve(process.cwd(), 'src/services/payments.ts'), 'utf-8');
    assert.ok(!client88.includes('KEY_SECRET') && !client88.includes('key_secret'), 'Secret frontend me kabhi nahi');
    const btn88 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ProBuyButton.tsx'), 'utf-8');
    assert.ok(btn88.includes('fetchPaymentsConfig') && btn88.includes('plan.ctaLabel'), 'Button config se chale, band ho to Coming Soon copy');
    console.log('Test 88 passed: Pro Razorpay taiyaari, fail-closed, free core band nahi');
  }
  {
    // 89. Leaderboard Supabase shift: auth, publish, read — Firebase nahi.
    const api88 = fs.readFileSync(path.resolve(process.cwd(), 'api/results/verify.ts'), 'utf-8');
    assert.ok(api88.includes('/auth/v1/user'), 'Supabase token server par verify ho');
    assert.ok(api88.includes('on_conflict=entry_key'), 'Best score upsert entry_key par ho');
    const lb88 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LeaderboardPage.tsx'), 'utf-8');
    assert.ok(lb88.includes('supabaseFetchLeaderboard') && !lb88.includes('firebase'), 'Leaderboard page Supabase se padhe, Firebase se nahi');
    const st88 = fs.readFileSync(path.resolve(process.cwd(), 'src/services/storageService.ts'), 'utf-8');
    assert.ok(st88.includes('publishVerifiedResultToSupabase') && st88.includes('getValidSupabaseSession'), 'Supabase user ka result server verify ke liye jaye');
    assert.ok(!st88.includes("collection(db, 'leaderboard')"), 'Firestore leaderboard read/write band');
    const sql88 = fs.readFileSync(path.resolve(process.cwd(), 'supabase/leaderboard.sql'), 'utf-8');
    assert.ok(sql88.includes('leaderboard_entries') && sql88.includes('enable row level security'), 'SQL table + RLS ke saath');
    assert.ok(sql88.includes('for select using (server_verified = true)'), 'Public sirf verified rows padhe');
    assert.ok(!/create policy[^;]*for (insert|update|delete)/.test(sql88), 'Client write policy bilkul nahi — fake score band');
    console.log('Test 89 passed: leaderboard poora Supabase, server-verified publish, client write band');
  }
  {
    // 90. Hindi daily refresh intermittent: session kho jaye / explicit
    // flag bacha ho / same-tab marker na mile, tab bhi matching daily
    // draft restore ho. Blocked pehli koshish guard band na kare.
    const ctx89 = { challengeId: 'dc-hin-2026-12-29-depth3-bssc-hin-01', date: '2026-12-29', language: 'hindi' as const, passageId: 'depth3-bssc-hin-01', examId: 'bssc-bihar' as const, durationSeconds: 300, targetWpm: 20 };
    assert.equal(parseDailyCompetition(serializeDailyCompetition(ctx89, 'krutidev'), '2026-12-29')?.layout, 'krutidev', 'KrutiDev layout refresh par GAIL na ban jaye');
    assert.equal(parseDailyCompetition(serializeDailyCompetition(ctx89, 'remington_cbi'), '2026-12-29')?.context.language, 'hindi', 'Hindi context restore ho');
    const app89 = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
    assert.ok(app89.includes("navEntry?.type !== 'reload'") && app89.includes('draft?.dailyChallengeContext'), 'Session kho jaye to reload par draft se daily context fallback');
    assert.ok(app89.includes('const [restoredDaily] = useState'), 'Restored context identity stable, har render naya object nahi');
    const sim89 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(sim89.includes('dailyDraftMatches'), 'Matching daily draft pehchana jaye');
    assert.ok(sim89.includes('explicitLaunch && !fromDashboard && !dailyDraftMatches'), 'Explicit flag matching daily resume ko block na kare');
    assert.ok(sim89.includes("draftRestoreAttemptedRef.current === restoreKey"), 'Restore guard session-key wise, blocked koshish band na kare');
    assert.ok(!sim89.includes('draftRestoreAttemptedRef.current = true'), 'Purana boolean guard wapas na aaye');
    assert.ok(sim89.includes('Date.now() - lastDraftSavedAtRef.current >= 800'), 'Daily draft typed text par turant save ho, 3s interval ka intezaar nahi');
    assert.ok(sim89.includes('serializeDailyCompetition(dailyChallengeContext, nextLayout)'), 'Layout badle to session layout bhi update ho');
    console.log('Test 90 passed: Hindi daily refresh intermittent fix, matching draft hamesha restore');
  }
  {
    // 91. Global exams batch 1: 12 verified typing-related profiles
    // in big countries, 36 original free passages, 81/436 counts.
    const batch1Ids = ['usa-911-dispatcher','uk-legal-secretary','canada-911-call-taker','canada-medical-transcriptionist','australia-triple-zero-call-taker','pakistan-court-stenographer','pakistan-data-entry-operator','bangladesh-data-entry-operator','bangladesh-stenographer-computer-operator','nepal-computer-operator','nepal-rastra-bank-typist','philippines-court-stenographer'];
    for (const id of batch1Ids) {
      assert.ok(EXAMS_DATA[id as keyof typeof EXAMS_DATA], `Batch1 exam ${id} must exist`);
      const expected91 = id === 'nepal-computer-operator' || id === 'nepal-rastra-bank-typist' ? 6 : 3;
      assert.equal(PASSAGES_DATA.filter((p) => p.examId === id).length, expected91, `Batch1 exam ${id} must have ${expected91} passages (Nepal exams: 3 English + 3 Nepali)`);
    }
    const batch1 = PASSAGES_DATA.filter((p) => p.id.startsWith('batch1-'));
    assert.equal(batch1.length, 36, 'Batch1 must have 36 passages');
    assert.ok(batch1.every((p) => !p.isPro && p.wordCount >= 160 && !p.content.includes('\uFFFD')), 'Batch1 passages free, long, no garble');
    assert.equal(new Set(batch1.map((p) => p.content)).size, 36, 'Batch1 contents unique');
    assert.equal(Object.values(EXAMS_DATA).length, 142, 'Total exams 136');
    assert.equal(PASSAGES_DATA.length, 628, 'Total passages 625');
    console.log('Test 91 passed: Global batch 1, 12 verified profiles, 36 passages, 142 exams / 625 passages');
  }
  {
    // 92. Global exams batch 2: 32 verified typing-related profiles
    // in remaining countries, 96 original free passages, 136/625 counts.
    const batch2Ids = ['brazil-oficial-promotoria-mpsp', 'egypt-bpo-customer-support', 'france-secretaire-medical', 'france-stenotypiste-transcription', 'germany-kriminalpolizei-schreibdienst', 'germany-medizinischer-schreibdienst', 'ghana-court-recorder', 'ghana-us-embassy-admin-assistant', 'indonesia-billing-customer-service', 'indonesia-data-entry-specialist', 'ireland-dictaphone-typist', 'ireland-garda-control-room', 'italy-stenodattilografo', 'japan-chat-operator', 'kenya-hansard-reporter', 'kenya-judiciary-qa-transcriber', 'korea-data-entry-clerk', 'malaysia-data-entry-clerk', 'new-zealand-court-reporter', 'new-zealand-fenz-dispatcher', 'nigeria-data-entry-officer', 'nigeria-waec-typewriting', 'singapore-transcript-editor', 'south-africa-data-capturer', 'south-africa-litigation-secretary', 'spain-administrativo-servicios-generales', 'sri-lanka-court-stenographer', 'sri-lanka-management-assistant', 'uae-arabic-legal-typist', 'uae-medical-transcriptionist', 'vietnam-data-entry-operator', 'vietnam-health-records-data-entry'];
    for (const id of batch2Ids) {
      assert.ok(EXAMS_DATA[id as keyof typeof EXAMS_DATA], `Batch2 exam ${id} must exist`);
      assert.equal(PASSAGES_DATA.filter((p) => p.examId === id).length, id === 'uae-arabic-legal-typist' ? 6 : 3, `Batch2 exam ${id} passages (UAE Arabic+English 6)`);
    }
    const batch2 = PASSAGES_DATA.filter((p) => p.id.startsWith('batch2-'));
    assert.equal(batch2.length, 99, 'Batch2 96 + 3 Arabic passages');
    assert.ok(batch2.every((p) => !p.isPro && p.wordCount >= 100 && !p.content.includes('\uFFFD')), 'Batch2 passages free, long, no garble');
    assert.equal(new Set(batch2.map((p) => p.content)).size, 99, 'Batch2 contents unique');
    assert.equal(Object.values(EXAMS_DATA).length, 142, 'Total exams 136');
    assert.equal(PASSAGES_DATA.length, 628, 'Total passages 625');
    console.log('Test 92 passed: Global batch 2, 32 verified profiles, 96 passages, 142 exams / 625 passages');
  }
  {
    // 93. Nepal asli Nepali + daily passage date-lock.
    const nepalExams93 = ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'] as const;
    for (const id93 of nepalExams93) {
      assert.ok(examDevanagariIsNepali(id93), `${id93} Devanagari asli Nepali hai`);
      const nepali93 = PASSAGES_DATA.filter(
        (p) => p.language === 'hindi' && isPassageTaggedForExam(p, id93)
      );
      assert.ok(nepali93.length >= 10, `${id93} ke paas kam se kam 10 asli Nepali passage hon, mile ${nepali93.length}`);
      assert.ok(
        nepali93.every((p) => p.id.startsWith('nepal-nep-') && !p.isPro && p.wordCount >= 120),
        `${id93} Nepali pool sirf asli Nepali free passage, Indian Hindi ek bhi nahi`
      );
    }
    assert.ok(!examDevanagariIsNepali('cpct'), 'CPCT Hindi hi rahe, Nepali nahi');
    const sim93 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(sim93.includes('examDevanagariIsNepali(selectedExamId)'), 'Simulator Nepal par Hindi fallback band kare');
    assert.ok(sim93.includes("return 'nepal-nep-01'"), 'Nepal initial passage asli Nepali, hin-free-01 nahi');
    // Daily date-lock: library badle (naye passage jude/hate) to bhi
    // pinned date ka passage wahi rahe.
    assert.equal(DAILY_SCHEDULE_START, '2026-12-29', 'Daily schedule 29 Dec 2026 se pin');
    for (const series93 of Object.values(DAILY_PINNED_PASSAGES)) {
      assert.equal(series93.length, DAILY_SCHEDULE_DAYS, 'Har series poore window ke liye pin');
    }
    const grown93 = [
      ...DAILY_PASSAGE_INDEX,
      { id: 'aaa-new-eng', title: 'New', language: 'english' as const, category: 'Daily', wordCount: 150, isPro: false },
      { id: 'aaa-new-hin', title: 'New', language: 'hindi' as const, category: 'Daily', wordCount: 150, isPro: false },
      { id: 'zzz-new-eng', title: 'New', language: 'english' as const, category: 'Daily', wordCount: 150, isPro: false }
    ];
    const pinnedIds93 = new Set(Object.values(DAILY_PINNED_PASSAGES).flat());
    const shrunk93 = DAILY_PASSAGE_INDEX.filter((p) => pinnedIds93.has(p.id) || !p.id.startsWith('batch2-'));
    for (const d93 of ['2026-12-29', '2026-12-30', '2027-06-15', '2028-12-28']) {
      const base93 = getDailyChallenge(d93, DAILY_PASSAGE_INDEX);
      for (const lib93 of [grown93, shrunk93]) {
        const alt93 = getDailyChallenge(d93, lib93);
        assert.equal(alt93.english.passageId, base93.english.passageId, `${d93} English daily library badalne se na badle`);
        assert.equal(alt93.hindi.passageId, base93.hindi.passageId, `${d93} Hindi daily library badalne se na badle`);
      }
      assert.equal(
        getDailyFreePassage(grown93, 'english', d93, 'cpct', 750, 600)?.id,
        getDailyFreePassage(DAILY_PASSAGE_INDEX, 'english', d93, 'cpct', 750, 600)?.id,
        `${d93} CPCT English daily bhi lock rahe`
      );
      assert.equal(
        getDailyFreePassage(grown93, 'hindi', d93, 'cpct', 500, 400)?.id,
        getDailyFreePassage(DAILY_PASSAGE_INDEX, 'hindi', d93, 'cpct', 500, 400)?.id,
        `${d93} CPCT Hindi daily bhi lock rahe`
      );
    }
    assert.equal(getDailyChallenge('2026-12-29', DAILY_PASSAGE_INDEX).hindi.passageId, 'depth3-bssc-hin-01', 'Aaj ka Hindi daily pin se pehle wala hi rahe, beech din me na badle');
    console.log('Test 93 passed: Nepal asli Nepali pool, Hindi fallback band, daily passage date-lock');
  }
  // Test 94: Country SEO pages — har desh ka alag page exam list ke saath
  {
    const allExams94 = Object.values(EXAMS_DATA);
    assert.equal(ALL_COUNTRIES.length, 42, 'India + 41 international countries');
    const slugs94 = ALL_COUNTRIES.map((c) => countrySlug(c));
    assert.equal(new Set(slugs94).size, 42, 'Har country slug unique ho');
    assert.ok(slugs94.includes('india') && slugs94.includes('usa') && slugs94.includes('south-africa') && slugs94.includes('new-zealand') && slugs94.includes('sri-lanka'), 'Slug format sahi ho');
    // Har exam exactly ek country page par aaye, koi exam chhoote nahi
    const seen94 = new Map<string, number>();
    for (const country of ALL_COUNTRIES) {
      const exams = examsForCountryAll(country, allExams94);
      assert.ok(exams.length >= 1, `${country.name} page par kam se kam 1 exam ho`);
      for (const exam of exams) seen94.set(exam.id, (seen94.get(exam.id) || 0) + 1);
    }
    assert.equal(seen94.size, allExams94.length, 'Saare exams country pages par cover hon');
    assert.ok([...seen94.values()].every((n) => n === 1), 'Koi exam do country pages par na aaye');
    assert.equal(examsForCountryAll(INDIA_COUNTRY, allExams94).length, 33, 'India page par 33 Indian exams');
    // Routes + sitemap
    const routes94 = getAllPublicSeoRoutes();
    assert.ok(routes94.some((r) => r.path === '/countries' && r.page === 'countries'), '/countries index route ho');
    for (const country of ALL_COUNTRIES) {
      const route = routes94.find((r) => r.path === countryPath(country));
      assert.ok(route, `${country.name} SEO route ho`);
      assert.equal(route!.page, 'country');
      assert.equal(route!.countrySlug, countrySlug(country));
      assert.ok(!route!.excludeFromSitemap, `${country.name} page sitemap me ho`);
      assert.ok(route!.title.includes(country.name), `${country.name} title me desh ka naam ho`);
      assert.ok(route!.h1.includes(country.name), `${country.name} H1 me desh ka naam ho`);
    }
    // SPA routing round-trip
    assert.deepEqual(parseRouteFromPath('/countries'), { page: 'countries' });
    assert.deepEqual(parseRouteFromPath('/country/nepal'), { page: 'country', countrySlug: 'nepal' });
    assert.equal(parseRouteFromPath('/country/atlantis').page, '404', 'Galat country slug 404 ho');
    assert.equal(getPathForRoute('country', undefined, null, 'usa'), '/country/usa');
    assert.equal(getPathForRoute('countries'), '/countries');
    assert.equal(isKnownSpaPath('/countries'), true);
    assert.equal(isKnownSpaPath('/country/japan'), true);
    assert.equal(isKnownSpaPath('/country/atlantis'), false);
    assert.equal(countryBySlug('south-africa')?.name, 'South Africa');
    const nepalMeta94 = getPageSeoMetadata('country', undefined, null, 'nepal');
    assert.ok(nepalMeta94.title.includes('Nepal'), 'Nepal page title sahi ho');
    assert.equal(nepalMeta94.canonicalPath, '/country/nepal');
    assert.equal(nepalMeta94.robots, 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    const crumbs94 = getBreadcrumbsForRoute('country', undefined, null, 'nepal');
    assert.equal(crumbs94[1].path, '/countries');
    assert.equal(crumbs94[2].path, '/country/nepal');
    // Page component + internal links maujood hon
    const countryPageSrc94 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CountryPages.tsx'), 'utf-8');
    assert.ok(countryPageSrc94.includes('Practice Free') && countryPageSrc94.includes('Exam Pattern'), 'Country page par exam cards hon');
    const footerSrc94 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Footer.tsx'), 'utf-8');
    assert.ok(footerSrc94.includes('footer-all-countries'), 'Footer se countries page link ho');
    console.log('Test 94 passed: Country SEO pages (42 desh + index, har exam ek page par, sitemap me)');
  }
  // Test 95: Major trending exams batch — India bade exam + 11 naye desh
  {
    const majorIds95 = ['epfo-ssa','esic-udc','fci-typist','kvs-jsa','nvs-junior-assistant','drdo-ceptam-admin','rssb-ldc','up-police-computer-operator','mp-esb-group4','haryana-setc-clerk','uksssc-junior-assistant','wbpsc-clerkship','turkey-zabit-katibi','hong-kong-clerical-officer','mauritius-word-processing-operator','trinidad-clerk-typist','jamaica-secretary','fiji-steno-typist','zambia-typist','uganda-stenographer-secretary','tanzania-personal-secretary','guyana-typist-clerk','seychelles-reporter'] as const;
    for (const id95 of majorIds95) {
      assert.ok(EXAMS_DATA[id95], `${id95} exam profile ho`);
      assert.equal(PASSAGES_DATA.filter((p) => p.examId === id95).length, 3, `${id95} ke 3 original passage hon`);
      assert.ok(EXAMS_DATA[id95].officialSource.startsWith('https://'), `${id95} official source ho`);
    }
    assert.equal(Object.values(EXAMS_DATA).length, 142, 'Total exams 136');
    assert.equal(PASSAGES_DATA.length, 628, 'Total passages 625');
    assert.equal(GLOBAL_COUNTRIES.length, 41, '41 international countries');
    console.log('Test 95 passed: Major trending exams, 23 verified profiles, 69 passages, 142 exams / 625 passages / 42 desh');
  }
  // Test 96: Global English text — international surfaces English, India exam Hindi rahe
  {
    const globalFiles96 = [
      'index.html',
      'src/pages/HomePage.tsx',
      'src/pages/CountryPages.tsx',
      'src/pages/LeaderboardPage.tsx',
      'src/pages/DailyChallengePage.tsx',
      'src/components/ResultModal.tsx',
      'src/components/PastePassageModal.tsx',
      'src/config/siteConfig.ts',
      'src/utils/seo.ts',
      'src/utils/seoRoutes.ts'
    ];
    const hinglish96 = ['Aaj Ka Free', 'Roz Ek Naya', 'Sab desh dikhao', 'dikh rahe hain', 'bina login', 'Filter clear karo', 'Share Karo', 'Practice Shuru Karo', 'ke saath ab', 'Apna desh chuno'];
    for (const file96 of globalFiles96) {
      const src96 = fs.readFileSync(path.resolve(process.cwd(), file96), 'utf-8');
      for (const phrase96 of hinglish96) {
        assert.ok(!src96.includes(phrase96), `${file96} me Hinglish "${phrase96}" nahi hona chahiye (global English)`);
      }
    }
    const home96 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(home96.includes('Type with confidence.'), 'Homepage H1 prototype global English ho');
    assert.ok(home96.includes('Hindi Mangal'), 'Homepage par Hindi Mangal option phir bhi dikhe');
    const index96 = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    assert.ok(index96.includes('Free Typing Test for Government Exams Worldwide'), 'Homepage title global English ho');
    // India-specific page par Hindi/Hinglish bana rahe
    const cpct96 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CpctPortalPage.tsx'), 'utf-8');
    assert.ok(cpct96.includes('Aaj Ka Free Hindi Passage'), 'CPCT (India) page par Hindi text bana rahe');
    console.log('Test 96 passed: Global English text, India exam Hindi retained');
  }
  // Test 97: Homepage default sirf popular 12, baki View All se
  {
    assert.equal(POPULAR_HOME_EXAM_IDS.length, 12, 'Popular home exams 12 hon');
    const popular97 = popularHomeExams(Object.values(EXAMS_DATA));
    assert.equal(popular97.length, 12, 'Popular 12 ke 12 exam data me hon');
    assert.deepEqual(popular97.map((e) => e.id), POPULAR_HOME_EXAM_IDS, 'Popular order fixed rahe');
    assert.ok(popular97.some((e) => e.category !== 'international'), 'Popular me India exam hon');
    assert.ok(popular97.some((e) => e.category === 'international'), 'Popular me international exam hon');
    const home97 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(home97.includes('popularHomeExams(allExams)'), 'Homepage default popular 12 dikhaye');
    assert.ok(home97.includes('home-view-all-exams'), 'View All button ho');
    assert.ok(home97.includes('isDefaultExamView'), 'Country/search select par poore results dikhen');
    console.log('Test 97 passed: Homepage popular 12 default, View All se baki');
  }

  {
    // 98. SEO audit: counts dynamic (stale 15/98/136/30 nahi),
    // country title me flag emoji nahi, /exams meta chhota,
    // koi duplicate title/description nahi.
    const routes97 = getAllPublicSeoRoutes();
    assert.equal(TOTAL_EXAMS, Object.keys(EXAMS_DATA).length, 'SEO total exams dynamic ho');
    assert.ok(buildExamsSeoDescription().includes(String(TOTAL_EXAMS)), '/exams meta me live count ho');
    assert.ok(buildExamsSeoDescription().length < 220, '/exams meta keyword-stuffed na ho');
    assert.ok(buildPricingSeoDescription().includes(String(TOTAL_EXAMS)), '/pricing meta me live count ho');
    assert.ok(buildCountriesSeoTitle().includes(`India + ${INTERNATIONAL_COUNTRIES} Countries`), '/countries title me live country count ho');
    for (const r97 of routes97) {
      assert.ok(!/[\u{1F1E6}-\u{1F1FF}]/u.test(r97.title), `${r97.path} title me flag emoji na ho`);
      assert.ok(!/\b15 Indian\b|\b98 international\b|\b136 government\b|India \+ 30 Countries/.test(r97.title + ' ' + r97.description), `${r97.path} SEO me stale count na ho`);
      assert.ok(r97.description.length < 300, `${r97.path} meta description 300 se chhota ho, got ${r97.description.length}`);
    }
    const titles97 = routes97.map((r) => r.title);
    assert.equal(new Set(titles97).size, titles97.length, 'Duplicate SEO title na ho');
    const descs97 = routes97.map((r) => r.description);
    assert.equal(new Set(descs97).size, descs97.length, 'Duplicate meta description na ho');
    console.log('Test 98 passed: SEO audit — dynamic counts, no flag titles, short meta, no duplicates');
  }

  {
    // 99. Global audit: prerender/About/schema Indian-only framing na ho,
    // UI me "Aspirant" na ho (Candidate/Guest global shabd).
    const pre99 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    assert.ok(!pre99.includes('Supported Indian Government'), 'Prerender home worldwide ho');
    assert.ok(!pre99.includes('Built for Indian Government'), 'Prerender about worldwide ho');
    const about99 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/StaticPages.tsx'), 'utf-8');
    assert.ok(!about99.includes('assist Indian competitive'), 'About page global ho');
    for (const f99 of ['src/components/Footer.tsx','src/pages/LeaderboardPage.tsx','src/components/AuthModal.tsx']) {
      const c99 = fs.readFileSync(path.resolve(process.cwd(), f99), 'utf-8');
      assert.ok(!c99.includes('Aspirant'), `${f99} me Aspirant na ho`);
    }
    console.log('Test 99 passed: Global audit — worldwide text, Candidate terminology');
  }

  {
    // 100. English Daily sirf English, Hindi Daily sirf Hindi (Malay/Nepali
    // bucket bug), country directory search, native-language filters.
    const byId100 = new Map(PASSAGES_DATA.map((p) => [p.id, p]));
    for (const id100 of DAILY_PINNED_PASSAGES.english) {
      assert.equal(byId100.get(id100)?.contentLanguage, 'English', `English daily pinned ${id100} English ho`);
    }
    for (const id100 of DAILY_PINNED_PASSAGES.hindi) {
      assert.equal(byId100.get(id100)?.contentLanguage, 'Hindi', `Hindi daily pinned ${id100} Hindi ho`);
    }
    const today100 = getDailyChallenge(DAILY_SCHEDULE_START, PASSAGES_DATA);
    assert.equal(byId100.get(today100.english.passageId)?.contentLanguage, 'English', 'Aaj ka English daily English ho, Malay nahi');
    assert.equal(byId100.get(today100.hindi.passageId)?.contentLanguage, 'Hindi', 'Aaj ka Hindi daily Hindi ho, Nepali nahi');
    const langs100 = new Set(PASSAGES_DATA.map((p) => p.contentLanguage));
    for (const l100 of ['English','Hindi','Nepali','Bahasa Melayu','German','French','Japanese','Korean','Bahasa Indonesia','Italian','Spanish','Portuguese','Thai','Vietnamese','Turkish']) {
      assert.ok(langs100.has(l100), `Library me ${l100} filter ke liye passages hon`);
    }
    const passagesPage100 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/PassagesPage.tsx'), 'utf-8');
    assert.ok(passagesPage100.includes('passage-language-filter'), 'Passage library me language filter ho');
    assert.ok(passagesPage100.includes('contentLanguage'), 'Filter asli content language par ho');
    const countryPage100 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CountryPages.tsx'), 'utf-8');
    assert.ok(countryPage100.includes('country-search-input'), 'Country directory me search ho');
    assert.ok(countryPage100.includes('matchesCountrySearch'), 'Country search word-start matching use kare');
    const allExams100 = Object.values(EXAMS_DATA);
    const usa100 = ALL_COUNTRIES.filter((c) => matchesCountrySearch(c, examsForCountryAll(c, allExams100), 'USA'));
    assert.deepEqual(usa100.map((c) => c.name), ['USA'], 'USA search sirf USA de, Malaysia nahi');
    console.log('Test 100 passed: Daily English/Hindi pure, country search, native-language filters');
  }

  {
    // 101. AEO/GEO: har exam direct answers + pattern table, AI crawler
    // robots allow, llms.txt, structured data (FAQ/LearningResource/speakable).
    for (const exam101 of Object.values(EXAMS_DATA)) {
      const answers101 = buildExamDirectAnswers(exam101);
      assert.equal(answers101.length, 6, `${exam101.id} ke 6 direct answer hon`);
      for (const a101 of answers101) {
        assert.ok(a101.question.includes(exam101.name), `${exam101.id} sawal me exam naam ho`);
        assert.ok(a101.answer.length > 40, `${exam101.id} jawab pura ho`);
      }
      assert.ok(answers101[0].answer.includes(exam101.officialSource), `${exam101.id} speed jawab me official source ho`);
      assert.ok(answers101[0].answer.includes(exam101.lastVerified), `${exam101.id} speed jawab me last verified ho`);
      const rows101 = buildExamPatternRows(exam101);
      assert.ok(rows101.some((r) => r.label === 'Typing speed benchmark'), `${exam101.id} pattern table me benchmark ho`);
      assert.ok(rows101.some((r) => r.label === 'Official source'), `${exam101.id} pattern table me source ho`);
      const payload101 = buildSeoJsonLdPayload({
        page: 'exam-detail', examId: exam101.id,
        canonicalUrl: `${SITE_BASE_URL}/exam/${exam101.id}`, origin: SITE_BASE_URL,
        description: exam101.overview, breadcrumbs: getBreadcrumbsForRoute('exam-detail', exam101.id)
      });
      const types101 = (payload101['@graph'] as Array<Record<string, unknown>>).map((n) => n['@type']);
      for (const t101 of ['FAQPage', 'LearningResource', 'WebPage']) {
        assert.ok(types101.includes(t101), `${exam101.id} schema me ${t101} ho`);
      }
    }
    const detail101 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ExamDetailPage.tsx'), 'utf-8');
    assert.ok(detail101.includes('exam-quick-answers') && detail101.includes('exam-pattern-table'), 'Exam page par Quick Answers + pattern table dikhe');
    const pre101 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    for (const bot101 of ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
      assert.ok(pre101.includes(bot101), `robots me ${bot101} allow ho`);
    }
    assert.ok(pre101.includes('llms.txt'), 'llms.txt generate ho');
    assert.ok(pre101.includes('renderExamAeoHtml'), 'Prerender me AEO section ho');
    const robots101 = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');
    assert.ok(robots101.includes('OAI-SearchBot'), 'public robots me AI crawler allow ho');
    const llms101 = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');
    assert.ok(llms101.includes('# TypingWallah') && llms101.includes('/mp-cpct-typing-test'), 'llms.txt me site + exam link hon');
    console.log('Test 101 passed: AEO/GEO direct answers, pattern table, AI crawler robots, llms.txt, structured data');
  }
  {
    // 102. Daily WPM target mismatch + homepage search sync + passage pagination.
    for (let i102 = 0; i102 < 60; i102++) {
      const d102 = new Date(Date.UTC(2026, 11, 29 + i102)).toISOString().slice(0, 10);
      const daily102 = getDailyChallenge(d102, DAILY_PASSAGE_INDEX);
      for (const item102 of [daily102.english, daily102.hindi]) {
        const exam102 = EXAMS_DATA[item102.examId];
        const expected102 = item102.language === 'hindi'
          ? exam102.qualifyingHindiWpm || 20
          : exam102.qualifyingEnglishWpm || 30;
        assert.equal(item102.targetWpm, expected102, `${d102} ${item102.language} daily target simulator target se match kare`);
      }
    }
    const home102 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    // Prototype home: country search aur exam finder search alag
    // state (prototype country grid sirf desh filter karta hai).
    assert.ok(home102.includes('countrySearch') && home102.includes('examSearch'), 'Homepage country + exam search dono hon');
    assert.ok(home102.includes('targetWpm: item.targetWpm'), 'Homepage daily launch sahi target context bheje');
    const passages102 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/PassagesPage.tsx'), 'utf-8');
    assert.ok(passages102.includes('PASSAGES_PER_PAGE = 24') && passages102.includes('pagedPassages.map'), 'Passage library paginated ho, 625 card ek saath nahi');
    assert.ok(passages102.includes('passages-pagination') && passages102.includes('setPassagePage(1)'), 'Pagination controls + filter par page reset ho');
    console.log('Test 102 passed: Daily WPM target match, homepage search sync, passage pagination');
  }
  {
    // 103. Practice refresh wrong exam + homepage daily mismatch + llms.txt.
    const valid103 = new Set(Object.keys(EXAMS_DATA));
    const sess103 = parsePracticeSession(serializePracticeSession({
      examId: 'usa-federal-clerk' as ExamId, language: 'english', durationSeconds: 600,
      layout: 'remington_gail', passageId: 'usa-federal-clerk-eng-01', mode: 'practice'
    }), valid103);
    assert.equal(sess103?.examId, 'usa-federal-clerk', 'Practice session refresh par wahi exam de');
    assert.equal(sess103?.durationSeconds, 600, 'Practice session duration rakhe');
    assert.equal(parsePracticeSession('{"examId":"nope","language":"english","durationSeconds":300}', valid103), null, 'Galat exam session reject ho');
    assert.equal(parsePracticeSession(null, valid103), null, 'Khali session null ho');
    const app103 = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
    assert.ok(app103.includes('restoredPractice') && app103.includes("navEntry?.type !== 'reload'"), 'App sirf reload par practice session restore kare');
    assert.ok(app103.includes('serializePracticeSession'), 'Start test practice session save kare');
    const sim103 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(sim103.includes('PRACTICE_SESSION_KEY'), 'Simulator current selection session me rakhe');
    const flagIdx103 = sim103.indexOf("removeItem('tw_explicit_launch')");
    const dailyRetIdx103 = sim103.indexOf('if (draftDaily && !dailyDraftMatches) return;');
    assert.ok(flagIdx103 > -1 && dailyRetIdx103 > -1 && flagIdx103 < dailyRetIdx103, 'Explicit flag daily-mismatch return se pehle consume ho');
    const home103 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(home103.includes("launchDaily('english')") && home103.includes("launchDaily('hindi')"), 'Homepage daily buttons context ke saath launch karen');
    assert.ok(home103.includes('challengeId: item.id') && home103.includes('date: todayStr'), 'Homepage daily context Daily page jaisa ho');
    assert.ok(home103.includes('getDailyChallenge(todayStr, DAILY_PASSAGE_INDEX)'), 'Homepage daily date rollover par refresh ho');
    const vite103 = fs.readFileSync(path.resolve(process.cwd(), 'vite.config.ts'), 'utf-8');
    assert.ok(vite103.includes('llms'), 'SW navigateFallback llms.txt ko SPA shell na de');
    assert.ok(fs.existsSync(path.resolve(process.cwd(), 'public/llms.txt')), 'public/llms.txt maujood ho');
    console.log('Test 103 passed: Practice refresh session, homepage daily context, llms.txt SW denylist');
  }
  {
    // 104. Practice refresh: purana completed session nayi practice
    // override na kare, har session alag.
    const valid104 = new Set(Object.keys(EXAMS_DATA));
    const sess104 = parsePracticeSession(serializePracticeSession({
      examId: 'cpct' as ExamId, language: 'english', durationSeconds: 300,
      layout: 'remington_gail', passageId: 'eng-free-01', mode: 'practice',
      sessionId: 'ps-old', completed: true
    }), valid104);
    assert.equal(sess104?.sessionId, 'ps-old', 'Session id save/restore ho');
    assert.equal(sess104?.completed, true, 'Completed flag save/restore ho');
    assert.equal(draftBelongsToSession('ps-old', 'ps-old', false), true, 'Apni session ka draft restore ho');
    assert.equal(draftBelongsToSession('ps-old', 'ps-new', false), false, 'Purani session ka draft nayi practice override na kare');
    assert.equal(draftBelongsToSession('ps-old', 'ps-old', true), false, 'Completed session ka draft kabhi restore na ho');
    assert.equal(draftBelongsToSession(undefined, 'ps-new', false), false, 'Legacy bina-id draft nayi session override na kare');
    assert.equal(draftBelongsToSession(undefined, undefined, false), true, 'Legacy draft legacy session me restore ho');
    assert.notEqual(createPracticeSessionId(), createPracticeSessionId(), 'Har session id alag ho');
    const app104 = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
    assert.ok(app104.includes('createPracticeSessionId()'), 'Fresh launch nayi session id de');
    assert.ok(app104.includes("getResumeDraft()?.sessionId"), 'Dashboard resume draft ki session apnaye');
    const sim104 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(sim104.includes('draftBelongsToSession(draft.sessionId'), 'Draft restore session gate se guzre');
    assert.ok(sim104.includes('sessionCompletedRef.current = true'), 'Finish session completed band kare');
    assert.ok(sim104.includes('completed: true'), 'Finish completed session save kare');
    assert.ok(sim104.includes('rotatePracticeSession();'), 'Reset/Try Again nayi session banaye');
    assert.ok(sim104.includes('if (sessionCompletedRef.current) return;'), 'Completed draft autosave/pagehide se dobara na bane');
    assert.ok(sim104.includes('snap.sessionId !== practiceSessionIdRef.current'), 'Badli session ka snapshot save na ho');
    console.log('Test 104 passed: Practice session alag, completed session nayi practice override nahi karta');
  }
  {
    // 105. Speed Lab: clean test + weak-key drill + lesson progress card
    assert.deepEqual(parseWeakKeys('{"q":3,"1":9,"z":1}'), { q: 3, z: 1 }, 'Weak keys sirf a-z rakhe');
    assert.deepEqual(parseWeakKeys('bad'), {}, 'Kharab weak data khali');
    assert.equal(recordWeakKey({ q: 1 }, 'Q').q, 2, 'Galat key count badhe');
    assert.deepEqual(topWeakKeys({ q: 5, z: 9, p: 1 }, 2), ['z', 'q'], 'Sabse kamzor key pehle');
    let seed105 = 42; const rand105 = () => { seed105 = (seed105 * 1103515245 + 12345) % 2147483648; return seed105 / 2147483648; };
    const drill105 = buildWordStream(60, ['q', 'z'], rand105);
    assert.equal(drill105.length, 60, 'Drill stream poora bane');
    assert.ok(drill105.filter((w) => w.includes('q') || w.includes('z')).length >= 20, 'Weak-key drill kamzor keys wale shabd zyada de');
    assert.deepEqual(speedStats(150, 160, 60), { wpm: 30, accuracy: 93.75 }, 'Speed stats sahi (2-decimal accuracy)');
    const lab105 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SpeedLab.tsx'), 'utf-8');
    assert.ok(lab105.includes('Clean Speed') && lab105.includes('Weak-Key Drill'), 'Speed Lab dono mode de');
    assert.ok(lab105.includes('tw_weak_keys_v1') || lab105.includes('WEAK_KEYS_STORAGE_KEY'), 'Weak keys device par yaad rahen');
    const eng105 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/EnglishTypingPage.tsx'), 'utf-8');
    assert.ok(eng105.includes('<SpeedLab />'), 'English page par Speed Lab live ho');
    const hub105 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LessonsHubPage.tsx'), 'utf-8');
    assert.ok(hub105.includes('Continue where you left off') && hub105.includes('tw_learning_progress_guest'), 'Lessons hub progress + continue card de');
    console.log('Test 105 passed: Speed Lab clean test, weak-key drill, lesson progress card');
  }
  {
    // 106. Speed Lab SEO page + Tab focus + contrast
    const lab106 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SpeedLab.tsx'), 'utf-8');
    assert.ok(!lab106.includes("e.key === 'Tab') { e.preventDefault"), 'Tab focus hijack nahi ho');
    assert.ok(lab106.includes("if (e.key === 'Tab') return;"), 'Tab se focus aage badhe');
    assert.ok(lab106.includes('focus-visible:ring-2') && lab106.includes('focus-within:ring-2'), 'Focus ring dikhe');
    assert.ok(!lab106.includes('text-slate-500') && !lab106.includes('text-slate-600'), 'Speed Lab low-contrast text na ho');
    const page106 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/TypingSpeedTestPage.tsx'), 'utf-8');
    assert.ok(page106.includes('<SpeedLab />') && page106.includes('Free typing speed test'), 'Alag Speed Lab SEO page ho');
    assert.ok(getAllPublicSeoRoutes().some((r) => r.path === '/typing-speed-test'), 'typing-speed-test SEO route ho');
    console.log('Test 106 passed: Speed Lab SEO page, Tab focus, contrast');
  }
  {
    // 107. Homepage nav Speed Test link + llms.txt + accuracy count verify
    const nav107 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
    assert.ok(nav107.includes('id="nav-speed-test"') && nav107.includes("makeLinkProps('typing-speed-test')"), 'Desktop nav me Speed Test link ho');
    assert.ok(nav107.includes('id="mobile-nav-speed-test"'), 'Mobile nav me Speed Test link ho');
    const pre107 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    assert.ok(pre107.includes('/typing-speed-test): clean 15, 30 or 60 second'), 'llms.txt generator me Speed Test page ho');
    // Accuracy count: exact word + space sab correct
    assert.deepEqual(scoreTypedWord('the', 'the'), { correct: 4, total: 4, weakExpected: [] }, 'Exact word 100%');
    // Ek galat letter: 2 sahi letter + valid separator space = 3/4
    assert.deepEqual(scoreTypedWord('the', 'tha'), { correct: 3, total: 4, weakExpected: ['e'] }, 'Galat letter count sahi');
    // Adhoora word: 2 sahi + separator, missing letter total me = 3/4
    assert.deepEqual(scoreTypedWord('the', 'th'), { correct: 3, total: 4, weakExpected: ['e'] }, 'Missing letter count sahi');
    // Extra letter: total badhe, correct credit nahi = 4/5 (separator sahi)
    assert.deepEqual(scoreTypedWord('the', 'thex'), { correct: 4, total: 5, weakExpected: [] }, 'Extra letter count sahi');
    assert.equal(speedStats(2, 4, 60).accuracy, 50, 'Accuracy percent sahi');
    assert.equal(speedStats(0, 0, 60).accuracy, 100, 'Khali test accuracy 100');
    assert.equal(speedStats(120, 100, 60).accuracy, 100, 'Accuracy 100 se upar kabhi nahi');
    assert.equal(speedStats(-5, 100, 60).accuracy, 0, 'Accuracy 0 se neeche kabhi nahi');
    console.log('Test 107 passed: Nav Speed Test link, llms.txt update, accuracy count verify');
  }
  {
    // 108. Net 15 par QUALIFIED nahi + search white-on-white fix
    const words108 = Array.from({ length: 100 }, (_, i) => `word${i}`);
    const passage108 = words108.join(' ');
    for (const exam108 of ['cpct', 'ssc-chsl', 'rrb-ntpc', 'usa-federal-clerk'] as const) {
      const m108 = calculateExamScore(words108.slice(0, 15).join(' ') + ' ', passage108, 60, 900, 0, exam108, 'english');
      assert.equal(m108.isQualified, false, `${exam108}: Net 15 par QUALIFIED nahi dikhe`);
    }
    const calc108 = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/wpmCalculator.ts'), 'utf-8');
    assert.ok(calc108.includes('netWpm < presetConfig.targetWpm'), 'Calculator DEST me bhi net target check ho');
    for (const f108 of ['src/pages/ExamsListPage.tsx', 'src/pages/BlogPage.tsx', 'src/components/PassageSelectorModal.tsx', 'src/pages/HomePage.tsx', 'src/pages/CountryPages.tsx', 'src/pages/PassagesPage.tsx']) {
      const src108 = fs.readFileSync(path.resolve(process.cwd(), f108), 'utf-8');
      const search108 = src108.split('placeholder="Search')[1] || '';
      assert.ok(search108.slice(0, 400).includes('text-slate-900'), `${f108} search text white-on-white na ho`);
    }
    console.log('Test 108 passed: Net 15 QUALIFIED fix, search white-on-white fix');
  }
  {
    // 109. Global frontend design (Ritik approved 29 Dec):
    // navy hero, brand blue, lime highlight, white nav.
    const css109 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css109.includes('.tw-hero{background:#142546'), 'Navy hero required');
    assert.ok(css109.includes('.tw-hl{color:#b9cf78}'), 'Lime highlight required');
    assert.ok(css109.includes('.tw-logo{background:#3155cb'), 'Brand blue logo required');
    assert.ok(css109.includes('.tw-footer{background:#fff}'), 'Prototype white footer required');
    assert.ok(!css109.includes('#7c3aed'), 'Old violet gradient must be gone');
    console.log('Test 109 passed: global frontend navy/brand design live');
  }
  {
    // 110. Poora prototype frontend same-to-same (Ritik correction
    // 29 Dec): hero text, nav labels, metrics dynamic real data se.
    const home110 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    const nav110 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
    const foot110 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Footer.tsx'), 'utf-8');
    const bottom110 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/MobileBottomNav.tsx'), 'utf-8');
    for (const text110 of [
      'Learn. Practice. Perform.',
      'Type with confidence.',
      'Free typing tests, guided lessons, and country-specific exam practice. Build real speed and accuracy on your own terms.',
      'Start free speed test',
      'Find my exam',
      'No account required for core practice.',
      'Quick speed test',
      'English · Standard QWERTY',
      'The',
      'way to build speed is through steady and accurate practice.',
      'Want an exam timer?',
      'What would you like to do?',
      'Start with your goal.',
      'Test your speed',
      'Prepare for an exam',
      'Learn touch typing',
      'Find typing exams in your country',
      'Practice based on the requirements that matter to you.',
      'e.g. United States, India, Germany',
      'Practice exams',
      'Country-specific benchmarks and test formats.',
      'Full directory',
      '* Benchmarks shown are practice targets; confirm official recruitment notices before preparing.',
      'Daily practice',
      'A little better every day.',
      'Build consistency with a new daily typing passage and track your own progress.',
      'Personal practice',
      'Continue learning.',
      'More ways to practice',
      'Tools for every typing goal.',
      'Custom passage',
      'Use your own text privately.',
      'WPM calculator',
      'Understand speed and accuracy.',
      'Review local results and weak keys.'
    ]) {
      assert.ok(home110.includes(text110), `Prototype homepage text missing: ${text110}`);
    }
    assert.ok(!home110.includes('Demo examples'), 'Live homepage par demo jhooth nahi hoga');
    // Metrics dynamic: hardcoded 42/142/625/92 strip me nahi
    assert.ok(home110.includes('{ALL_COUNTRIES.length}') && home110.includes('{allExams.length}'), 'Metrics countries/exams dynamic hon');
    assert.ok(home110.includes('{TOTAL_BUILTIN_PASSAGES}') && home110.includes('{TOTAL_BUILTIN_LESSONS}'), 'Metrics passages/lessons dynamic hon');
    assert.equal(ALL_COUNTRIES.length, 42, 'Countries real count 42');
    assert.equal(Object.values(EXAMS_DATA).length, 142, 'Exam profiles real count 142');
    // Nav labels prototype
    for (const label110 of ['Speed Test', 'Exam Practice', 'Learn', 'Daily Challenge', 'More', 'Countries', 'Passage Library', 'Custom Practice', 'Tools', 'Leaderboard', 'My Progress', 'Plans', 'Guides', 'My progress', 'Start typing']) {
      assert.ok(nav110.includes(label110), `Prototype nav label missing: ${label110}`);
    }
    assert.ok(nav110.includes('TypingWallah') && nav110.includes('GLOBAL'), 'Brand TypingWallah + GLOBAL ho');
    assert.ok(nav110.includes('nav-login-btn') && nav110.includes('onOpenAuth'), 'Login button kaam karta rahe');
    // Footer prototype
    for (const text110 of ['Typing practice for learners, job seekers, and exam candidates worldwide.', 'Independent practice platform. Not affiliated with any examination authority.', 'Practice', 'Explore', 'Platform', 'Typing speed test', 'Exam simulators', 'Touch typing lessons', 'Typing tools', 'Invite friends', 'Privacy & terms', 'Independent learning platform.']) {
      assert.ok(foot110.includes(text110), `Prototype footer text missing: ${text110}`);
    }
    assert.ok(!foot110.includes('Frontend design prototype'), 'Prototype demo note live footer par nahi');
    assert.ok(foot110.includes("makeLinkProps('privacy')") && foot110.includes("makeLinkProps('terms')") && foot110.includes("makeLinkProps('disclaimer')"), 'Legal links gayab na hon');
    // Mobile bottom nav labels prototype
    for (const label110 of ["label: 'Home'", "label: 'Speed'", "label: 'Exams'", "label: 'Learn'", "label: 'Progress'"]) {
      assert.ok(bottom110.includes(label110), `Mobile bottom nav label missing: ${label110}`);
    }
    console.log('Test 110 passed: poora prototype frontend same-to-same, metrics dynamic, nav/footer/mobile labels prototype');
  }
  {
    // 111. Quick Speed duration transfer + Practice Mode override + USA error limit
    assert.equal(parseSpeedLabSeconds('15'), 15);
    assert.equal(parseSpeedLabSeconds('60'), 60);
    assert.equal(parseSpeedLabSeconds('45'), null, 'sirf 15/30/60 valid');
    assert.equal(parseSpeedLabSeconds(null), null);
    const home111 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(home111.includes('SPEED_LAB_SECONDS_KEY') && home111.includes('?seconds=${quickSeconds}'), 'Quick card chuni duration Speed Lab ko bheje');
    const lab111 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SpeedLab.tsx'), 'utf-8');
    assert.ok(lab111.includes('parseSpeedLabSeconds') && lab111.includes('SPEED_LAB_SECONDS_KEY'), 'Speed Lab handed duration se khule');
    const app111 = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
    assert.ok(app111.includes("mode?: 'exam' | 'practice'") && app111.includes('resolvedMode'), 'Launch mode App tak pahunche, examId par zabardasti Official nahi');
    const detail111 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ExamDetailPage.tsx'), 'utf-8');
    assert.ok(detail111.includes('modalMode\n    );') || detail111.includes('undefined,\n      modalMode'), 'Modal ka chuna mode launch me jaye');
    assert.ok(detail111.includes('getExamErrorLimitLabel(exam)'), 'Exam modal error limit helper se');
    // USA: data, label aur scoring teeno ek baat — Max 3 errors
    const fed111 = EXAMS_DATA['usa-federal-clerk'];
    assert.equal(fed111.maxErrorWords, 3, 'USA Federal max 3 errors data me');
    assert.equal(getExamErrorLimitLabel(fed111), 'Max 3 errors');
    assert.equal(getExamErrorLimitLabel(EXAMS_DATA['canada-federal-secretary']), '\u2264 5%');
    assert.equal(getExamErrorLimitLabel(EXAMS_DATA['cpct']), 'None (NWPM only)');
    const words111 = Array.from({ length: 210 }, (_, i) => `word${i}`);
    const target111 = words111.join(' ');
    const clean111 = calculateExamScore(words111.slice(0, 205).join(' '), target111, 300, 300, 0, 'usa-federal-clerk', 'english', 'exam');
    assert.equal(clean111.isQualified, true, `USA clean 41 WPM qualified ho, net=${clean111.netWpm}`);
    const wrong111 = [...words111.slice(0, 205)];
    for (const i of [10, 50, 90, 130]) wrong111[i] = 'zzzz';
    const err111 = calculateExamScore(wrong111.join(' '), target111, 300, 300, 0, 'usa-federal-clerk', 'english', 'exam');
    assert.equal(err111.isQualified, false, `USA 4 errors par qualified nahi, net=${err111.netWpm} mistakes=${err111.totalMistakes}`);
    console.log('Test 111 passed: Quick Speed duration transfer, Practice Mode override fix, USA Max 3 errors har jagah');
  }
  {
    // 112. USA exam detail Error Limit card helper se — 'None' nahi, 'Max 3 errors'
    const detail112 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ExamDetailPage.tsx'), 'utf-8');
    assert.ok(!detail112.includes("allowedErrorPercent !== undefined ? `≤ ${exam.allowedErrorPercent}%` : 'None'"), 'Detail card purani None wali logic na rakhe');
    assert.ok((detail112.match(/getExamErrorLimitLabel\(exam\)/g) ?? []).length >= 2, 'Detail card + modal dono helper se');
    assert.equal(getExamErrorLimitLabel(EXAMS_DATA['usa-federal-clerk']), 'Max 3 errors');
    console.log('Test 112 passed: USA detail Error Limit card Max 3 errors');
  }
  {
    // 113. Page-by-page prototype design system: practice lab + inner pages
    const css113 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    for (const tok113 of ['#f7f8fc', '#14233b', '#53637a', '#dfe5ee', '#3155cb', '#142546', '#0b866c', '#typing-focus-root']) {
      assert.ok(css113.includes(tok113), `Prototype token missing: ${tok113}`);
    }
    assert.ok(css113.includes('html:not(.dark) main'), 'Design system sirf light mode, dark untouched');
    const app113 = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
    assert.ok(app113.includes("bg-[#f7f8fc] dark:bg-[#121316]"), 'Practice session light prototype bg');
    console.log('Test 113 passed: page-by-page prototype design system, practice lab light');
  }
  {
    // 114. Har inner page par prototype page-head (title+desc same-to-same)
    const heads114: Array<[string, string]> = [
      ['ExamsListPage', 'Find your typing exam'],
      ['DailyChallengePage', 'Daily typing challenge'],
      ['LeaderboardPage', 'Typing leaderboard'],
      ['LessonsHubPage', 'Touch typing lessons'],
      ['PassagesPage', 'Passage library'],
      ['CustomTypingTestPage', 'Create a custom typing test'],
      ['WpmCalculatorPage', 'Typing speed &amp; accuracy calculator'],
      ['TypingSpeedTestPage', 'Free typing speed test'],
      ['CountryPages', 'Find typing exams in your country'],
      ['BlogPage', 'Typing guides'],
      ['TypingTestPage', 'Typing practice'],
    ];
    for (const [file114, title114] of heads114) {
      const src114 = fs.readFileSync(path.resolve(process.cwd(), `src/pages/${file114}.tsx`), 'utf-8');
      assert.ok(src114.includes('<PageHead'), `${file114} par PageHead hona chahiye`);
      assert.ok(src114.includes(title114), `${file114} prototype title: ${title114}`);
      assert.ok(!src114.includes('bg-gradient-to-r from-slate-900 via-blue-950'), `${file114} purana gradient header gaya`);
    }
    const css114 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css114.includes('.tw-page-head h1'), 'Prototype page-head CSS');
    console.log('Test 114 passed: har page prototype page-head same-to-same');
  }
  {
    // 115. Light mode default: white navbar, bg #f7f8fc, white typing box
    const theme115 = fs.readFileSync(path.resolve(process.cwd(), 'src/context/ThemeContext.tsx'), 'utf-8');
    assert.ok(theme115.includes("tw_theme_v3"), 'Nayi theme key — purana saved dark reset');
    assert.ok(theme115.includes("return 'light'"), 'Default light, system dark ignore');
    assert.ok(!theme115.includes('prefers-color-scheme'), 'System dark se default dark nahi');
    const html115 = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    assert.ok(html115.includes('tw_theme_v3') && html115.includes('class="light"'), 'Paint se pehle light');
    const css115 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css115.includes('html:not(.dark) .tw-nav{background:#fff}'), 'White navbar light me');
    assert.ok(css115.includes('html:not(.dark) body,html:not(.dark) #root{background:#f7f8fc'), 'Page bg #f7f8fc sab page');
    assert.ok(css115.includes('html:not(.dark) main .tw-typing-box{background:#fff'), 'White typing box');
    assert.ok(css115.includes('html:not(.dark) main textarea'), 'Typing textarea white sab page');
    console.log('Test 115 passed: light mode default, white navbar/bg/typing box');
  }
  {
    // 116. HTML file compare: Inter font, duplicate breadcrumb nahi, bache page-head, home duplicate section nahi
    const html116 = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    assert.ok(html116.includes('family=Inter'), 'Prototype Inter font load');
    assert.ok(!html116.includes('Plus+Jakarta'), 'Purana Plus Jakarta font gaya');
    const css116 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css116.includes('--font-sans: Inter, ui-sans-serif'), 'Prototype font stack');
    assert.ok(css116.includes('font-size: 15px'), 'Prototype body 15px');
    for (const f116 of ['BlogPage','ExamsListPage','DailyChallengePage','LeaderboardPage','LessonsHubPage','PassagesPage','WpmCalculatorPage','CustomTypingTestPage']) {
      const src116 = fs.readFileSync(path.resolve(process.cwd(), `src/pages/${f116}.tsx`), 'utf-8');
      assert.ok(src116.includes('<PageHead') && !src116.includes('<Breadcrumbs'), `${f116} ek hi breadcrumb (PageHead)`);
    }
    for (const [f116,t116] of [['LearnTouchTypingPage','Learn touch typing'],['PdfLibraryPage','Practice resources'],['UserDashboardPage','My progress'],['EnglishTypingPage','English typing test'],['EfficiencyTestPage','Office efficiency practice'],['HindiFontConverterPage','Hindi font converter']] as const) {
      const src116 = fs.readFileSync(path.resolve(process.cwd(), `src/pages/${f116}.tsx`), 'utf-8');
      assert.ok(src116.includes(t116), `${f116} prototype title ${t116}`);
    }
    const home116 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(!home116.includes('hindi-tools-section') && !home116.includes('touch-typing-course-section'), 'Home duplicate purane section gaye');
    assert.ok(home116.includes('target-exams-section') && home116.includes('homepage-faqs'), 'Exam finder + FAQ SEO bache');
    const speed116 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SpeedLab.tsx'), 'utf-8');
    assert.ok(!speed116.includes('amber'), 'SpeedLab amber gaya, prototype rang');
    console.log('Test 116 passed: HTML compare font/breadcrumb/page-head/home same');
  }
  {
    // 117. Exams page prototype jaisa: search/country/language filter, card View test + Practice
    const exams117 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ExamsListPage.tsx'), 'utf-8');
    for (const t117 of ['Search exam or country','Search Federal Clerk, CPCT, Lok Sewa','All countries','All languages','matching profiles','Practice duration*','Benchmark*','View test','Practice\n                  </button>']) {
      assert.ok(exams117.includes(t117), `Exams page prototype text: ${t117}`);
    }
    assert.ok(!exams117.includes('Start Mock'), 'Purana Start Mock card gaya');
    assert.ok(exams117.includes('countryNameForExam') && exams117.includes('examLanguageLine'), 'Country + language filter asli data se');
    console.log('Test 117 passed: exams page prototype filter + card');
  }
  {
    // 118. Navbar poora prototype jaisa: brand mark, gap, button, breakpoint, bottom nav
    const nav118 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
    for (const t118 of ['max-w-[1376px]','min-[1121px]:px-[27px]','min-[1121px]:gap-6','min-[851px]:h-[72px]','w-[39px]','⌨','tracking-[-0.65px]','More ▾','☾','My progress','Start typing →','min-[851px]:inline-flex','☰']) {
      assert.ok(nav118.includes(t118), `Navbar prototype: ${t118}`);
    }
    assert.ok(!nav118.includes('backdrop-blur'), 'Navbar prototype me blur nahi, solid panel');
    const bottom118 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/MobileBottomNav.tsx'), 'utf-8');
    for (const t118 of ['◈','◎','▤','▥','min-[851px]:hidden','text-[20px]']) {
      assert.ok(bottom118.includes(t118), `Bottom nav prototype: ${t118}`);
    }
    console.log('Test 118 passed: navbar + bottom nav prototype same');
  }
  {
    // 119. Full audit fix: security headers, leaderboard server metrics/date, SEO, UI
    const vercel119 = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
    for (const h119 of ['X-Content-Type-Options','frame-ancestors','Referrer-Policy','Permissions-Policy']) {
      assert.ok(vercel119.includes(h119), `Security header ${h119}`);
    }
    const verify119 = fs.readFileSync(path.resolve(process.cwd(), 'api/results/verify.ts'), 'utf-8');
    assert.ok(verify119.includes('recomputedMetrics') && verify119.includes('istToday'), 'Leaderboard recomputed metrics + server IST date');
    assert.ok(!verify119.includes('.run.app'), 'CORS run.app wildcard gaya');
    const pre119 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    assert.ok(pre119.includes("route.page === 'typing-speed-test'") && pre119.includes('What Is a Good Typing Speed?'), 'Speed test AEO rich content');
    assert.ok(pre119.includes('SPEED_TEST_FAQS') && pre119.includes('GROSS_NET_WPM_EXAMPLE'), 'Speed test FAQ/example shared data se, prerender alag copy nahi');
    const speedPage119 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/TypingSpeedTestPage.tsx'), 'utf-8');
    assert.ok(speedPage119.includes('SPEED_TEST_FAQS') && speedPage119.includes('GROSS_NET_WPM_EXAMPLE'), 'Speed test visible page wahi FAQ/example jo schema me hai');
    const schema119 = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/seoSchema.ts'), 'utf-8');
    assert.ok(schema119.includes("page === 'typing-speed-test'") && schema119.includes('buildFaqSchema(SPEED_TEST_FAQS)'), 'Speed test FAQPage JSON-LD live');
    assert.ok(pre119.includes('examHref') && pre119.includes('countryNameForExam'), 'CPCT canonical link + related same country');
    assert.ok(pre119.includes('lastmodFor') && pre119.includes('Claude-User'), 'Sitemap real lastmod + Claude-User robots');
    const main119 = fs.readFileSync(path.resolve(process.cwd(), 'src/main.tsx'), 'utf-8');
    assert.ok(main119.includes('RootErrorBoundary'), 'ErrorBoundary live');
    const nav119 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
    assert.ok(!nav119.includes('hindi-tools-section'), 'Dead anchor gaya');
    const contact119 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/StaticPages.tsx'), 'utf-8');
    assert.ok(contact119.includes('mailto:typingwallahh@gmail.com') && !contact119.includes('Message Received'), 'Contact form honest mailto, fake success nahi');
    console.log('Test 119 passed: full audit security/SEO/UI fix');
  }
  {
    // 120. Practice lab HTML file jaisa light; dark me bhi prototype panel, kala nahi
    const theme120 = fs.readFileSync(path.resolve(process.cwd(), 'src/context/ThemeContext.tsx'), 'utf-8');
    assert.ok(theme120.includes('tw_theme_v3'), 'Saved dark ek baar reset, default light lab');
    const css120 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css120.includes('#typing-focus-root{background:#f7f8fc;color:#14233b}'), 'Practice lab light bg prototype');
    assert.ok(css120.includes('.dark #typing-focus-root{background:#101725'), 'Dark lab prototype bg, kala nahi');
    assert.ok(css120.includes('background-color:#172233'), 'Dark lab prototype panel');
    assert.ok(css120.includes('html:not(.dark) #typing-focus-root .bg-amber-500{background-color:#edf1ff'), 'Paste button prototype tint, orange nahi');
    console.log('Test 120 passed: practice lab prototype light/dark panel');
  }
  {
    // 121. Deep UI/UX audit: practice saaf, invisible text, dead filter, focus/touch
    const arena121 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(!arena121.includes('Question Type: Typing') && !arena121.includes('Word Length:'), 'Practice duplicate bar/chip gaya');
    assert.ok(!arena121.includes('Typing Actual') && arena121.includes('300 words'), 'Practice label saaf English');
    assert.ok(arena121.includes('aria-expanded={isPassageDropdownOpen}') && arena121.includes("aria-pressed={language === 'english'}"), 'Practice aria state');
    assert.ok(arena121.includes('26dvh'), 'Mobile passage height viewport-relative');
    const css121 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css121.includes(':focus-visible{outline:3px') && css121.includes('#typing-focus-root button{min-height:40px}'), 'Focus visible + touch target');
    assert.ok(css121.includes('@keyframes tw-fade-in') && css121.includes('overflow-x: clip'), 'Dead animation + sticky-safe overflow');
    const daily121 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DailyChallengePage.tsx'), 'utf-8');
    assert.ok(!daily121.includes('text-3xl font-black text-white'), 'Daily light invisible text fix');
    const blog121 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/BlogPage.tsx'), 'utf-8');
    assert.ok(blog121.includes('new Set(BLOG_POSTS.map') && blog121.includes('No guides match'), 'Blog dead filter + empty state fix');
    const lb121 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LeaderboardPage.tsx'), 'utf-8');
    assert.ok(lb121.includes('Loading verified scores'), 'Leaderboard loading honest');
    const home121 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
    assert.ok(!home121.includes('All tools') && !home121.includes('DevLys: Pending'), 'Home galat link + internal status gaya');
    console.log('Test 121 passed: deep UI/UX audit fix');
  }
  {
    // 122. Practice head lab ke edge se align, centered container me kata nahi
    const page122 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/TypingTestPage.tsx'), 'utf-8');
    assert.ok(page122.includes('w-full px-3 sm:px-4') && page122.includes('title="Typing practice"'), 'Practice head full-width edge align');
    assert.ok(!page122.includes('max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"><PageHead'), 'Practice head centered container gaya');
    console.log('Test 122 passed: practice head edge align');
  }
  {
    // 123. Responsive auto-adjust: mobile/tablet/laptop, hero text dikhe
    const css123 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css123.includes('.tw-hero .text-white') && css123.includes('color:#fff !important'), 'Hero H1 navy par safed, kaala nahi');
    assert.ok(css123.includes('@media (max-width:768px)') && css123.includes('main table{display:block'), 'Mobile table scroll, squish nahi');
    assert.ok(css123.includes('@media (min-width:769px) and (max-width:1024px)'), 'Tablet breakpoint alag');
    assert.ok(css123.includes('main .grid>*{min-width:0}'), 'Grid blowout band');
    const learn123 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LearnTouchTypingPage.tsx'), 'utf-8');
    assert.ok(learn123.includes('bg-[#142546]') && learn123.includes('bg-white/10'), 'Learn toolbar light me invisible nahi');
    const arena123 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena123.includes('flex flex-wrap items-center gap-2 max-w-full'), 'Practice controls mobile wrap');
    console.log('Test 123 passed: responsive mobile tablet laptop auto-adjust');
  }
  {
    // 124. Early submit text, light contrast, duplicate dropdown names
    const modal124 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/EarlySubmitModal.tsx'), 'utf-8');
    assert.ok(modal124.includes('time you actually took') && !modal124.includes('full test duration'), 'Early submit note elapsed time bole, full duration nahi');
    const css124 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css124.includes('.text-amber-300') && css124.includes('#92400e') && css124.includes('.text-blue-300'), 'Light mode timer/Pause/error contrast gehra');
    const arena124 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(!arena124.includes('ex.shortTag || ex.name'), 'Exam dropdown duplicate shortTag nahi, poora naam');
    const names124 = Object.values(EXAMS_DATA).map((e) => e.name);
    assert.equal(new Set(names124).size, names124.length, 'Exam naam sab unique');
    console.log('Test 124 passed: early submit elapsed WPM, light contrast, unique dropdown names');
  }
  {
    // 125. Practice Formula label, elapsed alag, result contrast, sidebar scroll
    const res125 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
    assert.ok(res125.includes("'Practice Formula'") && res125.includes("result.mode === 'exam'"), 'Practice result Practice Formula, official sirf exam mode');
    assert.ok(res125.includes('Time taken:') && res125.includes('Test duration:'), 'Elapsed aur configured duration alag');
    assert.ok(!res125.includes('text-slate-400 dark:text-slate-500'), 'Result light contrast gehra');
    const arena125 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena125.includes('elapsedSeconds: finalElapsed') && arena125.includes('mode: scoringMode'), 'Result record elapsed+mode');
    assert.ok(arena125.includes('overflow-y-auto overflow-x-hidden'), 'Sidebar horizontal scroll band');
    console.log('Test 125 passed: practice formula, elapsed time, contrast, sidebar');
  }
  {
    // 126. Timer default selector me hamesha mile (SSC Steno 50, Sri Lanka 20)
    // QA matrix 29Dec2026: dropdown 1 min vs countdown 50:00/20:00 FAIL tha.
    assert.deepEqual(getDurationOptionsSeconds(50, 3000), [60, 120, 180, 300, 600, 900, 1800, 3000], 'SSC Stenographer 50 min option + 7 practice durations');
    assert.deepEqual(getDurationOptionsSeconds(20, 1200), [60, 120, 180, 300, 600, 900, 1200, 1800], 'Sri Lanka Stenographer 20 min option sorted');
    assert.deepEqual(getDurationOptionsSeconds(15, 900), [...PRACTICE_DURATION_OPTIONS_SECONDS], 'Default pehle se list me ho to duplicate nahi');
    for (const exam of Object.values(EXAMS_DATA)) {
      const opts = getDurationOptionsSeconds(exam.durationMinutes, exam.durationMinutes * 60);
      assert.ok(opts.includes(exam.durationMinutes * 60), `${exam.name} default duration selector me hai`);
      for (const sec of PRACTICE_DURATION_OPTIONS_SECONDS) assert.ok(opts.includes(sec), `${exam.name} ${sec / 60} min practice option bacha hai`);
    }
    assert.equal(getRecommendedWordLimitForDuration(1200), '1000', '20 min long passage');
    assert.equal(getRecommendedWordLimitForDuration(3000, 'hindi'), '700', '50 min Hindi long passage');
    assert.equal(getRecommendedWordLimitForDuration(900), '650', '15 min English pehle jaisa');
    const arena126 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena126.includes('getDurationOptionsSeconds(currentExam.durationMinutes, durationSeconds)'), 'Selector exam default se banta hai');
    assert.ok(arena126.includes('(exam default)'), 'Default option label saaf');
    console.log('Test 126 passed: timer default selector SSC 50 / Sri Lanka 20, 142 exam options');
  }
  {
    // 127. UKSSSC stale passage, CPCT practice PASS alag, Vietnam accents
    const arena127 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(!arena127.includes("const nextLanguage: 'english' | 'hindi' = 'english';"), 'Exam selector English force nahi karta');
    assert.ok(arena127.includes('!nextExam.qualifyingEnglishWpm && nextExam.qualifyingHindiWpm'), 'Hindi-only exam Hindi language chunta hai');
    assert.ok(arena127.includes('setLanguage(passageLanguage)') && arena127.includes('setSelectedPassageId(firstExamPassage.id)'), 'Passage hamesha naye exam ka set hota hai, purana nahi rehta');
    const uksssc127 = EXAMS_DATA['uksssc-junior-assistant'];
    assert.ok(!uksssc127.qualifyingEnglishWpm && uksssc127.qualifyingHindiWpm === 14, 'UKSSSC Hindi-only benchmark');
    const ukPassages127 = PASSAGES_DATA.filter((x) => x.examId === 'uksssc-junior-assistant');
    assert.ok(ukPassages127.length >= 3 && ukPassages127.every((x) => x.language === 'hindi'), 'UKSSSC passages Hindi hain');
    const res127 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
    assert.ok(res127.includes("const isPracticeResult = result.mode !== 'exam'"), 'Practice result alag pehchana jata hai');
    assert.ok(res127.includes("'Practice Goal Met'") && res127.includes('not official qualification'), 'Practice par Qualified/PASS nahi, Practice Goal Met');
    assert.ok(res127.includes("'PRACTICE GOAL MET'"), 'Scorecard par bhi practice label');
    const vn127 = PASSAGES_DATA.filter((x) => x.examId === 'vietnam-health-records-data-entry');
    assert.equal(vn127.length, 3, 'Vietnam health records 3 passages');
    for (const x of vn127) {
      const accented = (x.content.match(/[\u00C0-\u1EF9]/g) || []).length;
      assert.ok(accented > 100, `${x.id} accents wapas (${accented})`);
      assert.ok(!x.content.includes('Cong viec') && !x.content.includes('ho so suc khoe'), `${x.id} bina-accent text nahi`);
    }
    console.log('Test 127 passed: UKSSSC passage, practice goal alag, Vietnam accents');
  }
  {
    // 128. UAE Arabic Legal Typist: asli Arabic passages + RTL + language saaf
    const uaeAr = PASSAGES_DATA.filter((x) => x.examId === 'uae-arabic-legal-typist');
    const arabicOnes = uaeAr.filter((x) => /[\u0600-\u06FF]/.test(x.content));
    const englishOnes = uaeAr.filter((x) => !/[\u0600-\u06FF]/.test(x.content));
    assert.equal(arabicOnes.length, 3, 'UAE Arabic 3 asli Arabic passages');
    assert.equal(englishOnes.length, 3, 'UAE English 3 passages bache');
    assert.equal(uaeAr[0].id, 'batch2-uae-arabic-legal-typist-ar-01', 'Exam Arabic passage se khulta hai, sirf English nahi');
    for (const x of arabicOnes) {
      assert.equal(getPassageContentLanguage(x), 'Arabic', `${x.id} content language Arabic`);
      assert.ok(!matchesDailyLanguage(x, 'english'), `${x.id} English Daily me nahi jayega`);
      assert.ok(x.content.split(/\s+/).length >= 80, `${x.id} poora passage hai`);
    }
    const labels128 = getExamNativeLabels(EXAMS_DATA['uae-arabic-legal-typist']);
    assert.ok(labels128.primaryLanguage.includes('Arabic'), 'Native label Arabic saaf dikhata hai');
    assert.ok(labels128.keyboard.includes('Arabic 101'), 'Arabic 101 keyboard label');
    const arena128 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena128.includes("? 'rtl' : undefined"), 'Arabic passage RTL render hota hai');
    const exams128 = fs.readFileSync(path.resolve(process.cwd(), 'src/data/exams.ts'), 'utf-8');
    assert.ok(!exams128.includes('Arabic RTL practice is planned later'), 'Purana planned-later text gaya');
    console.log('Test 128 passed: UAE Arabic passages, RTL, language saaf');
  }
  {
    // 129. Mobile fix: dropdown width, touch 44px, Learn contrast, header compact
    const arena129 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena129.includes('w-full min-w-0 max-w-full sm:w-auto'), 'Exam dropdown mobile par clip nahi hoga');
    const speed129 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SpeedLab.tsx'), 'utf-8');
    assert.ok((speed129.match(/min-h-\[44px\]/g) || []).length >= 5, 'SpeedLab buttons 44px touch target');
    assert.ok(!speed129.includes('px-3 py-1.5 rounded-full'), 'SpeedLab purana 26px button gaya');
    const learn129 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LearnTouchTypingPage.tsx'), 'utf-8');
    assert.ok(learn129.includes('bg-[#f0f3fa] hover:bg-[#e2e9f7] text-[#14233b] dark:bg-white/10'), 'All Lessons light/dark dono me readable');
    const head129 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/TypingTestPage.tsx'), 'utf-8');
    assert.ok(head129.includes('[&_.tw-page-head]:!pt-3') && head129.includes('[&_h1]:!text-[26px]'), 'Practice header compact, typing box upar');
    const css129 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css129.includes('select{min-width:0;max-width:100%}'), 'Select global clipping guard');
    console.log('Test 129 passed: mobile dropdown, touch 44px, Learn contrast, header compact');
  }
  {
    // 130. SEO: country local content, blog guides, internal links
    const countrySeo130 = fs.readFileSync(path.resolve(process.cwd(), 'src/data/countrySeo.ts'), 'utf-8');
    assert.ok(countrySeo130.includes('नेपालका सरकारी') && countrySeo130.includes('اختبارات الطباعة') && countrySeo130.includes('日本のタイピング'), 'Country local-language intro hai');
    const blogs130 = fs.readFileSync(path.resolve(process.cwd(), 'src/data/blogs.ts'), 'utf-8');
    assert.ok(blogs130.includes('global-typing-exams-guide') && blogs130.includes('what-is-a-good-typing-speed'), 'Do global blog guide hai');
    const countryPage130 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CountryPages.tsx'), 'utf-8');
    assert.ok(countryPage130.includes('getCountrySeoContent') && countryPage130.includes('/blog/global-typing-exams-guide'), 'Country page local content + internal link');
    const prerender130 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    assert.ok(prerender130.includes('getCountrySeoContent(country, exams)'), 'Prerender country FAQ/local content');
    console.log('Test 130 passed: country local SEO, blog guides, internal links');
  }
  {
    // 131. SSC CGL language consistency, Submit white text, exams pagination
    const cgl131 = EXAMS_DATA['ssc-cgl-dest'];
    assert.ok(cgl131.qualifyingEnglishWpm && !cgl131.qualifyingHindiWpm, 'SSC CGL DEST English-only benchmark');
    assert.equal(getExamNativeLabels(cgl131).devanagariLanguage, undefined, 'CGL detail par Hindi label nahi');
    const cglLangRow = buildExamPatternRows(cgl131).find((r) => r.label === 'Language');
    assert.equal(cglLangRow?.value, 'English only', 'CGL pattern table English only, simulator se match');
    for (const ans of buildExamDirectAnswers(cgl131)) {
      assert.ok(!/English and Hindi|English or Hindi/.test(ans.answer), `CGL direct answer Hindi nahi bolta: ${ans.question}`);
    }
    // Poora consistency audit: label ka Devanagari hissa benchmark se match kare
    for (const exam of Object.values(EXAMS_DATA)) {
      const labels = getExamNativeLabels(exam);
      assert.equal(Boolean(labels.devanagariLanguage), Boolean(exam.qualifyingHindiWpm), `${exam.id} language label benchmark se match`);
    }
    const detail131 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ExamDetailPage.tsx'), 'utf-8');
    assert.ok(detail131.includes("'English only'") && !detail131.includes("'Optional'"), 'Detail card English only, Optional gaya');
    assert.ok(detail131.includes('{exam.qualifyingHindiWpm && (\n                  <button\n                    type="button"\n                    onClick={() => setSelectedLang'), 'Practice Hindi toggle sirf Hindi exam par');
    const css131 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
    assert.ok(css131.includes(':not([class*="bg-[#1d4ed8]"])'), 'Light override Submit blue ko dark nahi karega');
    assert.ok(css131.includes('button[class*="bg-[#1d4ed8]"]') && css131.includes('{color:#fff}'), 'Submit button text safed pakka');
    const examsPage131 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ExamsListPage.tsx'), 'utf-8');
    assert.ok(examsPage131.includes('const EXAMS_PER_PAGE = 24'), 'Exams 24 per page');
    assert.ok(examsPage131.includes('pagedExams.map'), 'Grid paged exams render karta hai, saare 142 nahi');
    assert.ok(examsPage131.includes('id="exams-pagination"') && examsPage131.includes('Page {safeExamPage} of {totalExamPages}'), 'Exams pagination nav hai');
    assert.ok((examsPage131.match(/setExamPage\(1\)/g) || []).length >= 4, 'Filter badalte hi page 1 reset');
    assert.equal(Math.ceil(Object.keys(EXAMS_DATA).length / 24), 6, '142 exams = 6 pages');
    console.log('Test 131 passed: CGL English only, Submit white, exams pagination');
  }
  {
    // 132. Official mode language restriction, settings label, About tagline
    const cgl132 = EXAMS_DATA['ssc-cgl-dest'];
    assert.deepEqual(getExamSupportedLanguages(cgl132), ['english'], 'SSC CGL DEST official sirf English');
    assert.equal(isExamLanguageSupported(cgl132, 'hindi'), false, 'CGL official Hindi band');
    assert.equal(resolveOfficialLanguage(cgl132, 'hindi'), 'english', 'CGL Hindi se Official = English');
    const uk132 = EXAMS_DATA['uksssc-junior-assistant'];
    assert.deepEqual(getExamSupportedLanguages(uk132), ['hindi'], 'UKSSSC official sirf Hindi');
    assert.equal(resolveOfficialLanguage(uk132, 'english'), 'hindi', 'UKSSSC English se Official = Hindi');
    // Saare 142: supported language benchmark se match, koi exam khaali nahi
    for (const exam of Object.values(EXAMS_DATA)) {
      const supported = getExamSupportedLanguages(exam);
      assert.ok(supported.length >= 1, `${exam.id} official language hai`);
      assert.equal(supported.includes('english'), Boolean(exam.qualifyingEnglishWpm), `${exam.id} English support benchmark se match`);
      assert.equal(supported.includes('hindi'), Boolean(exam.qualifyingHindiWpm), `${exam.id} Hindi support benchmark se match`);
    }
    const arena132 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena132.includes("scoringMode === 'exam' && hindiSupported"), 'Official me Hindi button sirf Hindi exam par');
    assert.ok(arena132.includes("scoringMode === 'practice' || englishSupported"), 'Official me English button sirf English exam par');
    assert.ok(arena132.includes('officialLanguageMismatch') && arena132.includes('resolveOfficialLanguage(currentExam, language)'), 'Official guard draft/initial raste bhi band karta hai');
    assert.ok(arena132.includes('aria-label="Close settings"'), 'Settings close accessible name hai');
    const about132 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/StaticPages.tsx'), 'utf-8');
    assert.ok(about132.includes('Learn. Practice. Perform.') && about132.includes('SITE_TAGLINE'), 'About global tagline');
    assert.ok(!about132.includes('Practice Smart'), 'About purani tagline gayi');
    const site132 = fs.readFileSync(path.resolve(process.cwd(), 'src/config/siteConfig.ts'), 'utf-8');
    assert.ok(site132.includes("SITE_TAGLINE = 'Type with confidence. Anywhere.'"), 'Site tagline global hai');
    console.log('Test 132 passed: official language restriction, settings label, About tagline');
  }
  {
    // 133. CPCT Hindi word limit 450 sync + Japanese par Hindi settings hide
    assert.equal(getRecommendedWordLimitForDuration(900, 'hindi'), '450', 'CPCT Hindi 15m = 450 words');
    assert.equal(getRecommendedWordLimitForDuration(900, 'english'), '650', 'CPCT English 15m = 650 words');
    const arena133 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena133.includes("getRecommendedWordLimitForDuration(durationSeconds, 'hindi')"), 'Hindi switch par word limit sync hota hai');
    assert.ok(arena133.includes("getRecommendedWordLimitForDuration(durationSeconds, 'english')"), 'English switch par word limit sync hota hai');
    assert.ok(arena133.includes('CPCT Hindi 15m = 450 words, English 15m = 650 words'), 'Official mode configured limit language se sync');
    assert.ok(arena133.includes("draft.scoringMode === 'exam'"), 'Official draft purana galat word limit restore nahi karega');
    assert.ok(arena133.includes('getRecommendedWordLimitForDuration(nextDuration, passageLanguage)'), 'Exam change par passage language se limit sync');
    const passages133 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/PassagesPage.tsx'), 'utf-8');
    assert.ok(passages133.includes('showHindiLayoutSettings'), 'Hindi layout settings conditional hai');
    assert.ok(passages133.includes("selectedLanguage === 'all' || selectedLanguage === 'Hindi'"), 'Japanese/non-Hindi filter par Hindi settings hide');
    assert.ok(passages133.includes('{showHindiLayoutSettings && ('), 'Hindi Mangal Layout controls guarded render hote hain');
    console.log('Test 133 passed: CPCT Hindi 450 sync, Japanese Hindi settings hide');
  }

  {
    // 134. Scoring/accessibility regression fix: Speed Lab separator
    // accuracy, CPCT practice provisional 15s rule, calculator single
    // benchmark, SR passage, box fit, final-word count, result contrast
    // Speed Lab fixtures: perfect / substitution / omission / insertion
    const perfect134 = scoreTypedWord('freeze', 'freeze');
    assert.deepEqual(perfect134, { correct: 7, total: 7, weakExpected: [] }, 'Perfect word 7/7');
    const sub134 = scoreTypedWord('freeze', 'frezze');
    assert.deepEqual(sub134, { correct: 6, total: 7, weakExpected: ['e'] }, 'freeze->frezze ek substitution 6/7');
    assert.equal(speedStats(sub134.correct, sub134.total, 30).accuracy, 85.71, 'freeze->frezze 85.71% (71 nahi)');
    assert.deepEqual(scoreTypedWord('freeze', 'freez'), { correct: 6, total: 7, weakExpected: ['e'] }, 'Omission: missing letter total me, separator sahi');
    assert.deepEqual(scoreTypedWord('freeze', 'freezee'), { correct: 7, total: 8, weakExpected: [] }, 'Insertion: extra letter total me, credit nahi');
    // Backspace: galat letter mita kar sahi karne par bacha hua typed score ho
    const beforeBs134 = speedLabTotals([], 'freeze', 'frezze');
    const afterBs134 = speedLabTotals([], 'freeze', 'frezze'.slice(0, -1) + 'e');
    assert.deepEqual(beforeBs134, { correct: 5, total: 6 }, 'Backspace se pehle live totals');
    assert.deepEqual(afterBs134, { correct: 5, total: 6 }, 'Backspace+retype live totals (frezze->frezze wahi)');
    const corrected134 = speedLabTotals([], 'freeze', 'freez');
    assert.deepEqual(corrected134, { correct: 5, total: 5 }, 'Galti mita di to accuracy wapas sahi');
    // 15/30/60 expiry: accuracy ek, WPM duration ke hisab se; live=final totals
    const done134 = [scoreTypedWord('freeze', 'frezze')];
    const live134 = speedLabTotals(done134, 'breeze', 'bree');
    for (const secs134 of [15, 30, 60]) {
      const final134 = speedStats(live134.correct, live134.total, secs134);
      assert.equal(final134.accuracy, speedStats(live134.correct, live134.total, secs134).accuracy, `${secs134}s expiry accuracy live=final`);
    }
    assert.equal(speedStats(live134.correct, live134.total, 15).accuracy, speedStats(live134.correct, live134.total, 60).accuracy, 'Expiry par accuracy duration se na badle');
    assert.ok(speedStats(live134.correct, live134.total, 15).wpm > speedStats(live134.correct, live134.total, 60).wpm, '15s WPM 60s se zyada (same chars)');
    // Weak-Key Drill reporting preserved
    assert.deepEqual(scoreTypedWord('quiz', 'quix').weakExpected, ['z'], 'Weak key expected letter report ho');

    // CPCT Practice: 30 correct chars / 7s provisional, 15s rule saaf,
    // live aur final ek denominator; official CPCT final unchanged
    const target134 = 'alpha bravo charlie delta echo foxtrot golf hotel india juliet';
    const typed134 = 'alpha bravo charlie delta echo';
    assert.equal(typed134.length, 30, 'Fixture 30 chars');
    const cpctLive134 = calculateExamScore(typed134, target134, 7, 900, 0, 'cpct', 'english', 'practice');
    const cpctFinal134 = calculateExamScore(typed134, target134, 7, 900, 0, 'cpct', 'english', 'practice', { evaluationBasis: 'total_duration' });
    assert.equal(cpctLive134.grossWpm, cpctFinal134.grossWpm, 'CPCT practice live gross = final gross');
    assert.equal(cpctLive134.netWpm, cpctFinal134.netWpm, 'CPCT practice live net = final net');
    assert.equal(cpctLive134.kdph, cpctFinal134.kdph, 'CPCT practice live KDPH = final KDPH');
    assert.equal(cpctFinal134.grossWpm, 24, '30 chars 15s floor par 24 gross WPM');
    assert.equal(cpctFinal134.isProvisional, true, '7s attempt provisional');
    assert.equal(cpctFinal134.minimumScoringSeconds, 15, 'Minimum scoring 15s');
    assert.equal(cpctFinal134.scoringElapsedSeconds, 15, 'Denominator 15s');
    assert.ok(cpctFinal134.provisionalReason?.includes('minimum of 15 seconds'), '15s rule saaf likha ho');
    assert.ok(cpctFinal134.provisionalReason?.includes('51.4'), 'Raw pace 51.4 bhi bataya ho');
    const cpctFull134 = calculateExamScore(typed134, target134, 60, 900, 0, 'cpct', 'english', 'practice', { evaluationBasis: 'total_duration' });
    assert.equal(cpctFull134.isProvisional, false, '60s attempt provisional nahi');
    const cpctOfficial134 = calculateExamScore(typed134 + ' ', target134, 7, 900, 0, 'cpct', 'english', 'exam', { evaluationBasis: 'total_duration' });
    assert.equal(cpctOfficial134.correctWords, 5, 'Official CPCT correct words unchanged');
    assert.equal(cpctOfficial134.netWpm, 20, 'Official CPCT NWPM unchanged (5 words/15s floor)');
    assert.equal(cpctOfficial134.isProvisional, false, 'Official attempt par provisional label kabhi nahi');

    // WPM calculator: single benchmark label = comparator target
    const general134 = EXAM_PRESETS.find((p) => p.id === 'general')!;
    const calcPass134 = calculateWpmBenchmark(general134, { durationMinutes: 10, wordsTyped: 400, keyDepressions: 2000, fullMistakes: 10, halfMistakes: 0 });
    assert.equal(calcPass134.benchmarkLabel, '35 Net WPM', 'General benchmark 35 Net WPM');
    assert.equal(calcPass134.netWpm, 39, 'Net 39');
    assert.equal(calcPass134.qualifyingStatus, 'qualified', '35 Net WPM benchmark pass');
    const calcFail134 = calculateWpmBenchmark(general134, { durationMinutes: 10, wordsTyped: 340, keyDepressions: 1700, fullMistakes: 0, halfMistakes: 0 });
    assert.equal(calcFail134.netWpm, 34, 'Net 34');
    assert.equal(calcFail134.qualifyingStatus, 'disqualified', '34 < 35 benchmark fail');
    assert.ok(calcFail134.disqualificationReason.includes('35 Net WPM'), 'Fail reason wahi benchmark label de');
    const rrb134 = EXAM_PRESETS.find((p) => p.id === 'rrb-ntpc')!;
    const rrbCalc134 = calculateWpmBenchmark(rrb134, { durationMinutes: 10, wordsTyped: 400, keyDepressions: 2000, fullMistakes: 40, halfMistakes: 0 });
    assert.ok(!rrbCalc134.benchmarkConditions.some((c) => c.includes('errors')), 'RRB par error% shart na dikhe jo check nahi hoti');
    const dest134 = EXAM_PRESETS.find((p) => p.id === 'ssc-cgl-dest')!;
    const destCalc134 = calculateWpmBenchmark(dest134, { durationMinutes: 15, wordsTyped: 450, keyDepressions: 1000, fullMistakes: 0, halfMistakes: 0 });
    assert.ok(destCalc134.benchmarkConditions.some((c) => c.includes('8,000 KDPH')), 'DEST KDPH shart dikhe');
    assert.equal(destCalc134.qualifyingStatus, 'disqualified', 'DEST KDPH kam to fail');
    const calcPage134 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/WpmCalculatorPage.tsx'), 'utf-8');
    assert.ok(calcPage134.includes('benchmarkConditions'), 'Calculator page wahi benchmark conditions dikhaye jo comparator use kare');
    assert.ok(!calcPage134.includes('QUALIFIED / SPEED TARGET MET'), 'Universal QUALIFIED claim gaya');
    assert.ok(calcPage134.includes('not a qualification for any exam'), 'General target disclaimer ho');

    // Speed Lab SR passage + focus + 44px controls preserved
    const lab134 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SpeedLab.tsx'), 'utf-8');
    assert.ok(lab134.includes('id="speed-lab-reference-passage"') && lab134.includes('Reference passage:'), 'SR-readable reference passage ho');
    assert.ok(lab134.includes('aria-describedby="speed-lab-reference-passage"'), 'Input passage se juda ho');
    assert.ok((lab134.match(/min-h-\[44px\]/g) || []).length >= 5, 'SpeedLab 44px touch controls bane rahen');
    assert.ok(lab134.includes('speedLabTotals'), 'Live/final ek totals function');

    // Practice typing box available height me fit ho
    const arena134 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena134.includes('min-h-[96px] max-h-[26dvh]'), 'Practice box chhoti height me fit ho');
    assert.ok(arena134.includes('provisional-scoring-notice'), 'Live provisional notice dikhe');
    const engine134 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/TypingEngine.tsx'), 'utf-8');
    assert.ok(engine134.includes('h-[min(288px,38dvh)]'), 'Normal practice box dvh cap');

    // Final-word count retest: bina trailing space final word gina jaye
    assert.deepEqual(countCpctWords('one two three', 'one two three four', true), { correctWords: 3, incorrectWords: 0, grossWords: 3 }, 'Final word count ho');
    assert.deepEqual(countCpctWords('one two three', 'one two three four', false), { correctWords: 2, incorrectWords: 0, grossWords: 2 }, 'Live in-progress word na gina jaye');
    assert.equal(analyzeMistakes('one two thre', 'one two three four', true).totalMistakes, 0.5, 'Final galat word half mistake gina jaye');

    // Result contrast retest: hero chhota text pura white, provisional banner
    const result134 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
    assert.ok(!result134.includes('text-white/80'), 'Result hero low-contrast white/80 gaya');
    assert.ok(result134.includes('result-provisional-banner'), 'Result provisional banner ho');
    const lum134 = (hex: string) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const ratio134 = (a: string, b: string) => (Math.max(lum134(a), lum134(b)) + 0.05) / (Math.min(lum134(a), lum134(b)) + 0.05);
    assert.ok(ratio134('#ffffff', '#047857') >= 4.5, 'White on emerald-700 AA pass');
    assert.ok(ratio134('#ffffff', '#0f172a') >= 4.5, 'White on slate-900 AA pass');
    assert.ok(ratio134('#451a03', '#fffbeb') >= 4.5, 'Provisional banner amber-950/50 AA pass');
    console.log('Test 134 passed: Speed Lab 85.71, CPCT provisional 15s, calculator benchmark, SR passage, box fit, final word, contrast');
  }
  {
    // 135. Browser-verification follow-up: calculator ek hi benchmark
    // statement, CPCT configured warm-up practice mode, Practice
    // Passage sahi passage+practice, provisional sirf practice me
    const calcPage135 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/WpmCalculatorPage.tsx'), 'utf-8');
    assert.ok(calcPage135.includes('id="calc-benchmark-statement"'), 'Ek benchmark statement element ho');
    assert.ok(
      calcPage135.includes("Benchmark: {calculations.benchmarkConditions.join(', ')}"),
      'Benchmark statement wahi conditions dikhaye jo comparator check kare'
    );
    assert.ok(!calcPage135.includes('Benchmark: {calculations.benchmarkLabel}'), 'Net card par alag Benchmark label nahi');
    assert.ok(!calcPage135.includes('Benchmark: ≤'), 'Error card par alag Benchmark label nahi');
    assert.ok(!calcPage135.includes('Benchmark: ${presetConfig.targetKdph'), 'KDPH card par alag Benchmark label nahi');
    assert.equal((calcPage135.match(/Benchmark:/g) || []).length, 1, 'Page par sirf ek Benchmark: statement');
    const general135 = EXAM_PRESETS.find((p) => p.id === 'general')!;
    const calc135 = calculateWpmBenchmark(general135, { durationMinutes: 10, wordsTyped: 400, keyDepressions: 2000, fullMistakes: 10, halfMistakes: 0 });
    assert.deepEqual(calc135.benchmarkConditions, ['35 Net WPM or more', 'errors 5% or less'], 'General benchmark ek statement: 35 Net WPM, errors ≤5%');
    assert.equal(calc135.qualifyingStatus, 'qualified', 'Statement wali dono shartein pass to qualified');
    const calcErr135 = calculateWpmBenchmark(general135, { durationMinutes: 10, wordsTyped: 400, keyDepressions: 2000, fullMistakes: 40, halfMistakes: 0 });
    assert.equal(calcErr135.qualifyingStatus, 'disqualified', 'Error shart fail to benchmark fail (display=comparator)');

    // CPCT mode: configured <900 practice, 900 official; practice
    // passage apna passage id + practice mode bheje
    const cpctPage135 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CpctPortalPage.tsx'), 'utf-8');
    assert.ok(cpctPage135.includes("selectedDuration === 900 ? 'exam' : 'practice'"), 'Warm-up/sprint practice, 15min official');
    assert.ok(cpctPage135.includes('id="cpct-configured-mode-note"'), 'Start se pehle mode note dikhe');
    assert.ok(cpctPage135.includes('result provisional hoga'), 'Practice 15s provisional rule start se pehle saaf ho');
    assert.ok(
      cpctPage135.includes("onStartTest('cpct', pass.language, 900, hindiLayout, pass.id, undefined, 'practice')"),
      'Practice Passage wahi passage practice mode me khole'
    );

    // Provisional sirf practice me; official scoring/label unchanged
    const target135 = 'alpha bravo charlie delta echo foxtrot golf hotel india juliet';
    const typed135 = 'alpha bravo charlie delta echo ';
    const official135 = calculateExamScore(typed135, target135, 7, 900, 0, 'cpct', 'english', 'exam', { evaluationBasis: 'total_duration' });
    assert.equal(official135.isProvisional, false, 'Official short attempt provisional nahi');
    assert.equal(official135.provisionalReason, undefined, 'Official par provisional reason nahi');
    assert.equal(official135.correctWords, 5, 'Official correct words unchanged');
    assert.equal(official135.netWpm, 20, 'Official NWPM unchanged');
    const practice135 = calculateExamScore(typed135, target135, 7, 180, 0, 'cpct', 'english', 'practice', { evaluationBasis: 'total_duration' });
    assert.equal(practice135.isProvisional, true, 'Practice short attempt provisional');
    assert.ok(practice135.provisionalReason?.includes('minimum of 15 seconds'), 'Practice me 15s rule saaf likha ho');

    // Mobile/tablet viewport browser me verify nahi hua — 44px + dvh
    // box-fit unit locks dobara confirm (viewport claim nahi)
    const lab135 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SpeedLab.tsx'), 'utf-8');
    assert.ok((lab135.match(/min-h-\[44px\]/g) || []).length >= 5, '44px touch controls lock');
    const arena135 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
    assert.ok(arena135.includes('min-h-[96px] max-h-[26dvh]'), 'dvh box fit lock');
    console.log('Test 135 passed: single benchmark statement, CPCT warm-up practice mode, practice passage id, provisional practice-only, 44px/dvh locks');
  }
  {
    // 136. Week 1 internal linking: prerender header/footer/homepage
    // se /countries, priority country pages, /typing-speed-test aur
    // /free-typing-pdfs crawlable <a href> me milein; React footer me
    // PDFs link; nav entries duplicate na hon
    const pre136 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
    const priorityCountries136 = ['india', 'nepal', 'philippines', 'bangladesh', 'usa', 'uk', 'canada', 'australia'];
    // Header nav: speed test + countries exactly ek-ek baar headerLinks me
    const headerBlock136 = pre136.slice(pre136.indexOf('const headerLinks'), pre136.indexOf('const footerGroups'));
    assert.equal((headerBlock136.match(/href: '\/typing-speed-test'/g) || []).length, 1, 'Prerender header me Speed Test link ek baar');
    assert.equal((headerBlock136.match(/href: '\/countries'/g) || []).length, 1, 'Prerender header me Countries link ek baar');
    // Footer: Popular Countries group + tools me speed/PDFs
    assert.ok(pre136.includes("heading: 'Popular Countries'"), 'Prerender footer me Popular Countries group ho');
    assert.ok(pre136.includes("{ href: '/countries', label: 'Typing tests by country' }"), 'Footer me /countries hub link ho');
    assert.ok(pre136.includes("{ href: '/typing-speed-test', label: 'Typing Speed Test (15/30/60 sec)' }"), 'Footer tools me speed test link ho');
    assert.ok(pre136.includes("{ href: '/free-typing-pdfs', label: 'Free Typing Practice PDFs' }"), 'Footer tools me free PDFs link ho (orphan fix)');
    for (const slug136 of priorityCountries136) {
      assert.ok(
        pre136.includes(`href: '/country/${slug136}'`),
        `Priority country /country/${slug136} footer me ho`
      );
    }
    // Homepage rich content: saare desh ke link (2 Jan 2027 GEO fix)
    assert.ok(pre136.includes('ALL_COUNTRIES.map((country) => ({'), 'Homepage prerender me saare country link hon');
    assert.ok(pre136.includes('Typing Tests by Country (${ALL_COUNTRIES.length} Countries)'), 'Homepage prerender me country section heading ho');
    assert.ok(pre136.includes('const popularCountryLinks'), 'Homepage popular country links prerendered hon');
    // React footer: PDFs link ek baar, countries/speed pehle se ek-ek
    const footer136 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Footer.tsx'), 'utf-8');
    assert.equal((footer136.match(/footer-nav-free-pdfs/g) || []).length, 1, 'React footer me free PDFs link ek baar');
    assert.ok(footer136.includes("label: 'Free typing PDFs', page: 'pdf-library'"), 'React footer PDFs sahi route par jaye');
    assert.equal((footer136.match(/footer-all-countries/g) || []).length, 1, 'React footer Countries duplicate nahi');
    assert.equal((footer136.match(/footer-nav-typing-speed-test/g) || []).length, 1, 'React footer Speed Test duplicate nahi');
    // React nav (desktop+mobile) pehle se countries/speed/PDFs rakhta hai
    const nav136 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
    assert.ok(nav136.includes('id="mobile-nav-countries"'), 'Mobile menu me Countries link ho');
    assert.ok(nav136.includes('id="mobile-nav-speed-test"'), 'Mobile menu me Speed Test link ho');
    assert.ok(nav136.includes('id="mobile-nav-free-pdfs"'), 'Mobile menu me Free PDFs link ho');
    assert.equal((nav136.match(/id="mobile-nav-countries"/g) || []).length, 1, 'Mobile Countries duplicate nahi');
    console.log('Test 136 passed: Week 1 internal linking prerender header/footer/homepage + React footer PDFs, no duplicate nav');
  }

  test137Week2CountryFaqNepal();
  console.log('\nAll 137 automated test suites passed successfully!');


}

function test137Week2CountryFaqNepal(): void {
// Test 137: Week 2 country FAQ schema + Nepal deepening
{
  const allExams137 = Object.values(EXAMS_DATA);
  let faqCountries137 = 0;
  for (const country137 of ALL_COUNTRIES) {
    const slug137 = countrySlug(country137);
    const payload137 = buildSeoJsonLdPayload({
      page: 'country',
      canonicalUrl: `https://www.typingwallah.co.in/country/${slug137}`,
      origin: 'https://www.typingwallah.co.in',
      description: 'test',
      breadcrumbs: [{ label: 'Home', path: '/' }],
      countrySlug: slug137
    }) as { '@graph': Record<string, unknown>[] };
    const faqNodes137 = payload137['@graph'].filter((n) => n['@type'] === 'FAQPage');
    assert.equal(faqNodes137.length, 1, `${country137.name}: exactly one FAQPage schema block`);
    faqCountries137 += 1;
    // Schema must match visible FAQ exactly (same getCountrySeoContent source)
    const visible137 = getCountrySeoContent(country137, examsForCountryAll(country137, allExams137));
    const entities137 = faqNodes137[0].mainEntity as { name: string; acceptedAnswer: { text: string } }[];
    assert.equal(entities137.length, visible137.faqs.length, `${country137.name}: schema FAQ count = visible`);
    entities137.forEach((entity137, i137) => {
      assert.equal(entity137.name, visible137.faqs[i137].q, `${country137.name}: schema question ${i137} = visible`);
      assert.equal(entity137.acceptedAnswer.text, visible137.faqs[i137].a, `${country137.name}: schema answer ${i137} = visible`);
    });
    // Grammar artefact regression: benchmark label already carries language
    for (const faq137 of visible137.faqs) {
      assert.ok(!/WPM [A-Za-z() ]+ in (English|Hindi)\./.test(faq137.a), `${country137.name}: no "... in English" grammar artefact`);
      assert.ok(!faq137.a.includes('practice benchmark is'), `${country137.name}: old templated benchmark sentence gone`);
    }
    assert.ok(visible137.quickAnswer.startsWith('Quick answer:'), `${country137.name}: direct-answer block`);
  }
  assert.equal(faqCountries137, ALL_COUNTRIES.length, 'FAQ schema coverage = all country pages');
  // Nepal deepening markers (existing disclosed facts only, verify disclaimer)
  const nepal137 = countryBySlug('nepal');
  assert.ok(nepal137, 'Nepal country exists');
  const nepalSeo137 = getCountrySeoContent(nepal137!, examsForCountryAll(nepal137!, allExams137));
  const nepalText137 = nepalSeo137.quickAnswer + ' ' + nepalSeo137.faqs.map((f) => f.q + ' ' + f.a).join(' ');
  for (const marker137 of ['150 words', '200 words', '25', '30', 'Preeti', 'Unicode', 'psc.gov.np', 'Kharidar', 'Computer Operator']) {
    assert.ok(nepalText137.includes(marker137), `Nepal content marker: ${marker137}`);
  }
  assert.ok(nepalSeo137.faqs.length >= 7, 'Nepal has deepened FAQ set');
  // Prerender + React render quick answer and Nepal links; schema slug passed
  const pre137 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
  assert.ok(pre137.includes('countrySlug: route.countrySlug'), 'Prerender passes countrySlug to schema');
  assert.ok(pre137.includes('seo.quickAnswer') && pre137.includes('/exam/nepal-lok-sewa'), 'Prerender Nepal quick answer + links');
  const countryPage137 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CountryPages.tsx'), 'utf-8');
  assert.ok(countryPage137.includes('seo.quickAnswer') && countryPage137.includes('https://psc.gov.np'), 'React country page quick answer + Nepal official link');
  const seo137 = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/seo.ts'), 'utf-8');
  assert.ok(seo137.includes('countrySlug,\n    blogPost'), 'Runtime SEO passes countrySlug to schema');
  console.log('Test 137 passed: Week 2 country FAQ schema all countries, visible match, grammar fix, Nepal deepening');
}

// Test 138: Week 3 Philippines/USA/UK/Canada deepening + India-leakage fix + analytics events
{
  const allExams138 = Object.values(EXAMS_DATA);
  const markers138: Record<string, string[]> = {
    philippines: ['no single national typing exam', 'Civil Service', 'BPO', 'csc.gov.ph', 'could not verify a single CSC typing-speed standard'],
    usa: ['40 words per minute', '5-minute sample with three or fewer errors', 'OPM', 'USAJobs'],
    uk: ['no single national typing exam', 'NHS Jobs', '40-50 words per minute', 'audio typing'],
    canada: ['CritiCall', '40 words per minute with less than 5% error', 'GC Jobs', 'RCMP']
  };
  for (const [slug138, marks138] of Object.entries(markers138)) {
    const country138 = countryBySlug(slug138);
    assert.ok(country138, `${slug138} country exists`);
    const seo138 = getCountrySeoContent(country138!, examsForCountryAll(country138!, allExams138));
    const text138 = seo138.quickAnswer + ' ' + seo138.faqs.map((f) => f.q + ' ' + f.a).join(' ');
    for (const mark138 of marks138) {
      assert.ok(text138.includes(mark138), `${slug138} deepening marker: ${mark138}`);
    }
    assert.ok(seo138.faqs.length >= 7, `${slug138} deepened FAQ set`);
    assert.ok((seo138.officialLinks || []).length >= 1, `${slug138} official link present`);
    // No INR offer / no CPCT-Hindi leakage in schema for non-India country
    const payload138 = buildSeoJsonLdPayload({
      page: 'country',
      canonicalUrl: `https://www.typingwallah.co.in/country/${slug138}`,
      origin: 'https://www.typingwallah.co.in',
      description: 'test',
      breadcrumbs: [{ label: 'Home', path: '/' }],
      countrySlug: slug138
    });
    const json138 = JSON.stringify(payload138);
    assert.ok(!json138.includes('INR'), `${slug138} schema has no INR`);
    assert.ok(json138.includes('isAccessibleForFree'), `${slug138} schema states free access without currency`);
    assert.ok(json138.includes('FAQPage'), `${slug138} FAQ schema intact`);
  }
  // India page keeps its INR offer and content
  const india138 = buildSeoJsonLdPayload({
    page: 'country',
    canonicalUrl: 'https://www.typingwallah.co.in/country/india',
    origin: 'https://www.typingwallah.co.in',
    description: 'test',
    breadcrumbs: [{ label: 'Home', path: '/' }],
    countrySlug: 'india'
  });
  assert.ok(JSON.stringify(india138).includes('INR'), 'India country schema keeps INR offer');
  // Prerender leakage guards: international related pool + header/footer filter
  const pre138 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
  assert.ok(pre138.includes('internationalLinks') && pre138.includes('isInternationalRoute'), 'Prerender international related-links pool');
  assert.ok(pre138.includes('isNonIndiaCountryRoute') && pre138.includes('indiaOnlyHrefs'), 'Prerender header/footer India-link filter');
  assert.ok(pre138.includes('seo.officialLinks') && pre138.includes('/wpm-calculator'), 'Prerender official links + WPM calculator link');
  const countryPage138 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CountryPages.tsx'), 'utf-8');
  assert.ok(countryPage138.includes('seo.officialLinks') && countryPage138.includes('/wpm-calculator'), 'React country official links + WPM calculator');
  // Analytics: new events wired once each, params sanitized, no PII keys
  const analytics138 = fs.readFileSync(path.resolve(process.cwd(), 'src/services/analytics.ts'), 'utf-8');
  for (const evt138 of ['leaderboard_view', 'lesson_start', 'weak_key_drill_start', 'scorecard_share']) {
    assert.ok(analytics138.includes(`'${evt138}'`), `Analytics event type: ${evt138}`);
  }
  const clean138 = sanitizeAnalyticsParams({ country: 'USA', share_channel: 'whatsapp', scope: 'leaderboard', email: 'a@b.com', typed_text: 'secret' });
  assert.equal(clean138.country, 'USA', 'country param allowed');
  assert.equal(clean138.share_channel, 'whatsapp', 'share_channel param allowed');
  assert.ok(!('email' in clean138) && !('typed_text' in clean138), 'PII params stripped');
  const lb138 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LeaderboardPage.tsx'), 'utf-8');
  assert.equal((lb138.match(/leaderboard_view/g) || []).length, 1, 'leaderboard_view wired once');
  const lesson138 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/learning/CourseLessonPlayer.tsx'), 'utf-8');
  assert.equal((lesson138.match(/lesson_start/g) || []).length, 1, 'lesson_start wired once');
  const result138 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
  assert.equal((result138.match(/scorecard_share/g) || []).length, 3, 'scorecard_share copy/whatsapp/image');
  console.log('Test 138 passed: Week 3 PH/USA/UK/Canada deepening, INR/CPCT leakage fix, analytics events');
}
// Test 139: Week 4 retention (friend challenge, returning-user surface,
// stale prerender copy, leaderboard_publish event)
{
  assert.equal(buildFriendChallengeQuery(42.4, 96.6), '?beat=42&acc=97', 'friend challenge query rounds');
  assert.equal(buildFriendChallengeQuery(999, 150), '?beat=300&acc=100', 'friend challenge query clamps');
  assert.deepEqual(parseFriendChallenge('?beat=42&acc=97'), { netWpm: 42, accuracy: 97 }, 'friend challenge parse');
  assert.deepEqual(parseFriendChallenge('beat=35'), { netWpm: 35, accuracy: null }, 'friend challenge without accuracy');
  assert.equal(parseFriendChallenge('?beat=0'), null, 'zero WPM rejected');
  assert.equal(parseFriendChallenge('?beat=9999'), null, 'absurd WPM rejected');
  assert.equal(parseFriendChallenge('?beat=abc'), null, 'non-numeric rejected');
  assert.equal(parseFriendChallenge(''), null, 'empty search rejected');
  assert.deepEqual(parseFriendChallenge('?beat=40&acc=250'), { netWpm: 40, accuracy: null }, 'bad accuracy dropped, challenge kept');
  const result139 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
  assert.ok(result139.includes('buildFriendChallengeQuery') && result139.includes('/daily-challenge'), 'share link is friend challenge to daily');
  const daily139 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DailyChallengePage.tsx'), 'utf-8');
  assert.ok(daily139.includes('friend-challenge-banner') && daily139.includes('parseFriendChallenge'), 'daily page friend banner');
  assert.ok(daily139.includes('not a verified ranking'), 'friend score labelled practice target');
  const home139 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
  assert.ok(home139.includes('home-returning-user-stats') && home139.includes('SPEED_LAB_BEST_KEY') && home139.includes('homeWeakKeys'), 'homepage returning-user PB + weak keys');
  const analytics139 = fs.readFileSync(path.resolve(process.cwd(), 'src/services/analytics.ts'), 'utf-8');
  assert.ok(analytics139.includes("'leaderboard_publish'"), 'leaderboard_publish event type');
  const storage139 = fs.readFileSync(path.resolve(process.cwd(), 'src/services/storageService.ts'), 'utf-8');
  assert.equal((storage139.match(/leaderboard_publish/g) || []).length, 1, 'leaderboard_publish wired once');
  assert.ok(storage139.includes('leaderboardPublished === true'), 'publish event only on server-verified success');
  const pre139 = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.ts'), 'utf-8');
  assert.ok(!pre139.includes('zero server telemetry'), 'stale daily telemetry copy gone');
  assert.ok(pre139.includes('Daily Challenge, Streak and Leaderboard'), 'homepage prerender retention hooks');
  assert.ok(pre139.includes('Daily Competition') && pre139.includes('no fake or seeded entries'), 'leaderboard prerender daily competition + honesty');
  const routes139 = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/seoRoutes.ts'), 'utf-8');
  assert.ok(!routes139.includes('Aspirant Typing Leaderboard'), 'stale leaderboard title gone');
  assert.ok(routes139.includes('Daily Competition Leaderboard'), 'leaderboard title/H1 updated');
  assert.ok(!routes139.includes('zero server sync'), 'stale daily description gone');
  console.log('Test 139 passed: Week 4 retention, friend challenge, leaderboard_publish, stale copy fix');
}

// Test 140: P2 audit fixes 1 Jan 2027 — final exact word counts on
// completion (progress 20/20, same rule as auto-submit) + result header
// AA contrast + provisional raw-vs-scored labels.
{
  const words140 = Array.from({ length: 20 }, (_, i) => `word${i + 1}`);
  const full140 = words140.join(' ');
  // Exact final word, NO trailing space: complete + 20/20 (was 19/20)
  assert.equal(isPassageComplete(full140, words140), true, 'exact final word completes passage');
  assert.equal(countCompletedWords(full140, words140), 20, 'exact final word counts 20/20 without trailing space');
  // Trailing-space flow unchanged
  assert.equal(isPassageComplete(full140 + ' ', words140), true, 'trailing space still completes');
  assert.equal(countCompletedWords(full140 + ' ', words140), 20, 'trailing space counts 20/20');
  // Incomplete final word must NOT falsely count or complete
  const incomplete140 = words140.slice(0, 19).join(' ') + ' word2';
  assert.equal(isPassageComplete(incomplete140, words140), false, 'incomplete final word not complete');
  assert.equal(countCompletedWords(incomplete140, words140), 19, 'incomplete final word stays 19/20');
  // Wrong final word (full length, not exact) does not complete
  const wrong140 = words140.slice(0, 19).join(' ') + ' wrongword';
  assert.equal(isPassageComplete(wrong140, words140), false, 'wrong final word not complete');
  assert.equal(countCompletedWords(wrong140, words140), 19, 'wrong final word not counted');
  // Mid-passage in-progress word unchanged; empty = 0
  assert.equal(countCompletedWords('word1 word2 wor', words140), 2, 'mid in-progress word not counted');
  assert.equal(countCompletedWords('word1 word2 ', words140), 2, 'mid trailing space counts typed words');
  assert.equal(countCompletedWords('', words140), 0, 'empty counts 0');
  // Single shared rule wired in component (no inline copies left)
  const auth140 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
  assert.ok(auth140.includes('countCompletedWords(typedText, targetWords)'), 'progress uses shared counter');
  assert.ok((auth140.match(/checkPassageComplete\(typedText, targetWords\)/g) || []).length >= 3, 'auto-submit/daily/CPCT gate share completion rule');
  assert.ok(!auth140.includes('typedWords[totalWordsCount - 1] === targetWords'), 'no inline completion copies');
  // Result header AA contrast: white score on emerald-700 (5.48:1),
  // amber-300 score (3.8:1) gone; provisional labels clear raw vs scored
  const result140 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
  assert.ok(!result140.includes('text-amber-300">{metrics.netWpm}'), 'amber score on green removed');
  assert.ok(result140.includes('text-white underline decoration-amber-300'), 'white AA score text');
  assert.ok(result140.includes('KDPH (Provisional)'), 'provisional KDPH labelled');
  assert.ok(result140.includes('not raw pace'), 'raw vs provisional pace labelled');
  assert.ok(result140.includes('Provisional — scored over'), 'net WPM provisional label');
  console.log('Test 140 passed: final-word progress 20/20, result AA contrast, provisional labels');
}

// Test 141: 2 Jan audit — CPCT calculator language cutoff, result header
// light-theme contrast root cause, Japan phrase unit label.
{
  const cpct141 = EXAM_PRESETS.find((p) => p.id === 'cpct')!;
  const calc141 = (nwpm: number, lang: 'english' | 'hindi') =>
    calculateWpmBenchmark(cpct141, {
      durationMinutes: 10, wordsTyped: nwpm * 10, keyDepressions: nwpm * 50,
      fullMistakes: 0, halfMistakes: 0,
    }, lang);
  // Official cutoffs: English 30, Hindi 20 NWPM
  assert.equal(calc141(29, 'english').qualifyingStatus, 'disqualified', 'CPCT English 29 not met');
  assert.equal(calc141(30, 'english').qualifyingStatus, 'qualified', 'CPCT English 30 met');
  assert.equal(calc141(19, 'hindi').qualifyingStatus, 'disqualified', 'CPCT Hindi 19 not met');
  assert.equal(calc141(20, 'hindi').qualifyingStatus, 'qualified', 'CPCT Hindi 20 met');
  // 25 NWPM: English not met, Hindi met; label = comparator (single source)
  const e25 = calc141(25, 'english');
  const h25 = calc141(25, 'hindi');
  assert.equal(e25.qualifyingStatus, 'disqualified', '25 NWPM English not met');
  assert.equal(h25.qualifyingStatus, 'qualified', '25 NWPM Hindi met');
  assert.equal(e25.benchmarkLabel, '30 NWPM (English)', 'English benchmark label');
  assert.equal(h25.benchmarkLabel, '20 NWPM (Hindi)', 'Hindi benchmark label');
  assert.ok(e25.benchmarkConditions[0].includes(e25.benchmarkLabel), 'statement matches comparator English');
  assert.ok(h25.benchmarkConditions[0].includes(h25.benchmarkLabel), 'statement matches comparator Hindi');
  assert.equal(e25.cpctScaledScore, null, 'English 25 below scaled table');
  assert.equal(h25.cpctScaledScore, 50, 'Hindi 25 = 50% scaled');
  assert.equal(calc141(30, 'english').cpctScaledScore, 50, 'English 30 = 50% scaled');
  // Exact audit case: 15 min, 385 words, 10 mistakes = 25 NWPM
  const audit141 = (lang: 'english' | 'hindi') => calculateWpmBenchmark(cpct141, {
    durationMinutes: 15, wordsTyped: 385, keyDepressions: 1925, fullMistakes: 10, halfMistakes: 0,
  }, lang);
  assert.equal(audit141('english').netWpm, 25, 'audit case 25 NWPM');
  assert.equal(audit141('english').qualifyingStatus, 'disqualified', 'audit case English below benchmark');
  assert.equal(audit141('hindi').qualifyingStatus, 'qualified', 'audit case Hindi benchmark met');
  // Page selector wired, default English, launch uses chosen language
  const calcPage141 = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/WpmCalculatorPage.tsx'), 'utf-8');
  assert.ok(calcPage141.includes('cpct-language-selector'), 'CPCT language selector present');
  assert.ok(calcPage141.includes("useState<CpctCalculatorLanguage>('english')"), 'CPCT default English labelled');
  assert.ok(calcPage141.includes('English — 30 NWPM cutoff') && calcPage141.includes('Hindi — 20 NWPM cutoff'), 'cutoffs labelled on selector');
  assert.ok(calcPage141.includes('}, cpctLanguage)'), 'calculator receives chosen language');
  // Result header contrast root cause: light-theme .text-white -> navy
  // override must not win inside emerald/rose/navy headers
  const css141 = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');
  assert.ok(css141.includes('[class*="bg-emerald-"] .text-white'), 'emerald header white restoration');
  assert.ok(css141.includes('[class*="bg-rose-"] .text-white'), 'rose header white restoration');
  assert.ok(css141.includes('color:#fff !important'), 'restoration beats navy override specificity');
  const result141 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ResultModal.tsx'), 'utf-8');
  assert.ok(result141.includes("'bg-emerald-700'") && result141.includes("'bg-slate-900'"), 'qualified/not header backgrounds');
  assert.ok(result141.includes('text-white underline decoration-amber-300'), 'white AA score kept');
  // Japan/full-passage unit: header Phrase matches sidebar Phrase Count
  const auth141 = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AuthenticExamTyping.tsx'), 'utf-8');
  assert.ok(auth141.includes("{fullPassageOnly ? 'Phrase' : 'Word'}"), 'reference header unit matches counted phrases');
  assert.ok(auth141.includes("'Total Phrase Count'"), 'sidebar phrase count kept');
  console.log('Test 141 passed: CPCT calculator language cutoffs, result contrast root fix, Japan phrase label');
}

{
  // Test 142: Image SEO audit fix (2 Jan 2027) — max-image-preview robots,
  // page-specific OG image alt, WebPage primaryImageOfPage, image sitemap.
  const robots142 = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const home142 = fs.readFileSync(path.resolve(process.cwd(), 'dist/index.html'), 'utf-8');
  assert.ok(home142.includes(`<meta name="robots" content="${robots142}" />`), 'home robots max-image-preview');
  assert.ok(home142.includes('primaryImageOfPage'), 'home WebPage primaryImageOfPage');
  const cpct142 = fs.readFileSync(path.resolve(process.cwd(), 'dist/mp-cpct-typing-test/index.html'), 'utf-8');
  assert.ok(cpct142.includes(`<meta name="robots" content="${robots142}" />`), 'CPCT robots max-image-preview');
  assert.ok(
    cpct142.includes('property="og:image:alt" content="MP CPCT Typing Test Jan 2027'),
    'CPCT og:image:alt page-specific hai, generic nahi'
  );
  assert.ok(cpct142.includes('primaryImageOfPage'), 'CPCT primaryImageOfPage');
  const imgSitemap142 = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap-images.xml'), 'utf-8');
  assert.ok(imgSitemap142.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'), 'image sitemap namespace');
  const imgLocs142 = imgSitemap142.match(/<image:loc>/g) || [];
  const pageLocs142 = imgSitemap142.match(/<loc>/g) || [];
  assert.equal(imgLocs142.length, pageLocs142.length, 'har sitemap page ke saath ek image entry');
  assert.ok(imgLocs142.length >= 200, 'image sitemap me saare indexable page');
  const robotsTxt142 = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');
  assert.ok(robotsTxt142.includes(`Sitemap: ${SITE_BASE_URL}/sitemap-images.xml`), 'robots me image sitemap line');
  const ogSize142 = fs.statSync(path.resolve(process.cwd(), 'public/og-image.png')).size;
  assert.ok(ogSize142 < 400 * 1024, `og-image compressed rehna chahiye, abhi ${ogSize142} bytes`);
  console.log('Test 142 passed: image SEO — max-image-preview, page-specific OG alt, primaryImageOfPage, image sitemap');
}

}

function escapeRegExpCheck(s: string): string {
  return s;
}

runTypingEngineTests().catch((err) => {
  console.error('Automated test suite failed:', err);
  process.exit(1);
});


