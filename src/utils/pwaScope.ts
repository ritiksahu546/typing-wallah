/**
 * Strictly scoped PWA cache exclusion rules (V15 Req 9).
 *
 * Authentication, Firebase, Firestore, Identity Toolkit, private backend `/api/*`,
 * and Analytics endpoints MUST NEVER be stored in any public Workbox cache.
 */
export const PWA_NEVER_CACHE_PATTERNS: RegExp[] = [
  /^\/api(\/|$)/i,
  /^\/__\/auth\//i,
  /firestore\.googleapis\.com/i,
  /identitytoolkit\.googleapis\.com/i,
  /securetoken\.googleapis\.com/i,
  /firebase\.googleapis\.com/i,
  /firebaseinstallations\.googleapis\.com/i,
  /firebaseio\.com/i,
  /firebasestorage\.googleapis\.com/i,
  /google-analytics\.com/i,
  /googletagmanager\.com/i
];

export const PWA_NAVIGATE_FALLBACK_DENYLIST: RegExp[] = [
  /^\/api(\/|$)/i,
  /^\/__\/auth\//i,
  /^\/sitemap\.xml$/i,
  /^\/sitemap-images\.xml$/i,
  /^\/robots\.txt$/i
];

export function shouldBypassPwaCache(url: string): boolean {
  if (!url) return true;
  return PWA_NEVER_CACHE_PATTERNS.some((re) => re.test(url));
}
