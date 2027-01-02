import fs from 'fs';
import path from 'path';
import { build as esbuild } from 'esbuild';
import {
  getSiteBaseUrl,
  INDEXABLE_ROBOTS_DIRECTIVE,
  SITE_NAME,
  SITE_OG_IMAGE_ALT,
  SITE_OG_IMAGE_HEIGHT,
  SITE_OG_IMAGE_PATH,
  SITE_OG_IMAGE_WIDTH
} from '../src/config/siteConfig';
import {
  getAllPublicSeoRoutes,
  PRIVATE_NOINDEX_ROUTES,
  PrivateNoindexRoute,
  PublicSeoRoute,
  TITLE_BRAND
} from '../src/utils/seoRoutes';
import { buildSeoJsonLdPayload } from '../src/utils/seoSchema';
import { EXAMS_DATA } from '../src/data/exams';
import { getExamBenchmarkLabel, getExamNativeLabels } from '../src/data/examNativeLabels';
import { buildExamDirectAnswers, buildExamPatternRows, mergeExamFaqs } from '../src/data/examAeo';
import { EXAM_DETAILED_GUIDES, ExamGuideSection, LEADERBOARD_SCORING_GUIDE } from '../src/data/examSeoGuides';
import { BLOG_POSTS } from '../src/data/blogs';
import { PASSAGES_DATA } from '../src/data/passages';
import { ALL_COUNTRIES, countryBySlug, countryNameForExam, countryPath, examsForCountryAll } from '../src/data/globalCountries';
import { getCountrySeoContent } from '../src/data/countrySeo';
import { FREE_PLAN, UPCOMING_PAID_PLANS } from '../src/config/plans';
import { BUILTIN_COURSE_LESSONS, COURSE_LEVELS } from '../src/data/touchTypingCourseCurriculum';
import {
  BLOG_HUB_FAQS,
  COUNTRIES_FAQS,
  EXAMS_FAQS,
  LEADERBOARD_FAQS,
  LESSONS_FAQS,
  PRICING_FAQS,
  ENGLISH_EXAM_BENCHMARKS,
  ENGLISH_TYPING_FAQS,
  EXAM_SPEED_BENCHMARKS,
  ExamSpeedBenchmarkRow,
  HINDI_EXAM_BENCHMARKS,
  HINDI_TYPING_FAQS,
  GROSS_NET_WPM_EXAMPLE,
  HOME_FAQS,
  SPEED_TEST_FAQS,
  SeoFaqItem,
  TEN_FINGER_HOME_ROW_GUIDE,
  TOUCH_TYPING_FAQS,
  TYPING_TEST_FAQS
} from '../src/data/seoContent';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toCanonicalUrl(baseUrl: string, routePath: string): string {
  return `${baseUrl}${routePath === '/' ? '/' : routePath}`;
}

function upsertHeadTag(html: string, pattern: RegExp, replacement: string): string {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }
  return html.replace(/<\/head>/i, `    ${replacement}\n  </head>`);
}

function renderFaqSectionHtml(heading: string, faqs: SeoFaqItem[]): string {
  const items = faqs
    .map(
      (faq) =>
        `<article><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></article>`
    )
    .join('');
  return `<section><h2>${escapeHtml(heading)}</h2>${items}</section>`;
}


function renderExamAeoHtml(exam: (typeof EXAMS_DATA)[keyof typeof EXAMS_DATA]): string {
  const answers = buildExamDirectAnswers(exam)
    .map((item) => `<article><h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p></article>`)
    .join('');
  const rows = buildExamPatternRows(exam)
    .map((row) => `<tr><th scope="row">${escapeHtml(row.label)}</th><td>${row.label === 'Official source' ? `<a href="${escapeHtml(row.value)}" rel="noopener noreferrer">${escapeHtml(row.value)}</a>` : escapeHtml(row.value)}</td></tr>`)
    .join('');
  return `<section id="exam-quick-answers"><h2>${escapeHtml(exam.name)} Typing Test — Quick Answers</h2>${answers}<table id="exam-pattern-table"><caption>${escapeHtml(exam.name)} Exam Pattern</caption><tbody>${rows}</tbody></table><p>Benchmarks are taken from official notices or published advertisements where available and were last verified on ${escapeHtml(exam.lastVerified)}. TypingWallah is an independent practice platform, not affiliated with ${escapeHtml(exam.conductedBy)}. Always confirm the exact rules in your official advertisement.</p></section>`;
}

function renderBenchmarkTableHtml(
  heading: string,
  rows: ExamSpeedBenchmarkRow[],
  baseUrl: string,
  mode: 'both' | 'hindi' | 'english'
): string {
  const headers =
    mode === 'both'
      ? '<th>Examination</th><th>Duration</th><th>English Target</th><th>Hindi Target</th><th>Error Rule</th>'
      : mode === 'hindi'
      ? '<th>Examination</th><th>Duration</th><th>Hindi Qualifying Speed</th><th>Error Rule</th>'
      : '<th>Examination</th><th>Duration</th><th>English Qualifying Speed</th><th>Error Rule</th>';

  const bodyRows = rows
    .map((row) => {
      const link = `<a href="${escapeHtml(toCanonicalUrl(baseUrl, examHref(row.examId)))}">${escapeHtml(row.examName)}</a>`;
      if (mode === 'both') {
        return `<tr><td>${link}</td><td>${escapeHtml(row.durationLabel)}</td><td>${escapeHtml(row.englishTarget)}</td><td>${escapeHtml(row.hindiTarget)}</td><td>${escapeHtml(row.errorRule)}</td></tr>`;
      }
      if (mode === 'hindi') {
        return `<tr><td>${link}</td><td>${escapeHtml(row.durationLabel)}</td><td>${escapeHtml(row.hindiTarget)}</td><td>${escapeHtml(row.errorRule)}</td></tr>`;
      }
      return `<tr><td>${link}</td><td>${escapeHtml(row.durationLabel)}</td><td>${escapeHtml(row.englishTarget)}</td><td>${escapeHtml(row.errorRule)}</td></tr>`;
    })
    .join('');

  return `<section><h2>${escapeHtml(heading)}</h2><table><thead><tr>${headers}</tr></thead><tbody>${bodyRows}</tbody></table></section>`;
}

function renderGuideSectionsHtml(sections?: ExamGuideSection[]): string {
  if (!sections || sections.length === 0) return '';
  return sections
    .map((sec) => {
      const paras = sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
      const bullets =
        sec.bullets && sec.bullets.length > 0
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : '';
      return `<section><h2>${escapeHtml(sec.heading)}</h2>${paras}${bullets}</section>`;
    })
    .join('');
}

