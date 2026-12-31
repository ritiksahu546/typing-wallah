export type Language = 'english' | 'hindi';

export type FontEncoding = 'unicode_mangal' | 'legacy_ansi_krutidev' | 'legacy_ansi_devlys';

export type HindiKeyboardLayout = 'remington_gail' | 'remington_cbi' | 'inscript' | 'krutidev';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'exam_level';

export type TestModeDuration = 60 | 180 | 300 | 600 | 900 | number; // in seconds

export type ExamCategory =
  | 'central_gov'
  | 'railways'
  | 'state_gov'
  | 'courts'
  | 'delhi'
  | 'autonomous'
  | 'international';

export type ExamStatus = 'Active' | 'Archived' | 'Verification Required';

export type ExamId =
  | 'cpct'
  | 'ssc-chsl'
  | 'ssc-cgl-dest'
  | 'ssc-selection-post'
  | 'ssc-steno'
  | 'rrb-ntpc'
  | 'delhi-police-hcm'
  | 'high-court'
  | 'patna-hc'
  | 'supreme-court-jca'
  | 'upsssc'
  | 'bssc-bihar'
  | 'dsssb'
  | 'state-gov'
  | 'autonomous-inst'
  | 'nepal-lok-sewa'
  | 'pakistan-fpsc'
  | 'pakistan-ppsc'
  | 'bangladesh-bpsc'
  | 'usa-federal-clerk'
  | 'usa-california'
  | 'sri-lanka-stenographer'
  | 'canada-federal-secretary'
  | 'uk-nhs-medical-secretary'
  | 'uk-police-call-handler'
  | 'australia-aps-admin'
  | 'australia-court-transcription'
  | 'philippines-govt-clerk'
  | 'philippines-bpo'
  | 'uae-admin-document-controller'
  | 'malaysia-spa-pembantu-tadbir'
  | 'south-africa-dpsa-admin'
  | 'south-africa-ocj-court-typist'
  | 'singapore-public-service-admin'
  | 'singapore-banking-customer-ops'
  | 'ireland-public-service-clerical'
  | 'ireland-hse-medical-legal-secretary'
  | 'new-zealand-public-service-admin'
  | 'new-zealand-health-medical-secretary'
  | 'saudi-admin-data-entry'
  | 'saudi-bilingual-secretary-document-controller'
  | 'germany-ihk-tastschreiben'
  | 'germany-justiz-schreibkraft'
  | 'france-adjoint-administratif'
  | 'france-greffier-secretariat'
  | 'japan-nihongo-wapro-kentei'
  | 'japan-bunsho-nyuryoku-speed'
  | 'korea-word-processor'
  | 'korea-itq-hangul'
  | 'indonesia-cpns-admin'
  | 'indonesia-court-transcriber'
  | 'italy-concorso-amministrativo'
  | 'italy-assemblea-segreteria'
  | 'spain-cortes-generales'
  | 'spain-auxiliar-administrativo'
  | 'brazil-concurso-administrativo'
  | 'brazil-escrivao-policia-civil'
  | 'thailand-clerical-officer'
  | 'thailand-meeting-report-officer'
  | 'vietnam-van-thu-hanh-chinh'
  | 'vietnam-thu-ky-y-khoa'
  | 'kenya-psc-office-administrator'
  | 'kenya-secretary-copy-typist'
  | 'nigeria-confidential-secretary'
  | 'nigeria-typist-secretariat-assistant'
  | 'ghana-civil-service-secretary'
  | 'ghana-typist-records-assistant'
  | 'egypt-admin-data-entry'
  | 'egypt-bilingual-secretary-executive-assistant'
  | 'usa-911-dispatcher'
  | 'uk-legal-secretary'
  | 'canada-911-call-taker'
  | 'canada-medical-transcriptionist'
  | 'australia-triple-zero-call-taker'
  | 'pakistan-court-stenographer'
  | 'pakistan-data-entry-operator'
  | 'bangladesh-data-entry-operator'
  | 'bangladesh-stenographer-computer-operator'
  | 'nepal-computer-operator'
  | 'nepal-rastra-bank-typist'
  | 'philippines-court-stenographer'
  | 'sri-lanka-court-stenographer'
  | 'sri-lanka-management-assistant'
  | 'malaysia-data-entry-clerk'
  | 'uae-arabic-legal-typist'
  | 'uae-medical-transcriptionist'
  | 'singapore-transcript-editor'
  | 'ireland-garda-control-room'
  | 'ireland-dictaphone-typist'
  | 'new-zealand-court-reporter'
  | 'new-zealand-fenz-dispatcher'
  | 'south-africa-data-capturer'
  | 'south-africa-litigation-secretary'
  | 'egypt-bpo-customer-support'
  | 'germany-kriminalpolizei-schreibdienst'
  | 'germany-medizinischer-schreibdienst'
  | 'france-secretaire-medical'
  | 'france-stenotypiste-transcription'
  | 'italy-stenodattilografo'
  | 'spain-administrativo-servicios-generales'
  | 'brazil-oficial-promotoria-mpsp'
  | 'japan-chat-operator'
  | 'korea-data-entry-clerk'
  | 'indonesia-data-entry-specialist'
  | 'indonesia-billing-customer-service'
  | 'vietnam-data-entry-operator'
  | 'vietnam-health-records-data-entry'
  | 'kenya-hansard-reporter'
  | 'kenya-judiciary-qa-transcriber'
  | 'nigeria-data-entry-officer'
  | 'nigeria-waec-typewriting'
  | 'ghana-court-recorder'
  | 'ghana-us-embassy-admin-assistant'
  | 'epfo-ssa'
  | 'esic-udc'
  | 'fci-typist'
  | 'kvs-jsa'
  | 'nvs-junior-assistant'
  | 'drdo-ceptam-admin'
  | 'rssb-ldc'
  | 'up-police-computer-operator'
  | 'mp-esb-group4'
  | 'haryana-setc-clerk'
  | 'uksssc-junior-assistant'
  | 'wbpsc-clerkship'
  | 'turkey-zabit-katibi'
  | 'hong-kong-clerical-officer'
  | 'mauritius-word-processing-operator'
  | 'trinidad-clerk-typist'
  | 'jamaica-secretary'
  | 'fiji-steno-typist'
  | 'zambia-typist'
  | 'uganda-stenographer-secretary'
  | 'tanzania-personal-secretary'
  | 'guyana-typist-clerk'
  | 'seychelles-reporter'
  | 'capf-hc-ministerial'
  | 'cbse-junior-assistant'
  | 'army-agniveer-clerk'
  | 'punjab-psssb-clerk'
  | 'jkssb-junior-assistant'
  | 'cgssb-assistant-grade-3';

