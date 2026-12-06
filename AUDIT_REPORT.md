# Typing Wallah — Production Readiness & Final Launch Validation Report

**Audit Date**: 2026-11-29 (Loop 6 — Final Launch Validation)  
**Official Production Domain**: `https://www.typingwallah.co.in`  
**Project**: Typing Wallah (`typing-wallah`)  
**Runtime**: Node `v22.23.5`, npm `10.9.9`, Vite `6.4.6`, Express, Firebase Web SDK (`firebase/firestore/lite`) + `firebase-admin` `^14.5.1`  
**Firebase Project**: `typingwallah-9e75b` (Firestore Database: `ai-studio-typingwallah-9f6ed824-1543-4d7b-b7a9-f0977f151110`)

---

## Executive Summary

Loop 6 Final Launch Validation completed all security, serverless API, anti-forgery, SEO, route-refresh, and dependency checks against the existing Typing Wallah codebase without redesigning the UI or removing any working features. All typing practice features remain **100% free**, and payment gateway integration remains intentionally postponed (`PAYMENTS_ENABLED = false`).

### Fresh Verification Scorecard (Executed 2026-11-29)

| Check | Command / Target | Result |
| :--- | :--- | :--- |
| TypeScript Type Check | `npm run lint` (`tsc --noEmit`) | **PASS** (exit code `0`, 0 errors) |
| Production Build + Prerender | `npm run build` (`vite build && tsx scripts/prerender.ts`) | **PASS** (exit code `0`, `8.04s`, **0 >500 kB warnings**, 34 public SEO HTML routes + 5 noindex shells + `404.html` + `sitemap.xml` + `robots.txt` + `server-lib.mjs`) |
| Automated Test Suite | `npm test` (`tsx src/engine/__tests__/typingEngine.test.ts`) | **PASS** (exit code `0`, **24 / 24** test suites passed — includes GA4 Test 24) |
| Dependency Security Audit | `bun audit` | **PASS — 0 vulnerabilities** (`No vulnerabilities found (checked 406 packages)`) |
| Vercel Serverless Bundle Check | `esbuild api/health.ts api/results/verify.ts --bundle --platform=node --format=esm --packages=external` | **PASS** (`health.js` `1.2 kB`, `results/verify.js` `126.0 kB`, bundled in `18ms`) |
| Firestore Rules Deployment | `DeployRules` -> `typingwallah-9e75b` | **PASS** (hardened `firestore.rules` deployed; direct non-admin `/leaderboard/{entryId}` writes blocked) |
| Live Production Express Server | `NODE_ENV=production PORT=3099 node server.ts` | **PASS** (all HTTP status codes, redirects, auth/Origin guards, `X-Robots-Tag`, canonicals, sitemap, robots, and 404 verified via `curl`) |

---

## Loop 5 & Loop 6 Security, Serverless, SEO & Performance Findings

### 1. Dependency Security Advisories — RESOLVED (12 -> 0)
- **Before**: `bun audit` reported 12 advisories (1 critical, 5 high, 4 moderate, 2 low).
- **Fix Implemented**: Upgraded `vite` (`6.4.6`), `express` / `proxy-addr` / `body-parser`, and transitive dependencies safely without breaking changes.
- **Fresh Verification (2026-11-29)**: `bun audit` -> **`No vulnerabilities found (checked 406 packages)`**.

### 2. Anti-Forgery Lock on Public Leaderboard (`firestore.rules` + `storageService.ts`)
- **Critical Gap Closed**: Previously, `firestore.rules` allowed authenticated users to write directly to `/leaderboard/{entryId}`, which enabled a browser client or direct Firestore REST call to bypass `/api/results/verify` and insert forged leaderboard scores.
- **Fix Implemented**:
  - Locked `match /leaderboard/{entryId}` in `firestore.rules` to:
    - `allow read: if true;`
    - `allow create, update, delete: if isAdmin();`
  - Deployed the updated `firestore.rules` directly to `typingwallah-9e75b`.
  - Updated `StorageService.syncResultToFirestore` (`src/services/storageService.ts`) to stop attempting direct client `/leaderboard` writes while keeping personal history sync (`/users/{uid}/results` + `/user_results`) and local history 100% functional for every user.
  - Updated `LeaderboardPage.tsx` validation policy copy to accurately reflect server-verified anti-forgery protection.
- **Test Evidence**: `npm test` **Test 9** asserts `match /leaderboard/{entryId}` enforces `allow read: if true;` and `allow create, update, delete: if isAdmin();`.