function buildJsonLd(route: PublicSeoRoute, baseUrl: string): string {
  const canonicalUrl = toCanonicalUrl(baseUrl, route.canonicalPath || route.path);
  const blogPost = route.blogSlug
    ? BLOG_POSTS.find((post) => post.slug === route.blogSlug) || null
    : null;

  const payload = buildSeoJsonLdPayload({
    page: route.page,
    canonicalUrl,
    origin: baseUrl,
    description: route.description,
    breadcrumbs: route.breadcrumbs,
    examId: route.examId,
    countrySlug: route.countrySlug,
    blogPost,
    ...(route.page === 'lessons'
      ? { courseLessons: BUILTIN_COURSE_LESSONS, courseLevels: COURSE_LEVELS }
      : {})
  });

  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

interface RelatedLinkItem {
  href: string;
  anchor: string;
}

function buildRelatedLinksHtml(route: PublicSeoRoute, baseUrl: string): string {
  const cpctLinks: RelatedLinkItem[] = [
    { href: '/mp-cpct-typing-test', anchor: 'MP CPCT Typing Test January 2027' },
    { href: '/remington-gail-hindi-typing', anchor: 'Remington GAIL Hindi Typing Test' },
    { href: '/inscript-hindi-typing', anchor: 'InScript Hindi Typing Test (BIS IS 13194)' },
    { href: '/english-typing-test', anchor: 'English Typing Test (30 WPM & SSC DEST)' },
    { href: '/hindi-font-converter', anchor: 'Kruti Dev 010 to Mangal Unicode Converter' },
    { href: '/wpm-calculator', anchor: 'Official WPM & KDPH Score Calculator' },
    { href: '/lessons', anchor: 'All 92 Touch Typing Lessons by Level' }
  ];

  const hindiLinks: RelatedLinkItem[] = [
    { href: '/hindi-typing-test', anchor: 'Hindi Typing Test (Mangal Unicode)' },
    { href: '/remington-gail-hindi-typing', anchor: 'Remington GAIL Hindi Typing Practice' },
    { href: '/remington-cbi-hindi-typing', anchor: 'Remington CBI Hindi Typing Practice' },
    { href: '/inscript-hindi-typing', anchor: 'InScript (BIS IS 13194) Hindi Typing' },
    { href: '/hindi-font-converter', anchor: 'Kruti Dev 010 & DevLys to Mangal Converter' },
    { href: '/mp-cpct-typing-test', anchor: 'MP CPCT 20 WPM Hindi Typing Test (Jan 2027)' },
    { href: '/lessons', anchor: 'Browse All 92 Touch Typing Lessons' }
  ];

  const englishLinks: RelatedLinkItem[] = [
    { href: '/english-typing-test', anchor: 'English Typing Test (SSC CHSL & CGL DEST)' },
    { href: '/typing-test', anchor: 'Free Online Typing Test Simulator' },
    { href: '/custom-typing-test', anchor: 'Custom Typing Test — Paste Your Passage' },
    { href: '/mp-cpct-typing-test', anchor: 'MP CPCT 30 WPM English Typing Test' },
    { href: '/daily-challenge', anchor: '5-Minute Daily Typing Challenge' },
    { href: '/passages', anchor: 'Curated Government Exam Passage Library' },
    { href: '/lessons', anchor: 'All 92 Touch Typing Lessons by Level' }
  ];

  const courseLinks: RelatedLinkItem[] = [
    { href: '/lessons', anchor: 'All 92 Touch Typing Lessons (11 Levels)' },
    { href: '/learn-touch-typing', anchor: 'Interactive Touch Typing Course Player' },
    { href: '/typing-test', anchor: 'Timed Online Typing Test (1–15 Min)' },
    { href: '/hindi-typing-test', anchor: 'Hindi Mangal Unicode Typing Practice' },
    { href: '/english-typing-test', anchor: 'English Typing Test (SSC DEST Pattern)' },
    { href: '/mp-cpct-typing-test', anchor: 'MP CPCT Typing Test January 2027' },
    { href: '/daily-challenge', anchor: 'Daily Typing Challenge Streak Practice' }
  ];

  const generalLinks: RelatedLinkItem[] = [
    { href: '/typing-test', anchor: 'Online Government Exam Typing Test' },
    { href: '/mp-cpct-typing-test', anchor: 'MP CPCT Typing Test January 2027' },
    { href: '/hindi-typing-test', anchor: 'Hindi Typing Test (Remington GAIL & InScript)' },
    { href: '/english-typing-test', anchor: 'English Typing Test (SSC CHSL & CGL DEST)' },
    { href: '/lessons', anchor: 'All 92 Touch Typing Lessons by Level' },
    { href: '/passages', anchor: 'Government Exam Passage Library' },
    { href: '/wpm-calculator', anchor: 'Typing Speed WPM & KDPH Calculator' },
    { href: '/exams', anchor: `All ${Object.keys(EXAMS_DATA).length} Government Exam Typing Simulators` }
  ];

  const internationalLinks: RelatedLinkItem[] = [
    { href: '/typing-speed-test', anchor: 'Free Typing Speed Test (15/30/60 sec)' },
    { href: '/wpm-calculator', anchor: 'Typing Speed WPM Calculator' },
    { href: '/countries', anchor: 'Typing Tests by Country' },
    { href: '/daily-challenge', anchor: 'Daily Typing Challenge' },
    { href: '/lessons', anchor: 'All 92 Touch Typing Lessons by Level' },
    { href: '/custom-typing-test', anchor: 'Custom Typing Test — Paste Your Passage' },
    { href: '/exams', anchor: `All ${Object.keys(EXAMS_DATA).length} Government Exam Typing Simulators` },
    { href: '/blog/global-typing-exams-guide', anchor: 'Global Typing Exams Guide' }
  ];

  const routeExam = route.examId ? EXAMS_DATA[route.examId] : undefined;
  const isInternationalRoute =
    (route.page === 'country' && !!route.countrySlug && route.countrySlug !== 'india') ||
    (route.page === 'exam-detail' && !!routeExam && countryNameForExam(routeExam) !== 'India');

  let pool: RelatedLinkItem[] = generalLinks;
  if (isInternationalRoute) {
    pool = internationalLinks;
  } else if (route.page === 'cpct' || route.examId === 'cpct') {
    pool = cpctLinks;
  } else if (
    route.page === 'hindi-typing' ||
    route.page === 'remington-gail-typing' ||
    route.page === 'remington-cbi-typing' ||
    route.page === 'inscript-typing' ||
    route.page === 'font-converter'
  ) {
    pool = hindiLinks;
  } else if (
    route.page === 'english-typing' ||
    route.page === 'custom-typing-test' ||
    route.page === 'passages'
  ) {
    pool = englishLinks;
  } else if (route.page === 'touch-typing' || route.page === 'lessons') {
    pool = courseLinks;
  }

  const currentPath = route.canonicalPath || route.path;
  const filtered = pool.filter((item) => item.href !== currentPath);
  if (filtered.length < 5) {
    for (const fallback of isInternationalRoute ? internationalLinks : generalLinks) {
      if (fallback.href !== currentPath && !filtered.some((f) => f.href === fallback.href)) {
        filtered.push(fallback);
      }
      if (filtered.length >= 6) break;
    }
  }

  const listHtml = filtered
    .map(
      (item) =>
        `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, item.href))}">${escapeHtml(item.anchor)}</a></li>`
    )
    .join('');

  return `<section aria-label="Related Typing Resources" style="margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0"><h2>Related Typing Tests &amp; Preparation Resources</h2><ul>${listHtml}</ul></section>`;
}

function examHref(examId: string): string {
  return examId === 'cpct' ? '/mp-cpct-typing-test' : `/exam/${examId}`;
}

function buildRichRouteContent(route: PublicSeoRoute, baseUrl: string): string {
  const examsList = Object.values(EXAMS_DATA);

  if (route.page === 'home') {
    const examLinks = examsList
      .map(
        (ex) =>
          `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, examHref(ex.id)))}">${escapeHtml(ex.name)} Typing Test</a> — ${escapeHtml(ex.fullName)} (${ex.durationMinutes} min)</li>`
      )
      .join('');
    const guideLinks = BLOG_POSTS.map(
      (post) =>
        `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, `/blog/${post.slug}`))}">${escapeHtml(post.title)}</a> — ${escapeHtml(post.summary)}</li>`
    ).join('');
    const popularCountryLinks = [
      { href: '/countries', label: 'Typing tests by country' },
      ...ALL_COUNTRIES.map((country) => ({
        href: countryPath(country),
        label: `${country.name} typing test`
      }))
    ]
      .map(
        (link) =>
          `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, link.href))}">${escapeHtml(link.label)}</a></li>`
      )
      .join('');
    return `
      <section>
        <h2>Daily Challenge, Streak and Leaderboard</h2>
        <p>Build a typing habit with the free <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/daily-challenge'))}">daily typing challenge</a> — the same passage for everyone, a streak that grows every day you finish, and a <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/leaderboard'))}">server-verified leaderboard</a> where only signed-in, recomputed scores are ranked. Continue your <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/lessons'))}">touch typing lessons</a> where you left off, or check your personal best in the <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-speed-test'))}">typing speed test</a> and weak-key drill.</p>
      </section>
      <section>
        <h2>Typing Tests by Country (${ALL_COUNTRIES.length} Countries)</h2>
        <ul>${popularCountryLinks}</ul>
      </section>
      <section>
        <h2>Government Typing Exams Worldwide (${examsList.length} Simulators)</h2>
        <ul>${examLinks}</ul>
      </section>
      <section>
        <h2>Typing Modes &amp; Course Highlights</h2>
        <p>Practice in English and native languages — including Hindi Mangal, Nepali, German, French, Spanish, Japanese and Korean — with exam-specific timers, error penalties and qualifying speeds, plus a ${BUILTIN_COURSE_LESSONS.length}-lesson touch typing course across ${COURSE_LEVELS.length} progressive levels.</p>
      </section>
      <section>
        <h2>Preparation Guides</h2>
        <ul>${guideLinks}</ul>
      </section>
      ${renderFaqSectionHtml('Frequently Asked Questions', HOME_FAQS)}`;
  }

  if (route.page === 'typing-speed-test') {
    return `
      <section>
        <h2>What Is a Good Typing Speed?</h2>
        <p>An average adult types about 40 words per minute (WPM). Around 60 WPM is good for office work, 70 WPM and above is fast, and most government clerical typing tests ask for 30 to 40 WPM with high accuracy. This free typing speed test measures your clean English WPM and accuracy in 15, 30 or 60 seconds, with no sign-up.</p>
        <ul>
          <li><strong>Below 30 WPM:</strong> beginner — daily short practice and touch-typing lessons help most.</li>
          <li><strong>30-40 WPM:</strong> enough for many clerical and data-entry typing tests.</li>
          <li><strong>40-60 WPM:</strong> average to good office typing speed.</li>
          <li><strong>60+ WPM:</strong> fast — suitable for secretarial and transcription roles.</li>
        </ul>
      </section>
      <section>
        <h2>How WPM and Accuracy Are Calculated</h2>
        <p>Gross WPM is (characters typed including spaces divided by 5) divided by minutes. Net WPM counts only correctly typed words, so accuracy matters as much as speed. The weak-key drill tracks the keys you miss most and builds practice words around them.</p>
      </section>
      <section>
        <h2>Gross WPM vs Net WPM — Worked Example</h2>
        <p>${escapeHtml(GROSS_NET_WPM_EXAMPLE)}</p>
      </section>
      ${renderFaqSectionHtml('Typing Speed Test Frequently Asked Questions', SPEED_TEST_FAQS)}`;
  }

  if (route.page === 'typing-test') {
    return `
      <section>
        <h2>How the Online Government Exam Typing Simulator Works</h2>
        <p>Select Practice Mode for live word-level feedback or Exam Mode for strict countdown timing across 1, 3, 5, 10, and 15-minute durations. Both English (QWERTY) and Hindi (Mangal Unicode — Remington GAIL and InScript) work natively inside your browser without installing extra fonts or keyboard software.</p>
      </section>
      <section>
        <h2>Official Typing Score Formulas (WPM, KDPH &amp; Mistake Rules)</h2>
        <ul>
          <li><strong>Gross WPM:</strong> (Total Characters Typed ÷ 5) ÷ Elapsed Minutes.</li>
          <li><strong>Net WPM:</strong> Gross output minus exam-specific error penalties (standard deduction or RRB NTPC 10x excess mistake penalty beyond 5%).</li>
          <li><strong>KDPH (Key Depressions Per Hour):</strong> (Total Key Depressions ÷ Test Minutes) × 60 — used for SSC CHSL (10,500 KDPH / 1,750 strokes in 10 min) and SSC CGL DEST (8,000 KDPH / 2,000 strokes in 15 min).</li>
          <li><strong>Full Mistakes vs. Half Mistakes:</strong> Omitting, substituting, or adding a whole word counts as 1 Full Mistake; spacing, capitalization, punctuation, and spelling mismatches count as 0.5 Half Mistakes.</li>
        </ul>
      </section>
      ${renderBenchmarkTableHtml('Official Typing Speed & Accuracy Cutoffs by Exam', EXAM_SPEED_BENCHMARKS, baseUrl, 'both')}
      ${renderFaqSectionHtml('Online Typing Test Frequently Asked Questions', TYPING_TEST_FAQS)}`;
  }

  if (route.page === 'custom-typing-test') {
    return `
      <section>
        <h2>Private Browser-Local Custom Passage Practice</h2>
        <p>The Typing Wallah Custom Typing Test lets government exam aspirants paste their own Hindi (Mangal Unicode) or English paragraphs and launch straight into the split-screen timed exam simulator with Gross WPM, Net WPM, KDPH, Accuracy, and detailed Full/Half mistake diagnostics.</p>
        <ul>
          <li><strong>100% Browser-Local Privacy:</strong> Custom pasted passages and their scores stay exclusively inside your browser localStorage — they are never uploaded to Firebase or submitted to the public leaderboard.</li>
          <li><strong>Saved Local Library:</strong> Store, edit, delete, and re-launch up to 20 personal practice passages directly in your browser.</li>
          <li><strong>Verified Mangal Unicode Layouts:</strong> Choose between Remington GAIL (visual short-i ordering), Remington CBI (logical ordering), and InScript (BIS IS 13194 standard) with automatic Devanagari script detection and manual override.</li>
          <li><strong>Flexible Exam Timers:</strong> Practice with 1, 2, 3, 5, 10 (SSC CHSL preset), 15 (MP CPCT preset), or 30-minute countdown timers.</li>
          <li><strong>Actionable Diagnostics:</strong> Review speed progression graphs, weak keys, weak words, and rule-based improvement tips after every session, then launch focused Mistake Practice drills.</li>
        </ul>
      </section>
      <section>
        <h2>How to Use Custom Typing Test</h2>
        <ol>
          <li>Paste at least 20 words of Hindi Mangal Unicode or English text into the passage composer (up to 50,000 characters per passage).</li>
          <li>Select your preferred language, verified keyboard layout (for Hindi), and exam duration preset.</li>
          <li>Save to your private local library for repeated revision, or click Practice Shuru Karo to start the timed split-screen simulator immediately.</li>
        </ol>
      </section>
      <section>
        <h2>Related Free Practice Simulators</h2>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-test'))}">Main Government Exam Typing Test Simulator</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-typing-test'))}">Hindi Typing Master Hub (Remington GAIL, CBI &amp; InScript)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/english-typing-test'))}">English Typing Master Hub (SSC CHSL &amp; CGL DEST)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT 15-Minute Typing Portal</a></li>
        </ul>
      </section>
      ${renderFaqSectionHtml('Custom Typing Test Frequently Asked Questions', [
        {
          question: 'Are custom pasted passages uploaded to Typing Wallah servers?',
          answer:
            'No. Custom pasted passages and their scores remain strictly inside your browser localStorage and are never uploaded to Firebase or sent to the public leaderboard.'
        },
        {
          question: 'Which verified Hindi keyboard layouts work on Custom Typing Test?',
          answer:
            'All three verified Mangal Unicode layouts are active: Remington GAIL (visual short-i ordering), Remington CBI (logical ordering), and InScript (BIS IS 13194).'
        }
      ])}`;
  }

  if (route.page === 'daily-challenge') {
    return `
      <section>
        <h2>Daily Typing Challenge — 5-Minute Habit-Building Drills</h2>
        <p>The Typing Wallah Daily Challenge is designed to help government exam aspirants build a consistent, discipline-focused daily typing routine. Every day at 00:00 local time, a fresh English and Hindi Mangal Unicode passage is unlocked for practice with a standard 5-minute timer.</p>
        <ul>
          <li><strong>Daily 5-Minute Benchmark:</strong> 5 minutes provides the optimal balance of stamina testing and speed development without finger fatigue.</li>
          <li><strong>Both Languages Supported:</strong> Practice English (QWERTY) or Hindi Mangal Unicode (Remington GAIL, Remington CBI, or InScript) on the same day.</li>
          <li><strong>Streak Tracking:</strong> Complete at least one challenge per day to increment your active streak (🔥) and aim for the 30-day milestone.</li>
          <li><strong>Guest-free, verified ranking:</strong> Streaks stay in your browser and guest play is free with no registration. If you sign in, your score is recomputed on our server against the official passage and only then published to the Daily Competition leaderboard — guest or unverified scores are never ranked, and no fake entries are shown.</li>
        </ul>
      </section>
      <section>
        <h2>Recommended Exam Preparation Strategy</h2>
        <p>Government exams such as MP CPCT (15 min, 20/30 WPM), SSC CHSL (10 min, 35 WPM), RRB NTPC (10 min, 30 WPM), and High Courts demand consistent daily practice. Starting your day with the 5-minute Daily Challenge warms up your finger muscles and builds error discipline before diving into longer 10-minute and 15-minute mock tests.</p>
      </section>
      <section>
        <h2>Explore More Typing Simulators</h2>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-test'))}">Main Government Exam Typing Test Simulator</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT 15-Minute Portal &amp; Score Calculator</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/passages'))}">Government Exam Passage Library (Curated Papers)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/custom-typing-test'))}">Custom Typing Test (Paste Your Own Passage)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/learn-touch-typing'))}">92-Lesson Touch Typing Course</a></li>
        </ul>
      </section>
      ${renderFaqSectionHtml('Daily Challenge Frequently Asked Questions', [
        {
          question: 'What is the Daily Typing Challenge on Typing Wallah?',
          answer:
            'A 5-minute timed typing challenge with fresh English and Hindi Mangal Unicode passages refreshed every day at midnight to build consistent speed and daily practice streaks.'
        },
        {
          question: 'Are daily challenge scores and streaks stored on the server?',
          answer:
            'Your streak and completion history stay in your browser and guest play is free. If you sign in, your score is recomputed on our server against the official passage and only then published to the Daily Competition leaderboard; guest scores are never ranked.'
        },
        {
          question: 'Which Hindi keyboard layouts are supported for the Daily Challenge?',
          answer:
            'All three verified layouts are supported: Remington GAIL, Remington CBI, and InScript.'
        }
      ])}`;
  }

  if (route.page === 'pdf-library') {
    return `
      <section>
        <h2>Free Typing Practice PDFs for CPCT and Government Exams</h2>
        <p>Download free typing practice material from TypingWallah without creating an account. The library contains CPCT English practice passages, CPCT Hindi Mangal practice passages, a keyboard practice chart for home-row training, and a thirty day typing plan that builds speed and accuracy step by step. Every file is original practice material prepared for aspirants, and the same passages can be attempted as live timed mocks inside the simulator so that printable practice and measured practice stay connected.</p>
        <ul>
          <li><strong>CPCT English Passages PDF:</strong> Formal office and examination vocabulary for fifteen minute English practice at the thirty net words per minute target.</li>
          <li><strong>CPCT Hindi Mangal Passages:</strong> Devanagari passages for Remington GAIL and InScript practice at the twenty net words per minute Hindi target, printable through the browser for correct rendering.</li>
          <li><strong>Keyboard Practice Chart:</strong> Home row, top row and bottom row finger positions for learners who want to stop looking at the keys.</li>
          <li><strong>Thirty Day Practice Plan:</strong> A daily routine that moves from accuracy drills to full examination length mocks without panic or wasted sessions.</li>
        </ul>
        <p>Printed passages help candidates practise away from the screen, share material with a study group, and mark difficult words by hand. Timed online mocks then measure net speed, mistakes, backspaces and accuracy honestly. Use both together: read and drill the printed passage slowly, attempt it under the timer, review the mistake report, and repeat the weak words until they become automatic.</p>
      </section>
      <section>
        <h2>How to Use These PDFs</h2>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT Typing Test Portal</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/passages'))}">Exam Typing Passage Library</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-test'))}">Launch Timed Typing Test Simulator</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/exams'))}">View All ${Object.keys(EXAMS_DATA).length} Government Exam Simulators</a></li>
        </ul>
      </section>
      ${renderFaqSectionHtml('Free Typing PDFs Frequently Asked Questions', [
        {
          question: 'Are these typing PDFs really free?',
          answer:
            'Yes. The CPCT passage PDFs, keyboard chart and thirty day plan are free to download without login, and the same practice is available as timed online mocks.'
        },
        {
          question: 'Can I share these PDFs with my study group?',
          answer:
            'Yes, share them with fellow aspirants for practice. The passages are original TypingWallah practice material, not official examination papers.'
        }
      ])}`;
  }

  if (route.page === 'passages') {
    return `
      <section>
        <h2>Curated Government Exam Typing Passage Library</h2>
        <p>Explore our comprehensive collection of curated typing test passages specially formatted for Indian central and state government competitive exams. Every passage is calibrated for authentic character density, standard 5-character word benchmarks, and official Full/Half mistake scoring rules.</p>
        <ul>
          <li><strong>Diverse Topic Categories:</strong> Editorial essays, constitutional law &amp; High Court judgments, science &amp; technology, historical speeches, and past exam typing papers.</li>
          <li><strong>Bilingual Availability:</strong> High-quality passages in both English (QWERTY) and Hindi Mangal Unicode (Remington GAIL, Remington CBI, and InScript).</li>
          <li><strong>Difficulty &amp; Word Count Filters:</strong> Filter passages by difficulty (Easy, Medium, Hard) and target word count (100 to 450+ words) to match 1, 3, 5, 10, or 15-minute exam timer presets.</li>
          <li><strong>Direct Test Launch:</strong> Launch any curated passage immediately into the split-screen typing engine with real-time Net WPM, Gross WPM, KDPH, and mistake highlights.</li>
        </ul>
      </section>
      <section>
        <h2>Exam-Specific Alignment</h2>
        <p>Whether you are preparing for SSC CHSL LDC/JSA (1,750 key depressions), SSC CGL DEST (2,000 key depressions), MP CPCT (15-minute Hindi &amp; English papers), RRB NTPC, or State High Court ministerial tests, the Passage Library provides genuine practice texts that reflect official examination difficulty and vocabulary.</p>
      </section>
      <section>
        <h2>Related Tools &amp; Hubs</h2>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/daily-challenge'))}">Daily Typing Challenge (5-Minute Habit Builder)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/custom-typing-test'))}">Custom Typing Test (Paste Your Own Passage)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT Exam Portal</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/english-typing-test'))}">English Typing Master Hub</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-typing-test'))}">Hindi Typing Master Hub</a></li>
        </ul>
      </section>
      ${renderFaqSectionHtml('Passage Library Frequently Asked Questions', [
        {
          question: 'What types of exam typing passages are available in the library?',
          answer:
            'The Passage Library features curated Hindi (Mangal Unicode) and English passages covering editorial essays, legal court judgments, current affairs, and historical speeches.'
        },
        {
          question: 'Can I launch timed typing tests directly from the Passage Library?',
          answer:
            'Yes. You can select any passage, choose your preferred timer (1 to 15 minutes) and keyboard layout, and practice in real time with instant Gross WPM, Net WPM, and mistake feedback.'
        }
      ])}`;
  }

  if (route.page === 'font-converter') {
    return `
      <section>
        <h2>Kruti Dev 010 &amp; DevLys 010 to Mangal Unicode Bidirectional Converter</h2>
        <p>Convert legacy 8-bit ANSI Devanagari passages (Kruti Dev 010 and DevLys 010) into modern standard Mangal Unicode (NFC normalized) instantly in your browser, or convert Mangal Unicode back into Kruti Dev 010 format for traditional desktop typing practice. Zero server upload — your documents and passages remain 100% private in browser memory.</p>
        <ul>
          <li><strong>Chhoti &lsquo;i&rsquo; Matra Reordering:</strong> Automatically transposes visual pre-consonant &ldquo;f&rdquo; matras in Kruti Dev into logical post-consonant Unicode &ldquo;ि&rdquo; order (and vice versa).</li>
          <li><strong>Reph (Z / र्) Placement:</strong> Accurately shifts Kruti Dev trailing Reph markers (&ldquo;dZ&rdquo;) to preceding Unicode halant Ra (&ldquo;र्क&rdquo;) across full and conjunct syllables.</li>
          <li><strong>DevLys 010 Compatibility:</strong> Supports standard DevLys 010 legacy glyph tables alongside Kruti Dev 010, including nukta consonants, numerals, and Devanagari purna viram.</li>
          <li><strong>1-Click Practice Launch:</strong> Send any converted Mangal Unicode passage straight into the split-screen Hindi typing simulator with Remington GAIL, Remington CBI, or InScript layouts.</li>
        </ul>
      </section>
      <section>
        <h2>Why Government Exams Prefer Mangal Unicode Over Legacy ANSI Fonts</h2>
        <p>Modern examination boards such as MAP_IT (MP CPCT), SSC CHSL/CGL DEST, and most State Service Commissions mandate Mangal Unicode because every Devanagari character maps to a consistent international code point regardless of operating system or browser. When preparing from older Kruti Dev typing books, converting passages into Mangal Unicode ensures accurate grapheme evaluation, reliable rendering on every screen, and authentic exam simulation.</p>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-typing-test'))}">Hindi Typing Master Hub (Mangal Remington GAIL &amp; InScript)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/custom-typing-test'))}">Custom Typing Test (Paste or Upload .txt, .docx, .pdf)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT Typing Test Portal (15-Min Hindi &amp; English)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/wpm-calculator'))}">WPM &amp; KDPH Calculator (Official Exam Formulas)</a></li>
        </ul>
      </section>
      ${renderFaqSectionHtml('Hindi Font Converter Frequently Asked Questions', [
        {
          question: 'What is the difference between Kruti Dev 010 and Mangal Unicode?',
          answer:
            'Kruti Dev 010 is a legacy 8-bit ANSI font that displays Devanagari glyphs over Latin key positions. Mangal is a standard Unicode font where every Devanagari character has a unique universal code point that renders consistently across web, mobile, and official exam software.'
        },
        {
          question: 'Does this converter also support DevLys 010 text?',
          answer:
            'Yes. DevLys 010 shares the vast majority of legacy ANSI glyph mappings with Kruti Dev 010, so you can convert DevLys 010 passages to Mangal Unicode seamlessly using the same mode.'
        },
        {
          question: 'Is my pasted Hindi text uploaded to any server?',
          answer:
            'No. All conversion happens 100% client-side inside your web browser. No text is transmitted to or stored on any server.'
        }
      ])}`;
  }

  if (route.page === 'wpm-calculator') {
    return `
      <section>
        <h2>Official Government Exam Typing Speed (WPM) &amp; KDPH Calculator</h2>
        <p>Evaluate your mock typing performance accurately using exam-specific presets for SSC CHSL, SSC CGL DEST, MP CPCT (MAP_IT), RRB NTPC, and High Court clerical skill tests. Enter your test duration, words typed, total key depressions, and full/half mistakes to compute Gross WPM, Net WPM, KDPH (Key Depressions Per Hour), Error Percentage, and qualification status.</p>
        <ul>
          <li><strong>Gross WPM vs. Net WPM:</strong> Gross WPM measures raw speed (total words divided by duration in minutes), while Net WPM deducts mistake penalties to reflect merit-qualifying speed.</li>
          <li><strong>KDPH (Key Depressions Per Hour):</strong> Standard 5 keystrokes equal 1 word. Computed as (Key Depressions ÷ Minutes) × 60 to check benchmarks such as 8,000 KDPH for SSC CGL DEST and 10,500 KDPH for SSC CHSL.</li>
          <li><strong>Full vs. Half Mistake Accounting:</strong> Supports full mistake penalties (1.0 each for omissions, substitutions, additions) and half mistake penalties (0.5 each for spelling, capitalization, spacing, or punctuation errors).</li>
          <li><strong>RRB NTPC 5% Mistake Rebate:</strong> Automatically forgives errors up to 5% of total words typed and applies the official 10-word deduction for each excess mistake.</li>
        </ul>
      </section>
      <section>
        <h2>Exam-Wise Qualifying Benchmarks</h2>
        <ul>
          <li><strong>SSC CHSL (LDC / JSA):</strong> 10 minutes, 35 WPM English (10,500 KDPH) or 30 WPM Hindi, max 7% error limit (UR).</li>
          <li><strong>SSC CGL DEST:</strong> 15 minutes, 2,000 key depressions (8,000 KDPH / ~27 WPM), max 5% error limit (UR).</li>
          <li><strong>MP CPCT (MAP_IT):</strong> 15 minutes, 20 Net WPM Hindi Mangal or 30 Net WPM English with unrestricted backspace.</li>
          <li><strong>RRB NTPC Typing Skill Test:</strong> 10 minutes, 30 WPM English or 25 WPM Hindi with 5% rebate and 10-word penalty per excess error.</li>
          <li><strong>High Court RO / ARO / Stenographer:</strong> Strict evaluation with full and half mistake deductions from gross speed or marks.</li>
        </ul>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-test'))}">Launch Timed Typing Test Simulator</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT Exam Portal</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-font-converter'))}">Kruti Dev 010 to Mangal Unicode Converter</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/exams'))}">View All ${Object.keys(EXAMS_DATA).length} Government Exam Simulators</a></li>
        </ul>
      </section>
      ${renderFaqSectionHtml('WPM & KDPH Calculator Frequently Asked Questions', [
        {
          question: 'How is KDPH (Key Depressions Per Hour) calculated?',
          answer:
            'KDPH is calculated as (Total Key Depressions ÷ Test Duration in Minutes) × 60. Using the standard 5 keystrokes per word convention, 35 WPM corresponds to 10,500 KDPH and 27 WPM corresponds to approximately 8,000 KDPH.'
        },
        {
          question: 'What is the difference between Full Mistakes and Half Mistakes?',
          answer:
            'Full mistakes (1.0 penalty each) include omitted words, added words, or substituted words. Half mistakes (0.5 penalty each) include minor spelling errors, capitalization mismatches, spacing errors, or punctuation slips in exams like SSC CHSL and High Courts.'
        },
        {
          question: 'How does the RRB NTPC 5% mistake rebate work?',
          answer:
            'Mistakes up to 5% of total words typed are forgiven. Every mistake beyond that 5% rebate triggers a 10-word deduction before dividing by 10 minutes to calculate final Net WPM.'
        }
      ])}`;
  }

  if (
    route.page === 'remington-gail-typing' ||
    route.page === 'remington-cbi-typing' ||
    route.page === 'inscript-typing'
  ) {
    const layoutInfo =
      route.page === 'remington-gail-typing'
        ? {
            name: 'Remington GAIL (Mangal Unicode)',
            order: 'Visual typewriter order: type chhoti-i matra (f) before the consonant (f + d -> कि) and reph (Z) after the syllable.',
            exams: 'MP CPCT (20 WPM / 15 Min), SSC CHSL (30 WPM / 10 Min), BSSC Inter Level, and select High Court clerical exams.',
            faqQ: 'Is Remington GAIL the same as Kruti Dev 010?',
            faqA: 'They share almost the same key locations, but Remington GAIL outputs standard NFC Mangal Unicode while Kruti Dev 010 is a legacy ANSI font. Legacy Kruti Dev 010 / DevLys 010 live typing stays gated until legally licensed fonts and full Alt-code verification are completed.'
          }
        : route.page === 'remington-cbi-typing'
          ? {
              name: 'Remington CBI (Mangal Unicode)',
              order: 'Strict logical Unicode order: type the consonant first and the matra second (d + f -> कि) while keeping familiar typewriter key locations.',
              exams: 'UPSSSC Junior Assistant (25 WPM / 5 Min), SSC CHSL Hindi (30 WPM / 10 Min), and Indic Input 3 central/state skill tests.',
              faqQ: 'How does Remington CBI differ from Remington GAIL?',
              faqA: 'Both share typewriter key positions and output Mangal Unicode. Remington CBI requires strict logical order (consonant then ि) while Remington GAIL supports visual order (ि then consonant).'
            }
          : {
              name: 'InScript (BIS IS 13194 Mangal Unicode)',
              order: 'Phonetic BIS IS 13194 arrangement: vowel matras and full vowels sit on the left hand while consonants and aspirated pairs sit logically on the right hand.',
              exams: 'MP CPCT (20 WPM / 15 Min), RRB NTPC Hindi (25 WPM / 10 Min), UPSSSC Junior Assistant, and SSC CHSL Hindi.',
              faqQ: 'Why choose InScript for government exam Hindi typing?',
              faqA: 'InScript is the official Government of India standard (BIS IS 13194), pre-installed across operating systems, and accepted consistently across MP CPCT, RRB, SSC, and state commissions.'
            };
    return `
      <section>
        <h2>${escapeHtml(layoutInfo.name)} — Verified Practice Guide</h2>
        <p>${escapeHtml(route.summary)}</p>
        <ul>
          <li><strong>Key Ordering Rule:</strong> ${escapeHtml(layoutInfo.order)}</li>
          <li><strong>Accepted Government Exams:</strong> ${escapeHtml(layoutInfo.exams)}</li>
          <li><strong>Zero Install Required:</strong> Built-in browser QWERTY-to-Devanagari mapper outputs standard NFC Mangal Unicode directly inside timed practice and mock test sessions.</li>
          <li><strong>Legacy Font Transparency:</strong> Live Kruti Dev 010 and DevLys 010 typing remain gated until verified font assets are available; use the Hindi Font Converter to convert legacy passages to Mangal Unicode safely.</li>
        </ul>
      </section>
      <section>
        <h2>Related Verified Hindi Typing Resources</h2>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-typing-test'))}">Hindi Typing Master Hub</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/remington-gail-hindi-typing'))}">Remington GAIL Hindi Typing</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/remington-cbi-hindi-typing'))}">Remington CBI Hindi Typing</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/inscript-hindi-typing'))}">InScript (BIS IS 13194) Hindi Typing</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-font-converter'))}">Kruti Dev 010 / DevLys to Mangal Converter</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT Typing Test Portal</a></li>
        </ul>
      </section>
      ${renderFaqSectionHtml(`${layoutInfo.name} Frequently Asked Questions`, [
        { question: layoutInfo.faqQ, answer: layoutInfo.faqA },
        {
          question: 'Can I paste my own Hindi passage to practice this layout?',
          answer:
            'Yes. Open Custom Typing Test or Apna Passage Paste Karo, select Hindi Mangal Unicode, choose this verified keyboard layout, and practice privately inside your browser.'
        }
      ])}`;
  }

  if (route.page === 'hindi-typing') {
    const hindiPassages = PASSAGES_DATA.filter((p) => p.language === 'hindi')
      .map((p) => `<li><strong>${escapeHtml(p.title)}</strong> (${p.wordCount} words, ${escapeHtml(p.category)})</li>`)
      .join('');
    return `
      <section>
        <h2>Mangal Unicode Keyboard Layouts: Remington GAIL vs. InScript</h2>
        <p>Practice Hindi government exam typing directly in Mangal Unicode Devanagari with accurate Unicode NFC normalization and grapheme cluster evaluation for matras, anusvara, halant, and conjunct characters.</p>
        <ul>
          <li><strong>Remington GAIL (Hindi Indic Input 3):</strong> Typewriter-compatible Mangal Unicode layout preferred by traditional Hindi typewriter candidates. Core keys: k = ा, e = म (Shift+e = म्), f = ि, h = ी, d = क (Shift+d = क्), = = ् (Halant), g = ह, j = र, r = त.</li>
          <li><strong>InScript (BIS IS 13194 / C-DAC Standard):</strong> Phonetic national layout with vowels and matras on the left hand (e = ा, f = ि, r = ी, g = ु, t = ू, w = ै, d = ् Halant) and consonants on the right hand (k = क, l = त, j = र, h = प, u = ह).</li>
        </ul>
        <p>Need help choosing? Read our detailed guide on <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/blog/inscript-vs-remington-gail-hindi-typing-guide'))}">InScript vs Remington GAIL for Government Exams</a> or open the <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT Typing Portal</a>.</p>
      </section>
      ${renderBenchmarkTableHtml('Hindi Typing Speed & Layout Requirements by Exam', HINDI_EXAM_BENCHMARKS, baseUrl, 'hindi')}
      <section>
        <h2>Curated Hindi Exam Passages</h2>
        <ul>${hindiPassages}</ul>
      </section>
      ${renderFaqSectionHtml('Hindi Typing Test Frequently Asked Questions', HINDI_TYPING_FAQS)}`;
  }

  if (route.page === 'english-typing') {
    const englishPassages = PASSAGES_DATA.filter((p) => p.language === 'english')
      .map((p) => `<li><strong>${escapeHtml(p.title)}</strong> (${p.wordCount} words, ${escapeHtml(p.category)})</li>`)
      .join('');
    return `
      <section>
        <h2>English Exam Patterns &amp; Scoring Standards</h2>
        <ul>
          <li><strong>SSC CHSL (LDC / JSA):</strong> 35 WPM in 10 minutes (1,750 key depressions / 10,500 KDPH) with maximum 7% errors for UR and 10% for reserved categories.</li>
          <li><strong>SSC CGL DEST:</strong> 2,000 key depressions in 15 minutes (8,000 KDPH / ~27 WPM) with strict Full and Half mistake accounting.</li>
          <li><strong>RRB NTPC Typing Skill Test:</strong> 30 Net WPM in 10 minutes with 5% permissible error allowance and 10-word deduction for each excess mistake.</li>
          <li><strong>Supreme Court JCA &amp; High Courts:</strong> 35–40 WPM on legal passages with 3%–5% error ceilings.</li>
        </ul>
        <p>Read our strategy guide on <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/blog/ssc-cgl-dest-2000-key-depressions-strategy'))}">cracking SSC CGL DEST 2,000 key depressions</a> and <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/blog/backspace-penalty-rules-in-government-typing-exams'))}">backspace rules in government typing tests</a>.</p>
      </section>
      ${renderBenchmarkTableHtml('English Government Exam Typing Cutoffs & Scoring Rules', ENGLISH_EXAM_BENCHMARKS, baseUrl, 'english')}
      <section>
        <h2>English Practice Passages</h2>
        <ul>${englishPassages}</ul>
      </section>
      ${renderFaqSectionHtml('English Typing Test Frequently Asked Questions', ENGLISH_TYPING_FAQS)}`;
  }

  if (route.page === 'touch-typing') {
    const levelList = COURSE_LEVELS.map(
      (lvl) =>
        `<li><strong>${escapeHtml(lvl.name)} — ${escapeHtml(lvl.title)} (Lessons ${lvl.startLesson}–${lvl.endLesson}):</strong> ${escapeHtml(lvl.description)}</li>`
    ).join('');
    const fingerRows = TEN_FINGER_HOME_ROW_GUIDE.map(
      (item) =>
        `<tr><td>${escapeHtml(item.finger)}</td><td>${escapeHtml(item.homeKey)}</td><td>${escapeHtml(item.primaryKeys)}</td><td>${escapeHtml(item.role)}</td></tr>`
    ).join('');
    return `
      <section>
        <h2>Complete ${COURSE_LEVELS.length}-Level Touch Typing Roadmap (${BUILTIN_COURSE_LESSONS.length} Guided Lessons: 14 Free + 78 Pro)</h2>
        <p>Master 10-finger touch typing from home row anchors (A S D F J K L ;) through top row, bottom row, Shift capitalization, top-row numbers, punctuation, speed ladders (20 to 50 WPM), and official Indian government exam passages. Level 1 (Lessons 1–14) is free; Levels 2–11 (Lessons 15–92) unlock progressively as you advance. Browse the complete index on the <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/lessons'))}">All 92 Touch Typing Lessons hub</a>.</p>
        <ol>${levelList}</ol>
      </section>
      <section>
        <h2>10-Finger Home Row &amp; Keyboard Zone Reference</h2>
        <table>
          <thead><tr><th>Finger</th><th>Home Anchor Key</th><th>Assigned Keys</th><th>Technique Focus</th></tr></thead>
          <tbody>${fingerRows}</tbody>
        </table>
      </section>
      ${renderFaqSectionHtml('Touch Typing Course Frequently Asked Questions', TOUCH_TYPING_FAQS)}`;
  }

  if (route.page === 'efficiency-test') {
    return `
      <section>
        <h2>MS Word Formatting &amp; MS Excel Formula Efficiency Simulators</h2>
        <p>Many Indian state clerical and judicial recruitments—including Rajasthan High Court Clerk, RSSB LDC, MP CPCT, and district court ministerial exams—evaluate practical computer efficiency in addition to typing speed. Typing Wallah provides browser-based MS Word and MS Excel simulators with instant task-wise marks.</p>
        <ul>
          <li><strong>MS Word Efficiency Simulator (5 Papers):</strong> Practice heading typography, font family and size changes, Bold/Italic/Underline, paragraph alignment and justification, 1.5 and 2.0 line spacing, first-line indentation, bulleted lists, case conversion, highlighting, and global Find &amp; Replace.</li>
          <li><strong>MS Excel Efficiency Simulator (5 Papers):</strong> Practice structured data entry, live formula bar entry (=SUM, =AVERAGE, =MIN, =MAX, =COUNT, =IF, and arithmetic formulas), header styling, and Indian Rupee currency and percentage formatting.</li>
          <li><strong>Practice Mode &amp; Exam Mode:</strong> Use Practice Mode for live per-task verification checks and hints, or switch to Exam Mode for strict countdown timing and a full task-wise marks breakdown upon submission.</li>
          <li><strong>Free Starter Papers:</strong> Paper #1 of MS Word and Paper #1 of MS Excel are completely free to practice anytime; additional pro papers are marked for upcoming Pro tiers.</li>
        </ul>
      </section>`;
  }

  if (route.page === 'blog') {
    const articles = BLOG_POSTS.map(
      (post) =>
        `<article><h3><a href="${escapeHtml(toCanonicalUrl(baseUrl, `/blog/${post.slug}`))}">${escapeHtml(post.title)}</a></h3><p><strong>${escapeHtml(post.category)}</strong> • ${escapeHtml(post.author)} • ${escapeHtml(post.date)} • ${escapeHtml(post.readTime)}</p><p>${escapeHtml(post.summary)}</p></article>`
    ).join('');
    return `
      <section>
        <h2>Latest Government Typing Exam Preparation Guides</h2>
        ${articles}
      </section>
      <section>
        <h2>Practice Simulators Mentioned in Our Guides</h2>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-test'))}">Online Typing Test Simulator (1–15 Minutes)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT Typing Portal (English 30 WPM &amp; Hindi 20 WPM)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-typing-test'))}">Hindi Typing Master Hub (Remington GAIL &amp; InScript)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/english-typing-test'))}">English Typing Master Hub (SSC CHSL &amp; CGL DEST)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/learn-touch-typing'))}">Free 92-Lesson Touch Typing Course</a></li>
        </ul>
      </section>
      ${renderFaqSectionHtml('Typing Exam Preparation Frequently Asked Questions', BLOG_HUB_FAQS)}`;
  }

  if (route.page === 'exam-detail' && route.examId && EXAMS_DATA[route.examId]) {
    const exam = EXAMS_DATA[route.examId];
    const highlights = exam.patternSummary.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
    const instructionsList = exam.instructions.map((ins) => `<li>${escapeHtml(ins)}</li>`).join('');
    const directQuestions = new Set(buildExamDirectAnswers(exam).map((d) => d.question));
    const extraFaqs = mergeExamFaqs(exam).filter((f) => !directQuestions.has(f.question));
    const faqHtml = extraFaqs.length
      ? renderFaqSectionHtml(`${exam.name} Frequently Asked Questions`, extraFaqs)
      : '';
    const relatedExams = examsList
      .filter((e) => e.id !== exam.id)
      .sort((a, b) => {
        const same = (e: typeof exam) => (countryNameForExam(e) === countryNameForExam(exam) ? 0 : 1);
        return same(a) - same(b);
      })
      .slice(0, 6)
      .map(
        (e) =>
          `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, examHref(e.id)))}">${escapeHtml(e.name)} Typing Test</a></li>`
      )
      .join('');
    const detailedGuideHtml = renderGuideSectionsHtml(EXAM_DETAILED_GUIDES[exam.id]?.sections);
    const cpctPrimaryLinkHtml =
      exam.id === 'cpct'
        ? `<p>Looking for the full interactive 15-minute simulator and Hindi keyboard map? Open the primary <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT Typing Test Portal</a>.</p>`
        : '';
    return `
      ${cpctPrimaryLinkHtml}
      <section>
        <h2>${escapeHtml(exam.fullName)} — Official Specifications</h2>
        <ul>
          <li>Conducted By: ${escapeHtml(exam.conductedBy)}</li>
          <li>Duration: ${exam.durationMinutes} Minutes</li>
          ${exam.id === 'japan-nihongo-wapro-kentei'
            ? '<li>Japanese Qualifying Standard: Grade 2 = 500 characters in 10 minutes (50 characters a minute)</li>'
            : exam.id === 'japan-bunsho-nyuryoku-speed'
              ? '<li>Japanese Qualifying Standard: Grade 2 = 600 net characters in 10 minutes (60 characters a minute)</li>'
              : exam.id === 'korea-word-processor'
                ? '<li>Korean Practice Benchmark: 350 keystrokes a minute (타수), no published official cutoff</li>'
                : exam.id === 'korea-itq-hangul'
                  ? '<li>Korean Practice Benchmark: 400 keystrokes a minute (타수), no published official cutoff</li>'
                : exam.id === 'indonesia-cpns-admin'
                  ? '<li>Bahasa Indonesia Practice Benchmark: 35 WPM, no single national typing exam (agency SKB practical where set)</li>'
                  : exam.id === 'indonesia-court-transcriber'
                    ? '<li>Bahasa Indonesia Practice Benchmark: 350 characters a minute evidence (about 70 WPM), ad hoc figure, not a national standard</li>'
                  : exam.id === 'italy-concorso-amministrativo'
                    ? '<li>Italian Practice Benchmark: 200 battute a minute (40 WPM), no single national typing threshold (each bando sets its own rules)</li>'
                    : exam.id === 'italy-assemblea-segreteria'
                      ? '<li>Italian Practice Benchmark: 275 battute a minute (55 WPM), Assemblea Regionale Siciliana 2023 bando evidence, not a national standard</li>'
                    : exam.id === 'spain-cortes-generales'
                      ? '<li>Spanish Official Standard (BOE 2025): 250 net pulsaciones a minute for 10 minutes, each error penalises 5 pulsaciones, max 3 percent errors</li>'
                      : exam.id === 'spain-auxiliar-administrativo'
                        ? '<li>Spanish Practice Benchmark: 225 pulsaciones a minute (45 WPM), no single national figure (each bases sets its own minimum)</li>'
                      : exam.id === 'brazil-concurso-administrativo'
                        ? '<li>Portuguese Practice Benchmark: 120 toques líquidos a minute (24 WPM), no single national typing minimum (each edital sets its own formula)</li>'
                        : exam.id === 'brazil-escrivao-policia-civil'
                          ? '<li>Portuguese Practice Benchmark: 140 toques líquidos a minute (28 WPM), edital-set escrivão standard, errors deduct 2-3 toques in published examples</li>'
                        : exam.id === 'thailand-clerical-officer'
                          ? '<li>Thai Announcement Example: Thai 25 and English 25 net words a minute, old OCSC formula 4 keystrokes a word, 10 words deducted per wrong word</li>'
                          : exam.id === 'thailand-meeting-report-officer'
                            ? '<li>Thai Announcement Example: Thai 35 and English 25 net words a minute, old OCSC formula 4 keystrokes a word, 10 words deducted per wrong word</li>'
                            : exam.id === 'vietnam-van-thu-hanh-chinh'
                              ? '<li>Vietnamese Practice Benchmark: 40 WPM at 95 percent accuracy, no verified national typing cutoff (công chức exam has no standard typing stage)</li>'
                              : exam.id === 'vietnam-thu-ky-y-khoa'
                                ? '<li>Vietnamese Practice Benchmark: 50 WPM at 95 percent accuracy, employer-set thư ký standard, hospital advert evidence 50 từ a minute</li>'
              : exam.category === 'international'
                ? `<li>${escapeHtml(getExamNativeLabels(exam).primaryLanguage)} Practice Benchmark: ${escapeHtml(getExamNativeLabels(exam).benchmark ?? (exam.qualifyingEnglishWpm ? `${exam.qualifyingEnglishWpm} WPM ${getExamNativeLabels(exam).primaryLanguage}` : getExamBenchmarkLabel(exam)))}</li>${exam.qualifyingHindiWpm ? `<li>${escapeHtml(getExamNativeLabels(exam).devanagariLanguage ?? 'Devanagari')} Qualifying Speed: ${exam.qualifyingHindiWpm} WPM (Devanagari Unicode)</li>` : ''}`
                : `<li>English Qualifying Speed: ${exam.qualifyingEnglishWpm ? `${exam.qualifyingEnglishWpm} WPM` : 'Not Mandatory'}</li>
          <li>Hindi Qualifying Speed: ${exam.qualifyingHindiWpm ? `${exam.qualifyingHindiWpm} WPM (Mangal Unicode)` : 'Not Mandatory'}</li>`}
          <li>Accuracy Requirement: ${escapeHtml(exam.accuracyRequirement)}</li>
          <li>Scoring Method: ${escapeHtml(exam.scoringMethod || (exam.allowedErrorPercent !== undefined ? `Standard 5-char word count (${exam.allowedErrorPercent}% error allowance)` : 'Official NWPM scoring, no separate error limit'))}</li>
          <li>Supported Keyboards: ${escapeHtml(exam.category === 'international' ? getExamNativeLabels(exam).keyboard : exam.supportedKeyboards.map((k) => k === 'standard' ? 'Standard English QWERTY' : k.replace(/_/g, ' ')).join(', '))}</li>
        </ul>
      </section>
      ${renderExamAeoHtml(exam)}
      <section>
        <h2>Exam Pattern Summary &amp; Instructions</h2>
        <ul>${highlights}</ul>
        <ul>${instructionsList}</ul>
      </section>
      ${detailedGuideHtml}
      ${faqHtml}
      <section>
        <h2>Related Government Typing Exam Simulators</h2>
        <ul>${relatedExams}</ul>
      </section>`;
  }

  if (route.page === 'blog-post' && route.blogSlug) {
    const post = BLOG_POSTS.find((b) => b.slug === route.blogSlug);
    if (post) {
      const blocks = post.content
        .split(/\n{2,}/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((chunk) => {
          if (chunk.startsWith('### ')) {
            return `<h2>${escapeHtml(chunk.replace(/^###\s+/, ''))}</h2>`;
          }
          if (chunk.split('\n').every((line) => /^[-*]\s+/.test(line.trim()))) {
            const lis = chunk
              .split('\n')
              .map((line) => `<li>${escapeHtml(line.trim().replace(/^[-*]\s+/, '').replace(/\*\*/g, ''))}</li>`)
              .join('');
            return `<ul>${lis}</ul>`;
          }
          return `<p>${escapeHtml(chunk.replace(/\*\*/g, ''))}</p>`;
        })
        .join('');
      const otherPosts = BLOG_POSTS.filter((b) => b.slug !== post.slug)
        .map(
          (b) =>
            `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, `/blog/${b.slug}`))}">${escapeHtml(b.title)}</a></li>`
        )
        .join('');
      return `
        <article>
          <p><strong>Category:</strong> ${escapeHtml(post.category)} | <strong>Author:</strong> ${escapeHtml(post.author)} | <strong>Published:</strong> ${escapeHtml(post.date)} | <strong>Read Time:</strong> ${escapeHtml(post.readTime)}</p>
          ${blocks}
        </article>
        <section>
          <h2>More Typing Exam Preparation Guides</h2>
          <ul>${otherPosts}</ul>
        </section>`;
    }
  }

  if (route.page === 'exams') {
    const examCards = examsList
      .map(
        (ex) =>
          `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, examHref(ex.id)))}"><strong>${escapeHtml(ex.name)}</strong> (${escapeHtml(ex.fullName)})</a>: ${escapeHtml(ex.overview)}</li>`
      )
      .join('');
    return `<section><h2>All ${examsList.length} Government Typing Exam Simulators</h2><ul>${examCards}</ul></section>${renderFaqSectionHtml('Typing Exams Frequently Asked Questions', EXAMS_FAQS)}`;
  }

  if (route.page === 'countries') {
    const countryCards = ALL_COUNTRIES.map((country) => {
      const exams = examsForCountryAll(country, examsList);
      return `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, countryPath(country)))}"><strong>${escapeHtml(country.flag)} ${escapeHtml(country.name)} Typing Tests</strong></a> — ${exams.length} government typing exam profile${exams.length === 1 ? '' : 's'}, free practice without login.</li>`;
    }).join('');
    return `<section><h2>Typing Tests by Country (India + ${ALL_COUNTRIES.length - 1} Countries)</h2><ul>${countryCards}</ul></section>${renderFaqSectionHtml('Typing Tests by Country Frequently Asked Questions', COUNTRIES_FAQS)}`;
  }

  if (route.page === 'country' && route.countrySlug) {
    const country = countryBySlug(route.countrySlug);
    if (country) {
      const exams = examsForCountryAll(country, examsList);
      const examCards = exams
        .map(
          (ex) =>
            `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, examHref(ex.id)))}"><strong>${escapeHtml(ex.name)}</strong> (${escapeHtml(ex.fullName)})</a> — ${ex.durationMinutes} min, ${escapeHtml(getExamNativeLabels(ex).primaryLanguage)}, ${escapeHtml(getExamBenchmarkLabel(ex))}: ${escapeHtml(ex.overview)}</li>`
        )
        .join('');
      const otherLinks = ALL_COUNTRIES.filter((c) => c.name !== country.name)
        .map(
          (c) =>
            `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, countryPath(c)))}">${escapeHtml(c.flag)} ${escapeHtml(c.name)} Typing Tests</a></li>`
        )
        .join('');
      const seo = getCountrySeoContent(country, exams);
      const faqHtml = seo.faqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('');
      const officialLinks = seo.officialLinks
        ? `<p>${seo.officialLinks
            .map(
              (l) =>
                `<a href="${escapeHtml(l.href)}" rel="noopener">${escapeHtml(l.label)}</a>`
            )
            .join(' · ')}</p>`
        : '';
      const nepalLinks =
        country.name === 'Nepal'
          ? `<p><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/exam/nepal-lok-sewa'))}">Nepal Lok Sewa typing test</a> · <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/exam/nepal-computer-operator'))}">Nepal Computer Operator typing test</a> · <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/exam/nepal-rastra-bank-typist'))}">Nepal Rastra Bank typist test</a> · <a href="https://psc.gov.np" rel="noopener">Verify at Lok Sewa Aayog (psc.gov.np)</a></p>`
          : '';
      return `<section><h2>${escapeHtml(country.name)} Government Typing Exams (${exams.length})</h2><ul>${examCards}</ul><p>Verify the exact rules in your official advertisement or notice. TypingWallah is not affiliated with any government body.</p></section><section lang="${escapeHtml(seo.lang)}"><h2>${escapeHtml(seo.heading)}</h2><p>${escapeHtml(seo.intro)}</p><p>${escapeHtml(seo.quickAnswer)}</p>${faqHtml}${nepalLinks}${officialLinks}<p><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-speed-test'))}">Free typing speed test</a> · <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/wpm-calculator'))}">WPM calculator</a> · <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/daily-challenge'))}">Daily typing challenge</a> · <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/blog/global-typing-exams-guide'))}">Global typing exams guide</a></p></section><section><h2>Other Countries</h2><ul>${otherLinks}</ul></section>`;
    }
  }

  if (route.page === 'pricing') {
    const freeFeats = FREE_PLAN.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
    const upcoming = UPCOMING_PAID_PLANS.map(
      (p) => `<li><strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.priceDisplay)} ${escapeHtml(p.billingCycleLabel)}) — ${escapeHtml(p.badgeText)}: ${escapeHtml(p.description)}</li>`
    ).join('');
    return `
      <section>
        <h2>${escapeHtml(FREE_PLAN.name)} (${escapeHtml(FREE_PLAN.priceDisplay)})</h2>
        <ul>${freeFeats}</ul>
      </section>
      <section>
        <h2>Upcoming Premium Plans</h2>
        <ul>${upcoming}</ul>
      </section>
      ${renderFaqSectionHtml('Pricing Frequently Asked Questions', PRICING_FAQS)}`;
  }

  if (route.page === 'lessons') {
    const totalLessons = BUILTIN_COURSE_LESSONS.length;
    const freeCount = BUILTIN_COURSE_LESSONS.filter((l) => !l.isPro).length;
    const proCount = totalLessons - freeCount;

    const jumpNav = COURSE_LEVELS.map(
      (lvl) => `<a href="#level-${lvl.level}">L${lvl.level}: ${escapeHtml(lvl.title)}</a>`
    ).join(' | ');

    const groupedSections = COURSE_LEVELS.map((lvl) => {
      const levelLessons = BUILTIN_COURSE_LESSONS.filter((l) => l.level === lvl.level).sort(
        (a, b) => a.lessonNumber - b.lessonNumber
      );
      const itemsHtml = levelLessons
        .map((lesson) => {
          const lessonUrl = toCanonicalUrl(baseUrl, `/learn-touch-typing?lesson=${lesson.lessonNumber}`);
          const accessLabel = lesson.isPro ? 'Advanced (Free Now)' : 'Free Starter';
          return `<li><a href="${escapeHtml(lessonUrl)}">Lesson ${lesson.lessonNumber}: ${escapeHtml(lesson.titleEnglish)}</a> (${accessLabel} — ${lesson.targetWpm} WPM, ${lesson.minAccuracy}% accuracy, ${lesson.durationSeconds}s) — ${escapeHtml(lesson.description)}</li>`;
        })
        .join('');
      return `
        <section id="level-${lvl.level}">
          <h2>${escapeHtml(lvl.name)} — ${escapeHtml(lvl.title)} (Lessons ${lvl.startLesson}–${lvl.endLesson}, ${levelLessons.length} lessons)</h2>
          <p>${escapeHtml(lvl.description)}</p>
          <ul>${itemsHtml}</ul>
        </section>`;
    }).join('');

    return `
      <section>
        <h2>Curriculum Overview (${totalLessons} Lessons Across ${COURSE_LEVELS.length} Levels)</h2>
        <p>Total Lessons: <strong>${totalLessons}</strong> | Levels: <strong>${COURSE_LEVELS.length}</strong> | All ${totalLessons} lessons are free right now while Pro plans are coming soon; lessons unlock one by one as you master each skill (Free Starter: <strong>${freeCount}</strong> | Advanced, free now: <strong>${proCount}</strong>).</p>
        <nav aria-label="Course Levels">${jumpNav}</nav>
      </section>
      ${groupedSections}
      ${renderFaqSectionHtml('Typing Lessons Frequently Asked Questions', LESSONS_FAQS)}`;
  }

  if (route.page === 'cpct') {
    const cpct = EXAMS_DATA.cpct;
    const cpctGuideHtml = renderGuideSectionsHtml(EXAM_DETAILED_GUIDES.cpct?.sections);
    return `
      <section id="cpct-jan-2027-banner" style="padding:16px;border:1px solid #f59e0b;border-radius:12px;background:#fffbeb;margin-bottom:20px">
        <p><strong>MP CPCT January 2027 Exam Dates: 8-10 January 2027</strong></p>
        <p>Practice for the 8-10 January 2027 MP CPCT examination with 15-minute English (30 WPM) and Hindi Mangal (20 WPM) timed mock tests. Always verify final schedule and admit card details on the official portal (cpct.mp.gov.in).</p>
      </section>
      <section id="cpct-official-rules-table">
        <h2>MP CPCT Official Exam Rules &amp; Qualifying Speeds</h2>
        <p>${escapeHtml(cpct.overview)}</p>
        <table>
          <thead><tr><th>Parameter</th><th>Verified Rule Detail</th></tr></thead>
          <tbody>
            <tr><td>Conducted By</td><td>${escapeHtml(cpct.conductedBy)}</td></tr>
            <tr><td>January 2027 Exam Dates</td><td>8-10 January 2027</td></tr>
            <tr><td>English Qualifying Speed</td><td><strong>${cpct.qualifyingEnglishWpm} WPM</strong> (15 minutes actual test + 5-minute mock trial)</td></tr>
            <tr><td>Hindi Qualifying Speed</td><td><strong>${cpct.qualifyingHindiWpm} WPM</strong> (15 minutes Mangal Unicode actual test + 10-minute mock trial)</td></tr>
            <tr><td>MCQ Written Section</td><td>75 Multiple-Choice Questions (75 minutes) covering IT, MS Office &amp; reasoning</td></tr>
            <tr><td>Supported Hindi Layouts</td><td>Remington GAIL &amp; InScript (Mangal Unicode)</td></tr>
            <tr><td>Backspace &amp; Editing</td><td>Backspace is permitted; only exactly correct words count towards NWPM, incorrect words earn no net speed</td></tr>
            <tr><td>Scoring Formula</td><td>${escapeHtml(cpct.scoringMethod || cpct.accuracyRequirement)}</td></tr>
            <tr><td>Scorecard Scaled Score</td><td>English: 30–40 NWPM = 50%, 41–50 = 60%, 51–60 = 70%, 61–70 = 80%, 71–80 = 90%, 81+ = 100%. Hindi: 20–25 NWPM = 50%, 26–30 = 60%, 31–35 = 70%, 36–40 = 80%, 41–50 = 90%, 51+ = 100%. No letter grades and no separate accuracy/error % cutoff.</td></tr>
          </tbody>
        </table>
      </section>
      <section id="cpct-hindi-practice-section">
        <h2>MP CPCT Hindi Typing Practice (20 WPM, Mangal Unicode)</h2>
        <p>Prepare for the mandatory 15-minute Hindi section using verified Mangal Unicode keyboard layouts supported in MP CPCT.</p>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/remington-gail-hindi-typing'))}">Remington GAIL Hindi Typing Practice (Visual Order)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/inscript-hindi-typing'))}">InScript (BIS IS 13194) Hindi Typing Practice</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-typing-test'))}">Hindi Typing Test Hub (Mangal Unicode Mock Tests)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/hindi-font-converter'))}">Kruti Dev 010 to Mangal Unicode Passage Converter</a></li>
        </ul>
      </section>
      <section id="cpct-english-practice-section">
        <h2>MP CPCT English Typing Practice (30 WPM, QWERTY)</h2>
        <p>Build steady speed and accuracy above the 30 WPM English qualifying threshold using 15-minute timed passages and progressive drills.</p>
        <ul>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/english-typing-test'))}">English Typing Test Simulator (Timed Mock Tests)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-test'))}">Full Exam Mode Typing Simulator (1–15 Min)</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/custom-typing-test'))}">Custom Typing Test — Paste Your Own Passage</a></li>
          <li><a href="${escapeHtml(toCanonicalUrl(baseUrl, '/lessons'))}">All 92 Touch Typing Lessons by Level</a></li>
        </ul>
      </section>
      ${cpctGuideHtml}
      ${renderFaqSectionHtml('MP CPCT Typing Test Frequently Asked Questions', mergeExamFaqs(cpct))}`;
  }

  if (route.page === 'leaderboard') {
    const formulaItems = LEADERBOARD_SCORING_GUIDE.formulaBullets
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join('');
    return `
      <section>
        <h2>Typing Speed Rankings</h2>
        <p>Typing Wallah ranks only server-verified scores: a signed-in result is recomputed on our server against the official passage before it is published. Guest scores stay on your device and are never ranked, and no fake or seeded entries are shown.</p>
        <h3>Daily Competition</h3>
        <p>Every day everyone types the same <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/daily-challenge'))}">daily challenge passage</a>. Finish it signed in to publish a verified score, build your streak, and challenge a friend with your result link.</p>
        <ul>
          <li>Filter rankings across English QWERTY and Hindi Mangal (Remington GAIL &amp; InScript) mock tests.</li>
          <li>Compare your Net WPM against qualifying benchmarks for <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/exam/ssc-chsl'))}">SSC CHSL (35 WPM)</a>, <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/mp-cpct-typing-test'))}">MP CPCT (30/20 WPM)</a>, <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/exam/rrb-ntpc'))}">RRB NTPC (30/25 WPM)</a>, and <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/exam/patna-hc'))}">Patna High Court (40/30 WPM)</a>.</li>
          <li>Start a <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/typing-test'))}">timed typing test</a> to record your score locally or sync it to your account.</li>
        </ul>
      </section>
      <section>
        <h2>${escapeHtml(LEADERBOARD_SCORING_GUIDE.heading)}</h2>
        <p>${escapeHtml(LEADERBOARD_SCORING_GUIDE.intro)}</p>
        <ul>${formulaItems}</ul>
        <p>${escapeHtml(LEADERBOARD_SCORING_GUIDE.policyParagraph)}</p>
      </section>
      ${renderBenchmarkTableHtml('Official Government Exam Speed & Accuracy Cutoffs', EXAM_SPEED_BENCHMARKS.slice(0, 7), baseUrl, 'both')}${renderFaqSectionHtml('Leaderboard Frequently Asked Questions', LEADERBOARD_FAQS)}`;
  }

  if (route.page === 'about') {
    return `
      <section>
        <h2>Built for Government Exam Typing Candidates Worldwide</h2>
        <p>Typing Wallah was created to give candidates preparing for clerical, court, police and data-entry typing tests in India and 41 other countries a free, browser-based simulator that mirrors official test conditions without requiring third-party font installations.</p>
        <ul>
          <li>Covers ${examsList.length} government and employer typing profiles across 42 countries, from MP CPCT and SSC CHSL in India to Nepal Lok Sewa, USA Federal Clerk and UK NHS Medical Secretary.</li>
          <li>Supports English QWERTY, Hindi Mangal Unicode (Remington GAIL and InScript) and native-language practice with Unicode NFC normalization and grapheme-accurate mistake scoring.</li>
          <li>Includes a structured ${BUILTIN_COURSE_LESSONS.length}-lesson touch typing curriculum across ${COURSE_LEVELS.length} levels from Home Row to 50 WPM exam preparation.</li>
        </ul>
      </section>`;
  }

  if (route.page === 'contact') {
    return `
      <section>
        <h2>How to Reach the Typing Wallah Team</h2>
        <p>Have a suggestion for a new country or government exam typing passage, noticed a keyboard key-mapping edge case, or need help with your account? Use the contact form on this page to reach our editorial and engineering team.</p>
        <ul>
          <li><strong>Passage &amp; Exam Pattern Requests:</strong> Share official recruitment notification details so we can verify speed cutoffs and error rules accurately.</li>
          <li><strong>Keyboard &amp; Scoring Feedback:</strong> Report browser and keyboard layout behavior (QWERTY, Remington GAIL, InScript, QWERTZ, AZERTY and others) along with your operating system and keyboard model.</li>
          <li><strong>Account &amp; Privacy Inquiries:</strong> Request data assistance or review our <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/privacy-policy'))}">Privacy Policy</a>.</li>
        </ul>
      </section>`;
  }

  if (route.page === 'privacy') {
    return `
      <section>
        <h2>Privacy, Keystroke Protection &amp; Google Analytics Consent Mode</h2>
        <p>Typing Wallah evaluates keystrokes inside browser memory and never transmits names, emails, passwords, account user IDs, or typed passage text to external analytics providers.</p>
        <p>On www.typingwallah.co.in, Google Analytics 4 (G-WRWX7VVTMR) runs in consent mode: before you accept, only cookieless anonymous counting happens; cookies and custom events (exam type, typing language, keyboard layout, test duration, WPM, accuracy) start only after you accept, denying turns analytics fully off, and Do Not Track is respected.</p>
        <p>Signed-in accounts sync through Supabase (new accounts) with Firebase as fallback for older accounts, storing personal test results and learning progress under user-scoped security rules. You can revoke analytics consent or sign out at any time.</p>
      </section>`;
  }

  if (route.page === 'terms') {
    return `
      <section>
        <h2>Acceptable Use &amp; Fair Play Guidelines</h2>
        <p>By using Typing Wallah, you agree to use the English and Hindi typing simulators, touch-typing course, and leaderboard responsibly for lawful educational practice.</p>
        <ul>
          <li><strong>Fair Leaderboard Conduct:</strong> Automated typing scripts, copy-paste macros, and forged network payloads are prohibited and rejected by server-side verification and rate limits.</li>
          <li><strong>Educational Accuracy:</strong> Exam speed benchmarks are compiled from public notifications for practice guidance; always confirm final rules on official recruitment portals.</li>
          <li><strong>Free Practice Access:</strong> All core typing simulators, passages, and lessons remain open for practice without payment obligations.</li>
        </ul>
      </section>`;
  }

  if (route.page === 'disclaimer') {
    return `
      <section>
        <h2>Independent Educational Platform — Non-Affiliation Notice</h2>
        <p>Typing Wallah is an independent online educational platform created exclusively for typing skill preparation. Typing Wallah is not affiliated with, endorsed by, authorized by, or officially connected with Physics Wallah, MAP_IT (MP CPCT), Staff Selection Commission (SSC), Railway Recruitment Boards (RRB), Delhi Police, Supreme Court of India, State High Courts, UPSSSC, BSSC, DSSSB, or any government department.</p>
        <p>All examination names, qualifying WPM targets, key-depression targets, and mistake formulas are referenced purely for mock test training. Candidates must verify official exam circulars directly on respective government websites.</p>
      </section>`;
  }

  return `
    <section>
      <h2>Explore Typing Wallah</h2>
      <p>Practice free English and Hindi government exam typing tests with real-time Gross WPM, Net WPM, KDPH, and exam-specific mistake analytics across ${examsList.length} recruitment exam simulators.</p>
    </section>`;
}

function upsertSocialImageTags(html: string, baseUrl: string, altText: string = SITE_OG_IMAGE_ALT): string {
  const ogImageUrl = escapeHtml(`${baseUrl}${SITE_OG_IMAGE_PATH}`);
  const ogImageAlt = escapeHtml(altText);
  let out = html;
  out = upsertHeadTag(
    out,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${ogImageUrl}" />`
  );
  out = upsertHeadTag(
    out,
    /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:width" content="${SITE_OG_IMAGE_WIDTH}" />`
  );
  out = upsertHeadTag(
    out,
    /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:height" content="${SITE_OG_IMAGE_HEIGHT}" />`
  );
  out = upsertHeadTag(
    out,
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${ogImageAlt}" />`
  );
  out = upsertHeadTag(
    out,
    /<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:card" content="summary_large_image" />`
  );
  out = upsertHeadTag(
    out,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${ogImageUrl}" />`
  );
  out = upsertHeadTag(
    out,
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${ogImageAlt}" />`
  );
  return out;
}

function injectRouteIntoTemplate(templateHtml: string, route: PublicSeoRoute, baseUrl: string): string {
  const canonicalUrl = toCanonicalUrl(baseUrl, route.canonicalPath || route.path);
  const escapedTitle = escapeHtml(route.title);
  const escapedDesc = escapeHtml(route.description);
  const escapedUrl = escapeHtml(canonicalUrl);
  const escapedSiteName = escapeHtml(SITE_NAME);
  const ogType = route.isArticle ? 'article' : 'website';
  const jsonLd = buildJsonLd(route, baseUrl);

  let html = templateHtml;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`);

  // Upsert all SEO, Open Graph, Twitter, and Canonical tags (never duplicate tags from index.html)
  html = upsertHeadTag(
    html,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${INDEXABLE_ROBOTS_DIRECTIVE}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapedDesc}" />`
  );
  html = upsertHeadTag(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapedUrl}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:site_name" content="${escapedSiteName}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapedUrl}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapedTitle}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapedDesc}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${ogType}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapedTitle}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapedDesc}" />`
  );
  html = upsertSocialImageTags(html, baseUrl, route.title);
  html = upsertHeadTag(
    html,
    /<script\s+id="typing-wallah-jsonld"[\s\S]*?<\/script>/i,
    `<script id="typing-wallah-jsonld" type="application/ld+json">${jsonLd}</script>`
  );

  // Inject rich crawlable semantic HTML inside #root matching React page content (replaced seamlessly on React mount)
  // Week 3 leakage fix: non-India country pages get no CPCT/Hindi/SSC/RRB
  // header/footer links in prerendered HTML. India/general pages unchanged.
  const isNonIndiaCountryRoute =
    route.page === 'country' && !!route.countrySlug && route.countrySlug !== 'india';
  const indiaOnlyHrefs = new Set([
    '/mp-cpct-typing-test',
    '/hindi-typing-test',
    '/remington-gail-hindi-typing',
    '/remington-cbi-hindi-typing',
    '/inscript-hindi-typing',
    '/hindi-font-converter',
    '/exam/ssc-chsl',
    '/exam/ssc-cgl-dest',
    '/exam/rrb-ntpc',
    '/exam/patna-hc'
  ]);
  const keepLink = (href: string) => !isNonIndiaCountryRoute || !indiaOnlyHrefs.has(href);
  const headerLinks = [
    { href: '/', label: 'Home' },
    { href: '/typing-test', label: 'Typing Test' },
    { href: '/typing-speed-test', label: 'Speed Test' },
    { href: '/mp-cpct-typing-test', label: 'MP CPCT' },
    { href: '/english-typing-test', label: 'English Typing' },
    { href: '/hindi-typing-test', label: 'Hindi Typing' },
    { href: '/lessons', label: '92 Lessons' },
    { href: '/learn-touch-typing', label: 'Touch Typing' },
    { href: '/daily-challenge', label: 'Daily Challenge' },
    { href: '/passages', label: 'Passage Library' },
    { href: '/exams', label: 'Govt Exams' },
    { href: '/countries', label: 'Countries' },
    { href: '/blog', label: 'Blog' }
  ]
    .filter((link) => keepLink(link.href))
    .map((link) => `<a href="${escapeHtml(toCanonicalUrl(baseUrl, link.href))}">${escapeHtml(link.label)}</a>`)
    .join(' | ');

  const footerGroups: Array<{ heading: string; links: Array<{ href: string; label: string }> }> = [
    {
      heading: 'Government Exams',
      links: [
        { href: '/mp-cpct-typing-test', label: 'MP CPCT Typing Test January 2027' },
        { href: '/exam/ssc-chsl', label: 'SSC CHSL Typing Test' },
        { href: '/exam/ssc-cgl-dest', label: 'SSC CGL DEST Typing Test' },
        { href: '/exam/rrb-ntpc', label: 'RRB NTPC Typing Test' },
        { href: '/exam/patna-hc', label: 'Patna High Court Typing Test' },
        { href: '/exams', label: `All ${Object.keys(EXAMS_DATA).length} Govt Exam Simulators` }
      ]
    },
    {
      heading: 'Popular Countries',
      links: [
        { href: '/countries', label: 'Typing tests by country' },
        { href: '/country/india', label: 'India typing test' },
        { href: '/country/nepal', label: 'Nepal typing test' },
        { href: '/country/philippines', label: 'Philippines typing test' },
        { href: '/country/bangladesh', label: 'Bangladesh typing test' },
        { href: '/country/usa', label: 'USA typing test' },
        { href: '/country/uk', label: 'UK typing test' },
        { href: '/country/canada', label: 'Canada typing test' },
        { href: '/country/australia', label: 'Australia typing test' }
      ]
    },
    {
      heading: 'Typing Practice & Tools',
      links: [
        { href: '/typing-speed-test', label: 'Typing Speed Test (15/30/60 sec)' },
        { href: '/typing-test', label: 'Online Typing Test Simulator' },
        { href: '/english-typing-test', label: 'English Typing Test' },
        { href: '/hindi-typing-test', label: 'Hindi Typing Test (Mangal)' },
        { href: '/remington-gail-hindi-typing', label: 'Remington GAIL Hindi Typing' },
        { href: '/remington-cbi-hindi-typing', label: 'Remington CBI Hindi Typing' },
        { href: '/inscript-hindi-typing', label: 'InScript Hindi Typing' },
        { href: '/lessons', label: 'All 92 Touch Typing Lessons' },
        { href: '/learn-touch-typing', label: 'Interactive Touch Typing Course' },
        { href: '/efficiency-test', label: 'MS Word & Excel Efficiency Test' },
        { href: '/hindi-font-converter', label: 'Hindi Font Converter' },
        { href: '/wpm-calculator', label: 'WPM & KDPH Calculator' },
        { href: '/custom-typing-test', label: 'Custom Typing Test' },
        { href: '/daily-challenge', label: 'Daily Typing Challenge' },
        { href: '/passages', label: 'Exam Passage Library' },
        { href: '/free-typing-pdfs', label: 'Free Typing Practice PDFs' }
      ]
    },
    {
      heading: 'Platform & Legal',
      links: [
        { href: '/', label: 'Home' },
        { href: '/leaderboard', label: 'Leaderboard' },
        { href: '/pricing', label: 'Pricing & Plans' },
        { href: '/blog', label: 'Preparation Guides' },
        { href: '/about', label: 'About TypingWallah' },
        { href: '/contact', label: 'Contact Support' },
        { href: '/privacy-policy', label: 'Privacy Policy' },
        { href: '/terms-and-conditions', label: 'Terms & Conditions' },
        { href: '/disclaimer', label: 'Disclaimer' }
      ]
    }
  ];

  const footerNavHtml = footerGroups
    .map((group) => ({ ...group, links: group.links.filter((link) => keepLink(link.href)) }))
    .filter((group) => group.links.length > 0)
    .map(
      (group) =>
        `<div><h3>${escapeHtml(group.heading)}</h3><ul>${group.links
          .map(
            (link) =>
              `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, link.href))}">${escapeHtml(link.label)}</a></li>`
          )
          .join('')}</ul></div>`
    )
    .join('');

  const breadcrumbItemsHtml = route.breadcrumbs
    .map((crumb, idx) => {
      const isLast = idx === route.breadcrumbs.length - 1;
      const href = escapeHtml(toCanonicalUrl(baseUrl, crumb.path));
      const label = escapeHtml(crumb.label);
      return isLast
        ? `<li aria-current="page"><a href="${href}">${label}</a></li>`
        : `<li><a href="${href}">${label}</a></li>`;
    })
    .join('');

  const richBody = buildRichRouteContent(route, baseUrl);
  const relatedLinksHtml = buildRelatedLinksHtml(route, baseUrl);

  const prerenderBody = `<div style="max-width:960px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;color:#0f172a">
      <header style="padding-bottom:12px;margin-bottom:16px;border-bottom:1px solid #e2e8f0">
        <a href="${escapeHtml(toCanonicalUrl(baseUrl, '/'))}" style="font-weight:800;font-size:18px;color:#0f172a;text-decoration:none">${escapeHtml(SITE_NAME)}</a>
        <nav aria-label="Header Navigation" style="font-size:13px;color:#2563eb;margin-top:8px">${headerLinks}</nav>
      </header>
      <main>
        <nav aria-label="Breadcrumb" style="font-size:13px;color:#475569;margin-bottom:12px"><ol style="display:flex;flex-wrap:wrap;gap:6px;list-style:none;padding:0;margin:0">${breadcrumbItemsHtml}</ol></nav>
        <h1 style="font-size:28px;font-weight:800;color:#0f172a;margin:0 0 12px">${escapeHtml(route.h1)}</h1>
        <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px">${escapeHtml(route.summary)}</p>
        ${richBody}
        ${relatedLinksHtml}
      </main>
      <footer style="margin-top:28px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:13px;color:#334155">
        <nav aria-label="Footer Navigation">${footerNavHtml}</nav>
        <p style="margin-top:12px;font-size:12px;color:#64748b">${escapeHtml(SITE_NAME)} — Independent exam typing preparation platform.</p>
      </footer>
    </div>`;

  html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${prerenderBody}</div>`);
  return html;
}

