import fs from 'fs';
import path from 'path';
import { build as esbuild } from 'esbuild';
import { getSiteBaseUrl, SITE_NAME, SITE_TAGLINE } from '../src/config/siteConfig';
import {
  getAllPublicSeoRoutes,
  PRIVATE_NOINDEX_ROUTES,
  PrivateNoindexRoute,
  PublicSeoRoute
} from '../src/utils/seoRoutes';
import { EXAMS_DATA } from '../src/data/exams';
import { BLOG_POSTS } from '../src/data/blogs';
import { FREE_PLAN, UPCOMING_PAID_PLANS } from '../src/config/plans';
import { BUILTIN_COURSE_LESSONS } from '../src/data/touchTypingCourseCurriculum';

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

function buildJsonLd(route: PublicSeoRoute, baseUrl: string): string {
  const canonicalUrl = toCanonicalUrl(baseUrl, route.path);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebApplication',
      name: SITE_NAME,
      slogan: SITE_TAGLINE,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      url: canonicalUrl,
      description: route.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR'
      }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: route.breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.label,
        item: toCanonicalUrl(baseUrl, crumb.path)
      }))
    }
  ];

  if (route.isArticle) {
    graph.push({
      '@type': 'Article',
      headline: route.h1,
      description: route.description,
      author: {
        '@type': 'Person',
        name: route.author || SITE_NAME
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${baseUrl}/`
      },
      mainEntityOfPage: canonicalUrl
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph
  });
}

function buildRichRouteContent(route: PublicSeoRoute, baseUrl: string): string {
  const examsList = Object.values(EXAMS_DATA);

  if (route.page === 'home') {
    const examLinks = examsList
      .map(
        (ex) =>
          `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, `/exam/${ex.id}`))}">${escapeHtml(ex.name)} Typing Test</a> — ${escapeHtml(ex.fullName)} (${ex.durationMinutes} min)</li>`
      )
      .join('');
    const guideLinks = BLOG_POSTS.map(
      (post) =>
        `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, `/blog/${post.slug}`))}">${escapeHtml(post.title)}</a></li>`
    ).join('');
    return `
      <section>
        <h2>Supported Indian Government Typing Exams (${examsList.length} Simulators)</h2>
        <ul>${examLinks}</ul>
      </section>
      <section>
        <h2>Typing Modes &amp; Course Highlights</h2>
        <p>Practice in English (QWERTY) and Hindi (Mangal Unicode — Remington GAIL &amp; InScript) with official 5-character word evaluation, Full &amp; Half mistake rules, KDPH metrics, and a ${BUILTIN_COURSE_LESSONS.length}-lesson touch typing course.</p>
      </section>
      <section>
        <h2>Preparation Guides</h2>
        <ul>${guideLinks}</ul>
      </section>`;
  }

  if (route.page === 'exam-detail' && route.examId && EXAMS_DATA[route.examId]) {
    const exam = EXAMS_DATA[route.examId];
    const highlights = exam.patternSummary.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
    const instructionsList = exam.instructions.map((ins) => `<li>${escapeHtml(ins)}</li>`).join('');
    const relatedExams = examsList
      .filter((e) => e.id !== exam.id)
      .slice(0, 6)
      .map(
        (e) =>
          `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, `/exam/${e.id}`))}">${escapeHtml(e.name)} Typing Test</a></li>`
      )
      .join('');
    return `
      <section>
        <h2>${escapeHtml(exam.fullName)} — Official Specifications</h2>
        <ul>
          <li>Conducted By: ${escapeHtml(exam.conductedBy)}</li>
          <li>Duration: ${exam.durationMinutes} Minutes</li>
          <li>English Qualifying Speed: ${exam.qualifyingEnglishWpm ? `${exam.qualifyingEnglishWpm} WPM` : 'Not Mandatory'}</li>
          <li>Hindi Qualifying Speed: ${exam.qualifyingHindiWpm ? `${exam.qualifyingHindiWpm} WPM (Mangal Unicode)` : 'Not Mandatory'}</li>
          <li>Accuracy Requirement: ${escapeHtml(exam.accuracyRequirement)}</li>
          <li>Scoring Method: ${escapeHtml(exam.scoringMethod || `Standard 5-char word count (${exam.allowedErrorPercent}% error allowance)`)}</li>
          <li>Supported Keyboards: ${escapeHtml(exam.supportedKeyboards.join(', '))}</li>
        </ul>
      </section>
      <section>
        <h2>Exam Pattern Summary &amp; Instructions</h2>
        <ul>${highlights}</ul>
        <ul>${instructionsList}</ul>
      </section>
      <section>
        <h2>Related Government Typing Exam Simulators</h2>
        <ul>${relatedExams}</ul>
      </section>`;
  }

  if (route.page === 'blog-post' && route.blogSlug) {
    const post = BLOG_POSTS.find((b) => b.slug === route.blogSlug);
    if (post) {
      const paragraphs = post.content
        .split(/\n{2,}/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((para) => `<p>${escapeHtml(para)}</p>`)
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
          ${paragraphs}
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
          `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, `/exam/${ex.id}`))}"><strong>${escapeHtml(ex.name)}</strong> (${escapeHtml(ex.fullName)})</a>: ${escapeHtml(ex.overview)}</li>`
      )
      .join('');
    return `<section><h2>All ${examsList.length} Government Typing Exam Simulators</h2><ul>${examCards}</ul></section>`;
  }

  if (route.page === 'blog') {
    const articles = BLOG_POSTS.map(
      (post) =>
        `<li><a href="${escapeHtml(toCanonicalUrl(baseUrl, `/blog/${post.slug}`))}"><strong>${escapeHtml(post.title)}</strong></a> (${escapeHtml(post.readTime)}) — ${escapeHtml(post.summary)}</li>`
    ).join('');
    return `<section><h2>Latest Government Typing Exam Guides</h2><ul>${articles}</ul></section>`;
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
      </section>`;
  }

  if (route.page === 'touch-typing') {
    const sampleLessons = BUILTIN_COURSE_LESSONS.slice(0, 12)
      .map((l) => `<li>Lesson ${l.lessonNumber}: ${escapeHtml(l.name)} (Target ${l.targetWpm} WPM, ${l.minAccuracy}% accuracy)</li>`)
      .join('');
    return `
      <section>
        <h2>Structured ${BUILTIN_COURSE_LESSONS.length}-Lesson Curriculum</h2>
        <p>Progress through Home Row, Top Row, Bottom Row, Shift/Capitals, Numbers, Symbols, and full-speed government exam passages with visual finger-zone guidance.</p>
        <ul>${sampleLessons}</ul>
      </section>`;
  }

  if (route.page === 'cpct') {
    const cpct = EXAMS_DATA.cpct;
    return `
      <section>
        <h2>MP CPCT Qualifying Criteria (MAP_IT Standard)</h2>
        <p>${escapeHtml(cpct.overview)}</p>
        <ul>
          <li>English Typing: ${cpct.qualifyingEnglishWpm} Net WPM (15 Minutes)</li>
          <li>Hindi Typing: ${cpct.qualifyingHindiWpm} Net WPM (15 Minutes, Mangal Remington GAIL &amp; InScript)</li>
          <li>Accuracy &amp; Evaluation: ${escapeHtml(cpct.scoringMethod || cpct.accuracyRequirement)}</li>
        </ul>
      </section>`;
  }

  if (route.page === 'hindi-typing') {
    return `
      <section>
        <h2>Mangal Unicode Keyboard Layouts Supported</h2>
        <ul>
          <li><strong>Remington GAIL (Hindi Indic Input 3):</strong> Ideal for MP CPCT, UPSSSC, High Court, and KrutiDev-trained typists.</li>
          <li><strong>InScript (BIS IS 13194):</strong> Official phonetic Indian government standard layout for Devanagari typing.</li>
        </ul>
        <p>Practice realistic Hindi passages with Unicode NFC normalization and Devanagari grapheme-accurate mistake calculation.</p>
      </section>`;
  }

  if (route.page === 'english-typing') {
    return `
      <section>
        <h2>English Exam Patterns Supported</h2>
        <ul>
          <li><strong>SSC CHSL &amp; SSC CGL DEST:</strong> 35 WPM / 2,000 Key Depressions in 15 minutes (8,000 KDPH).</li>
          <li><strong>RRB NTPC:</strong> 30 WPM English with 5% free mistake allowance and 10x excess mistake deduction.</li>
          <li><strong>High Court &amp; State Clerical Exams:</strong> 30–40 WPM with strict backspace and accuracy verification.</li>
        </ul>
      </section>`;
  }

  if (route.page === 'privacy') {
    return `
      <section>
        <h2>Privacy, Keystroke Protection &amp; Opt-In Google Analytics 4</h2>
        <p>Typing Wallah evaluates keystrokes inside browser memory and never transmits names, emails, passwords, Firebase User IDs, or typed passage text to external analytics providers.</p>
        <p>On www.typingwallah.co.in, optional Google Analytics 4 (G-WRWX7VVTMR) is disabled by default until you explicitly opt in, and collects only non-personal usage metrics (exam type, typing language, keyboard layout, test duration, WPM, and accuracy).</p>
      </section>`;
  }

  return `
    <section>
      <h2>Explore Typing Wallah</h2>
      <p>Practice free English and Hindi government exam typing tests with real-time Gross WPM, Net WPM, KDPH, and exam-specific mistake analytics.</p>
    </section>`;
}

function injectRouteIntoTemplate(templateHtml: string, route: PublicSeoRoute, baseUrl: string): string {
  const canonicalUrl = toCanonicalUrl(baseUrl, route.path);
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
    `<meta name="robots" content="index, follow" />`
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
  html = upsertHeadTag(
    html,
    /<script\s+id="typing-wallah-jsonld"[\s\S]*?<\/script>/i,
    `<script id="typing-wallah-jsonld" type="application/ld+json">${jsonLd}</script>`
  );

  // Inject rich crawlable semantic HTML inside #root matching React page content (replaced seamlessly on React mount)
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/typing-test', label: 'Typing Test' },
    { href: '/mp-cpct-typing-test', label: 'MP CPCT' },
    { href: '/english-typing-test', label: 'English Typing' },
    { href: '/hindi-typing-test', label: 'Hindi Typing' },
    { href: '/learn-touch-typing', label: 'Learn Touch Typing' },
    { href: '/exams', label: 'Govt Exams' },
    { href: '/leaderboard', label: 'Leaderboard' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/blog', label: 'Preparation Guides' },
    { href: '/about', label: 'About' }
  ]
    .map((link) => `<a href="${escapeHtml(toCanonicalUrl(baseUrl, link.href))}">${escapeHtml(link.label)}</a>`)
    .join(' | ');

  const breadcrumbHtml = route.breadcrumbs
    .map((crumb) => `<a href="${escapeHtml(toCanonicalUrl(baseUrl, crumb.path))}">${escapeHtml(crumb.label)}</a>`)
    .join(' / ');

  const richBody = buildRichRouteContent(route, baseUrl);

  const prerenderBody = `<main style="max-width:960px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;color:#0f172a">
      <nav aria-label="Breadcrumb" style="font-size:13px;color:#475569;margin-bottom:12px">${breadcrumbHtml}</nav>
      <h1 style="font-size:28px;font-weight:800;color:#0f172a;margin:0 0 12px">${escapeHtml(route.h1)}</h1>
      <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px">${escapeHtml(route.summary)}</p>
      ${richBody}
      <nav aria-label="Primary Navigation" style="font-size:13px;color:#2563eb;margin-top:20px">${navLinks}</nav>
    </main>`;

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
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root"><main style="max-width:720px;margin:48px auto;padding:24px;font-family:system-ui,sans-serif"><h1>${escapeHtml(route.h1)}</h1><p>${escapedDesc}</p></main></div>`
  );
  return html;
}