export interface ExamInfo {
  id: ExamId;
  name: string;
  fullName: string;
  shortTag: string;
  slug: string;
  conductedBy: string;
  category: ExamCategory;
  state: string;
  posts: string[];
  typingRequired: boolean;
  skillTestType: string;
  overview: string;
  qualifyingHindiWpm?: number;
  qualifyingEnglishWpm?: number;
  keyDepressionsTarget?: number;
  durationMinutes: number;
  accuracyRequirement: string;
  /** Official error-percentage limit, when the exam has one. CPCT has none (NWPM only). */
  allowedErrorPercent?: number;
  /** Official max mistake words in the sample (USA Federal Clerk: 3), percent ki jagah. */
  maxErrorWords?: number;
  supportedKeyboards: ('standard' | HindiKeyboardLayout)[];
  patternSummary: string[];
  instructions: string[];
  faqs: { question: string; answer: string }[];
  relatedExams: ExamId[];
  officialSource: string;
  notificationDate: string;
  lastVerified: string;
  status: ExamStatus;
  freeOrPro: 'free' | 'pro';
  scoringMethod?: string;
  passageType?: string;
}

export interface Passage {
  id: string;
  passageNumber?: number;
  title: string;
  language: Language;
  /** Asli content language (German, Nepali, Bahasa Melayu...); engine bucket se alag. */
  contentLanguage?: string;
  difficulty: Difficulty;
  content: string;
  examId?: ExamId;
  targetExams?: ExamId[];
  category: string;
  domain?: string;
  syllabusTopic?: string;
  isSyllabusPassage?: boolean;
  wordCount: number;
  charCount: number;
  isPro?: boolean;
  isUserPasted?: boolean;
}

