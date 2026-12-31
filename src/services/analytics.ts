/**
 * Lightweight, privacy-first Google Analytics 4 (GA4) integration for Typing Wallah.
 *
 * Safeguards:
 * - Active ONLY on the exact production hostname `www.typingwallah.co.in` (disabled on localhost & previews).
 * - Consent Mode (advanced): gtag.js loads with analytics_storage DENIED by default, so GA4 gets
 *   cookieless aggregate pings for visitor counting; cookies + custom events only after Accept.
 *   Explicit Deny stops all pings (ga-disable).
 * - Zero duplicate tracking: `send_page_view: false` on config + singleton script guard + consecutive path dedupe.
 * - Strict PII prevention: allowlist-only parameter sanitization strips names, emails, passwords, Firebase UIDs,
 *   and raw typed text. Never sets GA4 `user_id`.
 * - Non-blocking and fail-safe: all calls are wrapped in try/catch; script/network failures never impact typing tests.
 */

export const DEFAULT_GA4_MEASUREMENT_ID = 'G-WRWX7VVTMR';
export const GA4_PRODUCTION_HOSTNAME = 'www.typingwallah.co.in';
export const ANALYTICS_CONSENT_STORAGE_KEY = 'tw_analytics_consent_v1';

export type AnalyticsConsentState = 'granted' | 'denied' | 'unset';

export type AnalyticsEventName =
  | 'typing_test_start'
  | 'typing_test_complete'
  | 'mock_test_start'
  | 'mock_test_complete'
  | 'lesson_complete'
  | 'sign_up'
  | 'login'
  | 'exam_selected'
  | 'daily_challenge_start'
  | 'daily_challenge_complete'
  | 'passage_selected'
  | 'leaderboard_view'
  | 'leaderboard_publish'
  | 'lesson_start'
  | 'weak_key_drill_start'
  | 'scorecard_share';

export interface AnalyticsEventParams {
  exam_type?: string;
  typing_language?: 'english' | 'hindi';
  keyboard_layout?: 'standard' | 'remington_gail' | 'remington_cbi' | 'inscript' | 'krutidev';
  test_duration?: number;
  wpm?: number;
  accuracy?: number;
  lesson_number?: number;
  passed?: boolean;
  method?: 'email';
  selection_source?: string;
  challenge_date?: string;
  streak_count?: number;
  passage_id?: string;
  passage_category?: string;
  country?: string;
  share_channel?: 'copy' | 'whatsapp' | 'image';
  scope?: string;
  [key: string]: unknown;
}

type GtagCommand = 'js' | 'config' | 'event' | 'consent';
type GtagFunction = (command: GtagCommand, targetOrEvent: unknown, params?: Record<string, unknown>) => void;