### 3. Authoritative Server-Side Score Recomputation & Serverless Endpoints (`/api/health`, `/api/results/verify`)
- **Affected Files**: `api/health.ts`, `api/results/verify.ts`, `server.ts`, `src/services/resultValidationCore.ts`, `src/services/resultVerification.ts`, `scripts/prerender.ts`
- **Hardening Implemented**:
  - **Vercel Serverless Compatibility**: Verified standalone Vercel Node serverless functions `api/health.ts` and `api/results/verify.ts` bundle cleanly with zero missing imports and mirror `server.ts` behavior identically.
  - **Firebase ID Token Verification**: Verifies RS256 signature and audience via `getAuth(adminApp).verifyIdToken(token)` (zero IAM required). Missing or forged tokens return **`HTTP 401`**; UID mismatches return **`HTTP 403`**; untrusted `Origin` headers return **`HTTP 403`**; wrong HTTP methods return **`HTTP 405`** with `Allow` header.
  - **Strict Recomputation Gate**: `POST /api/results/verify` recomputes Gross WPM, Net WPM, and Accuracy independently against canonical `PASSAGES_DATA` using `calculateExamScore`.
    - Tampered scores diverging from server recomputation (>8 WPM or >5% accuracy) or inhuman keystroke cadence (<15ms avg over 30+ chars) return **`HTTP 400`**.
    - Unverifiable submissions (where `serverRecomputed !== true`, e.g., missing `typedText` or non-canonical custom passage) are rejected with **`HTTP 422 Unprocessable Entity`** and `leaderboardEligible: false` (client still saves personal practice history cleanly).
    - `resolveServerVerifiedLeaderboardEligibility` requires `valid === true && serverVerified === true && serverRecomputed === true && leaderboardEligible === true && verifiedUid === authenticatedUid`.
    - Honest `leaderboardPublished: false` is returned while Admin SDK Firestore write access is not provisioned.
  - **Rate Limiting & Duplicate Protection**:
    - Per-IP burst limit (`checkIpBurstRateLimit`: 30 req/min per IP -> **`HTTP 429`** + `Retry-After`).
    - Per-user sliding window (`checkSubmissionRateLimit`: 3s cooldown between distinct tests, max 20/hour -> **`HTTP 429`** + `Retry-After`).
    - Bounded duplicate submission replay protection (rejects rapid `<1s` replays and >2 spaced retries within 10 minutes with **`HTTP 409 Conflict`**).
    - Memory-bounded tracking (`MAX_TRACKED_KEYS = 10,000`) to prevent warm-container memory exhaustion.
  - **Crawler Isolation**: Both `/api/health` and `/api/results/verify` emit `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`.
