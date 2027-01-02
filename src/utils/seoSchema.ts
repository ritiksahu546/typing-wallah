import { ActivePage, BlogPost, ExamId } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { BLOG_POSTS } from '../data/blogs';
import {
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_OG_IMAGE_ALT,
  SITE_OG_IMAGE_HEIGHT,
  SITE_OG_IMAGE_PATH,
  SITE_OG_IMAGE_WIDTH,
  SITE_TAGLINE
} from '../config/siteConfig';
import {
  BLOG_HUB_FAQS,
  COUNTRIES_FAQS,
  EXAMS_FAQS,
  LEADERBOARD_FAQS,
  LESSONS_FAQS,
  PRICING_FAQS,
  ENGLISH_TYPING_FAQS,
  HINDI_TYPING_FAQS,
  HOME_FAQS,
  SeoFaqItem,
  SPEED_TEST_FAQS,
  TOUCH_TYPING_FAQS,
  TYPING_TEST_FAQS
} from '../data/seoContent';
import { BreadcrumbNode } from './seoRoutes';
import { COURSE_LEVEL_SUMMARY_LABELS, TOTAL_BUILTIN_LESSONS } from '../data/homeSummary';
import { mergeExamFaqs } from '../data/examAeo';
import { getExamNativeLabels } from '../data/examNativeLabels';
import { countryBySlug, countryNameForExam, examsForCountryAll } from '../data/globalCountries';
import { getCountrySeoContent } from '../data/countrySeo';

export interface CourseLessonSchemaInput {
  level: number;
  lessonNumber: number;
  titleEnglish?: string;
  title?: string;
  description: string;
  isPro?: boolean;
}

export interface CourseLevelSchemaInput {
  level: number;
  name: string;
  title: string;
  description: string;
}

export interface StructuredDataInput {
  page: ActivePage;
  canonicalUrl: string;
  origin: string;
  description: string;
  breadcrumbs: BreadcrumbNode[];
  examId?: ExamId;
  countrySlug?: string;
  blogPost?: BlogPost | null;
  courseLessons?: CourseLessonSchemaInput[];
  courseLevels?: CourseLevelSchemaInput[];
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
  const { page, canonicalUrl, origin, description, breadcrumbs, blogPost, courseLessons, courseLevels, countrySlug } = input;
  const siteRoot = `${origin}/`;

  // India-leakage fix (Week 3): non-India country/exam pages must not carry
  // a ₹0 INR offer. Free access is stated without a currency there; India
  // and general pages keep the existing INR offer unchanged.
  const isNonIndiaCountryPage =
    page === 'country' && !!countrySlug && countrySlug !== 'india';
  const isNonIndiaExamPage =
    page === 'exam-detail' &&
    !!input.examId &&
    !!EXAMS_DATA[input.examId] &&
    countryNameForExam(EXAMS_DATA[input.examId]) !== 'India';
  const omitInrOffer = isNonIndiaCountryPage || isNonIndiaExamPage;

  const primaryImage = {
    '@type': 'ImageObject',
    url: `${origin}${SITE_OG_IMAGE_PATH}`,
    width: SITE_OG_IMAGE_WIDTH,
    height: SITE_OG_IMAGE_HEIGHT,
    caption: SITE_OG_IMAGE_ALT
  };