interface AnalyticsRuntimeAdapter {
  getHostname: () => string;
  getPathname: () => string;
  getTitle: () => string;
  getConsent: () => AnalyticsConsentState;
  setStoredConsent: (state: 'granted' | 'denied') => void;
  ensureScriptLoaded: (measurementId: string) => void;
  dispatchGtag: GtagFunction;
  setDisableFlag: (measurementId: string, disabled: boolean) => void;
  clearAnalyticsCookies: () => void;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const VALID_MEASUREMENT_ID_RE = /^G-[A-Z0-9]{4,20}$/;

function resolveMeasurementId(): string {
  const envId =
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GA4_MEASUREMENT_ID;
  const candidate = typeof envId === 'string' ? envId.trim().toUpperCase() : '';
  return VALID_MEASUREMENT_ID_RE.test(candidate) ? candidate : DEFAULT_GA4_MEASUREMENT_ID;
}

export const GA4_MEASUREMENT_ID = resolveMeasurementId();

const ALLOWED_EVENT_PARAM_KEYS = new Set<string>([
  'exam_type',
  'typing_language',
  'keyboard_layout',
  'test_duration',
  'wpm',
  'accuracy',
  'lesson_number',
  'passed',
  'method',
  'selection_source',
  'challenge_date',
  'streak_count',
  'passage_id',
  'passage_category',
  'country',
  'share_channel',
  'scope',
  'page_path',
  'page_title'
]);

const FORBIDDEN_KEY_PATTERN =
  /(email|name|password|passwd|pwd|uid|user_?id|typed_?text|raw_?text|content|passage_?text|phone|token|secret|address|cookie)/i;

const consentListeners = new Set<(state: AnalyticsConsentState) => void>();

let isGtagConfigured = false;
let lastTrackedPagePath: string | null = null;

function createBrowserRuntime(): AnalyticsRuntimeAdapter {
  return {
    getHostname: () => (typeof window !== 'undefined' ? window.location.hostname : ''),
    getPathname: () => (typeof window !== 'undefined' ? window.location.pathname : '/'),
    getTitle: () => (typeof document !== 'undefined' ? document.title : ''),
    getConsent: () => {
      if (typeof window === 'undefined') return 'unset';
      try {
        const stored = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
        if (stored === 'granted' || stored === 'denied') return stored;
      } catch {
        // Storage blocked or unavailable — remain unset (no tracking)
      }
      return 'unset';
    },
    setStoredConsent: (state: 'granted' | 'denied') => {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, state);
      } catch {
        // Ignore storage write failure
      }
    },
    ensureScriptLoaded: (measurementId: string) => {
      if (typeof document === 'undefined' || typeof window === 'undefined') return;
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag !== 'function') {
        window.gtag = function gtag() {
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer?.push(arguments);
        };
      }

      // Prevent duplicate gtag.js script tags
      const existingScript = document.querySelector(
        `script[data-ga4-id="${measurementId}"], script[src*="googletagmanager.com/gtag/js"]`
      );
      if (existingScript) return;

      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      script.setAttribute('data-ga4-id', measurementId);
      script.onerror = () => {
        // Swallow network or ad-blocker failures silently so typing tests are never impacted
      };
      document.head.appendChild(script);
    },
    dispatchGtag: (command, targetOrEvent, params) => {
      if (typeof window === 'undefined') return;
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag !== 'function') {
        window.gtag = function gtag() {
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer?.push(arguments);
        };
      }
      if (params !== undefined) {
        window.gtag(command, targetOrEvent, params);
      } else {
        window.gtag(command, targetOrEvent);
      }
    },
    setDisableFlag: (measurementId: string, disabled: boolean) => {
      if (typeof window === 'undefined') return;
      window[`ga-disable-${measurementId}`] = disabled;
    },
    clearAnalyticsCookies: () => {
      if (typeof document === 'undefined' || typeof window === 'undefined') return;
      try {
        const cookieNames = document.cookie
          .split(';')
          .map((c) => c.trim().split('=')[0])
          .filter((name) => name === '_ga' || name === '_gid' || name.startsWith('_ga_'));
        const host = window.location.hostname;
        const rootDomain = host.startsWith('www.') ? host.slice(3) : `.${host}`;
        for (const name of cookieNames) {
          document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
          document.cookie = `${name}=; Max-Age=0; path=/; domain=${host}; SameSite=Lax`;
          document.cookie = `${name}=; Max-Age=0; path=/; domain=${rootDomain}; SameSite=Lax`;
        }
      } catch {
        // Ignore cookie cleanup failures
      }
    }
  };
}

let runtime: AnalyticsRuntimeAdapter = createBrowserRuntime();

/**
 * Returns true ONLY on the exact production hostname `www.typingwallah.co.in`.
 * Explicitly disables analytics on localhost, 127.0.0.1, preview domains, and staging URLs.
 */
export function isAnalyticsAllowedHost(hostname?: string): boolean {
  const host = (hostname ?? runtime.getHostname()).trim().toLowerCase();
  return host === GA4_PRODUCTION_HOSTNAME;
}

export function isBrowserDoNotTrackEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.doNotTrack === '1' || nav.globalPrivacyControl === true;
}

export function getAnalyticsConsent(): AnalyticsConsentState {
  try {
    return runtime.getConsent();
  } catch {
    return 'unset';
  }
}

export function onAnalyticsConsentChange(listener: (state: AnalyticsConsentState) => void): () => void {
  consentListeners.add(listener);
  return () => {
    consentListeners.delete(listener);
  };
}

function normalizePagePath(rawPath: string): string {
  if (!rawPath || typeof rawPath !== 'string') return '/';
  const withoutQueryOrHash = rawPath.split('?')[0].split('#')[0].trim();
  if (!withoutQueryOrHash) return '/';
  const withLeadingSlash = withoutQueryOrHash.startsWith('/') ? withoutQueryOrHash : `/${withoutQueryOrHash}`;
  return withLeadingSlash.length > 1 ? withLeadingSlash.replace(/\/+$/, '') : '/';
}

/**
 * Sanitizes event parameters against a strict allowlist so no PII (names, emails, passwords,
 * Firebase UIDs, or typed passage text) can ever be sent to Google Analytics 4.
 */
export function sanitizeAnalyticsParams(
  params?: Record<string, unknown>
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  if (!params || typeof params !== 'object') return clean;

  for (const [key, value] of Object.entries(params)) {
    if (!ALLOWED_EVENT_PARAM_KEYS.has(key)) continue;
    if (FORBIDDEN_KEY_PATTERN.test(key)) continue;
    if (value === undefined || value === null) continue;

    if (key === 'typing_language') {
      if (value === 'english' || value === 'hindi') {
        clean[key] = value;
      }
      continue;
    }

    if (key === 'keyboard_layout') {
      if (
        value === 'standard' ||
        value === 'remington_gail' ||
        value === 'remington_cbi' ||
        value === 'inscript' ||
        value === 'krutidev'
      ) {
        clean[key] = value;
      }
      continue;
    }

    if (key === 'wpm') {
      const n = Number(value);
      if (Number.isFinite(n) && n >= 0 && n <= 300) {
        clean[key] = Math.round(n * 10) / 10;
      }
      continue;
    }

    if (key === 'accuracy') {
      const n = Number(value);
      if (Number.isFinite(n) && n >= 0 && n <= 100) {
        clean[key] = Math.round(n * 10) / 10;
      }
      continue;
    }

    if (key === 'test_duration' || key === 'lesson_number') {
      const n = Number(value);
      if (Number.isFinite(n) && n >= 0 && n <= 86400) {
        clean[key] = Math.round(n);
      }
      continue;
    }

    if (key === 'passed') {
      if (typeof value === 'boolean') {
        clean[key] = value;
      }
      continue;
    }

    if (key === 'page_path') {
      if (typeof value === 'string') {
        clean[key] = normalizePagePath(value);
      }
      continue;
    }

    if (key === 'streak_count') {
      const n = Number(value);
      if (Number.isFinite(n) && n >= 0 && n <= 3650) {
        clean[key] = Math.round(n);
      }
      continue;
    }

    if (key === 'challenge_date') {
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        clean[key] = value;
      }
      continue;
    }

    if (key === 'passage_id' || key === 'passage_category') {
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed && !trimmed.includes('@')) {
          clean[key] = trimmed.slice(0, 80);
        }
      }
      continue;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      // Defense-in-depth: never allow email-like strings into any GA4 parameter
      if (!trimmed || trimmed.includes('@')) continue;
      clean[key] = trimmed.slice(0, 100);
    }
  }

  return clean;
}

export function isAnalyticsActive(): boolean {
  try {
    // Active for cookieless counting unless the user explicitly denied.
    return isAnalyticsAllowedHost() && getAnalyticsConsent() !== 'denied' && !isBrowserDoNotTrackEnabled();
  } catch {
    return false;
  }
}

