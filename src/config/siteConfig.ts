export const SITE_NAME = 'Typing Wallah';
export const SITE_TAGLINE = 'Practice Smart. Type Fast. Crack Your Exam.';
export const SITE_DEFAULT_DESCRIPTION =
  'Free Hindi (Mangal Remington GAIL & InScript) and English typing test platform for MP CPCT, SSC CHSL, CGL DEST, RRB NTPC, and High Court exams.';

export const PRIMARY_PRODUCTION_DOMAIN = 'https://www.typingwallah.co.in';
export const SITE_THEME_COLOR = '#2563eb';
export const SITE_OG_IMAGE_PATH = '/og-image.png';
export const SITE_OG_IMAGE_WIDTH = 1200;
export const SITE_OG_IMAGE_HEIGHT = 630;
export const SITE_OG_IMAGE_ALT =
  'Typing Wallah — Free Hindi & English Typing Test for CPCT, SSC, and RRB Exams';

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
