/**
 * Centralized Subscription & Plan Configuration
 *
 * Single source of truth used by both PricingPage and SubscriptionModal so pricing,
 * features, and coming-soon status never drift across views.
 *
 * Razorpay checkout code ready hai (api/payments.ts) par FAIL-CLOSED hai:
 * jab tak Ritik Vercel me RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET /
 * SUPABASE_SERVICE_ROLE_KEY nahi dalta, /api/payments?action=config enabled:false
 * deta hai aur UI "Coming Soon" hi dikhati hai. PAYMENTS_ENABLED static
 * fallback false hi rehta hai — asli switch server env hai.
 * All core typing practice features remain 100% free, hamesha.
 */

export const PAYMENTS_ENABLED = false as const;

export interface PlanDefinition {
  id: 'free' | 'weekly_pro' | 'monthly_pro' | 'annual_pro';
  name: string;
  shortName: string;
  tagline: string;
  priceInr: number;
  amountPaise: number;
  durationDays: number;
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
  amountPaise: 0,
  durationDays: 0,
  priceDisplay: '₹0',
  billingCycleLabel: '/ Forever',
  status: 'active',
  badgeText: 'Active Now',
  description:
    'Full access to English & Hindi typing tests, SSC/CPCT/RRB/High Court exam profiles, and progressive touch-typing lessons at no cost.',
  features: [
    'English & Hindi (InScript + Remington GAIL) Tests',
    '1, 3, 5, 10, and 15-Minute Timed Practice',
    'All 113 Government Exam Simulators',
    '92-Lesson Progressive Touch Typing Course',
    'WPM, Accuracy & Cloud Progress Tracking'
  ],
  ctaLabel: 'Start Free Practice'
};

export const UPCOMING_PAID_PLANS: PlanDefinition[] = [
  {
    id: 'weekly_pro',
    name: 'Weekly Pro',
    shortName: 'Weekly Pro (Planned)',
    tagline: 'Exam week ke liye short premium pass',
    priceInr: 49,
    amountPaise: 4900,
    durationDays: 7,
    priceDisplay: '₹49',
    billingCycleLabel: '/ 7 days',
    status: 'coming_soon',
    badgeText: 'Coming Soon',
    description:
      'Upcoming 7-day premium pass for last-week exam revision & advanced diagnostics.',
    features: [
      'Everything in Free Aspirant Tier',
      'Detailed Keystroke Error Heatmaps',
      'Downloadable PDF Exam Scorecards',
      'Priority New Exam Passage Sets'
    ],
    ctaLabel: 'Premium Plans Coming Soon'
  },
  {
    id: 'monthly_pro',
    name: 'Monthly Pro',
    shortName: 'Monthly Pro (Planned)',
    tagline: 'Upcoming premium tier for dedicated exam test series',
    priceInr: 99,
    amountPaise: 9900,
    durationDays: 30,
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
    amountPaise: 49900,
    durationDays: 365,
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