function buildNoindexShellHtml(templateHtml: string, route: PrivateNoindexRoute, baseUrl: string): string {
  const canonicalUrl = toCanonicalUrl(baseUrl, route.path);
  const escapedTitle = escapeHtml(route.title);
  const escapedDesc = escapeHtml(route.description);
  const escapedUrl = escapeHtml(canonicalUrl);

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`);
  html = upsertHeadTag(
    html,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="noindex, nofollow" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapedDesc}" />`
  );
  html = upsertHeadTag(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapedUrl}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapedUrl}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapedTitle}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapedDesc}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapedTitle}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapedDesc}" />`
  );
  html = upsertSocialImageTags(html, baseUrl);
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root"><main style="max-width:720px;margin:48px auto;padding:24px;font-family:system-ui,sans-serif"><h1>${escapeHtml(route.h1)}</h1><p>${escapedDesc}</p></main></div>`
  );
  return html;
}

function build404Html(templateHtml: string, baseUrl: string): string {
  const title = `Page Not Found (404) | ${TITLE_BRAND}`;
  const desc = 'The requested page could not be found on Typing Wallah.';
  const notFoundUrl = `${baseUrl}/404`;
  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = upsertHeadTag(
    html,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="noindex, nofollow" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(desc)}" />`
  );
  html = upsertHeadTag(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(notFoundUrl)}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(notFoundUrl)}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(desc)}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(desc)}" />`
  );
  html = upsertSocialImageTags(html, baseUrl);
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root"><main style="max-width:720px;margin:48px auto;padding:24px;text-align:center;font-family:system-ui,sans-serif"><h1>Page Not Found</h1><p>${escapeHtml(desc)}</p><p><a href="${escapeHtml(baseUrl)}/">Return to Typing Wallah Home</a></p></main></div>`
  );
  return html;
}