export interface TypingMetrics {
  grossWpm: number;
  netWpm: number;
  accuracy: number;
  totalChars: number;
  correctChars: number;
  incorrectChars: number;
  errors: number;
  backspaceCount: number;
  keyDepressions: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  isQualified?: boolean;
  kdph?: number;
  usesKdph?: boolean;
  kdphTarget?: number;
  fullMistakes?: number;
  halfMistakes?: number;
  totalMistakes?: number;
  allowedMistakes?: number;
  penaltyMistakes?: number;
  penaltyDeductionWords?: number;
  errorPercentage?: number;
  mistakePercentage?: number;
  allowedErrorPercent?: number;
  backspaceAllowed?: boolean;
  ruleVerification?: 'official' | 'site_standard';
  meritMarks?: number;
  maxMeritMarks?: number;
  /** CPCT official scaled score (50-100%), or null when below qualifying NWPM. */
  scaledScorePercent?: number | null;
  correctWords?: number;
  incorrectWords?: number;
  grossWordCount?: number;
  grade?: string;
  qualificationReason?: string;
  scoringFormulaName?: string;
  /** Short attempt scored over the minimum scoring time — label provisional. */
  isProvisional?: boolean;
  provisionalReason?: string;
  scoringElapsedSeconds?: number;
  minimumScoringSeconds?: number;
}

export interface SpeedSnapshot {
  elapsedSeconds: number;
  grossWpm: number;
  netWpm: number;
  accuracy: number;
}

export interface WeakKeyStat {
  key: string;
  displayKey: string;
  expectedCount: number;
  errorCount: number;
  missRate: number;
}

export type MistakeCategory =
  | 'omitted'
  | 'extra'
  | 'capitalization'
  | 'punctuation'
  | 'spelling'
  | 'substituted';

export interface MistakeDetailEntry {
  index: number;
  targetWord: string;
  typedWord: string;
  category: MistakeCategory;
  severity: 'full' | 'half';
}

export interface ExamTargetGap {
  examName: string;
  requiredWpm: number;
  actualWpm: number;
  wpmGap: number;
  requiredAccuracy?: number;
  actualAccuracy: number;
  accuracyGap?: number;
  kdphTarget?: number;
  actualKdph?: number;
  kdphGap?: number;
}

export interface SessionDiagnostics {
  speedTimeline: SpeedSnapshot[];
  weakKeys: WeakKeyStat[];
  weakWords: string[];
  mistakes: MistakeDetailEntry[];
  examTargetGap?: ExamTargetGap;
  recommendations: string[];
}

export interface TestResultRecord {
  id: string;
  timestamp: number;
  examId: ExamId | 'general';
  examName: string;
  language: Language;
  keyboardLayout?: HindiKeyboardLayout | 'standard';
  durationSeconds: number;
  elapsedSeconds?: number;
  mode?: 'exam' | 'practice';
  passageTitle: string;
  passageId: string;
  metrics: TypingMetrics;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarSeed: string;
  photoURL?: string;
  targetExam: ExamId;
  joinedDate: string;
  isLoggedIn: boolean;
  isPro?: boolean;
  proExpiryDate?: string | null;
  referralCode?: string;
  referredBy?: string;
  referralCount?: number;
  referralDaysEarned?: number;
}