export function hasGrantedAnalyticsConsent(): boolean {
  return getAnalyticsConsent() === 'granted';
}

/**
 * Initializes GA4 safely and idempotently on production when consent is granted.
 * Returns true if GA4 is configured and ready to send events.
 */
export function initAnalytics(): boolean {
  try {
    if (!isAnalyticsActive()) {
      return false;
    }

    runtime.setDisableFlag(GA4_MEASUREMENT_ID, false);

    if (isGtagConfigured) {
      return true;
    }

    runtime.ensureScriptLoaded(GA4_MEASUREMENT_ID);
    runtime.dispatchGtag('consent', 'default', {
      analytics_storage: hasGrantedAnalyticsConsent() ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    runtime.dispatchGtag('js', new Date());
    runtime.dispatchGtag('config', GA4_MEASUREMENT_ID, {
      send_page_view: false,
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    isGtagConfigured = true;
    return true;
  } catch {
    return false;
  }
}

/**
 * Persists user consent decision and updates GA4 Consent Mode immediately.
 */
export function setAnalyticsConsent(choice: 'granted' | 'denied'): void {
  try {
    runtime.setStoredConsent(choice);

    if (choice === 'granted') {
      const ready = initAnalytics();
      if (ready) {
        runtime.dispatchGtag('consent', 'update', {
          analytics_storage: 'granted',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied'
        });
        trackPageView(runtime.getPathname(), runtime.getTitle());
      }
    } else {
      runtime.setDisableFlag(GA4_MEASUREMENT_ID, true);
      if (isGtagConfigured) {
        runtime.dispatchGtag('consent', 'update', {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied'
        });
      }
      runtime.clearAnalyticsCookies();
      lastTrackedPagePath = null;
    }

    consentListeners.forEach((listener) => {
      try {
        listener(choice);
      } catch {
        // Ignore UI listener error
      }
    });
  } catch {
    // Analytics consent errors must never disrupt the application
  }
}

/**
 * Tracks a single SPA page_view event with consecutive duplicate suppression.
 * Query strings and hashes are stripped from page_path to avoid leaking referral or session tokens.
 */
export function trackPageView(pagePath: string, pageTitle?: string): boolean {
  try {
    if (!initAnalytics()) {
      return false;
    }

    const normalizedPath = normalizePagePath(pagePath);
    if (lastTrackedPagePath === normalizedPath) {
      return false;
    }

    const cleanParams = sanitizeAnalyticsParams({
      page_path: normalizedPath,
      page_title: pageTitle || runtime.getTitle()
    });

    runtime.dispatchGtag('event', 'page_view', {
      ...cleanParams,
      send_to: GA4_MEASUREMENT_ID
    });
    lastTrackedPagePath = normalizedPath;
    return true;
  } catch {
    return false;
  }
}

/**
 * Tracks a non-personal GA4 custom event.
 * Always fails silently if analytics is disabled, declined, blocked, or throws.
 */
export function trackEvent(eventName: AnalyticsEventName, params?: AnalyticsEventParams): boolean {
  try {
    // Custom events (scores, exam choices) stay strictly opt-in.
    if (!hasGrantedAnalyticsConsent() || !initAnalytics()) {
      return false;
    }

    const cleanParams = sanitizeAnalyticsParams(params);
    runtime.dispatchGtag('event', eventName, {
      ...cleanParams,
      send_to: GA4_MEASUREMENT_ID
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Test-only runtime injection & reset helpers (never called in production UI).
 */
export function __setAnalyticsRuntimeForTesting(adapter: Partial<AnalyticsRuntimeAdapter>): void {
  runtime = { ...createBrowserRuntime(), ...adapter };
  isGtagConfigured = false;
  lastTrackedPagePath = null;
}

export function __resetAnalyticsForTesting(): void {
  runtime = createBrowserRuntime();
  isGtagConfigured = false;
  lastTrackedPagePath = null;
  consentListeners.clear();
}
