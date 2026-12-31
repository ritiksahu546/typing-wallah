import { ActivePage, ExamId } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { BLOG_POSTS } from '../data/blogs';
import { SITE_NAME, SITE_DEFAULT_DESCRIPTION } from '../config/siteConfig';
import { getExamBenchmarkLabel, getExamNativeLabels } from '../data/examNativeLabels';
import { ALL_COUNTRIES, GlobalCountry, countryBySlug, countryPath, examsForCountryAll } from '../data/globalCountries';

export const TITLE_BRAND = 'TypingWallah';

/** Live counts so SEO copy never goes stale when exams/countries are added. */
export const TOTAL_EXAMS = Object.keys(EXAMS_DATA).length;
export const INTERNATIONAL_EXAMS = Object.values(EXAMS_DATA).filter((e) => e.category === 'international').length;
export const INDIAN_EXAMS = TOTAL_EXAMS - INTERNATIONAL_EXAMS;
export const INTERNATIONAL_COUNTRIES = ALL_COUNTRIES.length - 1; // ALL_COUNTRIES includes India

export function buildExamsSeoTitle(): string {
  return `Government Exam Typing Tests (${TOTAL_EXAMS} Exam Simulators) | ${TITLE_BRAND}`;
}

export function buildExamsSeoDescription(): string {
  return `Free typing tests for ${TOTAL_EXAMS} government exams — ${INDIAN_EXAMS} Indian (MP CPCT, SSC, RRB, courts) and ${INTERNATIONAL_EXAMS} international across ${INTERNATIONAL_COUNTRIES} countries. Exam-pattern timers, speed benchmarks and scoring, no login.`;
}

export function buildPricingSeoDescription(): string {
  return `Free typing tests for ${TOTAL_EXAMS} government exam simulators across India and ${INTERNATIONAL_COUNTRIES} international countries, plus 92 touch-typing lessons. No payment required to practice.`;
}

export interface BreadcrumbNode {
  label: string;
  path: string;
}

export interface PublicSeoRoute {
  path: string;
  canonicalPath?: string;
  excludeFromSitemap?: boolean;
  page: ActivePage;
  examId?: ExamId;
  blogSlug?: string;
  countrySlug?: string;
  title: string;
  description: string;
  h1: string;
  summary: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  breadcrumbs: BreadcrumbNode[];
  isArticle?: boolean;
  publishedDate?: string;
  author?: string;
}

const VALID_EXAM_IDS = new Set<string>(Object.keys(EXAMS_DATA));
const VALID_BLOG_SLUGS = new Set<string>(BLOG_POSTS.map((post) => post.slug));

