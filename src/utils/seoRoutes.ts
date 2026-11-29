import { ActivePage, ExamId } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { BLOG_POSTS } from '../data/blogs';
import { SITE_NAME, SITE_DEFAULT_DESCRIPTION } from '../config/siteConfig';

export interface BreadcrumbNode {
  label: string;
  path: string;
}

export interface PublicSeoRoute {
  path: string;
  page: ActivePage;
  examId?: ExamId;
  blogSlug?: string;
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

const STATIC_PUBLIC_ROUTES: PublicSeoRoute[] = [
  {
    path: '/',
    page: 'home',
    title: `${SITE_NAME} — Free Hindi & English Exam Typing Practice Platform`,
    description: SITE_DEFAULT_DESCRIPTION,
    h1: 'Improve Your Typing Speed. Prepare for Your Exam.',
    summary:
      'Free online typing practice in English (QWERTY) and Hindi (Mangal Unicode — Remington GAIL & InScript) with official exam timers, mistake evaluation, and progressive touch-typing lessons.',
    changefreq: 'daily',
    priority: '1.0',
    breadcrumbs: [{ label: 'Home', path: '/' }]
  },
  {
    path: '/typing-test',
    page: 'typing-test',
    title: `Online Typing Test Simulator (TCS Exam Interface) | ${SITE_NAME}`,
    description:
      'Practice realistic English and Hindi typing mock tests with 1 to 15 minute timers, Net WPM, Gross WPM, KDPH, and Full & Half mistake breakdown.',
    h1: 'Online Government Exam Typing Test Simulator',
    summary: 'Authentic exam-interface typing practice with official evaluation modes and real-time accuracy diagnostics.',
    changefreq: 'daily',
    priority: '0.95',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Typing Test', path: '/typing-test' }
    ]
  },
  {
    path: '/mp-cpct-typing-test',
    page: 'cpct',
    title: `MP CPCT Typing Test Simulator (English 30 WPM & Hindi 20 WPM) | ${SITE_NAME}`,
    description:
      'Authentic MP CPCT typing test practice with 15-minute English and Hindi Mangal (Remington GAIL & InScript) simulation and MAP_IT proficiency evaluation.',
    h1: 'MP CPCT Typing Portal',
    summary: 'Complete MP CPCT exam simulation with 15-minute English (30 WPM) and Hindi Mangal (20 WPM, Remington GAIL & InScript) proficiency benchmarks.',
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
    title: `English Typing Test (SSC DEST & TCS Pattern) | ${SITE_NAME}`,
    description:
      'Practice online English typing tests with 1, 3, 5, 10, and 15-minute timers, real-time Gross & Net WPM, and SSC CGL/CHSL DEST 2,000 key-depression evaluation.',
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
    title: `Hindi Typing Test — Mangal InScript & Remington GAIL | ${SITE_NAME}`,
    description:
      'Free online Hindi Unicode typing test in Mangal font supporting both Remington GAIL and InScript keyboard layouts for MP CPCT, UPSSSC, High Court, and BSSC.',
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
    path: '/learn-touch-typing',
    page: 'touch-typing',
    title: `Learn Touch Typing Course (Home Row to 50 WPM) | ${SITE_NAME}`,
    description:
      'Step-by-step interactive touch typing course in English and Hindi with finger-zone guidance, home-row drills, and progressive WPM mastery benchmarks.',
    h1: 'Learn Touch Typing — Structured 10-Finger Course',
    summary: 'Master home row, top row, bottom row, numbers, and full-speed passages with visual finger coaching across 92 progressive lessons.',
    changefreq: 'weekly',
    priority: '0.90',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Learn Touch Typing', path: '/learn-touch-typing' }
    ]
  },
  {
    path: '/exams',
    page: 'exams',
    title: `Government Exam Typing Tests — SSC, RRB NTPC, CPCT & High Court | ${SITE_NAME}`,
    description:
      'Select your target Indian government typing exam: MP CPCT, SSC CHSL, SSC CGL DEST, RRB NTPC, Patna High Court, Supreme Court JCA, UPSSSC, BSSC, and DSSSB.',
    h1: 'Government Typing Exam Simulators',
    summary: 'Explore official speed requirements, error rules, and dedicated mock test simulators for every major Indian clerical typing exam.',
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
    title: `Live Aspirant Typing Leaderboard | ${SITE_NAME}`,
    description:
      'Compare your verified Net WPM and accuracy percentage with fellow government exam aspirants across India.',
    h1: 'Aspirants Leaderboard',
    summary: 'Track top server-verified typing speeds and accuracy percentages across English and Hindi government exam mock tests.',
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
    title: `Practice Plans & Free Access | ${SITE_NAME}`,
    description:
      'Access free English and Hindi typing practice tests, government exam simulators, and structured touch-typing lessons on Typing Wallah.',
    h1: 'Practice Plans for Every Aspirant',
    summary: 'All core English & Hindi typing practice tests, exam simulators, and touch-typing lessons are currently open for free practice while premium subscription plans are being finalized.',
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
    title: `Typing Exam Preparation Guides & Articles | ${SITE_NAME}`,
    description:
      'Read practical guides on SSC DEST mistake calculation, Mangal Remington GAIL vs. InScript keyboard selection, and increasing typing speed to 50+ WPM.',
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
    title: `About ${SITE_NAME} — Practice Smart. Type Fast. Crack Your Exam.`,
    description:
      'Learn how Typing Wallah helps Indian government exam aspirants prepare for SSC, RRB, CPCT, and state clerical typing skill tests.',
    h1: 'About Typing Wallah',
    summary: 'Typing Wallah is an independent online typing practice and test preparation platform built for Indian competitive examination candidates preparing for government computer skill tests.',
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
    title: `Contact Support | ${SITE_NAME}`,
    description: 'Get in touch with the Typing Wallah team for passage requests, bug reports, or support.',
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
    title: `Privacy Policy | ${SITE_NAME}`,
    description: 'Read how Typing Wallah protects your typing history, privacy, and account data.',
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
    title: `Terms & Conditions | ${SITE_NAME}`,
    description: 'Terms of service and acceptable use guidelines for the Typing Wallah typing simulator.',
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
    title: `Legal Disclaimer & Non-Affiliation Notice | ${SITE_NAME}`,
    description:
      'Typing Wallah is an independent educational platform and is not affiliated with any government agency or recruitment board.',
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
    title: `Admin Control Plane | ${SITE_NAME}`,
    description: 'Restricted platform administration area for verified Typing Wallah administrators.',
    h1: 'Admin Authorization Required'
  },
  {
    path: '/dashboard',
    title: `Candidate Dashboard | ${SITE_NAME}`,
    description: 'Personal typing performance analytics and exam readiness dashboard.',
    h1: 'Candidate Dashboard'
  },
  {
    path: '/referrals',
    title: `Invite Fellow Exam Aspirants | ${SITE_NAME}`,
    description: 'Manage your personal Typing Wallah invite code and referral links.',
    h1: 'Invite Fellow Exam Aspirants'
  },
  {
    path: '/practice',
    title: `Practice Mode Typing Session | ${SITE_NAME}`,
    description: 'Interactive English and Hindi typing practice session on Typing Wallah.',
    h1: 'Typing Practice Session'
  },
  {
    path: '/mock-tests',
    title: `Exam Mode Mock Test Session | ${SITE_NAME}`,
    description: 'Timed government exam typing simulation session on Typing Wallah.',
    h1: 'Official Exam Mock Test Session'
  }
];

