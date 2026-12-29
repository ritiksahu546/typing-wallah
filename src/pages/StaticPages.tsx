import React, { useState, useMemo, useEffect } from 'react';
import { ActivePage } from '../types';
import { StorageService } from '../services/storageService';
import { useAuth } from '../context/AuthContext';
import { FREE_PLAN, UPCOMING_PAID_PLANS } from '../config/plans';
import { ProBuyButton } from '../components/ProBuyButton';
import { SITE_BASE_URL, SITE_TAGLINE } from '../config/siteConfig';
import { EXAMS_DATA } from '../data/exams';
import { ALL_COUNTRIES } from '../data/globalCountries';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  AnalyticsConsentState,
  GA4_MEASUREMENT_ID,
  GA4_PRODUCTION_HOSTNAME,
  getAnalyticsConsent,
  onAnalyticsConsentChange,
  setAnalyticsConsent
} from '../services/analytics';
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  Gift,
  Share2,
  Home,
  Keyboard,
  Award,
  ArrowRight
} from 'lucide-react';

interface StaticPageProps {
  onNavigate: (page: ActivePage) => void;
}

export const AboutPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'About Us' }
        ]}
        onNavigate={onNavigate}
      />
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-6">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">About TypingWallah</h1>
        <p className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
          Learn. Practice. Perform. <span className="text-blue-700 dark:text-blue-300">{SITE_TAGLINE}</span>
        </p>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>TypingWallah Global</strong> is an independent online typing practice and test preparation platform for candidates in {ALL_COUNTRIES.length} countries, with {Object.keys(EXAMS_DATA).length} government and employer typing exam profiles — each with its own pattern, language and keyboard, and free core practice with no account required.
        </p>

        <h3 className="text-xl font-bold text-slate-900 dark:text-white pt-2">Our Mission</h3>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Typing tests differ by country and exam — 15-minute key-depression targets in SSC CGL DEST, Net WPM cutoffs in MP CPCT, character-per-minute grades in Japan, keystroke benchmarks in Korea, and native keyboards from Hindi Mangal to German QWERTZ and French AZERTY. Generic typing tutors do not reflect these criteria. Typing Wallah bridges this gap with an authentic, distraction-free simulator for each exam's published pattern, clearly labelled where a benchmark is advert-set rather than a national standard.
        </p>

        <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-800/60 rounded-2xl p-5 text-xs sm:text-sm text-blue-900 dark:text-blue-200 space-y-2">
          <h4 className="font-bold text-blue-800 dark:text-blue-300">Commitment to High Integrity</h4>
          <p className="leading-relaxed">
            Every calculation on Typing Wallah—from Gross WPM to Net WPM and character error tallies—is computed stroke-by-stroke from genuine candidate input. We never generate artificial or simulated figures.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('typing-test')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm"
          >
            <Keyboard className="w-4 h-4" />
            <span>Start Typing Practice</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`TypingWallah contact: ${formData.name}`);
    const body = encodeURIComponent(`${formData.message}\n\nFrom: ${formData.name} <${formData.email}>`);
    window.location.href = `mailto:typingwallahh@gmail.com?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Contact' }
        ]}
        onNavigate={onNavigate}
      />
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-6">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">How can we help?</h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          Have queries about exam guidelines, passage suggestions, or platform feedback? Reach out to our community team.
        </p>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-2 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <h4 className="font-bold text-base">Your email app should open now</h4>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Press Send in your email app to deliver your message. If nothing opened, write to typingwallahh@gmail.com directly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label htmlFor="contact-name" className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Your Name</label>
              <input
                id="contact-name"
                autoComplete="name"
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Your Name"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:border-blue-600"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input
                id="contact-email"
                autoComplete="email"
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="aspirant@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:border-blue-600"
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Message / Question</label>
              <textarea
                id="contact-message"
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Your question regarding exam formats, bugs, or suggestions..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:border-blue-600"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
            >
              Send Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const DisclaimerPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Disclaimer' }
        ]}
        onNavigate={onNavigate}
      />
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-amber-200 dark:border-amber-800/60 p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex items-center space-x-3 text-amber-700 dark:text-amber-400">
          <AlertTriangle className="w-8 h-8" />
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Legal Disclaimer & Non-Affiliation Notice
          </h1>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-semibold leading-relaxed">
          Typing Wallah is an independent educational initiative created solely for candidate skill preparation, mock test practice, and typing speed enhancement.
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Strict Non-Affiliation Declaration</h3>
          <p>
            Typing Wallah is <strong>NOT affiliated, associated, authorized, endorsed by, or in any way officially connected</strong> with:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Physics Wallah or any related commercial entity</li>
            <li>Staff Selection Commission (SSC)</li>
            <li>Railway Recruitment Boards (RRB) / Ministry of Railways</li>
            <li>Madhya Pradesh MAP_IT / MP CPCT</li>
            <li>Delhi Police / UPSSSC / High Courts / State Public Service Commissions</li>
            <li>Any central, state, or municipal government agency of India</li>
          </ul>

          <h3 className="text-base font-bold text-slate-900 dark:text-white pt-2">2. Accuracy of Examination Information</h3>
          <p>
            All exam names, acronyms, minimum speed requirements (WPM/KDPH), syllabus details, and logos referenced on this website are used strictly for identification, reference, and informational purposes. Official rules and cutoff scores are determined solely by the respective recruiting authorities in their official notifications. Candidates must always verify dates and criteria directly on official recruitment portals.
          </p>

          <h3 className="text-base font-bold text-slate-900 dark:text-white pt-2">3. Mock Scorecard Disclaimer</h3>
          <p>
            Scorecards, qualification indicators, and percentile reports generated on Typing Wallah are for self-assessment only and carry no official certification or legal status.
          </p>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  const [analyticsConsent, setConsentState] = useState<AnalyticsConsentState>(() =>
    getAnalyticsConsent()
  );

  useEffect(() => {
    return onAnalyticsConsentChange((next) => setConsentState(next));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Privacy Policy' }
        ]}
        onNavigate={onNavigate}
      />
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-6">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">Privacy Policy</h1>
        <p className="text-xs text-slate-400">Last Updated: December 2026</p>

        <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Information Collection</h3>
          <p>
            Typing Wallah is engineered with privacy as a foundational principle. For guest users, typing attempts, keystroke counts, WPM figures, and history are saved within your device&apos;s browser <strong>LocalStorage</strong>. When you sign in with an account, your test history and progress are synchronized securely with your account profile through <strong>Supabase</strong> (our account and progress database). Older accounts created before December 2026 may still sign in through <strong>Firebase</strong> as a fallback. We store only what your account needs: your name, email address, target exam, lesson progress, and test results.
          </p>

          <h3 className="text-base font-bold text-slate-900 dark:text-white">2. Keystroke Logging Protection</h3>
          <p>
            We do not transmit your individual raw keystroke timing data or typed texts to external ad networks or analytics providers. Keystrokes are evaluated inside your browser&apos;s memory for real-time accuracy scoring.
          </p>

          <h3 className="text-base font-bold text-slate-900 dark:text-white">3. Google Analytics 4 &amp; Privacy Controls</h3>
          <p>
            On our official production website (<strong>{GA4_PRODUCTION_HOSTNAME}</strong>), Typing Wallah uses <strong>Google Analytics 4</strong> (Measurement ID: <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px]">{GA4_MEASUREMENT_ID}</code>) with Google Consent Mode. Before you accept, only cookieless, anonymous counting signals are sent and no analytics cookies are stored; custom usage events are sent only after you opt in. If you deny consent, analytics stays fully off. Analytics is never enabled on local development or preview environments, and Do Not Track is respected.
          </p>
          <p>
            When enabled, we send only aggregated, non-personal product usage signals—such as page paths (without query strings), exam category (<code>exam_type</code>), typing language (<code>typing_language</code>), keyboard layout (<code>keyboard_layout</code>), test duration (<code>test_duration</code>), and aggregate score metrics (<code>wpm</code> and <code>accuracy</code>). We <strong>never</strong> send your name, email address, password, account user ID, or actual typed passage text to Google Analytics, and we disable Google Signals and advertising personalization.
          </p>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-0.5">
              <p className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                Your Analytics Preference
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current status:{' '}
                <strong className="text-slate-900 dark:text-white capitalize">
                  {analyticsConsent === 'granted'
                    ? 'Enabled (Opted In)'
                    : analyticsConsent === 'denied'
                    ? 'Disabled (Opted Out)'
                    : 'Disabled (Not Yet Chosen)'}
                </strong>
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAnalyticsConsent('denied')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  analyticsConsent === 'denied'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Disable Analytics
              </button>
              <button
                type="button"
                onClick={() => setAnalyticsConsent('granted')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  analyticsConsent === 'granted'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                Enable Analytics
              </button>
            </div>
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white">4. Local Data Clearing</h3>
          <p>
            You may clear your local typing records, analytics consent choice, and test history at any time using your browser settings.
          </p>
        </div>
      </div>
    </div>
  );
};

export const TermsPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Terms & Conditions' }
        ]}
        onNavigate={onNavigate}
      />
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-6">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">Terms of Service</h1>
        <p className="text-xs text-slate-400">Effective Date: October 2026</p>

        <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            By using Typing Wallah, you agree to access the simulator strictly for lawful personal typing preparation.
          </p>

          <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Acceptable Use</h3>
          <p>
            Users agree not to deploy automated typing bots, scripts, or auto-clickers to fraudulently distort community benchmark rankings.
          </p>

          <h3 className="text-base font-bold text-slate-900 dark:text-white">2. Intellectual Property</h3>
          <p>
            All original passage compositions, custom UI styling, typing engine algorithms, and branding assets of Typing Wallah are protected. Do not clone or mirror without explicit authorization.
          </p>
        </div>
      </div>
    </div>
  );
};

export const PricingPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Pricing & Plans' }
        ]}
        onNavigate={onNavigate}
      />
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Transparent Access</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Choose the right practice plan
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Core typing practice is free. Premium plans are coming soon; no payment is enabled yet.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Free Plan */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-emerald-500 p-7 shadow-md flex flex-col justify-between space-y-6 relative">
          <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">
            {FREE_PLAN.badgeText}
          </span>
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">{FREE_PLAN.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {FREE_PLAN.tagline}
              </p>
            </div>
            <div className="text-3xl font-black text-slate-900 dark:text-white">
              {FREE_PLAN.priceDisplay}{' '}
              <span className="text-xs font-semibold text-slate-400">{FREE_PLAN.billingCycleLabel}</span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              {FREE_PLAN.features.map((feat) => (
                <li key={feat} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('typing-test')}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
          >
            <span>{FREE_PLAN.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Upcoming Paid Plans (Payment Gateway Postponed) */}
        {UPCOMING_PAID_PLANS.map((plan) => (
          <div
            key={plan.id}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-7 shadow-xs flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">{plan.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                  {plan.badgeText}
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white">
                {plan.priceDisplay}{' '}
                <span className="text-xs font-semibold text-slate-400">{plan.billingCycleLabel}</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ProBuyButton plan={plan} />
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReferralPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  const { profile } = useAuth();
  const [referralState, setReferralState] = useState(() => StorageService.getReferralState());
  const [friendCode, setFriendCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const shareUrl = useMemo(
    () => `${SITE_BASE_URL}/?ref=${referralState.myReferralCode}`,
    [referralState.myReferralCode]
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleApplyFriendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const clean = friendCode.trim().toUpperCase();
    if (profile.isLoggedIn && profile.id && !profile.id.startsWith('guest_')) {
      const verifyRes = await StorageService.recordReferralUnlock(
        clean,
        profile.id,
        profile.email,
        profile.name
      );
      if (!verifyRes.success) {
        setFeedback({ type: 'error', message: verifyRes.message });
        return;
      }
      setReferralState(StorageService.getReferralState());
      setFriendCode('');
      setFeedback({ type: 'success', message: verifyRes.message });
    } else {
      const res = StorageService.applyFriendReferralCode(clean);
      if (!res.success) {
        setFeedback({ type: 'error', message: res.message });
        return;
      }
      setFriendCode('');
      setFeedback({ type: 'success', message: res.message });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Invite Fellow Candidates
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Share Typing Wallah with your study group and track your community referrals.
            </p>
          </div>
        </div>

        {/* Share Link Box */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
            <span>Your Personal Referral Link</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">{referralState.myReferralCode}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              readOnly
              type="text"
              value={shareUrl}
              className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Link Copied!' : 'Copy Invite Link'}</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Practice SSC, RRB & MP CPCT Hindi/English typing tests for free on Typing Wallah! Join with my invite code ${referralState.myReferralCode}: ${shareUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              <Share2 className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Apply a Friend's Code */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            Have a Friend's Referral Code?
          </h3>
          {referralState.referredByCode ? (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Applied Referral Code: <strong>{referralState.referredByCode}</strong></span>
            </div>
          ) : (
            <form onSubmit={handleApplyFriendCode} className="flex flex-col sm:flex-row gap-2">
              <input
                required
                type="text"
                value={friendCode}
                onChange={(e) => setFriendCode(e.target.value)}
                placeholder="Enter code (e.g., TW-ABCD12)"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono uppercase text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white font-bold text-xs"
              >
                Apply Code
              </button>
            </form>
          )}
          {feedback && (
            <p
              className={`text-xs font-bold ${
                feedback.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'
              }`}
            >
              {feedback.message}
            </p>
          )}
        </div>

        <div className="pt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            ← Back to Candidate Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 shadow-xs space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-black text-2xl flex items-center justify-center mx-auto">
          404
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          Page Not Found
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          The page or route you are looking for does not exist or may have moved. Choose one of the destinations below to continue your typing practice.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span>Go to Homepage</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('typing-test')}
            className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs inline-flex items-center gap-2"
          >
            <Keyboard className="w-4 h-4" />
            <span>Start Typing Test</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('exams')}
            className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs inline-flex items-center gap-2"
          >
            <Award className="w-4 h-4" />
            <span>Explore Exams</span>
          </button>
        </div>
      </div>
    </div>
  );
};