export const STATIC_PUBLIC_ROUTES: PublicSeoRoute[] = [
  {
    path: '/',
    page: 'home',
    title: `Free Typing Test for Government Exams Worldwide | ${TITLE_BRAND}`,
    description: SITE_DEFAULT_DESCRIPTION,
    h1: 'Type with confidence. Anywhere.',
    summary:
      'Free online typing practice in English (QWERTY) and Hindi (Mangal Unicode — Remington GAIL & InScript) with official exam timers, mistake evaluation, and progressive touch-typing lessons.',
    changefreq: 'daily',
    priority: '1.0',
    breadcrumbs: [{ label: 'Home', path: '/' }]
  },
  {
    path: '/typing-test',
    page: 'typing-test',
    title: `Free Online Typing Test — Government Exam Practice Worldwide | ${TITLE_BRAND}`,
    description:
      'Free typing tests for government exams in India and 40+ countries worldwide — English, Hindi Mangal (Remington GAIL, InScript, Kruti Dev) and native-language practice. 1–15 min timers, live Net WPM, accuracy and mistake breakdown, no sign-up needed.',
    h1: 'Online Government Exam Typing Test Simulator',
    summary:
      'Practice timed English (QWERTY) and Hindi (Mangal Remington GAIL & InScript) typing tests or paste your own custom passage privately in your browser with official Gross WPM, Net WPM, KDPH, and Full/Half mistake evaluation.',
    changefreq: 'daily',
    priority: '0.95',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Typing Test', path: '/typing-test' }
    ]
  },
  {
    path: '/typing-speed-test',
    page: 'typing-speed-test',
    title: `Free Typing Speed Test — WPM Test in 15, 30 & 60 Seconds | ${TITLE_BRAND}`,
    description:
      'Free typing speed test with live WPM and accuracy in 15, 30 or 60 seconds, plus a Weak-Key Drill that rebuilds practice around the keys you miss. No sign-up needed.',
    h1: 'Free Typing Speed Test — Check Your WPM in 15, 30 or 60 Seconds',
    summary:
      'Clean English typing speed test with live words per minute (WPM) and accuracy, 15/30/60-second rounds, a personal best saved on your device, and a Weak-Key Drill that targets the keys you miss most. Free for guests, no sign-up.',
    changefreq: 'weekly',
    priority: '0.92',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Typing Speed Test', path: '/typing-speed-test' }
    ]
  },
  {
    path: '/custom-typing-test',
    page: 'custom-typing-test',
    title: `Custom Typing Test — Paste Your Own Hindi & English Passage | ${TITLE_BRAND}`,
    description:
      'Practice typing on your own Hindi (Mangal Unicode — Remington GAIL, Remington CBI & InScript) or English text. Save up to 20 private passages in your browser with zero server upload.',
    h1: 'Custom Typing Test — Practice With Your Own Passage',
    summary:
      'Paste any Hindi Mangal Unicode or English passage, save a private local library in your browser, select verified keyboard layouts and exam timers, and practice with real-time Gross WPM, Net WPM, KDPH, and mistake diagnostics.',
    changefreq: 'weekly',
    priority: '0.88',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Custom Typing Test', path: '/custom-typing-test' }
    ]
  },
  {
    path: '/daily-challenge',
    page: 'daily-challenge',
    title: `Daily Typing Challenge — Free Passage & Streak Practice | ${TITLE_BRAND}`,
    description:
      'Take today\'s 5-minute Hindi (Mangal Remington GAIL, CBI & InScript) or English daily typing challenge — same passage for everyone. Build your streak free; signed-in scores are server-verified for the Daily Competition leaderboard.',
    h1: 'Daily Typing Challenge — 5-Minute Daily Speed Drill',
    summary:
      'Daily 5-minute curated typing challenges for Hindi and English government exam aspirants. Build consistent typing habits, increase Net WPM, and track your daily streak privately in your browser.',
    changefreq: 'daily',
    priority: '0.90',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Daily Challenge', path: '/daily-challenge' }
    ]
  },
  {
    path: '/passages',
    page: 'passages',
    title: `Exam Typing Passage Library — Free Practice Passages | ${TITLE_BRAND}`,
    description:
      'Browse and practice curated Hindi (Mangal Unicode) and English typing passages for SSC, MP CPCT, RRB, and High Court exams with 1 to 15-minute timers.',
    h1: 'Exam Typing Passage Library',
    summary:
      'Comprehensive library of curated government exam typing passages across SSC, MP CPCT, RRB NTPC, and Court patterns. Filter by language, exam, category, and difficulty, or launch timed practice tests.',
    changefreq: 'weekly',
    priority: '0.88',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Passage Library', path: '/passages' }
    ]
  },
  {
    path: '/free-typing-pdfs',
    page: 'pdf-library',
    title: `Free Typing PDFs \u2014 CPCT Hindi & English Practice Passages | ${TITLE_BRAND}`,
    description:
      'Download free CPCT Hindi (Mangal) and English typing practice passage PDFs, keyboard practice chart and 30-day typing plan. No login needed - share with your study group.',
    h1: 'Free Typing PDF Library',
    summary:
      'Free downloadable CPCT Hindi and English typing practice passage PDFs, keyboard practice chart and 30-day practice plan from TypingWallah, with live timed mocks for the same passages.',
    changefreq: 'weekly',
    priority: '0.85',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Free Typing PDFs', path: '/free-typing-pdfs' }
    ]
  },
  {
    path: '/mp-cpct-typing-test',
    page: 'cpct',
    title: `MP CPCT Typing Test Jan 2027 — Free Mock Test & Practice | ${TITLE_BRAND}`,
    description:
      'MP CPCT January 2027 (8-10 January 2027) typing test preparation with 15-minute English (30 WPM) and Hindi Mangal (20 WPM, Remington GAIL & InScript) practice and rules.',
    h1: 'MP CPCT Typing Test January 2027',
    summary: 'Complete MP CPCT January 2027 (8-10 January 2027) preparation with 15-minute English (30 WPM) and Hindi Mangal (20 WPM, Remington GAIL & InScript) typing rules, practice sections, and FAQs.',
    changefreq: 'daily',
    priority: '0.95',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Govt Exams', path: '/exams' },
      { label: 'MP CPCT Typing Test', path: '/mp-cpct-typing-test' }
    ]
  },
  {
    path: '/english-typing-test',
    page: 'english-typing',
    title: `English Typing Test (SSC DEST & Exam Pattern) | ${TITLE_BRAND}`,
    description:
      'Free online English typing test with 1 to 15-minute timers, real-time Gross & Net WPM, KDPH, and SSC CHSL/CGL DEST mistake evaluation.',
    h1: 'English Typing Master Hub',
    summary: 'Build accuracy and 35–45+ Net WPM speed with exam-grade English passages and Full/Half mistake evaluation for SSC, RRB, and High Court.',
    changefreq: 'daily',
    priority: '0.90',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'English Typing Test', path: '/english-typing-test' }
    ]
  },
  {
    path: '/hindi-typing-test',
    page: 'hindi-typing',
    title: `Hindi Typing Test — Mangal InScript & Remington GAIL | ${TITLE_BRAND}`,
    description:
      'Free online Hindi Unicode typing test in Mangal font supporting Remington GAIL and InScript layouts for MP CPCT, UPSSSC, High Court, and BSSC.',
    h1: 'Hindi Typing Master Hub',
    summary: 'Built-in QWERTY-to-Devanagari Mangal Unicode (Remington GAIL & InScript) typing simulator for MP CPCT, UPSSSC, High Court, and state exams.',
    changefreq: 'daily',
    priority: '0.90',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Hindi Typing Test', path: '/hindi-typing-test' }
    ]
  },
  {
    path: '/remington-gail-hindi-typing',
    page: 'remington-gail-typing',
    title: `Remington GAIL Hindi Typing Test (Mangal Unicode) | ${TITLE_BRAND}`,
    description:
      'Practice verified Mangal Unicode Remington GAIL Hindi typing with visual pre-consonant chhoti-i (f + consonant) order for MP CPCT, SSC, BSSC, and High Court exams.',
    h1: 'Remington GAIL Hindi Typing Test (Mangal Unicode)',
    summary:
      'Verified Remington GAIL keyboard layout outputting NFC Mangal Unicode with visual chhoti-i and reph ordering for MP CPCT, BSSC, SSC, and state clerical typing tests.',
    changefreq: 'weekly',
    priority: '0.88',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Hindi Typing Test', path: '/hindi-typing-test' },
      { label: 'Remington GAIL', path: '/remington-gail-hindi-typing' }
    ]
  },
  {
    path: '/remington-cbi-hindi-typing',
    page: 'remington-cbi-typing',
    title: `Remington CBI Hindi Typing Test (Mangal Unicode) | ${TITLE_BRAND}`,
    description:
      'Practice verified Mangal Unicode Remington CBI Hindi typing with strict logical order (consonant then ि) for UPSSSC, SSC, and Central/State typing exams.',
    h1: 'Remington CBI Hindi Typing Test (Mangal Unicode)',
    summary:
      'Verified Remington CBI layout with typewriter key positions and strict Unicode logical ordering for UPSSSC, SSC CHSL, and Indic Input 3 Hindi typing tests.',
    changefreq: 'weekly',
    priority: '0.86',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Hindi Typing Test', path: '/hindi-typing-test' },
      { label: 'Remington CBI', path: '/remington-cbi-hindi-typing' }
    ]
  },
  {
    path: '/inscript-hindi-typing',
    page: 'inscript-typing',
    title: `InScript Hindi Typing Test (BIS IS 13194 Mangal) | ${TITLE_BRAND}`,
    description:
      'Practice the official BIS IS 13194 InScript Hindi keyboard layout in Mangal Unicode directly in your browser for MP CPCT, RRB NTPC, SSC, and UPSSSC exams.',
    h1: 'InScript Hindi Typing Test (BIS IS 13194 Mangal Unicode)',
    summary:
      'Official Government of India BIS IS 13194 phonetic InScript layout with left-hand vowels and right-hand consonants for MP CPCT, RRB NTPC, UPSSSC, and SSC typing tests.',
    changefreq: 'weekly',
    priority: '0.88',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Hindi Typing Test', path: '/hindi-typing-test' },
      { label: 'InScript', path: '/inscript-hindi-typing' }
    ]
  },
  {
    path: '/learn-touch-typing',
    page: 'touch-typing',
    title: `Learn Touch Typing Course (92 Guided Lessons) | ${TITLE_BRAND}`,
    description:
      'Step-by-step 10-finger touch typing course across 11 levels and 92 lessons with home-row drills, visual hand guides, and Hindi/English practice.',
    h1: 'Learn Touch Typing — Free 92-Lesson 10-Finger Course',
    summary: 'Master home row, top row, bottom row, numbers, and full-speed passages with visual finger coaching across 11 levels and 92 progressive lessons.',
    changefreq: 'weekly',
    priority: '0.90',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Learn Touch Typing', path: '/learn-touch-typing' }
    ]
  },
  {
    path: '/lessons',
    page: 'lessons',
    title: `92 Touch Typing Lessons by Level (Complete Curriculum) | ${TITLE_BRAND}`,
    description:
      'Browse all 92 touch typing lessons organized across 11 progressive levels from Home Row to 50 WPM government exam preparation. All 92 lessons are free right now with sequential unlocking.',
    h1: 'All 92 Touch Typing Lessons by Level',
    summary: 'Complete directory of all 92 structured touch typing lessons grouped across 11 progressive levels — from tactile Home Row anchors through speed training and government exam mocks.',
    changefreq: 'weekly',
    priority: '0.90',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Typing Lessons', path: '/lessons' }
    ]
  },
  {
    path: '/efficiency-test',
    page: 'efficiency-test',
    title: `MS Word & MS Excel Efficiency Test Simulator | ${TITLE_BRAND}`,
    description:
      'Practice government exam MS Word formatting and MS Excel formula efficiency papers in Practice and Exam modes with task-wise automated marking.',
    h1: 'MS Word & MS Excel Efficiency Test Simulator',
    summary:
      'Practice document formatting, Find & Replace, spreadsheet data entry, and Excel formulas (SUM, AVERAGE, MAX, IF) with instant task-wise marking for Rajasthan High Court, RSSB LDC, CPCT, and state clerical skill tests.',
    changefreq: 'weekly',
    priority: '0.85',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Efficiency Test', path: '/efficiency-test' }
    ]
  },
  {
    path: '/hindi-font-converter',
    page: 'font-converter',
    title: `Kruti Dev 010 to Mangal Unicode Font Converter | ${TITLE_BRAND}`,
    description:
      'Free online bidirectional Hindi font converter between Kruti Dev 010 / DevLys 010 and Mangal Unicode. 100% private in browser with zero server upload.',
    h1: 'Kruti Dev 010 & DevLys ⇄ Mangal Unicode Converter',
    summary:
      'Instantly convert legacy Kruti Dev and DevLys typing passages to modern Unicode Mangal with accurate chhoti i matra and reph placement. Copy or launch directly into typing practice.',
    changefreq: 'weekly',
    priority: '0.85',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Hindi Font Converter', path: '/hindi-font-converter' }
    ]
  },
  {
    path: '/wpm-calculator',
    page: 'wpm-calculator',
    title: `Typing Speed (WPM) & KDPH Calculator — Official Exam Scoring | ${TITLE_BRAND}`,
    description:
      'Calculate Gross WPM, Net WPM, Key Depressions Per Hour (KDPH), and error percentage for SSC CHSL, CGL DEST, MP CPCT, and RRB NTPC with full/half mistake deductions.',
    h1: 'Typing Speed (WPM) & KDPH Calculator',
    summary:
      'Interactive typing calculator supporting official exam formulas for SSC, MP CPCT, RRB NTPC, and High Courts with real-time Gross WPM, Net WPM, KDPH, and qualifying cutoff evaluation.',
    changefreq: 'weekly',
    priority: '0.88',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'WPM Calculator', path: '/wpm-calculator' }
    ]
  },
  {
    path: '/exams',
    page: 'exams',
    title: buildExamsSeoTitle(),
    description: buildExamsSeoDescription(),
    h1: 'Government Typing Exam Simulators',
    summary: 'Explore official speed requirements, error rules, and dedicated mock test simulators for major clerical, court, police and data-entry typing exams across 42 countries.',
    changefreq: 'weekly',
    priority: '0.90',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Govt Exams', path: '/exams' }
    ]
  },
  {
    path: '/leaderboard',
    page: 'leaderboard',
    title: `Daily Typing Competition Leaderboard — Verified Scores | ${TITLE_BRAND}`,
    description:
      'Server-verified Daily Competition and exam typing leaderboard on Typing Wallah. Guest scores are never ranked and no fake entries are shown.',
    h1: 'Daily Competition Leaderboard',
    summary: 'Server-verified typing scores from the Daily Competition and exam practice. Only signed-in, server-recomputed results are ranked; guest scores stay on your device.',
    changefreq: 'daily',
    priority: '0.75',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Leaderboard', path: '/leaderboard' }
    ]
  },
  {
    path: '/pricing',
    page: 'pricing',
    title: `Practice Plans & Free Access | ${TITLE_BRAND}`,
    description: buildPricingSeoDescription(),
    h1: 'Practice Plans for Every Aspirant',
    summary: `All core typing practice tests, ${TOTAL_EXAMS} exam simulators across India and ${INTERNATIONAL_COUNTRIES} international countries, and touch-typing lessons are currently open for free practice while premium subscription plans are being finalized.`,
    changefreq: 'monthly',
    priority: '0.70',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Plans & Pricing', path: '/pricing' }
    ]
  },
  {
    path: '/blog',
    page: 'blog',
    title: `Typing Exam Preparation Guides & Articles | ${TITLE_BRAND}`,
    description:
      'Actionable guides on SSC CGL DEST 2,000 key depressions, Mangal Remington GAIL vs. InScript Hindi layouts, MP CPCT scoring, and backspace rules.',
    h1: 'Typing Wallah Blog & Exam Guides',
    summary: 'Actionable articles covering official exam rules, mistake formulas, and Hindi/English speed-building strategies.',
    changefreq: 'weekly',
    priority: '0.80',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Preparation Guides', path: '/blog' }
    ]
  },
  {
    path: '/about',
    page: 'about',
    title: `About TypingWallah Global | ${TITLE_BRAND}`,
    description:
      'Type with confidence. Anywhere. TypingWallah Global helps candidates in 42 countries prepare for government and employer typing tests with exam-specific patterns, languages and keyboards.',
    h1: 'About TypingWallah',
    summary: 'Learn. Practice. Perform. Type with confidence. Anywhere. TypingWallah Global is an independent typing practice platform with 142 government and employer typing exam profiles across 42 countries.',
    changefreq: 'monthly',
    priority: '0.60',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'About Us', path: '/about' }
    ]
  },
  {
    path: '/contact',
    page: 'contact',
    title: `Support & Passage Requests Contact | ${TITLE_BRAND}`,
    description:
      'Reach the Typing Wallah team for government exam passage suggestions, Hindi/English keyboard bug reports, and platform support inquiries.',
    h1: 'Contact Typing Wallah',
    summary: 'Have queries about exam guidelines, passage suggestions, or platform feedback? Reach out to our community team.',
    changefreq: 'monthly',
    priority: '0.50',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Contact', path: '/contact' }
    ]
  },
  {
    path: '/privacy-policy',
    page: 'privacy',
    title: `Privacy Policy & Data Protection | ${TITLE_BRAND}`,
    description:
      'Read how Typing Wallah keeps keystrokes inside browser memory, protects Supabase account data, and handles Google Analytics consent mode.',
    h1: 'Privacy Policy',
    summary: 'How Typing Wallah protects your typing history, keystroke privacy, local storage records, and signed-in account data.',
    changefreq: 'monthly',
    priority: '0.40',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Privacy Policy', path: '/privacy-policy' }
    ]
  },
  {
    path: '/terms-and-conditions',
    page: 'terms',
    title: `Terms & Conditions of Use | ${TITLE_BRAND}`,
    description:
      'Review the Typing Wallah terms of service, fair leaderboard verification rules, acceptable use guidelines, and educational content policies.',
    h1: 'Terms of Service',
    summary: 'Acceptable use guidelines, anti-bot leaderboard rules, and intellectual property policies for Typing Wallah.',
    changefreq: 'monthly',
    priority: '0.40',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Terms & Conditions', path: '/terms-and-conditions' }
    ]
  },
  {
    path: '/disclaimer',
    page: 'disclaimer',
    title: `Legal Disclaimer & Non-Affiliation Notice | ${TITLE_BRAND}`,
    description:
      'Typing Wallah is an independent educational typing practice platform not affiliated with SSC, RRB, MAP_IT, High Courts, or any government body.',
    h1: 'Legal Disclaimer & Non-Affiliation Notice',
    summary: 'Typing Wallah is an independent educational initiative created solely for candidate skill preparation and is not affiliated with SSC, RRB, MAP_IT, or any government agency.',
    changefreq: 'monthly',
    priority: '0.40',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Disclaimer', path: '/disclaimer' }
    ]
  }
];

