/**
 * Centralized Subscription & Plan Configuration
 *
 * Single source of truth used by both PricingPage and SubscriptionModal so pricing,
 * features, and coming-soon status never drift across views.
 *
 * NOTE: Payment gateway integration (Razorpay / Stripe) is intentionally postponed.
 * Keep PAYMENTS_ENABLED = false until a verified server-side webhook & entitlement
 * backend is deployed. All typing practice features remain 100% free.
 */

export const PAYMENTS_ENABLED = false as const;

export interface PlanDefinition {
  id: 'free' | 'monthly_pro' | 'annual_pro';
  name: string;
  shortName: string;
  tagline: string;
  priceInr: number;
  priceDisplay: string;
  billingCycleLabel: string;
  status: 'active' | 'coming_soon';
  badgeText: string;
  description: string;
  features: string[];
  ctaLabel: string;
}

export const INCLUDED_FREE_FEATURES: string[] = [
  '1, 3, 5, 10 & 15-min timed exam mocks',
  'Exam-specific WPM, KDPH & error penalty scoring',
  'Editorial, legal & official government passages',
  'English QWERTY & Hindi (Remington GAIL / InScript)',
  'Detailed mistake, full/half error & backspace diagnostics',
  '92-lesson progressive Touch Typing course & analytics'
];

export const FREE_PLAN: PlanDefinition = {
  id: 'free',
  name: 'Free Aspirant Tier',
  shortName: 'Free Access',
  tagline: 'Complete access to daily typing practice',
  priceInr: 0,
  priceDisplay: '₹0',
  billingCycleLabel: '/ Forever',
  status: 'active',
  badgeText: 'Active Now',
  description:
    'Full access to English & Hindi typing tests, SSC/CPCT/RRB/High Court exam profiles, and progressive touch-typing lessons at no cost.',
  features: [
    'English & Hindi (InScript + Remington GAIL) Tests',
    '1, 3, 5, 10, and 15-Minute Timed Practice',
    'All 15 Government Exam Simulators',
    '92-Lesson Progressive Touch Typing Course',
    'WPM, Accuracy & Cloud Progress Tracking'
  ],
  ctaLabel: 'Start Free Practice'
};

export const UPCOMING_PAID_PLANS: PlanDefinition[] = [
  {
    id: 'monthly_pro',
    name: 'Monthly Pro',
    shortName: 'Monthly Pro (Planned)',
    tagline: 'Upcoming premium tier for dedicated exam test series',
    priceInr: 99,
    priceDisplay: '₹99',
    billingCycleLabel: '/ 30 days',
    status: 'coming_soon',
    badgeText: 'Coming Soon',
    description:
      'Upcoming premium tier for dedicated exam test series & advanced diagnostics.',
    features: [
      'Everything in Free Aspirant Tier',
      'Detailed Keystroke Error Heatmaps',
      'Downloadable PDF Exam Scorecards',
      'Priority New Exam Passage Sets'
    ],
    ctaLabel: 'Premium Plans Coming Soon'
  },
  {
    id: 'annual_pro',
    name: 'Annual Exam Pass',
    shortName: 'Annual Pro (Planned)',
    tagline: 'Year-round preparation for SSC, RRB, CPCT & High Court exams',
    priceInr: 499,
    priceDisplay: '₹499',
    billingCycleLabel: '/ 365 days',
    status: 'coming_soon',
    badgeText: 'Coming Soon',
    description:
      'Year-round preparation for SSC, RRB, CPCT, and High Court typing skill tests.',
    features: [
      'Full 12-Month Exam Cycle Coverage',
      'SSC, RRB, CPCT & High Court Test Series',
      'Unlimited Cloud Analytics Backup',
      'Weak-Key & Finger Latency Diagnostics'
    ],
    ctaLabel: 'Premium Plans Coming Soon'
  }
];
