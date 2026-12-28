import { ActivePage, BlogPost, ExamId } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { BLOG_POSTS } from '../data/blogs';
import {
  getSiteBaseUrl,
  SITE_BASE_URL,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_OG_IMAGE_ALT,
  SITE_OG_IMAGE_HEIGHT,
  SITE_OG_IMAGE_PATH,
  SITE_OG_IMAGE_WIDTH
} from '../config/siteConfig';
import { BreadcrumbNode, buildCountriesSeoDescription, buildCountriesSeoTitle, buildCountrySeoDescription, buildCountrySeoTitle, buildExamSeoDescription, buildExamSeoTitle, TITLE_BRAND } from './seoRoutes';
import { countryBySlug } from '../data/globalCountries';
import { buildSeoJsonLdPayload } from './seoSchema';

export { SITE_BASE_URL };

export interface RouteParseResult {
  page: ActivePage;
  examId?: ExamId;
  blogSlug?: string;
  countrySlug?: string;
  openAuthModal?: boolean;
}

const VALID_EXAM_IDS = new Set<string>(Object.keys(EXAMS_DATA));
const VALID_BLOG_SLUGS = new Set<string>(BLOG_POSTS.map((post) => post.slug));

const PRIVATE_NOINDEX_PAGES = new Set<ActivePage>([
  'admin',
  'dashboard',
  'referrals',
  'practice',
  'mock-tests',
  '404'
]);

/**
 * Convert an ActivePage (+ optional examId / blogPost) into a clean URL pathname.
 */
export function getPathForRoute(
  page: ActivePage,
  examId?: ExamId,
  blogPost?: BlogPost | null,
  countrySlug?: string
): string {
  switch (page) {
    case 'home':
      return '/';
    case 'typing-test':
      return '/typing-test';
    case 'custom-typing-test':
      return '/custom-typing-test';
    case 'daily-challenge':
      return '/daily-challenge';
    case 'passages':
      return '/passages';
    case 'practice':
      return '/practice';
    case 'mock-tests':
      return '/mock-tests';
    case 'english-typing':
      return '/english-typing-test';
    case 'hindi-typing':
      return '/hindi-typing-test';
    case 'remington-gail-typing':
      return '/remington-gail-hindi-typing';
    case 'remington-cbi-typing':
      return '/remington-cbi-hindi-typing';
    case 'inscript-typing':
      return '/inscript-hindi-typing';
    case 'touch-typing':
      return '/learn-touch-typing';
    case 'lessons':
      return '/lessons';
    case 'efficiency-test':
      return '/efficiency-test';
    case 'font-converter':
      return '/hindi-font-converter';
    case 'wpm-calculator':
      return '/wpm-calculator';
    case 'pdf-library':
      return '/free-typing-pdfs';
    case 'cpct':
    case 'cpct-portal':
      return '/mp-cpct-typing-test';
    case 'exams':
    case 'seo-page':
      return '/exams';
    case 'exam-detail':
      return `/exam/${examId || 'cpct'}`;
    case 'countries':
      return '/countries';
    case 'country':
      return `/country/${countrySlug || 'india'}`;
    case 'dashboard':
      return '/dashboard';
    case 'leaderboard':
      return '/leaderboard';
    case 'pricing':
      return '/pricing';
    case 'referrals':
      return '/referrals';
    case 'blog':
      return '/blog';
    case 'blog-post':
      return blogPost?.slug ? `/blog/${blogPost.slug}` : '/blog';
    case 'admin':
      return '/admin';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'privacy':
      return '/privacy-policy';
    case 'terms':
      return '/terms-and-conditions';
    case 'disclaimer':
      return '/disclaimer';
    case '404':
    default:
      return '/404';
  }
}

/**
 * Parse a browser pathname into an ActivePage route state.
 */