export interface PrivateNoindexRoute {
  path: string;
  title: string;
  description: string;
  h1: string;
}

export const PRIVATE_NOINDEX_ROUTES: PrivateNoindexRoute[] = [
  {
    path: '/admin',
    title: `Admin Control Plane | ${TITLE_BRAND}`,
    description: 'Restricted platform administration area for verified Typing Wallah administrators.',
    h1: 'Admin Authorization Required'
  },
  {
    path: '/dashboard',
    title: `Candidate Dashboard | ${TITLE_BRAND}`,
    description: 'Personal typing performance analytics and exam readiness dashboard.',
    h1: 'Candidate Dashboard'
  },
  {
    path: '/referrals',
    title: `Invite Fellow Exam Aspirants | ${TITLE_BRAND}`,
    description: 'Manage your personal Typing Wallah invite code and referral links.',
    h1: 'Invite Fellow Exam Aspirants'
  },
  {
    path: '/practice',
    title: `Practice Mode Typing Session | ${TITLE_BRAND}`,
    description: 'Interactive English and Hindi typing practice session on Typing Wallah.',
    h1: 'Typing Practice Session'
  },
  {
    path: '/mock-tests',
    title: `Exam Mode Mock Test Session | ${TITLE_BRAND}`,
    description: 'Timed government exam typing simulation session on Typing Wallah.',
    h1: 'Official Exam Mock Test Session'
  },
  {
    path: '/login',
    title: `Sign In to Your Account | ${TITLE_BRAND}`,
    description: 'Sign in or create a free Typing Wallah aspirant account to sync your typing history and exam progress.',
    h1: 'Sign In to Typing Wallah'
  }
];

