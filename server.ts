import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Load Firebase project config for Firebase Admin ID token verification (zero IAM permissions required)
const firebaseConfigRaw = fs.readFileSync(path.resolve(ROOT_DIR, 'firebase-applet-config.json'), 'utf-8');
const firebaseConfig = JSON.parse(firebaseConfigRaw) as { projectId: string; authDomain: string };

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

interface ServerLib {
  verifyAndScoreResultServerSide: (
    result: unknown,
    verifiedUid: string,
    context?: Record<string, unknown>
  ) => { valid: boolean; leaderboardEligible: boolean; serverRecomputed?: boolean; reason?: string };
  checkSubmissionRateLimit: (
    uid: string,
    testId: string,
    nowMs?: number
  ) => { allowed: boolean; duplicate?: boolean; retryAfterMs?: number; reason?: string };
  checkIpBurstRateLimit?: (
    ip: string,
    nowMs?: number
  ) => { allowed: boolean; retryAfterMs?: number; reason?: string };
  isKnownSpaPath: (pathname: string) => boolean;
  getSiteBaseUrl: () => string;
}

async function loadServerLib(): Promise<ServerLib> {
  const bundledPath = path.resolve(DIST_DIR, 'server-lib.mjs');
  if (IS_PROD || fs.existsSync(bundledPath)) {
    try {
      const mod = await import(bundledPath);
      return mod as ServerLib;
    } catch {
      // Fall through to TypeScript source in dev mode
    }
  }
  const verifyMod = await import('./src/services/resultVerification.ts');
  const routesMod = await import('./src/utils/seoRoutes.ts');
  const siteMod = await import('./src/config/siteConfig.ts');
  return {
    verifyAndScoreResultServerSide: verifyMod.verifyAndScoreResultServerSide,
    checkSubmissionRateLimit: verifyMod.checkSubmissionRateLimit,
    checkIpBurstRateLimit: verifyMod.checkIpBurstRateLimit,
    isKnownSpaPath: routesMod.isKnownSpaPath,
    getSiteBaseUrl: siteMod.getSiteBaseUrl
  };
}

function sendStaticTextFile(res: express.Response, filePath: string, contentType: string): boolean {
  if (fs.existsSync(filePath)) {
    res.status(200);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(fs.readFileSync(filePath, 'utf-8'));
    return true;
  }
  return false;
}