export function parseRouteFromPath(pathname: string): RouteParseResult {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/' || clean === '/index.html') return { page: 'home' };
  if (clean === '/login') return { page: 'home', openAuthModal: true };
  if (clean === '/typing-test') return { page: 'typing-test' };
  if (clean === '/custom-typing-test') return { page: 'custom-typing-test' };
  if (clean === '/daily-challenge') return { page: 'daily-challenge' };
  if (clean === '/passages') return { page: 'passages' };
  if (clean === '/free-typing-pdfs') return { page: 'pdf-library' };
  if (clean === '/practice') return { page: 'practice' };
  if (clean === '/mock-tests') return { page: 'mock-tests' };
  if (clean === '/english-typing-test' || clean === '/english-typing') return { page: 'english-typing' };
  if (clean === '/hindi-typing-test' || clean === '/hindi-typing') return { page: 'hindi-typing' };
  if (clean === '/remington-gail-hindi-typing') return { page: 'remington-gail-typing' };
  if (clean === '/remington-cbi-hindi-typing') return { page: 'remington-cbi-typing' };
  if (clean === '/inscript-hindi-typing') return { page: 'inscript-typing' };
  if (clean === '/learn-touch-typing' || clean === '/touch-typing') return { page: 'touch-typing' };
  if (clean === '/lessons') return { page: 'lessons' };
  if (clean === '/efficiency-test') return { page: 'efficiency-test' };
  if (clean === '/hindi-font-converter' || clean === '/font-converter') return { page: 'font-converter' };
  if (clean === '/wpm-calculator' || clean === '/typing-calculator') return { page: 'wpm-calculator' };
  if (clean === '/mp-cpct-typing-test' || clean === '/cpct' || clean === '/cpct-portal') return { page: 'cpct' };
  if (clean === '/exams' || clean === '/seo-page') return { page: 'exams' };
  if (clean === '/countries') return { page: 'countries' };
  if (clean === '/dashboard') return { page: 'dashboard' };
  if (clean === '/leaderboard') return { page: 'leaderboard' };
  if (clean === '/pricing') return { page: 'pricing' };
  if (clean === '/referrals') return { page: 'referrals' };
  if (clean === '/blog') return { page: 'blog' };
  if (clean === '/admin') return { page: 'admin' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/privacy-policy' || clean === '/privacy') return { page: 'privacy' };
  if (clean === '/terms-and-conditions' || clean === '/terms') return { page: 'terms' };
  if (clean === '/disclaimer') return { page: 'disclaimer' };

  if (clean.startsWith('/exam/')) {
    const rawId = clean.slice('/exam/'.length);
    if (VALID_EXAM_IDS.has(rawId)) {
      return { page: 'exam-detail', examId: rawId as ExamId };
    }
    return { page: '404' };
  }

  if (clean.startsWith('/country/')) {
    const slug = clean.slice('/country/'.length);
    if (slug && countryBySlug(slug)) {
      return { page: 'country', countrySlug: slug };
    }
    return { page: '404' };
  }

  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length);
    if (slug && VALID_BLOG_SLUGS.has(slug)) {
      return { page: 'blog-post', blogSlug: slug };
    }
    return { page: '404' };
  }

  return { page: '404' };
}