export function buildExamSeoTitle(examId: ExamId): string {
  const exam = EXAMS_DATA[examId] || EXAMS_DATA.cpct;
  if (exam.id === 'cpct') {
    return `MP CPCT Exam Pattern & Scoring Rules — Typing Test Jan 2027 | ${TITLE_BRAND}`;
  }
  if (exam.category === 'international') {
    const labels = getExamNativeLabels(exam);
    const shortLanguage = labels.primaryLanguage.replace(/\s*\([^)]*\)\s*$/, '');
    // English is implied; naming it only lengthens the SERP title.
    return shortLanguage === 'English' || exam.id === 'uae-arabic-legal-typist' // name me Arabic pehle se hai
      ? `${exam.name} Typing Test | ${TITLE_BRAND}`
      : `${exam.name} ${shortLanguage} Typing Test | ${TITLE_BRAND}`;
  }
  return `${exam.name} Typing Test (${exam.durationMinutes} Min) | ${TITLE_BRAND}`;
}

const EXAM_SEO_ERROR_SUMMARY: Partial<Record<ExamId, string>> = {
  'usa-federal-clerk':
    'OPM standard with three or fewer errors, and official scoring',
  'usa-california':
    'CalHR proctored-certificate benchmark, free practice scoring',
  'sri-lanka-stenographer':
    'official gazette pattern (approx. 600 words, 40 percent pass mark), free practice scoring',
  'canada-federal-secretary':
    'Government of Canada secretary benchmark (max 5 percent errors), free practice scoring',
  'uk-nhs-medical-secretary':
    'trust-advertised 50-60 WPM benchmark, free practice scoring (no single national test)',
  'uk-police-call-handler':
    'force-published 26-35 WPM benchmark, free practice scoring (no single national test)',
  'australia-aps-admin':
    'agency-advertised 40-60 WPM benchmark, free practice scoring (no single national test)',
  'australia-court-transcription':
    'employer-published 50-80 WPM benchmark at 98 percent accuracy, free practice scoring (no single national test)',
  'philippines-govt-clerk':
    'agency-tested 30-40 WPM benchmark, free practice scoring (CSC exam itself has no typing module)',
  'philippines-bpo':
    'employer-screened 35-50 WPM benchmark, free practice scoring (no single industry standard)',
  'uae-admin-document-controller':
    'employer-tested 35-50 WPM benchmark, free practice scoring (no single national test, Arabic planned later)',
  'malaysia-spa-pembantu-tadbir':
    '30 WPM Bahasa Melayu + English benchmark, free practice scoring (SPA sets no typing speed to apply; JPA transcript 20 WPM, max 4% errors)',
  'south-africa-dpsa-admin':
    'advert-set 35-55 WPM benchmark, free practice scoring (no single national test; verify your DPSA circular)',
  'south-africa-ocj-court-typist':
    'advert-printed 35 WPM benchmark, free practice scoring (OCJ Typist, Grade 12; verify your circular)',
  'singapore-public-service-admin':
    'agency-set 40-50 WPM benchmark, free practice scoring (no centralised test; verify your Careers@Gov posting)',
  'singapore-banking-customer-ops':
    'employer-preferred 50-60 WPM benchmark, free practice scoring (no single industry exam)',
  'ireland-public-service-clerical':
    'employer-expected 35-50 WPM benchmark, free practice scoring (no national typing standard; verify your publicjobs booklet)',
  'ireland-hse-medical-legal-secretary':
    'employer-expected 50-60+ WPM audio typing benchmark, free copy practice scoring (no national exam)',
  'new-zealand-public-service-admin':
    'employer-expected 40-55 WPM benchmark, free practice scoring (no national typing test; verify your position description)',
  'new-zealand-health-medical-secretary':
    'advert-printed 50-60 WPM benchmark, free copy practice scoring (no national exam; verify your position description)',
  'saudi-admin-data-entry':
    'employer-expected 35-40 WPM benchmark, free practice scoring (no published national standard; verify your job advertisement)',
  'saudi-bilingual-secretary-document-controller':
    'employer-expected 40-50 WPM English benchmark, free copy practice scoring (no published national standard; Arabic planned later)',
  'germany-ihk-tastschreiben':
    'IHK 10-Minuten-Abschrift tradition, 200 Anschläge/min benchmark, free German copy practice scoring (no single national exam; verify your Prüfungsordnung)',
  'germany-justiz-schreibkraft':
    'employer-expected 250-350 Anschläge/min benchmark, free German copy practice scoring (no single national exam; verify your Ausschreibung)',
  'france-adjoint-administratif':
    'concours bureautique honesty, no published WPM, 40 WPM French practice benchmark (verify your avis de concours)',
  'france-greffier-secretariat':
    'employer-expected 50 WPM French benchmark, free copy practice scoring (no single national exam; verify your avis)',
  'japan-nihongo-wapro-kentei':
    'official Grade 2 standard 500 Japanese characters in 10 minutes, free spaced-phrase practice scoring (verify the official syllabus)',
  'japan-bunsho-nyuryoku-speed':
    'official Grade 2 standard 600 net Japanese characters in 10 minutes, free spaced-phrase practice scoring (verify the official syllabus)',
  'korea-word-processor':
    'no published keystroke cutoff, 350 keystrokes a minute (타수) Korean practice benchmark (verify with the Korea Chamber of Commerce and Industry)',
  'korea-itq-hangul':
    'no published keystroke cutoff, 400 keystrokes a minute (타수) Korean practice benchmark (verify with the Korea Productivity Center)',
  'indonesia-cpns-admin':
    'no single national typing exam, agency SKB practical where set, 35 WPM Bahasa Indonesia practice benchmark (verify your instansi petunjuk teknis)',
  'indonesia-court-transcriber':
    'advert-printed 350 characters a minute (about 70 WPM) ad hoc transcriber evidence, free Bahasa Indonesia copy practice scoring (verify your court announcement)',
  'italy-concorso-amministrativo':
    'no single national typing threshold, each bando sets its own rules, 200 battute a minute (40 WPM) Italian practice benchmark (verify your bando on inPA)',
  'italy-assemblea-segreteria':
    'Assemblea Regionale Siciliana 2023 bando evidence of about 1,340 battute in 5 minutes, 275 battute a minute (55 WPM) Italian practice benchmark (verify your exact bando)',
  'spain-cortes-generales':
    'BOE 2025 convocatoria: 10-minute transcription at 250 net pulsaciones a minute, each error penalises 5, max 3 percent errors, free Spanish practice scoring (verify your convocatoria in the BOE)',
  'spain-auxiliar-administrativo':
    'no single national figure, each local or autonomic bases sets its own minimum, 225 pulsaciones a minute (45 WPM) Spanish practice benchmark (verify your exact bases)',
  'brazil-concurso-administrativo':
    'no single national typing minimum, each concurso edital sets duration, toques líquidos formula and error cost, 120 toques líquidos a minute (24 WPM) Portuguese practice benchmark (verify your exact edital)',
  'brazil-escrivao-policia-civil':
    'edital-set escrivão standards reported from 100 to 140 toques líquidos a minute with 2-3 toques deducted per error, 140 toques líquidos a minute (28 WPM) Portuguese practice benchmark (verify your exact edital)',
  'thailand-clerical-officer':
    'announcement-set standard, published examples Thai 25 and English 25 net words a minute, old OCSC formula 4 keystrokes a word and 10 words deducted per wrong word, free Thai spaced-word practice scoring (verify your exact announcement)',
  'thailand-meeting-report-officer':
    'announcement-set standard, published example Thai 35 and English 25 net words a minute, old OCSC formula 4 keystrokes a word and 10 words deducted per wrong word, free Thai spaced-word practice scoring (verify your exact announcement)',
  'vietnam-van-thu-hanh-chinh':
    'no verified national typing cutoff, the công chức exam has no standard typing stage, 40 WPM Vietnamese practice benchmark at 95 percent accuracy with Telex input (verify your exact recruitment notice)',
  'vietnam-thu-ky-y-khoa':
    'employer-set standard, hospital thư ký y khoa advert evidence 50 từ a minute ten-finger, 50 WPM Vietnamese practice benchmark at 95 percent accuracy with Telex input (verify your exact recruitment notice)',
  'kenya-psc-office-administrator':
    'KNEC certificate ladder, Assistant Office Administrator adverts ask Typewriting III 50 w.p.m. or Computerised Document Processing III with Shorthand II 80 w.p.m., 50 WPM English practice benchmark at 95 percent accuracy, practice here is not a KNEC certificate (verify your exact advert)',
  'kenya-secretary-copy-typist':
    'KNEC certificate ladder, Secretary adverts ask Typewriting II 40 w.p.m. and Copy Typist Typewriting I 30 w.p.m., 40 WPM English practice benchmark at 95 percent accuracy, Kiswahili planned later (verify your exact advert)',
  'nigeria-confidential-secretary':
    'Scheme of Service certificate ladder, Confidential Secretary Grade III shorthand/typewriting 100/50 w.p.m. and Grade II 120/60, 50 WPM English practice benchmark at 95 percent accuracy, shorthand separate and practice here is not a certificate (verify your exact advert)',
  'nigeria-typist-secretariat-assistant':
    'Scheme of Service Typist ladder, entry typewriting 25, Grade II 35 and Grade I 50 w.p.m., 40 WPM English practice benchmark at 95 percent accuracy, Hausa, Yoruba and Igbo planned later (verify your exact advert)',
  'ghana-civil-service-secretary':
    'Government Secretarial School secretarial class, public service secretary adverts have printed typing speed 50 w.p.m. with typing skills assessment, 50 WPM English practice benchmark at 95 percent accuracy, shorthand separate and practice here is not a certificate (verify your exact advert)',
  'ghana-typist-records-assistant':
    'Advert-set typist and records work with no verified official grade figure claimed, secretary level 50 w.p.m., 40 WPM English practice benchmark at 95 percent accuracy, Twi, Ga and Ewe planned later (verify your exact advert)',
  'egypt-admin-data-entry':
    'Agency-set admin and data entry work with no verified national typing figure claimed, adverts ask good speed with high accuracy plus Arabic and English, 40 WPM English practice benchmark at 95 percent accuracy, Arabic planned later (verify your exact advert)',
  'egypt-bilingual-secretary-executive-assistant':
    'Employer-set bilingual secretary work with no verified national typing figure claimed, fluent Arabic and English commonly required, 45 WPM English practice benchmark at 95 percent accuracy, Arabic planned later and practice here is not a certificate (verify your exact advert)',
  'usa-911-dispatcher':
    'agency-set 911 dispatch work, no national standard, published minimums commonly 30-45 net WPM, 40 WPM English practice benchmark at 95 percent accuracy, audio and CAD modules separate (verify your exact agency announcement)',
  'uk-legal-secretary':
    'employer-set legal secretary work, adverts commonly 60-70 WPM audio and copy typing, 60 WPM English copy practice benchmark at 95 percent accuracy, dictation separate (verify your exact advert)',
  'canada-911-call-taker':
    'centre-set 911 work, published minimums 35-45 WPM, RCMP 40 net WPM with under 5 percent errors, 40 WPM English practice benchmark at 95 percent accuracy (verify your exact centre posting)',
  'canada-medical-transcriptionist':
    'employer-set medical transcription, health postings commonly keyboard 60 WPM, 60 WPM English copy practice benchmark at 95 percent accuracy, dictation separate (verify your exact posting)',
  'australia-triple-zero-call-taker':
    'service-set Triple Zero work, Triple Zero Victoria minimum 40 WPM, 40 WPM English practice benchmark at 95 percent accuracy, listening and CAD separate (verify your exact service)',
  'pakistan-court-stenographer':
    'advertisement-set court stenographer work, commonly shorthand 80 WPM plus typing 40 WPM, typing practice benchmark 40 WPM English at 95 percent accuracy, shorthand separate (verify your exact advertisement)',
  'pakistan-data-entry-operator':
    'advertisement-set data entry work, commonly minimum 40 WPM with Urdu ability asked in ECP recruitment, 40 WPM English practice benchmark at 95 percent accuracy (verify your exact advertisement)',
  'bangladesh-data-entry-operator':
    'circular-set data entry work, commonly Bangla 20 WPM plus English 20 WPM, English practice benchmark 20 WPM at 95 percent accuracy target, Bangla planned later (verify your exact circular)',
  'bangladesh-stenographer-computer-operator':
    'circular-set stenographer work, shorthand Bangla 50 and English 80 with typing 25 and 30 WPM, English typing practice benchmark 30 WPM at 95 percent accuracy (verify your exact circular)',
  'nepal-computer-operator':
    'official syllabus computer operator test, Devanagari 200 words and English 225 words in 5 minutes, full marks 35 correct WPM Devanagari and 40 English (verify your vacancy notice)',
  'nepal-rastra-bank-typist':
    'official NRB syllabus typist practical, Devanagari and English typing 5 minutes each, full marks above 35 correct WPM Devanagari and above 40 English (verify current vacancy)',
  'philippines-court-stenographer':
    'notice-set court stenographer work, stenography commonly 80-120 WPM with transcription typing about 40 WPM, typing practice benchmark 40 WPM at 95 percent accuracy (verify current notice)',
  "sri-lanka-court-stenographer":
    "official Judicial Service Commission gazette: shorthand dictation 70 WPM, typing 500-word passage at 25 WPM in Sinhala and Tamil; practice benchmark typing 25 WPM, Sinhala/Tamil script planned later, shorthand separate",
  "sri-lanka-management-assistant":
    "advert-set Management Assistant work, a 2026 AASL advert asked 30 WPM English and 25 WPM Sinhala; practice benchmark 30 WPM English, Sinhala planned later (verify your exact advert)",
  "malaysia-data-entry-clerk":
    "advert-set private data entry work, Kuala Lumpur adverts commonly 50-60 WPM, no national standard; practice benchmark 50 WPM English (verify your exact advert)",
  "uae-arabic-legal-typist":
    "advert-set Arabic legal typing, Dubai adverts commonly 60-70 WPM Arabic and English, no national standard; practice benchmark 60 WPM English copy, Arabic RTL planned later (verify your exact advert)",
  "uae-medical-transcriptionist":
    "employer-set medical transcription, Dubai hospital adverts commonly 50-65 WPM; practice benchmark 60 WPM English copy at 98 percent accuracy target, dictation separate (verify your exact advert)",
  "singapore-transcript-editor":
    "published listing copy typing minimum 50 WPM and audio typing 25 WPM with 99 percent accuracy target; practice benchmark copy typing 50 WPM, audio separate",
  "ireland-garda-control-room":
    "publicjobs competition minimum 40 WPM plus an audio typing stage with unpublished pass mark; practice benchmark 40 WPM English copy, audio separate",
  "ireland-dictaphone-typist":
    "advert-set dictaphone typing, Dublin adverts over 50 WPM, no national standard; practice benchmark 50 WPM English copy, dictation separate (verify your exact advert)",
  "new-zealand-court-reporter":
    "Ministry of Justice advert accurate audio typing base 70 WPM or more; practice benchmark 70 WPM English copy, audio separate",
  "new-zealand-fenz-dispatcher":
    "FENZ advert accurate touch typing while listening, 45 WPM minimum; practice benchmark 45 WPM English copy, listening separate",
  "south-africa-data-capturer":
    "advert-set data capturing, adverts commonly 45 WPM at 97 percent accuracy, no DPSA national standard published; practice benchmark 45 WPM English (verify your exact advert)",
  "south-africa-litigation-secretary":
    "advert-set litigation secretary work, dictaphone typing above 60 WPM; practice benchmark 60 WPM English copy, dictation separate (verify your exact advert)",
  "egypt-bpo-customer-support":
    "employer-set BPO customer support, Cairo adverts commonly 30-40 WPM, no national standard; practice benchmark 35 WPM English (verify your exact advert)",
  "germany-kriminalpolizei-schreibdienst":
    "Bayerische Polizei selection test 2000 Anschlaege in 10 minutes for interrogation transcription; practice benchmark 200 Anschlaege/min German copy, listening separate",
  "germany-medizinischer-schreibdienst":
    "advert-set medical typing service, adverts from 150 Anschlaege/min, some clinics 250, no national figure; practice benchmark 150 Anschlaege/min German copy (verify your exact advert)",
  "france-secretaire-medical":
    "advert-set medical secretary work, France Travail and hospital adverts 40-50 mots/min, no national standard; practice benchmark 40 WPM French on AZERTY (verify your exact advert)",
  "france-stenotypiste-transcription":
    "RNCP39095 conference stenotypist keyboard transcription at least 42 mots/min; steno capture over 200 mots/min is a separate Grandjean skill; practice benchmark 42 WPM French",
  "italy-stenodattilografo":
    "historical official Gazzetta concorso 2002: typing dictation at least 250 battute/min for 5 minutes, shorthand separate; practice benchmark 250 battute/min Italian, verify current bando",
  "spain-administrativo-servicios-generales":
    "Astillero local bases: 10-minute copy at 270 pulsaciones/min, 270 without faults to pass; practice benchmark 270 pulsaciones/min Spanish, verify your exact convocatoria",
  "brazil-oficial-promotoria-mpsp":
    "MP-SP 2022 edital format about 1800 caracteres in 11 minutes, about 164 caracteres/min pace, no minimum speed fixed; practice benchmark Portuguese at that pace, verify current edital",
  "japan-chat-operator":
    "advert-set chat operator work, about 100 Japanese characters/min touch typing checked at interview; practice benchmark Japanese spaced phrases at that pace",
  "korea-data-entry-clerk":
    "advert-preferred Hangul/English 200 keystrokes/min for data entry clerks, not mandatory; practice benchmark Korean at that level",
  "indonesia-data-entry-specialist":
    "advert-set data entry specialist 50 WPM at 90 percent accuracy, no CPNS national standard; practice benchmark 50 WPM Bahasa Indonesia",
  "indonesia-billing-customer-service":
    "advert-set billing and customer service at least 40 WPM, no national standard; practice benchmark 40 WPM Bahasa Indonesia",
  "vietnam-data-entry-operator":
    "advert-set BPO data entry, English typing above 28 WPM with entry test, not Vietnamese speed and no national standard; practice benchmark 28 WPM English",
  "vietnam-health-records-data-entry":
    "advert-set health records data entry 50-60 words/min, no national standard; practice benchmark 50 WPM Vietnamese with Telex",
  "kenya-hansard-reporter":
    "Kisumu County Assembly advert Hansard Reporter III Typing II 30 WPM plus Audio Typing I and II; practice benchmark 30 WPM English copy, audio separate",
  "kenya-judiciary-qa-transcriber":
    "programme advert minimum typing speed at least 30 WPM for judiciary transcript QA, not a permanent cadre standard; practice benchmark 30 WPM English copy",
  "nigeria-data-entry-officer":
    "advert-set data entry officer at least 40 WPM with high accuracy, no national standard; practice benchmark 40 WPM English",
  "nigeria-waec-typewriting":
    "WAEC WASSCE Typewriting syllabus document production at 40 WPM with a 5-minute speed and accuracy test; practice benchmark 40 WPM English",
  "ghana-court-recorder":
    "Judicial Service advert court recorder typing speed 50 WPM, advert-set; practice benchmark 50 WPM English copy",
  "ghana-us-embassy-admin-assistant":
    "U.S. Embassy Accra vacancy able to type 40 WPM, employer-set not a Ghana national standard; practice benchmark 40 WPM English"
};

