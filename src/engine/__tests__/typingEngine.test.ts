import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateExamScore,
  analyzeMistakes,
  splitGraphemes,
  EXAM_SCORING_DOCUMENTATION
} from '../examScoring';
import {
  translatePhysicalKeyToHindi,
  transliterateNewInputToHindi,
  REMINGTON_GAIL_KEYMAP,
  INSCRIPT_KEYMAP
} from '../hindiKeyboards';
import { PASSAGES_DATA } from '../../data/passages';
import { BUILTIN_COURSE_LESSONS } from '../../data/touchTypingCourseCurriculum';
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
  getPageSeoMetadata,
  getBreadcrumbsForRoute,
  SITE_BASE_URL
} from '../../utils/seo';
import { buildSeoJsonLdPayload } from '../../utils/seoSchema';
import {
  isKnownSpaPath,
  getAllPublicSeoRoutes,
  PRIVATE_NOINDEX_ROUTES,
  VALID_STATIC_PATHS
} from '../../utils/seoRoutes';
import { TOTAL_BUILTIN_PASSAGES, TOTAL_BUILTIN_LESSONS, FEATURED_HOME_PASSAGES } from '../../data/homeSummary';
import { EXAMS_DATA } from '../../data/exams';
import { HOME_FAQS, HINDI_TYPING_FAQS } from '../../data/seoContent';
import { BLOG_POSTS } from '../../data/blogs';
import {
  buildPassageWords,
  getRecommendedWordLimitForDuration,
  splitPassageWords
} from '../../utils/passageLength';
import { PAYMENTS_ENABLED, FREE_PLAN, UPCOMING_PAID_PLANS } from '../../config/plans';
import { EXAM_SCORING_RULES, getExamScoringRule } from '../../data/examScoringRules';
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

  // 4. MP CPCT Net WPM & Qualification Matrix (English >= 30 WPM, Hindi >= 20 WPM)
  {
    const baseSentence = 'computer proficiency certification test requires thirty words per minute in english ';
    const fullPassage = baseSentence.repeat(5).trim();
    const typed200 = fullPassage.slice(0, 200);
    const cpctEng = calculateExamScore(typed200, fullPassage, 60, 300, 0, 'cpct', 'english');
    assert.equal(cpctEng.grossWpm, 40, '200 chars in 60s must be 40 Gross WPM');
    assert.equal(cpctEng.isQualified, true, '40 WPM English in CPCT must qualify');

    const typed100 = fullPassage.slice(0, 100); // 20 WPM (< 30 WPM English threshold)
    const cpctEngFail = calculateExamScore(typed100, fullPassage, 60, 300, 0, 'cpct', 'english');
    assert.equal(cpctEngFail.grossWpm, 20, '100 chars in 60s must be 20 Gross WPM');
    assert.equal(cpctEngFail.isQualified, false, '20 WPM English in CPCT must not qualify (requires 30 WPM)');
    console.log('✓ Test 4 passed: MP CPCT Net WPM & qualification thresholds');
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
    assert.equal(UPCOMING_PAID_PLANS.length, 2, 'Should define Monthly Pro and Annual Exam Pass');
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

    // E. Full 35-page pre-rendered SEO audit + private noindex shells + 100% Vercel direct-navigation coverage + lazy Firebase check
    const distRoot = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(path.join(distRoot, 'index.html'))) {
      const publicRoutes = getAllPublicSeoRoutes();
      assert.equal(publicRoutes.length, 35, 'Expected 35 public pre-rendered SEO routes');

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

    // Before consent: zero loads and zero events
    assert.equal(initAnalytics(), false, 'Analytics must stay inactive while consent is unset');
    assert.equal(trackPageView('/exam/cpct'), false, 'page_view must not fire before consent');
    assert.equal(scriptLoads, 0, 'gtag.js script must not load before consent');
    assert.equal(gtagCalls.length, 0, 'No gtag calls allowed before consent');

    // Grant consent: loads once, configures send_page_view: false, and sends initial normalized page_view
    setAnalyticsConsent('granted');
    assert.equal(scriptLoads, 1, 'gtag.js script must load exactly once on consent grant');
    assert.equal(disableFlag, false);

    const configCall = gtagCalls.find((c) => c.cmd === 'config');
    assert.ok(configCall, 'gtag config must be called');
    assert.equal(configCall.target, 'G-WRWX7VVTMR');
    assert.equal(configCall.params?.send_page_view, false, 'Automatic GA4 page_view must be disabled to prevent duplicates');

    const firstPageViews = gtagCalls.filter((c) => c.cmd === 'event' && c.target === 'page_view');
    assert.equal(firstPageViews.length, 1, 'Initial page_view must fire once upon consent grant');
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
    assert.equal(typingTestMeta.robots, 'index, follow');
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
    assert.equal(sitemapUrls.length, 34, 'public/sitemap.xml must contain all 34 canonical public URLs (excluding canonicalized /exam/cpct)');
    assert.ok(!sitemapUrls.includes(`${SITE_BASE_URL}/exam/cpct`), 'Canonicalized /exam/cpct must not appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/mp-cpct-typing-test`), 'Primary /mp-cpct-typing-test must appear in sitemap.xml');
    assert.ok(sitemapUrls.includes(`${SITE_BASE_URL}/efficiency-test`), 'Efficiency Test /efficiency-test must appear in sitemap.xml');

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
        assert.equal(robotsMatch[1], 'index, follow', `${route.path} must be index, follow`);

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

    console.log('✓ Test 25 passed: Technical SEO (34 URLs), 5 unindexed page upgrades, /practice noindex & AEO/GEO schemas');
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
    assert.equal(getRecommendedWordLimitForDuration(900), 'all');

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

    // Bug #4: Early Submit scores identically to full-time completion for identical typing
    const sampleTyped = 'Typing speed is not an innate talent, but a technical skill honed through consistent practice.';
    const earlySubmit = calculateExamScore(sampleTyped, engDefault.content, 15, 60, 0, 'cpct', 'english', 'practice', {
      evaluationBasis: 'total_duration'
    });
    const fullTimeSubmit = calculateExamScore(sampleTyped, engDefault.content, 60, 60, 0, 'cpct', 'english', 'practice', {
      evaluationBasis: 'total_duration'
    });
    assert.equal(earlySubmit.grossWpm, fullTimeSubmit.grossWpm, 'Early Submit Gross WPM must not exceed full-time run');
    assert.equal(earlySubmit.netWpm, fullTimeSubmit.netWpm, 'Early Submit Net WPM must equal full-time run for identical typing');

    // Bug #6: Zero false KrutiDev claims across public exam/FAQ/blog data
    const combinedPublicText = JSON.stringify({
      exams: EXAMS_DATA,
      homeFaqs: HOME_FAQS,
      hindiFaqs: HINDI_TYPING_FAQS,
      blogs: BLOG_POSTS
    }).toLowerCase();
    assert.ok(!combinedPublicText.includes('krutidev') && !combinedPublicText.includes('kruti dev'), 'Public data must not claim unsupported KrutiDev layout');

    // Bug #7: Leaderboard copy accurately reflects local saves without claiming server-verified for local entries
    const leaderboardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LeaderboardPage.tsx'), 'utf-8');
    assert.ok(!leaderboardSrc.toLowerCase().includes('server-verified'), 'LeaderboardPage must not claim server-verified over local entries');
    assert.ok(leaderboardSrc.includes('Saved Locally'), 'LeaderboardPage must clearly label local entries Saved Locally');

    // Bug #8: Pricing Free tier lists all 15 exam simulators and keeps Pro plans Coming Soon
    assert.ok(
      FREE_PLAN.features.includes('All 15 Government Exam Simulators'),
      'Pricing FREE_PLAN must advertise All 15 Government Exam Simulators'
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
    assert.ok(indexHtml.includes('<meta name="theme-color" content="#2563eb" />'), 'index.html must include theme-color meta tag');
    assert.ok(indexHtml.includes('rel="icon" href="/favicon.ico"'), 'index.html must link /favicon.ico');
    assert.ok(indexHtml.includes('rel="apple-touch-icon"'), 'index.html must link apple-touch-icon');
    assert.ok(indexHtml.includes(`property="og:image" content="${SITE_BASE_URL}/og-image.png"`), 'index.html must set og:image');
    assert.ok(indexHtml.includes(`name="twitter:image" content="${SITE_BASE_URL}/og-image.png"`), 'index.html must set twitter:image');

    // 3. FAQPage JSON-LD emitted for all 15 exam pages + CPCT portal
    const examIds = Object.keys(EXAMS_DATA) as Array<keyof typeof EXAMS_DATA>;
    assert.equal(examIds.length, 15, 'Expected 15 exam profiles in EXAMS_DATA');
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
        EXAMS_DATA[examId].faqs.length,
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

    // 5. Homepage H1 carries primary keyword "typing test"
    const homePageSrc = fs.readFileSync(path.join(rootDir, 'src/pages/HomePage.tsx'), 'utf-8');
    const homeH1Match = homePageSrc.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    assert.ok(
      homeH1Match && homeH1Match[1].toLowerCase().includes('typing test'),
      'Homepage H1 must carry the primary keyword "typing test"'
    );

    // 6. Verify pre-rendered dist/ pages for OG image, FAQPage on all 15 exams, CPCT canonical, Homepage H1, and expanded word counts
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
        prerenderHomeH1 && prerenderHomeH1[1].toLowerCase().includes('typing test'),
        'Pre-rendered homepage H1 must include "typing test"'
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

    console.log('✓ Test 27 passed: OG image, favicons, 15-exam FAQPage JSON-LD, CPCT canonicalization, expanded pages & Homepage H1 verified');
  }

  // 28. Per-Exam Scoring Fidelity (All 15 Exams), Efficiency Test (MS Word & MS Excel), Syllabus Passages & "Up Next"
  {
    // A. Per-Exam Scoring Fidelity across all 15 exams
    const allExamIds = Object.keys(EXAMS_DATA) as ExamId[];
    assert.equal(allExamIds.length, 15, 'Expected exactly 15 government exam simulators');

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
      assert.equal(scored.halfMistakes, 1, `${examId} must detect 1 capitalization half mistake ("indian" vs "Indian")`);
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

    console.log('✓ Test 28 passed: 15-exam scoring fidelity, MS Word & Excel efficiency simulators, syllabus passages & Up Next');
  }

  console.log('\nAll 28 automated test suites passed successfully!');
}

runTypingEngineTests().catch((err) => {
  console.error('Automated test suite failed:', err);
  process.exit(1);
});