function setMetaTag(selector: string, attrName: string, attrValue: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function getBreadcrumbsForRoute(
  page: ActivePage,
  examId?: ExamId,
  blogPost?: BlogPost | null,
  countrySlug?: string
): BreadcrumbNode[] {
  const home: BreadcrumbNode = { label: 'Home', path: '/' };
  switch (page) {
    case 'home':
      return [home];
    case 'typing-test':
      return [home, { label: 'Typing Test', path: '/typing-test' }];
    case 'custom-typing-test':
      return [home, { label: 'Custom Typing Test', path: '/custom-typing-test' }];
    case 'daily-challenge':
      return [home, { label: 'Daily Challenge', path: '/daily-challenge' }];
    case 'passages':
      return [home, { label: 'Passage Library', path: '/passages' }];
    case 'pdf-library':
      return [home, { label: 'Free Typing PDFs', path: '/free-typing-pdfs' }];
    case 'exam-detail': {
      const exam = examId ? EXAMS_DATA[examId] : EXAMS_DATA.cpct;
      return [home, { label: 'Govt Exams', path: '/exams' }, { label: exam?.name || 'Exam', path: getPathForRoute(page, examId) }];
    }
    case 'cpct':
    case 'cpct-portal':
      return [home, { label: 'Govt Exams', path: '/exams' }, { label: 'MP CPCT Typing Test', path: '/mp-cpct-typing-test' }];
    case 'blog-post':
      return [
        home,
        { label: 'Preparation Guides', path: '/blog' },
        { label: blogPost?.title || 'Article', path: getPathForRoute(page, examId, blogPost) }
      ];
    case 'english-typing':
      return [home, { label: 'English Typing Test', path: '/english-typing-test' }];
    case 'hindi-typing':
      return [home, { label: 'Hindi Typing Test', path: '/hindi-typing-test' }];
    case 'remington-gail-typing':
      return [home, { label: 'Hindi Typing Test', path: '/hindi-typing-test' }, { label: 'Remington GAIL', path: '/remington-gail-hindi-typing' }];
    case 'remington-cbi-typing':
      return [home, { label: 'Hindi Typing Test', path: '/hindi-typing-test' }, { label: 'Remington CBI', path: '/remington-cbi-hindi-typing' }];
    case 'inscript-typing':
      return [home, { label: 'Hindi Typing Test', path: '/hindi-typing-test' }, { label: 'InScript', path: '/inscript-hindi-typing' }];
    case 'touch-typing':
      return [home, { label: 'Learn Touch Typing', path: '/learn-touch-typing' }];
    case 'lessons':
      return [home, { label: 'Typing Lessons', path: '/lessons' }];
    case 'efficiency-test':
      return [home, { label: 'Efficiency Test', path: '/efficiency-test' }];
    case 'font-converter':
      return [home, { label: 'Hindi Font Converter', path: '/hindi-font-converter' }];
    case 'wpm-calculator':
      return [home, { label: 'WPM Calculator', path: '/wpm-calculator' }];
    case 'exams':
    case 'seo-page':
      return [home, { label: 'Govt Exams', path: '/exams' }];
    case 'countries':
      return [home, { label: 'Countries', path: '/countries' }];
    case 'country': {
      const country = countryBySlug(countrySlug || 'india');
      return [
        home,
        { label: 'Countries', path: '/countries' },
        { label: `${country?.name || 'Country'} Typing Tests`, path: getPathForRoute(page, examId, blogPost, countrySlug) }
      ];
    }
    case 'leaderboard':
      return [home, { label: 'Leaderboard', path: '/leaderboard' }];
    case 'pricing':
      return [home, { label: 'Plans & Pricing', path: '/pricing' }];
    case 'blog':
      return [home, { label: 'Preparation Guides', path: '/blog' }];
    case 'about':
      return [home, { label: 'About Us', path: '/about' }];
    case 'contact':
      return [home, { label: 'Contact', path: '/contact' }];
    case 'privacy':
      return [home, { label: 'Privacy Policy', path: '/privacy-policy' }];
    case 'terms':
      return [home, { label: 'Terms & Conditions', path: '/terms-and-conditions' }];
    case 'disclaimer':
      return [home, { label: 'Disclaimer', path: '/disclaimer' }];
    default:
      return [home];
  }
}

export interface PageSeoMetadata {
  title: string;
  description: string;
  robots: 'index, follow' | 'noindex, nofollow';
  canonicalPath: string;
}

export function getPageSeoMetadata(
  page: ActivePage,
  examId?: ExamId,
  blogPost?: BlogPost | null,
  countrySlug?: string
): PageSeoMetadata {
  let title = `Free Typing Test for Government Exams Worldwide | ${TITLE_BRAND}`;
  let description = SITE_DEFAULT_DESCRIPTION;

  switch (page) {
    case 'typing-test':
      title = `Free Online Typing Test — Government Exam Practice Worldwide | ${TITLE_BRAND}`;
      description =
        'Free typing tests for government exams in India and 40+ countries worldwide — English, Hindi Mangal (Remington GAIL, InScript, Kruti Dev) and native-language practice. 1–15 min timers, live Net WPM, accuracy and mistake breakdown, no sign-up needed.';
      break;
    case 'custom-typing-test':
      title = `Custom Typing Test — Paste Your Own Hindi & English Passage | ${TITLE_BRAND}`;
      description =
        'Practice typing on your own Hindi (Mangal Unicode — Remington GAIL, Remington CBI & InScript) or English text. Save up to 20 private passages in your browser with zero server upload.';
      break;
    case 'daily-challenge':
      title = `Daily Typing Challenge — Free Passage & Streak Practice | ${TITLE_BRAND}`;
      description =
        'Take today\'s 5-minute Hindi (Mangal Remington GAIL, CBI & InScript) or English typing challenge. Build your daily streak, track speed & accuracy, with zero server sync.';
      break;
    case 'passages':
      title = `Exam Typing Passage Library — Free Practice Passages | ${TITLE_BRAND}`;
      description =
        'Browse and practice curated Hindi (Mangal Unicode) and English typing passages for SSC, MP CPCT, RRB, and High Court exams with 1 to 15-minute timers.';
      break;
    case 'pdf-library':
      title = `Free Typing PDFs \u2014 CPCT Hindi & English Practice Passages | ${TITLE_BRAND}`;
      description =
        'Download free CPCT Hindi (Mangal) and English typing practice passage PDFs, keyboard practice chart and 30-day typing plan. No login needed - share with your study group.';
      break;
    case 'practice':
      title = `Practice Mode Typing Session | ${TITLE_BRAND}`;
      description = 'Interactive English and Hindi typing practice session on Typing Wallah.';
      break;
    case 'mock-tests':
      title = `Exam Mode Mock Test Session | ${TITLE_BRAND}`;
      description = 'Timed government exam typing simulation session on Typing Wallah.';
      break;
    case 'english-typing':
      title = `English Typing Test (SSC DEST & Exam Pattern) | ${TITLE_BRAND}`;
      description =
        'Free online English typing test with 1 to 15-minute timers, real-time Gross & Net WPM, KDPH, and SSC CHSL/CGL DEST mistake evaluation.';
      break;
    case 'hindi-typing':
      title = `Hindi Typing Test — Mangal InScript & Remington GAIL | ${TITLE_BRAND}`;
      description =
        'Free online Hindi typing test — Mangal Unicode Remington GAIL & InScript, plus Kruti Dev 010 layout with Unicode output, for MP CPCT, UPSSSC, High Court, and BSSC.';
      break;
    case 'remington-gail-typing':
      title = `Remington GAIL Hindi Typing Test (Mangal Unicode) | ${TITLE_BRAND}`;
      description =
        'Practice verified Mangal Unicode Remington GAIL Hindi typing with visual pre-consonant chhoti-i (f + consonant) order for MP CPCT, SSC, BSSC, and High Court exams.';
      break;
    case 'remington-cbi-typing':
      title = `Remington CBI Hindi Typing Test (Mangal Unicode) | ${TITLE_BRAND}`;
      description =
        'Practice verified Mangal Unicode Remington CBI Hindi typing with strict logical order (consonant then ि) for UPSSSC, SSC, and Central/State typing exams.';
      break;
    case 'inscript-typing':
      title = `InScript Hindi Typing Test (BIS IS 13194 Mangal) | ${TITLE_BRAND}`;
      description =
        'Practice the official BIS IS 13194 InScript Hindi keyboard layout in Mangal Unicode directly in your browser for MP CPCT, RRB NTPC, SSC, and UPSSSC exams.';
      break;
    case 'touch-typing':
      title = `Learn Touch Typing Course (92 Guided Lessons) | ${TITLE_BRAND}`;
      description =
        'Step-by-step 10-finger touch typing course across 11 levels and 92 lessons with home-row drills, visual hand guides, and Hindi/English practice.';
      break;
    case 'lessons':
      title = `92 Touch Typing Lessons by Level (Complete Curriculum) | ${TITLE_BRAND}`;
      description =
        'Browse all 92 touch typing lessons organized across 11 progressive levels from Home Row to 50 WPM government exam preparation. All 92 lessons are free right now with sequential unlocking.';
      break;
    case 'efficiency-test':
      title = `MS Word & MS Excel Efficiency Test Simulator | ${TITLE_BRAND}`;
      description =
        'Practice government exam MS Word formatting and MS Excel formula efficiency papers in Practice and Exam modes with task-wise automated marking.';
      break;
    case 'font-converter':
      title = `Kruti Dev 010 to Mangal Unicode Font Converter | ${TITLE_BRAND}`;
      description =
        'Free online bidirectional Hindi font converter between Kruti Dev 010 / DevLys 010 and Mangal Unicode. 100% private in browser with zero server upload.';
      break;
    case 'wpm-calculator':
      title = `Typing Speed (WPM) & KDPH Calculator — Official Exam Scoring | ${TITLE_BRAND}`;
      description =
        'Calculate Gross WPM, Net WPM, Key Depressions Per Hour (KDPH), and error percentage for SSC CHSL, CGL DEST, MP CPCT, and RRB NTPC with full/half mistake deductions.';
      break;
    case 'cpct':
    case 'cpct-portal':
      title = `MP CPCT Typing Test Jan 2027 — Free Mock Test & Practice | ${TITLE_BRAND}`;
      description =
        'MP CPCT January 2027 (8-10 January 2027) typing test preparation with 15-minute English (30 WPM) and Hindi Mangal (20 WPM, Remington GAIL & InScript) practice and rules.';
      break;
    case 'exams':
    case 'seo-page':
      title = `Government Exam Typing Tests (142 Exam Simulators) | ${TITLE_BRAND}`;
      description =
        'Practice typing speed benchmarks and error rules for 15 Indian and 98 international government exam profiles including MP CPCT, SSC CHSL, Nepal Lok Sewa, Pakistan FPSC/PPSC, Bangladesh BPSC, USA Federal Clerk, Canada, UK NHS, Australia APS, Philippines Clerk / BPO, UAE Admin / Document Controller, Malaysia SPA Pembantu Tadbir, South Africa DPSA / OCJ Court Typist and Singapore Public Service Admin / Banking Operations and Ireland Public Service Clerical / HSE Medical & Legal Secretary and New Zealand Public Service Admin / Health Medical Secretary and Saudi Arabia Admin / Data Entry and Bilingual Secretary / Document Controller and Germany IHK Tastschreiben / Büromanagement and Justiz Schreibkraft and France Adjoint Administratif Bureautique and Greffier Secrétariat and Japan Nihongo Wapro Kentei and Bunsho Nyuryoku Speed and Korea Word Processor (워드프로세서) and ITQ Hangul and Indonesia CPNS Agency Admin and Court Transcriber and Italy Concorso Amministrativo and Assemblea Segreteria and Spain Cortes Generales and Auxiliar Administrativo and Brazil Concurso Administrativo and Escrivão de Polícia Civil and Thailand Clerical Officer and Meeting Report Officer and Vietnam Văn Thư Hành Chính Văn Phòng and Thư Ký Y Khoa and Kenya PSC Office Administrator and Secretary Copy Typist and Nigeria Confidential Secretary and Typist Secretariat Assistant and Ghana Civil Service Secretary and Typist Records Assistant and Egypt Admin Data Entry and Bilingual Secretary Executive Assistant.';
      break;
    case 'exam-detail': {
      const resolvedId = examId || 'cpct';
      title = buildExamSeoTitle(resolvedId);
      description = buildExamSeoDescription(resolvedId);
      break;
    }
    case 'countries':
      title = buildCountriesSeoTitle();
      description = buildCountriesSeoDescription();
      break;
    case 'country': {
      const country = countryBySlug(countrySlug || 'india');
      if (country) {
        title = buildCountrySeoTitle(country);
        description = buildCountrySeoDescription(country);
      }
      break;
    }
    case 'dashboard':
      title = `Candidate Dashboard | ${TITLE_BRAND}`;
      description = 'Personal typing performance analytics and exam readiness dashboard.';
      break;
    case 'leaderboard':
      title = `Aspirant Typing Leaderboard | ${TITLE_BRAND}`;
      description =
        'Track your completed Net WPM and accuracy scores across English and Hindi government exam typing tests on Typing Wallah.';
      break;
    case 'pricing':
      title = `Practice Plans & Free Access | ${TITLE_BRAND}`;
      description =
        'Access free typing tests for 136 government exam simulators across India and 41 international countries, plus 92 touch-typing lessons, with no payment required.';
      break;
    case 'referrals':
      title = `Invite Fellow Exam Aspirants | ${TITLE_BRAND}`;
      description = 'Manage your personal Typing Wallah invite code and referral links.';
      break;
    case 'blog':
      title = `Typing Exam Preparation Guides & Articles | ${TITLE_BRAND}`;
      description =
        'Actionable guides on SSC CGL DEST 2,000 key depressions, Mangal Remington GAIL vs. InScript Hindi layouts, MP CPCT scoring, and backspace rules.';
      break;
    case 'blog-post':
      if (blogPost) {
        title = `${blogPost.title} | ${TITLE_BRAND}`;
        description = blogPost.summary;
      }
      break;
    case 'admin':
      title = `Admin Control Plane | ${TITLE_BRAND}`;
      description = 'Restricted platform administration area for verified Typing Wallah administrators.';
      break;
    case 'about':
      title = `About Our Exam Typing Preparation Platform | ${TITLE_BRAND}`;
      description =
        'Learn how Typing Wallah helps Indian government exam aspirants prepare for SSC, RRB NTPC, MP CPCT, High Court, and state clerical typing tests.';
      break;
    case 'contact':
      title = `Support & Passage Requests Contact | ${TITLE_BRAND}`;
      description =
        'Reach the Typing Wallah team for government exam passage suggestions, Hindi/English keyboard bug reports, and platform support inquiries.';
      break;
    case 'privacy':
      title = `Privacy Policy & Data Protection | ${TITLE_BRAND}`;
      description =
        'Read how Typing Wallah keeps keystrokes inside browser memory, protects Supabase account data, and handles Google Analytics consent mode.';
      break;
    case 'terms':
      title = `Terms & Conditions of Use | ${TITLE_BRAND}`;
      description =
        'Review the Typing Wallah terms of service, fair leaderboard verification rules, acceptable use guidelines, and educational content policies.';
      break;
    case 'disclaimer':
      title = `Legal Disclaimer & Non-Affiliation Notice | ${TITLE_BRAND}`;
      description =
        'Typing Wallah is an independent educational typing practice platform not affiliated with SSC, RRB, MAP_IT, High Courts, or any government body.';
      break;
    case '404':
      title = `Page Not Found (404) | ${TITLE_BRAND}`;
      description = 'The requested page could not be found on Typing Wallah.';
      break;
    default:
      break;
  }

  const canonicalPath =
    page === 'exam-detail' && (examId || 'cpct') === 'cpct'
      ? '/mp-cpct-typing-test'
      : getPathForRoute(page, examId, blogPost, countrySlug);

  return {
    title,
    description,
    robots: PRIVATE_NOINDEX_PAGES.has(page) ? 'noindex, nofollow' : 'index, follow',
    canonicalPath
  };
}

/**
 * Dynamically update document title, meta description, canonical URL, Open Graph tags, and JSON-LD schema.
 */
export function updatePageSeo(
  page: ActivePage,
  examId?: ExamId,
  blogPost?: BlogPost | null,
  countrySlug?: string
) {
  const { title, description, robots, canonicalPath } = getPageSeoMetadata(page, examId, blogPost, countrySlug);
  const origin = getSiteBaseUrl();
  const canonicalUrl = `${origin}${canonicalPath === '/' ? '/' : canonicalPath}`;
  const ogImageUrl = `${origin}${SITE_OG_IMAGE_PATH}`;

  document.title = title;
  setMetaTag('meta[name="robots"]', 'name', 'robots', robots);
  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', SITE_NAME);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', page === 'blog-post' ? 'article' : 'website');
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  setMetaTag('meta[property="og:image:width"]', 'property', 'og:image:width', String(SITE_OG_IMAGE_WIDTH));
  setMetaTag('meta[property="og:image:height"]', 'property', 'og:image:height', String(SITE_OG_IMAGE_HEIGHT));
  setMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', SITE_OG_IMAGE_ALT);
  setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
  setMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', SITE_OG_IMAGE_ALT);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

  let canonicalLink = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  const scriptId = 'typing-wallah-jsonld';
  let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = scriptId;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }

  const breadcrumbs = getBreadcrumbsForRoute(page, examId, blogPost, countrySlug);
  const jsonLdPayload = buildSeoJsonLdPayload({
    page,
    canonicalUrl,
    origin,
    description,
    breadcrumbs,
    examId,
    blogPost
  });

  scriptEl.textContent = JSON.stringify(jsonLdPayload);
}