async function startServer() {
  const serverLib = await loadServerLib();
  const app = express();
  const httpServer = http.createServer(app);

  app.disable('x-powered-by');

  // Permanently redirect ONLY the legacy production host typing-wallah.vercel.app to the primary domain,
  // preserving full path and query parameters. Preview deployments (*.vercel.app) and non-www
  // (typingwallah.co.in, already redirected by Vercel) are intentionally untouched.
  const LEGACY_REDIRECT_HOSTS = new Set(['typing-wallah.vercel.app']);
  app.use((req, res, next) => {
    const rawHostHeader = req.headers['x-forwarded-host'] || req.headers.host || '';
    const firstHost = Array.isArray(rawHostHeader) ? rawHostHeader[0] : rawHostHeader.split(',')[0];
    const normalizedHost = firstHost.trim().toLowerCase().replace(/:\d+$/, '');

    if (LEGACY_REDIRECT_HOSTS.has(normalizedHost)) {
      const primaryOrigin = serverLib.getSiteBaseUrl();
      let primaryHost = '';
      try {
        primaryHost = new URL(primaryOrigin).hostname.toLowerCase();
      } catch {
        primaryHost = '';
      }
      // Guard against any misconfiguration that could cause a redirect loop
      if (primaryHost && primaryHost !== normalizedHost) {
        const targetUrl = `${primaryOrigin}${req.originalUrl || '/'}`;
        const statusCode = req.method === 'GET' || req.method === 'HEAD' ? 301 : 308;
        res.redirect(statusCode, targetUrl);
        return;
      }
    }
    next();
  });

  // Canonical alias redirects (keeps Express parity with vercel.json and avoids duplicate URLs)
  const CANONICAL_ALIAS_REDIRECTS: Record<string, string> = {
    '/english-typing': '/english-typing-test',
    '/hindi-typing': '/hindi-typing-test',
    '/touch-typing': '/learn-touch-typing',
    '/cpct': '/mp-cpct-typing-test',
    '/cpct-portal': '/mp-cpct-typing-test',
    '/seo-page': '/exams',
    '/privacy': '/privacy-policy',
    '/terms': '/terms-and-conditions'
  };
  app.use((req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      const cleanPath = (req.path || '/').replace(/\/+$/, '') || '/';
      const canonicalTarget = CANONICAL_ALIAS_REDIRECTS[cleanPath];
      if (canonicalTarget) {
        const queryIdx = (req.originalUrl || '').indexOf('?');
        const querySuffix = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';
        res.redirect(301, `${canonicalTarget}${querySuffix}`);
        return;
      }
    }
    next();
  });

  app.use(express.json({ limit: '128kb' }));

  // Health probe
  app.all('/api/health', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      res.status(405).json({ status: 'error', reason: 'Method Not Allowed' });
      return;
    }
    res.status(200).json({
      status: 'ok',
      service: 'typing-wallah',
      runtime: 'express',
      timestamp: new Date().toISOString()
    });
  });

  // Production-compatible Typing Result Verification API (verifies Firebase ID token + server-side scoring + rate limit)
  app.all('/api/results/verify', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      res.status(405).json({
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: false,
        reason: 'Method Not Allowed'
      });
      return;
    }

    const originHeader = req.headers.origin;
    if (typeof originHeader === 'string' && originHeader.length > 0) {
      let allowedOrigin = false;
      try {
        const parsed = new URL(originHeader);
        const host = parsed.hostname.toLowerCase();
        allowedOrigin =
          originHeader === 'https://www.typingwallah.co.in' ||
          originHeader === 'https://typingwallah.co.in' ||
          originHeader === 'https://typing-wallah.vercel.app' ||
          host === 'localhost' ||
          host === '127.0.0.1' ||
          host.endsWith('.vercel.app');
      } catch {
        allowedOrigin = false;
      }
      if (!allowedOrigin) {
        res.status(403).json({
          valid: false,
          leaderboardEligible: false,
          serverVerified: false,
          serverRecomputed: false,
          reason: 'Forbidden: Untrusted request origin.'
        });
        return;
      }
    }

    if (serverLib.checkIpBurstRateLimit) {
      const fwd = req.headers['x-forwarded-for'];
      const clientIp = String(Array.isArray(fwd) ? fwd[0] : (fwd || req.socket?.remoteAddress || 'unknown'))
        .split(',')[0]
        .trim();
      const ipCheck = serverLib.checkIpBurstRateLimit(clientIp);
      if (!ipCheck.allowed) {
        if (ipCheck.retryAfterMs) {
          res.setHeader('Retry-After', String(Math.ceil(ipCheck.retryAfterMs / 1000)));
        }
        res.status(429).json({
          valid: false,
          leaderboardEligible: false,
          serverVerified: false,
          serverRecomputed: false,
          reason: ipCheck.reason,
          retryAfterMs: ipCheck.retryAfterMs
        });
        return;
      }
    }

    try {
      const authHeader = req.headers.authorization || '';
      const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
      if (!tokenMatch || !tokenMatch[1]) {
        res.status(401).json({
          valid: false,
          leaderboardEligible: false,
          serverVerified: false,
          serverRecomputed: false,
          reason: 'Unauthorized: Missing Firebase ID token in Authorization header.'
        });
        return;
      }

      let verifiedUid: string;
      try {
        // verifyIdToken without checkRevoked=true verifies RS256 signature & audience locally via Google public keys (no IAM required)
        const decoded = await adminAuth.verifyIdToken(tokenMatch[1]);
        verifiedUid = decoded.uid;
      } catch {
        res.status(401).json({
          valid: false,
          leaderboardEligible: false,
          serverVerified: false,
          serverRecomputed: false,
          reason: 'Unauthorized: Invalid or expired Firebase ID token.'
        });
        return;
      }

      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { uid: claimedUid, result, context } = body as {
        uid?: string;
        result?: { id?: string };
        context?: Record<string, unknown>;
      };

      if (claimedUid && claimedUid !== verifiedUid) {
        res.status(403).json({
          valid: false,
          leaderboardEligible: false,
          serverVerified: false,
          serverRecomputed: false,
          reason: 'Forbidden: Submitted user ID does not match authenticated token.'
        });
        return;
      }

      const verification = serverLib.verifyAndScoreResultServerSide(result, verifiedUid, context);
      if (!verification.valid) {
        res.status(400).json({ ...verification, serverVerified: false });
        return;
      }

      if (!verification.serverRecomputed) {
        res.status(422).json({
          valid: false,
          leaderboardEligible: false,
          serverVerified: false,
          serverRecomputed: false,
          reason:
            verification.reason ||
            'Unverifiable submission: authoritative server-side score recomputation against an official passage is required.'
        });
        return;
      }

      const testId = String(result?.id || '');
      const rateCheck = serverLib.checkSubmissionRateLimit(verifiedUid, testId);
      if (!rateCheck.allowed) {
        if (rateCheck.retryAfterMs) {
          res.setHeader('Retry-After', String(Math.ceil(rateCheck.retryAfterMs / 1000)));
        }
        res.status(rateCheck.duplicate ? 409 : 429).json({
          valid: false,
          leaderboardEligible: false,
          serverVerified: false,
          serverRecomputed: true,
          duplicate: Boolean(rateCheck.duplicate),
          reason: rateCheck.reason,
          retryAfterMs: rateCheck.retryAfterMs
        });
        return;
      }

      res.status(200).json({
        ...verification,
        serverVerified: true,
        serverRecomputed: true,
        leaderboardPublished: false,
        verifiedUid
      });
    } catch {
      res.status(400).json({
        valid: false,
        leaderboardEligible: false,
        serverVerified: false,
        serverRecomputed: false,
        reason: 'Malformed verification request.'
      });
    }
  });

  // Direct SEO files (never intercepted by SPA HTML fallback)
  app.get('/sitemap.xml', (_req, res) => {
    const candidates = IS_PROD
      ? [path.join(DIST_DIR, 'sitemap.xml'), path.join(PUBLIC_DIR, 'sitemap.xml')]
      : [path.join(PUBLIC_DIR, 'sitemap.xml'), path.join(DIST_DIR, 'sitemap.xml')];

    for (const filePath of candidates) {
      if (sendStaticTextFile(res, filePath, 'application/xml; charset=utf-8')) return;
    }
    res.status(404).type('text/plain').send('sitemap.xml not found');
  });

  app.get('/robots.txt', (_req, res) => {
    const candidates = IS_PROD
      ? [path.join(DIST_DIR, 'robots.txt'), path.join(PUBLIC_DIR, 'robots.txt')]
      : [path.join(PUBLIC_DIR, 'robots.txt'), path.join(DIST_DIR, 'robots.txt')];

    for (const filePath of candidates) {
      if (sendStaticTextFile(res, filePath, 'text/plain; charset=utf-8')) return;
    }
    res.status(404).type('text/plain').send('robots.txt not found');
  });

  const NOINDEX_ROUTES = new Set(['/admin', '/dashboard', '/referrals', '/practice', '/mock-tests', '/login', '/404']);

  if (!IS_PROD) {
    // Development mode: mount Vite middleware inside Express
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer }
      },
      appType: 'custom'
    });

    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const reqPath = ((req.originalUrl || '/').split('?')[0]).replace(/\/+$/, '') || '/';
        if (reqPath.startsWith('/api/')) {
          res.status(404).json({ error: 'API route not found' });
          return;
        }
        const isKnown = serverLib.isKnownSpaPath(reqPath);
        if (!isKnown || NOINDEX_ROUTES.has(reqPath)) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        const template = fs.readFileSync(path.resolve(ROOT_DIR, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(isKnown ? 200 : 404).setHeader('Content-Type', 'text/html; charset=utf-8').send(transformed);
      } catch (err) {
        next(err);
      }
    });
  } else {
    // Production mode: serve static assets, pre-rendered SEO HTML pages, and real HTTP 404 for unknown routes
    app.use(
      express.static(DIST_DIR, {
        index: false,
        redirect: false,
        maxAge: '1y',
        immutable: true,
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          }
        }
      })
    );

    app.get('*', (req, res) => {
      const reqPath = (req.path || '/').replace(/\/+$/, '') || '/';

      if (reqPath.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }

      if (!serverLib.isKnownSpaPath(reqPath)) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        const notFoundFile = path.join(DIST_DIR, '404.html');
        if (fs.existsSync(notFoundFile)) {
          res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8').sendFile(notFoundFile);
        } else {
          res.status(404).type('text/plain').send('404 Not Found');
        }
        return;
      }

      if (NOINDEX_ROUTES.has(reqPath)) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }

      // Check for pre-rendered static HTML file first (e.g., /exam/cpct -> dist/exam/cpct/index.html)
      if (reqPath === '/' || reqPath === '/index.html') {
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').sendFile(path.join(DIST_DIR, 'index.html'));
        return;
      }

      const cleanRel = reqPath.replace(/^\/+/, '');
      const prerenderedPath = path.join(DIST_DIR, cleanRel, 'index.html');
      if (fs.existsSync(prerenderedPath)) {
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').sendFile(prerenderedPath);
        return;
      }

      // Fallback shell
      const appShellPath = path.join(DIST_DIR, 'app-shell.html');
      const fallbackIndex = fs.existsSync(appShellPath) ? appShellPath : path.join(DIST_DIR, 'index.html');
      res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').sendFile(fallbackIndex);
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[typing-wallah] Express server running in ${IS_PROD ? 'production' : 'development'} mode on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[typing-wallah] Failed to start server:', err);
  process.exit(1);
});
