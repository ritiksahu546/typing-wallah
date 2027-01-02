export const SITE_NAME = 'Typing Wallah';
export const SITE_TAGLINE = 'Type with confidence. Anywhere.';
export const SITE_DEFAULT_DESCRIPTION =
  'Free typing test platform for government exams in India and 40+ countries worldwide — English, Hindi Mangal and native-language practice, no sign-up needed.';

export const PRIMARY_PRODUCTION_DOMAIN = 'https://www.typingwallah.co.in';
export const SITE_THEME_COLOR = '#2563eb';
export const SITE_OG_IMAGE_PATH = '/og-image.png';
export const SITE_OG_IMAGE_WIDTH = 1200;
export const SITE_OG_IMAGE_HEIGHT = 630;
export const SITE_OG_IMAGE_ALT =
  'TypingWallah — Free Typing Test for Government Exams Worldwide';
// Image SEO (2 Jan 2027 audit): large image preview + full snippet allowed
// on every indexable page; private/noindex pages keep noindex, nofollow.
export const INDEXABLE_ROBOTS_DIRECTIVE =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' as const;

function normalizeBaseUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Resolves the canonical production site URL from environment configuration:
 * - Client/Vite build: VITE_SITE_URL
 * - Node/Express/Prerender: SITE_URL or VITE_SITE_URL
 * Defaults to the official Typing Wallah production domain: https://www.typingwallah.co.in
 */
export function getSiteBaseUrl(): string {
  const viteEnvUrl =
    typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string> }).env
      ? (import.meta as unknown as { env: Record<string, string> }).env.VITE_SITE_URL
      : undefined;

  const nodeEnvUrl =
    typeof process !== 'undefined' && process.env
      ? process.env.SITE_URL || process.env.VITE_SITE_URL
      : undefined;

  return normalizeBaseUrl(viteEnvUrl || nodeEnvUrl) || PRIMARY_PRODUCTION_DOMAIN;
}

export function isCustomDomainConfigured(): boolean {
  const url = getSiteBaseUrl();
  return (
    url.startsWith('https://') &&
    !url.includes('firebaseapp.com') &&
    !url.includes('vercel.app') &&
    !url.includes('localhost')
  );
}

export const SITE_BASE_URL = getSiteBaseUrl();
export const SITE_DEFAULT_DOMAIN = PRIMARY_PRODUCTION_DOMAIN;