export function buildExamSeoDescription(examId: ExamId): string {
  const exam = EXAMS_DATA[examId] || EXAMS_DATA.cpct;
  if (exam.id === 'cpct') {
    return `Complete MP CPCT exam pattern, 15-minute English (30 NWPM) & Hindi Mangal (20 NWPM) qualifying speeds, official NWPM formula and language-wise scaled score brackets (50-100%), and syllabus overview on ${SITE_NAME}.`;
  }
  const nativeLabels = getExamNativeLabels(exam);
  const speedParts: string[] = [];
  if (exam.qualifyingEnglishWpm) speedParts.push(nativeLabels.benchmark ?? `${nativeLabels.primaryLanguage} ${exam.qualifyingEnglishWpm} WPM`);
  if (exam.qualifyingHindiWpm) speedParts.push(`${nativeLabels.devanagariLanguage ?? 'Hindi'} ${exam.qualifyingHindiWpm} WPM`);
  const speedSummary =
    exam.id === 'japan-nihongo-wapro-kentei'
      ? 'Grade 2 standard 500 Japanese characters in 10 minutes'
      : exam.id === 'japan-bunsho-nyuryoku-speed'
        ? 'Grade 2 standard 600 net Japanese characters in 10 minutes'
        : exam.id === 'korea-word-processor'
          ? '350 keystrokes a minute (타수) Korean practice benchmark, no published official cutoff'
          : exam.id === 'korea-itq-hangul'
            ? '400 keystrokes a minute (타수) Korean practice benchmark, no published official cutoff'
            : exam.id === 'indonesia-cpns-admin'
              ? '35 WPM Bahasa Indonesia practice benchmark, no single national typing exam'
              : exam.id === 'indonesia-court-transcriber'
                ? '350 characters a minute evidence (about 70 WPM) Bahasa Indonesia practice benchmark'
              : exam.id === 'thailand-clerical-officer'
                ? 'Thai 25 and English 25 net words a minute published announcement example'
                : exam.id === 'thailand-meeting-report-officer'
                  ? 'Thai 35 and English 25 net words a minute published announcement example'
                  : exam.id === 'vietnam-van-thu-hanh-chinh'
                    ? '40 WPM Vietnamese practice benchmark, no verified national typing cutoff'
                    : exam.id === 'vietnam-thu-ky-y-khoa'
                      ? '50 WPM Vietnamese practice benchmark, employer-set thư ký standard'
        : speedParts.length > 0
          ? speedParts.join(' & ')
          : `${exam.durationMinutes}-minute skill test`;
  // Keep the meta description inside SERP display length; the full
  // benchmark honesty notes (EXAM_SEO_ERROR_SUMMARY) stay on the page body.
  void EXAM_SEO_ERROR_SUMMARY;
  const countryContext = exam.category === 'international' ? ` in ${exam.state}` : '';
  const languageContext =
    exam.category === 'international' ? ` ${nativeLabels.primaryLanguage} passages,` : '';
  return `Free ${exam.name} typing mock test (${exam.durationMinutes} min)${countryContext}: ${speedSummary}.${languageContext} Exam-pattern scoring, no login — ${SITE_NAME}.`;
}


