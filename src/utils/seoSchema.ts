import { ActivePage, BlogPost, ExamId } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { BLOG_POSTS } from '../data/blogs';
import {
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_OG_IMAGE_PATH,
  SITE_TAGLINE
} from '../config/siteConfig';
import {
  BLOG_HUB_FAQS,
  ENGLISH_TYPING_FAQS,
  HINDI_TYPING_FAQS,
  HOME_FAQS,
  SeoFaqItem,
  TOUCH_TYPING_FAQS,
  TYPING_TEST_FAQS
} from '../data/seoContent';
import { BreadcrumbNode } from './seoRoutes';
import { COURSE_LEVEL_SUMMARY_LABELS, TOTAL_BUILTIN_LESSONS } from '../data/homeSummary';

export interface StructuredDataInput {
  page: ActivePage;
  canonicalUrl: string;
  origin: string;
  description: string;
  breadcrumbs: BreadcrumbNode[];
  examId?: ExamId;
  blogPost?: BlogPost | null;
}

function toIsoDate(dateStr?: string): string | undefined {
  if (!dateStr) return undefined;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().split('T')[0];
}

function buildFaqSchema(faqs: SeoFaqItem[]): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer
      }
    }))
  };
}

/**
 * Builds a single synchronized Schema.org @graph payload used by both
 * client-side SPA updates (src/utils/seo.ts) and static pre-rendering (scripts/prerender.ts).
 * Every entity strictly reflects visible on-page content — no fabricated ratings or reviews.
 */
export function buildSeoJsonLdPayload(input: StructuredDataInput): Record<string, unknown> {
  const { page, canonicalUrl, origin, description, breadcrumbs, blogPost } = input;
  const siteRoot = `${origin}/`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebApplication',
      name: SITE_NAME,
      slogan: SITE_TAGLINE,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      url: canonicalUrl,
      description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR'
      }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.label,
        item: `${origin}${crumb.path === '/' ? '/' : crumb.path}`
      }))
    }
  ];

  if (page === 'home') {
    graph.push(
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: SITE_NAME,
        url: siteRoot,
        logo: `${origin}/apple-touch-icon.png`,
        description: SITE_DEFAULT_DESCRIPTION
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: SITE_NAME,
        url: siteRoot,
        description: SITE_DEFAULT_DESCRIPTION,
        inLanguage: ['en-IN', 'hi-IN'],
        publisher: {
          '@id': `${origin}/#organization`
        }
      },
      buildFaqSchema(HOME_FAQS)
    );
  }

  if (page === 'typing-test') {
    graph.push(buildFaqSchema(TYPING_TEST_FAQS));
  }

  if (page === 'hindi-typing') {
    graph.push(buildFaqSchema(HINDI_TYPING_FAQS));
  }

  if (page === 'english-typing') {
    graph.push(buildFaqSchema(ENGLISH_TYPING_FAQS));
  }

  if (page === 'touch-typing') {
    graph.push(
      {
        '@type': 'Course',
        name: `Learn Touch Typing — ${TOTAL_BUILTIN_LESSONS}-Lesson 10-Finger Course`,
        description,
        url: canonicalUrl,
        inLanguage: ['en', 'hi'],
        educationalLevel: 'Beginner to Government Exam Ready',
        isAccessibleForFree: true,
        numberOfCredits: 0,
        teaches: COURSE_LEVEL_SUMMARY_LABELS,
        provider: {
          '@type': 'Organization',
          name: SITE_NAME,
          sameAs: siteRoot
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'INR',
          category: 'Free'
        },
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
          courseWorkload: 'PT15H'
        }
      },
      buildFaqSchema(TOUCH_TYPING_FAQS)
    );
  }

  if (page === 'efficiency-test') {
    graph.push({
      '@type': 'CollectionPage',
      name: 'MS Word & MS Excel Computer Efficiency Test Simulator',
      url: canonicalUrl,
      description
    });
  }

  if (page === 'blog') {
    graph.push(
      {
        '@type': 'CollectionPage',
        name: `Typing Wallah Blog & Exam Preparation Guides`,
        url: canonicalUrl,
        description,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: BLOG_POSTS.length,
          itemListElement: BLOG_POSTS.map((post, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${origin}/blog/${post.slug}`,
            name: post.title
          }))
        }
      },
      buildFaqSchema(BLOG_HUB_FAQS)
    );
  }

  if (page === 'exams' || page === 'seo-page') {
    const examsList = Object.values(EXAMS_DATA);
    graph.push({
      '@type': 'CollectionPage',
      name: `Indian Government Exam Typing Simulators`,
      url: canonicalUrl,
      description,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: examsList.length,
        itemListElement: examsList.map((exam, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${origin}/exam/${exam.id}`,
          name: `${exam.name} Typing Test`
        }))
      }
    });
  }

  if (page === 'exam-detail' && input.examId) {
    const exam = EXAMS_DATA[input.examId];
    if (exam?.faqs?.length) {
      graph.push(buildFaqSchema(exam.faqs));
    }
  }

  if ((page === 'cpct' || page === 'cpct-portal') && EXAMS_DATA.cpct?.faqs?.length) {
    graph.push(buildFaqSchema(EXAMS_DATA.cpct.faqs));
  }

  if (page === 'blog-post' && blogPost) {
    const isoDate = toIsoDate(blogPost.date);
    graph.push({
      '@type': 'Article',
      headline: blogPost.title,
      description: blogPost.summary,
      image: `${origin}${SITE_OG_IMAGE_PATH}`,
      ...(isoDate ? { datePublished: isoDate, dateModified: isoDate } : {}),
      ...(blogPost.tags?.length ? { keywords: blogPost.tags.join(', ') } : {}),
      articleSection: blogPost.category,
      inLanguage: 'en-IN',
      author: {
        '@type': 'Person',
        name: blogPost.author || SITE_NAME
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: siteRoot,
        logo: {
          '@type': 'ImageObject',
          url: `${origin}/apple-touch-icon.png`
        }
      },
      mainEntityOfPage: canonicalUrl
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}