  const graph: Record<string, unknown>[] = [
    // Image SEO: every indexable page declares its primary image.
    // Exam-detail pages add their own WebPage node below (same @id),
    // so the generic node is skipped there to avoid a duplicate @id.
    ...(page === 'exam-detail'
      ? []
      : [
          {
            '@type': 'WebPage',
            '@id': `${canonicalUrl}#webpage`,
            url: canonicalUrl,
            name: breadcrumbs[breadcrumbs.length - 1]?.label || SITE_NAME,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: primaryImage
          }
        ]),
    {
      '@type': 'WebApplication',
      name: SITE_NAME,
      slogan: SITE_TAGLINE,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      url: canonicalUrl,
      description,
      ...(omitInrOffer
        ? { isAccessibleForFree: true }
        : {
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'INR'
            }
          })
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

  if (page === 'exams') {
    graph.push(buildFaqSchema(EXAMS_FAQS));
  }

  if (page === 'countries') {
    graph.push(buildFaqSchema(COUNTRIES_FAQS));
  }

  if (page === 'pricing') {
    graph.push(buildFaqSchema(PRICING_FAQS));
  }

  if (page === 'lessons') {
    graph.push(buildFaqSchema(LESSONS_FAQS));
  }

  if (page === 'leaderboard') {
    graph.push(buildFaqSchema(LEADERBOARD_FAQS));
  }

  if (page === 'typing-test') {
    graph.push(buildFaqSchema(TYPING_TEST_FAQS));
  }

  if (page === 'typing-speed-test') {
    graph.push(buildFaqSchema(SPEED_TEST_FAQS));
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

  if (page === 'lessons') {
    const hasFullCurriculum =
      Array.isArray(courseLevels) &&
      courseLevels.length > 0 &&
      Array.isArray(courseLessons) &&
      courseLessons.length > 0;

    graph.push({
      '@type': 'Course',
      name: `All ${hasFullCurriculum ? courseLessons.length : TOTAL_BUILTIN_LESSONS} Touch Typing Lessons by Level`,
      description,
      url: canonicalUrl,
      inLanguage: ['en', 'hi'],
      educationalLevel: 'Beginner to Government Exam Ready',
      numberOfCredits: 0,
      teaches: hasFullCurriculum
        ? courseLevels.map((lvl) => `${lvl.name} — ${lvl.title}`)
        : [...COURSE_LEVEL_SUMMARY_LABELS],
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        sameAs: siteRoot
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'online',
        courseWorkload: 'PT15H'
      },
      ...(hasFullCurriculum
        ? {
            hasPart: courseLevels.map((lvl) => {
              const levelLessons = courseLessons
                .filter((l) => l.level === lvl.level)
                .sort((a, b) => a.lessonNumber - b.lessonNumber);
              return {
                '@type': 'Course',
                name: `${lvl.name}: ${lvl.title}`,
                description: lvl.description,
                url: `${origin}/lessons#level-${lvl.level}`,
                hasPart: levelLessons.map((lesson) => ({
                  '@type': 'LearningResource',
                  name: `Lesson ${lesson.lessonNumber}: ${lesson.titleEnglish || lesson.title || `Lesson ${lesson.lessonNumber}`}`,
                  description: lesson.description,
                  url: `${origin}/learn-touch-typing?lesson=${lesson.lessonNumber}`,
                  isAccessibleForFree: true // all 92 lessons free right now; Pro plans coming soon
                }))
              };
            })
          }
        : {})
    });
  }

  if (page === 'custom-typing-test') {
    graph.push(
      buildFaqSchema([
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
      ])
    );
  }

  if (page === 'daily-challenge') {
    graph.push(
      buildFaqSchema([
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
      ])
    );
  }

  if (page === 'passages') {
    graph.push(
      {
        '@type': 'CollectionPage',
        name: 'Government Exam Typing Passage Library',
        url: canonicalUrl,
        description
      },
      buildFaqSchema([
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
      ])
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

  if (page === 'font-converter') {
    graph.push(
      buildFaqSchema([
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
      ])
    );
  }

  if (page === 'wpm-calculator') {
    graph.push(
      buildFaqSchema([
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
      ])
    );
  }

  if (page === 'remington-gail-typing') {
    graph.push(
      buildFaqSchema([
        {
          question: 'Is Remington GAIL the same as Kruti Dev 010?',
          answer:
            'Remington GAIL shares almost identical key positions with Kruti Dev 010, making transition smooth, but outputs standard Mangal Unicode (UTF-8) instead of legacy ANSI glyphs.'
        },
        {
          question: 'Which government exams accept Remington GAIL Mangal?',
          answer:
            'MP CPCT (MAP_IT), BSSC, and several state clerical and high court exams accept Mangal Unicode with Remington GAIL visual ordering.'
        }
      ])
    );
  }

  if (page === 'remington-cbi-typing') {
    graph.push(
      buildFaqSchema([
        {
          question: 'What is the difference between Remington CBI and Remington GAIL?',
          answer:
            'Both output Mangal Unicode using typewriter key locations, but Remington CBI uses strict logical Unicode order (consonant before ि) while GAIL uses visual order (ि before consonant).'
        }
      ])
    );
  }

  if (page === 'inscript-typing') {
    graph.push(
      buildFaqSchema([
        {
          question: 'What is the BIS IS 13194 InScript keyboard layout?',
          answer:
            'InScript is the official Government of India standard Devanagari keyboard layout placing vowel matras on the left hand and consonants on the right hand, supported natively across MP CPCT, RRB NTPC, SSC, and UPSSSC.'
        }
      ])
    );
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

  if (page === 'country' && countrySlug) {
    const country = countryBySlug(countrySlug);
    if (country) {
      // Same getCountrySeoContent source as the visible FAQ on the country
      // page (React + prerender), so schema Q&A matches visible Q&A exactly.
      const seo = getCountrySeoContent(country, examsForCountryAll(country, Object.values(EXAMS_DATA)));
      graph.push(
        buildFaqSchema(seo.faqs.map((f) => ({ question: f.q, answer: f.a })))
      );
    }
  }

  if (page === 'exams' || page === 'seo-page') {
    const examsList = Object.values(EXAMS_DATA);
    graph.push({
      '@type': 'CollectionPage',
      name: `Government Exam Typing Simulators Worldwide`,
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
    if (exam) {
      // AEO/GEO: FAQPage mirrors the visible Quick Answers + FAQ tab,
      // LearningResource carries source + last-verified for AI engines.
      graph.push(
        buildFaqSchema(mergeExamFaqs(exam)),
        {
          '@type': 'LearningResource',
          name: `${exam.name} Typing Test — Free Practice Simulator`,
          description,
          url: canonicalUrl,
          learningResourceType: 'Typing test simulator',
          educationalLevel: 'Government exam preparation',
          isAccessibleForFree: true,
          inLanguage: getExamNativeLabels(exam).primaryLanguage,
          dateModified: exam.lastVerified,
          citation: exam.officialSource,
          about: {
            '@type': 'Thing',
            name: `${exam.fullName} (${exam.conductedBy})`
          },
          provider: {
            '@type': 'Organization',
            name: SITE_NAME,
            url: siteRoot
          }
        },
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: `${exam.name} Typing Test`,
          description,
          dateModified: exam.lastVerified,
          primaryImageOfPage: primaryImage,
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['#exam-quick-answers', '#exam-pattern-table']
          }
        }
      );
    }
  }

  if ((page === 'cpct' || page === 'cpct-portal') && EXAMS_DATA.cpct) {
    graph.push(buildFaqSchema(mergeExamFaqs(EXAMS_DATA.cpct)));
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