/** Country SEO page (/country/<slug>): one page per country listing
 * every typing exam profile of that country, so "Nepal typing test"
 * style searches land on a page that lists the real exams. */
export function buildCountrySeoTitle(country: GlobalCountry): string {
  const exams = examsForCountryAll(country, Object.values(EXAMS_DATA));
  return `${country.name} Typing Tests — ${exams.length} Govt Exam Simulators | ${TITLE_BRAND}`;
}

export function buildCountrySeoDescription(country: GlobalCountry): string {
  const exams = examsForCountryAll(country, Object.values(EXAMS_DATA));
  const names = exams.slice(0, 3).map((exam) => exam.name).join(', ');
  const more = exams.length > 3 ? ` and ${exams.length - 3} more` : '';
  return `Free ${country.name} government typing tests for ${exams.length} exams: ${names}${more}. Timers, speed benchmarks and scoring, no login — ${SITE_NAME}.`;
}

export function buildCountriesSeoTitle(): string {
  return `Typing Tests by Country — India + ${INTERNATIONAL_COUNTRIES} Countries | ${TITLE_BRAND}`;
}

export function buildCountriesSeoDescription(): string {
  const total = Object.keys(EXAMS_DATA).length;
  return `Choose your country and practice its government typing exams free: India plus ${INTERNATIONAL_COUNTRIES} international countries, ${total} exam simulators with exam-pattern timers, speed benchmarks and scoring, no login needed on ${SITE_NAME}.`;
}