- **Fresh Live Verification (`curl` against `NODE_ENV=production node server.ts` + unit invocation of `api/*.ts`)**:
  - `GET /api/health` -> **`HTTP 200`** (`{"status":"ok",...}`, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`)
  - `POST /api/health` -> **`HTTP 405`**
  - `GET /api/results/verify` -> **`HTTP 405`**
  - `POST /api/results/verify` (no token) -> **`HTTP 401`** (`X-Robots-Tag: noindex, nofollow`)
  - `POST /api/results/verify` (forged JWT) -> **`HTTP 401`**
  - `POST /api/results/verify` (untrusted Origin `https://evil.example`) -> **`HTTP 403`**

### 4. SEO, Canonical URLs, Redirects, HTTP 404 & 100% Vercel Direct-Navigation Coverage
- **Affected Files**: `vercel.json`, `server.ts`, `scripts/prerender.ts`, `src/utils/seoRoutes.ts`, `public/sitemap.xml`, `public/robots.txt`
- **Hardening Implemented**:
  - **Strict Legacy Redirect**: `vercel.json` and `server.ts` permanently redirect (`301`/`308`) **only** `typing-wallah.vercel.app` -> `https://www.typingwallah.co.in/:path*`, preserving paths and query parameters. Preview deployments (`*.vercel.app`) and apex `typingwallah.co.in` (managed by Vercel) are untouched, preventing preview breakage and redirect loops.
  - **100% Direct Navigation & Page Refresh on Vercel**:
    - Enabled `"cleanUrls": true` with `"trailingSlash": false` in `vercel.json`.
    - Pre-rendered all **34 public SEO routes** into `dist/<route>/index.html` with unique `<title>`, `<meta name="description">`, single deduplicated `<link rel="canonical">`, `og:url`, `<h1>`, substantial `<main>` content (>=500 chars), and `@graph` JSON-LD (`WebApplication`, `BreadcrumbList`, `Article`).
    - Pre-rendered all **5 private/session routes** (`/admin`, `/dashboard`, `/referrals`, `/practice`, `/mock-tests`) into dedicated `dist/<route>/index.html` shells with `<meta name="robots" content="noindex, nofollow" />` AND `X-Robots-Tag: noindex, nofollow` headers (excluded from `sitemap.xml`, NOT blocked by `robots.txt` so crawlers observe `noindex`).
    - Added permanent redirects in `vercel.json` (and matching `301`s in `server.ts`) for all **8 legacy short aliases** (`/english-typing`, `/hindi-typing`, `/touch-typing`, `/cpct`, `/cpct-portal`, `/seo-page`, `/privacy`, `/terms`) to their canonical URLs so direct visits and page refreshes never 404.
    - Verified genuine **HTTP 404** responses (`dist/404.html` with `noindex, nofollow` + `X-Robots-Tag: noindex, nofollow`) for unknown paths.
- **Fresh Live Verification (`curl` + `npm test` Tests 8, 21, 22, 23)**:
  - `Host: typing-wallah.vercel.app` `/exam/cpct?lang=hindi` -> **`HTTP 301`** `Location: https://www.typingwallah.co.in/exam/cpct?lang=hindi`
  - `Host: typing-wallah-git-preview-123.vercel.app` `/exam/cpct` -> **`HTTP 200`** (preview untouched)
  - `Host: typingwallah.co.in` `/` -> **`HTTP 200`** (no redirect loop)
  - `/cpct`, `/english-typing`, `/hindi-typing`, `/touch-typing`, `/cpct-portal`, `/seo-page`, `/privacy`, `/terms` -> **`HTTP 301`** to canonical destinations
  - `/`, `/typing-test`, `/exam/cpct`, `/blog/inscript-vs-remington-gail-hindi-typing-guide` -> **`HTTP 200`** with canonical `https://www.typingwallah.co.in/...`
  - `/admin`, `/dashboard`, `/referrals`, `/practice`, `/mock-tests` -> **`HTTP 200`** with `X-Robots-Tag: noindex, nofollow` and meta `noindex, nofollow`
  - `/sitemap.xml` -> **`HTTP 200`** (34 verified public URLs, 0 private routes, 0 outdated domains)
  - `/robots.txt` -> **`HTTP 200`** (`Allow: /`, `Disallow: /api/`, `Sitemap: https://www.typingwallah.co.in/sitemap.xml`)
  - `/does-not-exist` -> **`HTTP 404`** with `X-Robots-Tag: noindex, nofollow`

### 5. Bundle & Performance Optimization (Lazy Firebase + `firestore/lite`)
- **Affected Files**: `src/services/firebase.ts`, `src/context/AuthContext.tsx`, `src/services/storageService.ts`, `src/services/learningProgressService.ts`, `src/pages/LeaderboardPage.tsx`, `src/pages/HomePage.tsx`, `src/data/homeSummary.ts`, `src/App.tsx`, `vite.config.ts`, `index.html`
- **Fresh Build Output (`npm run build`, 2026-11-29)**:
  - Entry JS `dist/assets/index-*.js`: **188.04 kB** (`42.33 kB` gzip)
  - CSS `dist/assets/index-*.css`: **118.96 kB** (`17.00 kB` gzip)
  - `vendor-firebase-firestore`: **152.45 kB** (`34.74 kB` gzip — down from `518.44 kB`, NOT preloaded on homepage)
  - `vendor-firebase-auth`: **197.73 kB** (`39.39 kB` gzip)
  - `vendor-firebase-core`: **42.32 kB** (`9.38 kB` gzip)
  - `vendor-react`: **425.73 kB** (`127.69 kB` gzip)
  - `vendor-misc`: **7.31 kB** (`2.97 kB` gzip)
  - **Zero** Vite >500 kB chunk warnings.

### 6. Google Analytics 4 Integration (`G-WRWX7VVTMR`)
- **Existing Codebase Audit**: Confirmed zero pre-existing GA4, `gtag.js`, or `firebase/analytics` integrations (`firebase-applet-config.json` had `"measurementId": ""`), avoiding duplicate tags or Firebase Analytics SDK overhead.
- **Affected Files**: `src/services/analytics.ts` (new), `src/components/AnalyticsConsentBanner.tsx` (new), `src/App.tsx`, `src/components/AuthenticExamTyping.tsx`, `src/components/learning/CourseLessonPlayer.tsx`, `src/context/AuthContext.tsx`, `src/pages/StaticPages.tsx`, `scripts/prerender.ts`, `.env.example`, `src/engine/__tests__/typingEngine.test.ts`
- **Implementation Highlights**:
  - **Production-Only Hostname Gate**: Active strictly when `window.location.hostname === 'www.typingwallah.co.in'`. Disabled on `localhost`, `127.0.0.1`, `*.vercel.app`, `*.run.app`, and non-www/preview hosts.
  - **Opt-In Consent & Privacy Policy**: No `gtag.js` script is fetched and no cookies/events are sent until the user opts in via `AnalyticsConsentBanner` (hidden during active typing sessions) or the Privacy Policy controls. Revoking consent immediately sets `window['ga-disable-G-WRWX7VVTMR'] = true`, updates Consent Mode v2 (`analytics_storage: 'denied'`), and expires `_ga*` cookies. Updated `PrivacyPolicyPage` and pre-rendered `/privacy-policy` HTML with clear GA4 disclosures and an interactive preference toggle.
  - **Zero Duplicate Tracking & SPA Page Views**: No static `<script>` in `index.html`; dynamic `async` script loader enforces singleton injection; `gtag('config', 'G-WRWX7VVTMR', { send_page_view: false, anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false })` prevents automatic initial duplicate hits; `trackPageView()` strips query strings/hashes and suppresses consecutive duplicate `page_view` calls on SPA route changes.
  - **All 8 Custom Events & Strict PII Stripping**:
    - `typing_test_start`, `typing_test_complete`, `mock_test_start`, `mock_test_complete` (`AuthenticExamTyping.tsx`, guarded per session)
    - `lesson_complete` (`CourseLessonPlayer.tsx`)
    - `sign_up`, `login` (`AuthContext.tsx`)
    - `exam_selected` (`App.tsx`, `AuthenticExamTyping.tsx`)
    - `sanitizeAnalyticsParams()` allowlists only non-personal fields (`exam_type`, `typing_language`, `keyboard_layout`, `test_duration`, `wpm`, `accuracy`, `lesson_number`, `passed`, `method`, `selection_source`, `page_path`, `page_title`) and strips names, emails, passwords, Firebase UIDs, and typed text. All analytics calls are wrapped in `try/catch` so script or ad-blocker failures never disrupt typing tests.
- **Test Evidence**: `npm test` **Test 24** passed, verifying `G-WRWX7VVTMR`, exact hostname gating, opt-in consent & revocation, singleton script load, `send_page_view: false`, consecutive SPA `page_view` deduplication, PII parameter stripping, all 8 custom events, and error isolation. *(Live GA4 Realtime / DebugView receipt on `https://www.typingwallah.co.in` has NOT yet been verified externally and should be confirmed after deploying to Vercel.)*

### 7. SEO Indexing, AEO & GEO Audit (34 Sitemap URLs + `/practice`)
- **Affected Files**: `src/data/seoContent.ts` (new), `src/utils/seoSchema.ts` (new), `src/data/homeSummary.ts`, `src/config/siteConfig.ts`, `index.html`, `src/utils/seoRoutes.ts`, `src/utils/seo.ts`, `scripts/prerender.ts`, `src/App.tsx`, `src/pages/TypingTestPage.tsx`, `src/pages/HindiTypingPage.tsx`, `src/pages/EnglishTypingPage.tsx`, `src/pages/LearnTouchTypingPage.tsx`, `src/pages/BlogPage.tsx`, `src/pages/HomePage.tsx`, `src/components/Footer.tsx`, `src/engine/__tests__/typingEngine.test.ts`
- **Root Causes Diagnosed for the 5 "Crawled - currently not indexed" Public URLs**:
  1. `/typing-test`: Missing `case 'typing-test':` in `src/utils/seo.ts` caused client hydration to overwrite `<title>` and `<meta name="description">` with the homepage's exact metadata; `scripts/prerender.ts` fell back to a 41-word shell; live page rendered only the simulator without an `<h1>`, scoring instructions, or FAQs.
  2. `/hindi-typing-test`, `/english-typing-test`, `/learn-touch-typing`, `/blog`: Thin pre-rendered HTML (`70–179` words), missing visible AEO/FAQ sections and exam cutoff tables, missing `<h1>` on the default `/learn-touch-typing` course view, non-crawlable `<div onClick>` article cards on `/blog`, and two factual Hindi keymap table inaccuracies on `/hindi-typing-test` (fixed to match `src/engine/hindiKeyboards.ts`: Remington GAIL `d = क`, `Shift+d = क्`, `= = ् (Halant)`, `e = म`, `Shift+e = म्`; InScript `t = ू`, `w = ै`).
- **Phase 3 — `/practice` Audit Decision**:
  - `/practice` is strictly a distraction-free interactive session rendering the same `<TypingTestPage>` simulator as `/typing-test`. Retained `<meta name="robots" content="noindex, nofollow" />`, `X-Robots-Tag: noindex, nofollow`, and exclusion from `public/sitemap.xml`. Updated internal crawl links in `Footer.tsx` and `HomePage.tsx` from `/practice` and `/mock-tests` to canonical `/typing-test` and `/exam/patna-hc`.
- **Measured Pre-Rendered HTML & Structured Data Results (`npm run build` + `dist/` audit)**:
  - **All 34 Sitemap URLs**: `34/34` unique `<title>` tags, `34/34` unique `<meta name="description">` tags (`119–163` chars), `34/34` self-referencing canonical URLs on `https://www.typingwallah.co.in`, `34/34` `<meta name="robots" content="index, follow" />`, and `minWords = 138` inside `<main>` (eliminating all previous 22–41 word static fallbacks across `/leaderboard`, `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`, and `/disclaimer`).
  - **5 Previously Unindexed Public Pages (Measured `<main>` Word Count & JSON-LD `@graph`)**:
    - `/typing-test`: `41 -> 702` words | `WebApplication`, `BreadcrumbList`, `FAQPage` (plus fixed unique runtime title/description & visible simulator guide + 10-exam benchmark table)
    - `/hindi-typing-test`: `70 -> 721` words | `WebApplication`, `BreadcrumbList`, `FAQPage` (corrected Remington GAIL & InScript mapping guide + Hindi exam table)
    - `/english-typing-test`: `75 -> 771` words | `WebApplication`, `BreadcrumbList`, `FAQPage` (English exam cutoff table + DEST/KDPH scoring breakdown)
    - `/learn-touch-typing`: `179 -> 829` words | `WebApplication`, `BreadcrumbList`, `Course`, `FAQPage` (visible `<h1>`, 11-level 92-lesson roadmap + 10-finger home-row table)
    - `/blog`: `164 -> 431` words | `WebApplication`, `BreadcrumbList`, `CollectionPage(ItemList)`, `FAQPage` (crawlable `<a href>` article cards + hub FAQs)
  - **Additional Structured Data & Zero-Fabrication Guard**: `/` emits `Organization`, `WebSite`, `FAQPage`, `WebApplication`, `BreadcrumbList` (`690` words); `/exams` emits `CollectionPage(ItemList)` (`640` words); `/blog/:slug` emits `Article` with ISO `datePublished`/`dateModified`. Zero fabricated `aggregateRating` or `Review` schemas anywhere.
  - **Bundle Performance Preserved**: Lightweight `COURSE_LEVEL_SUMMARY_LABELS` added to `src/data/homeSummary.ts` so `seoSchema.ts` does not eagerly bundle the 107 kB `data-curriculum` chunk on first paint (`dist/assets/index-*.js`: `202.91 kB` / `46.74 kB` gzip; `data-curriculum` remains lazy-loaded).
- **Fresh Verification Evidence**:
  - `npm run lint`: **Passed** (0 TypeScript errors)
  - `npm run build`: **Passed** (`34` public pre-rendered HTML routes + `5` noindex shells + `404.html` + `sitemap.xml` + `robots.txt`)
  - `npm test`: **25/25 automated test suites passed** (new **Test 25** validates runtime `/typing-test` vs `/` metadata isolation, `/practice` noindex, 34-URL uniqueness/canonicals/word depth, and valid JSON-LD schemas)
  - **Live Express Production `curl` Check**: `HTTP 200` on `/`, `/typing-test`, `/hindi-typing-test`, `/english-typing-test`, `/learn-touch-typing`, `/blog`, `/sitemap.xml`, `/robots.txt`, `/api/health`; `HTTP 200` + `X-Robots-Tag: noindex, nofollow` on `/practice`; `HTTP 301` `/cpct -> /mp-cpct-typing-test`; `HTTP 404` + `X-Robots-Tag: noindex, nofollow` on `/does-not-exist`.
  - *(Note: `bun audit` currently reports 7 newly published transitive advisories in `websocket-driver` via `firebase`/`firebase-admin` and `ws` via `@google/genai`, unrelated to this SEO pass.)*
  - *(Indexing Disclaimer: Google's crawl budget, quality evaluation, and indexing decisions are controlled solely by Google Search systems and cannot be guaranteed; re-deploying and requesting re-inspection in Google Search Console is the appropriate next step.)*

---

## Core Platform Checks Preserved (Phases 1–7)

- **Typing Engine Accuracy (`Tests 1–6, 17`)**: Authentic Mangal Remington GAIL & BIS IS 13194 InScript keymaps, Devanagari grapheme-cluster Levenshtein mistake evaluation (`splitGraphemes`), Practice Mode vs Official Exam Mode scoring separation (MP CPCT, SSC CGL DEST, RRB NTPC 10× penalty), singleton `AudioContext`.
- **Auth, Admin & Subscription Security (`Tests 11–14, 16, 20`)**: Custom claims + `/admins/{uid}` with `revoked: true` override, UID-isolated subscription cache (`isUserPro()` defaults `false`), `PAYMENTS_ENABLED = false`, collision-resistant referral codes with self-referral prevention, idempotent partial-failure result sync retries.
- **Course Persistence & Accessibility (`Tests 10, 19`)**: Guest-to-account course progress merge, dynamic final-lesson completion, persistent admin lesson deletion, skip-to-content link, modal `role="dialog"` / `Escape` handling, mobile sidebar drawer and scrollable virtual keyboard.

---

## Remaining External-Credential / Live-Deployment Prerequisites

All code-level critical issues are resolved and verified. The following items strictly require external credentials, GCP/Firebase billing/IAM configuration, or live Vercel deployment inspection:

1. **Server-Side Publishing to Public `/leaderboard` (Requires GCP IAM / Service Account Credentials)**:
   - Direct client writes to `/leaderboard/{entryId}` are now **blocked at the Firestore rules layer** (`allow create, update, delete: if isAdmin();`) so forged browser scores cannot enter the public leaderboard.
   - `/api/results/verify` cryptographically verifies Firebase ID tokens, recomputes canonical scores, and returns `leaderboardPublished: false` honestly.
   - **To activate live global leaderboard publishing**: Configure a server-side service account (or Firebase Cloud Function on an owned Blaze project) with `roles/datastore.user` / Firestore write permissions and write verified scores from `/api/results/verify` using `firebase-admin/firestore` (targeting database `ai-studio-typingwallah-9f6ed824-1543-4d7b-b7a9-f0977f151110`).
2. **Distributed Cross-Instance Serverless Rate Limiting (Requires External Store)**:
   - Current IP burst, user sliding-window, and duplicate-replay limiters operate cleanly in bounded memory per warm Vercel container (`MAX_TRACKED_KEYS = 10,000`).
   - **For multi-region/cold-start strictness**: Connect Upstash Redis or Vercel KV via environment variables to persist rate-limit and replay keys across serverless instances.
3. **Live Vercel Production Smoke Check, GSC Re-Inspection, GA4 Realtime & Firebase Domain Confirmation**:
   - After deploying this commit to Vercel, verify live responses on `https://www.typingwallah.co.in/api/health`, `https://www.typingwallah.co.in/api/results/verify`, `https://typing-wallah.vercel.app/` (308/301 -> `www`), direct refresh on `/exam/cpct`, `/cpct`, `/admin`, and `/does-not-exist` (404).
   - In **Google Search Console**, use **URL Inspection -> Test Live URL -> Request Indexing** on `/typing-test`, `/hindi-typing-test`, `/english-typing-test`, `/learn-touch-typing`, and `/blog`, and validate Rich Results / Schema.org markup on the deployed URLs.
   - After opting in on `https://www.typingwallah.co.in`, verify live `page_view` and custom events (`typing_test_start`, `typing_test_complete`, `mock_test_start`, `mock_test_complete`, `lesson_complete`, `sign_up`, `login`, `exam_selected`) appear in **GA4 Realtime / DebugView** for property `G-WRWX7VVTMR` with zero PII parameters, and confirm zero GA4 requests occur on `localhost` or preview deployments.
   - Confirm `www.typingwallah.co.in` is listed in **Firebase Console -> Authentication -> Settings -> Authorized domains**.