export function getAllPublicSeoRoutes(): PublicSeoRoute[] {
  const examRoutes: PublicSeoRoute[] = Object.values(EXAMS_DATA).map((exam) => ({
    path: `/exam/${exam.id}`,
    page: 'exam-detail',
    examId: exam.id,
    title: `${exam.name} Typing Test (${exam.fullName}) | ${SITE_NAME}`,
    description: `${exam.overview} Practice ${exam.durationMinutes}-minute mock tests with official evaluation rules.`,
    h1: `${exam.name} Typing Test`,
    summary: exam.overview,
    changefreq: 'weekly',
    priority: exam.id === 'cpct' || exam.id === 'ssc-chsl' || exam.id === 'ssc-cgl-dest' || exam.id === 'rrb-ntpc' ? '0.90' : '0.85',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Govt Exams', path: '/exams' },
      { label: exam.name, path: `/exam/${exam.id}` }
    ]
  }));

  const blogRoutes: PublicSeoRoute[] = BLOG_POSTS.map((post) => ({
    path: `/blog/${post.slug}`,
    page: 'blog-post',
    blogSlug: post.slug,
    title: `${post.title} | ${SITE_NAME} Guides`,
    description: post.summary,
    h1: post.title,
    summary: post.summary,
    changefreq: 'monthly',
    priority: '0.70',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Guides', path: '/blog' },
      { label: post.title, path: `/blog/${post.slug}` }
    ],
    isArticle: true,
    publishedDate: post.date,
    author: post.author
  }));

  return [...STATIC_PUBLIC_ROUTES, ...examRoutes, ...blogRoutes];
}

export const VALID_STATIC_PATHS = new Set<string>([
  '/',
  '/index.html',
  '/typing-test',
  '/practice',
  '/mock-tests',
  '/english-typing-test',
  '/english-typing',
  '/hindi-typing-test',
  '/hindi-typing',
  '/learn-touch-typing',
  '/touch-typing',
  '/mp-cpct-typing-test',
  '/cpct',
  '/cpct-portal',
  '/exams',
  '/seo-page',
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
  '/disclaimer'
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

  return false;
}