export function getAllPublicSeoRoutes(): PublicSeoRoute[] {
  const examRoutes: PublicSeoRoute[] = Object.values(EXAMS_DATA).map((exam) => {
    const isCpctDetail = exam.id === 'cpct';
    return {
      path: `/exam/${exam.id}`,
      ...(isCpctDetail ? { canonicalPath: '/mp-cpct-typing-test', excludeFromSitemap: true } : {}),
      page: 'exam-detail',
      examId: exam.id,
      title: buildExamSeoTitle(exam.id),
      description: buildExamSeoDescription(exam.id),
      h1: isCpctDetail ? 'MP CPCT Exam Pattern, Syllabus & Scoring Rules' : `${exam.name} Typing Test`,
      summary: exam.overview,
      changefreq: 'weekly',
      priority: exam.id === 'cpct' || exam.id === 'ssc-chsl' || exam.id === 'ssc-cgl-dest' || exam.id === 'rrb-ntpc' ? '0.90' : '0.85',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Govt Exams', path: '/exams' },
        { label: isCpctDetail ? 'MP CPCT Exam Pattern' : exam.name, path: `/exam/${exam.id}` }
      ]
    };
  });

  const blogRoutes: PublicSeoRoute[] = BLOG_POSTS.map((post) => ({
    path: `/blog/${post.slug}`,
    page: 'blog-post',
    blogSlug: post.slug,
    title: `${post.title} | ${TITLE_BRAND}`,
    description: post.summary,
    h1: post.title,
    summary: post.summary,
    changefreq: 'monthly',
    priority: '0.70',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Preparation Guides', path: '/blog' },
      { label: post.title, path: `/blog/${post.slug}` }
    ],
    isArticle: true,
    publishedDate: post.date,
    author: post.author
  }));

  const countriesRoute: PublicSeoRoute = {
    path: '/countries',
    page: 'countries',
    title: buildCountriesSeoTitle(),
    description: buildCountriesSeoDescription(),
    h1: 'Typing Tests by Country',
    summary: buildCountriesSeoDescription(),
    changefreq: 'weekly',
    priority: '0.90',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Countries', path: '/countries' }
    ]
  };

  const countryRoutes: PublicSeoRoute[] = ALL_COUNTRIES.map((country) => {
    const exams = examsForCountryAll(country, Object.values(EXAMS_DATA));
    return {
      path: countryPath(country),
      page: 'country' as const,
      countrySlug: countryPath(country).slice('/country/'.length),
      title: buildCountrySeoTitle(country),
      description: buildCountrySeoDescription(country),
      h1: `${country.name} Typing Tests`,
      summary: buildCountrySeoDescription(country),
      changefreq: 'weekly' as const,
      priority: country.name === 'India' ? '0.92' : '0.88',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Countries', path: '/countries' },
        { label: `${country.name} Typing Tests`, path: countryPath(country) }
      ]
    };
  });

  return [...STATIC_PUBLIC_ROUTES, countriesRoute, ...countryRoutes, ...examRoutes, ...blogRoutes];
}