function generateSitemapXml(routes: PublicSeoRoute[], baseUrl: string): string {
  const buildDate = new Date().toISOString().split('T')[0];
  const lastmodFor = (route: PublicSeoRoute): string => {
    if (route.examId && EXAMS_DATA[route.examId]?.lastVerified) return EXAMS_DATA[route.examId].lastVerified;
    if (route.blogSlug) {
      const post = BLOG_POSTS.find((p) => p.slug === route.blogSlug);
      const parsed = post ? new Date(post.date) : null;
      if (parsed && !Number.isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0];
    }
    return buildDate;
  };
  const urls = routes
    .filter((route) => !route.excludeFromSitemap)
    .map((route) => {
      const loc = `${baseUrl}${route.path === '/' ? '/' : route.path}`;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${lastmodFor(route)}</lastmod>`,
        `    <changefreq>${route.changefreq}</changefreq>`,
        `    <priority>${route.priority}</priority>`,
        '  </url>'
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * Image sitemap (2 Jan 2027 image-SEO audit): the site has no in-page
 * <img> photos, so each indexable page's primary/OG image is listed
 * with the page title. Same route set as sitemap.xml.
 */
function generateImageSitemapXml(routes: PublicSeoRoute[], baseUrl: string): string {
  const imageLoc = `${baseUrl}${SITE_OG_IMAGE_PATH}`;
  const urls = routes
    .filter((route) => !route.excludeFromSitemap)
    .map((route) => {
      const loc = `${baseUrl}${route.path === '/' ? '/' : route.path}`;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        '    <image:image>',
        `      <image:loc>${escapeXml(imageLoc)}</image:loc>`,
        `      <image:title>${escapeXml(route.title)}</image:title>`,
        '    </image:image>',
        '  </url>'
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

/**
 * Generates robots.txt without blocking private pages (/admin, /dashboard, /referrals, /404)
 * so search engines can crawl them and honor their `noindex, nofollow` meta & X-Robots-Tag directives.
 * Only internal JSON API endpoints (/api/) are disallowed.
 */
const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent'
];

function generateRobotsTxt(baseUrl: string): string {
  // GEO: AI search/answer crawlers are explicitly welcome on public pages
  // so ChatGPT Search, Perplexity, Claude and Google AI can cite exam pages.
  const aiBlocks = AI_CRAWLERS.flatMap((bot) => [
    `User-agent: ${bot}`,
    'Allow: /',
    'Disallow: /api/',
    ''
  ]);
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    ...aiBlocks,
    `Sitemap: ${baseUrl}/sitemap.xml`,
    `Sitemap: ${baseUrl}/sitemap-images.xml`,
    ''
  ].join('\n');
}

function generateLlmsTxt(baseUrl: string): string {
  const exams = Object.values(EXAMS_DATA);
  const countryLines = ALL_COUNTRIES.map((country) => {
    const count = examsForCountryAll(country, exams).length;
    return `- [${country.name} typing tests](${baseUrl}${countryPath(country)}): ${count} government typing exam profile${count === 1 ? '' : 's'}`;
  });
  const examLines = exams.map(
    (exam) =>
      `- [${exam.name} typing test](${baseUrl}${examHref(exam.id)}): ${getExamBenchmarkLabel(exam)}, ${exam.durationMinutes} minutes, ${getExamNativeLabels(exam).primaryLanguage}. Official source: ${exam.officialSource} (pattern last checked ${exam.lastVerified}; confirm the latest notice on the exam page)`
  );
  return [
    '# TypingWallah',
    '',
    `> Free typing test practice for government exams worldwide: ${exams.length} exam simulators across India + ${ALL_COUNTRIES.length - 1} countries, with exam-specific timers, qualifying speeds, keyboard layouts and scoring rules. Guest practice needs no login. TypingWallah is an independent practice platform, not affiliated with any government body; benchmarks come from official notices or published advertisements where available, and each exam page links its official source with a last-verified date.`,
    '',
    '## Key pages',
    '',
    `- [All typing exams](${baseUrl}/exams): directory of every exam simulator`,
    `- [Typing tests by country](${baseUrl}/countries): country-wise exam index`,
    `- [Free typing test](${baseUrl}/typing-test): general timed practice`,
    `- [Typing speed test](${baseUrl}/typing-speed-test): clean 15, 30 or 60 second WPM and accuracy test with a weak-key drill, free for guests`,
    `- [Hindi typing test](${baseUrl}/hindi-typing-test): Mangal Unicode practice`,
    `- [Daily typing challenge](${baseUrl}/daily-challenge): one shared passage every day`,
    `- [WPM calculator](${baseUrl}/wpm-calculator): speed, accuracy and KDPH calculator`,
    `- [MP CPCT typing test](${baseUrl}/mp-cpct-typing-test): Hindi Mangal and English mock tests for the January 2027 CPCT`,
    `- [Touch typing lessons](${baseUrl}/lessons): 92 guided lessons by level`,
    `- [Free typing PDFs](${baseUrl}/free-typing-pdfs): CPCT Hindi and English practice passages`,
    `- [Custom typing test](${baseUrl}/custom-typing-test): paste your own Hindi or English passage`,
    `- [Hindi font converter](${baseUrl}/hindi-font-converter): Kruti Dev 010 to Mangal Unicode`,
    `- [Leaderboard](${baseUrl}/leaderboard): server-verified typing scores only`,
    `- [Sitemap](${baseUrl}/sitemap.xml)`,
    '',
    '## Countries',
    '',
    ...countryLines,
    '',
    '## Exams',
    '',
    ...examLines,
    '',
    '## Common Questions (seedha jawab)',
    '',
    '- **CPCT typing me kitni speed chahiye?** MP CPCT me Hindi aur English dono typing hoti hai; qualifying speed aur niyam official notice ke hisaab se page par diye hain: ' + baseUrl + '/mp-cpct-typing-test',
    '- **Hindi typing test free me kahan dein?** TypingWallah par Mangal Unicode aur Remington (KrutiDev-style) dono layout me free Hindi typing test hai, bina login ke: ' + baseUrl + '/hindi-typing-test',
    '- **WPM kaise check karein?** ' + baseUrl + '/typing-speed-test par 15, 30 ya 60 second ka test dekar WPM aur accuracy turant milti hai.',
    '- **SSC CHSL typing me kitni speed chahiye?** Exam-wise speed, time aur scoring niyam har exam page par official source ke saath diye hain: ' + baseUrl + '/exams',
    '- **Kya login zaroori hai?** Nahi, guest practice bina login ke hoti hai.',
    ''
  ].join('\n');
}

async function bundleServerLib(): Promise<void> {
  const entryContent = `
export { verifyAndScoreResultServerSide, verifyLeaderboardSubmissionPayload, checkSubmissionRateLimit, checkIpBurstRateLimit, resolveServerVerifiedLeaderboardEligibility } from './src/services/resultVerification';
export { isKnownSpaPath, getAllPublicSeoRoutes } from './src/utils/seoRoutes';
export { getSiteBaseUrl } from './src/config/siteConfig';
`;
  await esbuild({
    stdin: {
      contents: entryContent,
      resolveDir: ROOT_DIR,
      loader: 'ts'
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node22',
    outfile: path.join(DIST_DIR, 'server-lib.mjs'),
    logLevel: 'silent'
  });
}

async function main() {
  const baseUrl = getSiteBaseUrl();
  const routes = getAllPublicSeoRoutes();

  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ directory not found. Run `vite build` before prerendering.');
  }

  // 1. Bundle lightweight server runtime helper so native `node server.ts` runs with zero TS loader overhead
  await bundleServerLib();

  // 2. Generate sitemap.xml and robots.txt in both public/ and dist/
  const sitemapXml = generateSitemapXml(routes, baseUrl);
  const robotsTxt = generateRobotsTxt(baseUrl);

  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8');
  const imageSitemapXml = generateImageSitemapXml(routes, baseUrl);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap-images.xml'), imageSitemapXml, 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap-images.xml'), imageSitemapXml, 'utf-8');
  const llmsTxt = generateLlmsTxt(baseUrl);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf-8');

  // 3. Pre-render static HTML pages for all public SEO routes + dedicated noindex shells + 404.html
  const rawTemplatePath = path.join(DIST_DIR, 'index.html');
  const rawTemplate = fs.readFileSync(rawTemplatePath, 'utf-8');

  // Save clean SPA fallback shell
  fs.writeFileSync(path.join(DIST_DIR, 'app-shell.html'), rawTemplate, 'utf-8');

  let prerenderCount = 0;
  for (const route of routes) {
    const html = injectRouteIntoTemplate(rawTemplate, route, baseUrl);
    if (route.path === '/') {
      fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html, 'utf-8');
    } else {
      const cleanRel = route.path.replace(/^\/+/, '');
      const outDir = path.join(DIST_DIR, cleanRel);
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
    }
    prerenderCount++;
  }

  // Pre-render private/session routes with explicit noindex, nofollow (NOT blocked by robots.txt, excluded from sitemap.xml)
  for (const privateRoute of PRIVATE_NOINDEX_ROUTES) {
    const cleanRel = privateRoute.path.replace(/^\/+/, '');
    const outDir = path.join(DIST_DIR, cleanRel);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
      path.join(outDir, 'index.html'),
      buildNoindexShellHtml(rawTemplate, privateRoute, baseUrl),
      'utf-8'
    );
  }

  fs.writeFileSync(path.join(DIST_DIR, '404.html'), build404Html(rawTemplate, baseUrl), 'utf-8');

  const sitemapUrlCount = routes.filter((r) => !r.excludeFromSitemap).length;
  console.log(
    `[prerender] Generated sitemap.xml (${sitemapUrlCount} canonical URLs), robots.txt, server-lib.mjs, ${prerenderCount} pre-rendered HTML routes, and ${PRIVATE_NOINDEX_ROUTES.length} noindex shells for ${baseUrl}`
  );
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