function build404Html(templateHtml: string, baseUrl: string): string {
  const title = `Page Not Found (404) | ${SITE_NAME}`;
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
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root"><main style="max-width:720px;margin:48px auto;padding:24px;text-align:center;font-family:system-ui,sans-serif"><h1>Page Not Found</h1><p>${escapeHtml(desc)}</p><p><a href="${escapeHtml(baseUrl)}/">Return to Typing Wallah Home</a></p></main></div>`
  );
  return html;
}

function generateSitemapXml(routes: PublicSeoRoute[], baseUrl: string): string {
  const lastmod = new Date().toISOString().split('T')[0];
  const urls = routes
    .map((route) => {
      const loc = `${baseUrl}${route.path === '/' ? '/' : route.path}`;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${route.changefreq}</changefreq>`,
        `    <priority>${route.priority}</priority>`,
        '  </url>'
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * Generates robots.txt without blocking private pages (/admin, /dashboard, /referrals, /404)
 * so search engines can crawl them and honor their `noindex, nofollow` meta & X-Robots-Tag directives.
 * Only internal JSON API endpoints (/api/) are disallowed.
 */
function generateRobotsTxt(baseUrl: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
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

  // 3. Pre-render static HTML pages for all 34 public SEO routes + dedicated noindex shells + 404.html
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

  console.log(
    `[prerender] Generated sitemap.xml (${routes.length} URLs), robots.txt, server-lib.mjs, ${prerenderCount} public SEO HTML routes, and ${PRIVATE_NOINDEX_ROUTES.length} noindex shells for ${baseUrl}`
  );
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