export interface UserSubscription {
  uid: string;
  plan: 'free' | 'pro_monthly' | 'pro_annual' | 'referral_unlocked';
  status: 'active' | 'expired' | 'trial';
  startDate: string;
  expiryDate: string;
  source: 'payment' | 'referral' | 'admin';
  amountInr?: number;
  paymentId?: string;
}

export interface ReferralRecord {
  id: string;
  referrerUid: string;
  referrerCode: string;
  referredUid: string;
  referredEmail: string;
  referredName: string;
  timestamp: number;
  daysAwarded: number;
  status: 'verified' | 'pending';
}

export interface UserStatsSummary {
  bestWpm: number;
  avgWpm: number;
  avgAccuracy: number;
  totalTests: number;
  totalPracticeTimeSeconds: number;
  recentTests: TestResultRecord[];
}

export interface LeaderboardItem {
  id: string;
  rank: number;
  username: string;
  wpm: number;
  netWpm: number;
  accuracy: number;
  examName: string;
  language: Language;
  date: string;
  isCurrentUser?: boolean;
  avatarSeed?: string;
  userId?: string;
  isVerified?: boolean;
  timestamp?: number;
  challengeDate?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: 'CPCT' | 'SSC' | 'Railway' | 'Hindi Typing' | 'English Typing' | 'Typing Tips' | 'Exam Updates' | 'Keyboard Layouts';
  author: string;
  readTime: string;
  date: string;
  summary: string;
  content: string;
  tags: string[];
}

export interface DailyChallengeContext {
  challengeId: string;
  date: string; // 'YYYY-MM-DD'
  language: Language;
  passageId: string;
  examId: ExamId;
  durationSeconds: number;
  targetWpm: number;
}

export interface DailyChallengeEntry {
  challengeId?: string;
  date: string; // 'YYYY-MM-DD'
  language: Language;
  passageId: string;
  netWpm: number;
  accuracy: number;
  bestNetWpm?: number;
  bestAccuracy?: number;
  attempts?: number;
  targetWpm?: number;
  completedAt: number;
  passed: boolean;
}

export interface DailyChallengeState {
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  history: DailyChallengeEntry[];
}

export interface ResumePracticeDraft {
  examId: ExamId;
  language: Language;
  durationSeconds: number;
  layout: HindiKeyboardLayout;
  passageId: string;
  passageTitle: string;
  typedText: string;
  elapsedSeconds: number;
  scoringMode: 'exam' | 'practice';
  wordLimit?: '100' | '200' | '300' | '420' | '450' | '650' | '700' | '1000' | 'all';
  dailyChallengeContext?: DailyChallengeContext;
  // Jis practice session me draft bana, usi ki id (session alag rakho).
  sessionId?: string;
  backspaceCount?: number;
  keystrokesCount?: number;
  savedAt: number;
}

export interface CoachPreferences {
  dailyGoalMinutes: number;
  dailyGoalTests: number;
  targetWpm: number;
  targetAccuracy: number;
  completedPlanDays: number[];
  planStartedDate: string;
}

export type ActivePage =
  | 'home'
  | 'typing-test'
  | 'typing-speed-test'
  | 'custom-typing-test'
  | 'efficiency-test'
  | 'daily-challenge'
  | 'passages'
  | 'touch-typing'
  | 'lessons'
  | 'exams'
  | 'exam-detail'
  | 'countries'
  | 'country'
  | 'cpct'
  | 'cpct-portal'
  | 'hindi-typing'
  | 'english-typing'
  | 'remington-gail-typing'
  | 'remington-cbi-typing'
  | 'inscript-typing'
  | 'practice'
  | 'mock-tests'
  | 'result'
  | 'dashboard'
  | 'leaderboard'
  | 'blog'
  | 'blog-post'
  | 'admin'
  | 'pricing'
  | 'referrals'
  | 'about'
  | 'contact'
  | 'disclaimer'
  | 'privacy'
  | 'terms'
  | 'font-converter'
  | 'pdf-library'
  | 'wpm-calculator'
  | 'seo-page'
  | '404';