export const VALID_STATIC_PATHS = new Set<string>([
  '/',
  '/index.html',
  '/typing-test',
  '/typing-speed-test',
  '/speed-test',
  '/custom-typing-test',
  '/daily-challenge',
  '/passages',
  '/practice',
  '/mock-tests',
  '/english-typing-test',
  '/english-typing',
  '/hindi-typing-test',
  '/hindi-typing',
  '/remington-gail-hindi-typing',
  '/remington-cbi-hindi-typing',
  '/inscript-hindi-typing',
  '/hindi-font-converter',
  '/wpm-calculator',
  '/learn-touch-typing',
  '/touch-typing',
  '/lessons',
  '/efficiency-test',
  '/mp-cpct-typing-test',
  '/cpct',
  '/cpct-portal',
  '/exams',
  '/seo-page',
  '/countries',
  '/dashboard',
  '/leaderboard',
  '/pricing',
  '/referrals',
  '/blog',
  '/admin',
  '/about',
  '/contact',
  '/privacy-policy',
  '/privacy',
  '/terms-and-conditions',
  '/terms',
  '/disclaimer',
  '/login'
]);

/**
 * Determines whether a request pathname matches a real application route
 * (public or authenticated). Any path returning `false` MUST return HTTP 404 from the server.
 */
export function isKnownSpaPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (VALID_STATIC_PATHS.has(clean)) return true;

  if (clean.startsWith('/exam/')) {
    const rawId = clean.slice('/exam/'.length);
    return VALID_EXAM_IDS.has(rawId);
  }

  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length);
    return Boolean(slug && VALID_BLOG_SLUGS.has(slug));
  }

  if (clean.startsWith('/country/')) {
    const slug = clean.slice('/country/'.length);
    return Boolean(slug && countryBySlug(slug));
  }

  return false;
}
